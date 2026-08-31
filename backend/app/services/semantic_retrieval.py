# backend/app/services/semantic_retrieval.py
import json
import logging
import time
from dataclasses import dataclass
from pathlib import Path

import numpy as np
from sqlalchemy.orm import Session as DBSession

from app.models.document import DocumentChunk, StudentDocument

logger = logging.getLogger(__name__)

EMBEDDING_MODEL_NAME = "all-MiniLM-L6-v2"
SIMILARITY_THRESHOLD = 0.35
TOP_K = 3
FAISS_INDEX_ROOT = Path("faiss_indexes")
_SHARED_EMBEDDING_MODEL = None


@dataclass
class RetrievalResult:
    rank: int
    source_filename: str
    section_label: str | None
    page_number: int
    passage_text: str


class SemanticRetrievalEngine:
    def __init__(self, db: DBSession) -> None:
        self.db = db
        self._embedding_model = None

    def query(
        self,
        query_text: str,
        session_id: str,
    ) -> tuple[list[RetrievalResult], int]:
        """
        Returns (results, latency_ms).
        Raises ValueError if no index exists for the session.
        """
        start_time = time.monotonic()

        # 1. Load FAISS index and metadata
        index_path = FAISS_INDEX_ROOT / session_id / "document_chunks.index"
        metadata_path = FAISS_INDEX_ROOT / session_id / "document_chunks.json"

        if not index_path.exists() or not metadata_path.exists():
            # The DB may say a document is "ready" while the on-disk FAISS index is
            # missing (e.g. ephemeral disk wiped on redeploy). Self-heal by rebuilding
            # the index from the chunks already persisted in the database.
            self._rebuild_missing_index(session_id)

        if not index_path.exists() or not metadata_path.exists():
            raise ValueError(
                f"No FAISS index found for session_id={session_id}. "
                "Ensure document indexing has completed before querying."
            )

        try:
            import faiss
        except ImportError as error:
            raise RuntimeError(
                "faiss-cpu is required. Install: pip install faiss-cpu"
            ) from error

        index = faiss.read_index(str(index_path))
        metadata = json.loads(metadata_path.read_text(encoding="utf-8"))

        # 2. Embed the query
        model = self._get_embedding_model()
        query_embedding = model.encode(
            [query_text],
            convert_to_numpy=True,
            normalize_embeddings=True,
        )
        query_embedding = np.asarray(query_embedding, dtype="float32")

        # 3. Search
        scores, faiss_ids = index.search(query_embedding, TOP_K * 3)
        scores = scores[0]
        faiss_ids = faiss_ids[0]

        # 4. Filter by threshold and build results
        results: list[RetrievalResult] = []
        seen_chunk_ids: set[str] = set()
        rank = 1

        for score, faiss_id in zip(scores, faiss_ids):
            if faiss_id < 0:
                continue
            if float(score) < SIMILARITY_THRESHOLD:
                continue
            if rank > TOP_K:
                break

            if faiss_id >= len(metadata):
                continue

            meta = metadata[faiss_id]
            chunk_id = meta.get("chunk_id") if isinstance(meta, dict) else None
            if not chunk_id:
                continue

            chunk = self.db.get(DocumentChunk, chunk_id)
            document = chunk.document if chunk else None
            if (
                not chunk
                or not document
                or document.session_id != session_id
                or document.indexing_status != "ready"
            ):
                continue

            seen_chunk_ids.add(chunk.chunk_id)

            results.append(
                RetrievalResult(
                    rank=rank,
                    source_filename=chunk.document.original_filename,
                    section_label=chunk.section_label,
                    page_number=chunk.page_number,
                    passage_text=chunk.text,
                )
            )
            rank += 1

        if len(results) < TOP_K:
            lexical_results = self._lexical_fallback(
                query_text=query_text,
                session_id=session_id,
                seen_chunk_ids=seen_chunk_ids,
                starting_rank=rank,
                limit=TOP_K - len(results),
            )
            results.extend(lexical_results)

        latency_ms = int((time.monotonic() - start_time) * 1000)

        if latency_ms > 10_000:
            logger.warning(
                "Retrieval latency exceeded 10s: %dms for session_id=%s",
                latency_ms,
                session_id,
            )

        return results, latency_ms

    def _rebuild_missing_index(self, session_id: str) -> None:
        from app.services.document_indexing import DocumentIndexingService

        has_ready_chunks = (
            self.db.query(DocumentChunk)
            .join(StudentDocument, DocumentChunk.doc_id == StudentDocument.doc_id)
            .filter(
                StudentDocument.session_id == session_id,
                StudentDocument.indexing_status == "ready",
            )
            .first()
            is not None
        )
        if not has_ready_chunks:
            return

        try:
            DocumentIndexingService(
                self.db, index_root=FAISS_INDEX_ROOT
            ).rebuild_session_index(session_id)
        except Exception:
            logger.exception(
                "Failed to self-heal missing FAISS index for session_id=%s",
                session_id,
            )

    def _lexical_fallback(
        self,
        *,
        query_text: str,
        session_id: str,
        seen_chunk_ids: set[str],
        starting_rank: int,
        limit: int,
    ) -> list[RetrievalResult]:
        terms = [term.lower() for term in query_text.split() if len(term) > 2]
        normalized_query = query_text.strip().lower()

        if not terms and not normalized_query:
            return []

        chunk_rows = (
            self.db.query(DocumentChunk)
            .join(StudentDocument, DocumentChunk.doc_id == StudentDocument.doc_id)
            .filter(
                StudentDocument.session_id == session_id,
                StudentDocument.indexing_status == "ready",
            )
            .order_by(DocumentChunk.chunk_sequence)
            .all()
        )

        scored_chunks: list[tuple[int, DocumentChunk]] = []
        for chunk in chunk_rows:
            if chunk.chunk_id in seen_chunk_ids:
                continue

            text = chunk.text.lower()
            phrase_hits = text.count(normalized_query) if normalized_query else 0
            term_hits = sum(text.count(term) for term in terms)
            score = (phrase_hits * 5) + term_hits

            if score > 0:
                scored_chunks.append((score, chunk))

        scored_chunks.sort(
            key=lambda item: (-item[0], item[1].page_number, item[1].chunk_sequence)
        )

        results: list[RetrievalResult] = []
        rank = starting_rank
        for _, chunk in scored_chunks[:limit]:
            results.append(
                RetrievalResult(
                    rank=rank,
                    source_filename=chunk.document.original_filename,
                    section_label=chunk.section_label,
                    page_number=chunk.page_number,
                    passage_text=chunk.text,
                )
            )
            rank += 1

        return results

    def _get_embedding_model(self):
        if self._embedding_model is not None:
            return self._embedding_model
        global _SHARED_EMBEDDING_MODEL
        if _SHARED_EMBEDDING_MODEL is not None:
            self._embedding_model = _SHARED_EMBEDDING_MODEL
            return self._embedding_model

        try:
            from sentence_transformers import SentenceTransformer
        except ImportError as error:
            raise RuntimeError(
                "sentence-transformers is required."
            ) from error

        _SHARED_EMBEDDING_MODEL = SentenceTransformer(EMBEDDING_MODEL_NAME)
        self._embedding_model = _SHARED_EMBEDDING_MODEL
        return self._embedding_model
