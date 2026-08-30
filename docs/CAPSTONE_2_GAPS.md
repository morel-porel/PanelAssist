# PanelAssist: Capstone 2 Gaps and Completion Plan

## Definition of Done

PanelAssist is not complete when its individual features merely work. It is complete when a panelist can use one coherent, low-friction workflow to identify the speaker, understand both delivery and substance, inspect evidence from uploaded project materials, make an independent score decision, and leave the session with a usable, auditable summary. The system must also be validated with target users and deployed/tested against the agreed requirements.

## Priority 1: Make the Live Workflow Coherent

### 1. Automated speaker identification

**Gap:** The current StudentSwitcher lets a panelist select the active student. This contradicts the central goal of reducing cognitive load and was specifically identified in presentation feedback.

**Required outcome:** Transcript segments, communication suggestions, claim checks, and evidence should be attributed to the speaking student without a panelist continuously managing the student selector.

**Implementation decision to validate early:** Compare practical approaches before committing:

- Speaker diarization plus administrator-led mapping of speaker labels to students.
- Voice enrollment/voiceprint matching for the listed students, with explicit consent and a manual correction control.
- A hybrid approach: system suggests the speaker with a confidence indicator; the moderator/panelist confirms or corrects only when needed.

The hybrid option is the most realistic for a capstone because it preserves human control when overlapping speech, room noise, or a low-confidence classification occurs. Manual correction must remain available and all corrections should be logged for evaluation.

### 2. Speech recognition for Bisaya/Cebuano and code-switching

**Gap:** The current ASR and NLP scoring path is English-focused. A student may explain a technical concept more clearly in Bisaya or in mixed Bisaya-English, and an English-only transcript can unfairly reduce the usefulness of both scoring and evidence retrieval.

**Required outcome:** The system should detect the spoken language or mixed-language segments, retain the original transcript, and produce a translated/normalized text representation for downstream scoring and retrieval when needed.

**Acceptance evidence:** Test a representative set of English, Bisaya, and code-switched defense clips. Report transcription quality, language-detection behavior, and whether a panelist can correct a speaker/language/transcript error. Do not claim fairness or accuracy targets until these data exist.

### 3. Connect document verification to communication substance

**Gap:** Manual semantic search works technically, but it is disconnected from the central defense workflow. It finds passages, yet it does not help the panelist judge whether a student's current statement is grounded in the submitted work.

**Required outcome:** Use transcript-derived candidate claims to automatically retrieve evidence and show a panelist an evidence card containing:

- the detected claim or concise claim summary;
- the active speaker/student and timestamp;
- the best supporting passages across uploaded documents, with filename, section, page, and relevance score;
- a non-decisive status such as `Evidence found`, `Conflicting evidence`, or `Needs panelist review`;
- a manual search/refine action and a way to dismiss an irrelevant claim.

This must remain decision support, not automatic fact grading. The panelist decides whether the evidence is relevant and whether it affects their score.

## Priority 2: Increase the Value of Uploaded Documents

### 4. Multiple context files and real file-type support

**Gap:** The current session model is oriented around one group document. PDF indexing works; DOCX upload is accepted but indexing is stubbed. Presentation feedback asks for more source materials and types.

**Required outcome:** Permit a session-level document set, for example: manuscript/proposal, technical specification, slide deck, source-code documentation, appendices, and revised versions. Retrieval results must identify their source document clearly.

**Minimum scope:** Finish reliable DOCX parsing and indexing first, then support additional text-extractable formats only where stable parsers and useful provenance are available. File validation, size limits, indexing state, failure messages, re-indexing, and session-scoped access must work per file.

**Do not do:** Accept formats the system cannot parse, or merge versions without filenames and page/section provenance. That produces misleading evidence in a high-stakes assessment context.

### 5. Evidence-grounded document insights

**Gap:** The uploaded document is currently used only for retrieval. Professor feedback asks for a session summary, fact-checking help, and more useful document context.

**Required outcome:** Before a defense, generate a concise, editable project brief from the indexed documents: project objective, problem, proposed solution, method/architecture, expected outputs, stated limitations, and key technical claims. Every insight must link to source passages. This gives panelists a fast, evidence-grounded refresher without presenting AI-generated content as fact.

## Priority 3: Make the AI Helpful Without Replacing Faculty Judgment

### 6. Rubric meaning and actionable assistance

**Gap:** The four rubric labels and suggestions are present, but criteria/descriptors are hardcoded and the system does not explain why a suggestion appeared. This weakens consistency and trust.

**Required outcome:** For each configurable rubric criterion, show its faculty-approved meaning, observable indicators, score-level descriptors, and transcript-based rationale/evidence for any suggestion. Suggestions should explicitly state they are recommendations and provide the panelist with accept, change, and reject controls.

### 7. End-of-session summary and insights

**Gap:** PDF/CSV reports were deferred, and there is no session narrative or evidence summary. This was a direct presentation comment and is a key integration point for transcription, evidence, rubric decisions, and consolidation.

