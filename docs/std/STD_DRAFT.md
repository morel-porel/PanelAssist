# Software Test Document

## for

# PanelAssist

## Change History

| Version | Date | Author(s) | Description |
|---|---|---|---|
| 1.0 Draft | 2026-10-16 | Tech Lead | Completed test plan and RTM-mapped cases; recorded actual automated suite results and open incidents. Manual staging, acceptance, and usability execution remains outstanding. |

## Table of Contents

1. [Introduction](#1-introduction)
   1. [System Overview](#11-system-overview)
   2. [Test Approach](#12-test-approach)
   3. [Definitions and Acronyms](#13-definitions-and-acronyms)
2. [Test Plan](#2-test-plan)
   1. [Features to be Tested](#21-features-to-be-tested)
   2. [Features not to be Tested](#22-features-not-to-be-tested)
   3. [Testing Tools and Environment](#23-testing-tools-and-environment)
3. [Test Cases](#3-test-cases)
4. [Appendix (Test Logs)](#appendix-test-logs)

## 1. Introduction

### 1.1 System Overview

[DOC] PanelAssist is a web-based assistive system for faculty panelists conducting capstone and thesis oral defenses. It supports live English transcription, rubric-aligned advisory communication-score suggestions, retrieval of passages from submitted project documents, manual scoring, and multi-panelist score consolidation. The system does not compute, display, or suggest a final grade. AI output is advisory and may be overridden or dismissed by panelists. Access is session-scoped. [VERIFIED] The implementation uses a React/Vite frontend and FastAPI backend with SQLAlchemy/Alembic persistence, PostgreSQL in deployment, streaming ASR, NLP scoring, and document retrieval.

### 1.2 Test Approach

[DOC] The test levels follow SPMP §7.2:

- **Unit:** backend `unittest` and frontend `npm test` (`node:test`).
- **Integration:** API, persistence, migration, document indexing/retrieval, authorization, and WebSocket checks using local test fixtures.
- **System:** end-to-end workflow on staging.
- **Acceptance:** faculty acceptance scenarios.
- **Usability:** SUS, TAM, NASA-TLX, task success, and time-on-task.

[VERIFIED] The automated unit/integration suites were run on 2026-10-16 and passed. [NOT VERIFIED] Authenticated staging system tests, faculty acceptance tests, and usability measures have not been executed. The two automated suites do not measure staging performance. Manual scoring and manual document query are required fallback workflows; results and limitations are recorded under TC-1.4 and TC-2.3.

### 1.3 Definitions and Acronyms

| Term | Definition |
|---|---|
| ASR | Automatic speech recognition. |
| FAISS | Vector index and similarity-search library used by document retrieval. |
| FR | Functional requirement. |
| JWT | JSON Web Token used for authenticated requests. |
| NFR | Non-functional requirement. |
| RTM | Requirements Traceability Matrix. |
| SDD | Software Design Description. |
| SRS | Software Requirements Specification. |
| STD | Software Test Document. |
| SUS | System Usability Scale. |
| TAM | Technology Acceptance Model. |
| NASA-TLX | NASA Task Load Index. |
| UAT | User acceptance testing. |

## 2. Test Plan

### 2.1 Features to be Tested

[VERIFIED] The following implementation areas are present in merged `dev`; this status indicates code presence, not completion of manual staging execution. Requirements with open scope gaps are marked Partial.

| Requirement | Merged feature in scope | Status |
|---|---|---|
| FR-1.1 | Panelist authentication, session access, student selection, and password visibility controls | Merged |
| FR-1.2 | English audio capture and ASR transcription | Merged; latency system test pending |
| FR-1.3 | Rubric-aligned advisory score suggestions | Merged |
| FR-1.4 | Manual criterion scoring and submission validation | Merged; missing-criterion UI check pending |
| FR-2.1 | PDF/DOCX upload, indexing, document list, and readiness status | Merged; browser staging and multi-document check pending |
| FR-2.2 | Automatic claim detection and advisory passage retrieval | Merged |
| FR-2.3 | Panelist-entered manual document query | Partial against the outage fallback constraint; see INC-003 |
| FR-3.1 | Per-student multi-panelist score consolidation | Merged; concurrent timing and two-device system checks pending |
| FR-3.2 | Session summary, CSV export, and browser-native print | Partial: Session Administrator access is verified; a distinct Teacher/Coordinator report path is not implemented (INC-002) |
| FR-4.1 | Session creation and configuration | Merged |
| FR-4.2 | Criterion library and custom rubric configuration | Merged |
| FR-4.3 | Readiness, start, notification banner, and close controls | Merged |
| NFR-P1 | Top-three document retrieval within the SRS limit | Merged; staging timing pending |
| NFR-P2 | ASR transcript latency within the SRS limit | Merged; staging timing pending |
| NFR-P3 | Score broadcast and per-student submission timing | Merged; two-panelist timing pending |
| NFR-P4 | Ten simultaneous panelist sessions | Partial; load test not run |
| NFR-P5 | Indexing of a document up to 50 MB within the SRS limit | Merged; boundary/timing test pending |
| NFR-S2 | Session-scoped document authorization | Merged |
| NFR-S3 | HTTPS/TLS transport and deployment preflight | Merged transport configuration per source RTM; staging TLS and clean-database migration checks pending |
| NFR-S4 | Credential rotation and closed-session panelist lockout | Merged; automated A1 result recorded |
| NFR-S5 | Score-submission audit records | Partial against SRS access/retention wording; Teacher access is not implemented (INC-002) |
| NFR-R1 | Scheduled-session uptime monitoring | Merged; measurement period evidence pending |
| NFR-R2 | ASR interruption warning and continued manual scoring | Merged; timed staging test pending |
| NFR-R3 | Score persistence and confirmation within the SRS limit | Merged; timed staging test pending |
| NFR-R4 | Recovery of entered state after refresh/navigation | Merged |
| NFR-R5 | Post-close summary availability within the SRS limit | Partial: administrator route exists; SRS Teacher access is not implemented (INC-002) |

### 2.2 Features not to be Tested

[DECISION] These items are deferred, descoped, or outside the Capstone 2 test scope:

- Optional/deferred document upload: deferred; the current readiness gate requires an indexed document.
- AES-256 encryption at rest (NFR-S1): permanently descoped by team decision.
- Bisaya or code-switched ASR: out of scope; English-only ASR is the project decision.
- Document content-grading: out of scope; retrieved text is evidence for panelists, not an automated grade.
- Panelist comments on the report: deferred.
- Numbered claim references: deferred.
- Transcript export: deferred.
- Floating document viewer: deferred.
- Edit Session page: deferred.
- AI-generated rationale for score suggestions: deferred; suggestions remain advisory.
- Responsive live-grading redesign: deferred.
- Automated speaker diarization: out of scope.
- Full application navigation: excluded unless the other member's navigation work is verified merged to `dev`; current merge status was not rechecked for this draft.

[DECISION] These exclusions do not waive the product constraints: no final grade, advisory AI output, manual scoring and document-query fallback, and session-scoped access.

### 2.3 Testing Tools and Environment

| Item | Value / record |
|---|---|
| Operating system | [VERIFIED] Windows on the local test machine. |
| Python | [VERIFIED] Python 3.13.14. |
| Backend test framework | [VERIFIED] Python `unittest`; `python -m unittest discover -s tests -p "test_*.py"` from `backend/`. |
| Node.js | [VERIFIED] v22.20.0. |
| npm | [VERIFIED] 10.9.3. |
| Frontend test framework | [VERIFIED] Node `node:test`; `npm test` from `frontend/`. |
| PostgreSQL | [VERIFIED] `psql` client 18.3 is installed. [NOT VERIFIED] PostgreSQL server version and staging server version were not recorded. Local automated fixtures use SQLite in several tests. |
| Migration tool | [VERIFIED] Alembic; current head `e84b2d9c610a`. |
| Document baselines | [VERIFIED] Staged sources identify SRS v1.7 by Base (2026-09-26), SDD v2.0 by Leanda (2026-09-28), and SPMP v1.1 (published 2026-09-28). No later versions were found in the staged source set; do not replace these with assumed versions/authors. |
| Staging | [DOC] `https://panelassistdev.murielpacio.com`. [VERIFIED] The staging root returned HTTP 200 during the prior audit; authenticated workflows were not exercised. |
| Browser | [NOT RECORDED] Record browser name and exact version when each system test is run; do not treat an assumed browser version as evidence. |
| Primary device | [NOT RECORDED] Record OS, model, and browser/version before execution. |
| Concurrent-panelist devices | [TEST REQUIREMENT] Use two physically separate devices for concurrent tests; record both OS/model/browser versions. A second browser profile alone does not satisfy the two-device condition. |
| Seeded demo session | [DOC] Session code `DEF-TEST-01`; students Maria Santos and Jose Reyes. Use the approved test environment only. |
| Sample documents | [VERIFIED] `test_pdf_and_docx_upload_index_and_retrieve` creates a PDF and DOCX fixture in memory (`appendix.pdf`, `research.DOCX`); these are test data, not staging uploads. |
| Test accounts | Session Administrator, assigned Panelist 1, assigned Panelist 2, unassigned panelist, Teacher/Coordinator (only if an approved account/path exists). Role names only; no passwords, tokens, or secrets are included. |

## 3. Test Cases

### 3.0 RTM-derived case inventory

[VERIFIED] Every requirement ID and Test Case ID below matches the current RTM Traceability Matrix `STD Reference` column. The existing RTM has an ID for each of its 27 requirements. The test IDs are retained unchanged.

| ID | Req | Case | Type | Level |
|---|---|---|---|---|
| TC-1.1 | FR-1.1 | Authentication, session access, and four password visibility controls | Manual | system |
| TC-1.2 | FR-1.2 | Live English audio capture and transcription | Manual | system |
| TC-1.3 | FR-1.3 | Advisory rubric suggestions, panelist override, and validation metrics | Manual | acceptance |
| TC-1.4 | FR-1.4 | Manual scoring, missing-criterion block/highlight, and submit | Manual | system |
| TC-2.1 | FR-2.1 | PDF/DOCX and multi-document upload, indexing, retrieval, and readiness | Manual | system |
| TC-2.2 | FR-2.2 | Automatic claim detection and passage retrieval | Automated | integration |
| TC-2.3 | FR-2.3 | Manual document query and outage fallback | Manual | system |
| TC-3.1 | FR-3.1 | Per-student isolation, no auto-advance, and concurrent panelists | Manual | system |
| TC-3.2 | FR-3.2 | CSV export, browser print, and post-close report access | Manual | system |
| TC-4.1 | FR-4.1 | Session creation and configuration | Manual | system |
| TC-4.2 | FR-4.2 | Criterion library, custom criteria, invalid selection | Automated | integration |
| TC-4.3 | FR-4.3 | Readiness, start, notification, and close | Automated | integration |
| TC-NFR-P1 | NFR-P1 | Retrieval latency and top-three results | Manual | system |
| TC-NFR-P2 | NFR-P2 | ASR latency | Manual | system |
| TC-NFR-P3 | NFR-P3 | Concurrent score submission timing | Manual | system |
| TC-NFR-P4 | NFR-P4 | Ten simultaneous panelist sessions | Manual | system |
| TC-NFR-P5 | NFR-P5 | Document indexing size and latency boundary | Manual | system |
| TC-NFR-S1 | NFR-S1 | AES-256 at rest | Manual; descoped, not executed | n/a |
| TC-NFR-S2 | NFR-S2 | Session-scoped document access | Automated | integration |
| TC-NFR-S3 | NFR-S3 | TLS, clean-database migrations, and deployment preflight | Manual | system/integration |
| TC-NFR-S4 | NFR-S4 | Close-session lockout and credential rotation | Automated | integration |
| TC-NFR-S5 | NFR-S5 | Score audit timestamp, identity, retention, and access | Manual | system |
| TC-NFR-R1 | NFR-R1 | Scheduled-session uptime | Manual | system |
| TC-NFR-R2 | NFR-R2 | ASR interruption warning and manual scoring | Manual | system |
| TC-NFR-R3 | NFR-R3 | Score persistence and confirmation latency | Manual | system |
| TC-NFR-R4 | NFR-R4 | Refresh/session-state recovery | Automated | unit |
| TC-NFR-R5 | NFR-R5 | Post-close report availability and timing | Manual | system |

### 3.1 Case-TC-1.1: Authentication, session access, and password visibility controls

**ID:** TC-1.1 · **Req:** FR-1.1 · **Type:** Manual · **Level:** system

#### 3.1.1 Purpose

Verify assigned panelist access and the show/hide behavior for all four password/code fields: administrator password, session-login password, session-join password, and panelist access code.

#### 3.1.2 Inputs

Staging URL, approved administrator and assigned panelist accounts, one valid session, and one invalid session/code combination. Use roles only in this document; obtain credentials through the project’s secure channel.

#### 3.1.3 Expected Outputs & Pass/Fail Criteria

Valid authorized users reach only their permitted session. Invalid credentials are rejected. Each of the four controls alternates its own field between masked and visible text and has a clear accessible label. No credential is written into screenshots or test logs.

#### 3.1.4 Test Procedure

1. Open the staging sign-in page and attempt a deliberately invalid session/panelist credential; verify access is denied.
2. Sign in as the assigned panelist and verify the intended session dashboard and student list load.
3. On the administrator sign-in page, toggle the administrator password visibility twice; verify masked → visible → masked.
4. On the panelist session-login form, repeat the same check for the session password.
5. In session administration, repeat for the session-join password and panelist access code; verify each control affects only its own field and is keyboard accessible.
6. Sign out and verify a protected page cannot be reached with the expired/removed browser session.

### 3.2 Case-TC-1.2: Live English audio capture and transcription

**ID:** TC-1.2 · **Req:** FR-1.2 · **Type:** Manual · **Level:** system

#### 3.2.1 Purpose

Verify live English audio reaches the active panelist interface and that displayed transcript remains advisory and attributable to the selected student.

#### 3.2.2 Inputs

Active seeded session, assigned panelist account, permitted microphone, short scripted English utterances, and staging browser/device details recorded in §2.3.

#### 3.2.3 Expected Outputs & Pass/Fail Criteria

Transcript appears on the interface. For NFR-P2, the measured interval from speech capture at the microphone to displayed text is **no more than 3 seconds**. No final grade is produced. Transcription errors do not prevent manual score entry (see TC-NFR-R2).

#### 3.2.4 Test Procedure

1. Join the active test session and select the first student.
2. Start microphone capture and speak ten short, distinct English phrases; record capture and display times for each.
3. Repeat with the second student and verify each transcript is associated with the selected/originating student.
4. Compare each observed delay with the SRS limit of ≤3 seconds; retain timestamped evidence without recording secrets.

### 3.3 Case-TC-1.3: Advisory rubric suggestions and panelist override

**ID:** TC-1.3 · **Req:** FR-1.3 · **Type:** Manual · **Level:** acceptance

#### 3.3.1 Purpose

Verify suggestions are rubric-aligned and advisory, panelists can override/dismiss them, and the SRS validation metrics are evaluated against expert ground truth.

#### 3.3.2 Inputs

Approved validated English defense scenarios, expert ground-truth ratings, supported and unsupported rubric criteria, and participating faculty panelists. [NOT VERIFIED] A validated scenario set and ground-truth dataset were not supplied for execution.

#### 3.3.3 Expected Outputs & Pass/Fail Criteria

Suggestions are limited to supported rubric criteria; unsupported criteria do not receive automated scoring. Panelists can override or dismiss suggestions. No final-grade value is calculated or returned. The SRS targets are: Cohen’s Kappa **≥0.70** across validated scenarios and unscored/incomplete criteria **≤10% per session**. Neither metric is measured in this draft; do not mark this acceptance case Pass without the specified scenario and ground-truth evidence.

#### 3.3.4 Test Procedure

1. Run the backend suite as supporting evidence and verify `test_nlp_only_suggests_supported_criteria` passes.
2. Have faculty panelists score each approved validated scenario with suggestions visible; capture suggested and final panelist scores.
3. Calculate Cohen’s Kappa against expert ground truth; compare with ≥0.70.
4. Count unscored/incomplete criteria per session; compare with ≤10%.
5. In staging, override or dismiss a suggestion and verify the panelist’s decision is submitted; verify no final-grade output exists.

**Automated evidence:** `backend/tests/test_custom_rubrics.py` — `test_nlp_only_suggests_supported_criteria`.

### 3.4 Case-TC-1.4: Manual scoring and missing-criterion validation

**ID:** TC-1.4 · **Req:** FR-1.4 · **Type:** Manual · **Level:** system

#### 3.4.1 Purpose

Verify panelists can manually score without ASR/NLP/retrieval output, while an incomplete submission is blocked and missing criteria are visibly highlighted.

#### 3.4.2 Inputs

Active session, assigned panelist, rubric with multiple required criteria, and test student. Start with ASR and automatic retrieval unavailable; do not remove the scoring API/database.

#### 3.4.3 Expected Outputs & Pass/Fail Criteria

Manual score inputs remain usable with no transcript, suggestions, or retrieval results. Submitting with a required criterion missing is blocked, the missing criterion is visibly identified, and no incomplete submission is recorded. A completed session has **zero missing score entries**. Completing all required criteria permits submission. No final grade is computed or displayed and submission does not automatically advance the student.

#### 3.4.4 Test Procedure

1. Disable or disconnect ASR and automatic claim retrieval in the approved test environment; keep the scoring service available.
2. Open the rubric and manually enter scores for all but one required criterion.
3. Submit and record the response; verify submission is blocked and the missing criterion is highlighted.
4. Enter a valid score for the missing criterion and submit again; verify a visible success confirmation.
5. Confirm the selected student has not changed automatically and no final grade appears.
6. Restore test services after the run.

**Supporting automated evidence:** `backend/tests/test_custom_rubrics.py` — `test_missing_unknown_duplicate_and_out_of_range_scores_rejected`; `frontend/src/store/sessionStore.test.js` — `manual scoring remains available without transcript or retrieval data`.

### 3.5 Case-TC-2.1: PDF/DOCX and multi-document upload, indexing, and retrieval

**ID:** TC-2.1 · **Req:** FR-2.1 · **Type:** Manual · **Level:** system

#### 3.5.1 Purpose

Verify the browser upload flow accepts PDF and DOCX, supports at least two documents for one session, shows each document’s independent status, and exposes passages from each ready document.

#### 3.5.2 Inputs

Session Administrator account, one test session/student, one approved PDF and one DOCX with distinct searchable phrases. Do not use real student work without authorization.

#### 3.5.3 Expected Outputs & Pass/Fail Criteria

Both file types upload without a client-side rejection. Both documents reach `ready`; each appears separately in the list. Manual queries return a passage with the correct source filename from each file. Session readiness reflects indexed documents. The local automated fixture does not count as staging evidence.

#### 3.5.4 Test Procedure

1. Sign in as Session Administrator and open the session’s document upload page.
2. Upload one PDF and one DOCX to the same session/student; record the names and displayed status transitions.
3. Wait for both statuses to become `ready`; refresh the list and verify both remain listed independently.
4. Sign in as an assigned panelist, select the student, and manually query a unique phrase found only in the PDF; verify its source filename and passage.
5. Query a distinct phrase found only in the DOCX; verify its source filename and passage.
6. Open readiness and verify document status is consistent with the upload list.

**Supporting automated evidence:** `backend/tests/test_document_upload_integration.py` — `test_pdf_and_docx_upload_index_and_retrieve`; `frontend/src/pages/admin/MultipleDocuments.test.js` — `upload page appends a pending upload and renders independent document states`, `readiness page renders every document returned by the backend`.

### 3.6 Case-TC-2.2: Automatic claim detection and passage retrieval

**ID:** TC-2.2 · **Req:** FR-2.2 · **Type:** Automated · **Level:** integration

#### 3.6.1 Purpose

Verify a qualifying transcript claim can trigger retrieval scoped to the originating student and document session.

#### 3.6.2 Inputs

Backend test fixture with ready document, substantive and non-substantive utterances, two students, and retrieval failure injection.

#### 3.6.3 Expected Outputs & Pass/Fail Criteria

Substantive claims are considered; short/polite utterances are not treated as claims; evidence remains associated with the correct student/session. Retrieval errors are non-blocking and reported as advisory errors. Automated tests pass.

#### 3.6.4 Test Procedure

1. Run `python -m unittest discover -s tests -p "test_*.py"` from `backend/`.
2. Confirm the full suite result is `Ran 91 tests ... OK`.
3. Confirm the run includes the named tests below; no external ASR or staging performance is inferred from this fixture result.

**Automated evidence:** `backend/tests/test_automatic_claim_retrieval.py` — `test_substantive_claim_is_candidate`, `test_short_polite_turn_is_not_candidate`, `test_automatic_retrieval_logs_originating_student_and_source`, `test_cross_session_student_is_rejected_before_retrieval`, `test_failure_emits_non_blocking_student_scoped_error`.

### 3.7 Case-TC-2.3: Manual query and retrieval-outage fallback

**ID:** TC-2.3 · **Req:** FR-2.3 · **Type:** Manual · **Level:** system

#### 3.7.1 Purpose

Verify a panelist can manually query a document without ASR/NLP, compare query time with unaided search, and verify the separate required behavior when retrieval itself is unavailable.

#### 3.7.2 Inputs

Active session with ready PDF and DOCX, assigned panelist, known query phrases, and a controlled retrieval outage approved for the test environment.

#### 3.7.3 Expected Outputs & Pass/Fail Criteria

With ASR/NLP unavailable but document retrieval operating, a manually entered query returns relevant passages with source attribution. The SRS objective requires a **≥50% reduction** in average manual document search time compared with unaided search. Under a forced retrieval outage, manual scoring and manual document query must remain usable under the product constraint. A visible, non-success-shaped error is required if results cannot be produced; do not count an outage error as a successful query.

#### 3.7.4 Test Procedure

1. Search unaided for each of ten fixed phrases in the same test document; time each search.
2. Disable ASR and NLP only; leave document indexing/retrieval healthy.
3. Enter the same ten phrases as manual queries; record elapsed time and source attribution.
4. Calculate average time reduction as `(unaided average - query average) / unaided average × 100`; compare with ≥50%.
5. In a separate controlled run, make the retrieval index/service unavailable without disabling scoring.
6. Attempt a manual query and record the actual response; then enter and submit a manual score.
7. Compare both results with the expected outputs and log any unmet fallback as an incident. Restore services.

[VERIFIED] Code inspection found the manual-query route calls `SemanticRetrievalEngine.query`; its lexical fallback runs only after FAISS search succeeds with fewer than three results. The route does not catch a retrieval `RuntimeError` or provide a separate manual-search path. The required “manual document query while retrieval is down” behavior is therefore not demonstrated and is recorded as INC-003. No staging outage test has been run.

**Supporting automated evidence:** `backend/tests/test_document_upload_integration.py` — `test_pdf_and_docx_upload_index_and_retrieve`; `backend/tests/test_document_lifecycle.py` — `test_lexical_retrieval_spans_ready_documents_with_source_names`.

### 3.8 Case-TC-3.1: Per-student isolation and concurrent panelists

**ID:** TC-3.1 · **Req:** FR-3.1 · **Type:** Manual · **Level:** system

#### 3.8.1 Purpose

Verify score consolidation is per student and panelist, does not leak state across students/sessions, does not auto-advance after submission, and supports concurrent panelists.

#### 3.8.2 Inputs

Two physical devices, two assigned panelist accounts, active session with students Maria Santos and Jose Reyes (or approved equivalent), and distinct score values for each student.

#### 3.8.3 Expected Outputs & Pass/Fail Criteria

Each score is attributed to the correct panelist, student, criterion, and session. Both panelists’ submissions appear in consolidation. Submission does not auto-advance the submitting panelist. Score entry errors are **≤5% per session**, manual tabulation errors are **zero**, and a completed session has **zero missing entries**. Dashboard updates meet NFR-P3: each submission is reflected within **≤5 seconds**, and all panelists can complete a student’s score submission within **≤2 minutes** after that student’s defense segment concludes.

#### 3.8.4 Test Procedure

1. On Device 1, sign in as Panelist 1; concurrently, on Device 2, sign in as Panelist 2 and select the same student. Keep both sessions active at once; this is the simultaneous second-panelist-session scenario.
2. Submit different criterion scores from both devices within the same timed window; record submission and dashboard-update timestamps.
3. Verify both submissions appear once under the correct panelist and student.
4. After Device 1 submits, verify its selected student remains unchanged; switch students manually.
5. Enter distinct values for the second student and confirm they do not overwrite the first student’s state.
6. While both panelist sessions remain active, verify neither client receives or displays the other panelist's private assessment/reason.
7. Attempt access to a student/session not assigned to that panelist and verify it is rejected.
8. Record NFR-P3 measurements and compare with the limits above.

**Supporting automated evidence:** `backend/tests/test_student_attribution.py` — `test_scores_for_two_students_persist_and_consolidate_separately`, `test_cross_session_student_is_rejected`; `frontend/src/store/sessionStore.test.js` — `custom scores, suggestions and submissions remain student-specific`; `frontend/src/component/Consolidation/consolidationState.test.js` — `updates keep each student latest scores available when switching back`.

### 3.9 Case-TC-3.2: CSV, browser print, and post-close report access

**ID:** TC-3.2 · **Req:** FR-3.2 · **Type:** Manual · **Level:** system

#### 3.9.1 Purpose

Verify the implemented report output (CSV and browser-native print) and role access after close.

#### 3.9.2 Inputs

Closed test session with submitted and pending criterion cells, Session Administrator account, panelist account, and Teacher/Coordinator account only if an approved access route exists.

#### 3.9.3 Expected Outputs & Pass/Fail Criteria

CSV contains stable headers, per-student criterion scores, and explicit pending state; browser print opens a printable report. After close, the Session Administrator can retrieve summary and CSV. Panelists are rejected. A Teacher/Coordinator pass cannot be recorded unless an implemented authorized path is demonstrated. SRS Tx 3.2 wording must agree with the confirmed role policy.

#### 3.9.4 Test Procedure

1. Close the test session as administrator.
2. Request `GET /api/reports/sessions/{session_id}/summary` and `GET /api/reports/sessions/{session_id}/csv` as administrator; record status and response.
3. Download CSV and compare its headers, student rows, criterion values, and pending states with the session.
4. Open the report page and use the browser’s native Print action; verify print preview contains the report.
5. Repeat both API requests as panelist; verify closed-session access is rejected.
6. Attempt the approved Teacher/Coordinator flow if one exists; record “not implemented” rather than substituting administrator access.

[VERIFIED] Current post-close report test is administrator-only. There is no distinct Teacher/Coordinator authentication/report path in the verified route set. This SRS/code discrepancy is INC-002.

**Supporting automated evidence:** `backend/tests/test_close_session_lockout.py` — `test_admin_can_read_closed_session_summary_and_csv`; `backend/tests/test_reports.py` — `test_csv_rows_use_stable_headers_and_pending_state`; `frontend/src/pages/consolidation/ReportPage.test.js` — `report page shows pending status for unsubmitted criterion cells`.

### 3.10 Case-TC-4.1: Session creation and configuration

**ID:** TC-4.1 · **Req:** FR-4.1 · **Type:** Manual · **Level:** system

#### 3.10.1 Purpose

Verify a Session Administrator can create a defense session with students, panelists, date, and rubric.

#### 3.10.2 Inputs

Session Administrator account, unique test title/code, two test students, two panelist slots, defense date, and valid rubric.

#### 3.10.3 Expected Outputs & Pass/Fail Criteria

Session is created once with the submitted configuration, session code and panelist credentials are presented to the administrator, and unauthorized users cannot configure it. Do not put generated credentials into this STD or evidence.

#### 3.10.4 Test Procedure

1. Open session administration and start a new-session workflow.
2. Enter a unique title/date, two students, assigned panelists, and a valid rubric; submit.
3. Verify the session appears once and its student/panelist/rubric configuration matches the submitted values.
4. Attempt the same protected configuration action as a panelist; verify rejection.

### 3.11 Case-TC-4.2: Criterion library and custom rubric validation

**ID:** TC-4.2 · **Req:** FR-4.2 · **Type:** Automated · **Level:** integration

#### 3.11.1 Purpose

Verify admins can select valid library/custom criteria and invalid, duplicate, or unknown criteria are rejected.

#### 3.11.2 Inputs

Automated rubric fixtures covering library criteria, custom names, duplicate IDs/names, empty selection, invalid metadata, and owner scope.

#### 3.11.3 Expected Outputs & Pass/Fail Criteria

Valid criteria persist in requested order; invalid and duplicate selections are rejected; minimum valid criterion count is one (`MIN_RUBRIC_CRITERIA = 1`). Automated tests pass.

#### 3.11.4 Test Procedure

1. Run the complete backend and frontend test commands recorded in Appendix A.2 as supporting implementation evidence.
2. Confirm the backend reports `OK` and the frontend reports `# fail 0`.
3. Verify the named library-selection tests below are included.

**Automated evidence:** `backend/tests/test_criterion_selection.py` — `test_library_metadata_custom_persistence_and_owner_scope`, `test_empty_duplicate_unknown_and_conflicting_selection_rejected`; `frontend/src/pages/admin/criterionSelection.test.js` — `individual selection mixes categories without selecting a whole category`, `duplicate IDs and case-insensitive names cannot enter the selection`.

### 3.12 Case-TC-4.3: Readiness, start, notification, and close

**ID:** TC-4.3 · **Req:** FR-4.3 · **Type:** Automated · **Level:** integration

#### 3.12.1 Purpose

Verify readiness gates, valid session start, close transition, and closed-session restrictions.

#### 3.12.2 Inputs

Automated session fixtures: each readiness item missing individually, all prerequisites met, pending session, active session, and closed session.

#### 3.12.3 Expected Outputs & Pass/Fail Criteria

Each missing prerequisite blocks start with an identified readiness condition; all valid prerequisites allow Pending → Active; only valid active session closes to Closed; closed sessions cannot be restarted. Automated tests pass.

#### 3.12.4 Test Procedure

1. Run the full backend `unittest` suite from `backend/`.
2. Confirm `Ran 91 tests ... OK`.
3. Check the named readiness/lifecycle tests are included; retain the suite output in Appendix A.1.

**Automated evidence:** `backend/tests/test_session_lifecycle.py` — `test_each_missing_requirement_blocks_readiness`, `test_all_requirements_make_session_ready`, `test_ready_session_transitions_pending_to_active`, `test_closed_session_cannot_be_started`, `test_close_transitions_only_active_session`.

### 3.13 Case-TC-NFR-P1: Retrieval latency and top-three results

**ID:** TC-NFR-P1 · **Req:** NFR-P1 · **Type:** Manual · **Level:** system

#### 3.13.1 Purpose

Measure manual and automatic retrieval latency and result count on staging.

#### 3.13.2 Inputs

Ready PDF and DOCX, fixed query set, staging browser/device, and timestamp capture.

#### 3.13.3 Expected Outputs & Pass/Fail Criteria

System returns up to the **top three semantically relevant passages within ≤10 seconds** of query submission. Record observed seconds and result count; no latency value is claimed until measured.

#### 3.13.4 Test Procedure

1. Execute ten predetermined manual queries and five qualifying automatic claims.
2. Time from query submission/claim detection to displayed results.
3. Record result count, source, elapsed seconds, and any missing-result case for every attempt.
4. Pass only when each tested query meets the SRS ≤10-second bound and results are relevant.

### 3.14 Case-TC-NFR-P2: ASR latency

**ID:** TC-NFR-P2 · **Req:** NFR-P2 · **Type:** Manual · **Level:** system

#### 3.14.1 Purpose

Measure microphone-to-interface transcript latency.

#### 3.14.2 Inputs

Staging, permitted microphone, scripted English phrases, browser/device recorded in §2.3, and timestamp capture.

#### 3.14.3 Expected Outputs & Pass/Fail Criteria

Live ASR text is displayed within **≤3 seconds** from speech capture at the device microphone, as stated in the SRS. Record each measured value.

#### 3.14.4 Test Procedure

1. Capture ten scripted phrases with visible/recorded start timestamps.
2. Record the timestamp when each transcript appears.
3. Calculate each end-to-end delay and compare with ≤3 seconds.
4. Retain anonymized transcript/timing evidence; do not include credentials.

### 3.15 Case-TC-NFR-P3: Concurrent score submission timing

**ID:** TC-NFR-P3 · **Req:** NFR-P3 · **Type:** Manual · **Level:** system

#### 3.15.1 Purpose

Measure panelist submission-to-dashboard timing and completion time.

#### 3.15.2 Inputs

Two panelists on two separate devices, same active student/session, timed score submissions.

#### 3.15.3 Expected Outputs & Pass/Fail Criteria

Each submission is reflected in the Score Consolidation Dashboard within **≤5 seconds**. All panelists can complete score submission for one student within **≤2 minutes** after the defense segment concludes.

#### 3.15.4 Test Procedure

1. Begin timing when the student’s defense segment concludes.
2. Submit scores from both panelists and record each server/visible dashboard update.
3. Verify both submissions are reflected within ≤5 seconds of their submission.
4. Stop the completion timer after all panelists submit; verify elapsed time ≤2 minutes.

### 3.16 Case-TC-NFR-P4: Ten simultaneous panelist sessions

**ID:** TC-NFR-P4 · **Req:** NFR-P4 · **Type:** Manual · **Level:** system

#### 3.16.1 Purpose

Verify the SRS minimum of ten simultaneous panelist sessions under live audio load.

#### 3.16.2 Inputs

Approved test load environment, ten concurrent panelist users/sessions, scripted audio streams, fixed retrieval queries, baseline run, monitoring access.

#### 3.16.3 Expected Outputs & Pass/Fail Criteria

At least **10 concurrent users** stream live audio. Transcription and retrieval show no degradation beyond NFR-P2 (**≤3 seconds**) and NFR-P1 (**≤10 seconds**) thresholds relative to the stated requirements. Report any disconnect, failed request, or threshold breach. No load result has yet been measured.

#### 3.16.4 Test Procedure

1. Record system resource baseline and run the same audio/query workload with one panelist.
2. Start ten concurrent assigned panelist sessions and stream the same controlled workload.
3. Record transcript latency, retrieval latency, errors, disconnections, and resource usage for each user.
4. Compare observations with the NFR-P1/P2 bounds; stop if staging stability is at risk.

### 3.17 Case-TC-NFR-P5: Document indexing size and latency boundary

**ID:** TC-NFR-P5 · **Req:** NFR-P5 · **Type:** Manual · **Level:** system

#### 3.17.1 Purpose

Verify indexing time and searchable readiness at the SRS size boundary.

#### 3.17.2 Inputs

Valid PDF and DOCX test documents including a document up to 50 MB, staging administrator, and timer.

#### 3.17.3 Expected Outputs & Pass/Fail Criteria

Indexing completes within **≤60 seconds for any tested document up to 50 MB** and status becomes ready/searchable. Record actual size and elapsed time for every format; no result is claimed before execution.

#### 3.17.4 Test Procedure

1. Record the exact byte size and file type of each test file.
2. Upload each document to the same test session and start timing at upload submission.
3. Stop timing only when status is `ready`; then query a unique phrase from that document.
4. Pass only if each file is searchable and completes within ≤60 seconds.

### 3.18 Case-TC-NFR-S1: AES-256 encryption at rest (descoped)

**ID:** TC-NFR-S1 · **Req:** NFR-S1 · **Type:** Manual; not executed · **Level:** not applicable

#### 3.18.1 Purpose

Record the explicit disposition of the AES-256 at-rest requirement.

#### 3.18.2 Inputs

[DECISION] Team decision permanently descoping AES-256 encryption at rest.

#### 3.18.3 Expected Outputs & Pass/Fail Criteria

No test pass or encryption implementation is claimed. Status is Descoped; the STD does not assert that documents are AES-256 encrypted.

#### 3.18.4 Test Procedure

1. Do not run an encryption test for this release.
2. Keep NFR-S1 marked Descoped in the RTM and record any scope change only through an approved requirements decision.

### 3.19 Case-TC-NFR-S2: Session-scoped document access

**ID:** TC-NFR-S2 · **Req:** NFR-S2 · **Type:** Automated · **Level:** integration

#### 3.19.1 Purpose

Verify only authenticated panelists and the Session Administrator assigned to a session can access that session’s documents.

#### 3.19.2 Inputs

Automated test fixtures for assigned and unassigned panelists, a different session, a ready document, and missing credentials.

#### 3.19.3 Expected Outputs & Pass/Fail Criteria

Authorized same-session requests succeed; unauthenticated, unassigned, and cross-session access is denied (401/403 as applicable); no document content leaks across sessions. Automated tests pass.

#### 3.19.4 Test Procedure

1. Run the full backend suite from `backend/`.
2. Confirm `Ran 91 tests ... OK`.
3. Confirm the named upload authorization and cross-session student tests are included.

**Automated evidence:** `backend/tests/test_document_upload_integration.py` — `test_invalid_formats_signatures_size_and_authorization`; `backend/tests/test_student_attribution.py` — `test_cross_session_student_is_rejected`; `backend/tests/test_automatic_claim_retrieval.py` — `test_cross_session_student_is_rejected_before_retrieval`.

### 3.20 Case-TC-NFR-S3: Transport security and deployment preflight

**ID:** TC-NFR-S3 · **Req:** NFR-S3 · **Type:** Manual · **Level:** system/integration

#### 3.20.1 Purpose

Verify TLS transport and exercise a clean-database migration/startup preflight without touching staging or production data.

#### 3.20.2 Inputs

Disposable empty local PostgreSQL database, migration configuration, local application environment, TLS inspection tool, and staging URL for read-only TLS inspection.

#### 3.20.3 Expected Outputs & Pass/Fail Criteria

All client/server data transmission uses HTTPS with **TLS 1.2 or higher**. On an empty disposable database, `alembic upgrade head` completes and schema check has no model drift. Application startup refuses missing, empty, or known-placeholder `SECRET_KEY`. The approved hardening requirement also specifies at least 32 characters; current code’s handling of short values is logged in INC-004 and does not meet that criterion.

#### 3.20.4 Test Procedure

1. Inspect the staging TLS protocol without submitting credentials; record negotiated protocol and certificate details.
2. Create a disposable empty local database; run `python -m alembic upgrade head` and `python -m alembic check`.
3. Run startup checks in isolated processes with `SECRET_KEY` missing, empty, placeholder, and a short non-placeholder value; record exit status and error.
4. Do not run migration commands against staging or production.
5. Compare the short-key result against INC-004; the case cannot pass until the minimum-length rule is implemented and verified.

**Supporting automated evidence:** `backend/tests/test_score_suggestion_migration.py` — `test_upgrade_creates_score_suggestions_table` (isolated migration test, not a full empty-database Alembic chain); `backend/tests/test_security_config.py` — `test_secret_key_rejects_missing_and_placeholder_values`.

### 3.21 Case-TC-NFR-S4: Close-session lockout and credential rotation

**ID:** TC-NFR-S4 · **Req:** NFR-S4 · **Type:** Automated · **Level:** integration

#### 3.21.1 Purpose

Confirm close invalidates panelist access on REST and WebSocket while preserving Session Administrator report access.

#### 3.21.2 Inputs

Active test session, assigned panelist, administrator, previously issued panelist JWT, fresh-token attempt, and closed-session login attempt.

#### 3.21.3 Expected Outputs & Pass/Fail Criteria

Old-token REST access is rejected; old-token WebSocket closes with 1008; a fresh token cannot bypass closure; new panelist login is rejected. Administrator can access summary and CSV. Automated suite result is **4/4 A1 tests passed**.

#### 3.21.4 Test Procedure

1. Run `python -m unittest discover -s tests -p "test_close_session_lockout.py"` from `backend/`.
2. Confirm four tests pass and retain output.
3. Verify the first test covers both REST and WebSocket replay; the other tests cover fresh-token bypass, new login, and administrator report access.

**Automated evidence:** `backend/tests/test_close_session_lockout.py` — `test_old_token_is_rejected_after_close_on_rest_and_websocket`, `test_fresh_token_cannot_bypass_closed_session`, `test_closed_session_rejects_new_panelist_login`, `test_admin_can_read_closed_session_summary_and_csv`.

### 3.22 Case-TC-NFR-S5: Score auditability

**ID:** TC-NFR-S5 · **Req:** NFR-S5 · **Type:** Manual · **Level:** system

#### 3.22.1 Purpose

Verify score submissions record a UTC timestamp and authenticated submitter and assess retention/access against the SRS.

#### 3.22.2 Inputs

Two panelist accounts, Session Administrator, one completed test session, audit records, and approved Teacher/Coordinator role if the path exists.

#### 3.22.3 Expected Outputs & Pass/Fail Criteria

Every score submission has the correct UTC timestamp and authenticated panelist identifier. Records are retained for the academic term and visible only to authorized Session Administrator/Teacher roles as the SRS states. Teacher access is not currently verified and is part of INC-002.

#### 3.22.4 Test Procedure

1. Submit one score as each panelist and record submission times.
2. Inspect the report/audit view and compare each row’s timestamp and user identifier to the test submissions.
3. Verify an unassigned panelist cannot inspect audit records.
4. Verify term-duration retention from approved system evidence; do not infer it from a single test run.
5. Attempt the Teacher/Coordinator access path only if implemented; record absence as a defect, not a pass.

**Supporting automated evidence:** `backend/tests/test_reports.py` — `test_latest_audits_are_keyed_by_criterion_in_payload`; `backend/tests/test_score_reasoning.py` — `test_websocket_never_broadcasts_peer_assessment_data`.

### 3.23 Case-TC-NFR-R1: Scheduled-session uptime

**ID:** TC-NFR-R1 · **Req:** NFR-R1 · **Type:** Manual · **Level:** system

#### 3.23.1 Purpose

Measure availability over scheduled defense sessions.

#### 3.23.2 Inputs

Approved uptime/health-check logs covering the defined evaluation period and schedule of defense sessions.

#### 3.23.3 Expected Outputs & Pass/Fail Criteria

Uptime is at least **99% during scheduled defense sessions**, equivalent to approximately 14.4 minutes maximum downtime per 24-hour period as stated in the SRS. No measurement period is claimed in this draft.

#### 3.23.4 Test Procedure

1. Obtain timestamped health-check and incident records for the complete scheduled-session evaluation period.
2. Exclude only maintenance windows explicitly approved in the measurement plan.
3. Calculate uptime and downtime; compare with ≥99%.
4. Record the period, source logs, calculation, and incidents.

### 3.24 Case-TC-NFR-R2: ASR interruption warning and manual scoring

**ID:** TC-NFR-R2 · **Req:** NFR-R2 · **Type:** Manual · **Level:** system

#### 3.24.1 Purpose

Verify ASR interruption is detected promptly and scoring remains available.

#### 3.24.2 Inputs

Active session, two panelists, controlled ASR interruption, stopwatch/video timestamp, and rubric.

#### 3.24.3 Expected Outputs & Pass/Fail Criteria

A visible warning appears to all active panelists within **≤5 seconds** of interruption detection. Manual score entry remains fully functional while ASR is unavailable.

#### 3.24.4 Test Procedure

1. Start an active session with both panelists connected.
2. Record the time the controlled ASR interruption is detected.
3. Record when each panelist sees the warning; compare each with ≤5 seconds.
4. Enter and submit a manual score while ASR remains unavailable; verify successful persistence.
5. Restore ASR and record recovery behavior.

### 3.25 Case-TC-NFR-R3: Score persistence and confirmation latency

**ID:** TC-NFR-R3 · **Req:** NFR-R3 · **Type:** Manual · **Level:** system

#### 3.25.1 Purpose

Verify score persistence and visible confirmation within the SRS time limit.

#### 3.25.2 Inputs

Active session, panelist account, valid manual score, browser/network timestamp capture, and database/report verification access.

#### 3.25.3 Expected Outputs & Pass/Fail Criteria

Each submission is persisted to the server database and a visible confirmation appears within **≤2 seconds** of submission.

#### 3.25.4 Test Procedure

1. Submit ten valid scores individually and timestamp each submit action.
2. Record visible confirmation time and persisted record time for each.
3. Refresh after confirmation and verify submitted values remain.
4. Pass only if both persistence and confirmation are within ≤2 seconds for every measured submission.

### 3.26 Case-TC-NFR-R4: Refresh and session-state recovery

**ID:** TC-NFR-R4 · **Req:** NFR-R4 · **Type:** Automated · **Level:** unit

#### 3.26.1 Purpose

Verify partial, unsubmitted scores and selected student state survive a refresh/reload.

#### 3.26.2 Inputs

Frontend store fixtures with two students, partial overrides, selected-student index, and reload/storage restoration.

#### 3.26.3 Expected Outputs & Pass/Fail Criteria

Refresh restores the selected student and its own score partition; data from one student is not substituted for another. Automated test passes.

#### 3.26.4 Test Procedure

1. Run `npm test` from `frontend/`.
2. Confirm `# tests 39`, `# pass 39`, and `# fail 0`.
3. Confirm the named refresh and per-student tests below are included.

**Automated evidence:** `frontend/src/store/sessionStore.test.js` — `refresh restores the selected student and its partition`, `custom scores, suggestions and submissions remain student-specific`.

### 3.27 Case-TC-NFR-R5: Post-close report availability and timing

**ID:** TC-NFR-R5 · **Req:** NFR-R5 · **Type:** Manual · **Level:** system

#### 3.27.1 Purpose

Measure post-close report availability and check the Teacher role required by the SRS.

#### 3.27.2 Inputs

Closed test session, Session Administrator, panelist, approved Teacher/Coordinator account/path if implemented, and timer.

#### 3.27.3 Expected Outputs & Pass/Fail Criteria

SRS requires the score summary report to be available for Teacher download within **≤30 seconds** after the Session Administrator closes the session. The implemented administrator path is not a substitute for the required Teacher path. A pass requires an authorized Teacher/Coordinator route within the limit and panelists remaining locked out.

#### 3.27.4 Test Procedure

1. Start the timer when the administrator marks the session closed.
2. Attempt report access through the approved Teacher/Coordinator role and record the first successful download time.
3. Verify panelist access is rejected after closure.
4. Record the administrator path separately; do not count it as the Teacher requirement passing.
5. If no Teacher route exists, mark the case Blocked/Fail at execution and link INC-002.

## Appendix (Test Logs)

### A.1 Log for Test n

[VERIFIED] Full backend and frontend suites were executed on 2026-10-16 against merged `dev` at `f7f79fc`. Manual/system rows are intentionally left without a result until executed in the specified environment.

| Case ID | Date | Tester | Environment | Result | Evidence | Notes |
|---|---|---|---|---|---|---|
| TC-1.1 |  |  |  |  |  | Manual system execution pending. |
| TC-1.2 |  |  |  |  |  | Manual staging latency test pending. |
| TC-1.3 |  |  |  |  |  | Manual faculty/scenario acceptance execution pending. The automated supporting unit test passed in the full backend suite but does not measure Cohen’s Kappa or the session incompleteness target. |
| TC-1.4 |  |  |  |  |  | Manual missing-criterion highlight test pending. Automated score rejection and store fallback tests ran in full suites. |
| TC-2.1 |  |  |  |  |  | Manual staging PDF+DOCX multi-document flow pending. Local fixture test ran in backend suite; not staging evidence. |
| TC-2.2 | 2026-10-16 | Tech Lead | Windows; Python 3.13.14; backend unittest fixtures | Pass | Full backend run: `Ran 91 tests in 63.566s` / `OK`; `backend/tests/test_automatic_claim_retrieval.py` named tests listed in TC-2.2 | Automated integration fixture. |
| TC-2.3 |  |  |  |  |  | Manual query/outage tests not run; implementation gap INC-003 identified by code inspection. |
| TC-3.1 |  |  |  |  |  | Two-device concurrency, timing, and no-auto-advance staging test pending. |
| TC-3.2 |  |  |  |  |  | CSV/print manual browser test pending; Teacher path gap INC-002. Automated report tests ran in backend/frontend suites. |
| TC-4.1 |  |  |  |  |  | Manual session-creation system test pending. |
| TC-4.2 | 2026-10-16 | Tech Lead | Windows; Python 3.13.14 and Node v22.20.0; local test suites | Pass | Backend `Ran 91 tests in 63.566s` / `OK`; frontend `# tests 39`, `# pass 39`, `# fail 0` | Automated rubric tests passed. |
| TC-4.3 | 2026-10-16 | Tech Lead | Windows; Python 3.13.14; backend unittest fixtures | Pass | Full backend run: `Ran 91 tests in 63.566s` / `OK`; `backend/tests/test_session_lifecycle.py` named tests listed in TC-4.3 | Automated readiness/lifecycle tests passed. |
| TC-NFR-P1 |  |  |  |  |  | Manual timing not measured. |
| TC-NFR-P2 |  |  |  |  |  | Manual timing not measured. |
| TC-NFR-P3 |  |  |  |  |  | Two-device submission timing not measured. |
| TC-NFR-P4 |  |  |  |  |  | Ten-user load test not run. |
| TC-NFR-P5 |  |  |  |  |  | 50 MB/60-second boundary test not run. |
| TC-NFR-S1 |  |  |  |  |  | Not run; AES-256 at rest is descoped. |
| TC-NFR-S2 | 2026-10-16 | Tech Lead | Windows; Python 3.13.14; backend unittest fixtures | Pass | Full backend run: `Ran 91 tests in 63.566s` / `OK`; named authorization tests listed in TC-NFR-S2 | Automated local authorization tests passed. |
| TC-NFR-S3 |  |  |  |  |  | Staging TLS, clean empty-DB Alembic chain/check, and startup preflight not run; INC-004 remains open. |
| TC-NFR-S4 | 2026-10-16 | Tech Lead | Windows; Python 3.13.14; SQLite fixtures; FastAPI TestClient | Pass | `python -m unittest discover -s tests -p "test_close_session_lockout.py"`; `Ran 4 tests in 1.469s` / `OK`. Full suite also `Ran 91 tests in 63.566s` / `OK`. | Old-token REST and WebSocket replay are tested in one method; see method names in TC-NFR-S4. |
| TC-NFR-S5 |  |  |  |  |  | Manual retention/role-access check pending; Teacher access gap INC-002. |
| TC-NFR-R1 |  |  |  |  |  | Scheduled-session uptime measurement period not supplied. |
| TC-NFR-R2 |  |  |  |  |  | Timed staging interruption test pending. |
| TC-NFR-R3 |  |  |  |  |  | Timed staging persistence/confirmation test pending. |
| TC-NFR-R4 | 2026-10-16 | Tech Lead | Windows; Node v22.20.0; Node `node:test` | Pass | `npm test`; `# tests 39`, `# pass 39`, `# fail 0`; `frontend/src/store/sessionStore.test.js` | Automated refresh/per-student tests passed. |
| TC-NFR-R5 |  |  |  |  |  | Teacher-path and ≤30-second timing test pending; INC-002. |

### A.2 Test Results

| Level / suite | Executed | Passed | Failed | Blocked/not run | Pass rate / note |
|---|---:|---:|---:|---:|---|
| Backend automated suite (unit + integration; not separately classified by runner) | 91 | 91 | 0 | 0 | 100%; `Ran 91 tests in 63.566s`, `OK`. |
| Frontend automated unit suite | 39 | 39 | 0 | 0 | 100%; Node output `# tests 39`, `# pass 39`, `# fail 0`. |
| Automated suite total | 130 | 130 | 0 | 0 | 100%; backend and frontend totals are distinct test methods. |
| Manual system/acceptance tests | 0 | 0 | 0 | 20 | Not executed; see blank A.1 rows. |
| Acceptance tests | 0 | 0 | 0 | Not run | Faculty execution/evidence not supplied. |
| Usability tests | 0 | 0 | 0 | Not run | SUS/TAM/NASA-TLX/task success/time-on-task execution not supplied. |
| Descoped NFR-S1 | 0 | 0 | 0 | N/A | Excluded by decision. |

[VERIFIED] The prior count discrepancy is reconciled: baseline 82 + 5 freeze-hardening tests + 4 A1 tests = 91 backend tests. The A1 suite contains four test methods; the first method covers both REST and WebSocket replay. The full backend count is 91, not 88. The A1 four-test count is included in, not added again to, the full 91.

| SRS metric | Required target | Measured result |
|---|---|---|
| NFR-P1 retrieval | Top three semantically relevant passages within ≤10 seconds | Not measured |
| NFR-P2 ASR | Transcript latency ≤3 seconds from microphone capture | Not measured |
| NFR-P3 consolidation | Each submission reflected within ≤5 seconds; all panelists complete within ≤2 minutes | Not measured |
| NFR-P4 concurrent sessions | 10 simultaneous panelist sessions without degradation beyond NFR-P1/P2 | Not measured |
| NFR-P5 indexing | ≤60 seconds for a document up to 50 MB | Not measured |
| FR-1.3 validation | Cohen’s Kappa ≥0.70; unscored/incomplete criteria ≤10% per session | Not measured; approved scenario/ground-truth set not supplied |
| FR-2.3 search reduction | ≥50% faster than unaided manual document search | Not measured |
| FR-3.1 scoring accuracy | Score entry errors ≤5% per session; zero manual tabulation errors | Not measured |
| FR-1.4/FR-3.2 completeness | Zero missing score entries in a completed session | Not measured in a staging defense |
| NFR-S3 transport | HTTPS with TLS 1.2 or higher | Not measured |
| NFR-R1 uptime | ≥99% during scheduled defense sessions | Not measured |
| NFR-R2 interruption warning | ≤5 seconds after ASR interruption detection | Not measured |
| NFR-R3 persistence/confirmation | Both within ≤2 seconds of submission | Not measured |
| NFR-R5 report | Teacher report within ≤30 seconds after close | Not measured; Teacher path gap INC-002 |

### A.3 Incident Report

| Incident ID | Case / requirement | Observed defect or gap | Resolution / current status |
|---|---|---|---|
| INC-001 | TC-NFR-S4 / NFR-S4 | [VERIFIED] Before A1, an already-issued panelist JWT remained accepted by a protected REST endpoint after close (HTTP 200 instead of expected rejection). | [VERIFIED] Fixed in merged `dev` commit `f7f79fc`: close rotates assigned panelist credentials and authorization rejects closed-session panelists. The A1 focused suite passes 4/4. |
| INC-002 | TC-3.2, TC-NFR-S5, TC-NFR-R5 / FR-3.2 | [VERIFIED] Current report routes authorize Session Administrators after close; no distinct Teacher/Coordinator authentication/report path was found. The SRS requires Teacher report availability and audit access. | Open requirements/implementation discrepancy. Administrator route is not a Teacher pass. Document owner must confirm role policy and reconcile SRS wording or implement the Teacher path. |
| INC-003 | TC-2.3 / FR-2.3 and manual-query fallback constraint | [VERIFIED] `backend/app/api/routes/documents.py` calls `SemanticRetrievalEngine.query`; it catches `ValueError` only. FAISS/import/runtime failures are not routed to a separate manual search mechanism. Lexical fallback is inside the retrieval engine after FAISS search succeeds, not after retrieval-engine outage. | Open implementation gap against the requirement that manual document query remain available when retrieval is down. No outage test was run; stage outage behavior remains unverified and must not be marked Pass. |
| INC-004 | TC-NFR-S3 / A4 secret-key hardening | [VERIFIED] `backend/app/core/security.py::_load_secret_key()` rejects missing/empty and known placeholders, but does not enforce a 32-character minimum. `backend/tests/test_security_config.py::test_secret_key_rejects_missing_and_placeholder_values` accepts a 16-character non-placeholder test value. | Open implementation gap against the A4 requirement. The existing test passing does not prove the minimum-length requirement. Do not deploy based on this STD; fix and retest the minimum-length rule, and independently verify staging/production environment configuration before deployment. |
