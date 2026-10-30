# Week 9: MVP Validation Findings & Refactoring Priorities

> **Final draft for team review.** Complete the bracketed project details and verify the validation figures and stakeholder attributions against the team's original records before signing or submitting.

## Section 1 — Project Information

| Field | Response |
|---|---|
| Team/Group Name | Group `2526-sem2-it332-01` — confirm the official team code/name. |
| Project/System Title | PanelAssist |
| Program / Section | IT411, CIT-U — confirm the official section. |
| Team Members | Muriel Pacio (Project Manager); add the remaining members' names and confirm spelling. |
| Adviser | Add the adviser name(s). |
| System URL / MVP Link | `https://panelassistdev.murielpacio.com` — confirm that this is the version used during validation. |
| Date of MVP Validation | September 18, 2026. |
| Number of respondents/participants | 13 responses; below the target of 30. Confirm the final count against the team's response records. |
| Types of respondents involved | 7 Panelists, 2 Teacher/Coordinator, 1 Student Organization Member, 1 Student, 1 Intern, and 1 Electrical Estimator. Two respondents were identified as faculty; confirm role classification against the response records. |

## Section 2 — MVP Validation Overview

### 1. Primary purpose

The validation assessed whether PanelAssist’s defense workflow could help evaluators capture and review information, find supporting passages, and record criterion-level scores in support of the project’s measurable outcomes. Stakeholder feedback was considered for its effect on requirements, design, and measurable outcomes, rather than treating every comment as a defect or cosmetic request. The 13 responses were below the target of 30, and only two respondents were identified as faculty; findings should therefore be interpreted as preliminary.

### 2. Validation framework/model

- **Framework/model:** ISO 9241-11, supplemented by SUS, short TAM items, a NASA-TLX memory item, task success, time-on-task, expert review of AI output, UAT scenarios, and GQM.
- **Constructs/criteria evaluated:** effectiveness, efficiency, satisfaction, perceived usefulness/ease of use, task completion, time-on-task, evaluator workload, and perceived relevance of scoring suggestions.
- **Why appropriate:** The system is intended to support time-sensitive evaluation work. Combining user-reported feedback with observed task results and measurable system targets is more appropriate than relying on a generic satisfaction survey alone.
- **Important limitation:** UAT/SUS results have not been analyzed for this report. The response export, instrument, and analysis should be retained with the project records; no statistical or representative-sample claim is made here.

### 3. How validation was conducted

Thirteen respondents across the roles listed in Section 1 participated in the validation on September 18, 2026. Teachers logged in as panelists and completed a guided walkthrough of the defense workflow. A team member demonstrated seeded students, document upload and indexing, transcription, manual and automated retrieval, scoring suggestions, score overrides and submission, student switching, and the consolidated summary. Participants were asked to try the relevant actions themselves where indicated. Feedback and 1–5 ratings were collected using the validation forms.

#### Walkthrough procedure

1. **Join the session:** Each teacher logged in as a panelist using their own credentials; the team did not log in on their behalf.
2. **Show the student switcher:** The team pointed out both seeded students and explained that the panelist manually selects the active speaker; the system does not automatically identify speakers. A teacher switched between students once.
3. **Upload the document:** A teacher or administrator demo account uploaded the sample PDF. The group observed the upload and confirmed when indexing finished.
4. **Start transcription:** A team member read the 30-second script as Student 1 while participants observed the live transcript.
5. **Try manual document retrieval:** A teacher entered a query about the sample document. The team observed the returned passage and timed the query.
6. **Observe automated claim detection:** The team continued reading the script and observed whether claim/evidence retrieval triggered. If it did not trigger during the short script, the result was recorded as not applicable for that walkthrough.
7. **Review scoring suggestions:** Participants observed the suggestion panel. Before viewing a suggestion, a teacher independently recorded a score for one criterion; the teacher then compared it with the suggestion.
8. **Override a suggestion:** The teacher changed a suggested score and confirmed that the submitted score reflected the teacher's own decision.
9. **Submit scores:** The team first attempted submission with one criterion blank and observed whether the missing criterion was blocked and highlighted. The teacher then completed the criterion and submitted scores; elapsed time from the end of the segment to submission was observed.
10. **Switch to Student 2:** The teacher switched to the second student and repeated a brief scoring pass to check that student-specific state remained separate.
11. **Review the consolidated summary:** Participants opened the consolidation dashboard, reviewed scores for both students, and were shown the CSV and printable/PDF export options.

