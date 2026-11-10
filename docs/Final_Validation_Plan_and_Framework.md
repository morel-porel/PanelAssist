# PanelAssist: Final Validation Plan and Framework

**Project:** PanelAssist

**Team:** 2627-sem1-it411-01

**Institution:** Cebu Institute of Technology - University

## 1. Purpose and Scope

This document presents the objectives, respondents, methodology, data collection, analysis, and success criteria for the final validation of PanelAssist. It covers user acceptance testing (UAT) in a simulated defense setting and the complementary technical evidence needed to assess the project's measurable objectives.

PanelAssist supports panelists during academic defenses through live transcription, advisory scoring suggestions, document retrieval, manual scoring, and consolidated results. Its AI outputs assist human review; panelists remain responsible for their scoring decisions.

The UAT questionnaire was completed by 12 respondents between September 17 and September 21, 2026. All 12 agreed to participate and indicated that they had personally operated the system. The responses relate to a simulation presented by a facilitator. The questionnaire captures respondents' reported experiences; it is not, by itself, an objective measurement of system accuracy, performance, or scoring agreement.

## 2. Validation Objectives

The validation evaluates whether PanelAssist supports users in completing a defense-evaluation workflow and whether the system meets its stated technical objectives:

1. Assess task completion, task difficulty, and barriers across session access, student attribution, document retrieval, scoring, and review of results.
2. Assess perceived usability, memory reliance, and the usefulness and quality of advisory AI outputs.
3. Assess the relevance and timeliness of document evidence retrieval.
4. Assess the completeness and accuracy of scores and consolidated reports.
5. Assess consistency between system-assisted scoring and independent expert judgments, and whether panelists can submit scores within the specified time.

## 3. Validation Framework

The primary framework is **ISO 9241-11**, which organizes usability around effectiveness, efficiency, and satisfaction for specified users, goals, and contexts of use. **Goal-Question-Metric (GQM)** connects project objectives to evaluation questions, measurements, and evidence.

| Dimension | Evaluation focus | Evidence |
|---|---|---|
| Effectiveness | Whether users can complete defense tasks and whether scoring, retrieval, and consolidation produce the expected outputs. | UAT task-completion responses; functional test results; independent score and evidence comparisons. |
| Efficiency | The time and perceived effort involved in finding evidence and submitting scores. | Optional UAT time estimates and memory-reliance item; independently measured timings and baseline comparisons where available. |
| Satisfaction | Users' perceived usability and views on AI assistance. | Ten SUS items, task-ease ratings, AI-quality ratings, confidence ratings, and comments. |

The framework combines user perceptions with technical measurements without treating them as interchangeable. The UAT's single memory-reliance question is a comparative perception item, not a NASA-TLX assessment or a numerical measurement of memory-demand reduction. The perceived confidence that another panelist would score similarly is not a statistical agreement measure.

## 4. Respondents and Context of Use

The UAT instrument is intended for people who directly operated PanelAssist as a panelist, session administrator, or teacher/coordinator in a real or simulated session. People who only observed or reviewed materials belong to the separate MVP feedback activity rather than the UAT operator group. The final UAT dataset consists of the following self-reported roles and stakeholder categories:

| Classification | Category | Respondents |
|---|---|---:|
| System role | Panelist | 11 |
| System role | Teacher/Coordinator | 1 |
| System role | Session Administrator | 0 |
| Stakeholder category | Faculty | 4 |
| Stakeholder category | Student Organization Member | 5 |
| Stakeholder category | Subject Matter Expert (SME) | 1 |
| Stakeholder category | Decision-maker / Department Stakeholder | 2 |

System role and stakeholder category describe the same 12 respondents in different ways; their totals are not added together. The simulated context supports assessment of the workflow, but results do not necessarily generalize to a live defense. The absence of a session-administrator respondent limits conclusions about administrator-specific acceptance. Non-faculty feedback contributes to usability findings but does not replace independent expert judgment of academic scoring or evidence relevance.

## 5. Methodology and Data Collection

### 5.1 User acceptance testing

The UAT used a facilitator-presented simulation. Respondents reported their own interaction with PanelAssist and completed the voluntary questionnaire after operating the system. The questionnaire states that participation takes approximately 5-10 minutes and describes PanelAssist as an advisory support tool.

The questionnaire collected:

