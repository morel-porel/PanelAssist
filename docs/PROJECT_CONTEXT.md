# PanelAssist: Project Context

## Purpose

PanelAssist is a web-based assistive system for faculty panelists conducting academic capstone and thesis oral defenses at CIT-U. It does not assign final grades or replace panelist judgment. Its purpose is to reduce the cognitive burden of listening, recalling rubric criteria, checking project claims, and recording scores during a time-sensitive defense.

The project is grounded in three connected problems:

- Panelists must listen, evaluate, remember technical project details, and score at the same time, which can lead to incomplete or inconsistent scoring.
- A panelist cannot quickly verify a student's spoken technical claim against the submitted project document while the defense is ongoing.
- Scores from multiple panelists must be manually reconciled after a defense, creating delay and transcription or tabulation errors.

The intended solution is a single defense-specific workflow: capture speech, make the transcript available, offer rubric-aligned assistance, retrieve document evidence, preserve individual panelist decisions, and consolidate scores. All AI output is advisory. The final score and grade remain the faculty member's decision.

## Users

| User | Primary responsibilities |
| --- | --- |
| Panelist | Joins a defense session, reviews transcript and suggestions, enters final criterion scores, verifies claims, and views score consolidation. |
| Session administrator | Prepares the session, students, panelists, rubric, and context documents before the defense. |
| Teacher or department coordinator | Reviews the final consolidated record and independently determines final grades. |

## Core Workflow

1. Before the defense, the administrator creates/configures a session, assigns panelists and students, prepares the rubric, and uploads the group project document.
2. The document is parsed, chunked, embedded, and indexed so relevant passages can be retrieved during the session.
3. Each panelist authenticates into the session and chooses the active student being evaluated.
4. The browser captures microphone audio and streams it to AssemblyAI. Transcript segments are stored against the selected student.
5. The NLP scoring engine analyzes accumulated transcript text for Clarity, Pacing, Technical Vocabulary Use, and Coherence. It offers recommendations only when enough transcript data is present.
6. A panelist enters or overrides final scores for every criterion, then submits once for that student. The submission is persisted and audit logged.
7. Submitted scores are pushed to the live consolidation dashboard, which shows each panelist's criterion-level entries and submission status.
8. At session close, the intended design is to produce a per-student evidence-and-scoring summary for faculty review. This final reporting capability is not yet implemented.

## MVP Implementation Baseline

The current codebase is a React/Vite frontend with a Python/FastAPI backend, SQLAlchemy/Alembic persistence, AssemblyAI streaming ASR, spaCy-based text analysis, Sentence-Transformers embeddings, and FAISS semantic retrieval. This differs from older proposal wording that described Spring Boot and browser Web Speech API; the current documentation should be updated to match the deployed architecture.

| Capability | Current status | Notes |
| --- | --- | --- |
| Session login and role-aware access | Implemented | Session code/password login returns a JWT, student list, and session/rubric data. |
| Live audio capture and ASR | Implemented | Browser capture streams audio to AssemblyAI; transcript segments are persisted. |
| Student selection | Partial | A StudentSwitcher and per-student buffers exist, but the active student is selected by a panelist rather than inferred from the speaker. |
| Rubric suggestions | Implemented | spaCy rules generate 1-5 suggestions for the four fixed communication criteria after sufficient text is accumulated. |
| Manual final scoring and audit | Implemented | All four criteria are required; final scores, suggestion values, overrides, and score-submission audit records are stored. |
| Live score consolidation | Implemented | WebSocket updates show criterion-level panelist scores and submitted/assigned counts. |
| PDF upload, indexing, and manual semantic search | Implemented | PDFs are chunked and indexed with Sentence-Transformers and FAISS; the top three results include source metadata. |
| DOCX support | Partial/stubbed | Upload accepts DOCX, but actual DOCX indexing is not implemented. |
| Automatic claim detection and retrieval | Not implemented | Retrieval is currently panelist-triggered, not transcript-triggered. |
| Session administration and rubric configuration UI | Not implemented | The demo relies on seeded data and hardcoded criteria. |
| Notifications | Not implemented | No panelist notification workflow exists. |
| PDF/CSV reports and end-of-session summaries | Not implemented | The live grid exists, but export, summary, and insight generation do not. |

## Current Design Boundaries

- A session currently assumes a group document shared by its students. The retrieval log still records the active student for traceability.
- Communication assistance is limited to four delivery criteria and is not a measure of technical correctness, defense substance, or final academic grade.
- The document module currently retrieves passages; it does not determine whether a claim is supported, contradicted, or insufficiently evidenced.
- A panelist manually selects the active student. No speaker diarization, voice enrollment, or automated student attribution is currently implemented.
- The ASR/NLP path is English-focused. Bisaya/Cebuano handling and code-switching quality are not established.

## Intended Success Measures

The proposal and SRS identify these targets for validation:

- System-assisted communication scoring agreement with expert ground truth: Cohen's Kappa $\kappa \geq 0.70$.
- Relevant document passages surfaced within 10 seconds.
- At least 50% less document-search time than unaided manual search.
- No missing criteria for completed score submissions and no more than 5% score-entry/tabulation errors.
- All panelists able to submit scores for an individual student within 2 minutes after their segment.
- Reduced evaluator memory demand, proposed as at least 30% on the NASA-TLX memory subscale.

These are research and validation targets, not results already demonstrated by the MVP. The Capstone 2 validation report must measure and report them honestly.