The walkthrough describes the planned activities and observations; it does not establish numerical outcomes for task completion, retrieval latency, transcription accuracy, scoring agreement, or usability. Report such results only where recorded in the completed forms or test records.

## Section 3 — MVP Validation Findings

> The findings below summarize the reported stakeholder feedback. Confirm exact wording, respondent counts, and attribution against the team's response records, adviser notes, or observation records before certification.

### Finding #1 — Navigation was difficult to follow

1. **What was learned:** Navigation between the system’s workflows was missing or inconsistent, making it harder for users to move through the session workflow.
2. **Evidence:** Five respondents across three roles and both advisers identified navigation as an area of concern. Retain the related response excerpts and adviser notes with the project validation records.
3. **Stakeholder types:** Respondents across three roles; advisers.
4. **SMART objective/outcome affected:** Efficient and effective completion of defense tasks; task success and time-on-task.
5. **Potential measurable outcome:** Task completion rate, navigation-related errors, and time to complete core workflows.
6. **Effect on objective:** Difficulty locating session, scoring, consolidation, and report tasks may increase completion time or lead to incomplete tasks. The effect was not quantified during validation and should be measured through task-based testing.

### Finding #2 — The rubric appeared to overemphasize delivery/pacing relative to content

1. **What was learned:** Stakeholders questioned whether the initial rubric balanced communication delivery criteria with content/defense-quality criteria.
2. **Evidence:** One panelist and both advisers raised this concern. Retain the related feedback and map it to the rubric version used during validation.
3. **Stakeholder types:** Panelist and advisers.
4. **SMART objective/outcome affected:** Consistency of panelist evaluation and system-assisted agreement with expert ratings (Cohen’s Kappa target **κ ≥ 0.70**); reduction in incomplete criteria.
5. **Potential measurable outcome:** Agreement with expert ground truth, criterion coverage, and the proportion of incomplete criteria per session.
6. **Effect on objective:** A rubric that omits important content/defense dimensions may not capture the intended evaluation construct and may limit consistency. The current system has a configurable criterion library with communication and content/defense categories; this is an implemented design response, not evidence that agreement improved. Measure the outcome using adviser-approved criteria and validated scenarios.

### Finding #3 — Users wanted the system to explain score suggestions

1. **What was learned:** A stakeholder requested an explanation for why an AI score suggestion was produced.
2. **Evidence:** One stakeholder requested an explanation for AI score suggestions. Retain the original comment and confirm the stakeholder's role in the validation records.
3. **Stakeholder type:** Confirm the stakeholder's role from the response record.
4. **SMART objective/outcome affected:** Scoring consistency, confidence in suggestions, and panelist ability to independently review/override advisory output.
5. **Potential measurable outcome:** Suggestion relevance ratings, override/dismissal rates with reasons, task success, and agreement with expert ratings.
6. **Effect on objective:** Without a clear basis, a panelist may not be able to assess a suggestion efficiently or consistently. Existing panelist-authored explanations are not AI-generated rationale; do not describe them as the requested AI explanation. Any future rationale must remain advisory and must not compute or suggest a final grade.

### Finding #4 — Optional document upload was requested

1. **What was learned:** Advisers requested that a document not necessarily be available at session start and that upload/verification be possible later.
2. **Evidence:** Both advisers requested optional or deferred document upload. Retain the related adviser feedback with the validation records.
3. **Stakeholder types:** Advisers.
4. **SMART objective/outcome affected:** Document verification availability and task completion when materials are not ready before the defense.
5. **Potential measurable outcome:** Session setup completion rate, time to recover from missing-document setup, and successful completion of manual scoring/query tasks under the approved workflow.
6. **Effect on objective:** A mandatory pre-start document readiness gate can prevent a session from starting if upload/indexing is delayed. This was deliberately deferred in the prior scope decisions; record it as a candidate requirement/design decision, not an approved implementation commitment.

