import argparse
from pathlib import Path

from app.db.base import SessionLocal
from app.models.document import StudentDocument
from app.services.document_indexing import DocumentIndexingService


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Index a PDF into FAISS chunks.")
    parser.add_argument("--pdf", required=True, help="Path to the PDF file.")
    parser.add_argument("--session_id", required=True, help="Session id for FAISS index key.")
    parser.add_argument("--doc_id", default=None, help="Optional existing student_documents doc_id.")
    parser.add_argument(
        "--student_id",
        default=None,
        help=(
            "Optional: only supply if indexing a per-student document "
            "(not needed for group/session documents)."
        ),
    )
    parser.add_argument(
        "--index_root",
        default="faiss_indexes",
        help="Directory where FAISS session indexes are stored.",
    )
    return parser.parse_args()


def main() -> None:
    args = parse_args()
    pdf_path = Path(args.pdf)

    with SessionLocal() as db:
        service = DocumentIndexingService(db, index_root=args.index_root)
        result = service.index_pdf(
            pdf_path=pdf_path,
            session_id=args.session_id,
            doc_id=args.doc_id,
            student_id=args.student_id,
        )
        document = db.get(StudentDocument, result.doc_id)

        print(f"doc_id={result.doc_id}")
        print(f"chunks_indexed={result.chunks_indexed}")
        print(f"indexing_status={document.indexing_status if document else result.indexing_status}")
        print(f"faiss_index={result.faiss_index_path}")
        print(f"faiss_metadata={result.faiss_metadata_path}")

        if not result.faiss_index_path.exists():
            raise SystemExit("FAISS index file was not written")

        if not document or document.indexing_status != "ready":
            raise SystemExit("Document indexing_status did not reach ready")


if __name__ == "__main__":
    main()