**Required outcome:** Generate a per-student session summary after the segment or session ends. It should include the transcript summary, communication observations, detected claims with linked evidence, panelist final criterion scores, submission status, and an audit-friendly record of overrides/corrections. It must not compute or recommend a final grade.

**Exports:** Provide at least CSV plus a printable/downloadable report. Add PDF only after the data structure and printable presentation are reliable.

## Priority 4: Finish Deferred Core Requirements

| Deferred capability | Current gap | Required completion |
| --- | --- | --- |
| Session Administration | Seed data substitutes for actual preparation flow. | Create/edit session, students, panelists, schedule, document set, and status. |
| Rubric Configuration | Criteria are hardcoded despite a rubric model. | Create/select a rubric, define descriptors/scales, attach it to a session, and preload it for panelists. |
| Session Start and Notifications | No readiness gate or notification workflow. | Checklist for indexed documents, assigned panelists, and rubric; controlled start; participant status; in-app notification or a documented alternative. |
| Automated Claim Detection | No transcript-to-retrieval connection. | Candidate-claim extraction, debouncing, automatic query, confidence/review state, logging, and UI controls. |
| Scoring Summary Export | Consolidation stops at the live grid. | Per-student/session summary data plus CSV and printable/PDF output. |
| Student switcher integration | Component exists but its end-to-end integration is partial. | Verify selection changes every per-student buffer correctly, then retain it as the fallback for automated attribution. |

## Priority 5: UI/UX, Security, and Reliability

### UI/UX gaps

- The interface needs a clear live-defense hierarchy: active speaker, transcription state, evidence status, rubric scoring, and submission state should be readable at a glance.
- Show confidence and uncertainty rather than implying that AI output is certain.
- Keep manual fallbacks for microphone failure, speaker correction, language correction, claim dismissal, retrieval refinement, and scoring.
- Conduct a cognitive walkthrough and usability testing with faculty or representative panelists before finalizing the workflow.

### Requirements that need implementation evidence

The SRS names requirements that are not confirmed by the current MVP inventory and must be implemented or explicitly re-scoped:

- AES-256 encryption of stored documents and documented key handling.
- Session-scoped authorization for every document, transcript, retrieval, score, and export endpoint.
- Session-token invalidation and loss of access on session closure. **Confirmed as of Task 7 (readiness gate/session state controls, PR `feature/task-7-readiness-session-controls`):** `POST /api/sessions/{id}/close` transitions status to `Closed` but does not revoke or blacklist previously issued panelist/admin JWTs, which remain valid until natural expiry. Requires a token revocation mechanism (e.g. denylist keyed by session_id/jti, or short-lived tokens re-validated against live session status) before this requirement can be marked complete.
- Measured ASR latency, retrieval latency, score-persistence time, interruption warnings, refresh recovery, and summary generation time.
- A tested concurrency/deployment plan rather than an unmeasured claim of 10 simultaneous audio-streaming panelists.

## Week 1-2: Validation Before Building

Use a combined, aligned evaluation plan rather than a generic survey alone:

| Evaluation purpose | Recommended measure |
| --- | --- |
| Usability and acceptance | SUS as the primary usability instrument, supported by short TAM items for usefulness, ease of use, and intention to use. |
| Effectiveness | Task success rate for joining a session, correcting speaker/language, finding evidence, scoring a student, and reviewing a summary. |
| Efficiency | Time-on-task for retrieving relevant evidence and submitting a complete score set, compared with the current/manual workflow where feasible. |
| Intended problem reduction | NASA-TLX, especially the mental demand and memory-demand items, plus open-ended faculty feedback. |
| AI support quality | Expert review of transcription, speaker attribution, claim-evidence relevance, and rubric-suggestion rationale. |
| Requirements acceptance | UAT scenarios mapped to each completed functional/non-functional requirement. |

For the required 30-user validation, define respondent roles before recruiting. Faculty panelists and instructors should be the primary analysis group; students may test comprehension and workflow clarity, but they cannot substitute for domain evaluators on usefulness or scoring validity. Capture consent, device/browser conditions, language used, task outcome, elapsed time, errors, questionnaire results, and qualitative comments.

## Documentation to Update After Validation

1. Revise project objectives and success metrics to match the final Capstone 2 scope.
2. Update the SRS to remove obsolete technology references and reflect the actual React/FastAPI/AssemblyAI/FAISS architecture.
3. Update the SDD with speaker attribution, multilingual processing, claim-evidence workflow, document-set model, summary/report pipeline, and failure/manual-override paths.
4. Update the traceability matrix so every added feature maps to a professor comment, validated user need, research gap, requirement, design component, and test case.
5. Prepare a test plan covering functional, integration, system, UAT, security/access control, performance, and usability tests.

## Scope Discipline

The highest-value Capstone 2 increment is not a general chatbot or fully autonomous grader. It is an evidence-grounded defense assistant that makes speaker-aware, multilingual transcript data useful for communication and substance review, while preserving panelist authority at every decision point.