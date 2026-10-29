# Week 9: MVP Validation Findings & Refactoring Priorities

> **Working draft for team review — not submitted.** This draft uses the validation summary in the project handover, not the raw survey export. Verify each finding against the original responses/interview notes, complete the marked fields, and obtain team/adviser approval before certifying or submitting it.

## Section 1 — Project Information

| Field | Draft response |
|---|---|
| Team/Group Name | **Confirm assigned IT411 team code/name.** The SDD identifies Group `2526-sem2-it332-01`; confirm whether this is still the correct team identifier for the current course. |
| Project/System Title | PanelAssist |
| Program / Section | IT411, CIT-U — **confirm section/group assignment**. |
| Team Members | Muriel Pacio (Project Manager); confirm the current full member list and spellings before submission. |
| Adviser | **Confirm adviser name(s).** The handover records two adviser consultations but this draft does not infer their names. |
| System URL / MVP Link | Project handover names `https://panelassistdev.murielpacio.com` as staging. **Verify this URL is currently accessible and represents the version evaluated before submitting.** |
| Date of MVP Validation | **Confirm the actual dates** from the original validation records. The project handover describes Capstone 2 validation during Weeks 1–2 but does not state the exact data-collection dates. |
| Number of respondents/participants | 13 responses are recorded in the handover; confirm against the raw response export. This was below the stated target of 30. |
| Types of respondents involved | Recorded roles: 7 Panelists, 2 Teacher/Coordinator, 1 Student Organization Member, 1 Student, 1 Intern, and 1 Electrical Estimator. The handover says only two respondents were clearly faculty; verify role classification against raw data. |

## Section 2 — MVP Validation Overview

### 1. Primary purpose

The validation was intended to assess whether PanelAssist’s defense workflow could help evaluators capture and review information, find supporting passages, and record criterion-level scores while working toward the project’s measurable outcomes. Feedback was used to identify improvements to the requirements and design, rather than treating every comment as a bug or cosmetic request. The sample was preliminary: the handover records 13 responses against a target of 30, and only two respondents were clearly faculty.

### 2. Validation framework/model

- **Framework/model:** ISO 9241-11, supplemented by SUS, short TAM items, a NASA-TLX memory item, task success, time-on-task, expert review of AI output, UAT scenarios, and GQM.
- **Constructs/criteria evaluated:** effectiveness, efficiency, satisfaction, perceived usefulness/ease of use, task completion, time-on-task, evaluator workload, and perceived relevance of scoring suggestions.
- **Why appropriate:** The system is intended to support time-sensitive evaluation work. Combining user-reported feedback with observed task results and measurable system targets is more appropriate than relying on a generic satisfaction survey alone.
- **Important limitation:** The handover says UAT/SUS results were not analyzed in a project document. The raw survey export, instrument, and analysis must be checked before reporting these as completed or statistically representative.

### 3. How validation was conducted

The project handover reports 13 respondents across the roles listed in Section 1. The validation used stakeholder responses and adviser feedback. The handover records ratings on a 1–5 scale and identifies comments on navigation, rubric balance, optional document upload, score explanations, and responsive layout. It does not provide a complete task-by-task procedure, dates, raw responses, consent records, or instrument version in this draft. Add those details from the original validation artifacts before submitting.

## Section 3 — MVP Validation Findings

> Findings below are summarized from the project handover. Confirm exact wording, respondent counts, and source evidence against the raw response export, adviser notes, or observation records. Do not treat the summary as a substitute for source evidence.

### Finding #1 — Navigation was difficult to follow

1. **What was learned:** Navigation between the system’s workflows was missing or inconsistent, making it harder for users to move through the session workflow.
2. **Evidence:** The handover reports that five respondents across three roles raised navigation and that both advisers confirmed it. Attach the exact response excerpts/adviser notes and identify the roles from the source records.
3. **Stakeholder types:** Respondents across three roles; advisers. Identify the specific roles from the raw records.
4. **SMART objective/outcome affected:** Efficient and effective completion of defense tasks; task success and time-on-task.
5. **Potential measurable outcome:** Task completion rate, navigation-related errors, and time to complete core workflows.
6. **Effect on objective:** If users cannot reliably find session, scoring, consolidation, and report tasks, the workflow may take longer or be abandoned. The validation summary does not quantify that effect; measure it in task-based testing.

