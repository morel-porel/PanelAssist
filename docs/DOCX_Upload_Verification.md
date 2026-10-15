# DOCX upload verification

Base: `dev` / `618fb72619a43254e0f717a6338a7ed4a97d4463`.

## Diagnosis and changes

The backend already accepts PDF and DOCX, stores independent session documents, extracts DOCX headings and paragraphs with python-docx, builds chunks and a session FAISS index, and returns source filenames through evidence queries. Existing DOCX tests primarily mocked index rebuilding; they did not prove upload-to-query behavior.

The upload page restricted the picker to `.pdf`, rejected DOCX in validation, and described the input as PDF only. It now accepts case-insensitive PDF/DOCX extensions and describes both formats and the existing 50MB limit. Backend validation remains authoritative; accepting a filename in the browser does not establish that its contents are valid. The existing FormData endpoint, authentication interceptor and session association are unchanged.

Previously, a completed failed upload could show Idle, or Ready when an older document was ready. Polling now shows the indexing failure and retains each document's independent state and reason.

## Verification

- Backend, from `backend`: `.venv/Scripts/python.exe -m unittest discover -s tests -v` — **84 passed**. Includes the two new real upload integration tests, existing PDF/DOCX lifecycle tests, automatic claim retrieval, session lifecycle, student attribution, rubric scoring, consolidation authentication and reports.
- Targeted backend, from repository root: `backend/.venv/Scripts/python.exe -m unittest discover -s backend/tests -p test_document_upload_integration.py -v` — **2 passed**.
- Frontend, from `frontend`: `npm.cmd test` — **37 passed**.
- Browser fixture, from `backend`: `.venv/Scripts/python.exe tests/document_upload_fixture.py`.
- Browser, from `frontend` in PowerShell: `$env:E2E_API_URL='http://127.0.0.1:8770'; $env:PLAYWRIGHT_CHANNEL='msedge'; npm.cmd run test:e2e -- e2e/document-upload.spec.js` — **2 passed**.
- `npm.cmd run lint` — passed after adding the explicit Node Buffer import.
- `npm.cmd run build` — passed.

The HTTP integration uses real multipart requests, JWT authorization, temporary SQLite records/storage, python-docx, PyMuPDF, the locally cached all-MiniLM-L6-v2 model, and real on-disk FAISS indexes. It checks mixed PDF/DOCX coexistence, persisted chunks, ready status, and query passages and source filenames. No parser, embedding or FAISS doubles are used; patches only isolate database/storage paths and reuse the real cached model.

The real browser test selects generated DOCX and PDF files through the existing upload page and checks ready status and DOCX manual evidence retrieval. The second browser test deliberately stubs HTTP responses to check multipart session context, unsupported formats even with a PDF MIME type, the actual 50MB frontend limit, pending state, mixed ready/failed records, failure reasons, and upload API errors.

Invalid extensions and invalid signatures return 400, unauthorized uploads return 401/403, and oversized backend uploads return 413. The backend size test substitutes an eight-byte limit to exercise the same streaming rejection and cleanup without a 50MB fixture. ZIP-looking corrupt DOCX passes the existing cheap signature check, then safely reaches failed with no chunks during real parsing. This existing asynchronous contract is preserved.

## Scope and limitations

Tests use disposable synthetic sessions and a local browser, not a deployed environment or production database. The local model must already be cached for integration tests; the fixture intentionally does not download it. Set `E2E_PYTHON` if the backend interpreter is elsewhere; Edge was used because the Playwright-managed Chromium executable is absent. PowerShell blocks npm.ps1, so commands use npm.cmd.

Unrelated browser suites were not rerun; the complete backend suite and frontend unit suite provide their existing regression coverage. Existing DOCX extraction covers paragraphs and heading sections; this change does not expand extraction to tables, images, headers or OCR. DOCX location numbers remain the existing synthetic section numbers. No backend production code, retrieval architecture, rubric model, or API contract changed.

Initial browser/lint runs exposed fixture reuse, Playwright's 50MB in-memory limit, and an ESLint/Playwright output-directory race. The browser tests now use unique document filenames and an on-disk oversized fixture; lint was rerun separately. Existing untracked local work was preserved.