- Consent to participate and confirmation of direct operation, system role, stakeholder category, and optional session code.
- Completion status for six tasks: joining a session, switching or attributing the active student, manual document retrieval, automatic claim-based retrieval, scoring a student, and reviewing the score summary.
- Task-ease ratings using a five-level scale from Very Difficult to Very Easy.
- Optional approximate times for manual retrieval, automated retrieval, and submission of a full score set, plus an optional description of task barriers.
- Ten five-point System Usability Scale (SUS) items.
- One five-point comparative memory-reliance item.
- Perceived transcription accuracy, retrieval relevance, and rubric-suggestion helpfulness, each rated from Poor to Excellent or N/A, and confidence that another panelist would score similarly.

The questionnaire permits N/A for a task that was not attempted and for AI-output quality that could not be rated. An automatic retrieval suggestion may not appear in short segments or in Bisaya-mode segments; non-occurrence is not treated as a successful retrieval. The task-ease grid has no N/A option, so ease ratings are interpreted alongside completion responses rather than as evidence that an unattempted task was performed.

### 5.2 Complementary technical evidence

The [Software Test Document](filled%20STD.md) and [Functional Test Results](Functional_Test_Results.md) provide separate functional test procedures and recorded outcomes. The functional report describes tests conducted on the development branch in local and deployed development environments between October 16 and October 30, 2026, with a later local retest recorded on October 31. Its automated and manual results are associated with different or incompletely recorded build identifiers; they are not represented as tests of the exact build used for the September UAT.

Objective evaluation of agreement, retrieval speed, score accuracy, completeness, and other performance requirements requires appropriate paired score records, timed observations, system records, or performance tests. An optional session code can assist record matching where reliable records exist, but the code alone does not establish a timing or outcome. Available technical results retain their recorded environment, date, build, and limitations; missing measurements remain unverified.

### 5.3 Confidentiality

Participation was voluntary. The questionnaire included an optional name field, and some respondents supplied names. Names are excluded from the validation document and reported findings; results are presented in aggregate. The optional session code may be used for record matching only where available and applicable. The presence of optional names means the raw response set is not anonymous, even though identifying names are omitted from reporting.

## 6. Analysis Methods

### 6.1 Task completion and ease