## Section 4 — Potential Refactoring Priorities

### Refactoring Priority #1 — Evaluate core workflow discoverability

1. **Validation finding:** Finding #1.
2. **Improvement:** Evaluate the existing navigation across administrator setup, panelist scoring, consolidation, and report viewing. Record any remaining task-specific navigation gaps without expanding the approved navigation scope.
3. **Type:** System process/workflow; functional requirement; interface design.
4. **Current MVP approach:** The MVP provides routes and navigation links across key workflows; consistency and discoverability should be evaluated through user tasks.
5. **Proposed refactored approach:** Document the expected workflow and evaluate task completion, navigation errors, and time-on-task. Address any confirmed gap only through the team's existing scope and approval process.
6. **Why necessary:** Multiple respondents and both advisers identified difficulty finding workflows.
7. **Expected improvement:** Higher task success and fewer navigation errors, with reduced time-on-task.
8. **Measurement:** Adviser-approved tasks; completion rate, errors/backtracking, and elapsed time per task, compared with a recorded baseline.
9. **Priority:** 🟠 Medium — evaluate the measurable impact first and keep any implementation within the approved scope.

### Refactoring Priority #2 — Validate rubric coverage and scoring consistency

1. **Validation finding:** Finding #2.
2. **Improvement:** Ensure rubric configuration supports both communication/delivery and content/defense-quality criteria and that the chosen criteria reflect faculty intent.
3. **Type:** Functional requirement; data/input design; evaluation method.
4. **Current MVP approach:** The current design provides standard and custom criteria, including Presentation/Communication and Content/Defense Quality.
5. **Proposed refactored approach:** Obtain faculty approval of the criteria and descriptors; evaluate the configured rubric against validated scenarios and expert ground truth.
6. **Why necessary:** Feedback questioned whether the rubric used during validation represented the intended assessment construct.
7. **Expected improvement:** Better criterion coverage and, if demonstrated by data, stronger agreement with expert ratings.
8. **Measurement:** Cohen’s Kappa **κ ≥ 0.70** and incomplete required criteria **≤10% per session**, using an adviser-approved scenario set, scoring protocol, and expert ground truth.
9. **Priority:** 🔴 High candidate because it is directly tied to scoring objectives. Existing code alone does not demonstrate the target was achieved.

### Refactoring Priority #3 — Make score suggestions reviewable and explainable

1. **Validation finding:** Finding #3.
2. **Improvement:** Determine with faculty whether suggestion explanations are necessary and what evidence is sufficient for meaningful review.
3. **Type:** Functional requirement; algorithm/method; interface design.
4. **Current MVP approach:** Suggestions are advisory and panelists may override them. The system has panelist-authored reasons; this is different from an AI-generated explanation.
5. **Proposed refactored approach:** If approved, specify evidence-linked, advisory rationale and explicit accept/change/dismiss controls. Do not treat a rationale as fact or a final grade.
6. **Why necessary:** Stakeholder feedback indicates that a suggestion without a reason may be difficult to evaluate.
7. **Expected improvement:** Better ability to assess suggestion relevance and make informed panelist decisions.
8. **Measurement:** Faculty review of suggestions against ground truth; relevance ratings, override/dismissal behavior, task success, and any change in Cohen’s Kappa.
9. **Priority:** 🟠 Medium candidate; requires adviser approval, evidence, and scope assessment.

### Additional candidate — Optional/deferred document upload

Both advisers requested this capability, but it was deferred in the approved scope. Reconsider it only after a team/adviser decision defines whether a session may start without an indexed document and how retrieval readiness and manual fallback should work. Measure setup completion and recovery under the approved workflow. Do not change the current readiness gate without approval.

## Section 5 — Refactoring Summary Matrix