### Finding #2 — The rubric appeared to overemphasize delivery/pacing relative to content

1. **What was learned:** Stakeholders questioned whether the initial rubric balanced communication delivery criteria with content/defense-quality criteria.
2. **Evidence:** The handover reports one panelist and both advisers raised this concern. Attach the exact feedback and map it to the relevant initial MVP rubric.
3. **Stakeholder types:** Panelist and advisers.
4. **SMART objective/outcome affected:** Consistency of panelist evaluation and system-assisted agreement with expert ratings (Cohen’s Kappa target **κ ≥ 0.70**); reduction in incomplete criteria.
5. **Potential measurable outcome:** Agreement with expert ground truth, criterion coverage, and the proportion of incomplete criteria per session.
6. **Effect on objective:** A rubric that omits important content/defense dimensions may not capture the intended evaluation construct and may limit consistency. The current system has a configurable criterion library with communication and content/defense categories; this is an implemented design response, not evidence that agreement improved. Measure the outcome using adviser-approved criteria and validated scenarios.

### Finding #3 — Users wanted the system to explain score suggestions

1. **What was learned:** A stakeholder requested an explanation for why an AI score suggestion was produced.
2. **Evidence:** The handover attributes this request to Arbasto. Attach the original comment and confirm the stakeholder’s role.
3. **Stakeholder type:** **Confirm from the source record.**
4. **SMART objective/outcome affected:** Scoring consistency, confidence in suggestions, and panelist ability to independently review/override advisory output.
5. **Potential measurable outcome:** Suggestion relevance ratings, override/dismissal rates with reasons, task success, and agreement with expert ratings.
6. **Effect on objective:** Without a clear basis, a panelist may not be able to assess a suggestion efficiently or consistently. Existing panelist-authored explanations are not AI-generated rationale; do not describe them as the requested AI explanation. Any future rationale must remain advisory and must not compute or suggest a final grade.

### Finding #4 — Optional document upload was requested

1. **What was learned:** Advisers requested that a document not necessarily be available at session start and that upload/verification be possible later.
2. **Evidence:** The handover says both advisers requested optional/deferred upload. Attach the actual adviser feedback.
3. **Stakeholder types:** Advisers.
4. **SMART objective/outcome affected:** Document verification availability and task completion when materials are not ready before the defense.
5. **Potential measurable outcome:** Session setup completion rate, time to recover from missing-document setup, and successful completion of manual scoring/query tasks under the approved workflow.
6. **Effect on objective:** A mandatory pre-start document readiness gate can prevent a session from starting if upload/indexing is delayed. This was deliberately deferred in the prior scope decisions; record it as a candidate requirement/design decision, not an approved implementation commitment.

## Section 4 — Potential Refactoring Priorities

### Refactoring Priority #1 — Make core workflow navigation consistent

1. **Validation finding:** Finding #1.
2. **Improvement:** Define and test a consistent navigation path through administrator setup, panelist scoring, consolidation, and report viewing.
3. **Type:** System process/workflow; functional requirement; interface design.
4. **Current MVP approach:** The handover reports some routes/links but no shared, consistent navigation across all pages.
5. **Proposed refactored approach:** Specify the expected workflow and accessible entry/return paths in the SRS/SDD; measure task completion and navigation errors before deciding the implementation scope.
6. **Why necessary:** Multiple respondents and both advisers reportedly identified difficulty finding workflows.
7. **Expected improvement:** Higher task success and fewer navigation errors, with reduced time-on-task.
8. **Measurement:** Adviser-approved tasks; completion rate, errors/backtracking, and elapsed time per task, compared with a recorded baseline.
9. **Priority:** 🔴 High candidate, subject to team/adviser confirmation and scope decision.

