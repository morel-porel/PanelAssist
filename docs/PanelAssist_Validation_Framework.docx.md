  
**PanelAssist**

MVP Validation Framework and Model Selection

Capstone Project — IT411, Cebu Institute of Technology – University

MVP Validation Deliverable: Validation Framework / Model

Prepared for: MVP Validation Submission (Capstone 2, Weeks 1–2)

Prepared by: 2627-sem1-it411-01

Date: September 12, 2026

# 1\. Purpose of This Document

This document identifies and justifies the research/evaluation framework selected to validate PanelAssist's Minimum Viable Product (MVP), maps the project's SMART objectives to the constructs measured by that framework, and specifies exactly which questionnaire items — drawn from the accompanying MVP Validation Form and User Acceptance Testing (UAT) Form — are used to evaluate each objective. It also identifies which items are intended for which respondent/user type, consistent with the requirement that not all respondents answer identical questions.

PanelAssist is a web-based assistive system for faculty panelists conducting academic capstone/thesis oral defenses. It does not assign grades or replace panelist judgment; it reduces cognitive load during live defenses by externalizing rubric criteria, generating advisory communication-scoring suggestions from live transcription, enabling semantic retrieval of relevant passages from submitted project documents, and consolidating multi-panelist scores at session close. This framework selection reflects that scope precisely — it treats PanelAssist as a professional support tool, not a grading authority, and it treats AI-generated output (transcription, suggestions, retrieval, claim detection) as advisory throughout.

# 2\. Selected Framework and Model

**Primary Framework: ISO 9241-11 (Usability Framework — Effectiveness, Efficiency, Satisfaction).** ISO 9241-11 defines usability as the extent to which specified users can achieve specified goals with effectiveness, efficiency, and satisfaction in a specified context of use. It was selected as the organizing framework because PanelAssist's own Software Requirements Specification (SRS) already expresses its success criteria in exactly these three dimensions — task completion and accuracy (effectiveness), time and cognitive load (efficiency), and perceived usability/acceptance (satisfaction). ISO 9241-11 therefore does not require the team to invent new evaluation categories; it formalizes categories the project's own requirements already imply.

Because ISO 9241-11 is a definitional framework rather than a ready-made instrument, it is operationalized through six complementary, standardized instruments and methods, each assigned to the ISO construct(s) it best measures:

| Instrument / Method | ISO 9241-11 Construct | What It Measures |
| :---- | :---- | :---- |
| **System Usability Scale (SUS)** | Satisfaction | A standardized 10-item questionnaire yielding a single 0–100 usability score. Fast to administer to \~30 respondents with no specialized tooling. |
| **Technology Acceptance Model (TAM) — short form** | Satisfaction | Perceived usefulness, perceived ease of use, and behavioral intention to use — indicates whether panelists would adopt the system for real defenses, beyond just tolerating it. |
| **NASA Task Load Index (NASA-TLX) — memory/mental subscales** | Efficiency | Self-reported cognitive/memory demand, directly measuring the project's stated ≥30% memory-demand reduction target (Specific Objective 1.2). |
| **Task Success Rate** | Effectiveness | Percentage of respondents who fully complete each defined task (join session, switch student, retrieve evidence, score, review summary) without failure. |
| **Time-on-Task** | Efficiency | Elapsed time for time-bound tasks — document retrieval and score submission — checked directly against the SRS's numeric targets (≤10 seconds, ≤2 minutes). |
| **Goal–Question–Metric (GQM)** | Effectiveness / Efficiency (connective) | A structuring method, not a separate questionnaire, used to keep every numeric SRS target traceable to a specific question and measurement method (see Section 6). |
| **Expert / SME Review** | Effectiveness | Faculty judgment on AI output quality — transcription accuracy, retrieval relevance, and rubric-suggestion helpfulness — since these require domain expertise that student respondents cannot substitute for. |
| **User Acceptance Testing (UAT)** | Effectiveness (primary), Efficiency | Scenario-based functional verification: does each feature do what it is specified to do, per functional requirement, in a realistic session. |

