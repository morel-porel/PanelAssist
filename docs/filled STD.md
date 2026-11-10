# 

## **CEBU INSTITUTE OF TECHNOLOGY**

***UNIVERSITY***

*COLLEGE OF COMPUTER STUDIES*

# 

# 

## 

## 

# **Software Test Document**

## *for*

## PanelAssist

***Change History***

| Version | Date | Author(s) | Description |
| :---- | :---- | :---- | :---- |
| *1.0* | *October 16, 2026* | *Muriel Pacio* | *Draft* |

***Table of Contents***

[**1\.  Introduction	7**](#introduction)

[1.1.  System Overview	7](#heading=)

[1.2.  Test Approach	7](#heading=)

[1.3.  Definitions and Acronyms	7](#heading=)

[2\.  Test Plan	9](#heading=)

[2.1  Features to be Tested	9](#heading=)

[2.2  Features not to be Tested	12](#heading=)

[3.3  Testing Tools and Environment	13](#3.3-testing-tools-and-environment)

[3\.  Test Cases	15](#heading=)

[3.0 RTM-derived case inventory	15](#3.0-rtm-derived-case-inventory)

[3.1 Case-TC-1.1: Authentication, session access, and password visibility controls	18](#3.1-case-tc-1.1:-authentication,-session-access,-and-password-visibility-controls)

[3.1.1  Purpose	18](#heading=)

[3.1.2  Inputs	18](#heading=)

[3.1.3  Expected Outputs & Pass/Fail Criteria	18](#heading=)

[3.1.4  Test Procedure	18](#heading=)

[3.2 Case-TC-1.2: Live English audio capture and transcription	19](#3.2-case-tc-1.2:-live-english-audio-capture-and-transcription)

[3.2.1  Purpose	19](#3.2.1-purpose)

[3.2.2 Inputs	19](#3.2.2-inputs)

[3.2.3  Expected Outputs & Pass/Fail Criteria	19](#3.2.3-expected-outputs-&-pass/fail-criteria)

[3.2.4  Test Procedure	19](#3.2.4-test-procedure)

[3.3 Case-TC-1.3: Advisory rubric suggestions and panelist override	19](#3.3-case-tc-1.3:-advisory-rubric-suggestions-and-panelist-override)

[3.3.1  Purpose	19](#3.3.1-purpose)

[3.3.2 Inputs	19](#3.3.2-inputs)

[3.3.3  Expected Outputs & Pass/Fail Criteria	20](#3.3.3-expected-outputs-&-pass/fail-criteria)

[3.3.4  Test Procedure	20](#3.3.4-test-procedure)

[3.4 Case-TC-1.4: Manual scoring and missing-criterion validation	20](#3.4-case-tc-1.4:-manual-scoring-and-missing-criterion-validation)

[3.4.1  Purpose	20](#3.4.1-purpose)

[3.4.2 Inputs	20](#3.4.2-inputs)

[3.4.3  Expected Outputs & Pass/Fail Criteria	20](#3.4.3-expected-outputs-&-pass/fail-criteria)

[3.4.4  Test Procedure	21](#3.4.4-test-procedure)

[3.5 Case-TC-2.1: PDF/DOCX and multi-document upload, indexing, and retrieval	21](#3.5-case-tc-2.1:-pdf/docx-and-multi-document-upload,-indexing,-and-retrieval)

[3.5.1  Purpose	21](#3.5.1-purpose)

[3.5.2 Inputs	21](#3.5.2-inputs)

[3.5.3  Expected Outputs & Pass/Fail Criteria	21](#3.5.3-expected-outputs-&-pass/fail-criteria)

[3.5.4  Test Procedure	21](#3.5.4-test-procedure)

[3.6 Case-TC-2.2: Automatic claim detection and passage retrieval	22](#3.6-case-tc-2.2:-automatic-claim-detection-and-passage-retrieval)

[3.6.1  Purpose	22](#3.6.1-purpose)

[3.6.2 Inputs	22](#3.6.2-inputs)

[3.6.3  Expected Outputs & Pass/Fail Criteria	22](#3.6.3-expected-outputs-&-pass/fail-criteria)

[3.6.4  Test Procedure	22](#3.6.4-test-procedure)

[3.7 Case-TC-2.3: Manual query and retrieval-outage fallback	23](#3.7-case-tc-2.3:-manual-query-and-retrieval-outage-fallback)

[3.7.1  Purpose	23](#3.7.1-purpose)

[3.7.2 Inputs	23](#3.7.2-inputs)

[3.7.3  Expected Outputs & Pass/Fail Criteria	23](#3.7.3-expected-outputs-&-pass/fail-criteria)

[3.7.4  Test Procedure	23](#3.7.4-test-procedure)

[3.8 Case-TC-3.1: Per-student isolation and concurrent panelists	24](#3.8-case-tc-3.1:-per-student-isolation-and-concurrent-panelists)

[3.8.1  Purpose	24](#3.8.1-purpose)

[3.8.2 Inputs	24](#3.8.2-inputs)

[3.8.3  Expected Outputs & Pass/Fail Criteria	24](#3.8.3-expected-outputs-&-pass/fail-criteria)

[3.8.4  Test Procedure	24](#3.8.4-test-procedure)

[3.9 Case-TC-3.2: CSV, browser print, and post-close report access	25](#3.9-case-tc-3.2:-csv,-browser-print,-and-post-close-report-access)

[3.9.1  Purpose	25](#3.9.1-purpose)

[3.9.2 Inputs	25](#3.9.2-inputs)

[3.9.3  Expected Outputs & Pass/Fail Criteria	25](#3.9.3-expected-outputs-&-pass/fail-criteria)

[3.9.4  Test Procedure	25](#3.9.4-test-procedure)

[3.10 Case-TC-4.1: Session creation and configuration	26](#3.10-case-tc-4.1:-session-creation-and-configuration)

[3.10.1  Purpose	26](#3.10.1-purpose)

[3.10.2 Inputs	26](#3.10.2-inputs)

[3.10.3  Expected Outputs & Pass/Fail Criteria	26](#3.10.3-expected-outputs-&-pass/fail-criteria)

[3.10.4  Test Procedure	26](#3.10.4-test-procedure)

[3.11 Case-TC-4.2: Criterion library and custom rubric validation	27](#3.11-case-tc-4.2:-criterion-library-and-custom-rubric-validation)

[3.11.1  Purpose	27](#3.11.1-purpose)

[3.11.2 Inputs	27](#3.11.2-inputs)

[3.11.3  Expected Outputs & Pass/Fail Criteria	27](#3.11.3-expected-outputs-&-pass/fail-criteria)

[3.11.4  Test Procedure	27](#3.11.4-test-procedure)

[3.12 Case-TC-4.3: Readiness, start, notification, and close	27](#3.12-case-tc-4.3:-readiness,-start,-notification,-and-close)

[3.12.1  Purpose	27](#3.12.1-purpose)

[3.12.2 Inputs	27](#3.12.2-inputs)

[3.12.3  Expected Outputs & Pass/Fail Criteria	28](#3.12.3-expected-outputs-&-pass/fail-criteria)

[3.12.4  Test Procedure	28](#3.12.4-test-procedure)

[3.13 Case-TC-NFR-P1: Retrieval latency and top-three results	28](#3.13-case-tc-nfr-p1:-retrieval-latency-and-top-three-results)

[3.13.1  Purpose	28](#3.13.1-purpose)

[3.13.2 Inputs	28](#3.13.2-inputs)

[3.13.3  Expected Outputs & Pass/Fail Criteria	28](#3.13.3-expected-outputs-&-pass/fail-criteria)

[3.13.4  Test Procedure	28](#3.13.4-test-procedure)

[3.14 Case-TC-NFR-P2: ASR latency	29](#3.14-case-tc-nfr-p2:-asr-latency)

[3.14.1  Purpose	29](#3.14.1-purpose)

[3.14.2 Inputs	29](#3.14.2-inputs)

[3.14.3  Expected Outputs & Pass/Fail Criteria	29](#3.14.3-expected-outputs-&-pass/fail-criteria)

[3.14.4  Test Procedure	29](#3.14.4-test-procedure)

[3.15 Case-TC-NFR-P3: Concurrent score submission timing	29](#3.15-case-tc-nfr-p3:-concurrent-score-submission-timing)

[3.15.1  Purpose	29](#3.15.1-purpose)

[3.15.2 Inputs	29](#3.15.2-inputs)

[3.15.3  Expected Outputs & Pass/Fail Criteria	29](#3.15.3-expected-outputs-&-pass/fail-criteria)

[3.15.4  Test Procedure	29](#3.15.4-test-procedure)

[3.16 Case-TC-NFR-P4: Ten simultaneous panelist sessions	30](#3.16-case-tc-nfr-p4:-ten-simultaneous-panelist-sessions)

[3.16.1  Purpose	30](#3.16.1-purpose)

[3.16.2 Inputs	30](#3.16.2-inputs)

[3.16.3  Expected Outputs & Pass/Fail Criteria	30](#3.16.3-expected-outputs-&-pass/fail-criteria)

[3.16.4  Test Procedure	30](#3.16.4-test-procedure)

[3.17 Case-TC-NFR-P5: Document indexing size and latency boundary	30](#3.17-case-tc-nfr-p5:-document-indexing-size-and-latency-boundary)

[3.17.1  Purpose	30](#3.17.1-purpose)

[3.17.2 Inputs	30](#3.17.2-inputs)

[3.17.3  Expected Outputs & Pass/Fail Criteria	30](#3.17.3-expected-outputs-&-pass/fail-criteria)

[3.17.4  Test Procedure	30](#3.17.4-test-procedure)

[3.18  Case-TC-NFR-S1: AES-256 encryption at rest (descoped)	31](#3.18-case-tc-nfr-s1:-aes-256-encryption-at-rest-\(descoped\))

[3.18.1  Purpose	31](#3.18.1-purpose)

[3.18.2 Inputs	31](#3.18.2-inputs)

[3.18.3  Expected Outputs & Pass/Fail Criteria	31](#3.18.3-expected-outputs-&-pass/fail-criteria)

[3.18.4  Test Procedure	31](#3.18.4-test-procedure)

[3.19 Case-TC-NFR-S2: Session-scoped document access	31](#3.19-case-tc-nfr-s2:-session-scoped-document-access)

[3.19.1  Purpose	31](#3.19.1-purpose)

[3.19.2 Inputs	31](#3.19.2-inputs)

[3.19.3  Expected Outputs & Pass/Fail Criteria	31](#3.19.3-expected-outputs-&-pass/fail-criteria)

[3.19.4  Test Procedure	32](#3.19.4-test-procedure)

[3.20 Case-TC-NFR-S3: Transport security and deployment preflight	32](#3.20-case-tc-nfr-s3:-transport-security-and-deployment-preflight)

[3.20.1  Purpose	32](#3.20.1-purpose)

[3.20.2 Inputs	32](#3.20.2-inputs)

[3.20.3  Expected Outputs & Pass/Fail Criteria	32](#3.20.3-expected-outputs-&-pass/fail-criteria)

[3.20.4  Test Procedure	32](#3.20.4-test-procedure)

[3.21 Case-TC-NFR-S4: Close-session lockout and credential rotation	33](#3.21-case-tc-nfr-s4:-close-session-lockout-and-credential-rotation)

[3.21.1  Purpose	33](#3.21.1-purpose)

[3.21.2 Inputs	33](#3.21.2-inputs)

[3.21.3  Expected Outputs & Pass/Fail Criteria	33](#3.21.3-expected-outputs-&-pass/fail-criteria)

[3.21.4  Test Procedure	33](#3.21.4-test-procedure)

[3.22 Case-TC-NFR-S5: Score auditability	33](#3.22-case-tc-nfr-s5:-score-auditability)

[3.22.1  Purpose	33](#3.22.1-purpose)

[3.22.2 Inputs	34](#3.22.2-inputs)

[3.22.3  Expected Outputs & Pass/Fail Criteria	34](#3.22.3-expected-outputs-&-pass/fail-criteria)

[3.22.4  Test Procedure	34](#3.22.4-test-procedure)

[3.23 Case-TC-NFR-R1: Scheduled-session uptime	34](#3.23-case-tc-nfr-r1:-scheduled-session-uptime)

[3.23.1  Purpose	34](#3.23.1-purpose)

[3.23.2 Inputs	34](#3.23.2-inputs)

[3.23.3  Expected Outputs & Pass/Fail Criteria	34](#3.23.3-expected-outputs-&-pass/fail-criteria)

[3.23.4  Test Procedure	35](#3.23.4-test-procedure)

[3.24 Case-TC-NFR-R2: ASR interruption warning and manual scoring	35](#3.24-case-tc-nfr-r2:-asr-interruption-warning-and-manual-scoring)

[3.24.1  Purpose	35](#3.24.1-purpose)

[3.24.2 Inputs	35](#3.24.2-inputs)

[3.24.3  Expected Outputs & Pass/Fail Criteria	35](#3.24.3-expected-outputs-&-pass/fail-criteria)

[3.24.4  Test Procedure	35](#3.24.4-test-procedure)

[3.25 Case-TC-NFR-R3: Score persistence and confirmation latency	35](#3.25-case-tc-nfr-r3:-score-persistence-and-confirmation-latency)

[3.25.1  Purpose	35](#3.25.1-purpose)

[3.25.2 Inputs	35](#3.25.2-inputs)

[3.25.3  Expected Outputs & Pass/Fail Criteria	36](#3.25.3-expected-outputs-&-pass/fail-criteria)

[3.25.4  Test Procedure	36](#3.25.4-test-procedure)

[3.26 Case-TC-NFR-R4: Refresh and session-state recovery	36](#3.26-case-tc-nfr-r4:-refresh-and-session-state-recovery)

[3.26.1  Purpose	36](#3.26.1-purpose)

[3.26.2 Inputs	36](#3.26.2-inputs)

[3.26.3  Expected Outputs & Pass/Fail Criteria	36](#3.26.3-expected-outputs-&-pass/fail-criteria)

[3.26.4  Test Procedure	36](#3.26.4-test-procedure)

[3.27 Case-TC-NFR-R5: Post-close report availability and timing	36](#3.27-case-tc-nfr-r5:-post-close-report-availability-and-timing)

[3.27.1  Purpose	37](#3.27.1-purpose)

[3.27.2 Inputs	37](#3.27.2-inputs)

[3.27.3  Expected Outputs & Pass/Fail Criteria	37](#3.27.3-expected-outputs-&-pass/fail-criteria)

[3.27.4  Test Procedure	37](#3.27.4-test-procedure)

[Appendix  (Test Logs)	38](#heading=)

[A.1  Log for Test n	38](#heading=)

[A.2  Test Results	51](#heading=)

[A.3  Incident Report	56](#heading=)

1. # ***Introduction*** {#introduction}

   1. ## ***System Overview***

PanelAssist is a web-based assistive system for faculty panelists conducting capstone and thesis oral defenses. It supports live English transcription, rubric-aligned advisory communication-score suggestions, retrieval of passages from submitted project documents, manual scoring, and multi-panelist score consolidation. The system does not compute, display, or suggest a final grade. AI output is advisory and may be overridden or dismissed by panelists. Access is session-scoped. The implementation uses a React/Vite frontend and FastAPI backend with SQLAlchemy/Alembic persistence, PostgreSQL in deployment, streaming ASR, NLP scoring, and document retrieval. 

2. ## ***Test Approach***

The test levels follow SPMP §7.2:

* **Unit:** backend unittest and frontend npm test (node:test).  
* **Integration:** API, persistence, migration, document indexing/retrieval, authorization, and WebSocket checks using local test fixtures.  
* **System:** end-to-end workflow on staging.  
* **Acceptance:** faculty acceptance scenarios.  
* **Usability:** SUS, TAM, NASA-TLX, task success, and time-on-task.

The automated unit/integration suites were run on 2026-10-16 and passed. Manual staging, faculty acceptance, and usability testing are planned in this document. The automated suites do not measure staging performance. Manual scoring and manual document query are required fallback workflows; see TC-1.4 and TC-2.3.

3. ## ***Definitions and Acronyms***

| Term | Definition |
| ----- | ----- |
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

2. # ***Test Plan***

## ***2.1  Features to be Tested***

The following implementation areas are present in merged dev. This status indicates code presence, not completion of manual staging execution. Requirements with open scope gaps are marked Partial.

| Requirement | Merged feature in scope | Status |
| ----- | ----- | ----- |
| FR-1.1 | Panelist authentication, session access, student selection, and password visibility controls | Merged |
| FR-1.2 | English audio capture and ASR transcription | Merged; latency system test pending |
| FR-1.3 | Rubric-aligned advisory score suggestions | Merged |
| FR-1.4 | Manual criterion scoring, optional per-criterion score reasoning, per-student submission state, and confirmation detail | Merged; missing-criterion UI check pending |
| FR-2.1 | PDF/DOCX upload, indexing, document list, and readiness status | Merged; browser staging and multi-document check pending |
| FR-2.2 | Automatic claim detection and advisory passage retrieval | Merged |
| FR-2.3 | Panelist-entered manual document query | Partial against the outage fallback constraint; see INC-003 |
| FR-3.1 | Per-student multi-panelist score consolidation | Merged; concurrent timing and two-device system checks pending |
| FR-3.2 | Session summary, CSV export, and browser-native print | Partial: Session Administrators have post-close access; a distinct Teacher/Coordinator report path is not implemented (INC-002) |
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

## ***2.2  Features not to be Tested***

These items are deferred, descoped, or outside the Capstone 2 test scope:

* Optional/deferred document upload: deferred; the current readiness gate requires an indexed document.  
* AES-256 encryption at rest (NFR-S1): permanently descoped by team decision.  
* Bisaya or code-switched ASR: out of scope; English-only ASR is the project decision.  
* Document content-grading: out of scope; retrieved text is evidence for panelists, not an automated grade.  
* Panelist comments on the report: deferred.  
* Numbered claim references: deferred.  
* Transcript export: deferred.  
* Floating document viewer: deferred.  
* Edit Session page: deferred.  
* AI-generated rationale for score suggestions: deferred; suggestions remain advisory.  
* Responsive live-grading redesign: deferred.  
* Automated speaker diarization: out of scope.  
* Full application navigation: excluded from this test scope; the navigation owner should add it if the feature is included in the final merged release.

These exclusions do not waive the product constraints: no final grade, advisory AI output, manual scoring and document-query fallback, and session-scoped access.

## ***3.3  Testing Tools and Environment*** {#3.3-testing-tools-and-environment}

| Item | Value / record |
| ----- | ----- |
| Operating system | Windows on the local test machine. |
| Python | Python 3.13.14. |
| Backend test framework | Python unittest; python \-m unittest discover \-s tests \-p "test\_\*.py" from backend/. |
| Node.js | v22.20.0. |
| npm | 10.9.3. |
| Frontend test framework | Node node:test; npm test from frontend/. |
| PostgreSQL | Client: psql 18.3. Server version: record the version used for staging/system testing. Local automated fixtures use SQLite in several tests. |
| Migration tool | Alembic; current head e84b2d9c610a. |
| Document baselines | SRS v1.8 by Base (2026-10-15); SDD v2.1 by Casas (2026-10-15); SPMP v1.1 (published 2026-09-28). |
| Staging | https\://panelassistdev.murielpacio.com. |
| Browser | Record browser name and exact version for each system test. |
| Primary device | Record OS, model, and browser/version before execution. |
| Concurrent-panelist devices | Use two physically separate devices for concurrent tests; record both OS/model/browser versions. A second browser profile alone does not satisfy the two-device condition. |
| Seeded demo session | Session code DEF-TEST-01; students Maria Santos and Jose Reyes. Use the approved test environment only. |
| Sample documents | test\_pdf\_and\_docx\_upload\_index\_and\_retrieve creates PDF and DOCX fixtures in memory (appendix.pdf, research.DOCX). Prepare separate approved staging copies for manual tests. |
| Test accounts | Session Administrator, assigned Panelist 1, assigned Panelist 2, unassigned panelist, and Teacher/Coordinator if that role has an approved test path. Use roles only in the STD; never record passwords, tokens, or secrets. |

3. # ***Test Cases***

### 3.0 RTM-derived case inventory {#3.0-rtm-derived-case-inventory}

Every requirement ID and Test Case ID below matches the current RTM Traceability Matrix STD Reference column. The current RTM has an ID for each of its 27 requirements; the existing IDs are retained unchanged.

| ID | Req | Case | Type | Level |
| ----- | ----- | ----- | ----- | ----- |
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

## ***3.1 Case-TC-1.1: Authentication, session access, and password visibility controls*** {#3.1-case-tc-1.1:-authentication,-session-access,-and-password-visibility-controls}

**ID:** TC-1.1 · **Req:** FR-1.1 · **Type:** Manual · **Level:** system

### ***3.1.1  Purpose***

Verify assigned panelist access and the show/hide behavior for all four password/code fields: administrator password, session-login password, session-join password, and panelist access code. 

### ***3.1.2  Inputs***

Staging URL, approved administrator and assigned panelist accounts, one valid session, and one invalid session/code combination. Use roles only in this document; obtain credentials through the project’s secure channel. 

### ***3.1.3  Expected Outputs & Pass/Fail Criteria***

Valid authorized users reach only their permitted session. Invalid credentials are rejected. Each of the four controls alternates its own field between masked and visible text and has a clear accessible label. No credential is written into screenshots or test logs. 

### ***3.1.4  Test Procedure***

1. Open the staging sign-in page and attempt a deliberately invalid session/panelist credential; verify access is denied.  
2. Sign in as the assigned panelist and verify the intended session dashboard and student list load.  
3. On the administrator sign-in page, toggle the administrator password visibility twice; verify masked → visible → masked.  
4. On the panelist session-login form, repeat the same check for the session password.  
5. In session administration, repeat for the session-join password and panelist access code; verify each control affects only its own field and is keyboard accessible.  
6. Sign out and verify a protected page cannot be reached with the expired/removed browser session.

## ***3.2 Case-TC-1.2: Live English audio capture and transcription*** {#3.2-case-tc-1.2:-live-english-audio-capture-and-transcription}

**ID:** TC-1.2 · **Req:** FR-1.2 · **Type:** Manual · **Level:** system 

### ***3.2.1  Purpose*** {#3.2.1-purpose}

Verify live English audio reaches the active panelist interface and that displayed transcript remains advisory and attributable to the selected student. 

### ***3.2.2 Inputs*** {#3.2.2-inputs}

Active seeded session, assigned panelist account, permitted microphone, short scripted English utterances, and staging browser/device details recorded in §2.3.

### ***3.2.3  Expected Outputs & Pass/Fail Criteria*** {#3.2.3-expected-outputs-&-pass/fail-criteria}

Transcript appears on the interface. For NFR-P2, the measured interval from speech capture at the microphone to displayed text is **no more than 3 seconds**. No final grade is produced. Transcription errors do not prevent manual score entry (see TC-NFR-R2). 

### ***3.2.4  Test Procedure*** {#3.2.4-test-procedure}

1. Join the active test session and select the first student.  
2. Start microphone capture and speak ten short, distinct English phrases; record capture and display times for each.  
3. Repeat with the second student and verify each transcript is associated with the selected/originating student.  
4. Compare each observed delay with the SRS limit of ≤3 seconds; retain timestamped evidence without recording secrets.

## ***3.3 Case-TC-1.3: Advisory rubric suggestions and panelist override*** {#3.3-case-tc-1.3:-advisory-rubric-suggestions-and-panelist-override}

**ID:** TC-1.3 · **Req:** FR-1.3 · **Type:** Manual · **Level:** acceptance 

### ***3.3.1  Purpose*** {#3.3.1-purpose}

Verify suggestions are rubric-aligned and advisory, panelists can override/dismiss them, and the SRS validation metrics are evaluated against expert ground truth. 

### ***3.3.2 Inputs*** {#3.3.2-inputs}

Approved validated English defense scenarios, expert ground-truth ratings, supported and unsupported rubric criteria, and participating faculty panelists. A validated scenario set and ground-truth dataset were not supplied for execution. 

### ***3.3.3  Expected Outputs & Pass/Fail Criteria*** {#3.3.3-expected-outputs-&-pass/fail-criteria}

Suggestions are limited to supported rubric criteria; unsupported criteria do not receive automated scoring. Panelists can override or dismiss suggestions. No final-grade value is calculated or returned. The SRS targets are: Cohen’s Kappa **≥0.70** across validated scenarios and unscored/incomplete criteria **≤10% per session**. Neither metric is measured in this draft; do not mark this acceptance case Pass without the specified scenario and ground-truth evidence. 

### ***3.3.4  Test Procedure*** {#3.3.4-test-procedure}

1. Run the backend suite as supporting evidence and verify test\_nlp\_only\_suggests\_supported\_criteria passes.  
2. Have faculty panelists score each approved validated scenario with suggestions visible; capture suggested and final panelist scores.  
3. Calculate Cohen’s Kappa against expert ground truth; compare with ≥0.70.  
4. Count unscored/incomplete criteria per session; compare with ≤10%.  
5. In staging, override or dismiss a suggestion and verify the panelist’s decision is submitted; verify no final-grade output exists.

**Automated evidence:** backend/tests/test\_custom\_rubrics.py — test\_nlp\_only\_suggests\_supported\_criteria. 

## ***3.4 Case-TC-1.4: Manual scoring and missing-criterion validation*** {#3.4-case-tc-1.4:-manual-scoring-and-missing-criterion-validation}

**ID:** TC-1.4 · **Req:** FR-1.4 · **Type:** Manual · **Level:** system 

### ***3.4.1  Purpose*** {#3.4.1-purpose}

Verify panelists can manually score without ASR/NLP/retrieval output, while an incomplete submission is blocked and missing criteria are visibly highlighted. 

### ***3.4.2 Inputs*** {#3.4.2-inputs}

Active session, assigned panelist, rubric with multiple required criteria, and test student. Start with ASR and automatic retrieval unavailable; do not remove the scoring API/database. 

### ***3.4.3  Expected Outputs & Pass/Fail Criteria*** {#3.4.3-expected-outputs-&-pass/fail-criteria}

Manual score inputs remain usable with no transcript, suggestions, or retrieval results. Submitting with a required criterion missing is blocked, the missing criterion is visibly identified, and no incomplete submission is recorded. A completed session has **zero missing score entries**. Completing all required criteria permits submission. The panelist can enter an optional written reason for a criterion; the confirmation identifies the student and reports the criteria recorded and consolidation handoff. No final grade is computed or displayed and submission does not automatically advance the student. 

### ***3.4.4  Test Procedure*** {#3.4.4-test-procedure}

1. Disable or disconnect ASR and automatic claim retrieval in the approved test environment; keep the scoring service available.  
2. Open the rubric and manually enter scores for all but one required criterion.  
3. Submit and record the response; verify submission is blocked and the missing criterion is highlighted.  
4. Enter a valid score for the missing criterion, add an optional written reason to one criterion, and submit again.  
5. Verify the success confirmation identifies the student, states the recorded criteria count and consolidation handoff, and the optional reason is retained for that criterion.  
6. Confirm the selected student has not changed automatically and no final grade appears.  
7. Restore test services after the run.

**Supporting automated evidence:** backend/tests/test\_custom\_rubrics.py — test\_missing\_unknown\_duplicate\_and\_out\_of\_range\_scores\_rejected; frontend/src/store/sessionStore.test.js — manual scoring remains available without transcript or retrieval data.

## ***3.5 Case-TC-2.1: PDF/DOCX and multi-document upload, indexing, and retrieval*** {#3.5-case-tc-2.1:-pdf/docx-and-multi-document-upload,-indexing,-and-retrieval}

**ID:** TC-2.1 · **Req:** FR-2.1 · **Type:** Manual · **Level:** system 

### ***3.5.1  Purpose*** {#3.5.1-purpose}

Verify the browser upload flow accepts PDF and DOCX, supports at least two documents for one session, shows each document’s independent status, and exposes passages from each ready document. 

### ***3.5.2 Inputs*** {#3.5.2-inputs}

Session Administrator account, one test session/student, one approved PDF and one DOCX with distinct searchable phrases. Do not use real student work without authorization. 

### ***3.5.3  Expected Outputs & Pass/Fail Criteria*** {#3.5.3-expected-outputs-&-pass/fail-criteria}

Both file types upload without a client-side rejection. Both documents reach ready; each appears separately in the list. Manual queries return a passage with the correct source filename from each file. Session readiness reflects indexed documents. The local automated fixture does not count as staging evidence. 

### ***3.5.4  Test Procedure*** {#3.5.4-test-procedure}

1. Sign in as Session Administrator and open the session’s document upload page.  
2. Upload one PDF and one DOCX to the same session/student; record the names and displayed status transitions.  
3. Wait for both statuses to become ready; refresh the list and verify both remain listed independently.  
4. Sign in as an assigned panelist, select the student, and manually query a unique phrase found only in the PDF; verify its source filename and passage.  
5. Query a distinct phrase found only in the DOCX; verify its source filename and passage.  
6. Open readiness and verify document status is consistent with the upload list.

**Supporting automated evidence:** backend/tests/test\_document\_upload\_integration.py — test\_pdf\_and\_docx\_upload\_index\_and\_retrieve; frontend/src/pages/admin/MultipleDocuments.test.js — upload page appends a pending upload and renders independent document states, readiness page renders every document returned by the backend.

## ***3.6 Case-TC-2.2: Automatic claim detection and passage retrieval*** {#3.6-case-tc-2.2:-automatic-claim-detection-and-passage-retrieval}

**ID:** TC-2.2 · **Req:** FR-2.2 · **Type:** Automated · **Level:** integration 

### ***3.6.1  Purpose*** {#3.6.1-purpose}

Verify a qualifying transcript claim can trigger retrieval scoped to the originating student and document session. 

### ***3.6.2 Inputs*** {#3.6.2-inputs}

Backend test fixture with ready document, substantive and non-substantive utterances, two students, and retrieval failure injection. 

### ***3.6.3  Expected Outputs & Pass/Fail Criteria*** {#3.6.3-expected-outputs-&-pass/fail-criteria}

Substantive claims are considered; short/polite utterances are not treated as claims; evidence remains associated with the correct student/session. Retrieval errors are non-blocking and reported as advisory errors. Automated tests pass. 

### ***3.6.4  Test Procedure*** {#3.6.4-test-procedure}

1. Run python \-m unittest discover \-s tests \-p "test\_\*.py" from backend/.  
2. Confirm the full suite result is Ran 91 tests ... OK.  
3. Confirm the run includes the named tests below; no external ASR or staging performance is inferred from this fixture result.

**Automated evidence:** backend/tests/test\_automatic\_claim\_retrieval.py — test\_substantive\_claim\_is\_candidate, test\_short\_polite\_turn\_is\_not\_candidate, test\_automatic\_retrieval\_logs\_originating\_student\_and\_source, test\_cross\_session\_student\_is\_rejected\_before\_retrieval, test\_failure\_emits\_non\_blocking\_student\_scoped\_error.

## ***3.7 Case-TC-2.3: Manual query and retrieval-outage fallback*** {#3.7-case-tc-2.3:-manual-query-and-retrieval-outage-fallback}

**ID:** TC-2.3 · **Req:** FR-2.3 · **Type:** Manual · **Level:** system 

### ***3.7.1  Purpose*** {#3.7.1-purpose}

Verify a panelist can manually query a document without ASR/NLP, compare query time with unaided search, and verify the separate required behavior when retrieval itself is unavailable. 

### ***3.7.2 Inputs*** {#3.7.2-inputs}

Active session with ready PDF and DOCX, assigned panelist, known query phrases, and a controlled retrieval outage approved for the test environment. 

### ***3.7.3  Expected Outputs & Pass/Fail Criteria*** {#3.7.3-expected-outputs-&-pass/fail-criteria}

With ASR/NLP unavailable but document retrieval operating, a manually entered query returns relevant passages with source attribution. The SRS objective requires a **≥50% reduction** in average manual document search time compared with unaided search. Under a forced retrieval outage, manual scoring and manual document query must remain usable under the product constraint. A visible, non-success-shaped error is required if results cannot be produced; do not count an outage error as a successful query. 

### ***3.7.4  Test Procedure*** {#3.7.4-test-procedure}

1. Search unaided for each of ten fixed phrases in the same test document; time each search.  
2. Disable ASR and NLP only; leave document indexing/retrieval healthy.  
3. Enter the same ten phrases as manual queries; record elapsed time and source attribution.  
4. Calculate average time reduction as (unaided average \- query average) / unaided average × 100; compare with ≥50%.  
5. In a separate controlled run, make the retrieval index/service unavailable without disabling scoring.  
6. Attempt a manual query and record the actual response; then enter and submit a manual score.  
7. Compare both results with the expected outputs and log any unmet fallback as an incident. Restore services.

Code inspection found the manual-query route calls SemanticRetrievalEngine.query; its lexical fallback runs only after FAISS search succeeds with fewer than three results. The route does not catch a retrieval RuntimeError or provide a separate manual-search path. The required “manual document query while retrieval is down” behavior is therefore not demonstrated and is recorded as INC-003. No staging outage test has been run.

**Supporting automated evidence:** backend/tests/test\_document\_upload\_integration.py — test\_pdf\_and\_docx\_upload\_index\_and\_retrieve; backend/tests/test\_document\_lifecycle.py — test\_lexical\_retrieval\_spans\_ready\_documents\_with\_source\_names.

## ***3.8 Case-TC-3.1: Per-student isolation and concurrent panelists*** {#3.8-case-tc-3.1:-per-student-isolation-and-concurrent-panelists}

**ID:** TC-3.1 · **Req:** FR-3.1 · **Type:** Manual · **Level:** system 

### ***3.8.1  Purpose*** {#3.8.1-purpose}

Verify score consolidation is per student and panelist, does not leak state across students/sessions, does not auto-advance after submission, and supports concurrent panelists*.*

### ***3.8.2 Inputs*** {#3.8.2-inputs}

Two physical devices, two assigned panelist accounts, active session with students Maria Santos and Jose Reyes (or approved equivalent), and distinct score values for each student. 

### ***3.8.3  Expected Outputs & Pass/Fail Criteria*** {#3.8.3-expected-outputs-&-pass/fail-criteria}

Each score is attributed to the correct panelist, student, criterion, and session. Both panelists’ submissions appear in consolidation. Submission does not auto-advance the submitting panelist. Score entry errors are **≤5% per session**, manual tabulation errors are **zero**, and a completed session has **zero missing entries**. Dashboard updates meet NFR-P3: each submission is reflected within **≤5 seconds**, and all panelists can complete a student’s score submission within **≤2 minutes** after that student’s defense segment concludes. 

### ***3.8.4  Test Procedure*** {#3.8.4-test-procedure}

1. On Device 1, sign in as Panelist 1; concurrently, on Device 2, sign in as Panelist 2 and select the same student. Keep both sessions active at once; this is the simultaneous second-panelist-session scenario.  
2. Submit different criterion scores from both devices within the same timed window; record submission and dashboard-update timestamps.  
3. Verify both submissions appear once under the correct panelist and student.  
4. After Device 1 submits, verify its selected student remains unchanged; switch students manually.  
5. Enter distinct values for the second student and confirm they do not overwrite the first student’s state.  
6. While both panelist sessions remain active, verify neither client receives or displays the other panelist's private assessment/reason.  
7. Attempt access to a student/session not assigned to that panelist and verify it is rejected.  
8. Record NFR-P3 measurements and compare with the limits above.

**Supporting automated evidence:** backend/tests/test\_student\_attribution.py — test\_scores\_for\_two\_students\_persist\_and\_consolidate\_separately, test\_cross\_session\_student\_is\_rejected; frontend/src/store/sessionStore.test.js — custom scores, suggestions and submissions remain student-specific; frontend/src/component/Consolidation/consolidationState.test.js — updates keep each student latest scores available when switching back.

## ***3.9 Case-TC-3.2: CSV, browser print, and post-close report access*** {#3.9-case-tc-3.2:-csv,-browser-print,-and-post-close-report-access}

**ID:** TC-3.2 · **Req:** FR-3.2 · **Type:** Manual · **Level:** system 

### ***3.9.1  Purpose*** {#3.9.1-purpose}

Verify the implemented report output (CSV and browser-native print) and role access after close. 

### ***3.9.2 Inputs*** {#3.9.2-inputs}

Closed test session with submitted and pending criterion cells, Session Administrator account, panelist account, and Teacher/Coordinator account only if an approved access route exists. 

### ***3.9.3  Expected Outputs & Pass/Fail Criteria*** {#3.9.3-expected-outputs-&-pass/fail-criteria}

CSV contains stable headers, per-student criterion scores, optional panelist explanations when present, and explicit pending state; browser print opens a printable report. After close, the Session Administrator can retrieve summary and CSV. Panelists are rejected. A Teacher/Coordinator pass cannot be recorded unless an implemented authorized path is demonstrated. No output computes, displays, or suggests a final grade. 

### ***3.9.4  Test Procedure*** {#3.9.4-test-procedure}

1. Close the test session as administrator.  
2. Request GET /api/reports/sessions/{session\_id}/summary and GET /api/reports/sessions/{session\_id}/csv as administrator; record status and response.  
3. Download CSV and compare its headers, student rows, criterion values, optional reasons, and pending states with the session.  
4. Open the report page and use the browser’s native Print action; verify print preview contains the report and any submitted reasons.  
5. Verify the report states it is for reference and contains no final-grade value.  
6. Repeat both API requests as panelist; verify closed-session access is rejected.  
7. Attempt the approved Teacher/Coordinator flow if one exists; record “not implemented” rather than substituting administrator access.

The post-close report test covers the Session Administrator only. The implemented routes have no distinct Teacher/Coordinator authentication/report path. This SRS/code discrepancy is INC-002.

**Supporting automated evidence:** backend/tests/test\_close\_session\_lockout.py — test\_admin\_can\_read\_closed\_session\_summary\_and\_csv; backend/tests/test\_reports.py — test\_csv\_rows\_use\_stable\_headers\_and\_pending\_state; frontend/src/pages/consolidation/ReportPage.test.js — report page shows pending status for unsubmitted criterion cells.

## ***3.10 Case-TC-4.1: Session creation and configuration*** {#3.10-case-tc-4.1:-session-creation-and-configuration}

**ID:** TC-4.1 · **Req:** FR-4.1 · **Type:** Manual · **Level:** system 

### ***3.10.1  Purpose*** {#3.10.1-purpose}

Verify a Session Administrator can create a defense session with students, panelists, date, and rubric. 

### ***3.10.2 Inputs*** {#3.10.2-inputs}

Session Administrator account, unique test title/code, two test students, two panelist slots, defense date, and valid rubric. 

### ***3.10.3  Expected Outputs & Pass/Fail Criteria*** {#3.10.3-expected-outputs-&-pass/fail-criteria}

Session is created once with the submitted configuration, session code and panelist credentials are presented to the administrator, and unauthorized users cannot configure it. Do not put generated credentials into this STD or evidence. 

### ***3.10.4  Test Procedure*** {#3.10.4-test-procedure}

1. Open session administration and start a new-session workflow.  
2. Enter a unique title/date, two students, assigned panelists, and a valid rubric; submit.  
3. Verify the session appears once and its student/panelist/rubric configuration matches the submitted values.  
4. Attempt the same protected configuration action as a panelist; verify rejection.

## ***3.11 Case-TC-4.2: Criterion library and custom rubric validation*** {#3.11-case-tc-4.2:-criterion-library-and-custom-rubric-validation}

**ID:** TC-4.2 · **Req:** FR-4.2 · **Type:** Automated · **Level:** integration 

### ***3.11.1  Purpose*** {#3.11.1-purpose}

Verify admins can select valid library/custom criteria and invalid, duplicate, or unknown criteria are rejected. 

### ***3.11.2 Inputs*** {#3.11.2-inputs}

Automated rubric fixtures covering library criteria, custom names, duplicate IDs/names, empty selection, invalid metadata, and owner scope. 

### ***3.11.3  Expected Outputs & Pass/Fail Criteria*** {#3.11.3-expected-outputs-&-pass/fail-criteria}

Valid criteria persist in requested order; invalid and duplicate selections are rejected; minimum valid criterion count is one (MIN\_RUBRIC\_CRITERIA \= 1). Automated tests pass. 

### ***3.11.4  Test Procedure*** {#3.11.4-test-procedure}

1. Run the complete backend and frontend test commands recorded in Appendix A.2 as supporting implementation evidence.  
2. Confirm the backend reports OK and the frontend reports \# fail 0.  
3. Verify the named library-selection tests below are included.

**Automated evidence:** backend/tests/test\_criterion\_selection.py — test\_library\_metadata\_custom\_persistence\_and\_owner\_scope, test\_empty\_duplicate\_unknown\_and\_conflicting\_selection\_rejected; frontend/src/pages/admin/criterionSelection.test.js — individual selection mixes categories without selecting a whole category, duplicate IDs and case-insensitive names cannot enter the selection.

## ***3.12 Case-TC-4.3: Readiness, start, notification, and close*** {#3.12-case-tc-4.3:-readiness,-start,-notification,-and-close}

**ID:** TC-4.3 · **Req:** FR-4.3 · **Type:** Automated · **Level:** integration 

### ***3.12.1  Purpose*** {#3.12.1-purpose}

Verify readiness gates, valid session start, close transition, and closed-session restrictions. 

### ***3.12.2 Inputs*** {#3.12.2-inputs}

Automated session fixtures: each readiness item missing individually, all prerequisites met, pending session, active session, and closed session. 

### ***3.12.3  Expected Outputs & Pass/Fail Criteria*** {#3.12.3-expected-outputs-&-pass/fail-criteria}

Each missing prerequisite blocks start with an identified readiness condition; all valid prerequisites allow Pending → Active; only valid active session closes to Closed; closed sessions cannot be restarted. Automated tests pass. 

### ***3.12.4  Test Procedure*** {#3.12.4-test-procedure}

1. Run the full backend unittest suite from backend/.  
2. Confirm Ran 91 tests ... OK.  
3. Check the named readiness/lifecycle tests are included; retain the suite output in Appendix A.1.

**Automated evidence:** backend/tests/test\_session\_lifecycle.py — test\_each\_missing\_requirement\_blocks\_readiness, test\_all\_requirements\_make\_session\_ready, test\_ready\_session\_transitions\_pending\_to\_active, test\_closed\_session\_cannot\_be\_started, test\_close\_transitions\_only\_active\_session.

## ***3.13 Case-TC-NFR-P1: Retrieval latency and top-three results*** {#3.13-case-tc-nfr-p1:-retrieval-latency-and-top-three-results}

### ***3.13.1  Purpose*** {#3.13.1-purpose}

Measure manual and automatic retrieval latency and result count on staging. 

### ***3.13.2 Inputs*** {#3.13.2-inputs}

Ready PDF and DOCX, fixed query set, staging browser/device, and timestamp capture. 

### ***3.13.3  Expected Outputs & Pass/Fail Criteria*** {#3.13.3-expected-outputs-&-pass/fail-criteria}

System returns up to the **top three semantically relevant passages within ≤10 seconds** of query submission. Record observed seconds and result count; no latency value is claimed until measured. 

### ***3.13.4  Test Procedure*** {#3.13.4-test-procedure}

1. Execute ten predetermined manual queries and five qualifying automatic claims.  
2. Time from query submission/claim detection to displayed results.  
3. Record result count, source, elapsed seconds, and any missing-result case for every attempt.  
4. Pass only when each tested query meets the SRS ≤10-second bound and results are relevant.

## ***3.14 Case-TC-NFR-P2: ASR latency*** {#3.14-case-tc-nfr-p2:-asr-latency}

**ID:** TC-NFR-P2 · **Req:** NFR-P2 · **Type:** Manual · **Level:** system 

### ***3.14.1  Purpose*** {#3.14.1-purpose}

Measure microphone-to-interface transcript latency. 

### ***3.14.2 Inputs*** {#3.14.2-inputs}

Staging, permitted microphone, scripted English phrases, browser/device recorded in §2.3, and timestamp capture. 

### ***3.14.3  Expected Outputs & Pass/Fail Criteria*** {#3.14.3-expected-outputs-&-pass/fail-criteria}

Live ASR text is displayed within **≤3 seconds** from speech capture at the device microphone, as stated in the SRS. Record each measured value. 

### ***3.14.4  Test Procedure*** {#3.14.4-test-procedure}

1. Capture ten scripted phrases with visible/recorded start timestamps.  
2. Record the timestamp when each transcript appears.  
3. Calculate each end-to-end delay and compare with ≤3 seconds.  
4. Retain anonymized transcript/timing evidence; do not include credentials.

## ***3.15 Case-TC-NFR-P3: Concurrent score submission timing*** {#3.15-case-tc-nfr-p3:-concurrent-score-submission-timing}

**ID:** TC-NFR-P3 · **Req:** NFR-P3 · **Type:** Manual · **Level:** system 

### ***3.15.1  Purpose*** {#3.15.1-purpose}

Measure panelist submission-to-dashboard timing and completion time. 

### ***3.15.2 Inputs*** {#3.15.2-inputs}

Two panelists on two separate devices, same active student/session, timed score submissions. 

### ***3.15.3  Expected Outputs & Pass/Fail Criteria*** {#3.15.3-expected-outputs-&-pass/fail-criteria}

Each submission is reflected in the Score Consolidation Dashboard within **≤5 seconds**. All panelists can complete score submission for one student within **≤2 minutes** after the defense segment concludes. 

### ***3.15.4  Test Procedure*** {#3.15.4-test-procedure}

1. Begin timing when the student’s defense segment concludes.  
2. Submit scores from both panelists and record each server/visible dashboard update.  
3. Verify both submissions are reflected within ≤5 seconds of their submission.  
4. Stop the completion timer after all panelists submit; verify elapsed time ≤2 minutes.

## ***3.16 Case-TC-NFR-P4: Ten simultaneous panelist sessions*** {#3.16-case-tc-nfr-p4:-ten-simultaneous-panelist-sessions}

**ID:** TC-NFR-P4 · **Req:** NFR-P4 · **Type:** Manual · **Level:** system 

### ***3.16.1  Purpose*** {#3.16.1-purpose}

Verify the SRS minimum of ten simultaneous panelist sessions under live audio load. 

### ***3.16.2 Inputs*** {#3.16.2-inputs}

Approved test load environment, ten concurrent panelist users/sessions, scripted audio streams, fixed retrieval queries, baseline run, monitoring access. 

### ***3.16.3  Expected Outputs & Pass/Fail Criteria*** {#3.16.3-expected-outputs-&-pass/fail-criteria}

At least **10 concurrent users** stream live audio. Transcription and retrieval show no degradation beyond NFR-P2 (**≤3 seconds**) and NFR-P1 (**≤10 seconds**) thresholds relative to the stated requirements. Report any disconnect, failed request, or threshold breach. No load result has yet been measured. 

### ***3.16.4  Test Procedure*** {#3.16.4-test-procedure}

1. Record system resource baseline and run the same audio/query workload with one panelist.  
2. Start ten concurrent assigned panelist sessions and stream the same controlled workload.  
3. Record transcript latency, retrieval latency, errors, disconnections, and resource usage for each user.  
4. Compare observations with the NFR-P1/P2 bounds; stop if staging stability is at risk.

## ***3.17 Case-TC-NFR-P5: Document indexing size and latency boundary*** {#3.17-case-tc-nfr-p5:-document-indexing-size-and-latency-boundary}

**ID:** TC-NFR-P5 · **Req:** NFR-P5 · **Type:** Manual · **Level:** system 

### ***3.17.1  Purpose*** {#3.17.1-purpose}

Verify indexing time and searchable readiness at the SRS size boundary. 

### ***3.17.2 Inputs*** {#3.17.2-inputs}

Valid PDF and DOCX test documents including a document up to 50 MB, staging administrator, and timer. 	

### ***3.17.3  Expected Outputs & Pass/Fail Criteria*** {#3.17.3-expected-outputs-&-pass/fail-criteria}

Indexing completes within **≤60 seconds for any tested document up to 50 MB** and status becomes ready/searchable. Record actual size and elapsed time for every format; no result is claimed before execution. 

### ***3.17.4  Test Procedure*** {#3.17.4-test-procedure}

1. Record the exact byte size and file type of each test file.  
2. Upload each document to the same test session and start timing at upload submission.  
3. Stop timing only when status is ready; then query a unique phrase from that document.  
4. Pass only if each file is searchable and completes within ≤60 seconds.

## ***3.18  Case-TC-NFR-S1: AES-256 encryption at rest (descoped)*** {#3.18-case-tc-nfr-s1:-aes-256-encryption-at-rest-(descoped)}

**ID:** TC-NFR-S1 · **Req:** NFR-S1 · **Type:** Manual; not executed · **Level:** not applicable 

### ***3.18.1  Purpose*** {#3.18.1-purpose}

Record the explicit disposition of the AES-256 at-rest requirement. 

### ***3.18.2 Inputs*** {#3.18.2-inputs}

Team decision permanently descoping AES-256 encryption at rest. 

### ***3.18.3  Expected Outputs & Pass/Fail Criteria*** {#3.18.3-expected-outputs-&-pass/fail-criteria}

No test pass or encryption implementation is claimed. Status is Descoped; the STD does not assert that documents are AES-256 encrypted. 

### ***3.18.4  Test Procedure*** {#3.18.4-test-procedure}

1. Do not run an encryption test for this release.  
2. Keep NFR-S1 marked Descoped in the RTM and record any scope change only through an approved requirements decision.

## ***3.19 Case-TC-NFR-S2: Session-scoped document access*** {#3.19-case-tc-nfr-s2:-session-scoped-document-access}

**ID:** TC-NFR-S2 · **Req:** NFR-S2 · **Type:** Automated · **Level:** integration 

### ***3.19.1  Purpose*** {#3.19.1-purpose}

Verify only authenticated panelists and the Session Administrator assigned to a session can access that session’s documents. 

### ***3.19.2 Inputs*** {#3.19.2-inputs}

Automated test fixtures for assigned and unassigned panelists, a different session, a ready document, and missing credentials. 

### ***3.19.3  Expected Outputs & Pass/Fail Criteria*** {#3.19.3-expected-outputs-&-pass/fail-criteria}

Authorized same-session requests succeed; unauthenticated, unassigned, and cross-session access is denied (401/403 as applicable); no document content leaks across sessions. Automated tests pass. 

### ***3.19.4  Test Procedure*** {#3.19.4-test-procedure}

1. Run the full backend suite from backend/.  
2. Confirm Ran 91 tests ... OK.  
3. Confirm the named upload authorization and cross-session student tests are included.

**Automated evidence:** backend/tests/test\_document\_upload\_integration.py — test\_invalid\_formats\_signatures\_size\_and\_authorization; backend/tests/test\_student\_attribution.py — test\_cross\_session\_student\_is\_rejected; backend/tests/test\_automatic\_claim\_retrieval.py — test\_cross\_session\_student\_is\_rejected\_before\_retrieval.

## ***3.20 Case-TC-NFR-S3: Transport security and deployment preflight*** {#3.20-case-tc-nfr-s3:-transport-security-and-deployment-preflight}

**ID:** TC-NFR-S3 · **Req:** NFR-S3 · **Type:** Manual · **Level:** system/integration 

### ***3.20.1  Purpose*** {#3.20.1-purpose}

Verify TLS transport and exercise a clean-database migration/startup preflight without touching staging or production data. 

### ***3.20.2 Inputs*** {#3.20.2-inputs}

Disposable empty local PostgreSQL database, migration configuration, local application environment, TLS inspection tool, and staging URL for read-only TLS inspection. 

### ***3.20.3  Expected Outputs & Pass/Fail Criteria*** {#3.20.3-expected-outputs-&-pass/fail-criteria}

All client/server data transmission uses HTTPS with **TLS 1.2 or higher**. On an empty disposable database, alembic upgrade head completes and schema check has no model drift. Application startup refuses missing, empty, or known-placeholder SECRET\_KEY. The approved hardening requirement also specifies at least 32 characters; current code’s handling of short values is logged in INC-004 and does not meet that criterion. 

### ***3.20.4  Test Procedure*** {#3.20.4-test-procedure}

1. Inspect the staging TLS protocol without submitting credentials; record negotiated protocol and certificate details.  
2. Create a disposable empty local database; run python \-m alembic upgrade head and python \-m alembic check.  
3. Run startup checks in isolated processes with SECRET\_KEY missing, empty, placeholder, and a short non-placeholder value; record exit status and error.  
4. Do not run migration commands against staging or production.  
5. Compare the short-key result against INC-004; the case cannot pass until the minimum-length rule is implemented and the checks pass.

**Supporting automated evidence:** backend/tests/test\_score\_suggestion\_migration.py — test\_upgrade\_creates\_score\_suggestions\_table (isolated migration test, not a full empty-database Alembic chain); backend/tests/test\_security\_config.py — test\_secret\_key\_rejects\_missing\_and\_placeholder\_values.

## ***3.21 Case-TC-NFR-S4: Close-session lockout and credential rotation*** {#3.21-case-tc-nfr-s4:-close-session-lockout-and-credential-rotation}

**ID:** TC-NFR-S4 · **Req:** NFR-S4 · **Type:** Automated · **Level:** integration 

### ***3.21.1  Purpose*** {#3.21.1-purpose}

Confirm close invalidates panelist access on REST and WebSocket while preserving Session Administrator report access. 

### ***3.21.2 Inputs*** {#3.21.2-inputs}

Active test session, assigned panelist, administrator, previously issued panelist JWT, fresh-token attempt, and closed-session login attempt. 

### ***3.21.3  Expected Outputs & Pass/Fail Criteria*** {#3.21.3-expected-outputs-&-pass/fail-criteria}

Old-token REST access is rejected; old-token WebSocket closes with 1008; a fresh token cannot bypass closure; new panelist login is rejected. Administrator can access summary and CSV. Automated suite result is **4/4 A1 tests passed**. 

### ***3.21.4  Test Procedure*** {#3.21.4-test-procedure}

1. Run python \-m unittest discover \-s tests \-p "test\_close\_session\_lockout.py" from backend/.  
2. Confirm four tests pass and retain output.  
3. Verify the first test covers both REST and WebSocket replay; the other tests cover fresh-token bypass, new login, and administrator report access.

**Automated evidence:** backend/tests/test\_close\_session\_lockout.py — test\_old\_token\_is\_rejected\_after\_close\_on\_rest\_and\_websocket, test\_fresh\_token\_cannot\_bypass\_closed\_session, test\_closed\_session\_rejects\_new\_panelist\_login, test\_admin\_can\_read\_closed\_session\_summary\_and\_csv.

## ***3.22 Case-TC-NFR-S5: Score auditability*** {#3.22-case-tc-nfr-s5:-score-auditability}

**ID:** TC-NFR-S5 · **Req:** NFR-S5 · **Type:** Manual · **Level:** system 

### ***3.22.1  Purpose*** {#3.22.1-purpose}

Verify score submissions record a UTC timestamp and authenticated submitter and assess retention/access against the SRS. 

### ***3.22.2 Inputs*** {#3.22.2-inputs}

Two panelist accounts, Session Administrator, one completed test session, audit records, and approved Teacher/Coordinator role if the path exists. 

### ***3.22.3  Expected Outputs & Pass/Fail Criteria*** {#3.22.3-expected-outputs-&-pass/fail-criteria}

Every score submission has the correct UTC timestamp and authenticated panelist identifier. Records are retained for the academic term and visible only to authorized Session Administrator/Teacher roles as the SRS states. Teacher access is not implemented as a distinct path and is part of INC-002. 

### ***3.22.4  Test Procedure*** {#3.22.4-test-procedure}

1. Submit one score as each panelist and record submission times.  
2. Inspect the report/audit view and compare each row’s timestamp and user identifier to the test submissions.  
3. Verify an unassigned panelist cannot inspect audit records.  
4. Verify term-duration retention from approved system evidence; do not infer it from a single test run.  
5. Attempt the Teacher/Coordinator access path only if implemented; record absence as a defect, not a pass.

**Supporting automated evidence:** backend/tests/test\_reports.py — test\_latest\_audits\_are\_keyed\_by\_criterion\_in\_payload; backend/tests/test\_score\_reasoning.py — test\_websocket\_never\_broadcasts\_peer\_assessment\_data.

## ***3.23 Case-TC-NFR-R1: Scheduled-session uptime*** {#3.23-case-tc-nfr-r1:-scheduled-session-uptime}

**ID:** TC-NFR-R1 · **Req:** NFR-R1 · **Type:** Manual · **Level:** system 

### ***3.23.1  Purpose*** {#3.23.1-purpose}

Measure availability over scheduled defense sessions. 

### ***3.23.2 Inputs*** {#3.23.2-inputs}

Approved uptime/health-check logs covering the defined evaluation period and schedule of defense sessions. 

### ***3.23.3  Expected Outputs & Pass/Fail Criteria*** {#3.23.3-expected-outputs-&-pass/fail-criteria}

Uptime is at least **99% during scheduled defense sessions**, equivalent to approximately 14.4 minutes maximum downtime per 24-hour period as stated in the SRS. No measurement period is claimed in this draft. 

### ***3.23.4  Test Procedure*** {#3.23.4-test-procedure}

1. Obtain timestamped health-check and incident records for the complete scheduled-session evaluation period.  
2. Exclude only maintenance windows explicitly approved in the measurement plan.  
3. Calculate uptime and downtime; compare with ≥99%.  
4. Record the period, source logs, calculation, and incidents.

## ***3.24 Case-TC-NFR-R2: ASR interruption warning and manual scoring*** {#3.24-case-tc-nfr-r2:-asr-interruption-warning-and-manual-scoring}

**ID:** TC-NFR-R2 · **Req:** NFR-R2 · **Type:** Manual · **Level:** system 

### ***3.24.1  Purpose*** {#3.24.1-purpose}

Verify ASR interruption is detected promptly and scoring remains available. 

### ***3.24.2 Inputs*** {#3.24.2-inputs}

Active session, two panelists, controlled ASR interruption, stopwatch/video timestamp, and rubric. 

### ***3.24.3  Expected Outputs & Pass/Fail Criteria*** {#3.24.3-expected-outputs-&-pass/fail-criteria}

A visible warning appears to all active panelists within **≤5 seconds** of interruption detection. Manual score entry remains fully functional while ASR is unavailable. 

### ***3.24.4  Test Procedure*** {#3.24.4-test-procedure}

1. Start an active session with both panelists connected.  
2. Record the time the controlled ASR interruption is detected.  
3. Record when each panelist sees the warning; compare each with ≤5 seconds.  
4. Enter and submit a manual score while ASR remains unavailable; verify successful persistence.  
5. Restore ASR and record recovery behavior.

## ***3.25 Case-TC-NFR-R3: Score persistence and confirmation latency*** {#3.25-case-tc-nfr-r3:-score-persistence-and-confirmation-latency}

**ID:** TC-NFR-R3 · **Req:** NFR-R3 · **Type:** Manual · **Level:** system 

### ***3.25.1  Purpose*** {#3.25.1-purpose}

Verify score persistence and visible confirmation within the SRS time limit. 

### ***3.25.2 Inputs*** {#3.25.2-inputs}

Active session, panelist account, valid manual score, browser/network timestamp capture, and database/report verification access. 

### ***3.25.3  Expected Outputs & Pass/Fail Criteria*** {#3.25.3-expected-outputs-&-pass/fail-criteria}

Each submission is persisted to the server database and a visible confirmation appears within **≤2 seconds** of submission. 

### ***3.25.4  Test Procedure*** {#3.25.4-test-procedure}

1. Submit ten valid scores individually and timestamp each submit action.  
2. Record visible confirmation time and persisted record time for each.  
3. Refresh after confirmation and verify submitted values remain.  
4. Pass only if both persistence and confirmation are within ≤2 seconds for every measured submission.

## ***3.26 Case-TC-NFR-R4: Refresh and session-state recovery*** {#3.26-case-tc-nfr-r4:-refresh-and-session-state-recovery}

**ID:** TC-NFR-R4 · **Req:** NFR-R4 · **Type:** Automated · **Level:** unit 

### ***3.26.1  Purpose*** {#3.26.1-purpose}

Verify partial, unsubmitted scores and selected student state survive a refresh/reload. 

### ***3.26.2 Inputs*** {#3.26.2-inputs}

Frontend store fixtures with two students, partial overrides, selected-student index, and reload/storage restoration. 

### ***3.26.3  Expected Outputs & Pass/Fail Criteria*** {#3.26.3-expected-outputs-&-pass/fail-criteria}

Refresh restores the selected student and its own score partition; data from one student is not substituted for another. Automated test passes. 

### ***3.26.4  Test Procedure*** {#3.26.4-test-procedure}

1. Run npm test from frontend/.  
2. Confirm \# tests 39, \# pass 39, and \# fail 0.  
3. Confirm the named refresh and per-student tests below are included.

**Automated evidence:** frontend/src/store/sessionStore.test.js — refresh restores the selected student and its partition, custom scores, suggestions and submissions remain student-specific.

## ***3.27 Case-TC-NFR-R5: Post-close report availability and timing*** {#3.27-case-tc-nfr-r5:-post-close-report-availability-and-timing}

**ID:** TC-NFR-R5 · **Req:** NFR-R5 · **Type:** Manual · **Level:** system 

### ***3.27.1  Purpose*** {#3.27.1-purpose}

Measure post-close report availability and check the Teacher role required by the SRS. 

### ***3.27.2 Inputs*** {#3.27.2-inputs}

Closed test session, Session Administrator, panelist, approved Teacher/Coordinator account/path if implemented, and timer. 

### ***3.27.3  Expected Outputs & Pass/Fail Criteria*** {#3.27.3-expected-outputs-&-pass/fail-criteria}

SRS requires the score summary report to be available for Teacher download within **≤30 seconds** after the Session Administrator closes the session. The implemented administrator path is not a substitute for the required Teacher path. A pass requires an authorized Teacher/Coordinator route within the limit and panelists remaining locked out. 

### ***3.27.4  Test Procedure*** {#3.27.4-test-procedure}

1. Start the timer when the administrator marks the session closed.  
2. Attempt report access through the approved Teacher/Coordinator role and record the first successful download time.  
3. Verify panelist access is rejected after closure.  
4. Record the administrator path separately; do not count it as the Teacher requirement passing.  
5. If no Teacher route exists, mark the case Blocked/Fail at execution and link INC-002.

# ***Appendix  (Test Logs)***

## ***A.1  Log for Test n***

Full backend and frontend suites were executed on 2026-10-16 against merged dev at f7f79fc. Complete a separate row for each manual run after it has been performed; do not fill expected results as actual results.

| Case ID | Date | Tester | Environment | Result | Evidence | Notes |
| ----- | ----- | ----- | ----- | ----- | ----- | ----- |
| TC-1.1 | 2026-10-25 | Jascha Base | Windows 11; Brave v1.98.60; staging https\://panelassistdev.murielpacio.com/; assigned Panelist and administrator sign-in pages  | Partial | ![][image1]![][image2] ![][image3]![][image4] Staging, deployed build: invalid session code rejected; assigned panelist reached session with student list; no show/hide control on administrator password, session-login password, session-join password or panelist access code; after clearing site data, /session redirected to /login. Local build: all four controls present and working, not yet deployed.  | Enter actual browser/account-role observations and evidence. |
| TC-1.2 | 2026-10-25 | Jascha Base | Windows 11; Brave v1.98.60; staging [https\://panelassistdev.murielpacio.com](https://panelassistdev.murielpacio.com); assigned Panelist role; Laptop Microphone; Wi-Fi | Pass | ![][image5] ![][image6] Staging, two-student session: Maria Santos 10 of 10 phrases transcribed (8 exact, 2 trivial differences); Jose Marie 4 ad-libbed lines. Transcripts stayed with the correct student after switching; manual scores 3/4/5 entered and submitted for both with mic live; no final grade.  | Enter actual staging transcript and latency observations. |
| TC-1.3 | 2026-10-17  | John Luis Leanda | Windows; Python 3.11; Panelist role; local backend unittest  | Partial | ![][image7]![][image8] Staging: unsupported criterion showed no AI suggestion; Clarity suggestion 3/5 overridden to 4, shown on consolidation; no final grade. Backend `test_custom_rubrics.py`: Ran 10 tests / OK, `test_nlp_only_suggests_supported_criteria` ok. \[Full suite: Ran 91 tests / OK\]  | Enter faculty scenario results, Cohen’s Kappa, and incomplete-criteria rate. |
| TC-1.4 | 2026-10-17  | John Luis Leanda | Windows; Python 3.11; assigned Panelist A; microphone not started  | Pass | ![][image9]![][image10]![][image11] Staging: submit with Coherence empty was blocked, “Required” highlight, nothing recorded; after completing all 4 criteria, John showed Submitted on consolidation with optional reason retained; no final grade. \[Confirmation text\] \[No auto-advance with two students\]  | Enter missing-criterion UI and manual-scoring observations. |
| TC-2.1 | 2026-10-17 | Elissa Mae Casas | Windows 11; Python 3.12.10; Node.js 24.13.0; headless Microsoft Edge 155; local FastAPI/Vite; isolated SQLite test database  | Pass | Manual test observations, browser test logs, automated test results![][image12]![][image13]![][image14] | Enter staging PDF/DOCX multi-document upload, status, and retrieval observations. |
| TC-2.2 | 2026-10-16 | Muriel Pacio | Windows; Python 3.13.14; backend unittest fixtures | Pass | Full backend run: Ran 91 tests in 63.566s / OK; backend/tests/test\_automatic\_claim\_retrieval.py named tests listed in TC-2.2 | Automated integration fixture. |
| TC-2.3 | 2026-10-17 | Elissa Mae Casas | Windows 11, Python 3.12.10, Node.js 24.13.0, Edge 155, local FastAPI/Vite | PARTIAL | `timed-workflow.json`, `outage-workflow.json`, `stale-recovery.json`, `supporting-summary.json`  | Enter retrieval-enabled query and forced-outage results; compare with INC-003. |
| TC-3.1 | 2026-10-18  | Michelu Tia A. Lim  | Windows; single laptop; Panelist 1 in Chrome Incognito , Panelist 2 in Edge ;  \[local/staging\]; students Jane Doe and John Doe; 2 assigned panelists; 4-criterion rubric  | Partial  | ![][image15] ![][image16] ![][image17] ![][image18] ![][image19] Local/Staging: session TC-3.1 (Edge \= Panelist 1, Chrome Incognito \= Panelist 2); privacy: session a52a04c3  | Enter two-device concurrency, timing, privacy, student-isolation, and no-auto-advance observations. Enter two-device concurrency, timing, privacy, student-isolation, and no-auto-advance observations. **Results:** Local; 2 students, 2 panelists, 4 criteria; 16/16 scores matched (0% error, 0 missing), consolidation and report matched; no auto-advance; each student’s scores kept separate; update appeared almost immediately (not timed; see see TC-NFR-P3); privacy (session a52a04c3, consolidation view): panelist not yet submitted saw only “Submit your own assessment…”; other-session URLs rejected; two-device condition not met (one laptop).  |
| TC-3.2 | 2026-10-18  | Michelu Tia A. Lim  | Windows; local frontend (localhost:5173) and backend (localhost:8000); Microsoft Edge \[version\]; session “TC-3.2” (2 students, 2 panelists, 4-criterion rubric)  | Partial  | ![][image20] ![][image21] ![][image22] ![][image23] ![][image24]![][image25] ![][image26]![][image27]![][image28]![][image29] Screenshots: Active session before close; consolidation page after close; report page with Network tab (summary 200, csv 200); report.csv opened in Excel; print preview pages 1–3; Panel 1 after close (banner “Session is closed”, summary 401\)  | Enter CSV/print observations and role-specific post-close results; see INC-002. |
| TC-4.1 | 2026-10-17  | John Luis Leanda | Windows; Python 3.11; Session Administrator and assigned Panelist A roles  | Pass | ![][image30]![][image31]![][image32] Staging: session TC-4.1 created once, status Pending, 2 panelists, 2 students, 4-criterion rubric. Panelist at `/admin`: `GET .../library` returned 403, creation blocked. \[Readiness page matches\]  | Enter session creation and authorization observations.  |
| TC-4.2 | 2026-10-16 | Muriel Pacio | Windows; Python 3.13.14 and Node v22.20.0; local test suites | Pass | Backend Ran 91 tests in 63.566s / OK; frontend \# tests 39, \# pass 39, \# fail 0 | Automated rubric tests passed. |
| TC-4.3 | 2026-10-16 | Muriel Pacio | Windows; Python 3.13.14; backend unittest fixtures | Pass | Full backend run: Ran 91 tests in 63.566s / OK; backend/tests/test\_session\_lifecycle.py named tests listed in TC-4.3 | Automated readiness/lifecycle tests passed. |
| TC-NFR-P1 | 2026-10-26 | Jascha Base | Windows 11; Brave v1.98.60; staging [https\://panelassistdev.murielpacio.com](https://panelassistdev.murielpacio.com); assigned Panelist role; Laptop Microphone; Wi-Fi  | Pass | ![][image33]![][image34]![][image35]![][image36]![][image37]Staging, deployed build: 10 manual queries, each returning top-3 passages, all relevant. Seconds, in order: \<1, 0.44, 0.23, 0.31, 0.41 (rerun 0.68), 0.27, 0.19, 0.23 (rerun 0.70), 0.14, 0.37; maximum 0.70 s. Automatic claims timed from transcript line displayed to passages displayed: 5 triggered (2.32 s, 4.73 s, 1.44 s, 1.60 s, 2.05 s; maximum 4.73 s). All measured responses within the 10 s limit.  | Enter each query’s result count, relevance, and elapsed seconds. |
| TC-NFR-P2 | 2026-10-18 | Elissa Mae Casas | Windows 11, PanelAssist local environment, microphone, active internet connection  | Pass | ![][image38]![][image39]![][image40]Manual latency measurements (10 trials), latency chart  | Enter each phrase’s microphone-to-display latency. |
| TC-NFR-P3 | 2026-10-19 | Elissa Mae Casas | PanelAssist local environment, Windows 11, FastAPI/Vite, browser sessions  | Pass | ![][image41]Manual observation; `workflow.json`, `database-and-metrics.json`, `supporting-summary.json`  | Enter two-panelist per-submission and full-completion timings. |
| TC-NFR-P4 | 2026-10-18  | Michelu Tia A. Lim | Windows; local FastAPI backend; AssemblyAI free plan; 10 panelists in session TC-NFR-P4; exam PDF indexed; backend and load script on one machine  | Pass | ![][image42] ![][image43]![][image44] Load-test output files: `baseline_asr_streams.csv`, `baseline_asr_transcripts.csv`, `baseline_asr_queries.csv`, `baseline_asr_resources.csv` (1 user); `load10_streams.csv`, `load10_transcripts.csv`, `load10_queries.csv`, `load10_resources.csv` (10 users). Screenshots: terminal SUMMARY blocks for both runs and the backend terminal during the 10-user run.  | Enter ten-user load, latency, errors, disconnects, and resource observations.plus the cold-start observation (7.56 s on the first baseline query) and the batch-2 first-sentence delay of 1.5 to 2.0 s  |
| TC-NFR-P5 | 2026-10-30 | Michelu Tia A. Lim | Windows; local FastAPI backend and frontend; session TC-NFR-P5; files generated by gen\_p5\_files.py; manual stopwatch | Pass  | ![][image45]![][image46]![][image47]![][image48]`dir` listing of the files (exact byte sizes), screenshot of the document list showing all four ready, screenshots of both query results  | Enter document type/byte size, ready time, and query result. |
| TC-NFR-S1 | 2026-10-17  | John Luis Leanda | N/A  | Not executed (Descoped)  | Team decision; RTM entry for NFR-S1 marked Descoped  | Not run; AES-256 at rest is descoped. |
| TC-NFR-S2 | 2026-10-16 | Muriel Pacio | Windows; Python 3.13.14; backend unittest fixtures | Pass | Full backend run: Ran 91 tests in 63.566s / OK; named authorization tests listed in TC-NFR-S2 | Automated local authorization tests passed. |
| TC-NFR-S3 | 2026-10-26 | Jascha Base | Windows 11; VS Code terminal (PowerShell); backend venv Python 3.13.7; local PostgreSQL 18 (empty disposable database); Alembic  | Fail | Local empty database: alembic upgrade head completed (head f1a2b3c4d5e6), alembic check found no drift. SECRET\_KEY missing, empty and placeholder rejected (exit status 1); 6-character key accepted (exit status 0), so the 32-character minimum is not enforced. See INC-004.  | Enter TLS protocol, disposable database migration/schema-check results, and startup-key cases; see INC-004. |
| TC-NFR-S4 | 2026-10-16 | Muriel Pacio | Windows; Python 3.13.14; SQLite fixtures; FastAPI TestClient | Pass | python \-m unittest discover \-s tests \-p "test\_close\_session\_lockout.py"; Ran 4 tests in 1.469s / OK. Full suite also Ran 91 tests in 63.566s / OK. | Old-token REST and WebSocket replay are tested in one method; see method names in TC-NFR-S4. |
| TC-NFR-S5 | 2026-10-27 | Jascha Base | Windows 11; Brave v1.98.60; staging [https\://panelassistdev.murielpacio.com/](https://panelassistdev.murielpacio.com/); Session Administrator, Panelist 1 and Panelist 2 roles  | Partial | Staging, deployed build. Panelist 1 and Panelist 2 each submitted scores for Stud 1\. Opened as Session Administrator, the report and audit trail list all six `SCORE_SUBMITTED` entries by panelist identifier: Panelist 1 at 03:57:27 and Panelist 2 at 03:57:34. Submissions were made at about 11:57 PH time (03:57 UTC), so the displayed times match the submission time in UTC to the minute; seconds were not separately recorded. The session login lists only the 2 assigned panelists, so an unassigned panelist cannot sign in or reach the report; a direct report address was not tested. Term retention: no approved system evidence reviewed; not verified. Teacher/Coordinator: no separate login or report path found (INC-002), recorded as a defect, not a pass.  | Enter identity/timestamp, retention evidence, and role-access results; see INC-002. |
| TC-NFR-R1 | 2026-10-28 | Jascha Base | **Environment:** Windows 11; Brave v1.98.60; Wi-Fi; staging `https://panelassistdev.murielpacio.com`; UptimeRobot HTTP/S monitors (5-minute checks) on the main site, `/login` and `/admin`.  | Pass | ![][image49]![][image50]![][image51] Staging monitored by UptimeRobot, 5-minute checks, from about 04:28 UTC on 2026-10-27 to 10:07 UTC on 2026-10-28 (about 1,779 min; 12:28 PH to 18:07 PH). Main site, `/login` and `/admin`: all Up, 0 incidents, 0 min down, 100% uptime for the last 24 hours, and the account’s Incidents page showed none. Unavailable time 0 min, so uptime \= (1,779 − 0\) ÷ 1,779 × 100 \= 100% (≥99%). This was a continuous staging window, not a scheduled defense window | Enter measurement period, downtime evidence, and calculated uptime. |
| TC-NFR-R2 | 2026-10-19 | Elissa Mae Casas | Windows 11, Python 3.12.10, Edge, FastAPI/Vite, isolated SQLite  |  | `asr-events.jsonl`, `warning-probe.json`, `workflow.json`  | Enter interruption detection, warning times for each panelist, and manual score result. |
| TC-NFR-R3 | 2026-10-19 | Elissa Mae Casas | Windows 11, Python 3.12.10, Edge, FastAPI/Vite, isolated SQLite  |  | `workflow.json`, `database-verification.json`, `supporting-summary.json`  | Enter each submission’s persistence and confirmation latency. |
| TC-NFR-R4 | 2026-10-16 | Muriel Pacio | Windows; Node v22.20.0; Node node:test | Pass | npm test; \# tests 39, \# pass 39, \# fail 0; frontend/src/store/sessionStore.test.js | Automated refresh/per-student tests passed. |
| TC-NFR-R5 | 	2026-10-17 | John Luis Leanda | Windows; Python 3.11; Session Administrator and assigned panelist roles  | Fail | Staging: admin report page loaded in about 1 s after close (not stopwatch-timed). No Teacher/Coordinator route found. Panelist dashboard after close shows session closed and blocks score submission.  | Enter close-to-report timing by role; a missing Teacher route is a failure, not an administrator pass (INC-002). |

## ***A.2  Test Results***

| Level / suite | Executed | Passed | Failed | Blocked/not run | Pass rate / note |
| ----- | ----: | ----: | ----: | ----: | ----- |
| Backend automated suite (unit \+ integration; not separately classified by runner) | 91 | 91 | 0 | 0 | 100%; Ran 91 tests in 63.566s, OK. |
| Frontend automated unit suite | 39 | 39 | 0 | 0 | 100%; Node output \# tests 39, \# pass 39, \# fail 0. |
| Automated suite total | 130 | 130 | 0 | 0 | 100%; backend and frontend totals are distinct test methods. |
| Manual system/acceptance tests | 0 | 0 | 0 | 20 | Not executed; see blank A.1 rows. |
| Acceptance tests | 0 | 0 | 0 | Not run | Faculty execution/evidence not supplied. |
| Usability tests | 0 | 0 | 0 | Not run | SUS/TAM/NASA-TLX/task success/time-on-task execution not supplied. |
| Descoped NFR-S1 | 0 | 0 | 0 | N/A | Excluded by decision. |

| SRS metric | Required target | Measured result |
| ----- | ----- | ----- |
| NFR-P1 retrieval | Top three semantically relevant passages within ≤10 seconds | 15 trials (10 manual, 5 automatic); max 4.73 s (manual max 0.70 s); top 3 passages returned each time, all relevant; evidence: A.1 TC-NFR-P1 screenshots  |
| NFR-P2 ASR | Transcript latency ≤3 seconds from microphone capture | Ten manually reported latency measurements ranged from 1.0 to 1.8 seconds, with an average of 1.63 seconds. All ten measurements were below the 3-second threshold. |
| NFR-P3 consolidation | Each submission reflected within ≤5 seconds; all panelists complete within ≤2 minutes | Each panelist's submitted scores must appear on the Score Consolidation Dashboard within 5 seconds. Both panelists must complete score submission within 2 minutes after the defense segment concludes.  |
| NFR-P4 concurrent sessions | 10 simultaneous panelist sessions without degradation beyond NFR-P1/P2 | Pass (local environment, scripted audio). 10 of 10 simultaneous panelist sessions connected and streamed a 38 s scripted audio file, run on 2026-10-18 (AssemblyAI free plan; ASR streams opened in 2 batches of 5 because of the new-session limit, then all 10 streamed together). Transcript delay: max 1.99 s (limit ≤3 s), 0 of 75 segments over. Retrieval: max 0.52 s (limit ≤10 s), 0 of 50 queries over. 0 failed requests, 0 disconnects. Peak CPU 54.5%, peak RAM 87.4%. 1-user baseline: transcript delay max 1.99 s, warm retrieval max 0.03 s (cold-start query on the first baseline run: 7.56 s). Evidence: A.1 TC-NFR-P4.  |
| NFR-P5 indexing | ≤60 seconds for a document up to 50 MB | Pass (local environment, manual stopwatch). Each file was uploaded and timed separately, from upload submit to status ready (limit ≤60 s): p5\_small.pdf (974,582 bytes) 1.70 s; p5\_small.docx (793,476 bytes) 1.70 s; p5\_large.pdf (48,779,154 bytes) 1.79 s; p5\_large.docx (48,822,290 bytes) 1.79 s. Each file was confirmed searchable by a distinctive-phrase query that returned the correct source filename. All files are under 50,000,000 bytes. Test files contain about 60 pages of text plus image data. Evidence: A.1 TC-NFR-P5.  |
| FR-1.3 validation | Cohen’s Kappa ≥0.70; unscored/incomplete criteria ≤10% per session | Blocked. 0 validated scenarios and 0 expert ground-truth ratings supplied; Cohen’s κ and per-session unscored rate not calculated. Ad-hoc staging run (1 session, song audio) not used as evidence. See A.1 TC-1.3.  |
| FR-2.3 search reduction | ≥50% faster than unaided manual document search | Not measured |
| FR-3.1 scoring accuracy | Score entry errors ≤5% per session; zero manual tabulation errors | Partially met (local, session 108c338f-e7b6-464b-8139-8db86110e76a, 2026-10-30; intended values fixed before entry). Entry accuracy: 16 of 16 entries recorded, 0 missing; 1 of 16 recorded scores differed from the intended value (Student 1 / Panelist 1 / Technical Vocabulary Use: intended 4, recorded 2\) \= 6.25% (limit ≤5%) — not met. The score input was observed to change value on mouse-wheel scroll while focused, which is the likely cause. Tabulation: 0 mismatches between submitted scores (CSV) and the report across all 16 cells — met. Student/panelist attribution correct.  |
| FR-1.4/FR-3.2 completeness | Zero missing score entries in a completed session | Staging session (2 students × 2 panelists × 4 criteria): expected 16, present 16, missing 0 in CSV (all rows Submitted with a score). \[Admin report shows 16/16.\] |
| NFR-S3 transport | HTTPS with TLS 1.2 or higher | TLS 1.3 and 1.2 only; cert panelassistdev.murielpacio.com valid to 2026-11-30; HTTPS and wss:// OK; evidence SSL Labs report, certificate viewer  |
| NFR-R1 uptime | ≥99% during scheduled defense sessions | 100% over a continuous staging window (2026-10-27 04:28 UTC to 2026-10-28 10:07 UTC; 0 min down, 0 incidents).  |
| NFR-R2 interruption warning | ≤5 seconds after ASR interruption detection | During controlled ASR provider-error injection, the backend received error callbacks for both panelists. No warning appeared on either panelist interface during more than 6.5 seconds of observation. Both interfaces continued displaying "Mic: Live". |
| NFR-R3 persistence/confirmation | Both within ≤2 seconds of submission | Four submissions were executed through the actual PanelAssist interface. Database persistence was independently observed within upper bounds of 0.033021 to 0.049322 seconds. Visible confirmation latencies ranged from 0.079379 to 0.135577 seconds. |
| NFR-R5 report | Teacher report within ≤30 seconds after close | Fail (Blocked). 0 Teacher/Coordinator routes or accounts found; Teacher retrieval time not measurable, ≤30 s target not demonstrated. Admin summary/CSV loaded in \~1 s (not stopwatch-timed) with expected data; not counted as a Teacher pass. Panelist submission blocked after close. Evidence A.1 TC-NFR-R5; INC-002.  |

## ***A.3  Incident Report***

| Incident ID | Case / requirement | Observed defect or gap | Resolution / current status |
| ----- | ----- | ----- | ----- |
| INC-001 | TC-NFR-S4 / NFR-S4 | Before A1, an already-issued panelist JWT remained accepted by a protected REST endpoint after close (HTTP 200 instead of expected rejection). | Fixed in merged dev commit f7f79fc: close rotates assigned panelist credentials and authorization rejects closed-session panelists. The A1 focused suite passes 4/4. |
| INC-002 | TC-3.2, TC-NFR-S5, TC-NFR-R5 / FR-3.2 | Current report routes authorize Session Administrators after close; no distinct Teacher/Coordinator authentication/report path was found. The SRS requires Teacher report availability and audit access. | Open requirements/implementation discrepancy. Administrator route is not a Teacher pass. Document owner must confirm role policy and reconcile SRS wording or implement the Teacher path. |
| INC-003 | TC-2.3 / FR-2.3 and manual-query fallback constraint | backend/app/api/routes/documents.py calls SemanticRetrievalEngine.query; it catches ValueError only. FAISS/import/runtime failures are not routed to a separate manual search mechanism. Lexical fallback is inside the retrieval engine after FAISS search succeeds, not after retrieval-engine outage. | Open implementation gap against the requirement that manual document query remain available when retrieval is down. No outage test was run; staging outage behavior has not been tested and must not be marked Pass. |
| INC-004 | TC-NFR-S3 / A4 secret-key hardening | backend/app/core/security.py::\_load\_secret\_key() rejects missing/empty and known placeholders, but does not enforce a 32-character minimum. backend/tests/test\_security\_config.py::test\_secret\_key\_rejects\_missing\_and\_placeholder\_values accepts a 16-character non-placeholder test value. | Open implementation gap against the A4 requirement. The existing test passing does not prove the minimum-length requirement. Do not deploy based on this STD; fix and retest the minimum-length rule, and independently verify staging/production environment configuration before deployment. |

[image1]: <data:image/png;base64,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>

[image2]: <data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAIMAAABDCAYAAAC/dbbSAAAEfUlEQVR4Xu2cwU9UVxTGZ++/AHHDyoULuzDETd00Lpu4aDIL3NgEu1FDyg6jwdY0mQ1uxBKjKZGWxDJRJyqkRU2lodEJKVXGKI12RKQQHegULabJ6TvnvXvnvfuGwdBhzkO+X/Jx7nv3DCHvfHPfvXfekGpt3UO7d7cSx0bph5/LoqamJk/NUBW516wRSrERjBmOn+iOJdRTS+W/JVbM0Ewzd76mmcJVv+3FK4WH0u644kdpB+L2nbPN9Im9aMdiF3GzadeuD2ybPk5JvHV5OHbt/o8GvhuMnWNd+/B65DjlJkBbVykCIABm2CKc+6LN+/k4OJqnr7raqL8YzoAZthw3C3kanbpnFQZmeM9Jnxq07Z3eaFBNBmuGS1377EnTbjlQOQc2N8+Kv8dMYDQyOS451gxL5BefjcAamS3LsZH8wuHPKN2xn3bAJJuSy7/cjBmh6sgAgDXD/F8lK3bLzMMb0mYWS/NW1745Qv1nj0j7x9B5FtjcWDO8WHwZMYQREy54LYH68iK1LabXg9+7aXUDt4mE8+ve7RJ/+vRM5LxvDp67lejfbButHN5GywXvjXu9JH3TQd5ENkO9k2WvNUedo0XqzE0RzeaI3hZpejQjMsAMwAIzAAvMkAB4vlV69ee65c7d1iOmsum04EfefpD9hGAvARtP9SF84afu593uGDsOHbTttWow+/xprLhRPZLYf/9Jlb4qZgAbR+nVglzwlqMnIxe/XqxthrXFVMywfFfEO5FLk73U3nPCa5Ul8syUY1hM+7A/Z5X8i3cln7nU0yvRML4cvN7LGb/ovxYkD4wMwAIzAAvMkBDaL4y5pyzda0wg60XEDC19fN/3VhPmxMKQL+7rGqL08FzD/jDQeDAyKOPO6jUFMyjDRUgCETOYh1j4wZbwAy38AYf0B7eQlgMZ288bUxzH+3DrWC/GDHwdebNvo+jJz9HhvhFviT9E/7xdoQlvuX87+6W0GYwMCaCRI8OD3+5F9PTJI9sXHRm8CaJolXc7b1Oz/H7/Y08zWri53ZNmC9XvB6vTSDPUAiNDAoAZgAVmABZ3eacpmEEZLkISgBkSQNgMI5l9dL5jY5bpvLTkT6R5aSnH8lykeVISZkgEGBmAJWyGzmzwPElwzJHfuxPZfro660fOCff1ho5ZvJlkcqrxUbAd4AIzJACMDMACMwCLu7zTFMygDBchCcAMCQBmABaYAVjCZujsy3jKSZQvxxL/B66iLCsZjtInFOWrDbJtFOTa19ZgtS/kwAwJoJEjwzs/zwB0cGf0moIZlHELoimYQRm3IJqCGZRxC6IpmEEZtyCaghmUcQuiKZhBGbcgmoIZlHELoimYQRm3IJqCGZRxC6IpmEEZtyCaghmUcQuiKZhBGbcgmoIZlHELoimYQRm3IJqCGZRxC6IpmEEZtyCaghmUcQuiKZgBWGAGYIEZgKVihsUxXx4Pcp9LTF8Yo4E/iObzp21aOjctebcXiQZO+Xkg2WRufFtTBowMWwBT9MelFXrzMk/nCs+oUIAZQA3+AyWQWj6Dz+qeAAAAAElFTkSuQmCC>

[image3]: <data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAIMAAABBCAYAAADyvRfZAAAClklEQVR4Xu2Zz0uTcRzH94dMMPAWDDrKCOkSdvEYRFBQDAI7CFHsYpcOGQQSVM/BQzUD6cfFDkIYmbQOQaD9cKWHiLFFW1jOEjSQT8+eZ3vjvkspNw/teb3g5fd5vt+vD+x5XmziYr29SWuXj6ef6Dge78IWXT0ca5pz77lr5cfPprntTCYPNpzH3A3t0n0RF+rj5GIwFrKeFQpFi59/pD03t+739wXrtXnveJcdq43utTvVDTMdb9aO3fu8nfnC5z+GUZ8rfV22vr5DDWt7FkN3976mF4et6d7jdhszgBrEAIIYOpqirS5NmS1lguP5h2fs6PAJS78xS/hjlcTwae0mBhCKYcbrD8aek1fC0cvawCl/bmW+Nh+u148rizd0Dp0B7wwgiAGEYiivftvRKivfy/8k7J7qH3iJ4Yy9r6wF50fuTgfjxP1z9vLFtL82YetrxWDf03sjNv4x/L3l+gV8xnNfbMgbs5x/POSNWGUzHOu89i999fknnQcxzOWXwodenPQvPtgYQu5WUwxnZ8tWenfbrqf7g/Oea1PBWKqtHxgNz6E1wiB2tp3wMQGCGEDE3M95jK7EgFIxQHRpiGHh7St3HSIEMYCIVAxbv1eBZqIVg5f1f+bt8rPq/+LCONZ/bQTj/vQlG5jMB/Mzdwat1/lCLgohRSoG2Bli+AtSow/cKTE2etGd+m/piBhSUwvulP8A9+YhpTKz7lTH0BExQHtoiOFDbs5dhwjREANiVWJASQwoiQElMaAkBpTEgJIYUBIDSmJASQwoiQElMaAkBpTEgJIYUBIDSmJASQwoiQElMaAkBpTEgJIYUBIDSmJASQwoiQElMaAkBpTEgJIYUBIDSmJASQwoiQElMaAkBpTEgPI3CRIX0vVseIQAAAAASUVORK5CYII=>

[image4]: <data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAIMAAABHCAIAAACrhmOTAAADWklEQVR4Xu2Yz2sTQRiG+8fsyUPx5qknL7n04qXgoUuJFKlQ7KGXtPXQVsUQcpGCUoyF9VghQhEKrWADsRCRqg1iTbuF0LRWsbF60cv6zU52drNpwqZkzEf6PrwMs7PfzIbvyQ9IX/XkGOGQvsYlpCuBCS6pM7H6TYz96eXpN69mC+FSRGvwmeASmOASmOCSOhOGGfPma42lbWQ7E15pkpcp9cSLnvBnwjBvGzfTromiXLF21a3YULZ4aSLhXY7SeNmXJwqUS1ovrdxy5zvyFo0zeb9sxqukuXWnzoexsCZeQ+V5cLHn45vIZa6JSX6+tPEwaEK2r+qZkD01zEHDnJf1NA7MWVdq67KnthEf8i53riYmB+I1E0MT4im+id382GNLbaRzSKEwkbDiCxfVBKuQicbF3g5TExcwARMV8SsdTyXWK2KkJPO2vGWlar8N1ZMCffNQwRZVZgvuSq2mnE/TFiuVlofISTJFb+0C1ZfdGnnselaMdCkOcVfiKbE3nllbzyQodJQq9p5ybG2LyFs9mbrPhGwQdSSZtWSDZN+T7jo1wrVlu/2VxbbrhvbaLUxsuYd7gtNl9aBswddAW7bdsuYmyuLARNI9ufeCbycugQkugQkugQkuqTPhgP/CYWW/lYnix7fhHUAbMMEFmOBCVBOD9ydp3PQ3ns3ykigD5yCqCaK0coNMbC7G5j44xmKBVozxqelcKTkeUzXLi2P+BtAObZgAWoEJLsBEN9m3d9Q8qok+HqjX0xsEOwwT3QQmuAATXDiPiV+nVTUHOohqAugGJrgAE1yIauJRqeRE+AdQEb0SSKKacM78B9AcHjFjZefo9d8jx/lz3Rw2xqfKq2OGGYOJdmnDBNBKVBP298PigY10Nr6HiCb2jg+Ce0CnGF16oOaRTITsgU7RPzOs5jDRTWCCCzDBhbZNELnP79UcdIrgWzyqCaAbmOACTGiEfgZaJFQME7pobH1jgvUwoYVguz+dfglc3gvemn3xVG2BCS0E2/1TLPzee0fzDXG590zdGnlyV22BCV0EZTRLsB4mNNLY+mYaHJjgA0xwoZWJkx9fw+VAG61MIN0NTHAJTHAJTHAJTHAJTHAJTHAJTHAJTHAJTHAJTHAJTHAJTHAJTHAJTHDJP9I3PjnlXWN1AAAAAElFTkSuQmCC>

[image5]: <data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAIMAAABDCAIAAAAwFyGFAAAEMklEQVR4Xu2az08TQRTHe+dfkHjh5MEDHgjxohfD0cSDSQ/logl6AUPsrUaCSkx6qRfBhkgkoCRIAzT8ioJEMDXQEBEoAQxYEBACba1VISbjm5l2u3Rap5QOncD75JvJ65vZwr5vZ3emW0t5+cWysnJo86s3H6KgM5TiEybxZPMiC9jAnbhfVy9256BI9Gd50onitbFna4FeGgR6ewLzENT20JYGTBCMNRVfj5/nPfHMC6vS0gs8IFct0L7rHhRPOUu1v+pIyfRd6jdii3gAqiCyEEQP0IljpfmhjZBFFm49dthag8kudKIAjAT8w3OTXEYSnTgmrA0dPDjvsKWI5+NOdDoqzEFJZfwlkl9Wg19EJ4amfcRwIsKqDzaAhtajEHPRgwdvW2uvnUNv8kT3x5H/zQmk4MSd2PoR4gKL1uYHIIBkOLTF1feiprWpBoK3iQzowNsgRybuxEZ4xzCDi5icSKsDb3PK2LAUmfWr43XqiMODV6cc+XT5LLTvbz41MswVuJuG/npse9VFsQAJ94cgucR6pzzOxukoIZv24aDdO0fWvWQ/uDTsBPHD0QldQCd0AZ2QAzfF0O737CXeU6UiyZ3dNm19fPfAtg6nc3NnlGZuxp/al+DcrRs8yFSi9W8rYq2ZFqBtnVkW8iYnECC0uw1FKbnzwKhObmR2IqNI0onYBAh22pHpxipXHSFRaOGmD60hGFU1SBcCdEzbBIyBuNPVaPwHvhgb3zbha6ODkUOBc0IX0AldQCeyoqplPDVFSH2GO3ZuJJ0occOln6zyF9tdVJB0dFkHN/P7J5G04JyQIK5zFAmdkBA+wnI2e5JO8OdCnY7kAyJCNmmeXbJKKp08b2Wtz32KLlbcCThr2POm9h0el3+z2j1U5er6s783FSOjnkcQELMTSCbyPidmP08aWlle4EnTnHB0UQkfeR8Ty9Mvb/kUMQ+on+abfpo/keTdibTgnJCDTugCOqEL5oWmUqETEsI4JzTBcGLIWfG89qjLd1jFRug33PT7Cxd9rM0fcqMTWYBzQhcMJ+we9vyGxRH2YZ7ytPau0xa6jGRjIgbB3o13pXCFbQbMoBNycE7oAjqhC+aFplKhExLCOCc0AZ3QBXRCFwwn7G6n3e2Flv64mARBsIQFoKVJSpDEJuhWjQ2ID06H+JM1dEJO3ueE5PkEkglxkaNI6IQEsWSKhE5IEEumSOiEBLFkioROSBBLpkjohASxZIqETkgQS6ZI6IQEsWSKhE5IEEumSOiEBLFkioROSBBLpkjohASxZIqETkgQS6ZI6IQEsWSKhE5IEEumSOiEBLFkioROSBBLpkjohASxZIqETugCOqEL6IQuJJwIj1MRMuu9C621Zbz9K9nyP+GdVu8S9I6GSXsD7UVywznwMq14L86J44PXfTG093vH3xxYDQTQCS35B19EMYmAWIQSAAAAAElFTkSuQmCC>

[image6]: <data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAIMAAABECAIAAAAtEhE9AAAEV0lEQVR4Xu2c30tTYRjHdx/4FyR1ca52EQSBjOp+BN10E+zCQXZhRhCFuxAWjV1EcC4SQqqDZUhFIC6ahNoPIjCkGeJMo5JK569m4tSEKcrbc867c3Z83813s/PWyfN8+Pr4+pwXYc/X57zvezb01dUFQIHA0auxOMQ/1/LqL4jdvTMv3q7u318Lmv6YpIP/V7cDNblLx2Bw90AD/5J3rcHaG9bYB1/UCWcFNlhO7DHxL9YR+QjiDtAJt4BOuIVyTqw/aa1nc0g1bG5uHorWM4L82OgQO9WgnBPIn8LbAMrn8+w8k4ITXdGgEg5CpAMQJGnM9DWdNDNI5RSq/3rkaWbu8+zU5bbztCcMsmfeZCG+e1C88WBPSGRlZeWHja2tLXaGjYIT2ZUlRpDMLWV30LZfg+xIfrYf4r0HKsRI4jXE1g41oqnDPe0Q6ZyiE53Jm9lMLwye369v/6AXGsodaT6ZW/oMg+MtzUrD6RMNwbYrp/yN59EJx8G7k2PM+fbxOlhTw84rAzrhGLwNIHZSedAJt4BOuAV0wnkWf87xW82dRXZwQgk3sam9zqePI1CUcVt1SqKEz0L0h4OhcLCx1IHX7sSzyWyT2mIveqfa8vLutozACW9ilebLpzR7rWKYKlcigk64B3TCLaATFdHfpx4OB7sWYJHQH074z12EqGgDxmqaUsLBDCEPJ0lXm7GEGFerBZ1wC+iEAH51lSTWCWjAeN88IfP0x7ixSwuV2qt5BL5kksQ6gTDkyh8sHKToBH2fLmOO9W9pfWlSot10jSJGf5jv3KWsptnzWE7A4gwvf3j71d0xvLFOyCoMGrX+/IaeqbonBjXP3ab+dk8g5bCcWDbjxCuVrKUm4E97Tc9ApJcgCbqVSC2nO2FgzedRwuznZrY5oWgpuDsNwl2InvMXumneg31gB3vCLfxzJ1JswqvYN5pSVc4JpEDuX/cEUsDuhL9jxHbFSVgnuqLGR/+0lL5cp1V6vLADmZB+AvcQ2BNuoejEWippfEos8mpK38gaRzMy22PNhGRS64TdbVLrMSZMDSfMaSLQCTHO9sTM9Hf7j9OZr3RQnRPefA7Ib3IkqQonvEnO0Z4oyfzcdNEJ/Qmgpp8hiqu0ccamSzRdpfXHf+bB2zs460RjawzihDnIbJDWtL6QYE+IcdaJcqATYtAJt2B3IpKQ9RAInRCDPeEW7BtNqUInBPAlkyR0QgBfMklCJwTwJZMkdEIAXzJJQicE8CWTJHRCAF8ySUInBPAlkyR0QgBfMklCJwTwJZMkdEIAXzJJQicE8CWTJHRCAF8ySUInBPAlkyR0QgBfMklCJwTwJZMkdEIAXzJJQicE8CWTJN/Y6BDKDcKecAvohHzG7+QJeZIl18f1fyJLczAGjsRih2IXaMZyYoKQRfj28FozxHjP41DHAMkNZAkB6WNIvl8EESOD7AK191FJ0avYE38Ps+7rZnyZ+LaATrgOdMIt/AZ3YJO5abUjcQAAAABJRU5ErkJggg==>

[image7]: <data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAIMAAAA4CAYAAADekEvQAAAECElEQVR4Xu2cz0/TYBjHuftvcObgH6Ael5hw8GQ88ENcYqIHwcRoQDgZJESIPxYOzAQ0KgkHXXQmYMgkmRoTDqhZGKLGiKDAGJAYBEN47dP1ffvuXTvWbV079v0kT9v37du1efvZ2/Z9u9UxAAzq1AxQu0AGIIAMNUzD9SY9OJChRtnf388vQ0yL+uaASC9qEV7OLFM+Dz19tiWrLKg+8soAahshQ3Q2zla30jmxlF7T129urOYNUP0IGejEN4Rfsm/rc+xUT5OWnmPPDSEIOuHBCwFtPstaXiywi9olYjP1mq1AhkNDwZeJjfRKTmuAlqEw6Lp8zrg+5wteVg05n7GlnPXmunljjzvG3BkFywDy86vuiGVUE5ABCCADEECGCpP4NKNmFY1631ZKEJYyUGfTYiQo0tS5dGLsi1kAWKJWsFzRHHsZfuhTq3qv73wi8mTU/Twdvspab49oy29YYrKXtfb16PFo3izTNTWXsx0/RksZQHGoFSxXNMdeBueo+yklCCFDMJrQ58ML2mR9mmeziQfdYjmLhXFtsirWBwconeEjn0eNbaXPI9be3dWD9iVvB7wFLQMQQAYggAweELoaYEe1m8OQdqce7gyw3nYa/d1lbD7EGiOZG0lCjBBLo8MP17XJv129HB9RLheSDHFz0UA+MHD4QctQQeQ7d/q2n+w8zyZmMl/CUOQx+/A1yX6nU6I8rb80dJMd68iMT/Cy5YQf097eXrYMaAncRZbBL/BjSiaTaBkqifps76dQWoa41nQF9eaLesFiLNNSNGrpct+o1Cq84v2EjQzAbbyQoW8sLObBgUwnYPT9tFi2kcG8X4gNWbzoumz2j8fMXOAAL2Q4CBsZgNtUpQzUEQLKj59laGtrs5YBuIMsw63xEX1+7f6gPj/Te4UFB3vY28SsKF8JIINHVF3LwB8t5TQHj5ilIctAvYu8x5HquGvkjr5MvYzHO5rY6RuX9XK8/imPoPW8J5LKj76K6OuoHG1Dn+mEvDIA93DSMjg9qcViI0OctVu8hFPf3GfMA5brQeE4kaFS2MgA3EaWQf4Jo5fYytDYnLlXkDudqEuaXpAl8Kvr0lBlCA52+1cG4C64TACBKsOfv9s57zPI/4FBeRT0PgM9Mbj5PgNkqDCqDH4AMngEr3g/BmSoMLzi/QRk8Ag/y2A7agncATIAAWQAAlWG1NaGWN7e3dGHtT///J6VT0PcFJRP0FA3lSWoPC3z9OjkM7FdoUAGj8gng1dABo9QZfADkMEjZBnkIWre01gq1KPpFMjgEWgZgKBYGdwcLYYMHiHL4Lf3Gfr7+yEDMIEMQFCUDPf4XxTLpKbUHOAR6n9KHxQcRYaV7CSoStSTfVBwimoZwOHkPyjbsptyVNlPAAAAAElFTkSuQmCC>

[image8]: <data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAIMAAAA4CAYAAADekEvQAAAEHklEQVR4Xu2c20tUQRzH/WOkl8CHHiLowVd70PcItJClh3rQDNsotctDijdIUsINLCRLg/BhIR/KjEUQF9LETEgjJfOWd+3C6q+dOTvjObPneNzrrO73Az9nzm9m1+XshzlzZg6bQwBEyFETIHuBDFnAVJ9X1s92vyJvVTHR7jg/zqtqk21RMmwMNZK3f5CeLoQ71lQRbQ+rXcAxYXd3l4cgSgaQHezt7YVHhWIeAosM3WtEuSUF8ng2HL45o55bUm60zXXJdnNfcPQ4UAaQ3RxahvGx4IEBMpuusXEqa2unrse1dG9onspeDoazk5Y+UobF9RXK6+jnpRqMtdVFWhu4R2vfOuj89UK6Gr5EnLxyme54C3kbOPpIGfwjgSgJWPxYWeLtXIYDAjgjrs1u4dTXKa9Gohz6MgGcWT6dr6YkoalpXqpfnF049XPKm6Nn+J38n/ECGYAEMgAJZEgzkxOjaipu1HlbIsGwlYEtNs32euSiEivLcffoinqCzSda4HwbPqMmXFH/z6U6b1Su5WP057ELhq0MID7Eia1ovU1nfO+p4u4NeaIFzjLEjvqFJhIMKYPHb+xifWJ/fg0YuaZq6ntWzct9FnmuvalF1o2+PbIHfw9W+sVr7W89WT/z64BeMDIASY66rIxIXWQ6GBk0UM4m5OFgE3PfrQLqbyugU5Xl4ZYAFfXO8BxDTNxn/0VeF1yhr6wS+mz0i+woJwuTDIH9agT2IUH2gJEhjagz+EyKUCgEGdKJ+gVkUtTX10OGdCJOfCYhPlNpaal1zsBWHtmkha0+Mli9qMQj8yAxDiPD/MqymkqI+53G0891L3y0urlOmzvb5B8y1pEYDjKAVHMYGdKNvQymB13FrY0ZjAyJYyfD4PiI5Tjd2MsAUo6dDLpxkCEgdyatI8P+bprRbswtQOxkigxLiz9l3UEGkGrsZLj5pJmXq1sb9PB1p8z/+feXRqcnecnaGN8XrEuOrO1uZysvP8S53A0ZNGEng25cZRC3lirJXgvPNtxkGJ36Yjne+r1jOe4LRm8ZJIqrDCA1uMmgg5hkyC2pU1MgTsSJV7e2dUZMMoDkcaRGBnVOwPfbg8ZilPmhWCxAxUcmy4BdyzRjlqGsrZbyrxXTiYvnlF7pBTJoAiMDkKgyLK+vyvrO3z+yzp4oF4tR3QNveDAaezospRn2Xp7mGh7m93IDMmhClSETgAyagAxAAhmABDIAiZ0MyX7MLVYggybMMgxMfLT8ZpYuIIMmzDIwCQYjQugEMmjC7jKhG8igCcgAJPHI8Kj3uZpKKpBBE/HIkGogA7AFMhxDDro/sf5atBXIACRSBr+vkpcXHoTL5beyg5kLvrc00ltJC4EG4/hBA6+LY6Kx/c5AG+pPCbuFACPDMUT9st1CABmA5D/0JWuFXgKZNAAAAABJRU5ErkJggg==>

[image9]: <data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAIMAAAA8CAYAAABFAQnGAAAET0lEQVR4Xu2cz2tUVxTH/R+66t5uLARcupCCm3FRQSqKpTRCk0GLlMYI4o/GVMQmkB+z8EdoE1sxVMG4mfhzEGwDowYidaokdgwmqTFi4sQYUWObNKfv3DfnzJtnJpmJL5kb/X7gzD33vvtmMfcz9933Y2YZAZBmGb+EQiETzJ3B/0y55oeXdKfvuWmP14SoNr09VBOn2mucxU3du81Lf495awPvc2rrm33AwiJjyrhjlmmXMQv/+rdTrzV5ZsTAew9kAApkAApkeE8oiZwlGo5qfXdVKd3lZOC0ts0hw7/0U6TU3wgsZ3p6miYnJ7MiH+aQASxFSpxv/evh303pjaGH/XQvVp3V94uztzRXGVr2raXlW9aaUnIORsrBaJhWfZVpB3bil0BiLjAzAEVlGBl/OmMwz8ZG8g6wdMmS4ei5Bhrpj5r83IlSiiTcweVBDu9YR89S3fTZdqccS5hDRQ8LkGyhwRRkWGz8h4BCDge5wGHCUp7v/Z6SXf1u5WKN8zJBvYMTup0HPeFUSy51U/lt50v4spvu/+GI8MRdOFY0tdPPPY+dSFHnGO8xSRVXklTx4y/ON/8qtTbVUs8VNwTIABTIABTIYAF8keht8C/i5xNM5jrDI6LYjav0m5O3HvmcxpPuZcrlW8LSBcwT/wcvH/6sTLmPCOQDX0zyv3+hwWBmWGDkw+azL5M7Z2Ty4QfFo6GBNwa30GBUhvDJDmrudRajTv7kxmEKN7Y5mdvptnTy0dy4301GO8z+0r+58bB5H+pto9iFDoqNuu9v6ifT+wDrwMwAFMgAFMgAlCwZWvuI6psyV6QqnJyD+tozebp9lFJUfzOlfcHSBzNDkZGVPH/BVpStoxcTr2jTwUrd/vhpilbv+JJWbttg6t5tQSBnE3V1dZCh2IgMxUJkmJqaggzFBjIARWRIjZtbizOy53iEvj3Gdy7dfvceDvh6zB/IYBGYGYDileFo9BSVN1RpziFncAsFZLAIzAxAgQxAySUDHyIWA8hgEblkWCwgg0XkK8OB1mP+pkCADBaRrwwLBWSwCK8Mmw/t1JLDe3OQkXWEbA8CyGARmBmAIoNR7IAMFsADUUwgg0WIDLuaG+iTylL68/5f5hmGT7/7mujBA7q7fiNd/+BD6vroY1MPGpGhrKwMMhQbW2YGyGABIsP17gS9+ue1uV3NcMltAufe29xnOi5TOFJt2jmXPrK/d9/ZgAwWkWtmaGg7YQZ5ffU3GiIIl1zn7ec7+fcq8wcyWEQuGRYLyGARIgP//I4Xj/I8A8MXmXgxGdQFppmADBaBmQEokAEohcoQ9CEDMlhEoTIEDWSwCMgAFMgAFJGBTy1lPcB57GZ8xucZ+LeY3C+oZyQhg0XYMjPgrqUFyGAUO/ArbJAFZAAKZACKyjAcrydKuivUCy273DL9Lz2JqFtnjiTJ9OO75bId2IH/3+XzDQEzwzuEf5DzDQEyAOV/YE3aCQYEiwIAAAAASUVORK5CYII=>

[image10]: <data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAIMAAAA4CAYAAADekEvQAAADrUlEQVR4Xu2czWsTQRiH+2/0VkTwIoI5CSKFWKgHv2iLtYhpakTSQ6VUoVTaomiwklrBGoKlfsTmC8l3L3rWm168efHuQTxJ66F07DvtrNmZbZvN7uzsTt4fPMzum+xmkn2YTDbLdjUaDYJ0Dj3DYROsvrW1RbrYSuxSiHSHQ2Tiyi6wDMBjrH09208axRVjHQkekZnbhgjHrvUbdZMMSGdjkmGtmLcEHisW1lqGfxEkGKAMAeTIyFnhe99qDmCXWCyGXxNBInc8JBx8Hn6bVkEZEAOUATFAGRSTz70Tanbh52x2YfsxyTCR2W0Tjb3zCXv17vD/ZcQe/Aff/OEDb9+sCtsAifEQiT8cpMux9O6x2e/cDr//YvYlGY4OkaHYEOnbaaHWF43S5ZVHUTK9nLDsD44MkhEOFCdDJvNK2MYu/P7twvajhQx+yPb2ttCvoBF4GfyUer0u9C9IBFoG+PD9lEql4rkQp2dSQq1dtJHh5+9fwvLR0XPkz+aGqQUm0wskVc/TGp/m/dhNuVz2XAY3sZTh4vio8EQ/4reRoVQq6SdDUNhvZOidihijwMevn411GBEg3358Jyfjg3R0YGHPb67ZjV0ZYCafWl4S6l4CfRgbGyO1Wk0fGfwQ2TLIGLGhDyACyuByZMsgg46SwWqSKCsog0JakcHLoAwKsZIBJosLxVU6Wbz5dI5OCllgktm87nZQBoVYyaAyKINCUAbnoAyS0o4MAF/3ilw2o68MVxN3aPvhyydT3augDArhZVCddmTArwmXQBmcgzJICsqgEJTBOVrLACed9gubYMqKUxl6IwPkxvQkuTAeMWqwDu384mNyauS88VipUqbrQK5YEPbdKlrLoDJOZVCB1jLAH1NwvQK7mokFrmtwchVTK0EZFGIlg8rIlkHW9Qx4cYuEuCGD1QE/c/2yUHMLlEFS3JDBa7SVYePvJm3hF8VBvypkRYYMt+5NCTU30VYG1ZEhg2xQBklBGRSCMjgHZZAUlEEhMmU4MRexBSToMgT6PpAog3NQBklBGRSCMjhHKxngAOTzeZLNZpVSKBRItVptW4bnK2lT+2DpCeX9zvuDdThNHZ+9S09Ns+e4gVYywJuAm2TAvRFUAa9vVwSAyvDimVD3Cugv9IH9axloGRjwpvwA36/DgAPhB7QYGRB3QRk0hL+X9EE0b9eWDPMTA0IN8Qf8we65nxJrXJ1t25YMiL8RDvwhsO2oDOvr6wRBUAbEAGVADFAGxCCZTJJ/jQ1Q5etfdYkAAAAASUVORK5CYII=>

[image11]: <data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAIMAAAA4CAYAAADekEvQAAACJ0lEQVR4Xu2cv0sbURzA88dkFtf+BxmFLJ2akrXTbQGxXdshWOhwg4UOBxVHBUWHlkADRZohtDSQFoSSFjRVEoQsLl/vR+6byx2lTXySe9fPBz6+y7uLKO8TeLmIJbkD49EQC2QpWNSNw+/S2Hoka1NjgmPn41jkYl/nkqS/Ga7eeA0XMX5uGMOypH8QXL3xAje6v/yxJfK7JacfmrpmwYteJDgXvegzMaRL+ReJoXhqDK/CRW5lFv2h+9S/YigT/+vk57HIdS8Tw7f+Z/n6pYMWGqxdJoZFTcYAdjMXw7IkY3Beb8uDesU/aku5FoxgC8Zj+DuX6YkM7/d20lN/xDtLz8CyrCAGyCtGY8BiaDSGteZbf3P5UqrBJvPNu8z5ohn9vrP36bZrNAa0WyMxgN0QQ45Zf/Y4HJP3dO4T4zGcjEXKm7upK8AGjMcAZrjqzN9r8dzniUf9xLE5iAEUYgCFGHJMsIE8ndzYu4EcTOfKbnt2AViB8RjAFNEHevFG0nMPkifvBWIAhRhAIYYcY/0dSKdWkcGPaPM4OHoSjuW6E/7Vk7dd1Q3m8Lw7PYK8YDwGMAUbSFghxAAKMeSYcAM5+mTvBhLshRgM4tReRGNn/rEtEAMoxACK0RiwGBIDqsSAKjGgSgyoEgOqxIAqMaBKDKgSA6rEgCoxoEoMqBIDqsSAKjGgSgyoEgOqxIAqMaBKDKjeKQYoFsQwxXNn/3+xl5j/n7gFmPCfpJNX5wYAAAAASUVORK5CYII=>

[image12]: <data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAIMAAAA/CAYAAADDlXtoAAADtklEQVR4Xu2c30sUURzF/WP2uWcfYyHYl3yoFxFK6WGRiCAikMAkBCEpJAwkWIiQEGpZKHCFIhZRyECoWPQhU7IMQhNLkIIWpvmxd3bm7PrVmTvuzkznAx/m3jszu4vnsKvjaNfPvW2D0oGBAaMLF+n/aTabjbYMqzC/Mt98DI2nkZeBJleWgbqyDNQ1cBlWqss0QWJ+koHLcGr4Ik2QmJ+kVhkU66Zqvr8xY2/VHF8cba+Yn6RWGWj8xfwkA5eBJAvMT5JlSDmYnyTLkHIwP0mtMmT6e0xzRmUq5yzUFn37SefB/CQHBwfDl4HEH8xPkmVIOZifpFYZTl/ra3xEmFQennfHmUt9zrbf2d/z/Iu9LXxtrFnnKyoHzlbtI9GA+UlqlYHEH8xPkmVIOZifJMuQcjA/ydBlsD7bf9U8z0piCeYnGboMJBlgfpIsQwqp1Rpv2ZifpHYZ8LdkKOksmJ+kVhlU4G/n/AX4s/f+8DIs3/FN1bWGimes8F7DIOHA/CQjKYOkLngRCudEBvOT1CoDiT+YnyTLkHIwP8nQZaiWJz1PqVj1zQprjXF+YtI8Z6Q+8x9n7TuKl7uO9nh6xNhZOvoc0qYyWIweI0Q//hIEwVuY/PS8Zw+RwPwktcpA4g/mJxm6DC/eLbR0c/e756WQToP5SYYuw87+3qGS6MEf2Y9SgflJapehOnuDZWgDKuTSjjmeW6kH/s3Y+tu6KArMT1K7DK0k0dM7dasp8MP0gvlJhi4DSQaYn6RWGbCRYXy0MOt7TBItmJ9k6DJgqMdzxtman3ljb1656+TkwPwk21yG1pKTA/OTDF0GkgwwP0mWIeVgfpKBy0DTK8tAXQOXAb/5o/EW85NkGVLiePmJ8XixbOtdx/wktcpgXSdX/9xLaXF348AZ/14xSi1eOI3e7PhV+2v/dPOHPVbrmJ+kVhlofLQKoLTeJdQ65ifJMqRczE8ycBlIssD8JFmGlIP5SbIMKQfzk9Qug7p9vTDRuH29sNZ8XL68alStwe68c1f1WtGcOMdZ540ubbu31ucniu7jWmNr3fzBxT1m1Hyuxm33RALzk9QuA4k3mJ8ky5ByMD/J0GXAdRovw+SkXYYHQzn7L6PHPjjzc5fP1vd9Nq6//miPz+Rz9jaTv2B018f2fKhglDadbab/tn3OrHW8+Ril+85xN4d7je57z5peB3Vc3/rUpLWOOR1H7TLQzopFYBlok2FyCl0GkgwwP0mWIeVgfpKBy0DTK8tAXVkG6losFo1/bTO3HGgxiusAAAAASUVORK5CYII=>

[image13]: <data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAIMAAAA/CAYAAADDlXtoAAAEZ0lEQVR4Xu2d3WtURxjG/WP2qhdC/oJCQAhIe9Gr4IVJS9iEkCi2YNGaRMmNFmQvGpSWFVtyYS0asKCitZiIoQoGpWpUmrRJmgjussTGxjVVeZ2Z87G779rX7Jz9OGd8fvDznJk5u1l4HjaTzVG3PF3NEYTd3d20hU9Kbh3aCRMkz0+yvb0dZXBZnp9kpDJM5Mk/P2WOGjOeWSEq3lejlaoXB5srz08yUhlg/OX5SdZcBpAseH6SKIPj8PwkUQbH4flJ1qUM/dc2vJNXS5ULoOXw/CTrUgYQX3h+kiiD4/D8JKOVYeF7c0h1dZjjxxeW1Hma9mQzarRB+7Kj6ng9XO85OkQH7/0bjvXR2Kseo47ZYT2/RHtGd5h1EB2en2S0MoDYw/OTRBkch+cniTI4Ds9P0r4Mrzbo6nHve3/2qw76uaj2AANHwuXyfQEVr4fzoLnw/CTtywASAc9Psq+vD2VwGZ6fZKQydB4frvotGRe0Fp6fZKQyBIHfLHrn1yb0+IuK9YCfCkT/qKO+y6F/2v/4+mnBXy2ovcURSvXuoPFRb69Bj0/5ayX03kR/DjFz7kt6UTY/5x+vls0BD56fZKQyaPg7ARe0Fp6fZOQygHjD85NEGRyH5ydpXYZ0ZkR9q5/yz78J5zWXg60AzZo/s3/4Q//6crLqee6WjdOZM+aYv1F6zuDx+utcHh+pmM+HoxKlr58zz2Ne63sKz0/SugwgGfD8JFEGx+H5SVqXIb+2+r+C+rOZz3Te9hMcz0+yrmX4695plKFB8MC90FeENQ+en2Rdy4B3hsbBw36XATw/Sesy3F58VFUC7fyT5fAa0Hp4fpLWZQDJgOcnaV2GnpOHq96abAWNg+cnaV2GIMjl3w8TvV43f9l2RI3X9Jo6/yGjQl5X179Ue4hnd2g+v0q54n/m2psXvceuvS49D2gMPD9J6zLgnSEZ8PwkrcsAkgHPTxJlcByen2TNZYDuijLA0JrLwDd/MN7y/CRRBgds/3pXlcEaz0/Sugwa/ZnC/Iw+X/fn/ZtY85PemhngH/lqtDp8Q+E3ulJ43vwywGTI85OsuQwgWfD8JFEGx+H5SaIMjsPzk2xQGby7okHr4flJRi6DdBu6vg1+M6THq2+hB/WB5ycZuQwg3vD8JK3LwOdhvLTJCWVIuPPLcxWevXHJzNvkFLkMYw9zlN77iTmfK+Tox0xvuPZB/2fe+eKkOaY+/Yj2D3XSwFSO2gbVdQ+z1LZ3kLZ3dRjNNeo4cWKQxmYWKNXjPZee468DegYlGJico28nPjfnep7ntBkjlwHGU5ucrMuw8Ocjun/3FoypTS0Dn4fx0iYnlCHhnp6+ULGBDOZtcopUhg93d5oN5He/njObvPOL6prH0+G1wcYv1dVJf6vN5bZDB2hWjfUGMljXDhw7ZsZt/vW/zK5g07hJgxKMPagsRNPLAFsv/9EymLfJCWVwVJucrMsAkgHPTxJlcByen2TNZYDuijLAUJQBhur/YuANzZOyVOEIOVEAAAAASUVORK5CYII=>

[image14]: <data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAIMAAAAtCAYAAACNi9j4AAACmklEQVR4Xu3bQWsTQRQH8HyYvQn5APoB2oPkoJDjBkQCehOPpUYICLmYg2gugRY8VKUUPKjFS1IRVGwbsVZTtIca6mFLaCpK1cszb3b3uTOzJhXUZnf/P3iQmZ1AYf+dkJfZXH7WJRSKK2dOoNJVo5hrEYYU11FE12th8C+2f6083KQXj/z57bXwuqvm82u7w9FX6w9ATU5pfnyg5id+8VGbjq7HzpDiunznhnbjTXw9uh5hQEnlzLRAdiEMIBAGEFYYmjPT5JSmZcyvD1Zr1KK+Grcaw+tXFuQ6JMPe5/3YirLCAOnEN/7Mgy51d3coP9+mve27o8PwePjPX65XqPneH1efe6p4jmsjWLfxsELVYA6SY9SuwLAzgEAYQCAMIBAGEAgDCC0MTqkWHVJPzQU9h8Nl//WqvgaSwfwmEfeNAjtDRvCN5x+jluZcyldvjQ9D2Ef4nXJ99E+iMLlWuh1rV2i/W9fWYGcAgTCAQBhAIAwgEAYQVhj4BG2LX7y9qcbcW3AaT/05SKy4bxOdnS1tjRUGSCe++VNzS3S64tLJWXd8n4HPM0A6mbvC2DAwPrASHmjhQyzl+iJRfyX2IAuaUOlihQGyC2EAgTCAQBhAWGHgvgKfYyhwf+FCTZ1fUL2GmeBZid5CcM7hLBXu60/0QrJZYYDsQhhAGGHwu07eoK8+Grw3izR13j/25pTKVFz2Pxaub/XVx8ftZ69Uqzo8GucNvqj3hMfn+FE8dml4nR/bO8HrevPae4oVl4rcETvgBshLOnVvU83D34V2NIg/bkdHXXzyXRt/00Y251zBnKKrHXMmHu8M8G/xLmDuDEcOw3G5tu6ZU/CfTFwY4PhoYeCj1PS6EZ2CDMHOAAJhAJEb7HuEQnH9BMvRdndrXTxyAAAAAElFTkSuQmCC>

[image15]: <data:image/png;base64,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>

[image16]: <data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAIMAAABJCAIAAACRjALjAAAURklEQVR4Xu1dCXRUVbZ9v//6PdjwWdjLsQGlRUbbFkVRhk8GYhJCUqmqVKqSmjJVaq5KDUml5jmVOZWRMNgq8xKBpplEHPhLbSfEHj6i0mKDyEwQFBWQrn/uu5VH5VUICSlToTt7HS/n3Xvfq3POPufeWy+1lsSMGTMeffTRKVOmgDLrpvDwww/PiBOmT58+bdq0kpKS22+//T4SBEFQymPXATE8Af788MMP8+bNS0hIuGsuUfNYaNKkSfP6jTlz5kBLj9BQAZiYOnVqQUEBjj7FwW233YYi/hBBPIL4GDVq1Pjx4zENDQ0N0N5z2++Uc8/QQnHgwAFo773tEc2Cb7OysiKHQqEQGvrF75QJF/bs2RM5FL7rF48oE8/jaRQqKyuxQuvvHeAPjikw0SPGAwE9QkOFXpnAiKiBXkCPwnBAYmIiPa63DubOnfvkk0+KxWJ6pG9BEHTnojB//vypcQJ8+sSJE+m9JLBtkUzAVoddmjBhArSwe02ePHlSN4ifjKd0Gog77iPupXfeM+bn9K7BITLo7+97d9eubZE9C+Y+cV0m1q5dCy24B3syKOD8+kVEzWsnS9bvJ2regMsxjCAKyd0ENMTdE4myNcTY+15pYMC1ft0HH3744b51ekK9pmHXPphJ3DEBprUwxxDEXcE0IogUdCO6lyDgrtVaookxpjvOU8eMQTr+3M8++wza0aNH46FTp07BxjaJ3Mxmzpw5e/ZskUgEzrS2tmKvCHKvZrPZQqEQRwHV/k/GQwM67Bm4E5T77kA9mIlRo+7E/eN+RXbeOQlGiV+NCz+hW/n5mHvwE0aRwE+ATqoHT4tEW1vbJJKJsWPH4ixZMOXun/4E7WQUnpqz4LpMUKCiM/TowwA8BDVBMXGrg1hoES80CxeaxQsrxUhHl+KnzeIUi/hpS+HT5sJUW2GatSjNXpLuKE63Fy9yli52ShluKcMjy/bImT5FtlfJIoXtUbF8Ko5XlePX5HjUbOj0qHPgEvq9yhy3KselZLtVbK+c7ZAz7TKmDUSeaZVkWYszbSWZZgnDWsqwlmRaZJk2KcMuzbaVMmyl2XYZy6HIcSrhmRyfiudT5VZpuAEtCMergVMsMJFiB7NFC80FqK0UIXdISTGLwBHSl4JU5AVIcbqjZJGzZLGzNNOFHMkCX7wKsBYZjFrwQsnxa0Ehjdfk+pQ5PhUICxmvhE40B5xyKZkuGdMlZ7jk2Q5ptkuZZQezJWB5llXGBPutsiyw3yFj2OVMBxK2U8ZxKtku8EWV61XxwBG/jlel49XoiW7TKSFpIJlIBQfM4EBhmq0w3Vq8yAE0FGe4SrMc4IAsG4xwy5keZD0T2Yd9AIvBbnWuD6KmBgWI4YBjEESPBnzguJVogkvF9ijZTnWOQ8GyydgOJcetYDuVLLscWekCnxW5LhXHqeZ6INxqHrQ+XV5Al18NoucH9HnVBl61gevTQr3DKpRiQV6MYxBnL5xuzXrq64tdx8+dTqkU3lW8ARwBnZAhJozFi0hHEBPgSKYbMZHtljE9craPzCcP8oKMuwYF3YdyiOMHMlAnGvKTPPmQL5B5kBlsjyLHo2B6ZCjV3Mpsl4LpUrDdMjZ4CsHxaDgeJc+t4XrKcr1lPH9Znq8sz1+WX6UTVOvzAzpRjZ5fbRTUGYhkE8lEpegeTsXRUyc/OXr0+KmjwMebf5y7ex1x9ItdqfKZadZ56baidDs4IMlAqVTKcMpYiAYFmM5EqaQAm3L8Si7E2kMSgARnkwY8gR6uT8Ot0vD8mjyvFqbxkGWaPJ+W6yuDcOd5lFyfjuvV5vu1PJ+e7ysT+PX5Pp2o2iCs0QlrDKAIaipEtSZhXbmwrkJQZxTU63nVZe3t7QKBAAxOrhQlV4qTTYJkszC5UphSKVhoIXML17q1INWMU6oo3Vbc7Ygsy43zCdUEJ0yDOocMcY6XLGjwiFTIISWqeA+uFTXHBQkEqQY3aqDN9UHSaEGHWPOqygReTb4P3DHwq3T8ap04YBDUGsV1RlG1qaC2QlRfWVBXXlBfUVhnKmgwiZvKCeQAmG4KS7hEQEwiKO1USwGsUanmojQrLE1FGQ4o6hIGFLVLxkCppCBLASU+Ms4PRqPiBR+ABkQGKghUDSjoVWpeoIzr1/JRPZaBfXkBPRjHrzJCjgtAasoFVRXCOpO42iiurRDXmorqK4oazMWN5cVgd2NlUZNJ0mgGpaCxXNxgFNYaeQFdmAnwwiQMvLgcpIaUWmg3IqkF2bSibtOK2k3P1G/+fcMfft+45dnmLc8FtzzfvGVly9ZVzdtWtW1b3b5jTfv2NR1I1rZvX9uxdW3HNqQs2bZ2yfZ1HdvXtW9dAz3k5drObWh0ybZ1S7av79y+bsmOdZ071i3dsX7ZjheW7nhh2c4Ny3e9sOKljSteevHZlzc+u3vTs7s3Pv/K5ude2bwS5NXNz7+6aSWSLStf37zytS3P7YahjVATwqRuQXoFZJYguUII9EA2paDFqiDVUohqwibJsJdkOCVZTsQETiVWd1kgStAShNNHjYoDMYQEMh2liReqUgsECAPlUJX8Ggi9oaAegm4U15sLa03FjeaiOksxCr25uMle0mSRNNnkTQ5pi6U0aJe1OqUt1pKgTdJskQQthUGzuKFcSNWESZRUAcYL7yxJwUpyheBaeplQccw2cMGRNFtBuh25k2mTMJylDFdptpv0ApZWN9oqctCqghIL/AKFXGRUaDklR9luOVQDOUGBaqVKjdYur1YE3gV04JGw2iiqMYE7hY2WoiartMkibbKWBm2yZqe81QleKNpdinanvM2paEOtrNVe2mqTtNgIsDipgp9UIQj1Cdi0M6zFGQ4QSZajFG2nLlQT4AMslMhK2AZcihw3LJrIdI4blikoYahcFbCS59PwvGh3yodqgGWx2lgABNRUQtyLGizFTWZp0CxttkhbbPIWh6LFpmx1KtucyhYX3Y5ufH7iqLi+EpZXOCPy+XxInaTyG7iAAdseMJFhQ47AMpvlkmS7pSwXyiomHCg8SMLbGDpfgJDeuZQwBxxkuxTkRg1LE1pvOX5lLmxjPh1aTqthFYX1x1RSZyptMEuardJmm6zFqWh1KNvc6lavusOlWuKhG9QNIqFckNjtg3dvz8GeyICzBzhgL1kMaxRs2g5cGQpyjULmMpHdSCC50FHHTYpTmQvLqFvNc8OiqRFATQAHteWFjRVF9ebSWiskvqzBKoesD6LQy5odmlaXpt2jXOKlW9ATsFiJ6vTARH5+fmKFINHIx/3E48Sh7fpVX4SI+USizRn67n3UOW8RHoXFNs1cvIh0JMMmyXSWkucf0hEUdBA5sh8KBegBApwo25iwL4JCCtupgB0ix6niupVcF+SZhg87cE2ZqMZYWFNeUm+R1NtKm+0omVocqjZXWbtH2+nRLfGWdYIEKPsh2m92gFVHypcHQ8fWE+AA5UPfINco5MNie0mmHTEBZQGC+EDJIkd7OEoZJEwnSh+UQU50ckUZhGpCAycfcZVBCEzUARPWogYbFK+s2a5qdaraPOoWj2aJV9Ph1XZW6Zf6dJ1+uhERgEVMXG/ETCQYBYkGfqIhnz6pJ+A0lWIuSDMXLDIXIjLg6GyHxVaS5QY+kPGodaDiYDqV6NzpBAFfpCyHDA7T2Q45yyHPhvWApARKBzIMVby/DFV5TXkBrLFNFlmzTRp0gkfqdpemw6Pv8Ok7/frOKsPygH5ZtbTNSTeLBJFgyE8y5CcYeAmozU/Q88CfRENekoGfbBRAyZO7tzDFJEZnD3Nxmhk2DOQACAPsQyLPdiJhk4mTDZ50n52ZDiXbIYOvERyXKtejhkKG7VrkN8IRqKjGLK23ShttqqBTFnSp21zaVo+6w6Pt8GmW+HXLqo3LqwwrqgzLAsblAcOKQNkz/rJOn2apX9XuVrQ7oHSKGi1wFAEm8vLyEsr5CXowPg/LArIlHQERJBlIR8oFKegYIk6tRL6km8n1FnmBdj7yQFhKOoKcYuLQ2+WotckYNvhmIAUOGDYpG1GCvgyBs3Dc4pAnQFhy4aBRXIv2MHnQoWzxqtvd2g6XttML+WRcCkxUG5fVVjxbbVxRXbGiuvyZ6vJlAf3SQNkyv7rDrehwE6QDYR/AgQW6vER9PhLEED/JCHzA7oc2vVQgoxISqmiRpWSxVfIbZdYkFWOSijkZRMOcqmFN07BQq2JNVjOhnabKhsvfatggM7W5j+m4Txjy55YLE0yFKdbiNJt0kRMOYCqWX5uLzlHGvGojOqHWV4ga0HZX2FhZ2GQtbLaAFLVYxc0WYVNlfpOJW29k1+oYAXW6V5FsL8FM0BOs3/jq3KlhIujV+c0h+llDLOe6Tp48cbS1tXU4MzG/Ij/FWtAfIZk4tROaFGsnZR/h+/OC/FnUZcqaXrby6E8dpHx/8Xy0fX0IZqKlpYXH49GN6zeizYitoBAXMVKUPwvs/2pq0b02eSZ86Ndd/9j/ijZzwwegH78UStmw990jB4dRTUw2sPdfCb2xoeDwxdBZlBkQ7p0M/nR7edr+I1/uP3sROjccDc1s2/HPMy/fKkwMsCYGiMOHPg39+D7cUAbExNWrV+ldJKIfGy9BTOz/GyqTfuLkiS+xEv2sIZZemVi169XQN6+Dotv+0V8+/ivVj3H4vdV/uQD/fkX1UE+7NilOGDATXWdPYyXuDlBMcLlc+li/EXcvKNzM6oQRdx+AiRMnvggGg7m5ubgnevHtW0JRXthePwEtsXg2vkyaNnnn6ZBscfjwMnneo9TMmAMxwa8zRFvZt4RoPlx8a3rOU+R39zBmFXNCe2tndbxFzB9PzJlK9ccQXWdP9J8J9vI1ina+ot0lqNOT7+BcvXgRVyAmqODC4eRgKOR3MKjOmWWsPSe+C1386PKRXWA99A8fHwbEBI4+JZqlnmgvzJWBUOgTUD7ZXQOtdf2foHU6a984Fwod2rrpULiHxBn4r4sUNL+7t6eO5qB7SQWegG/f1LECWmvH1q69SOnq/iDExK59b0Sb3reEhiUTN4G4e0EhhvsEmQLra3qmyI8IigkOh0Mf6zewFxfOn8FKHCWGTAw1Ys7E4W+/vnr5IqFI/e67PVcu0CMVLZffqZ2jIEYX5X3Xj8mEinfhmwuEJDl6KDyBblq/Ef2sIRbExPEjTU1NOTk5dOP6Dfyof4WaCD9F8svQPw9fvnjW8c7XhIQd/TGRMk2U/v35U4f/II0eipAzE0sVe5aljnOuuUAfCksMmaD3xgOxYSIuMtyYwGeZlj+upA9EAc9k+1WRnYNlgt47hBhWTEBkL4UuUwfLPoAnEKJM2sx4MqFegg71NzQdcqfXaRQTbDabNtR/RHsxLeUmY3IL1wQ2aMv7e6OjHAly2jSsRPYDE8ePHW5sbIwtE/FCPJkYJEaYCCPSh1WWRbMs63uO/+gYYSKMuPuAmWhoaGCxWPSxfiPuXlCIJxObDqF3bdaOraFz1Ju13tG2F71K0VQaIjvPnjk+fJiAPezs/s5eTxY0wARClHj4XSdtZjyZGCSAiWNf/iOGTHBe+HvPwYEB03BDJkLXmTnCRJy9oBBPJqjU+J+Kvn5Feb1pFBNMJjOyf0AYvBcDwqYO9JePXhFnJnZfQu0NmQhdORg9DTNRX19/CzHRB+LJxCAxwkQYg/GBPAuh41Bbx1akH9qKpDfA+YoE+uuTdf2f8F8rMTATdXV12dnZEd0Dw2C8iEQKeu8UejBqH44GnhkKXRx2OzaQQe+6HnqyFXMmZnW8FTFyJEK/MYi8GdR+Rh+LQq8z48/ETSPmTMQXtzYTXx79PL5MlGvDhwj8Ww28eMIq6nqmgcjIipiIAF9jybPTJ9bdsNieQV9puzHf4IknE4N8Kz4cmIgh4skEju+Wt9+OjnIkyGm9vBWnmGAw0A+0bg6D9yJWiA0Tr739+hPzfo31VcdCs9wb8e4HOifgC/0tSN0VQwwrJqhNuO+sAhCShF5nxoaJuOAWZeIpM7/XmbFi4oj3pT9Hjg4BYs6EdtUuKOUXPupCP+oNhS780GPmj41YMXEzGPxbcWCitrY2VkzcBLq/eOJvReTvX8mz0xvnwj+ujcAn4Cl+7/Sk2gYHLXTZfTso8WRikAAmjn5xKCY1cenS9/SBIccIE8iL4SDxZKKfuxw1B/a6yP4RJsLA99N7BwII7oyiu/rDhLaYeT0mYrJPDAeJJxODxAgTYeD76b39Q0zeip85fWxkdULA99N7B46bfiuOmXjwwQdHmED303uHECNMhEE94sL5M0Mv5786DUx8ceQzYCIri/7+uf+Ijki8JAZMxEXOdZ2kmBipCfqzhlJGmLiG6GcNpYwwcQ3RzxpKGWHiGqKfNZQywsQ1RD9rKOVfkIlx3bj//vsp/d8W0yJAHxs37lMGg94VO4SZ6HoR/cm+59ANoDgRyvpr+Bbqf1ZxQ/z94tVXt63eeOzybxf8Gm6cOXPmyZMn8UPubX+Ha/oY62DMlStXsD7FfhwrAKPvS6wcz3w6tDQN66H9/NC+FKyzX0rAyhwGR7A3bN74bawJnxZi/bhEULdNivXHH3/8P3XHsP5fZa3jSCZuD+yb88F2zATYMH78eDxh5ytXDjJzQJlqfm926S7ceT1Mnz4d2ilTpuBLFosFrcPhiJwDly+//DJ1GWbinYMXPvjsG6q3P0h+L/TQzmtMHDj4OS3ovUJWNeq1HavHzrgzWzcWbpRIJFwuFz/Ex37sG6sR68Tqc8eOoRj9t3R/4oHwpySlvZk863+xvvmXE49mPo71sfUfn91+L9Z/ow07f6rr0s8S/w/rEw4UgGD9geakb1+9HeujR4/GCiBr50fjSCYO+v+DqglIiAceeABPyC28eP/Eh0DJ+PzqT10HqBt7BVF5gwnBYJBGzLXV6d8QnZ2dlO5yucaRubx2zfMg0atT5ORIPVb4f7Zusuux1jX8AAAAAElFTkSuQmCC>

[image17]: <data:image/png;base64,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>

[image18]: <data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAIMAAABJCAIAAACRjALjAAAKxUlEQVR4Xu2dC1AU9x3Ht3aaJhbKoKNRA6gFOcAnPqoBHSQOrU1HEBBRAVGDmolFxaSKTas2JiHISYmQ0WjiNAYQWx1fEIPia5rMIE/lmUqJQeV1Ciqvu9vH/fvb/R/rsgt3R+COW3Lf+c1/fvv77+N+/8/+H8u4KzF16tTZs2crFApw5v4ozZgxY+oQycvLy9PTMyYmZtSoURM5EQTBO3P6EGGdgnxoml64cOHixYtf9iUS5yA3N7eFJsvHxwdKcQtZSkDCw8Nj3bp1uPV5BiNHjmRbfBpBzGJ52NnZOTs7YwwHDx6EcvzImVt8H4uaorq6GsoJI2dt9esKDAwUViGE2KqXZm5Z3Hbjxg1hlf6ol2Zt8X+Gd+MVHx+PHVG8d0E+uE2BRI827o/ELWQp9UoCS9AHepG4FaxB/v7+4naVj3x9fRcsWBAdHS1uaRmKECcn0aJFizyGSHD1yZMni6Oc8G8TkoCpDqfk4uICJcxe7u7ubt0iRjjzvkjEmInEBHFwvMOL4lD/lZWVxfvCRi8suZWbmy2M+Pn+tk8SmZmZUEJ6MCeDA8lnvU4kXmuOyaokEv8Dmw5BKWyTjCOgIMZNJrZnEI4T8w4GwfaOk8WlpaUlJ3cQsRkHc0tgT2KMC+x2KNiBIF5OWUqksA57IHssQcBR2D9+/Dh2HBwcPLjmhrK2thZKe3t7XKVSqWBic+MmM29v7/nz569duxaSSU1NxVkR3FwdGhoaFRWFW4Ht+yOcoQAf5gwcBGfiGDaCSdjZjcVxp9FccKwb1BKjnfRn6HZedBiPz2DHCZ8BgnzEbSzBGqcNGzZAmZaW5saRcHR0xHeJn2LcCyPYmYzXqz5+fZLghfMfEhn4AbgK+gRPQu4inj5RgQW8u0529kj18JGqHlaxQOLZ00eQBSxRNOp2mZqQBBHw7yJwiE3inK3T7lbeBhLQ32EUwllgEl91oLZv9jK0piIrIvZyXevVHRSpfjWj6FyjGpaZDNkB+5CkFjGagLgo8CGiu3NY2jQWNhn3CSChaq6HkSoyMlJIQmjrL9XN33RIGBl99FvlnlMJpZTfljBGV5Ct0mrV7SUnlkubxsKmJ4FkqIqyIqMkZGQ2EtZiz0lU5ewV5nm9Rbg1xIKxKPtpLZTlueF4aEICEhEREUIS3/+DaL761668mMbLOxHV6bopvChj7YYP4hqpLkR1JZfTlKY9YHtkIwNTRd0nypzUA+dhOkFUx+EKEg7XkuqjO6OLvtwlbSyz2nDoE2vWrOmrT5DY0XRJM+cNmh6md2ncwtYLCWLl0rjkvXyXUOarUMtN4Q5WIlNIyMh6ISEXAYnmpodAYvXq1cOKBHbkYn2RkK/EJJ49UcHY2iHJ3HQju9qgHMgZnnK/Qd3OPjb3ZWjYk5CLIQGJVatWSXeQnQ2HeYInIX0Ol5GZhYTPZtcAbsn/44R/mTgqESahUCiEJLgl3w8JlU+lqVq5mYVEgAntaEAJ/zriGbtMHJWoVxLytQGRqBcH9PqyQRwxoLlrXxeHurW/SBwRiicRHh4+kCysRAMiMbQCEk1ND4DEypUr+SzEf6OxymdSXtAVpsQoiLeCZ+4IlTGJ8juFUhLylY2EtchGwlpkFhIBA1s74bWEOCoRTyIsLIzPAjtyNBsJazGzkLCMWBKN94HEihUr5JsFLxsJI5r+pyXiUP9lSi+3kbAWyZ6Eu7u7jcQQiycRGhoq3yx4mYWE0THRsEwZVRFHorGhzkbCkNi/LEZNF0dNlo2EzGQZElNiFOJQ/2XKvWVGEhHn7otDgyqeREhIiPmysJgGlQTT2lSafj4nDdydhxLEtSZo52fp6Nmt/McoLvnI+Wz2PAZUZiNhSDWnwa63sP+2M6tGXGmi4pL3ciUmUdWjTiAg0VD/g43E0MtGwriMzk5GlXnjojgkEU8iODjYHFlYWGYhcbi6aiAwTFlpIEuRKM3ZJg71X6ZkZBYSlhEmoVQqzUrCYjIjCXOvYjGJpKSk5cuXmy8Li2kwSTA339j13u6WfHbNs/9okrjaFFFlCKmVyadhwYTPY0A2En0K2i4rOU2ZU3X9xGlYwoKx7170U1X4jQ3ELoi5BayRVayNxNALSNQ/vGcjMfSyDIk3jK15TFH/1k6ktlP6oovVGhKQCAoKMh8Ji6kHiVf+ckJHf5v+3u816s7P72ml+VuPoeFNQpqw1Roa3iSqGDUq/xzVpgfERbXkvQ0lpWnXaNXgNFFdJKlmyj5FFcfAKc5gv3ihQ/Ua7k1bktQ0X/s7qlBKm8xMhoY3CWnCVmuom8SBAweGLQlGK07bCg1xJB4++F7UJ6R7ysV6kNh5/QFD6V/YZ7g392HY0ZcwOmnVFEUyDAUjFZSbT9yitOy7/9nNWhjBtKS6OS9eegEz2TAnIa22WjOdhP6DEYJNrZqd/Biyg6bVOAj3mfRAC5u4TzypvsKQKqgo+GLVbUQV/DMI0Rqf9KLU2PhiWk2RaoTqoU9AJrAPup3GnoX7Kgb0CZrSJ2YB40mI5gnpnnIx2feJXknAcCo9RF8liViJyZnE7YJeSeQ+Q22XVsPKmwieG3u57uz+7TSp2Xbl/sUmzR/iomBQYpfm6o7kchohOv7kLYbsRFWbpZewsPUgwZQfK9RRpVkxKh1JEATquE7ThWfq1bS2HZElMHUjTpAJ03QBHK2m686paFR5LCirsClvN37IoHU0lNuUF2ATggEZBdKrDtwMkBAatDvTPRl0Rzppqgsy4hYmneycYbAPWcxk3ycSExMNkJCR9SABD8/4HuENLyrg9qG5hwxw2A5Ba1RXdrCP3PoPVHVyi101zd1l0muYw3Q6HZB4cL8W+kRgYOCgkzjXbOk/u/Ugoa7NZtdF3XWwHIKSph8ExK3GEe4Tn2xbM7pCRHcu3Bql0WhImk7bEuYXG45QEU3fkl7DHCYkIeoTTV9vrc3Z1nYl9uJHK/LVDKo/U5IZzRQr4SY7p9IVfvYm0mlRa3Yjo9XRdRc+fBt/fS7pDrU1r55b13Z8nF5YnP5n6UXNanIdnQyQkKk9JyEv8SSG4TwhLwGJu/8t65UEzG0wyJDc0MpuwgMppSGxo9EvkxL2nWXqT+lnNS034Rn8aqMFTE9CdvaktfnxowYgMWXKlGH1t1jZ2TAk4dStSZMm8f5PVp4CieucnO4GBYlDgyc9idbTnoClZ5URvdWEAsv0h/D/WYVR/a+TuZqdfqaBnO73Chzo7e3d3NyMTzLhk/zwXd9hH34MRVHYV/ytETugd96vx07jst+hT5diH1VGoJIA7Id+vRg7PkFhkUX6n+ecHeJydz32GzdGJmVvxv68efN+HteA/V9sT3XiSIxKKPEpzsEk4Dc4OzvjHS7lUTXBK8Dx2F0wf1MuDvYlLy8vKBUKBd4MCQmBcs+ePcJ9RJt6Evk1bcW1HcIKo1pSgKZdek6iuuaeqNF71Zsf2l37Kt1x6tjlcY5w4MaNG8PDw/FJ3g+d0/HuO9gn0p80NLBt9OvNlf7V+qu8tvSbJXNvYv/sryY/XDYP+47K71pyJmD/N9v0yatatb/0r8C+S/U6MOy7fvxa19VR2Le3t8cOKPBSlRNHouaDn/F9Am4IV1dXvMPK9Z2TJk8D54/3mBf2VfMH9ioi3sgOKSkpvZP4aerIkSO8v2/fPifuXs7M+AJMOjoJdxb6g6X/A2Y0ln+Osu4cAAAAAElFTkSuQmCC>

[image19]: <data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAIMAAABJCAIAAACRjALjAAAM40lEQVR4Xu2deXBTxx3HX9vpMS1pJ/6DSamhTnBCyNHEpAwD0xbbkiXfh2xssGVJliXLkiyfui/LOmxZku/b2MYYAz0wxg2Gpg10OtM/mLRh0rTUmZBOppNAShrsJA1NAhj1t7uSkGWDbSDto7zffGf5vX37Vr/dz/521/knFEVR38cW7tyn9sJdWGRf/30js0/s+vXrLS0tULnum88LnjsT2XQ50+v1xPEU+Be+WYV1c65EVq3AZmZm0D/PU3WJfrCoqCh4gjJyvpcyoVD4AibRl73gp6Gf8Mfb2Nq1ayOrlrMlOg9hiImJIU5ki/vHIud4NRbZ12rsDkgsYZERMfY/siVIxMXFxYbZGooKfwy3tWvAoiJrb2Fr1qyNrPp/sbS0tD179oDT0dERqgyf0r5e36GDY+E1iT2Xt8jf2Rm0bdu2IRKdnZ3k9ZUrV6DcvHlzTU0N6Q6SBkis/zKCAbNOypBDSEAJr6l1sbHrKPSMH0mzNdiPCrioOeozNva73/lGeIfh3d6PxuVyt2/fHnp85JFHYjGJDRs2kIl9emN0bNSCRf/osz+5aDSHSLBYrCVy4sG0xx9//ObU3rVF9r4Co1i6YrZBwDYUI+nBEQYlCFMx2ygMkyjJBBImGQVJBuKLOOYSENcs5ljEyZbSFKs41SZJq5em28oyGmQZ9vJshzzHLs9xynnOijxXRa6rIq9JtculAj/fhRxQfqMyD97aK3IbKnId8my7IsemyG6QZ9vKM6Ara1m6RZJsEqeaSzkmMddYwoFIjBCGKAnHnGQQcIyB+HE9CpVtEiQhBeJcUk888UTkXK7SOBwON8ygJscq51kUufWKPJsyt0GRb1cWOFS7Hao9rsrd7upCdxWUSM1Vz2CjWGYRAqDf2v7mp5fmZqmpP1+a+2e1kMs2UMDgX1dmz760HZyPPvkIjTAIAw0eDxU5MBhzSVKQRLJFzEUkJKn10lSbLMMmzWyQZTUocuyKXKeChxjA7Kt2NcLUV+Y3Vu5yVRW4KjCJKsIDSPCgsUPJA3IIgzyzXpYBGKzSVKskxSTiGsVcPcZggKWAV49emGjEjlHIQquKBInWCtsAMIRo3SwCEFJwPin/B9Nh03s7m5iYgBL2H+Lk5eWp1Wqfz7djxw5CosCuKnRUFrqqdjtrChvrCt3VfHctv6mW71bzmzUCbx3frSlsriny1gVIJFpELL2ApeezdHyWtpilxzJgQb0Bia0jmYGXG6wygGG6mR8cE2IQygmcEKVpVkl6MCEyISHsMsgJngNjaMQYnARDZT7KjMp8JKgEDKpcaGZX8hpACl6DPAtIWORAIs0iTTVLUk2lyUZxEggWvr4EMYA4dWgUJEIcNgkVwUBZYloGxt3nBGwvETkhbK4TeDUiD0y6XuTRCXwakU8PKvFpRa16QYtW6FMXe7X8myRMQtigmo7sBTUHFXp0TyChSuIcRfIcHfYcHSLygiZHvMdA+0CeqRHf1L7WqdHWqf1tvxxrf3F/x/GxzuPjXdPj3ScO9pw41HvyUN+Jw30nD6OSiPhQTh/uOXG4d/oQqOf4wW74CvTiePvUgY6psY5j+9uPjbZO7ms5OuI7OuKZGPZODHmODJGA3T8PBAny4LI5PEIIeHLEM4lDXUrOw32mvT7ToBfLh3ws816vechrGWpBGm5rGGmz7Wt37Ot0jHa59oO63WM9zQd6PAf6POP9XtChAd/4gO/QYPvPRkZfnhg7Nbn/1NGxU8eQTk+OnZoCZ/S3x0Zfnhw9fRQaCNs0RR51kIRRmKgtBv1AmUmcRC1/gXSgYqCFswQlCt7NcJaQvRiWFWSGWcSFfQPvTpATsI2QQyIdtia7jOdQ8JzKXKcqHzaiRjgPUAZAWdBYBdmATggonZW7HJATSpwQFTwbHBLybGt5tqUs3QySphklKXoJ11DC0YuSdLCAhCytAMJjQ8ya4gQSJEputEGFUiQQJDowSm6TFqHxskC4K7YOHZxJeiHHIOIYS1JNJZCRGSZJprUMYstvUOU7VBA/bDjFzXVCt1bcrJF4dRKfXuw1SjuN8i6botsm77Ype23KHvDrQfJua3mXpazLIuk0iTsNglYdJEeARIJBkKjhCzwa9F8JbmskPjxaiA+TgJPQiMYGDDioDJwT4STQIWEvzwqQUO5CJCoRDLQvIQyEBOxLGAPsSxVoU7KV59QjDFkWWaZZmmFEGFINpal6cYpexCUMtIIkTXGiGjDwoUxQwzzi8BCeBSSQzMtsUOEK22nRmZeKdlq0zWY1yHhw1EH8TdV8Ty3fpxH6dJI2o6TNLOusr0DTbVP0WCt6G1S99qo+R8WAo3LAETmPYSZuM4haNaGc4Ceoi8iL5m4DlNSTW/yf/uGAMfWC33/goh8c8haliw6JwMBDRSKHNhvz4KKLkzjFDNGXEhJZQRI5DkQiF9+a8p3ofMZXJkgFdDDkOZQIgw1SoTwbpYI8xyrDGMpgGWYYEAauXpysE3O0oiSNIEkrTFQXsdR8Vh2KHzAkaMBBOc3WoyDZOH3RIReAgSJkm/HSCd73lhQ7jERKcFWRAy8b8tWlyG9UFXmqi+AMaNNJWvRlXUZZpwUYVPXaVAOOmn5H9UBjbb+rerCpdtAp7TDjyXuNei7O7/8cvKxCitqyIbPBCX5puxHOjACJeF1xQl1RQl0hme5bWYKmEIaK8zcII7DuMAkMA2UGrCOzmGtGJ3ZafWAAGS4gUc5zyDEJJVyf8hAJXKIbrRIf0fiUtiuyUCrIs8zlmSQbTGXpRmmqvjRZX8rVibhaITBgawUJagGQgMjja1GZWFcYD48AA+2uRYiEgY9yN3ihCsBAoS5zow27fZTihYVvH7aynIayLLjRQRK7Kwt9dUKvRtKql3WbynvqFb22in5IAmfNoLN2sLFuqKluyK0e8qmHPdrh5uYjg5GziW2Pp1bSYSxpC+5O8Tp+fG1hfO0eop1BB2s3EuaEVxwMFY02kdyyEAm8UyEY6DpLNqhkBAPdYlPqJak2aUa9LNMmz4I/DpBgJKpcZyX6o8GJ/pLIQ9mgwAeDHB0M9eWwI6FPzLJMkyzdgDclXWmKoSRZK+RoSyAb0HZUy8cYIHJQ0c46HL+6kFRChCyyXAK7aOhGu/zWBH+mhJEQcXBOBJNbnu1S5MHZ5qkt8taKWwySdkN5l1XVU1/Zh/NgsEmzt0kz5AZp97p1w83aYY9mpFmDHCi96kF37aCreq9L1WeHw0OGTgujuC2YE/Pz85GwVmYff/TBh3PvM7p7BUjcuHEjco5XZgyJJfXOpb+//c5bK5H3SD/5hCHxhQim+EJwrk+Pq7k/fY1KSKEoCh4dr1+Q/foclVk4XU+9ixuQTxgSX4heeePs4uV/K5FPFpBYfHZFSAGXZayKXjs8MiTuoQIkyAJfPPUROnfDz2/5BaWkAEYEic/+9GNGd6Y7IRGhEAno7sa1DxjdmZYgcQcWTsLvn/OfMYAz+xvZ4t+7vbTxjy2uvJWolIQb6Oc+XPzqftS9J4E0P+fHJfj+G3P++cvB35tFNXjuoARmoThuVsK35EPUAM/ydfQVqpm/7A9N/fXZmw0W9un3B9sHGqBfDzUI/SLdtGoSn332aci/evUqcSJJMFq9Vk1iSWPuTvdKDAm6iCFBFzEk6CKGBF3EkKCLGBJ0EUOCLmJI0EUMCbqIIUEXMSToIoYEXcSQoIsYEnQRQ4IuYkjQRQwJuoghQRcxJOgihgRdxJCgixgSdBFDgi5iSNBFDAm6iCFBFzEk6CKGBF3EkKCLGBJ0EUOCLmJI0EUMCbqIIUEXMSToIoYEXcSQoIsYEnQRQ4IuYkjQRQwJuihAYsuWLZFzvDJjSNwrAQb0/5+IDlpMTEzIf2Btc5hFvouOfjMrK7Lq3lmAxOyRzbDMF75axhT/8Ge+HvjkRyu2t67Mnzo+PnHx6rM7vwcfxsXFXbp0iXSyrudMge4N4kMw165dI/4my3vEAVM7LxDnvQyOfyCZ+P5zRf6zScTP/VU8cXZk7eL/MRDe+uO8DW+WEP89Kd97XEb8rVu3fqXmIvG/Wt0VjUlENZ3d8eo0IQExrF+/njQ4+fK18zl54DxpeGVb2Uuk8lb21FNPQblp0ybyyOPxoLRareFtIh4DJM6c//jVv30S/mJZY73if+bkTRIz59+OmPQlrbxxzekT4w8/vTa75mH4UCqVFhQUkE6cuS98YlITnxqfu3gRzdG3ZecSZgK/kpj8e9YPf0f8yW89+m7GVuI/7Hvj8vQ64j9WFRj8+7Offz3hL8TfMCMCEX9jR+K/T0UR/6GHHiIOWObJv0ZjEuddXwrlBCyIjRs3kgb5JVdiHn0GnLS3579mmwl9uKRR+mUatLe3L03iwbT+/v6Qb7PZovFaPnRwP2jx7hTeONy/V/Yf9apKIT6FHdcAAAAASUVORK5CYII=>

[image20]: <data:image/png;base64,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>

[image21]: <data:image/png;base64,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>

[image22]: <data:image/png;base64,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>

[image23]: <data:image/png;base64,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>

[image24]: <data:image/png;base64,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>

[image25]: <data:image/png;base64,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>

[image26]: <data:image/png;base64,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>

[image27]: <data:image/png;base64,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>

[image28]: <data:image/png;base64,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>

[image29]: <data:image/png;base64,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>

[image30]: <data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAIMAAAA5CAYAAAAVzJh1AAAEQ0lEQVR4Xu2c20tUURSH+2N6C3qMXoIgAoPoKQKDjKIbRtGFAhEfLHoIi+jJoHoKkXoZ6iG7YGZZkUgEpakVeelO2VUrUlaz97gO2zWzYaY5Z60Fsz74OnvOjP0Oa37qmYuzaHxyHEzTuejrl4+gwaUtDZnLlVOpdBZSqikDB1w5lUJnIaWqMmzaWQeTyYh+Jqu0wJzF7X2F7eY6v+2ZX3vddQPHk/0c0FlIqaoMWcOVUyl0FlJaGRRAZyGllUEBdBZSqirDrcvbYTL/+3rl/npYsrXw+zxNMMfReHAdwPSQX7vzhJXb0s8rFzoLKVWVYfDJQCaGQ9cInYWUqsrguH5q3fxqIvWz+TBHA7Ozs35LZyGlujJkCVdOuQwPD/stnYWUVgZB2tra/JbOQsqaLYNbDw09LToODhErQ0QOwhyazyliZYjIQZhD8zlFrAwROQhzaD6niJUhIgdhDs3nFLEyROSAK6dcrAwROQhzcP1ifBTWNO3wL1/neq8mx7Pq0BZY37oXRl49KzrWakWsDBE5CHNoPqeIPQMZ0dHY/Q4mYcqvFzd3wo32OoC3ndDjtimAObiWErEyROQgzKH5nCJWhojZ8Cbv1+RSmDMz86PoGLhErAwROQhzcN1xMwdrm3fB6sNbi44pKxErQ0TH1OMLcGksvxi75i/33e6Hvtw1fxZxKddf2Oe+0f31L2DEfY3fWx6Yg2spEStDRA7CHJrPKWJlEBah+zlFrAwR6V8Zpe3R3Hmfg9gJZLG6ytA1WJjSr8GiOzMNXQ6C66azbfD50zsYfTUMG48dgA1H9yXPRH6Z+gDL99QXHWu1IlaGiPSOy0KXg9D80DNXOor23Xv8YMHT1dWIWBkichDm0HxOEStDxJBv4/0LLqdFmEPzOUWsDBE5CHNoPqeIlSEiB2EOrt3L1N39vbD7dCs8HxuBkxfP+nODu/lzhPA8wa3ddfS4/0fEyhARca9Wnmsu/Hl8tcxdb4G/K9Ykl8Mcmu98+35iwWVXAHqbUlZaEsTKEJGDMIfmc4pYGSI66EPB0l6Gl38Avs/lfX2zrK9DMAfXUiL2TqeICL0jq3XZkW3J/x3maILOQkp1ZcgSrpxKobOQUk0ZuNQIPUYp1ZSB/njPQpfjcB8i1tN+3D9iwfdXurV7FCMBnYWUqsrgCLdp63I0QmchpZoycMCVUyl0FlLWZBnwsybx8yB7nO3b8//2zW/Bf7YU4q7PEjoLKRWWYQLuTwP8vtMS7EuHhTl6oLOQUmEZsoMrp1LoLKS0MiiAzkLKmixD8gijq/Tb6wCm4USJ/VmIx6VBdWWgw6rWUk9H09tIiselQVVloIMq5bM5gIddDfDyUYP/znZrehsqLYM26CykVFWGrMEcWhZJ8bg0WDNleD76JMmhd4ikDjoLKdWUgUuN0GOU0sqgAHqMUtZcGcy4VgYz0crAKD15ROntpPwHAbCiX+mnYnEAAAAASUVORK5CYII=>

[image31]: <data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAIMAAAA4CAYAAADekEvQAAADPklEQVR4Xu3bsWsTYRzG8f4xHSWDQ8GpLgUnN10EK0WculQHLbUo1Yq2YDanqqBDSxBBinW0Q1WEgi7aoqRDlQoqWFwcUn3tXZo3b7+5Jm/SRu/ufX7wIZe73ntv39+TpEloz+aPr6YZ1vEn68ZszJrRmaKZGTvGw/+0Kocumt/xbZ/58+273b/X3EMv9pZ6uIOyWFmeezeLvaVgwjCyXN/uHZutP6st36rvH6xuRz87MhgdX7fH8lDsLQUTBlUXwnB4/Fp823v2zPYj6f/+zbB1tM9Ujpw0ldEXZmvuut2/19xDL/aW2g5DFipp7oXx00Fyi70lhaGJcofnpYlb7C21FQZeKE3cytrcu8kt9pa8w8CLdKz4IB7v89sL2/cXq9trCwdyjVpx7lHxZ0PhFntL3mGIihdKkxN3Ltt5Js1ddcBhyEplee7dLPaWggkDn0lC4RZ7Sy3DsPr+za4B015fNtbt3N3iIoXCLfaWWoYhy9ziIoXCLa4PKQw55xbXh4IJg0phUDnF9aFch0HaozCIpTCIpTCIpTBkHN9KJuE5e1EYMoxNb4Xnk8KQYbUm/1ybNa9/4YO1Z4/it5MKQyD4yG+G5yZRGMRSGMRqGYbyp4+SE+wteYUhes3hwD5W9nGuHDz2lrzCIPnA3pLCEBD2lrzDUH2LMmS3b09Xn/5v7twOTA6ZwsQNe3xl5bk59XA+vj8cvVS8K5ny4lR8rDSz+6Wj9vYn3r67EG+/TPhlZH/YW/IOg2Qfe0sKQ0DYW1IYAsLeksIQEPaWPMPwSp8X5AB7S55hkDxgb0lhCAh7S15hKFw9Z/q3XyYGJotm+H6xui/6LODx+Z3tqYYLS/qwt+QVBskH9pa8wlCYvtcwsGQPe0teYZB8YG9JYQgIe0teYShcGXK+YJq3fziWPjReUNKLvSWvMEg+sLfkFYbGTx+rX033T3C/pBl7S15hkHxgb0lhCAh7S95hcP8hw5c7ER7zNbf0dF9jcEFCxt6SVxi4wO1IOv/S6mbDvmaSxmgHFyVU7C11NQy1RzX3tysaIxqL+31xUULF3pJXGCJc4Fbcp/dOzq9xx+gkEFyQkLG31DIMEg6FQSyFQay/X4pmZpm3N2oAAAAASUVORK5CYII=>

[image32]: <data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAIMAAAA5CAYAAAAVzJh1AAADkUlEQVR4Xu2bX0sUURjG/TB77QfoE3i1N12nIHVRXS0RCYsEgYSgd4oQSwRFkYZh2R8wsEKiZAPZEFmtQGVVVioNvAve5pyZM25vs+nsPufMnvb9wY+ZPePizMMzO7M7Mz0HP+pky97hfhEszxhpDx9AajbAMJawcWI6ecZInZRBxMkzRmq1DAIenjFSKYNn8IyROi7DUjy3ONXXMN7IFpWKZtkWFcpEhYELlJ/bItp58MdfotH/tzwarVuwHjtqNFzn43XKFp4xUsdlENqFZ4zUWRlywd6t2FZ7muU9vBUWI9UnUW4g/GQIp50FzxipszIIGHjGSJ2UoRDsYWovC4+7S5SbCo/D6lzAHIvDvfD4nCITgvMF9cmg2KZwnfS02DmfZDxjpE7KIODgGSOVMngGzxip1TKIfmm1DOvVCq1+KotAecZIrZaB/64uns4kzDKeMVInZRj7ehRt5BHN7ocbpq5gGmYTAulmFbmLk5SPvoUZ1DKeMVInZRDTmYRZxjNGKmXwTJ4xUqtlEPDwjJE6K0NuoEDTI8Hx75eaP0ul4fB4+GS8837/7xTqh99jDTxjpM7KIKSnMn+Vem+M06Xrl+NC8IyRZluGb2/4iHACPGOk2ZZBSA3PGKmUwTN4xkgzK4O6VNz81jehGTxjpJmVQTgZdQLJv1HwjJG6LcPGTMLr1ehFnSqNywSa+/g21sAzRuq2DELb8IyRShk8g2eMVMrgGTxjpE7KcLOY19PcYF7/BN2Jt6B3Io0njyub63qMZ4zUSRmE1jBFODN5T8og/A3PGKmUwTN4xkilDJ7BM0bqpAyH5VF6F0zzg320PRc+c1lfKNC5hePr9MLp4BkjdVIGoTX4T9EKnjFSJ2VQz1ZOz1zT8+dfBxu2eYf00oSnsfUdwfpZzGWivUd6bDFaZp7RVIyN9NPasyvx6/+R7rq5RUgNzxipkzIMyRUoGDxjpE7KIODgGSO1WgbRL6UMYqzVMvCngcT25RkjdVKGn/poV9Pzhg8v+ulLNM83WGwuzxipkzKIOHnGSK2WQcDDM0YqZfAMnjFSKYNn8IyRShk8g2eM1EkZ+LjYmrazlDJ4pO0spQweaTvLDMvwPJ6fj6YTQ316fP5hiSaqK3RQLSW8r3ttniXGDMsgptV2lpmWYeHpXT299fg2za7VaXevRi8/7wZjNTrYX6b3r+7TRsL7utV/ZYkw0zKI6bSd5W9Ujp3WwCfVTAAAAABJRU5ErkJggg==>

[image33]: <data:image/png;base64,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>

[image34]: <data:image/png;base64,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>

[image35]: <data:image/png;base64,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>

[image36]: <data:image/png;base64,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>

[image37]: <data:image/png;base64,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>

[image38]: <data:image/png;base64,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>

[image39]: <data:image/png;base64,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>

[image40]: <data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAIMAAABdCAYAAACGqdU5AAALQ0lEQVR4Xu2dz2tX2RnGo6YyWmwFobPJD1A6ZbosdJEpWgt2HBMdN24CU+imu0J1UYobcRbTSWfapO2UCCVdBbIpEgRhwF0WRVy4cyviShDzN9zmPee+9577vM97rzeaIeacxYf3Pe99cs5zzn2/9/vNjxknJiYmqsIB4v1j1aGp7w9ivi4yUT179qy6cOECXqBsb2838dWrV9X6+npz7cmTJx1N4btFbvLha6eryW8XQn5k7Xw1uXEh5p//vDr8mw+qyfvz1eR/P/YaYqLa3Nysbt26hRfCzX3x4kV19uzZMJabrDf6+fPnTS3Va+3p06chv3nzZnX16lU6f+HtEprhsw/izf/3+erIf34VGkCfBod/99Ohp4Mp7AkvX740tcLbB98OPCaOTZqvnSCFQr6YQiFfTKGQL6ZQyBdTKORLO/jZ2mfVh59fCfmPfv1hiN/7wXv4BQeW9Nvk9NvojOgWtBnOP/pTdeoXZ0L+0be/b67P/nYOJziQpM3w6NEjc/2A0i1IM/zyf3+sDh0+FBpCxhL1epofVPSnq/qzEfkBm4xRdwAxhUK+mEIhX9rB8vJytbGxEeLi4mKIUn/8+HGoa/7w4cMQ5+bi54d79+4FveSiE+S6cuPGjXDt/v371dbWFhrYd+B+BfUuue5B67K/M2fOdPYmNTkfqQuixXX2Id2CGJe4uroa8vRGolaaQptANiu5NoPU9HCkrrp3Adm37EGbXaPsR3Jt8HRPcl461rOS85G5dHz37l2z1j7DFAr5YgqFfDGFQr6YQiFfTKGQL6ZQyBdTCOi3mIWsMIVCvphCIV9MoZAvplDIF1Mo5IspFPLFFAr5YgqFfDGFQr6YQiFfTKGQL6ZQyBdTKOSLKYQ/4JQ/5tQ/hi1kgykU8sUUCvliCoV8MYVCvphCIV9MoZAvplDIF1Mo5IspDPL+R3+oZj/9l+GHP5k32r3E8yF11AqoU1D3riLnj3sbeV9MYZDZK9/EhSRq/qnEb4x2L+n4kPUTL1wLuqZ2MBqC7q0eo9bBFAZpDpWAWkE6k4G6seDafT7wehd7WOj1bXneS+y+/PNwMIVBZq78M3ScxDSXiFoxMlN3qcQ0f9PD7a7demE+mFf9OmwGGatP9D/iYL9z2N68++JgCoN0HkHhMOucHFT7FtK+lWjOmkHe7xmoMz5CrL0wH9ooHX3rx/eM/u1T5L1TPzZ+Bamjdi+he6vPBLUOpjBI2nWYoxa7Nc2xGWRMN1TnODeunY6ZlulCTppBfaJ/5oN59TzvJWxvOkatgykE5NfX3q+w46uMY7V1dzaxRZvhyJEjITbN4HD8+PHqxIkTDThfSqob0srN72jlKdBcq31rrG+weDl69Gjwjj5T8DzG0j6duuh1WV98iB+zr4T07HCNBFMYZObyP1yMdsdIuKYxydmTAbtbNyO5mZus7/ogGoU+GdQn+ic+Uq/oH7VjiOcRm6r5DBOeULzRcF8pqHUwhUHCAV5JDnMnn60jarsdKpo2Z83QXtdXYpvj3KmPNDIf4ZqnJ83Q9d31j3Ojzz7PYxh6UqKe7U0jah1MYZCZy393sVrbpQprhpl6A51XZJ3bue36vg+rUVgzoNcUM3fHa9c/asegT0ppKvbkQT3uq+88HExhEFyob1F5NcqhxFgffp2zZgjdXL+6NWqOc+PafT7wegpvhugT/UvEuZlXz/MYuk9KC+pxX33n4WAKg8wsrLgYrZhZqE1JbPIV2gy4ib4N4dq9PohGoc2gPtE/80G8ep7HEM+jfSIhqMd99Z2HgykMggv1LRoPcaWNSb6/m6H2if6ZD+LV8zyGd6cZLieLJbnRhkOpNSkLb6kZUh/JmGqJTqDN0HhF/8QH8ep5HoM2Q/NWpZ9H6hz1bG86Rq2DKQwyPb+8s8hyNS0kuUTURkNybSXqa51E2gx40xJwblxbx8yHXEOdjlkz6DX0z3ygzz7PY+i8OMjbFurZ3nSMWgdTGEQPnGG17WG2upjTZtCuJk8SO7dd3/dhNQprhtYn+ic+0HOSo3YM+KSchRz1uK8U1DqYwiDT83+rZnaQmOYSUStGmm4NujanzSDXyGbYhtCHjpkP5lVrrBnSp0zqmflAz2mOWp2fgbqxT0q2N+++OJjCIOHAF9qDb/IFu2g8lHiIMba51wweZm5Yu4nMB/GqEW9EfDKoT/RPfBCvnmf8wVEK/kKu2wwyXzfHudnevPviYAqDTM//1cVq0y5VXcxZM3T1Xezcdn3fh9UorBlan+if+UCd7xl/eJTCmkE/68hc0gRhXOc4N+6r7zwcTGGQmZ3J4ytNYjc3Wu1OAmsGfIWnmLmNj3bMtVYnsGZofKJ/5gM9Jzlq8QdHKawZ8EnT99Rhe9Mxah1MYZDpS1/HjpOY5uQmdDr0UjdnzYAd3dfduHYTPS3q6siaAdeOemdu1CWgFn9WkMKaIX3KyE1Nc5yb7c27Lw7t4MGDB3iRIgtIx+kBh3yeLxqvxQ7VA9KcNQPqtbvZ3B0fdezTqkf8Oq8Z0rXTiHMzr54P/K4ghTWDPpHinG1D9DUDOxPUOpjCIHGB+pWW5jsRtfFQ0oZp87fTDO3azZj4UK8dXT3mzRB9on92sMyr53l8M/CzYD7Y3nSMWgdTGGT60lcuViuG5JrGNmfN0Nw0gp3bru/7sBqFNkPjE/0zH9ar57n9riCNMWfN0JlPb7IzN+4rBbUOpjAILtS3qD3MNs+3GThuM8ArXXOcG/eVgloHUxhk6pO/VNM7SExziagVI/FajGnOm0Gu1ZvQWOc4N66tkflgXjWyZlCf6J/56HgG/0abfAhEeDPYG6uYucneNKLWwRQGCQceDNWHrzkzSDaheM3gYeaGtduxp0VdjKwZcO1eH0Tjaem3qzVv3AxSd84EtQ6mMMjUJ0t11y0lOe9A7NI0p80AmrCZOse5Ux9pZD6iV52rq2fNgGunEedmXj3P8RHf/bSvOW0GmHPYBz8T1DqYwiDTzaFLTHO7qG6A4TWDh527u3YbPS3q/GbAtft9WI2r7fkM4DZD8wRO5r5E5g7X+B5R62AKg0xd/DK+0i4Kab5ktXot0WjOmsHoJda5mRvWTsdUS3QCawZcO41mbuLV9YGfhyTWOWsGM2efD7I3HaPWwRQGaV9lljFa1gyo2e3cY7SsGVCz27mNlrz3K6wZcL7euYnG0zqYwiDxVcYZo2XNgJrdzj1Gy5oBNbud22jDzem+p2vOmgHn652baDytgykMMnXxz/UiEru51eo1q/ebQTUpbG6ctx1zrdUJvBlSD6neHqz13OZWmzzqgTdvBrs3z7ODKQwiC0wnG9dcImrTa7oJzVkzoF6i5jg3rq1j5kMPJdXpmDdDd+004tzMq+/5y/rRXccwjrnXDDhnvw9+Jqh1MIVBpj6uO05iml90XpGOnjWD0YebGHMzN86b6KkW561rtBlg7dfeI+ip1oE2g+N50IfqHK2DKQzSXfCLjgmjZQbrHJtB/hN2o68PSnIzN+rUC/Mh14w+RmwGuSm4dhrN3MSr61k1BHoe6Pl1fcCZoNbBFAr5YgqFfDGFUWxtbZmax507d0ytD/mnDrDm8S7+Q+7Ly/ZP1/p43T8+UhYXF01tAFPYM8ZuZkyjjWFubs7U+vD+pyWMjY0NU/MYo92Nfl83Q2HfYwrZcPLkyWp2dtbUM8YUCvliCoV8maiuXbtWra6uhsLKykq1ubmJoj3h3LlzIa6trZlryvr6uqkh169fN7XXYXt729QyJybaDBpPnToVotwwaRaJeNNOnz4dmke/RsaaC6rXm45IfWlpqdHdvn3bfG0fupb4k6ied8OxY8dMLUNMIRukeUoTdDCFQqb8H7tlkjfDcqRUAAAAAElFTkSuQmCC>

[image41]: <data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAIMAAAA/CAYAAADDlXtoAAADPUlEQVR4Xu2ZT2sTQRiH+2FyzsHvIOTei3jQi3jyYNqDh6IevKSYWnoK0oBChFIRxUIxICXgIaLmEGhiidAKbfSQJkYE8SDyurOTebO7WUmyfyY76++BX2Z3Z7IzZB82uzNLBMCIJe8BkB6yt69MjRPIkGLkBV+1y+fnZKfbKhD9bPsKARlSjPcu4BcnkAEwkcvwfdhDDA1kQDguGd48kf8h2c2XzsPUHZXiYWQa3g6QeKP++9+9cj8LHP2Z7ZlBRJ0LdwbD82C/MnFx5406ly3Dxfs3JxrMG8hgfmwZ5AV9NnGBswefXPuXSncmQiRvVZDB/DhkmB6vCCp+MgBzcMkQJZDBPALL8G1wTu3DBufs9NhV75bhPWVu3KKnm8uUuZpztSM6pQvWsXyDKG+VmdVtTz3Qha8Mh1aub96VDRzbXrZeVKj61XtUgjuDefjKEAVuGTpUGzprO1Qs7VH+dYcGjW1XXaVUoI8ne1Q5sXaGdcpb+7XdAg3GTay6PuV363xMtLFL65g4tyyJio2+PI+FOCeR/J7oj79jlcXRtir/VzTJAEwgdhkQ86JFhocbcpZr5a2ck/DWLyrZjR0ej9gW49Q/vhYtW/2uqFf4Rwc+bfREiwyIGYlNBufrJ5LsxC4DMAfIEBDxv36tNV46XhSq/x+j7TBok6H8j8kpU/Gu1yyKKMehTQbFWfWe9xBICNplMJe+axZUzG7KmdQCz3gK3DOtcSD6FbOw1oc9q0r2LK4cm6xTzDujChkAAxkAAxkCEuWDWxiiHAdkCIj84b9EchHCoPrvdZuhx6FNhnz5MdVKOaLGuqMVSBLaZDAf95N6InC8Tfgyqp8VyACY2GXwLoYgyU3sMgBzgAwBifKVLgyqf2MWquqVy3aZWdvherlw1eR900iaDFGMQ4sMwAwgw8xgoSow6ZMh/UAGwECGgET54BaGKMcBGQIifvje7/HFWBSq//3mh9Dj0CPDr6osG+tUXstR2/kkBhKDHhlSARaqApM+GdJP7DJ8Pj6aWBBBkhd1vWKVATEvkAHhQAaEAxkQDmRAOJAB4UAGhAMZEA5kQDiQAeFABoQDGRAOZEA4kAHhQAaEAxkQzl9tHe1cxPW2PAAAAABJRU5ErkJggg==>

[image42]: <data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAIMAAAAlCAYAAABh2FqVAAADyUlEQVR4Xu2boU8kMRTG+QP4D1AokAgS/AbEGRRiDQazyYUgSRCnkASHRR7r1pGQnMIT7Fok9nCn9vI1+Zo3X9vZmR12GeCJX9ppXzsz6Xuvr53O2vr6+uzp6SmA/O7ubkhxfXd3F/KLcnl5mZQ1Bfde5P4/Rz+Ssjr43ouSa7+5uZmUNeX8/DzmDw4OkvpF2N7eTspyrGmBfbmTk5OkAesvLi7Cw04mk2wd8lCG3As9Pj5WlA3yKkNy7UFuEP7c/5r9+/s75JEyf3R0lMjyGQAH7+bmpiKDgQF7e3tJe2CNSMuR3t7eJnU5cI/RaBTzLL+6ugrPqfIl2AfQZ357e0vkweHhYcxXlIEPsohFLsrz83NIh8NhSKfT6ez6+jrkVaMHg0Hl+vT0dDYej0OeL/v6+jp7eXmplJXAfSijsjlDqEPbKzo42hbvouWrpqIM9oFKWm/Z2tpKyvb390NKizo+Pk5kLFACKICWNwXKAKXhYKAvVSK9prKxjdYDKMPGxkbI63vu7Owk8lRmC9uXvAuNDwrcO2V4D+YpkNNfEmWwAWTdwJbmsro2Tr9JlMFSGliWt51XnX4TlIEBY9MomHJdlo5O/6j1DMuGU5IFyyktc1ZDRRlg6dZL6DRh1+u2zraz3gL5eYN7dnaWlDkfg3sGJ+KewYl8qGdw+kVUBlg9vQGsXL0CgaWjLrffr23mbWurd9F6ldFy9VR6XWrr5HHP4ERcGZyIK4MTaaUMmNdx9mBeLAB8vv58tFIG52sTlYGnfWDRpS+SrLfXunFUWhVoH+wnJ59bqTjLxz2DE4nKYC2+5Bns10zEDsBaMXYT0c/Dw0PiQXJARj0DPovP6wNeDHL0Zkh5FrPuPKVTj3sGJxKUARZIq2fMULJKAhk9TYw29pg4rFdjCtRr/zgBrR7CWT2dPIO75K9F9AyY7/njCq4x0KUvjnY1YC08901Dr22fNgaBHO9vn8O2VewzqCxiGftPh1L6H+M708kzkC5/EDn9oaIMtDBYpcYDVgYpLZfyKOPKwlqq7lZypYJ6GydYK6dn0HsTjy+WQ1CG0nTQli6bRermndVT2WewsEwbcB5GHazc7lyiTi0+B/YQkOqqwq48SiegbNCq92FfukdRd9qbHq6LIn8V3iVmUOpcvNNfKp4BgwhrAzmvQOANYLkl6wVNFAJxCbyJysKyaak5iy3FM043luIZnM9JL5SBcUjOCzirY2nKUDfN5Ggrr7Rt31b+O5AoA+dvxAU6l1ua/HSr0T5pMhClL6fO8kiUoQldBsp3K/vLf+1zqacjJpjdAAAAAElFTkSuQmCC>

[image43]: <data:image/png;base64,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>

[image44]: <data:image/png;base64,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>

[image45]: <data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAIMAAABJCAIAAACRjALjAAAFeklEQVR4Xu2cX0hkVRzHb1JP3eceGlsSFiSpiWkNgpJtVpy2kCVMtIeC3SlJIiSoSClMVnvSByFXDBKJNunBDCRpCCSkfbCZ2WoXylRo2yBZqVYWdl+yvP2435nfnHvu9XrHyTw4vw/D5Xf+3HuX872/3/mdc69rxeNxuwLiwn+EFXeVsCyLB9dxHPWYSqWy2SyKXM+o10okEmpRKIuCEntGv56wV0quIBwsBSXyLrDr6urouLi4WOzjsW23M/dRTxQqIUAJjb6+Pjq2t7fTcXp6GpVszM7OFjsKFSHRyRRKPqHWTk5OqkV/dNIMf0ATyqU8nxgcHISBQUfIggy2ErKEPVCeEsL+IUqYwu5K+HOqdDqt1QiVs7sSduQJwK+ZEJ3g3CkQmp959YD+fBambir29PSgBrS0tLA9Njam3iXKHauKkk+oQxPiBDSgttuhsbFRb1MSWSRUnA0joKn6hdyiOvH4RMTR4VzWj+YTQnSCo5MaVfxhZHh4GJXcDc++KgP1sYPWgExIU3USacYW/gf0HUB6rsmgMKU9qryQtpXOdKRIpW6N5IvbtJpNUzpfkCrJmdTJn5uqGfEJUxAlTKGgBE2wFC4ymQyKlIxSgFJnXQ4gCFzchHSLAg4ZdBZdBE3cmW0hHPEJUxAlTMGjBDYtgJrS0AoZqznOlJAUqTkP2eqqW21iOHChlZOuwM7VRvBuRwgS+vcJiU6m4FnZUXTiR15zEQQuik5aPa3RqAZxhlopjmnvwIWIiE+YgihhCiUl8IWZHRSCGIpR6oar1g1FfmukFtUOqmF7d3Ap1iEBo38Mn4g3Ioce8QlTECVMIUAJpE/qB315N62y3cClRhuOGyFv8YSIBCghHAgFJWjaVN8O5YubrLAJvNjRfMJ2HYiQ19eV4/EJ7CZxEgWQzHB02ikQhX8yK+yKRCdTCFCCfML/4AfO2CqIZupCQSuSf6Co9RGARwnkQhSOSAwO/Rg4VoLf64WDs6IsymRzFwT4hHAglJQI/4MU8glM1ztFJ0Aes1MIouxLC3qScamUlMi7m9vQg6IKv1/Tcif/EKvkXezihweBO+SBSgsFJfZ7dPb7+oeAqPPErisDch2/u/D0Hn0Cr1qiKqHiH3GhcqIqgdHHPEFPuvrxK/ehGZim5Z3ev+I/NOAmkVMjqhLCvjI6OipKGIFHCd6L5RUDhRr8rQoFFsy9iE5Uj548A6fTaZxOTch68+5urpoy8fUFP+ITpiBKmIIoYQqihCmIEqYgSpiCKGEKooQpiBKmIEqYgihhCqKEKYgSpiBKmIIoYQqihCmIEqYgShiEKGEKVm018U7zU/T7pa1NbyiH+4roDZVRUOLPT+pPJmJTU1Pe1jBe+3H71GUH9mOR+X7py++WFj4b7yWbTkwkEhsbG7jI3eeWOt/8CbbjOFtbW7Af/aFwl81nX3RGX4Z9dvWF3muvwE5e2j5xbAk246z2OJdOwb7n87Yjq2dqXSWub/7zc/tzqL+Q/RbGr4880PVBI+xYLGZZhWG549X3Tl+4Cvvej3Iv/fY8Ga2tralUKlyJhoYGOtbX16PY5mrf39+v9kElU7jl18s35nN/5HK57u7ukZERMubm5mZmZtSuGs1Z5/4vSkosr13RBj2QcwvzmWtrmfUrTceP04ldXV2dnZ24yNAzx26+9Tps6/zm+vo6GbEnv7q96SIqLzZ3/P50E+zrN288+O5DsO9qmT/56d+w3xjahvHXN8k7387BPrJ8mn61rhId6VsdZ26hvvfsMIyj4yceHn8cdk1NDSvRsbD2xNxl2KtDt8FIJpMrKyvhSli9y3qVF5qitZrDHJ0GBga0Guf98/ihODExwU3+zhrcmTSY/vjDcCX2wL+absfqlL0tkQAAAABJRU5ErkJggg==>

[image46]: <data:image/png;base64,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>

[image47]: <data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAIMAAABJCAIAAACRjALjAAAM20lEQVR4Xu1de3BTZRa/u7N/uQ5/OOI6a0EY2XWp64stsC7QNun7SR+kaR7NO32kaR5NcpPm1SRNk5ZSaIstBUFGtA47zi6Co7PqSgFxdHfEXUVgR3R5lAEFC6jTxZKm357v3jSkCeWRtNDB++M3H+eee3NzvvP7zvlyQ6cQBEE8SiHSSAR/SADR9/pJgc4+jbGxsc7OTnD++r5nRE9/FH3pzWCxWGB8IuWBjkoEab3//vsJ6v5z5syJTvkUiL7jvQuEULQrLMOCBQtoI/qK20R0dm8H0ff6SSE6GQzuEq6jxLPPPrsoAtBiIg8ZxCIpKYk2uru7w87IlG7qW/fqwI5ID7t3eEndUNoEli9fjpXo6emhT4+MjMC4ePFivV5P3w6KBpSY93MsBvR9eqTx6FziIcrDYO7cuUTEen344YcXUUrMnz+fTuwTjyUtemDSol/4ZOpZqz2sREZGxnVqgsFdAZFBCjObRNG0wigGZljFWVZxpg1GSZbtlphtlwJz7NI8hyzXIc93KIpc1UWemiJPbbGnrrRVVeKtL21Rl7WqOd768pYG8JS61aUeVYm7rri5psBVXWBX5trkuTZZtlUK75tpFmdZRBkWEdtaBWMGjjAcmygTv6k4Now7Q2qmkmyblI421ybOJqU5JmmuUZJLinKN4jyTNN8sLSDlhWZpoUVRYFEWmpWF1ppie3WZU1Xh0XC8Ol6bvrKtgWDbJBkWMZ6hmZqnRZRlEWfiQ1oVcaYVMxumbZPGhhLFTCq4LIiPkiHPqShoVhY11xS31Ja01JVD6lvVa3yacl/DGq+a42vgtDaAp9yrLnerQIzVrrqiZlWRozrPqsixSrObIBhRprmKTZFFG5YIPaxYj7soBr3mcu2SXKcsF9vyPHt1nl1W3KQstNUWO6qL7MoSoK12tbOuzFFX7lSBABx3Pdej5bZq/mgW8tv0VW2NlWtNBNsuzjAL2aQQLzqYJxmaNjhDwoSqBE8bV8YNiyMbFgVVE9kOWZ5Tnt+sKHRVF7urS911pZBuLEMDkOPTVvg1FW1ark/DadWsAYU89WUeVbEbIq4pdCrzrPKcJmm2WZwJgRmFbFMVyyRMJ4Uss5BFRUivnqzQQoHKEMUGM9OEIsjGMmAx8h1KPFlnNcRf7FaWulUcl6bCCxmvr2jV8n0agVfLb9UL/Dq+Xy/0m4RtBkm7SdJpEq0ziteaBO1GgmUVsUlBctmDLJPg9W8Q2yRgm4RsszCFpKoEz1lILcCQGJlYiSkXIB0c1ESuQ5rnlEFBFLuUqz21pS0qvPZ9DVgAn7bSr+W2a3l+HRckaYUKVZd71GVQFs21hfaaAps8r0mWZZZkkxK2QZRuEKYbBCwTP83IZxkFOEJSSIlRlWHFUeH+CU1s6qhmiDmhmqCq3yEvaK4tdtXCeuK01lf4tZXtRn6bUdhhlnVa5B1NyvVNynU2eadVvr5J0W1XdNmUG2yK9Vb5BrN0A1m1zkSkW2C58VmNwnSjMM0oZBn4sPpCE6bmTBUHbgjsiGYVGxbNiU0CgpOFWpO7ZjVsD946vDH4NBAip11X2aapbNNx2/Q8P6WEp6Hc01DqUpU4a2CTyLcqcy2KHJMk0yhO10NUgjQDP7WRl6bng5EOh1R9UGJASJLQEoEALNHxzChhewgrke9UFEP1e+qg31b6tIK1Rtl6s2y9tbbbXrPRVr/RWb+pWdMLdNf3tqj7mlW9HlWfs7bXqdholW4wizrMRLpZmN7I2/H3XS9FENbglrd2vrz3dYp7Xhnc/crgnoF9e661qSkWYIQSirASEF8ZtUNAU+LAYvHreO26Cr9+oiYa1sAG7laXNNcV22oLbcq8JmkOKc0yiVgGEVsnSNPxU/W8VD0XjzoeLQYLtyyQIVQWdLFSm1l0SDPHiMnKF2qKilw1sOA4fg1/rUG8zixaZ6p73qnuc2v6W3SbW/WbW+XdtsbNvsYtPv0LPv1mL/hVva7qHruip0nSaSTSTII0PS9fuyLPULTYpCDM+kJHNSxAoT8belmhLq2qzZBPFq6w18zrMAnWGpYqkwmoDO1SQplKKAr/ffUcUYfDwoeTg4uoCfi8hDcJDu5OWq5fw8WjlpJBy/Higihpri2BJmtXFlgUubBDmMTsRgGrsYql5afq+Ks0lanaylU6fpquMtVAiUEKWCTeM3BZhBoUbBV3bregC4KarAQmiyajen1TlIcG+WJbtAsheZdN1Gkm0oy8NFhoWm6qjptKjzouTDhND+RBubAaqe4MH3av7RlTbt0RweEdO29in1hN7ROwV4MMeKvwa6A+wIaWynGry11q6LCF9up8qyLPIsshJRlGcYZByNJDQQhStbxUDXelhrtKV7FKz4XAVlEhhRoUlAXVMyGe7Jh4Zo70JkETNwCYqbumtLUetsCqDpOiu6m+z63tbzW84DNuaTdsbTNtbydfXEtu6yC3tZu3tRs2+7T9voZel2KjQ7bBLOwwEcFgMFojCuPBYPhdV5H86NMMphtTKgECHB9F/ziLPKpcsKNPM5huEOPj49E+BncDjBK3jSOHD00vR0Z+QBFKjHYdpf4+uxMGzs5j1975J4zLl86PHu/bZSDGP9SAHXZGcPjK6de+u3T+85FLk/2Yk292Dd9PPhz+9hxiaiIOxGZ8Kka/cgpcHP4aRiLazeAugVHi7mOMwpRK/LXvDRjfvxTtZzDtuIkSDO4YGCVmCxglZgsYJeLHsX/27x/woi93Hfubl+zZRfZ4aYbPD6Njo6MHwTpyxkC7yJ5+cuAgvmzg4Gs93v0XJ65llJg9YJS40zhy+FCKKD+KiFEiEWyveqqs6iVsnEZofzOMZQNn4HBooAKdDvmH0AF8lr6eMiKV+A9CjBLTgNhv8W6F0XeZAKPEbAGjxGwBo8RsAaPEbAGjRPwIXL0yXUSMEokgMBaISujWi3HKgxglEkHg6o90HseAlCryFj2Mjt2fxOb6xkSMEokgNqFxEzFKJALIYO8K4nkWgU71LycMZxEyHECEde/y7SfRqU16ogn8m1YQ0MTQ6U3o5Ea4pp4gxsdPoDObCN0gGg+g8XG4hlEiUQTHx5YNvPh7goBUqgkCetSGJ4kxhGqJVXtJSGkAsk8QxLltz8B4YJ8GoXcJy0GC0MDhmRcWjk00N0aJRBHbZOImYpRIBLEJvQEh1bHOiLOMErMGjBLxI3Zpx03EKJEI4EPR0J9LiFQiGMSdJzXzKSLjt2RGcmyib0rEKJEIAoFRnMRgAAXxp6DxYGBs5Fsqrdh/W0SMEokgNqFxEzFKJALI4NYPtqJBPTw3PEKoQr8WqP6dR7acQCd69hoI/DxhGMRfigTxD4DDNcnbhwKQ7iyyPw2eQkbfRmNwDaNEooBUPrdjCAWuoPHRC9jxHuRzYxqhJ9LhyS5l2yl4fsbPfwj+XA0GriK0j7DsR+gAXPabFc8zT3bTBiqJVDYjvpQdi+g5kfaNiRglEkFsQuMmYpSYPWCUiB+xSztuIkaJRAAZvLInE0Z4sgtevfJIqXfrReQo+hPBwt/O3hYRo0QiCFB7Mhj9X2K7ds9h2hkHEaNEIohNaNxEjBKJIDahcRMxSiQCKoNDQdp4Tw/Pd2BoCC39rL18+8mUzC1o7EpK5qbk1D71PnjFIDzrwal9KLB5aNLPhSBGiURAZXAMfxOIjQCtBKL+RQhs6hQ+S3sMB/ArIrPPKDFtiE1o3ESMErMHjBKzBYwSswuMErMFjBIzC+rXxX1NqCQnKTtMghqHA8fDv0+OUWLGESnAdUlfRixZsmTyCxncBeD/fyJpAgsWLAjb9x6enDcv2nUzLJ5A9ImZQUiJ4b8sBmUmn7o+Kg9dTtnxORgrV668MHxx5S1gkFf88Qdv7/YVgk3f5MKFC0NDQ2DM9b/7aF437UTU5znaXnEE7dgdpO03HnuCNnJWP9f1jZa2Uz4KCl0/0LaMd9yhu0Tb6LNy9HE6GPM+Fc57q5x28qv/p5K+TtuetT20ATj/fUDYsQSMsYZkggilovHT4V+a+pMoJR7s+JfglI325+TksFgsMDxtG4YvXQ7dYgokJyfD+Pjjj9OHZWVlMDqdzshrjh49eujQofBh6O3f/Hh414fnw94bYPGWz3+1LqTELULWyHnv0lfvDP+36yB+oUwm4/F44RuO+tW0AfKcO3eOtn+xsPe+7C/AeP+B5MscDu3sGdyZ7HiKtkG2h14epe2nF71Kyr+j7Tnez35890Ew5pEr5x+T0E6OdKRCOkLbjXYfbQDUbzXPp0pl/HfcsBK8wa8K3sRxghJfeH+WtEJE+0+cOLFs2bIkfAfvJ4eP0s6pQFiORbsmo6urK8pzrTvdG+jvx8uZhsvlog20+RVg2B/GdS8OA5R4deClpUuX0oeRF0fa04X/A3dp0/IrEWxMAAAAAElFTkSuQmCC>

[image48]: <data:image/png;base64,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>

[image49]: <data:image/png;base64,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>

[image50]: <data:image/png;base64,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>

[image51]: <data:image/png;base64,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>