### Refactoring Priority #2 — Validate rubric coverage and scoring consistency

1. **Validation finding:** Finding #2.
2. **Improvement:** Ensure rubric configuration supports both communication/delivery and content/defense-quality criteria and that the chosen criteria reflect faculty intent.
3. **Type:** Functional requirement; data/input design; evaluation method.
4. **Current MVP approach:** The current design provides standard and custom criteria. A prior code/document handover says the criterion library covers Presentation/Communication and Content/Defense Quality.
5. **Proposed refactored approach:** Obtain faculty approval of the criteria and descriptors; evaluate the configured rubric against validated scenarios and expert ground truth.
6. **Why necessary:** Feedback questioned whether the original rubric represented the intended assessment construct.
7. **Expected improvement:** Better criterion coverage and, if demonstrated by data, stronger agreement with expert ratings.
8. **Measurement:** Cohen’s Kappa **κ ≥ 0.70** and incomplete required criteria **≤10% per session**, using an adviser-approved scenario set, scoring protocol, and expert ground truth.
9. **Priority:** 🔴 High candidate because it is directly tied to scoring objectives. Existing code alone does not demonstrate the target was achieved.

### Refactoring Priority #3 — Make score suggestions reviewable and explainable

1. **Validation finding:** Finding #3.
2. **Improvement:** Determine with faculty whether suggestion explanations are necessary and what evidence is sufficient for meaningful review.
3. **Type:** Functional requirement; algorithm/method; interface design.
4. **Current MVP approach:** Suggestions are advisory and panelists may override them. The system has panelist-authored reasons; this is different from an AI-generated explanation.
5. **Proposed refactored approach:** If approved, specify evidence-linked, advisory rationale and explicit accept/change/dismiss controls. Do not treat a rationale as fact or a final grade.
6. **Why necessary:** The handover records stakeholder concern that a suggestion without a reason may be difficult to evaluate.
7. **Expected improvement:** Better ability to assess suggestion relevance and make informed panelist decisions.
8. **Measurement:** Faculty review of suggestions against ground truth; relevance ratings, override/dismissal behavior, task success, and any change in Cohen’s Kappa.
9. **Priority:** 🟠 Medium candidate; requires adviser approval, evidence, and scope assessment.

### Additional candidate — Optional/deferred document upload

This was requested by both advisers according to the handover, but was intentionally deferred in prior scope decisions. Before changing requirements, the team/adviser must decide whether the session should be allowed to start without an indexed document and define the effect on retrieval, readiness, and manual fallback. Measure setup completion/recovery and verify manual scoring/query behavior under the agreed conditions. Do not silently change the current readiness gate.

## Section 5 — Refactoring Summary Matrix

| # | Validation finding | Evidence recorded in handover (verify source) | SMART objective / outcome affected | Proposed refactoring | Expected improvement | Priority |
|---|---|---|---|---|---|---|
| 1 | Navigation missing/inconsistent | Five respondents across three roles; both advisers reportedly confirmed | Core task success and efficiency | Specify and evaluate end-to-end navigation for core roles | Higher task completion; fewer navigation errors; lower time-on-task | High candidate |
| 2 | Rubric perceived as delivery-heavy | One panelist and both advisers reportedly raised content/delivery balance | Scoring consistency; κ ≥0.70; incomplete criteria ≤10% | Faculty-approved communication and content/defense criteria, then measure against expert ground truth | Better construct coverage and potentially improved scoring agreement | High candidate |
| 3 | Score suggestions need an explanation | Handover attributes request to Arbasto; role and exact quote need confirmation | Scoring consistency and reviewability | Decide whether to add evidence-linked advisory rationale and controls | Improved relevance judgments and informed overrides | Medium candidate |
| 4 | Optional document upload requested | Both advisers reportedly requested it | Setup completion and document verification availability | Decide whether to change readiness/start requirements; previously deferred | Fewer setup blocks when documents are delayed, without claiming retrieval works without documents | Deferred pending decision |
| 5 | Responsive live grading | Handover says two respondents raised this | Task completion on intended devices; usability | Define supported device/browser scope and test the core workflow | Improved task completion on approved devices | Low/medium; confirm evidence and scope |