*A brief internal Cognitive Walkthrough / Heuristic Evaluation was also conducted by the development team immediately before external validation sessions, to catch obvious defects after a period of inactivity on the project and to avoid consuming respondent time on issues the team could have caught itself. This is an internal quality gate, not part of the external validation dataset, and is not scored or reported as validation evidence.*

# 3\. Why This Framework Is Appropriate for PanelAssist

**Matches the system's actual purpose.** PanelAssist is a professional productivity/support tool used during a live, time-pressured task (an oral defense), not an educational or e-learning system and not a consumer product. ISO 9241-11 was developed precisely for goal-directed task performance in a specified context of use, which fits a panelist completing a defined evaluation task under time constraints.

**Directly traceable to the SRS's own success measures.** The SRS already defines targets such as Cohen's Kappa ≥0.70, ≤10-second retrieval, ≤5% error rate, a 2-minute submission window, and ≥30% memory-demand reduction. These map without translation onto ISO 9241-11's three constructs, meaning the validation instrument was built to answer questions the project had already committed to answering — not questions invented after the fact.

**Feasible for a 5-person student team with no dedicated UX researcher.** Every supporting instrument (SUS, short TAM, NASA-TLX subscales) is standardized, free to administer, requires no paid survey platform, and can be scored without specialized statistical software — appropriate given the team's stated capacity constraint.

**Separates functional proof from perception.** UAT and Task Success Rate establish whether the system actually works (pass/fail, timed), while SUS/TAM/NASA-TLX establish how it felt to use. Combining both prevents the validation from resting on opinion alone or on technical pass/fail alone — both are necessary given the advisory, human-in-the-loop nature of the system.

**Fits the realistic deployment context required by the course guidance.** Validation is conducted on the live deployed system with real ASR, real WebSocket sessions, and real document retrieval — not a clickable mock-up — which ISO 9241-11's emphasis on a 'specified context of use' explicitly calls for.

# 4\. Mapping of SMART Objectives to Evaluation Constructs and Questionnaire Items

The table below maps every General and Specific Objective from the project proposal to (a) the ISO 9241-11 construct it falls under, (b) the instrument(s) used to measure it, (c) the exact item(s) from the MVP Validation Form or UAT Form used to evaluate it, and (d) the primary respondent type expected to answer that item meaningfully. Items are grouped by objective, per the submission requirement.

| Obj. | Objective (abridged) | ISO Construct | Instrument | Item(s) Used | Primary Respondent |
| :---- | :---- | :---- | :---- | :---- | :---- |
| **GO1** | Improve consistency of communication-skill scoring; Cohen's Kappa ≥0.70 vs. expert ground truth. | Effectiveness | Expert Review; UAT Sec. 6 | UAT S6-Q1 (rubric-suggestion helpfulness), UAT S6-Q2 (confidence another panelist scores similarly — proxy agreement indicator); MVP Q5 (suggestion relevance) | Faculty (SME) |
| **1.1** | Automate rubric-aligned communication delivery suggestions (clarity, pacing, vocabulary, coherence); ≤10% unscored/incomplete criteria. | Effectiveness | UAT Task Completion; MVP | UAT S3 completion row "Score a student"; MVP Q5 | Faculty (all roles) |
| **1.2** | Enhance per-student score differentiation; ≥30% reduction in evaluator memory demand (NASA-TLX memory subscale). | Efficiency | NASA-TLX-style item | UAT Sec. 5 (memory-reliance item); MVP Q3 | Faculty (Panelist) |
| **1.3** | Reduce missing score entries to zero per completed session across all rubric criteria. | Effectiveness | UAT Task Completion; MVP | UAT S3 completion \+ "Did anything prevent completion" (S3-Q6); MVP Q8, Q9 | Faculty (all roles) |

