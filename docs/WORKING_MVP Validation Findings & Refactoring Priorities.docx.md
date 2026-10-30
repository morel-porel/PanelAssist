### **MVP Validation Findings & Refactoring Priorities Form**

#### **Section 1 — Project Information**

1. **Team/Group Name: 2627-sem1-it411-01**  
2. **Project/System Title: PanelAssist**  
3. **Program / Section: BSIT IT411**   
4. **Team Members: Jascha Base, Elissa Mae Casas, John Luis Leanda, Michelu Lim, Muriel Pacio**  
5. **Adviser: Jasmine Tulin**  
6. **System URL / MVP Link: [https\://panelassistdev.murielpacio.com/](https://panelassistdev.murielpacio.com/)**  
7. **Date of MVP Validation: September 17–20, 2026**  
8. **Number of respondents/participants: 14**  
9. **Types of respondents involved**  
   * 8 Panelists, 2 Teacher/Coordinator, 1 Student Organization Member, 1 Student, 1 Intern, and 1 Electrical Estimator.

---

#### **Section 2 — MVP Validation Overview**

**1\. What was the primary purpose of your MVP validation?**

> The validation assessed whether PanelAssist’s defense workflow could help evaluators capture and review information, find supporting passages, and record criterion-level scores in support of the project’s measurable outcomes. Feedback was considered for its implications for requirements and design, rather than treating every comment as a bug or cosmetic request. Fourteen respondents participated, below the target of 30. The sample included two Teacher/Coordinator respondents, while the remaining respondents represented additional roles. Findings are descriptive and should be interpreted in light of the sample size and role mix.

**2\. What validation framework/model did your team use?**

* **Framework/model**: ISO 9241-11, supplemented by SUS, short TAM items, a NASA-TLX memory item, task success, time-on-task, expert review of AI output, UAT scenarios, and GQM.

* **Constructs/criteria evaluated**: effectiveness, efficiency, satisfaction, perceived usefulness/ease of use, task completion, time-on-task, evaluator workload, and perceived relevance of scoring suggestions.

* **Why appropriate**: The system supports time-sensitive evaluation work. Combining user-reported feedback with task observations and measurable system targets provides a broader view of effectiveness, efficiency, and satisfaction than a general satisfaction rating alone.

* **Questionnaire results:** The survey contained 11 rating items, each answered by 14 respondents on a 1–5 scale. Item means ranged from 4.07 to 4.43. These averages describe reported perceptions; they are not a standardized SUS score and do not establish measured task performance or scoring accuracy.

* **Important limitation:** The survey does not provide analyzed SUS or UAT scores, objective task-completion rates, or measured scoring agreement. The results are descriptive of this sample.

| Rating item | Mean / 5 |
| ----- | ----- |
| Scoring matches how I work | 4.14 |
| Evidence retrieval matches how I work | 4.21 |
| Reduced mental effort | 4.36 |
| Would make evaluation faster | 4.43 |
| Scoring suggestions relevant to criteria | 4.07 |
| Evidence retrieval helped find what I needed | 4.36 |
| Evidence returned without much delay | 4.43 |
| Consolidated summary felt reliable | 4.43 |
| Consolidated summary felt complete | 4.29 |
| Willing to use in an actual session | 4.43 |
| Would recommend to a colleague | 4.36 |

**3\. Briefly describe how the validation was conducted.**

Fourteen respondents across six role categories provided feedback, and all 14 indicated agreement to participate. Survey sessions took place September 17–20, 2026. Participants completed a guided walkthrough of the defense workflow and answered 11 rating items and open-ended questions. The walkthrough covered session login, student selection, document upload and indexing, transcription, manual and automated retrieval, scoring suggestions, score overrides and submission, student switching, and the consolidated summary. Consultation notes from Sir Arbasto and Ms. Barbaso provided additional system feedback. These sources capture perceptions and requested changes but do not establish numerical results for task completion, retrieval latency, transcription accuracy, scoring agreement, or usability.

#### Walkthrough procedure

1. **Join the session:** Each teacher logged in as a panelist using their own credentials; the team did not log in on their behalf.  
2. **Show the student switcher:** The team pointed out both seeded students and explained that the panelist manually selects the active speaker; the system does not automatically identify speakers. A teacher switched between students once.  
3. **Upload the document:** A teacher or administrator demo account uploaded the sample PDF. The group observed the upload and confirmed when indexing finished.  
4. **Start transcription:** A team member read the 30-second script as Student 1 while participants observed the live transcript.  
5. **Try manual document retrieval:** A teacher entered a query about the sample document. The team observed the returned passage and timed the query.  
6. **Observe automated claim detection:** The team continued reading the script and observed whether claim/evidence retrieval triggered. When it did not trigger during the short script, it was recorded as not triggered for that walkthrough.  
7. **Review scoring suggestions:** Participants observed the suggestion panel. Before viewing a suggestion, a teacher independently recorded a score for one criterion; the teacher then compared it with the suggestion.  
8. **Override a suggestion:** The teacher changed a suggested score and confirmed that the submitted score reflected the teacher's own decision.  
9. **Submit scores:** The team first attempted submission with one criterion blank and observed whether the missing criterion was blocked and highlighted. The teacher then completed the criterion and submitted scores; elapsed time from the end of the segment to submission was observed.  
10. **Switch to Student 2:** The teacher switched to the second student and repeated a brief scoring pass to check that student-specific state remained separate.  
11. **Review the consolidated summary:** Participants opened the consolidation dashboard, reviewed scores for both students, and were shown the CSV and printable/PDF export options.

The walkthrough procedure describes the activities and observations. Numerical outcomes for task completion, retrieval latency, transcription accuracy, scoring agreement, and usability were not established by the survey responses.

---

# **Section 3 — MVP Validation Findings**

### **Finding \#1 — Navigation and return paths were difficult to follow**

1. **What was learned:** Some participants could not readily find a way to return to a previous screen or the main workflow.  
2. **Evidence:** Five survey respondents raised navigation or return-path concerns: two Panelists, two Teacher/Coordinator respondents, and one Electrical Estimator. Comments referred to missing navigation buttons, difficulty returning from the report, and uncertainty about what to do next. Consultation notes also requested navigation buttons across pages, including the consolidation page.  
3. **Stakeholder types:** Panelists, Teacher/Coordinator respondents, Electrical Estimator, and consultation participants.  
4. **SMART objective/outcome affected:** Effective completion of core defense tasks; task completion and time-on-task.  
5. **Potential measurable outcome:** Core-task completion rate, navigation errors or backtracking, and time to complete each task.  
6. **Effect on objective:** Unclear return paths may interrupt scoring and review workflows or lead participants to rely on browser navigation. The survey captured these concerns but did not quantify task delays or failures.

---

### **Finding \#2 — Rubric balance between delivery and defense content**

1. **What was learned:** Feedback questioned whether the standard rubric placed too much emphasis on delivery or pacing relative to content and responses to questions.  
2. **Evidence:** One Panelist said the grading criteria focused on delivery/presentation and requested criteria for presentation content, answers to questions, and subject-specific evaluation. An Electrical Estimator also identified rubric criteria as an area for improvement. Consultation notes from Sir Arbasto and Ms. Barbaso called for reevaluating the standard rubric, balancing pacing against content, aligning it with commonly used rubric practices, and organizing standard criteria under presentation.  
3. **Stakeholder types:** Panelist, Electrical Estimator, and consultation participants.  
4. **SMART objective/outcome affected:** Appropriate coverage of defense-evaluation criteria and consistency of panelist scoring, including the project target of Cohen’s Kappa κ ≥ 0.70.  
5. **Potential measurable outcome:** Faculty-approved criterion coverage, scoring agreement with expert ground truth, and incomplete-criterion rate.  
6. **Effect on objective:** Criteria that do not represent the content and defense qualities faculty intend to assess may limit rubric coverage and scoring consistency. The scoring-match survey item averaged 4.14/5, with two respondents rating it 3/5. This is a perception measure, not a measure of agreement with expert scores.

---

### **Finding \#3 — Participants requested clearer reasoning for scoring suggestions**

1. **What was learned:** A Teacher/Coordinator requested an objective explanation for agent-synthesized ratings. Consultation notes also raised the need for reasoning on agent suggestions and panelist-entered scores, including reasoning in the consolidation view.  
2. **Evidence:** Nathaniel Arbasto, identified in the survey as a Teacher/Coordinator, requested an objective explanation of agent-synthesized ratings. The mean rating for suggestion relevance was 4.07/5, and three respondents rated it 3/5. Consultation notes also identified reasoning for both agent and panelist scores as desirable.  
3. **Stakeholder types:** Teacher/Coordinator and consultation participants.  
4. **SMART objective/outcome affected:** Panelist ability to assess and independently accept, change, or dismiss advisory scoring suggestions.  
5. **Potential measurable outcome:** Suggestion-relevance ratings, panelist ability to explain acceptance or override decisions, and agreement with expert ground truth.  
6. **Effect on objective:** Clear reasoning may help panelists judge suggestion relevance and understand score consolidation. The responses do not establish that adding explanations will improve scoring agreement. Explanations remain advisory and do not compute or suggest a final grade.

---

### **Finding \#4 — Participants requested that documents be uploadable after session start**

1. **What was learned:** Sir Arbasto and Ms. Barbaso suggested that documents be uploaded later when they are not ready before the session, so claims can be checked after the documents become available.  
2. **Evidence:** This request is recorded in the notes from the two consultations.  
3. **Stakeholder types:** Consultation participants.  
4. **SMART objective/outcome affected:** Availability of document evidence for claim verification and completion of the defense workflow when documents are not ready at session start.  
5. **Potential measurable outcome:** Session setup completion and successful claim verification after later document upload and indexing.  
6. **Effect on objective:** Requiring an indexed document before a session can begin may prevent use when the document is not ready. Allowing later upload would need a defined readiness state and a clear point at which claim verification becomes available. This was a consultation request, not a measured improvement.

---

### **Finding \#5 — Mobile interface usability needs attention**

1. **What was learned:** Two respondents raised concerns about using the system on a phone or mobile browser.  
2. **Evidence:** An Intern requested a phone-friendly UI. A Panelist said the interface appeared in desktop mode on mobile and could be harder to navigate.  
3. **Stakeholder types**: Intern and Panelist.  
4. **SMART objective/outcome affected**: Usability and successful completion of core tasks on supported devices.  
5. **Potential measurable outcome**: Task completion, navigation errors, and time-on-task on supported mobile devices and browsers.  
6. **Effect on objective**: A difficult mobile layout could make core tasks harder on those devices. The comments identify a concern but do not quantify its effect.

# **Section 4 — Potential Refactoring Priorities**

### **Refactoring Priority \#1 — Improve core workflow discoverability and return paths**

1. **Validation finding:** Finding \#1.  
2. **Improvement:** Provide clear navigation and return paths across administrator setup, panelist scoring, consolidation, and report viewing.  
3. **Type:** System process/workflow; functional requirement; interface design.  
4. **Current MVP approach:** The MVP provides routes and navigation links across key workflows, but respondents reported missing navigation and return buttons on some pages.  
5. **Proposed refactored approach:** Add consistent navigation and return paths to the main workflow pages, including consolidation and report views.  
6. **Why necessary:** Five survey respondents and consultation participants identified difficulty navigating between workflow pages.  
7. **Expected improvement:** Higher task success and fewer navigation errors, with reduced time-on-task.  
8. **Measurement:** Core-task completion rate, navigation errors or backtracking, and elapsed time per task.  
9. **Priority:** 🟠 Medium.

### **Refactoring Priority \#2 — Review standard rubric coverage and scoring consistency.**

1. **Validation finding:** Finding \#2.  
2. **Improvement:** Align standard rubric criteria with faculty assessment needs, including presentation content, answers to questions, and subject-specific defense quality as well as delivery.  
3. **Type:** Functional requirement; data/input design; evaluation method.  
4. **Current MVP approach:** The current design provides standard and custom criteria, including Presentation/Communication and Content/Defense Quality.  
5. **Proposed refactored approach:** Use a faculty-aligned standard rubric that balances delivery and content, follows commonly used rubric practices, and clearly groups its presentation criteria.  
6. **Why necessary:** Survey and consultation feedback questioned whether the standard criteria represented the qualities faculty intend to assess.  
7. **Expected improvement:** More complete coverage of defense-evaluation criteria and stronger alignment with faculty assessment practice.  
8. **Measurement:** Faculty review of criterion coverage, incomplete-criterion rate, and scoring agreement with expert ground truth, with Cohen’s Kappa **κ ≥ 0.70** as the project target.  
9. **Priority:** 🔴 High.

### **Refactoring Priority \#3 — Make scoring reasoning clear while keeping scores advisory.**

1. **Validation finding:** Finding \#3.  
2. **Improvement:** Provide objective reasoning for agent-generated scoring suggestions and retain panelist-entered reasoning for manual scoring and consolidation.  
3. **Type:** Functional requirement; algorithm/method; interface design.  
4. **Current MVP approach:** Suggestions are advisory and panelists may override them. The system has panelist-authored reasons; this is different from an AI-generated explanation.  
5. **Proposed refactored approach:** Show the basis for advisory agent suggestions and panelist-entered scores, including relevant score reasoning on the consolidation view. Panelists remain responsible for accepting, changing, or dismissing suggestions.  
6. **Why necessary:** A Teacher/Coordinator and consultation participants requested clearer reasoning for agent and panelist scores.  
7. **Expected improvement:** Greater transparency when reviewing suggestions and consolidated scoring decisions.  
8. **Measurement:** Suggestion-relevance ratings, panelist review/override decisions, and scoring agreement with expert ground truth.  
9. **Priority:** 🟠 Medium.

### **Refactoring Priority \#4 — Support document upload after session start**

1. **Validation finding:** Finding \#4.  
2. **Improvement:** Allow project documents to be uploaded after a session begins when they are not ready beforehand.  
3. **Type:** Functional requirement; system process/workflow; data/input and output.  
4. **Current MVP approach:** Document readiness is required before session use; claim verification relies on documents that have been uploaded and indexed.  
5. **Proposed refactored approach:** Support later document upload and indexing, then make claim verification available when the document is ready.  
6. **Why necessary:** Sir Arbasto and Ms. Barbaso requested that documents be uploadable later so claims can be checked once the documents are available.  
7. **Expected improvement:** Fewer session setup delays when project documents are not ready before the defense, with claim verification available after indexing.  
8. **Measurement:** Session setup completion and successful claim verification after later upload and indexing.  
9. **Priority:** 🟠 Medium (deferred pending a scope decision).

### **Refactoring Priority \#5 — Improve mobile interface usability**

1. **Validation finding:** Finding \#5.  
2. **Improvement:** Make core PanelAssist workflows usable on supported phones and mobile browsers.  
3. **Type:** Usability; interface design; non-functional requirement.  
4. **Current MVP approach:** Respondents reported that the interface appeared in desktop mode on mobile and was harder to navigate.  
5. **Proposed refactored approach:** Provide responsive layouts for supported mobile screen sizes and preserve access to core scoring and review controls.  
6. **Why necessary:** An Intern and a Panelist raised concerns about using the system on a phone or mobile browser.  
7. **Expected improvement:** Easier completion of core evaluation tasks on supported mobile devices.  
8. **Measurement:** Task completion, navigation errors, and time-on-task on supported mobile devices and browsers.  
9. **Priority:** 🟠 Medium.

---

# **Section 5 — Refactoring Summary Matrix**

| \# | Validation finding | Evidence | SMART objective / outcome affected | Proposed refactoring | Expected improvement | Priority |
| ----- | ----- | ----- | ----- | ----- | ----- | ----- |
| 1 | Navigation and return paths were difficult to follow | Five respondents: two Panelists, two Teacher/Coordinator respondents, and one Electrical Estimator; consultation notes requested navigation across pages, including consolidation | Core-task completion and time-on-task | Add consistent navigation and return paths across core workflows | Higher task completion; fewer navigation errors/backtracking; lower task time | Medium |
| 2 | Rubric balance between delivery and defense content | One Panelist’s specific comment, one general rubric comment from an Electrical Estimator, and consultation feedback from Sir Arbasto and Ms. Barbaso | Criterion coverage and scoring consistency; κ ≥0.70 target | Align standard criteria with content, answers to questions, delivery, and common rubric practices | Better alignment with faculty assessment needs; potential improvement in scoring agreement | High |
| 3 | Participants requested clearer scoring reasoning | Nathaniel Arbasto, Teacher/Coordinator; suggestion relevance mean 4.07/5, with three ratings of 3/5; consultation notes also raised reasoning for agent and panelist scores | Reviewability of advisory suggestions and panelist decisions | Show objective agent reasoning and panelist-entered reasoning, including in consolidation | Greater transparency when reviewing suggestions and consolidated scoring decisions | Medium |
| 4 | Documents should be uploadable later for claim verification | Consultation notes from Sir Arbasto and Ms. Barbaso | Document-evidence availability and claim-verification workflow | Support later upload and indexing, with claim verification available after indexing | Fewer setup delays when documents are not ready before the session | Medium; scope decision |
| 5 | Mobile interface usability needs attention | One Intern and one Panelist raised phone/mobile usability concerns | Core-task usability on supported devices | Provide responsive layouts for supported mobile devices and browsers | Easier task completion and fewer navigation errors on supported devices | Medium |

---

# **Section 6 — Items That Are NOT Refactoring Priorities**

### **Did your validation identify any of the following?**

| Item | Identified? | Action |
| ----- | ----- | ----- |
| Bugs/errors | Yes — the consultation notes report a microphone flaw; the specific behavior was not described. | The microphone issue is recorded as a reported defect; no failure details or retest outcome were provided. |
| Minor UI/UX issues | Yes — navigation/return paths, mobile layout, password visibility, and a floating document viewer were raised. | These are usability and interface requests; no mobile usability measurements were reported. |
| Missing original requirement | No specific omission of an existing approved requirement was established by this feedback. | Requests included session editing, later document upload, report comments, transcript export, and score-submission confirmation; these are additional or expanded capabilities. |
| Missing essential functional requirement | Potentially — later document upload and subsequent claim verification were requested. | This request affects document readiness and the claim-verification workflow; its essentiality was not established by the feedback. |
| Missing non-functional requirement | Potentially — mobile usability and microphone behavior were raised without measurable quality thresholds. | The feedback identifies device-usability and microphone-reliability concerns but gives no quantitative thresholds. |
| New feature unrelated to SMART objectives | Potentially — multiple additional features were requested. | Requests included automated scoring for custom rubrics, document-content grading, a floating document viewer, meeting-minutes-style summaries, numbered claim references, student score-submission confirmation, transcript export, and additional transcription languages. Their relationship to the stated measurable objectives was not established in the feedback; additional languages are outside the current English-only scope. |
| Improvement to measurable outcome | Yes — rubric alignment, scoring-suggestion relevance, navigation, and mobile usability were identified. | Survey ratings and comments describe perceptions; task performance and scoring-agreement improvements were not measured. |
| Change in system approach/design | Yes — standard-rubric balance, later document upload, navigation, and scoring reasoning were discussed. | These requests imply potential changes to rubric configuration, readiness workflow, navigation, and score presentation. |
| Improvement in accuracy/efficiency/effectiveness/performance | Potentially — claims coverage, scoring consistency, and task efficiency were raised. | No post-change improvement or objective performance result was reported. |

---

# **Section 7 — Final Team Reflection**

### 1\. Most important learning

The 14 survey responses were generally positive, with rating-item means from 4.07 to 4.43 out of 5. Respondents also identified navigation, rubric coverage, scoring-suggestion relevance, and mobile usability as areas for attention. Consultation notes added requests for later document upload and claim verification, clearer score reasoning, and additional workflow and reporting features.

### 2\. Most important change to consider

The most directly supported priorities are improving standard-rubric alignment with faculty assessment needs, clarifying reasoning for agent and panelist scores, and providing clear navigation and return paths. Consultation participants also requested later document upload for claim verification.

### 3\. How changes may support the objectives

Improved rubric coverage and clearer advisory reasoning may support consistent, reviewable panelist scoring. Clear navigation, mobile usability, and later access to document evidence may support completion of defense tasks. The survey captures perceptions and requests; it does not demonstrate that these outcomes have improved.

### 4\. Documents requiring updates after approval

* SRS  
* SDD  
* SPMP  
* RTM  
* STD and validation instruments/test procedures

---

## **Final Declaration**

> **We certify that the findings and proposed refactoring priorities submitted in this form are based on actual MVP validation feedback gathered from our identified stakeholders/users. We understand that the proposed refactoring must be justified in relation to our project's SMART objectives and measurable outcomes.**

**Team Lead:** Muriel Pacio  
**Date:** October 17, 2026
