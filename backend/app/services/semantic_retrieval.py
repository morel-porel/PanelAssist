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


@dataclass
class RetrievalResult:
    rank: int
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
        rank = 1

        for score, faiss_id in zip(scores, faiss_ids):
            if faiss_id < 0:
                continue
            if float(score) < SIMILARITY_THRESHOLD:
                continue
            if rank > TOP_K:
                break

            meta = metadata[faiss_id]
            chunk = self.db.get(DocumentChunk, meta["chunk_id"])
            if not chunk:
                continue

            results.append(
                RetrievalResult(
                    rank=rank,
                    section_label=chunk.section_label,
                    page_number=chunk.page_number,
                    passage_text=chunk.text,
                )
            )
            rank += 1

        latency_ms = int((time.monotonic() - start_time) * 1000)

        if latency_ms > 10_000:
            logger.warning(
                "Retrieval latency exceeded 10s: %dms for session_id=%s",
                latency_ms,
                session_id,
            )

        return results, latency_ms

    def _get_embedding_model(self):
        if self._embedding_model is not None:
            return self._embedding_model

        try:
            from sentence_transformers import SentenceTransformer
        except ImportError as error:
            raise RuntimeError(
                "sentence-transformers is required."
            ) from error

        self._embedding_model = SentenceTransformer(EMBEDDING_MODEL_NAME)
        return self._embedding_model