| Obj. | Objective (abridged) | ISO Construct | Instrument | Item(s) Used | Primary Respondent |
| :---- | :---- | :---- | :---- | :---- | :---- |
| **GO2** | Reduce time to locate a relevant supporting passage in a submitted document; ≤10 seconds per query. | Efficiency | Time-on-Task | UAT S3-Q3 (manual retrieval time), S3-Q4 (automated retrieval time); MVP Q7 (delay) | Faculty (Panelist) |
| **2.1** | Automate indexing of submitted documents prior to the defense so all documents are searchable before it begins. | Effectiveness | UAT Task Completion (functional/log-based) | UAT S3 completion row "Retrieve a document manually" (a failed retrieval here implies an indexing gap); backend indexing\_status log cross-check via optional session code | Session Administrator |
| **2.2** | Retrieve and display top-3 semantically relevant passages, triggered automatically or manually. | Effectiveness | UAT Task Completion \+ Sec. 6; MVP | UAT S3 completion rows "Retrieve a document manually" and "Retrieve evidence via auto claim-detection" (N/A is an expected/valid response); UAT S6-Q1 (retrieval relevance); MVP Q6 | Faculty (Panelist / SME) |
| **2.3** | Reduce average manual document-search time by ≥50% vs. unaided manual search. | Efficiency | Time-on-Task (comparative) | UAT S3-Q3, S3-Q4; MVP Q7. (Baseline unaided-search time is not captured by these forms and must be estimated separately — see Section 7, Known Limitations.) | Faculty (Panelist) |

| Obj. | Objective (abridged) | ISO Construct | Instrument | Item(s) Used | Primary Respondent |
| :---- | :---- | :---- | :---- | :---- | :---- |
| **GO3** | Reduce score entry errors to ≤5% and missing entries to zero via multi-panelist digital consolidation. | Effectiveness | MVP; log cross-check | MVP Q8 (reliability, no errors/crashes), Q9 (completeness); optional UAT session code enables backend log cross-verification | Faculty (all roles) |
| **3.1** | Automate score consolidation across panelists; eliminate manual tabulation; ≤5% error rate. | Effectiveness | MVP | MVP Q8 | Faculty (all roles) |
| **3.2** | Generate a per-student scoring summary report with criterion-level scores from all panelists. | Effectiveness | UAT Task Completion; MVP | UAT S3 completion row "Review the score summary"; MVP Q9 | Teacher/Coordinator; Faculty |
| **3.3** | Enable all panelists to submit scores for a student within ≤2 minutes of that student's segment concluding. | Efficiency | Time-on-Task | UAT S3-Q5 (time to submit a full score set) | Faculty (Panelist) |

## Overall Usability, Acceptance, and Qualitative Feedback (cross-cutting, all objectives)

| Construct | Instrument | Item(s) Used | Primary Respondent |
| :---- | :---- | :---- | :---- |
| Satisfaction | SUS (10 items) | UAT Sec. 4, Q1–Q10 (full standard SUS item set, unmodified) | All operating roles |
| Satisfaction (Acceptance / TAM) | Short TAM | MVP Q1, Q2 (fit with actual workflow — perceived usefulness); Q4 (perceived usefulness — speed); Q10 (behavioral intention to use); Q11 (recommend — proxy for intention/attitude) | All operating roles |
| Qualitative / Requirements Refinement | Open-ended items | MVP Q12 (broken/confusing/incomplete), Q13 (unclear next step), Q14 (single most important fix); UAT S3-Q6 (what prevented task completion) | All operating roles |

# 5\. Question Set by Respondent / User Type

Both forms are role-adaptive: UAT Section 1 (Q1) captures the respondent's operating role, and completion/N-A options allow respondents to skip tasks or judgments outside their role rather than forcing an answer they are not positioned to give. The table below summarizes which sections/items are meaningful for each respondent type, consistent with the course requirement that not all respondents must answer identical questions.