| # | Validation finding | Evidence | SMART objective / outcome affected | Proposed refactoring | Expected improvement | Priority |
|---|---|---|---|---|---|---|
| 1 | Navigation was difficult to follow | Five respondents across three roles and both advisers identified navigation as a concern | Core task success and efficiency | Evaluate existing navigation through core-role tasks; document only confirmed gaps | Higher task completion; fewer navigation errors; lower time-on-task | Medium |
| 2 | Rubric perceived as delivery-heavy | One panelist and both advisers raised content/delivery balance | Scoring consistency; κ ≥0.70; incomplete criteria ≤10% | Review criteria with faculty and measure against expert ground truth | Better construct coverage and potentially improved scoring agreement | High |
| 3 | Score suggestions need an explanation | One stakeholder requested an explanation; confirm role in validation records | Scoring consistency and reviewability | Decide whether evidence-linked advisory rationale and controls are needed | Improved relevance judgments and informed overrides | Medium |
| 4 | Optional document upload requested | Both advisers requested this capability | Setup completion and document verification availability | Reconsider readiness/start requirements only through an approved scope decision | Fewer setup blocks when documents are delayed, without assuming retrieval works without documents | Deferred |
| 5 | Responsive live grading | Two respondents requested responsive live grading | Task completion on intended devices; usability | Define supported device/browser scope and evaluate the core workflow | Improved task completion on approved devices | Low; confirm evidence and scope |

## Section 6 — Items That Are NOT Refactoring Priorities

| Item | Identified? | Action |
|---|---|---|
| Bugs/errors | Yes; implementation issues are tracked separately from these findings. | Fix and regression-test as system completion, not automatically as requirements refactoring. |
| Minor UI/UX issues | Yes, some interface feedback is recorded. | Prioritize only when it affects measurable outcomes or task completion. |
| Missing original requirement | Yes; some original requirements/features remain incomplete. | Complete or explicitly re-scope against the approved SRS; do not call original scope a new refactoring insight. |
| Missing essential functional requirement | Potentially; navigation and optional upload need approved disposition. | Assess with adviser and tie to stakeholder evidence/objectives before adding. |
| Missing non-functional requirement | Not established by this summary. | Review raw evidence and objectives; do not invent one. |
| New feature unrelated to SMART objectives | Feature requests were recorded, but relevance must be evaluated individually. | Generally defer unless evidence shows it is necessary for an objective. |
| Improvement to measurable outcome | Yes, candidate improvements include rubric agreement and task efficiency. | Prioritize and define measurement method/criterion before implementation. |
| Change in system approach/design | Yes, rubric balance and workflow/navigation are candidates. | Document approved requirement/design changes and preserve traceability. |
| Improvement in accuracy/efficiency/effectiveness/performance | Potentially; no measured improvement is reported. | Establish a baseline and collect follow-up results; do not claim gains yet. |

### If no significant requirements/design improvements are approved

The team should not claim the MVP was already optimized. Stakeholder concerns about navigation and rubric balance were identified, but raw response data and completed UAT/SUS analyses are not included in this report. If the team declines a proposed change, document the evidence reviewed, objective impact, scope constraints, and adviser decision.

## Section 7 — Final Team Reflection

### 1. Most important learning

The validation findings indicate that workflow discoverability and rubric balance may affect PanelAssist’s ability to support efficient, consistent evaluation. The respondent count was below target and the sample included few identified faculty respondents, so these findings require cautious interpretation and targeted follow-up.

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

**Complete the validation-record checks and confirm that each finding is based on actual stakeholder feedback before signing or submitting this declaration.**

Team Lead: __________________________  
Date: _______________________________

## Team completion checklist before submitting

- [ ] Confirm team code, course section, member list, adviser names, MVP URL, and validation dates.
- [ ] Reconcile the 13-response count and respondent roles with the response records.
- [ ] Retain source excerpts/notes for each finding and confirm attribution.
- [ ] Analyze any outstanding UAT/SUS responses; distinguish planned instruments from completed analysis.
- [ ] Obtain adviser/team decisions on each proposed priority, especially navigation, rubric scope, optional upload, and AI rationale.
- [ ] Update the approved SRS/SDD/SPMP/RTM only after decisions are made.
- [ ] Do not state that this form or any course deliverable has been submitted until the team confirms submission.
