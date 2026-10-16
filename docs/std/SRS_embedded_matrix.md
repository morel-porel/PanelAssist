| Req ID | Requirement Name | Source | Module | Design Component (SDD) | Test Case ID |
|---|---|---|---|---|---|
| FR-1.1 | Live Defense Session Access | UC-1.1, AD-1.1, WF-1.1 | backend/app/api/routes/sessions.py; frontend/src/components/SessionLoginForm.jsx; frontend/src/components/StudentSwitcher.jsx | 1.1 Live Defense Session Access | TC-1.1 |
| FR-1.2 | Live Audio Capture and ASR Transcription | UC-1.2, AD-1.2, WF-1.2 | backend/app/services/asr_integration_service.py; frontend/src/services/AudioCaptureService.js; backend/app/api/routes/stream.py | 1.2 Live Audio Capture and ASR Transcription | TC-1.2 |
| FR-1.3 | Advisory rubric score suggestions | UC-1.3, AD-1.3, WF-1.3 | backend/app/services/nlp_scoring_engine.py; backend/app/services/scoring_websocket_emitter.py; frontend/src/components/RubricScoringPanel.jsx; frontend/src/components/CriterionRow.jsx | 1.3 Live Defense Session - NLP Scoring & Score Suggestion | TC-1.3 |
| FR-1.4 | Manual score submission | UC-1.4, AD-1.4, WF-1.4 | backend/app/api/routes/scores.py; frontend/src/components/ScoreSubmitBar.jsx; frontend/src/components/ScoreConfirmationModal.jsx | 1.4 Score Submission & Consolidation | TC-1.4 |
| FR-2.1 | Document upload and indexing | UC-2.1, AD-2.1, WF-2.1 | backend/app/api/routes/documents.py; backend/app/services/document_indexing.py; frontend/src/components/DocumentUploadPage.jsx | 2.1 Pre-Defense Document Upload and Indexing | TC-2.1 |
| FR-2.2 | Automated claim retrieval | UC-2.2, AD-2.2, WF-2.2 | backend/app/services/claim_detection.py; backend/app/services/automatic_claim_retrieval.py; backend/app/services/semantic_retrieval.py; frontend/src/components/DocumentVerificationPanel.jsx | 2.2 Automated Claim Detection and Document Retrieval | TC-2.2 |
| FR-2.3 | Manual document query | UC-2.3, AD-2.3, WF-2.3 | backend/app/api/routes/documents.py (/query); frontend/src/components/ManualQueryInput.jsx; frontend/src/components/PassageCard.jsx | 2.3 Manual Panelist Verification Query | TC-2.3 |
| FR-3.1 | Score consolidation | UC-3.1, AD-3.1, WF-3.1 | backend/app/services/score_consolidation.py; backend/app/api/routes/consolidation_ws.py; frontend/src/components/ConsolidationScoreGrid.jsx; frontend/src/components/SubmissionCountBadge.jsx | 3.1 Real-Time Score Aggregation Dashboard | TC-3.1 |
| FR-3.2 | Scoring summary report | UC-3.2, AD-3.2, WF-3.2 | backend/app/api/routes/reports.py; frontend/src/components/ReportPage.jsx | 3.2 Scoring Summary Report Generation | TC-3.2 |
| FR-4.1 | Defense session creation | UC-4.1, AD-4.1, WF-4.1 | backend/app/api/routes/sessions.py; frontend/src/components/SessionAdministrationPage.jsx | 4.1 Defense Session Creation | TC-4.1 |
| FR-4.2 | Rubric configuration | UC-4.2, AD-4.2, WF-4.2 — NOTE: current Activity Diagram/Wireframe are outdated (still show old 4-criterion minimum, no library picker); flagged for T10 | backend/app/api/routes/rubrics.py; backend/app/services/criterion_library.py; backend/app/models/criterion.py; frontend/src/components/RubricEditor.jsx; frontend/src/components/CriteriaPicker.jsx | 4.2 Rubric Configuration | TC-4.2 |
| FR-4.3 | Session start and notification | UC-4.3, AD-4.3, WF-4.3 | backend/app/api/routes/sessions.py; frontend/src/components/SessionReadinessPage.jsx | 4.3 Session Start and Panelist Notification | TC-4.3 |
| NFR-P1 | Retrieval performance | N/A — no dedicated diagram for NFRs | backend/app/services/semantic_retrieval.py | A.1 Performance Design; semantic_retrieval.py | TC-NFR-P1 |
| NFR-P2 | Response performance | N/A | backend/app/api/routes/ | A.1 Performance Design; API route handlers | TC-NFR-P2 |
| NFR-P3 | Score persistence timing | N/A | backend/app/api/routes/scores.py | A.1 Performance Design; score submission routes | TC-NFR-P3 |
| NFR-P4 | Concurrent load | N/A | backend/app/api/; backend/app/services/ | A.1 Performance Design; concurrent request handling | TC-NFR-P4 |
| NFR-P5 | Consolidation synchronization | N/A | backend/app/api/routes/consolidation_ws.py | A.1 Performance Design; consolidation_ws.py | TC-NFR-P5 |
| NFR-S1 | Encryption at rest | N/A | None (descoped) | A.2 Security Design; descoped | TC-NFR-S1 |
| NFR-S2 | Session-scoped authorization | N/A | backend/app/api/deps.py; backend/app/api/routes/documents.py | A.2 Security Design; document_access_gate and authorization dependencies | TC-NFR-S2 |
| NFR-S3 | Deployment and availability | N/A | deployment configuration (not independently verified) | A.2 Security Design; deployment configuration | TC-NFR-S3 |
| NFR-S4 | Close-session lockout | N/A | backend/app/services/panelist_credentials.py; backend/app/api/routes/sessions.py; backend/app/api/deps.py | A.2 Security Design; panelist_credentials.py and sessions.py | TC-NFR-S4 |
| NFR-S5 | Score auditability | N/A | backend/app/services/score_audit_logger.py | A.2 Security Design; score_audit_logger.py | TC-NFR-S5 |
| NFR-R1 | Operational availability | N/A | deployment/monitoring configuration (not independently verified) | A.3 Reliability Design; deployment/monitoring | TC-NFR-R1 |
| NFR-R2 | Microphone recovery | N/A | frontend/src/components/MicrophoneWarningBanner.jsx | A.3 Reliability Design; MicrophoneWarningBanner.jsx | TC-NFR-R2 |
| NFR-R3 | Submission reliability | N/A | backend/app/api/routes/scores.py | A.3 Reliability Design; score submission routes | TC-NFR-R3 |
| NFR-R4 | Session-state recovery | N/A | frontend/src/store/sessionStore.js | A.3 Reliability Design; sessionStore.js | TC-NFR-R4 |
| NFR-R5 | Report timing | N/A | backend/app/api/routes/reports.py; frontend/src/components/ReportPage.jsx | A.3 Reliability Design; reports.py and ReportPage.jsx | TC-NFR-R5 |