## Section 6 — Items That Are NOT Refactoring Priorities

| Item | Identified? (per handover; verify) | Action |
|---|---|---|
| Bugs/errors | Some implementation gaps were separately tracked; validation evidence does not establish a complete bug list. | Fix and regression-test as system completion, not automatically as requirements refactoring. |
| Minor UI/UX issues | Yes, some interface feedback is recorded. | Prioritize only when it affects measurable outcomes or task completion. |
| Missing original requirement | Yes; some original requirements/features were incomplete at the time of the handover. | Complete or explicitly re-scope against the approved SRS; do not call original scope a new refactoring insight. |
| Missing essential functional requirement | Potentially; navigation and optional upload need approved disposition. | Assess with adviser and tie to stakeholder evidence/objectives before adding. |
| Missing non-functional requirement | Not established by this summary. | Review raw evidence and objectives; do not invent one. |
| New feature unrelated to SMART objectives | Feature requests were recorded, but relevance must be evaluated individually. | Generally defer unless evidence shows it is necessary for an objective. |
| Improvement to measurable outcome | Yes, candidate improvements include rubric agreement and task efficiency. | Prioritize and define measurement method/criterion before implementation. |
| Change in system approach/design | Yes, rubric balance and workflow/navigation are candidates. | Document approved requirement/design changes and preserve traceability. |
| Improvement in accuracy/efficiency/effectiveness/performance | Potentially, but no measured improvement is demonstrated by the handover alone. | Establish baseline and collect follow-up results; do not claim gains yet. |

### If no significant requirements/design improvements are approved

The team should not claim the MVP was already optimized based on the current summary. The handover records stakeholder concerns about navigation and rubric balance, but raw data and completed UAT/SUS analysis are not attached here. If the team ultimately declines a proposed change, explain the decision with the source evidence, objective impact, scope constraints, and adviser approval.

## Section 7 — Final Team Reflection

### 1. Most important learning

The preliminary validation summary suggests that workflow discoverability and rubric balance may affect PanelAssist’s ability to support efficient, consistent evaluation. The respondent count was below target and the sample included few clearly identified faculty respondents, so these insights require cautious interpretation and targeted follow-up.

### 2. Most important change to consider

Prioritize faculty review of rubric coverage and a task-based assessment of core workflow navigation. Decide whether optional document upload and AI-generated score rationale are necessary for the measurable objectives before committing implementation scope.

### 3. How changes may support the objectives

A faculty-approved rubric and an understandable, testable workflow could help panelists complete evaluation tasks and support consistent use of the system. The expected benefit must be tested using task success/time-on-task and the approved scoring-agreement method; no improvement is claimed until those measurements exist.

### 4. Documents requiring updates after approval

- SRS
- SDD
- SPMP
- RTM
- STD and validation instruments/test procedures

## Final Declaration — pending

**Do not sign or submit this declaration until the team has checked the raw validation records and confirmed that every finding is based on actual stakeholder feedback.**

Team Lead: __________________________  
Date: _______________________________

## Team completion checklist before submitting

- [ ] Confirm team code, course section, member list, adviser names, MVP URL, and validation dates.
- [ ] Reconcile the 13-response count and respondent roles with the raw response export.
- [ ] Attach source excerpts/notes for each finding and confirm attribution.
- [ ] Analyze any outstanding UAT/SUS responses; distinguish planned instruments from completed analysis.
- [ ] Obtain adviser/team decisions on each proposed priority, especially navigation, rubric scope, optional upload, and AI rationale.
- [ ] Update the approved SRS/SDD/SPMP/RTM only after decisions are made.
- [ ] Do not state that this form or any course deliverable has been submitted until the team confirms submission.