| Respondent Type | Applicable Sections / Items | Rationale |
| :---- | :---- | :---- |
| **Faculty Panelist** | Full UAT form (Sec. 1–6, all tasks); Full MVP form, including Q5, Q6, Q7 (AI quality/relevance judgments) and Q1–Q2 (workflow fit) | Panelists are the system's primary users and the only respondents qualified to judge scoring-suggestion relevance and retrieval accuracy against real defense content — per the project's own respondent-primacy constraint. |
| **Session Administrator** | UAT Sec. 1 (role \= Session Administrator), Sec. 3 rows for document upload/indexing and session setup, Sec. 4 (SUS); MVP Q6–Q9 | Administrators primarily interact with document upload/indexing and session configuration rather than live scoring, so scoring-suggestion items (MVP Q1, Q5) are less applicable to this role. |
| **Teacher/Coordinator** | UAT Sec. 1 (role \= Teacher/Coordinator), Sec. 3 row "Review the score summary," Sec. 4 (SUS); MVP Q8–Q11 | Coordinators review the consolidated outcome rather than operate live scoring or retrieval, so their meaningful contribution is to summary reliability/completeness and overall acceptance, not live-session task timing. |
| **Student respondents (if included)** | UAT Sec. 3 completion/ease ratings for general navigation only, Sec. 4 (SUS, general items only); MVP Q12–Q14 (open-ended) | Per the project's stated constraint, students may test comprehension/workflow clarity only and must not substitute for faculty domain judgment on scoring accuracy, AI output quality, or evidence relevance (UAT Sec. 6, MVP Q5–Q7 are out of scope for this group). |

# 6\. Goal–Question–Metric Summary for Numeric SRS Targets

The Goal–Question–Metric method is used here as connective tissue: each numeric target already committed to in the SRS is restated as a Goal, translated into an evaluation Question, and tied to a concrete Metric and data source. Several targets require cross-referencing the optional session code field against backend logs, since self-report alone cannot establish objective accuracy or timing with certainty — this is flagged explicitly rather than assumed.

| Goal (SRS Target) | Question | Metric / Data Source |
| :---- | :---- | :---- |
| Kappa ≥0.70 (scoring agreement) | Do system-assisted scores agree with expert ground truth? | Independent expert scoring compared statistically against system-assisted panelist scores across sessions; UAT S6-Q2 used as a supplementary confidence proxy, not a substitute for the statistical calculation. |
| Retrieval ≤10 seconds (manual and automated) | How long does relevant evidence take to surface? | UAT S3-Q3/Q4 self-timed estimates, cross-checked against retrieval\_log timestamps where session code is provided. |
| ≥50% reduction vs. manual search | Is retrieval meaningfully faster than unaided search? | UAT S3-Q3/Q4 compared against a separately captured manual-search baseline (see Section 7). |
| ≤5% score error rate; 0 missing entries | Are submitted scores accurate and complete? | MVP Q8/Q9 self-report, cross-checked against consolidated\_scores table entries for the same session code. |
| ≤2-minute submission window | Can all panelists submit within the target window? | UAT S3-Q5 self-timed estimate from segment end to successful submission. |
| ≥30% NASA-TLX memory-demand reduction | Does the system reduce reliance on panelist memory vs. paper-based process? | UAT Sec. 5 single-item comparative rating (Strongly Disagree–Strongly Agree scale); MVP Q3. |
| Summary generation ≤30 seconds | Is the consolidated summary produced promptly at session close? | Direct facilitator timing observation during demo sessions (not currently a form item); recommended to log manually during validation sessions. |

# 7\. Alignment Statement

Every SMART objective in the PanelAssist proposal is represented by at least one ISO 9241-11 construct, measured by at least one named instrument, answered by at least one specific, identified item in either the MVP Validation Form or the UAT Form, and assigned to the respondent type positioned to answer it meaningfully. Where a form item cannot fully satisfy a numeric SRS target on its own (timing precision, statistical agreement, baseline comparison), that gap is stated explicitly in Section 7 rather than implied as already resolved. This framework is presented as the team's confirmed approach for adviser review prior to finalizing the MVP Validation Report.