For each task, report the counts of **Completed fully**, **Completed with difficulty**, **Could not complete**, and **N/A (Didn't attempt)**. The full-completion rate is the number reporting Completed fully divided by the number who attempted the task, where attempted responses comprise the first three categories. N/A responses are excluded from that denominator and reported separately. Completed with difficulty is retained as a distinct outcome rather than counted as full completion.

Task-ease ratings are summarized by task and response category. Ratings for respondents reporting a task as N/A are not used to characterize attempted-task ease; their presence is noted because the ease grid did not offer N/A. Comments are grouped into recurring barriers or observations without attaching names.

### 6.2 SUS and perceived workload

For each complete SUS response, subtract 1 from each odd-numbered item and subtract each even-numbered item from 5. Sum the ten contributions and multiply by 2.5 to obtain a score from 0 to 100. The analysis reports the number of complete responses and the mean and distribution of individual scores. SUS describes perceived usability; it does not demonstrate task success or objective performance.

The memory-reliance item is summarized by its five response categories and, where useful, its mean on the 1-5 scale. Agreement indicates a perceived reduction compared with the respondent's usual paper-based process; it cannot establish a percentage reduction in memory demand.

### 6.3 AI-output quality and confidence

For transcription accuracy, retrieval relevance, and rubric-suggestion helpfulness, report response counts for Poor, Fair, Average, Good, Excellent, and N/A separately. N/A is excluded from summaries of rated responses. Confidence in scoring similarity is summarized on its 1-5 scale. These are subjective assessments, not measured transcription accuracy, retrieval precision, or inter-rater agreement. Respondent category provides context for interpreting domain-specific judgments.

### 6.4 Time estimates and objective comparisons

Optional timing answers are summarized as respondent estimates, separately for manual retrieval, automated retrieval, and score submission. Numeric estimates include their units and denominators; blank, N/A, qualitative, and ambiguous entries are reported separately rather than converted into assumed times. In particular, a response of `5` without a unit is not interpreted as seconds. The questionnaire does not specify a common start/end point for each timing response; estimates cannot establish the response-time or all-panelist submission targets.

Objective time-on-task comparisons use recorded start and end points for the relevant workflow. For the 50% search-time reduction objective, the comparison requires an unaided baseline and a system-assisted measurement under comparable tasks; the percentage reduction is `(baseline time - assisted time) / baseline time × 100`. For the two-minute submission objective, the interval is from the student's segment ending to the last panelist's successful submission. These objective comparisons are not established by optional UAT estimates alone.

### 6.5 Scoring and consolidation

Agreement with expert ground truth is assessed using paired scores for the same student and criterion from system-assisted evaluation and independent expert judgment, with Cohen's kappa and the scoring categories and weighting method reported. Perceived confidence is supplementary and cannot substitute for the paired comparison.

Score completeness and entry/tabulation accuracy are assessed against the applicable rubric and independently checked records, including the number of expected, submitted, missing, and incorrect entries. A present database record can support a completeness check but does not alone establish that the entered score was correct. Functional test outcomes are reported according to their recorded pass, partial, fail, blocked, or not-run status.

## 7. Objectives and Success Criteria

The following criteria are project targets drawn from the existing validation framework and requirements. They are not claims that the targets have already been met.

| Objective / evaluation question | Success criterion | Evidence and interpretation |
|---|---|---|
| Scoring agreement with expert judgment | Cohen's kappa **≥ 0.70**. | Matched independent expert and system-assisted scores for the same student and criterion. UAT confidence is descriptive only. |
| Rubric-aligned suggestions | **≤ 10%** unscored or incomplete applicable criteria. | Applicable criterion-level suggestion records and expected criteria; task-completion and helpfulness responses alone cannot establish this rate. |
| Memory demand | **≥ 30%** reduction compared with the paper-based process. | Comparable baseline and assisted workload measurements are required. The UAT memory item records perceived reduction but cannot calculate this percentage. |
| Score completeness and accuracy | **Zero missing entries** for completed sessions and **≤ 5%** score-entry or tabulation error rate. | Compare expected criterion/panelist entries with submitted and consolidated scores and an independent correctness reference. Summary-review ratings alone do not establish either target. |
| Document retrieval time | Relevant passages surfaced in **≤ 10 seconds** per query. | Objective timing from query initiation to relevant result display. UAT estimates are supporting perceptions, not proof of the threshold. |
| Document-search improvement | **≥ 50%** reduction in average search time compared with unaided manual search. | Comparable unaided and assisted search timings; the questionnaire does not collect an unaided baseline. |
| Score submission time | All panelists submit within **≤ 2 minutes** of a student's segment ending. | Segment-end time and successful submission time for every assigned panelist. A single respondent's estimate does not establish the all-panelist target. |
| Document indexing | Indexing completes within **≤ 60 seconds** for a file of **≤ 50 MB**; submitted documents are searchable before the defense. | Recorded document sizes, indexing timestamps/status, and retrieval checks for the relevant session. |
| Transcription latency | Live transcription latency **≤ 3 seconds**. | Recorded audio and transcript timestamps under a defined workload; perceived transcription accuracy does not measure latency. |
| Concurrent use | Support at least **10 simultaneous panelist sessions**. | A controlled concurrency test with workload, environment, outcomes, and error rates documented. |
| Summary availability | Summary report available within **≤ 30 seconds** after session close. | Recorded session-close and report-availability timestamps. |
| Overall usability and task experience | No numerical SUS or task-completion cutoff is specified in the available project criteria. | Report SUS scores, completion categories, ease, and barriers descriptively; do not infer a project pass threshold. |

Where the requisite evidence is absent or not comparable, the associated criterion is **not established**, rather than assumed to have passed or failed. The functional test report records seven pass and five partial case outcomes; its blocked or failed checks remain qualified by that report's environment and build limitations.

## 8. Reporting and Limitations

The final UAT dataset is complete at 12 responses. Findings are descriptive of this sample and simulated context. Its small size, uneven stakeholder representation, lack of a session-administrator respondent, subjective ratings, optional and approximate timing answers, and lack of an unaided-search baseline constrain broader conclusions.

UAT, MVP feedback, and technical test results are distinct evidence sources. The MVP feedback includes perspectives beyond direct UAT operators; it is not pooled into the UAT denominator. Functional tests evaluate specific cases in their recorded environments and do not by themselves establish all research or performance targets. No overall success claim is made for a numerical criterion without the corresponding objective evidence.

## References

- [PanelAssist Validation Framework](PanelAssist_Validation_Framework.docx.md)
- [Requirements Traceability Matrix: Embedded Matrix](SRS_embedded_matrix.md)
- [Software Test Document](filled%20STD.md)
- [Functional Test Results](Functional_Test_Results.md)
- [MVP Validation Findings and Refactoring Priorities](WORKING_MVP%20Validation%20Findings%20%26%20Refactoring%20Priorities.docx.md)
- PanelAssist User Acceptance Testing Questionnaire and the 12 responses supplied for this validation.
