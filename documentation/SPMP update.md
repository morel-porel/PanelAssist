# 

## **CEBU INSTITUTE OF TECHNOLOGY**

**UNIVERSITY**

COLLEGE OF COMPUTER STUDIES

# 

# 

## 

## 

# **Software Project Management Plan**

## *for*

## PanelAssist

**TABLE OF CONTENTS**

**[1\.  Overview	4](#overview)**

[1.1.  Project Summary	4](#heading=)

[1.1.1.  Purpose, scope and objectives	4](#heading=)

[1.1.2.  Assumptions and constraints	5](#heading=)

[1.1.3.  Project deliverables	6](#heading=)

[1.1.4.  Schedule and budget summary	7](#heading=)

[1.2.  Evolution of plan	7](#evolution-of-plan)

[**2\.  References	9**](#heading=)

[**3\.  Definitions	10**](#heading=)

[**4\.  Project organization	11**](#project-organization)

[4.1.  External structure	11](#heading=)

[4.2.  Internal structure	11](#heading=)

[4.3.  Roles and responsibilities	11](#heading=)

[**5\.  Managerial process plans	14**](#heading=)

[5.1.  Start-up plan	14](#heading=)

[5.1.1.  Estimation plan	14](#heading=)

[5.1.2.  Staffing plan	14](#heading=)

[5.1.3. Resource acquisition plan	14](#heading=)

[5.1.4. Project staff training plan	15](#heading=)

[5.2.  Work plan	16](#heading=)

[5.2.1.  Work activities	16](#heading=)

[5.2.2.  Schedule allocation	21](#heading=)

[5.2.3.  Resource allocation	22](#heading=)

[5.2.4.  Budget allocation	23](#heading=)

[5.3.  Control plan	23](#heading=)

[5.3.1. Requirements control plan	24](#heading=)

[5.3.2. Schedule control plan	24](#heading=)

[5.3.3. Budget control plan	24](#heading=)

[5.3.4. Quality control plan	24](#heading=)

[5.3.5. Reporting plan	24](#heading=)

[5.3.6. Metrics collection plan	25](#heading=)

[5.3.7  Risk management plan	25](#heading=)

[5.3.8  Project closeout plan	32](#heading=)

[6.1  Process Model	33](#heading=)

[6.2  Methods, tools, and techniques	33](#heading=)

[6.3  Infrastructure Plan	34](#heading=)

[6.3  Product Acceptance Plan	35](#heading=)

[7.1. Configuration management plan	36](#heading=)

[7.2. Verification and validation plan	36](#heading=)

[7.3. Documentation plan	36](#heading=)

[7.4. Quality assurance plan	37](#heading=)

[7.5. Reviews and audits	38](#heading=)

[7.6. Problem resolution plan	39](#heading=)

[7.7. Subcontractor management plan	40](#heading=)

[7.8. Process improvement plan	41](#heading=)

[8.0  Additional Plans	41](#heading=)

[8.1 Security and privacy plan	41](#8.1-security-and-privacy-plan)

[8.2 Installation and deployment plan	41](#8.2-installation-and-deployment-plan)

[8.3 User training plan	42](#8.3-user-training-plan)

[8.4 Maintenance and support plan	42](#8.4-maintenance-and-support-plan)

[8.5 Integration, data conversion, and system transition	42](#8.5-integration,-data-conversion,-and-system-transition)

1. # **Overview** {#overview}

   1. ## ***Project Summary***

### ***1.1.1.  Purpose, scope and objectives***

PanelAssist is a web-based assistive system for faculty panelists conducting academic capstone and thesis oral defenses at CIT-U. It reduces panelist cognitive load during live defenses by externalizing rubric criteria, generating advisory communication-score suggestions from live transcription, retrieving relevant passages from submitted project documents, and consolidating multi-panelist scores. PanelAssist never computes, displays, or suggests a final grade. All AI/NLP output (transcription, suggestions, retrieved passages, detected claims) is advisory, and panelists keep full override and dismissal authority at every decision point.

This project is the IT411 capstone deliverable for a five-member student team, developed across Capstone 1 (MVP) and Capstone 2 (validation, refinement, deployment). It is not integrated with any other ongoing institutional system.

**Scope** — in scope for Capstone 2\.

1. Delivered and merged (verify, document, and test only): Student Switcher with per-student state; criterion-library rubric with custom criteria and a one-criterion minimum (PR \#62); panelist-authored score reasoning (PR \#61); submission confirmation with consolidation shortcut; password visibility toggle (partial — 2 of 4 password fields); automated claim retrieval; DOCX indexing (backend); per-panelist credential rotation; CSV export and browser-print summary; live multi-panelist consolidation; session administration and readiness gate.  
2. Planned implementation, Weeks 4–7 (committed for the Oct 16 freeze, with Tier 2 if capacity allows — see §5.2.1): in-app navigation (in progress, being implemented separately); DOCX support in the document upload screen; finishing the password visibility toggle; closing the session-close access gap (panelist credentials rotated on close, with a replay test); migration, secret-key and test-baseline fixes; then, capacity permitting, AI-generated rationale for suggestions, responsive layout for the live grading screens, numbered claim references, transcript export, and an Edit Session page.  
3. Deployment and testing, Weeks 8–9: test plan, test cases, test reports, production deployment, functional/integration/system/acceptance testing, and usability testing.

	Deferred by team decision (October 15, 2026): optional or deferred document upload. The session 		readiness gate continues to require at least one indexed document before a session can start.

**Scope** — permanently out of scope for this project (not a future maybe). AES-256 encryption at rest for stored documents — descoped by team decision; current protection relies on session-scoped access control, credential rotation, and audit logging. Bisaya / code-switched ASR support — descoped by team decision; the system remains English-only. Document content-grading; panelist comments on the report; expanded claim detection for short/code-switched speech; floating document viewer; automated speaker diarization; native mobile applications; any automatic final-grade computation.

**Objectives and how satisfaction will be determined.**

| ID | Objective | Measure of success |
| :---- | :---- | :---- |
| G1 | Improve consistency of panelist evaluation of student communication skills | Cohen's Kappa ≥ 0.70 vs. expert ground truth; ≤ 10% unscored criteria per session |
| G2 | Reduce time to locate a supporting passage in a submitted document | Passages surfaced ≤ 10 s; ≥ 50% reduction in manual search time |
| G3 | Reduce score-entry errors through multi-panelist digital consolidation | ≤ 5% entry/tabulation error rate; zero missing entries per completed session |
| PM-1 | Validate the MVP with real users | ≥ 30 respondents, faculty as primary group |
| PM-2 | Deliver a feature-complete, deployed, tested system | Weeks 4–9 deliverables (§1.1.3) |

Satisfaction is determined following ISO 9241-11 (effectiveness, efficiency, satisfaction), operationalized through SUS, short-form TAM, a NASA-TLX memory item, task success rate and time-on-task, expert review of AI output, UAT scenarios, and GQM traceability from each SRS target to its metric.

Requirements reference. Official product requirements are in the Software Requirements Specification, PanelAssist v1.7, including its Requirements Traceability Matrix.

### ***1.1.2.  Assumptions and constraints***

***Assumptions***

* Faculty panelists and coordinators are available for validation and usability sessions during Weeks 5–9.  
* The defense or test venue has a stable internet connection and a modern desktop or laptop browser (Chrome, Firefox, Edge).  
* The deployed environments (production and development/staging) remain reachable for the duration of testing.  
* The five-member team can sustain the hours in §5.2.3 through Week 9\. 

***Constraints***

* Schedule: the course timeline fixes implementation at Weeks 4–7 and deployment/testing at Weeks 8–9. Half of that window is consumed by documentation refactoring, so roughly three implementation weeks remain (see §5.2.2).  
* Technology: React/Vite frontend; FastAPI, SQLAlchemy/Alembic, PostgreSQL backend; WebSockets; AssemblyAI streaming ASR (English only); spaCy scoring; Sentence-Transformers \+ FAISS retrieval.  
* Product rules (non-negotiable): the system never produces a final grade; all AI output is advisory; manual scoring and manual document query must work without ASR/NLP/retrieval; all access is session-scoped.  
* Interface scope: web only, designed for laptops and tablets. Mobile layout of the live grading screens is not yet supported.  
* Security: AES-256 encryption at rest is not implemented; document protection currently relies on session-scoped access control, credential rotation, and audit logging.  
* Budget: academic project with no external funding; costs are limited to hosting, domain, and third-party API usage.   
* Validation sample: 13 of 30 target responses collected so far, and the respondent mix includes non-faculty roles. Faculty-specific conclusions must be weighted accordingly.  
* Documentation integrity: no requirement may be documented as implemented unless it is merged to dev and verified (see risks R-01, R-02).

### ***1.1.3.  Project deliverables***

The items listed in this subsection comprise the project deliverables to be completed and provided throughout the remaining development, validation, testing, and deployment phases of the project.

• MVP validation deliverables

o MVP Validation Set consisting of the Google Form, validation framework PDF, response sheet, highlights PDF, and supporting Drive evidence folder — September 12, 2026

o Validation Results Consultation with the adviser to review findings before requirements refactoring — per booking schedule

• Updated project requirements and design documentation

o Updated SRS v1.7 with Requirements Traceability Matrix (RTM) — September 19, 2026 originally; revised date per adviser

o Updated Software Design Document (SDD) reflecting the refactored SRS — September 19, 2026 originally; revised date per adviser

o Updated Software Project Management Plan (SPMP) — September 19, 2026 originally; revised date per adviser

• System implementation deliverables

o Feature-complete system containing all Tier 1 and committed Tier 2 features, merged into the dev branch and deployed to the staging environment — End of Week 7, proposed October 17, 2026

o Implementation and Development Reports documenting features developed, merged, and verified for each sprint — at the end of each sprint, with final documentation at Week 7

o Updated system documentation, including synchronized SRS, SDD, RTM, and user guide — End of Week 7

• Software testing and validation deliverables

o Software Test Plan, Test Cases, and Test Reports — Weeks 8–9, with proposed drafts on October 24 and final documents on October 31, 2026

o Test Execution and Usability Test Results, including documented findings and remaining system gaps — Week 9, proposed October 31, 2026

• System deployment deliverable

o Production or pilot deployment of the completed system with the implemented features — Week 9, proposed October 24, 2026

o Production environment: panelassist.murielpacio.com

o Staging environment: panelassistdev.murielpacio.com

• Supporting project evidence and records

o Adviser consultation and validation meeting records

o Google Forms/Sheets/Drive evidence supporting MVP validation

o Embedded RTM maintained alongside the updated SRS

o Deployment and development records maintained throughout implementation

### ***1.1.4.  Schedule and budget summary***

| Milestone | Date (initiation / completion) |
| :---- | :---- |
| MVP Validation (Weeks 1–2) | Aug 31 – Sept 12, 2026 |
| Requirements and design refactoring (Week 3\) | Sept 14 – Sept 19, 2026 |
| SRS v1.7 \+ RTM, SDD, SPMP submitted | Sept 19, 2026 |
| Respondent recruitment to 30 and validation update | Sept 28 – Oct 10, 2026 |
| Implementation Sprint 1 (Tier 1\) | Sept 28 – Oct 10, 2026 (completion) |
| Implementation Sprint 2 / hardening (Tier 2\) | Oct 12 – Oct 17, 2026 (completion) |
| Feature freeze / staging deploy | Oct 16 – Oct 17, 2026 (completion) |
| Test Plan and Test Cases drafted (parallel with Sprint 2\) | Oct 17, 2026 (completion) |
| Deployment and system testing (Weeks 8–9)  | Oct 19, 2026 (initiation) |
| Usability testing and adviser/user feedback | Oct 19 – Oct 30, 2026 |
| Software Test Documents and results final  | Oct 31, 2026 (completion) |

*\[Table 1.1\] Schedule Allocation Plan*

**Budget**. No external funding. Recurring costs: ₱1,450/month for a DigitalOcean droplet (4 GiB RAM, 2 vCPUs, 80 GiB SSD disk, 4,000 GiB transfer) hosting both the production and staging environments, and ₱200/year for the murielpacio.com domain. Third-party APIs (AssemblyAI streaming ASR, Sentence-Transformers/FAISS, spaCy) are currently on free trial/credit tiers at no cost — this is a near-term risk if usage exceeds free limits (see risk R-10). All costs are covered by the team.

2. ## ***Evolution of plan*** {#evolution-of-plan}

The SPMP is revised at each course phase (validation, refactoring, implementation midpoint, deployment/testing) and whenever scope changes. Revisions are made in the shared Google Doc, tracked through its version history, and announced in the team channel. The Project Manager approves each revision. Documentation updates must pass the verification gate in risk R-01 before any feature is described as implemented.

| Version | Primary Author(s) | Description of Version | Date Expected |
| :---- | :---- | :---- | ----- |
| 1.7 | Pacio, M. | Capstone 2 update: verified scope status after MVP validation, WBS, deliverables, risks, roles, schedule | Sep. 25, 2026 |
| Next | Pacio, M. | Midpoint review at end of Week 6 (scope tier confirmation) | Oct 10, 2026 (proposed) |
| Next | Pacio, M. | Post-implementation update before testing | Oct 17, 2026 (proposed) |
| Next | Pacio, M. | Corrected frontend test suite status (37 automated tests); updated committed scope per Oct 15 decisions (DOCX upload fix in scope, optional upload deferred, navigation implemented separately); clarified ClickUp is on the free tier | October 15, 2026  |

*\[Table 1.2\] Evolution  Plan*

2. # **References**

\[1\] IEEE Std 1058-1998, IEEE Standard for Software Project Management Plans. 

\[2\] Karl E. Wiegers, Software Requirements, 2003, Microsoft Press. 

\[3\] Software Requirements Specification (SRS) for PanelAssist, v1.7, Sept 26, 2026, Pacio, M.; Leanda, J.L.; Lim, M.T.; Base, J.; Casas, E.M. — Google Doc. 

\[4\] Software Design Description (SDD) for PanelAssist, current revision, same authors — Google Doc. 

\[5\] PanelAssist Requirements Traceability Matrix, Google Sheet (Requirements Inventory \+ Traceability Matrix tabs). 

\[6\] PanelAssist Project Proposal, IT332 Capstone 1, Team Code 2526-sem2-it332. 

\[7\] PanelAssist MVP Validation Framework and Model, Sept 2026\. 

\[8\] PanelAssist MVP Validation Highlights, Sept 2026\. 

\[9\] ISO 9241-11:2018, Ergonomics of human-system interaction — Usability: Definitions and concepts.

3. # **Definitions** 

| Term | Definition |
| ----- | ----- |
| ASR | Automatic Speech Recognition |
| CIT-U | Cebu Institute of Technology – University |
| FAISS | Facebook AI Similarity Search (vector similarity search library used for document retrieval) |
| GQM | Goal–Question–Metric (evaluation method) |
| JWT | JSON Web Token |
| MVP | Minimum Viable Product |
| NASA-TLX | NASA Task Load Index (cognitive workload assessment instrument) |
| NLP | Natural Language Processing |
| NFR | Non-Functional Requirement |
| FR | Functional Requirement |
| PR | Pull Request |
| RTM | Requirements Traceability Matrix |
| SDD | Software Design Description |
| SPMP | Software Project Management Plan |
| SRS | Software Requirements Specification |
| SUS | System Usability Scale |
| TAM | Technology Acceptance Model |
| UAT | User Acceptance Testing |
| VM | Virtual Machine |
| WBS | Work Breakdown Structure |

4. # **Project organization** {#project-organization}

This clause of the SPMP shall identify interfaces to organizational entities external to the project; describe the project’s internal organizational structure; and define roles and responsibilities for the project.

1. ## ***External structure*** 

![][image1]

*Figure 1 Organization Diagram*

2. ## ***Internal structure*** 

The team has no formal sub-teams; all five members work across frontend, backend, and documentation as needed, with primary ownership assigned per module (see Table 4.3.1). Muriel Pacio holds the combined Project Manager / Tech Lead / DevOps role and is the single point of contact with the Adviser and Professor. Task tracking, assignment, and status are managed in ClickUp; the T1–T14 identifiers used elsewhere in project documentation are simply the team's own numbering for the current documentation-refactor task batch within ClickUp, not a separate tracking system. Code changes go through GitHub pull requests reviewed by at least one other member before merging to dev. There is no separate configuration management, quality assurance, or V\&V organization external to the team — these functions are performed by team members as described in §7.

## ***4.3.  Roles and responsibilities***

**Table 4.3.1 — Roles and responsibilities**

| Team member | SEM 1 (Capstone 1\) | SEM 2 (Capstone 2\) |
| ----- | ----- | ----- |
| Muriel Pacio | Project Manager and tech lead. Deployment (prod and staging), seed data, smoke tests; SRS/SDD edits | Project Manager, tech lead, DevOps. SPMP owner; adviser communication; deploy runbook and releases; final integration |
| John Luis Leanda | Backend developer. Upload endpoint verification, consolidation checks | Backend developer. API and migrations (Tier 1 backend items, Edit Session endpoint), revocation and secret fixes, schema reconciliation, load test support |
| Michelu Tia Lim | Frontend developer. Upload page, score submit bar; redrew SRS use-case and activity diagrams | Frontend developer and UI/UX. Navigation, responsive layout, optional-upload UI, DOCX upload fix; diagram updates |
| Elissa Mae Casas | Frontend developer. StudentSwitcher and dashboard; SDD component updates | Frontend developer and SDD owner. Password toggle completion, numbered claims, transcript export UI; SDD sync per sprint |
| Jascha Base | QA and validation. State-persistence validation; SDD data design; MVP validation instruments | QA, Validation and Requirements lead. Respondent recruitment, UAT/SUS analysis, Highlights v2, SRS/RTM sync, Test Plan, Test Cases, Test Reports |

**Table 4.3.2 — Responsibility by work activity** (R \= responsible, S \= support)

| WBS area | Pacio | Leanda | Lim | Casas | Base |
| ----- | ----- | ----- | ----- | ----- | ----- |
| 1.0 Project management | R |  |  |  | S |
| 2.0 MVP validation | S |  |  |  | R |
| 3.0 Requirements and design docs | S |  | S | R (SDD) | R (SRS/RTM) |
| 4.2 Tier 1 backend | S | R |  |  |  |
| 4.2 Tier 1 frontend |  |  | R | R |  |
| 4.3 Tier 2 features | S | R | R | R | S |
| 5.0 Hardening, security, load test | R | R |  |  | S |
| 6.0 Deployment and testing | R (deploy) | S | S | S | R (test docs) |
| 7.0 Documentation | S |  | S | R | R |
| 8.0 Closeout | R | S | S | S | S |

5. # **Managerial process plans**

This clause of the SPMP shall specify the project management processes for the project. This clause shall be consistent with the statement of project scope and shall include the project start-up plan, risk management plan, project work plan, project control plan, and project closeout plan.

1. ## ***Start-up plan***


   1. ### ***Estimation plan*** 

Schedule and effort estimates for Capstone 2 work are derived from: (1) the verified implementation status of all 13 MVP validation findings (§5.2.1, WBS 4.0), (2) the fixed course calendar (Weeks 1–9, per the Professor's published timeline), and (3) direct team-member estimation of remaining effort per ticket, tracked in ClickUp. There is no formal function-point or parametric estimation model in use, given the project's small size and fixed academic timeline — estimates are analogy-based, using the team's own Capstone 1 sprint velocity (the original two-day StudentSwitcher/document-upload sprint plan) as the reference point for similarly-scoped Capstone 2 tickets.

Re-estimation. If a ticket's actual effort diverges materially from its ClickUp estimate, the assignee flags it at the next team check-in (§5.3.5) and the Tier assignment (§5.2.1) is revisited — a Tier 1 item is never silently downgraded without team agreement, but a Tier 2 item may be cut to protect the Oct 16 freeze date.

2. ### ***Staffing plan*** 

| Name | Affiliation to project | Weeks 5–7 (implementation) | Weeks 8–9 (testing) |
| :---- | :---- | :---- | :---- |
| Muriel Pacio |  Student / team member | Full Time | Full Time |
| John Luis Leanda |  Student / team member | Full Time | Full Time |
| Michelu Tia Lim |  Student / team member | Full Time | Full Time |
| Elissa Mae Casas |  Student / team member | Full Time | Full Time |
| Jascha Base |  Student / team member | Full Time | Full Time |
| JasmineTulin | Adviser | Part Time | Part Time |

*\[Table 5.1.2\] Staff Plan*

### ***5.1.3. Resource acquisition plan*** 

All resources for this project are acquired directly by the team; there is no institutional procurement process. The Project Manager (Muriel Pacio) is responsible for all resource acquisition:

| Resource | Source | Cost | Acquired by |
| ----- | ----- | ----- | ----- |
| DigitalOcean droplet (4 GiB RAM, 2 vCPUs, 80 GiB SSD, 4,000 GiB transfer) | DigitalOcean | ₱1,450/month | Pacio, M. |
| Domain (murielpacio.com) | Domain registrar | ₱200/year | Pacio, M. |
| AssemblyAI (streaming ASR) | AssemblyAI | Free trial/credits (no cost currently) | Pacio, M. — monitor for quota exhaustion (risk R-10) |
| GitHub repository | GitHub (free tier) | No cost | Team |
| ClickUp | ClickUp (free tier) | No cost | Team |
| Google Workspace (Docs, Sheets, Forms, Drive) | Google | No cost (personal/student accounts) | Team |
| Development hardware | Personal laptops/desktops | No project cost | Each member |

No specialized testing facilities, printing services, or subcontracted resources are required for this project.

### ***5.1.4. Project staff training plan*** 

No formal training will be provided to project staff.

* **Technical skills.** The five members already worked in the same roles during Capstone 1 (Table 4.3.1, SEM 1), and the MVP was built and deployed on the same stack listed in §1.1.2. Capstone 2 extends that system.  
* **Domain knowledge.** The panelist-evaluation domain is covered through adviser consultations at each phase gate and through the faculty validation and usability sessions (§5.3.5, WBS 2.0, 6.5).  
* **Managerial skills.** Tracking, reviews, and reporting use tools the team already uses: ClickUp, GitHub pull requests, and Google Docs/Sheets.  
* **Skill gaps.** If a member is blocked on a ticket, they raise it at the weekly check-in (§5.3.5). The Project Manager reassigns or pairs the work, and a pull-request reviewer is assigned from the other members (review duty rotates, risk R-13).

| Item | Plan |
| :---- | :---- |
| Types of training | None |
| Personnel to be trained | 0 |
| Entry / exit criteria | Not applicable |
| Training method | Not applicable |

End-user (panelist) orientation is covered separately in §8.3.

2. ## ***Work plan*** 

   1. ### ***Work activities***

**Scope tiers**

* **Tier 1 — committed, Sprint 1\.** Highest validation priority, lowest effort, or needed for correctness.  
* **Tier 2 — committed if capacity allows, Sprint 2\.**  
* **Tier 3 — stretch or post-Capstone.** Recorded, not promised.

**Table 5.2.1 — WBS**

| WBS | Activity | Work products | Acceptance criteria | Status |
| ----- | ----- | ----- | ----- | ----- |
| **1.0** | **Project management** |  |  | Ongoing |
| 1.1 | SPMP maintenance | SPMP revisions | Revised at each phase gate | This revision |
| 1.2 | Adviser consultations and reporting | Meeting records | Each deliverable consulted before next phase | Ongoing |
| 1.3 | Risk register review | Updated §5.3.7 | Reviewed at every sprint review | Ongoing |
| **2.0** | **MVP validation** |  |  | In progress |
| 2.1 | Recruit respondents from 13 to ≥ 30 (faculty priority) | Google Sheet responses | ≥ 30 responses, roles identifiable | Not started |
| 2.2 | Validation Results Consultation | Consultation record | Held before further requirement changes | Done |
| 2.3 | Update Highlights with full dataset and UAT/SUS results | Highlights PDF v2 | Findings drawn from ≥ 30 responses | Not started |
| **3.0** | **Requirements and design refactoring** |  |  | Mostly done |
| 3.1 | Doc-vs-code verification (T1, T2) | Verification findings | Every finding has a status with file/PR evidence | Done |
| 3.2 | SRS v1.7 and RTM | SRS, RTM | No row states an unverified mechanism | Text done. RTM columns open |
| 3.3 | SDD update (T8–T11) | SDD | Text matches SRS. No "PDF generation" or "token blacklist" in design text | Text done. Diagram touch-ups open |
| 3.4 | SPMP update | This document | Scope matches Table 1.1.1 | This revision |
| **4.0** | **Implementation** |  |  | In progress |
| 4.1 | Delivered since Capstone 1 (verify only): Student Switcher; criterion-library rubric (PR \#62); score reasoning (PR \#61); submission confirmation (PR \#14/\#46); auto claim retrieval (PR \#50); credential rotation; CSV \+ print report; consolidation | Merged code | Behavior matches SRS v1.7; covered by UAT | Merged |
| 4.2 | \*\*Committed for the Oct 16 freeze:\*\* DOCX support in the upload screen (backend already supports DOCX); finish password visibility toggle (session join password and panelist access code); close the session-close access gap (rotate panelist credentials on close, reject closed-session access, add a replay test); add the missing score\_suggestions migration and verify migrations on a clean database; remove the "changeme" SECRET\_KEY default so the service refuses to start without a real secret; restore a clean 82-test backend baseline; multi-document end-to-end test; remove the stale render.yaml. In-app navigation is being implemented separately (in progress, partial). \*\*Deferred by decision (Oct 15):\*\* optional/deferred document upload. | Merged PRs, tests, SRS/SDD sync | Each item demonstrable on staging. Tests pass. Docs updated in same PR cycle | In progress |
| 4.3 | **Tier 2 (Sprint 2):** AI-generated rationale for score suggestions; responsive layout for live grading screens; numbered claim references; transcript export; Edit Session page (needs PUT/PATCH); panelist comments on report | Merged PRs | As above. Any new endpoint or table added to SDD and RTM | Not started |
| 4.4 | **Tier 3 (stretch / still possible):** document content-grading; floating document viewer; speaker diarization. Removed from Tier 3 — now permanently out of scope: Bisaya/code-switched ASR expansion (team decision) and AES-256 at rest (team decision) — both moved to the SRS's permanent Deferred list rather than a stretch possibility | Feasibility note per item | Only started if Tier 1–2 are done. Bisaya and AES-256 are not revisited this project unless a future team decides otherwise | Not started |
| **5.0** | **Integration and hardening (Week 7\)** |  |  | Not started |
| 5.1 | Regression pass across Modules 1–4 | Regression results | No open severity-1 defects |  |
| 5.2 | Security and reliability fixes: fail-fast SECRET\_KEY (no "changeme" fallback); CORS review; persistent FAISS storage on the real host | Config changes | Service refuses to start with a placeholder secret. Index survives redeploy |  |
| 5.3 | Load and concurrency test (NFR-P4) | Test report | Result recorded, pass or fail, not left "unverified" |  |
| **6.0** | **Deployment and system testing (Weeks 8–9)** |  |  | Not started |
| 6.1 | Test Plan | Test Plan | Maps to RTM rows and NFRs |  |
| 6.2 | Test Cases | Test Cases | One or more case per FR and NFR |  |
| 6.3 | Deploy to production/pilot | Deployed system | Prod runs the tagged release |  |
| 6.4 | Functional, integration, system, and acceptance testing, including the three residual gaps: two-panelist concurrent submission, forced retrieval outage, simultaneous second-panelist sessions | Test Execution Results | All cases executed and recorded |  |
| 6.5 | Usability testing with faculty | Usability Test Results | SUS/TAM/NASA-TLX and task metrics recorded |  |
| 6.6 | Test Reports | Test Reports | Failures traced to a defect or accepted limitation |  |
| **7.0** | **Documentation** |  |  | Ongoing |
| 7.1 | Sprint implementation reports | Reports | One per sprint |  |
| 7.2 | SRS/SDD/RTM sync after each merge batch | Updated docs | Verification gate (R-01) passed |  |
| **8.0** | **Closeout** | Final report, archived repo and documents, lessons learned, final demo | All deliverables in §1.1.3 submitted |  |

2. ### ***Schedule allocation***

| Week | Dates | Course phase | Project activities |
| ----- | ----- | ----- | ----- |
| 1–2 | Aug 31 – Sept 12 | MVP validation | Form, framework, responses (13 collected), highlights |
| 3 | Sept 14 – Sept 19 | Requirements and design refactoring | SRS, RTM, SDD, SPMP (due Sept 19, now late) |
| 4 | Sept 21 – Sept 26 | Implementation (started) | Doc verification, rubric merge, SRS/SDD edits; little feature work |
| 5 | Sept 28 – Oct 3 | Implementation | Submit late docs. Sprint 1 starts. Recruit respondents |
| 6 | Oct 5 – Oct 10 | Implementation | Sprint 1 ends Oct 10 (Tier 1 merged). Midpoint SPMP review. Respondents reach 30 |
| 7 | Oct 12 – Oct 17 | Implementation | Sprint 2 and hardening. Freeze Oct 16\. Staging deploy Oct 17\. Draft Test Plan and Cases in parallel |
| 8 | Oct 19 – Oct 24 | Deployment and testing | Production deploy. Functional, integration, system testing incl. residual gaps |
| 9 | Oct 26 – Oct 31 | Deployment and testing | Acceptance and usability testing. Test Reports, results, final docs |

**Critical path:** Tier 1 merge (Oct 10\) → feature freeze (Oct 16\) → staging deploy (Oct 17\) → test execution (Oct 19–24) → usability testing → Test Reports (Oct 31). Documentation submission is off this path but blocks the adviser's sign-off for scope changes.

**Concurrency:** respondent recruitment runs alongside Sprint 1\. Test Plan and Test Cases are drafted during Sprint 2\. SRS/SDD sync runs after each merge batch, not at the end.

**Schedule constraints:** the adviser consultation must precede further requirement changes. The course fixes the Week 7 and Week 9 boundaries. Faculty respondents are available only outside their class hours.

**Buffer and contingency:** a 2-day buffer sits before the freeze and before test-report submission. If Tier 1 slips past Oct 10, Tier 2 is dropped. The freeze date does not move.

**Milestone check for the adviser:** Sprint 1 done (Oct 10), freeze (Oct 16), test docs final (Oct 31).

### ***5.2.3.  Resource allocation***

**Personnel.** Five developers/students at 8 hours per week each, Weeks 5–9. Allocation by activity is in Table 4.3.2.

**Computing and infrastructure**

* Production and development/staging environments on separate subdomains (panelassist.murielpacio.com, panelassistdev.murielpacio.com).**VM \+ Caddy**   
* PostgreSQL database with Alembic migrations, and persistent storage for FAISS indexes.  
* Local development machines with Python venv (backend test suite: 82 tests) and Node (frontend).  
  **Software and services**

* GitHub repository with dev branch and pull-request review.  
* Google Workspace (Docs, Sheets, Forms, Drive) for documents, RTM, and validation data. Microsoft Teams for faculty communication. [draw.io](http://draw.io/) for diagrams.  
* AssemblyAI streaming ASR; spaCy; Sentence-Transformers; FAISS.   
  **Testing resources**

* Faculty respondents and coordinators for validation and usability sessions (target 30 total).  
* A quiet room with a working microphone for live-session test runs, and at least two devices for concurrent-panelist tests.  
* Demo session data: two-student seeded session and sample documents (PDF and DOCX).  
  **Administrative support:** adviser consultations at each phase gate.

### ***5.2.4.  Budget allocation***

| Work activity (WBS) | Resource | Monthly cost | Notes |
| ----- | ----- | ----- | ----- |
| 4.0–6.0 Implementation, hardening, testing | DigitalOcean droplet (prod \+ staging) | ₱1,450 | Ongoing through project completion |
| All | Domain (`murielpacio.com`) | \~₱17 (₱200/year, amortized) | Renews annually |
| 1.0–8.0 (ASR-dependent activities) | AssemblyAI streaming ASR | ₱0 (free trial/credits) | **Risk:** no budget currently allocated if free tier is exhausted before Week 9 — team should monitor usage and decide on a paid tier if needed |
| All other tools (GitHub, Google Workspace, ClickUp) | — | ₱0 | Free tiers sufficient for team size |
| **Total recurring** |  | **\~₱1,467/month** | Personnel costs are not budgeted — all work is unpaid student effort |

## ***5.3.  Control plan*** 

Control of requirements, schedule, and quality for this project is exercised through: ClickUp for task-level tracking and status; GitHub pull-request review for code changes; the risk register (§5.3.7) reviewed at each team check-in; and adviser sign-off required at each of the four course phase gates (MVP Validation, Requirements Refactoring, Implementation, Deployment/Testing) before the team proceeds to the next phase. There is no formal earned-value management system in use, given the project's scale; control is exercised through the Tier system (§5.2.1) and the risk register rather than budget/schedule variance tracking.

### ***5.3.1. Requirements control plan*** 

Requirements changes are controlled through the SRS Change History log (currently at v1.7) — every requirement change is dated, attributed to an author, and described. No requirement is documented as implemented unless it is verified merged to dev with file/PR evidence (risk R-01's verification gate applies to every future SRS revision, not just this one). The Requirements Traceability Matrix is the mechanism for assessing the impact of a requirements change on design components and test cases: any SRS change triggers a corresponding RTM row update before the change is considered complete. There is no formal change control board given the team's size; requirement changes are agreed on by the team and, where they affect scope materially, confirmed with the Adviser at the next phase gate.

### ***5.3.2. Schedule control plan*** 

The Project Manager maintains the schedule in ClickUp against the milestones in Table 1.1. Status is assessed at the team's regular check-in (§5.3.5); if a milestone is at risk, the team first attempts to protect it by cutting Tier 2/3 scope (§5.2.1) rather than moving the milestone date. A milestone date only moves with Adviser notification, following the same process already used for the Sept 19 SRS/SDD/SPMP deadline. The critical path (Tier 1 merge → feature freeze → staging deploy → test execution → usability testing → Test Reports, per §5.2.2) is the primary schedule-control focus; slips elsewhere are absorbed by the buffer before each milestone.

### ***5.3.3. Budget control plan*** 

Budget baseline. The baseline is the recurring cost in §5.2.4, about ₱1,467/month: the DigitalOcean droplet at ₱1,450/month plus the domain at ₱200/year, amortized. AssemblyAI, GitHub, ClickUp, and Google Workspace are at ₱0. Personnel effort is not budgeted (unpaid student work). The team covers all costs.

Measuring cost of work completed. No earned-value tracking is used. This is consistent with §5.3, which states control is exercised through the Tier system and the risk register. Cost is controlled by comparing actual charges against the §5.2.4 table.

Reporting interval. The Project Manager (Pacio, who holds the hosting and domain accounts, §5.1.3) reviews actual costs and third-party usage at the weekly check-in (§5.3.5). The review is also done at each phase gate.

### ***5.3.4. Quality control plan*** 

Quality control is exercised through: the backend automated test suite (currently 82 unit tests via Python's unittest, run before merging any backend PR); GitHub pull-request review (at least one other team member reviews before merge to dev); the doc-vs-code verification gate (risk R-01) applied before any SRS/SDD/SPMP update; and manual QA/UAT scenario testing during Weeks 8–9 against the RTM's test-case column. The frontend has an automated test suite (37 tests, run with npm test) that is run before merging any frontend pull request; frontend changes are also verified manually against the affected user flow before merge. No formal cost-of-quality tracking is used, given the project's scale; quality is controlled through test-pass status and reviewer sign-off rather than budget variance.

### ***5.3.5. Reporting plan*** 

Internal reporting. The team meets on a regular cadence (roughly weekly, same pattern used for Capstone 1 sprint preparation) to review ClickUp task status, blockers, and risk register changes. No fixed day/time is formally scheduled beyond this recurring pattern.

External reporting. The team meets with the Adviser only at phase gates (MVP Validation, Requirements Refactoring, Implementation, Deployment/Testing) rather than on a fixed recurring schedule — each phase-gate consultation reviews findings/decisions from the phase just completed and must be held before the next phase begins, per the course's required sequence. Reporting to the Professor occurs through scheduled course deliverable submissions and the final defense.

### ***5.3.6. Metrics collection plan*** 

The following metrics are collected and reviewed at each team check-in and phase gate:

| Metric | Source | Reviewed at |
| ----- | ----- | ----- |
| Ticket status (not started / in progress / merged) | ClickUp | Weekly check-in |
| Backend test pass rate | `unittest` suite output | Every PR, and before each phase gate |
| Open risk count by severity | Risk register (§5.3.7) | Weekly check-in |
| RTM row completeness (no unresolved "TBD") | RTM (Google Sheet) | Each SRS/SDD revision |
| MVP validation respondent count (target 30\) | Google Sheet responses | Weekly during recruitment |
| SRS/SDD/SPMP version currency | Change History logs | Each phase gate |

No effort-hours-per-developer tracking is performed, given the team's informal staffing model (§5.1.2).

 

### ***5.3.7  Risk management plan***

**Approach.** The Project Manager maintains one risk register (below). Risks are identified at the start of each phase and raised by any member at any time. Each risk is rated by Likelihood and Impact (High / Medium / Low) and has a named owner, a mitigation, and a trigger for contingency. The register is reviewed at every sprint review and at each SPMP revision. High-impact risks are checked weekly at the team meeting. Closed risks stay in the register, marked closed with the reason.

**Owner roles** (defined in §4.3): PM \= Project Manager / Tech Lead / DevOps; BE \= Backend; FE \= Frontend; QA \= QA, Validation and Requirements.

**Table 5.3.7 — Risk register**

| ID | Risk | L | I | Mitigation | Contingency / trigger | Owner | Status |
| ----- | ----- | ----- | ----- | ----- | ----- | ----- | ----- |
| **R-01** | **Documentation / code drift.** SRS and SDD described behavior that was not true of the code (auto-advance after submit, 4-criteria minimum, JWT blacklist, server-generated PDF, and a validation finding labeled "AI reasoning" that is panelist-authored) | High | High | Verification gate before every SRS/SDD/SPMP update: each claim about the system is checked against dev (file, PR, or test) and cited. Doc changes ship in the same PR cycle as the feature. Run a T1/T2-style check at each sprint end | Trigger: any reviewer finds a mismatch. Freeze doc submission until reconciled | QA | Open |
| **R-02** | **Unmerged branches mistaken for shipped features.** The rubric branch was documented before its merge was confirmed. feature/mvp-google-asr is still unmerged and only swaps ASR provider | Medium | High | Documents state merge status explicitly. Only merged-to-dev work is written as current. In-progress work is labeled "planned" with its branch name | Trigger: a doc cites a branch not on dev. Reword to "planned" | PM | Open |
| **R-03** | **Missed deadline / schedule compression.** SRS, SDD, SPMP were due Sept 19 and are late. Half of Weeks 4–7 has elapsed, leaving \~3 implementation weeks for 10 not-started findings | High | High | Tiered scope (Tier 1 committed, Tier 2 conditional, Tier 3 not promised). Feature freeze Oct 16\. Adviser updated at each phase gate. Build a 2-day buffer before every deliverable date. Drop Tier 2 items before moving freeze | Trigger: Tier 1 not merged by Oct 10 → cut Tier 2 to zero and move to testing prep | PM | Open |
| **R-04** | **Session-close revocation unverified.** NFR-S4 says credential rotation blocks old access; T2 found tokens live 480 min with no revocation mechanism | Medium | High | Write and run a replay test: close session, then reuse an old token on REST and WebSocket. Fix if it passes. Include as a UAT scenario | Trigger: old token accepted → treat as severity-1, fix before testing weeks, and correct NFR-S4 text if needed | BE | Open |
| **R-05** | **Insecure default secret.** SECRET\_KEY falls back to "changeme" if the env var is unset | Low | High | Remove the default and fail at startup when the secret is missing or a placeholder. Check both environments | Trigger: startup succeeds with placeholder → block release | BE | Open (deployed secret already replaced) |
| **R-06** | **Hosting / index persistence.** production and staging run on a DigitalOcean droplet (4 GiB / 2 vCPU / 80 GiB SSD / 4,000 GiB transfer, ₱1,450/mo) | Low | Medium | No action needed for index persistence. Residual concern: both prod and staging share one droplet (see R-12) | Trigger: n/a — closed | PM | Closed |
| **R-07** | **Schema drift.** score\_suggestions has a model but no matched migration. scoring\_reports and session\_events appear in the SDD but not in T2's table list | Medium | Medium | Run alembic upgrade head on a clean database and diff against the model list. Correct the SDD to real tables | Trigger: missing table on deploy → add migration before release | BE | Open |
| **R-08** | **Data privacy / document protection.** AES-256 formally descoped. Uploaded student documents are not encrypted at rest. Team decision: NFR-S1 (AES-256) is permanently descoped for this project | Low | Medium | Current controls remain: session-scoped access (document\_access\_gate), per-panelist credential rotation, audit logging. SRS §2.4 mitigation text corrected to remove the AES-256 claim; NFR-S1 stays in the SRS Deferred/Future Considerations list permanently. Disclose this limitation explicitly in the final Test Reports | Trigger: n/a — descoping is final unless a future team revisits it | PM | Closed |
| **R-09** | **Small, mixed validation sample.** 13 of 30 responses, several non-faculty roles. Findings could be over-generalized | High | Medium | Recruit to 30 with faculty priority. Report faculty-only subset separately. Label current results "preliminary" | Trigger: \< 30 by Oct 10 → report n and limits explicitly | QA | Open |
| **R-10** | **ASR limits and third-party dependency.** English-only AssemblyAI ASR — Bisaya/code-switched speech support is formally out of scope for Capstone 2 (team decision, not a resourcing gap). AssemblyAI is currently on a free trial/credit tier with no paid budget allocated — a quota exhaustion or provider change before Week 9 would stop live transcription with no fallback cost plan | High | High | Manual scoring and manual query remain fully usable without ASR (product rule). Microphone warning banner (NFR-R2) is merged. Bisaya support is removed from the SRS Deferred "maybe" framing and stated as permanently out of scope. New action: monitor AssemblyAI free-tier usage weekly starting Sprint 1; decide on a paid tier before Week 8 testing if the trial is close to exhausted | Trigger: ASR outage or quota cutoff during a session → continue manually and log the event; trigger: free tier below 20% remaining → team decides on paid plan | BE | Open |
| **R-11** | **Untested load and concurrency.** NFR-P4 was never load-tested. Two-panelist concurrent submission, forced retrieval outage, and simultaneous second-panelist sessions are unverified | Medium | High | Schedule these as explicit test cases in Weeks 8–9 (WBS 5.3, 6.4). Record results as pass/fail | Trigger: failure → log defect, fix or document as known limitation | QA | Open |
| **R-12** | **Single point of failure in deployment.** Infrastructure and domain are under one member's control | Medium | High | Document the deploy runbook and credentials handoff in the repo. A second member gets access and does one redeploy | Trigger: PM unavailable during testing → backup member deploys from runbook | PM | Open |
| **R-13** | **Team capacity.** Five students with other coursework and a compressed window | High | Medium | Ticket sizes kept small. Weekly check-in. Tier cuts before overtime. Rotate review duty | Trigger: two consecutive missed sprint commitments → cut scope | PM | Open |

**Carried over from SRS §2.4 (status update)**

| Risk | Status now | Note |
| ----- | ----- | ----- |
| ASR inaccuracy in poor acoustics | Open → see R-10 | Manual override always available |
| Unreliable internet at venue | Mitigated | MicrophoneWarningBanner merged (NFR-R2); manual scoring continues |
| Low faculty adoption | Monitoring | Validation was positive (all items 4.15–4.46 of 5, n \= 13), but sample is small (R-09) |
| Document upload / indexing failure | Open | Readiness gate still requires a document. Upload UI rejects .docx. Both are in Tier 1 |
| Data privacy / unauthorized access | Open → see R-08 | Mitigation text corrected (no encryption) |
| Incomplete consolidation after network drop | Mitigated | Live submission-count badge merged. NFR verified by direct testing |

**Closed risks**

| Risk | Closed because |
| ----- | ----- |
| Rubric limited to four fixed criteria | Criterion library and custom rubrics merged (PR \#62); minimum lowered to 1 |
| No session administration UI | FR-4.1 and admin pages merged |
| SECRET\_KEY placeholder in deployed environment | Replaced with a generated secret (B3). Residual code default tracked as R-05 |

### ***5.3.8  Project closeout plan***

Project closeout occurs at the end of Capstone 2, aligned to the course's final defense date (exact date to be confirmed against the course calendar). The closeout plan includes: archiving the final SRS, SDD, SPMP, RTM, and Test Documents in the shared Google Drive; tagging the final release branch in GitHub; a brief team post-mortem covering what validation/documentation lessons should carry into any future revision (notably risk R-01's documentation-drift finding); and a final report summarizing objectives achieved against the SMART goals in §1.1.1. No staff reassignment plan is needed, as all members are students completing the course.

**6.   Technical process plans** 

## ***6.1  Process Model***

The project follows an iterative, sprint-based process aligned to the course's phase structure rather than a formal named methodology (e.g., full Scrum or RUP). Each phase (Requirements Phase, Implementation Phase, Integration and Test Phase, Delivery Phase) maps to a course-mandated milestone:

* **Requirements Phase:** MVP validation and requirements refactoring (Weeks 1–3), producing the updated SRS/SDD/SPMP.  
* **Implementation Phase:** Tiered sprints (§5.2.1, WBS 4.0), Weeks 4–7, each ending with merged, tested code rather than a formal sprint ceremony.  
* **Integration and Test Phase:** hardening and regression (Week 7), then formal Test Plan/Cases/Reports execution (Weeks 8–9).  
* **Delivery Phase:** production deployment and final documentation, concluding at the course's final defense.

## ***6.2  Methods, tools, and techniques***

| Category | Methods and Techniques |
| ----- | ----- |
| Requirements elicitation | MVP validation survey (Google Forms), adviser and faculty consultations, GQM traceability from SRS targets to metrics |
| Formal specification | IEEE 830-style SRS with numbered functional/non-functional requirements and a Requirements Traceability Matrix |
| Design documentation | SDD with class, sequence, use-case, and activity diagrams (drawn in draw.io) |
| Development | Iterative, ticket-based sprints tracked in ClickUp; GitHub pull-request review before merge to `dev` |
| Testing | Backend: Python `unittest` (82 tests). Frontend: automated tests (npm test, 37 tests) plus manual verification of the affected flow. UAT scenario testing in Weeks 8–9 against the RTM |

| Category | Tools |
| ----- | ----- |
| Operating system (dev) | Windows / macOS (team laptops); Linux (DigitalOcean droplet, production) |
| Backend | Python, FastAPI, SQLAlchemy, Alembic (migrations), PostgreSQL |
| Frontend | React, Vite |
| Real-time transport | WebSockets |
| AI/ML services | AssemblyAI (streaming ASR), spaCy (NLP scoring), Sentence-Transformers \+ FAISS (semantic retrieval) |
| Version control | Git, GitHub (pull requests, code review) |
| Task tracking | ClickUp |
| Documentation | Google Docs, Google Sheets (RTM), Google Forms (validation) |
| Diagramming | draw.io |
| Deployment | DigitalOcean droplet (4 GiB / 2 vCPU / 80 GiB SSD / 4,000 GiB transfer), domain `murielpacio.com` |
| Communication | Microsoft Teams (faculty outreach), Discord (team messaging app)  |

*\[Table 6.3.1\] Methods and Techniques*

## ***6.3  Infrastructure Plan***

Production and staging run on a single DigitalOcean droplet (4 GiB RAM, 2 vCPUs, 80 GiB SSD, 4,000 GiB monthly transfer), hosting both panelassist.murielpacio.com (production) and panelassistdev.murielpacio.com (staging/development) on separate subdomains. PostgreSQL runs on the same droplet, with schema managed through Alembic migrations. The domain murielpacio.com is registered and renewed annually. Local development is performed on team members' own laptops using a Python virtual environment (backend) and Node (frontend); there is no shared development server beyond the DigitalOcean droplet itself.

Because both production and staging share one droplet, there is no separate staging infrastructure isolated from production risk — a resourcing or configuration issue on the droplet can affect both environments simultaneously. This single-point-of-failure condition is tracked as risk R-12.

## ***6.4  Product Acceptance Plan***

There is no external client or stakeholder acceptance step for this project. Product acceptance consists of: (1) Adviser sign-off at each phase gate, confirming the team may proceed to the next phase; and (2) Professor/panel evaluation at the final defense, which serves as the formal acceptance of the completed system against the course's grading criteria and the project's stated SMART objectives (§1.1.1). Acceptance is not contingent on a signed acceptance document from an external acquirer, as this is an academic capstone project rather than a contracted deliverable.

**7.  Supporting process plans** 

## ***7.1. Configuration management plan*** 

Source code is managed in a single GitHub repository with a dev integration branch; feature work happens on named branches (e.g., feature/criterion-based-rubric-redesign) and merges to dev only after at least one other team member's pull-request review. Documentation (SRS, SDD, SPMP, RTM) is managed as Google Docs/Sheets with built-in version history, and each document's own Change History table is the authoritative record of what changed, when, and why — consistent with the verification-gate requirement in risk R-01. There is no separate configuration management tool or change control board beyond GitHub's pull-request mechanism and the team's own review practice.

## ***7.2. Verification and validation plan*** 

**Traceability analysis.** The Requirements Traceability Matrix maps every FR/NFR to its SRS source, SDD design component, implementing module/component, and test case ID — verification consists of confirming this chain is unbroken and that no row references an unverified or unmerged mechanism.

**Evaluation.** MVP validation (ISO 9241-11 framework, §1.1.1) is the primary evaluation activity, supplemented by adviser and faculty consultation.

**Interface analysis.** API and WebSocket interfaces (documented in the SDD) are reviewed against the RTM's confirmed endpoint inventory whenever a new feature is merged, to catch drift such as the stale endpoint paths already found and corrected during the SRS/SDD refactor (e.g., /setup-status vs. /readiness).

**Testing.** Component testing: backend unittest suite, run per pull request. Integration testing: manual cross-module verification (e.g., document upload → indexing → retrieval) before each sprint's merge to dev. System testing: full end-to-end scenarios during Weeks 8–9, including the three previously-identified residual gaps (two-panelist concurrent submission, forced retrieval outage, simultaneous second-panelist sessions). Acceptance testing: Adviser and Professor review at phase gates and final defense, per §6.4 Product Acceptance Plan.

## ***7.3. Documentation plan*** 

All project documentation is authored and maintained in Google Docs/Sheets/Forms, with PDF export for formal course submission. The core document set is: SRS (with embedded RTM), SDD, SPMP (this document), MVP Validation Framework, MVP Validation Highlights, and Software Test Documents (Weeks 8–9). Each document carries its own version-numbered Change History table as the record of what changed and why. Documentation updates are produced in the same work cycle as the feature or finding that drives them (per risk R-01) rather than batched at the end of a phase, to avoid the documentation drift already identified and corrected in this revision.	

## ***7.4. Quality assurance plan*** 

Quality assurance is performed by team members, not by a separate QA organization (§4.2). Jascha Base holds the QA, Validation and Requirements lead role (Table 4.3.1). The QA lead checks documentation and test results. Code quality is enforced through pull-request review by all members.

| QA activity | Mechanism | Responsible | When |
| :---- | :---- | :---- | :---- |
| Documentation accuracy | Verification gate (R-01): each claim about the system is checked against `dev` with file, PR, or test evidence before any SRS/SDD/SPMP update | Base (QA lead), with document owners | Before every document revision and at each sprint end |
| Code quality | Pull-request review by at least one other member before merge to `dev`; backend `unittest` suite (82 tests) run before merging any backend PR | Author and reviewer | Every PR |
| Traceability | RTM: every FR/NFR maps to SRS source, SDD reference, implementing component, and test case ID. No row may cite an unverified or unmerged mechanism | Base | Each SRS/SDD revision |
| Product conformance | Test Plan and Test Cases map to RTM rows and NFRs. The product rules in §1.1.2 (no final grade, advisory AI output, manual fallback without ASR/NLP/retrieval, session-scoped access) are treated as test criteria | Base (test documents) | Weeks 8–9 |
| Release quality | Regression pass with no open severity-1 defects (WBS 5.1). Failures traced to a defect or accepted limitation (WBS 6.6) | Base, Pacio | Week 7 to Week 9 |
| Usability | SUS, TAM, NASA-TLX, and task metrics recorded (WBS 6.5) | Base | Weeks 8–9 |

**Relationship to other processes.**

* **Verification and validation** (§7.2) supplies the test and traceability evidence that QA reviews.  
* **Configuration management** (§7.1) supplies the controlled baseline: the `dev` branch and each document's Change History.  
* **Reviews and audits** (§7.5) are how QA activities are scheduled.  
* **Problem resolution** (§7.6) handles findings from all of the above.  
* **Risk management** (§5.3.7) records recurring quality problems as risks (R-01, R-02, R-11).  
* No separate system engineering or assessment function exists. The Project Manager performs integration and release.

## ***7.5. Reviews and audits***

| Review / audit | Type | Schedule | Participants | Method and record |
| :---- | :---- | :---- | :---- | :---- |
| Pull-request review | Developer peer review | Every PR to `dev` | Author \+ at least one other member | GitHub PR review. Review duty rotates (R-13) |
| Team check-in | Management progress review | Roughly weekly (§5.3.5) | All members | ClickUp status, blockers, risk register changes |
| Sprint review | Management progress review | Sprint 1 ends Oct 10\. Sprint 2 ends Oct 17, 2026 | All members | Risk register reviewed (§5.3.7). Tier status confirmed (§5.2.1) |
| SPMP midpoint review | Management review | Oct 10, 2026 (proposed, Table 1.2) | Pacio \+ team | Scope tier confirmation. Revision logged in Table 1.2 |
| Documentation verification audit | QA audit | Each sprint end and before any SRS/SDD/SPMP update | Base with document owners | Every system claim checked against `dev` with evidence (R-01) |
| Feature freeze review | Management review | Oct 16, 2026 | All members | Tier 1 merged. Tier 2 items cut if not done (R-03) |
| Phase-gate adviser review | Joint review with Adviser | Four gates: MVP Validation, Requirements Refactoring, Implementation, Deployment/Testing | Adviser \+ team | Consultation record. Must be held before the next phase begins (§5.3.5) |
| Test report review | QA review | By Oct 31, 2026 | Base, Pacio, team | Failures traced to a defect or accepted limitation (WBS 6.6) |
| Final defense | Acquirer-conducted evaluation | Course final defense date (to be confirmed) | Professor/panel | Formal acceptance (Product Acceptance Plan) |

**Resources.** GitHub (PR review), ClickUp (status), Google Docs/Sheets version history and Change History tables (document review), and Microsoft Teams and Discord (adviser, faculty, and team communication, §6.2).

**External agencies.** None approve or regulate any product of this project. Acceptance is by the Adviser at phase gates and the Professor/panel at the final defense.

## ***7.6. Problem resolution plan*** 

**Where problems are reported.** All problems are logged as ClickUp tasks. A problem is any defect found by PR review, a failed `unittest`, the regression pass, system, UAT, or usability testing, a documentation-vs-code mismatch (R-01), or adviser feedback.

**Procedure.**

| Step | Action | Responsible |
| :---- | :---- | :---- |
| 1\. Report | Any member logs the problem in ClickUp with its source, affected requirement or RTM row, and how to reproduce it | Any member |
| 2\. Analyze and prioritize | The Project Manager sets priority at the team check-in. Severity-1 problems are fixed first | Pacio |
| 3\. Assign | The task goes to the member who owns the affected module (Table 4.3.2) | Pacio |
| 4\. Resolve | Fix goes through a GitHub PR and review, then merge to `dev` (§7.1). Affected SRS/SDD/RTM text is updated in the same PR cycle (R-01) | Assignee, reviewer |
| 5\. Verify | The fix is re-tested by QA before the ClickUp task is closed | Base |
| 6\. Close or accept | The task is closed, or documented as a known limitation and disclosed in the Test Reports | Pacio, Base |

**Priority rules already in the plan.**

* A severity-1 problem is fixed before the testing weeks (R-04 trigger) and blocks the regression exit criterion (WBS 5.1).  
* A test failure is either fixed or documented as a known limitation (R-11, WBS 6.6).  
* A documentation mismatch freezes document submission until reconciled (R-01).  
* A repeated inability to close tickets triggers scope cuts (R-13).

**Roles.**

* **Development** fixes.  
* **Configuration management** (§7.1) controls the merge to `dev`.  
* **V\&V/QA** verifies and closes.  
* There is no change control board. The team agrees on changes, and material scope changes are confirmed with the Adviser at the next phase gate (§5.3.1).

**Effort reporting.** Effort hours are not tracked (§5.3.6). Rework is tracked through the count and status of defect tasks in ClickUp, reviewed at the weekly check-in (§5.3.6, ticket status metric).

## ***7.7. Subcontractor management plan*** 

No subcontractors will contribute work products to this project. All work is performed by the five team members (§5.1.2, §5.1.3), so no selection criteria, subcontract plans, or subcontractor points of contact apply.

Third-party services (AssemblyAI streaming ASR, spaCy, Sentence-Transformers, FAISS, DigitalOcean hosting) are used as tools and services, not as subcontracted work. Their risks are managed in §5.3.7 (R-10, R-12) and their costs in §5.1.3 and §5.3.3.

If a subcontractor is added, this SPMP will be revised (§1.2) before the subcontract begins.

## ***7.8. Process improvement plan*** 

At each phase gate and at project closeout (§5.3.8), the team records process lessons learned. The most significant lesson from this revision cycle is documented as risk R-01 (documentation/code drift) and R-02 (unmerged branches mistaken for shipped features) — the corrective process (a verification gate before any SRS/SDD/SPMP update) is itself the process improvement, and is expected to carry forward into any future revision of these documents, including for teams beyond this project if the verification-gate approach is shared with future capstone cohorts.

## ***8.0  Additional Plans***

#### ***8.1 Security and privacy plan***

---

 {#8.1-security-and-privacy-plan}

Security requirements are NFR-S1 to NFR-S5 in SRS v1.7. Implemented controls:

* **Session-scoped access.** Access to documents is limited to the session's authenticated panelists and Session Administrator (NFR-S2, `document_access_gate`).  
* **Credential rotation.** Per-panelist credentials are rotated on session close (NFR-S4). A replay test will verify that old tokens are rejected on REST and WebSocket (R-04).  
* **Audit logging.** Score submissions are logged with a UTC timestamp and the submitting panelist's identifier (NFR-S5).  
* **Transport encryption.** HTTPS with TLS 1.2 or higher (NFR-S3).

**Known limitation.** AES-256 encryption at rest (NFR-S1) is permanently out of scope by team decision, and stored documents are not encrypted (R-08). This limitation will be disclosed in the final Test Reports.

**Startup secret.** The service must refuse to start with a missing or placeholder `SECRET_KEY` (R-05, WBS 5.2).

**Test data.** Testing and usability sessions use sample documents only (PDF and DOCX) in the seeded demo session (§5.2.3). Real student project documents are not used.

#### ***8.2 Installation and deployment plan***

---

 {#8.2-installation-and-deployment-plan}

* **Environments.** Production is panelassist.murielpacio.com. Staging is panelassistdev.murielpacio.com. Both run on one DigitalOcean droplet (§6.3).  
* **Release.** Feature freeze is Oct 16\. Staging deploy is Oct 17\. Production deploy is Oct 19–24, running the tagged release (WBS 6.3).  
* **Schema.** Schema changes are applied through Alembic migrations, checked with `alembic upgrade head` on a clean database (R-07).  
* **Runbook.** Pacio documents the deploy runbook and credentials handoff in the repo. A second member does one redeploy from it (R-12).  
* **FAISS indexes.** Indexes must persist across redeploys (WBS 5.2).

#### ***8.3 User training plan***

---

 {#8.3-user-training-plan}

No formal end-user training is planned. The SRS (§2.3, §2.4 risks) states the interface must be usable with only a brief orientation session. A brief pre-defense orientation for panelists is recommended. A user guide is delivered by the end of Week 7 (§1.1.3). Whether users need the orientation is measured through the usability tests (WBS 6.5).

#### ***8.4 Maintenance and support plan***

---

 {#8.4-maintenance-and-support-plan}

Post-defense maintenance, hosting, and support are not decided at this revision. Through Week 9 the team maintains the system: problems are handled per §7.6, and hosting costs (₱1,450/month plus ₱200/year for the domain) are borne by the team. The decision on what happens to the deployed system after the final defense will be recorded at closeout (§5.3.8).

#### ***8.5 Integration, data conversion, and system transition***

---

 {#8.5-integration,-data-conversion,-and-system-transition}

Not applicable. PanelAssist is not integrated with any other institutional system (§1.1.1), and no data conversion is planned.

**9.  Plan Annexes**

The following annexes provide supporting project information, evidence, and detailed records referenced throughout this Software Project Management Plan. These materials are maintained separately to keep the main SPMP concise and are incorporated by reference where applicable.

**Annex A — Software Requirements Specification (SRS) and Requirements Traceability Matrix (RTM)**  
Contains the detailed functional and non-functional requirements for PanelAssist, including the Requirements Traceability Matrix used to trace requirements to system components and test cases.

**Annex B — Software Design Description (SDD)**  
Contains the detailed software architecture and design of PanelAssist, including system components, data design, interfaces, and supporting diagrams.

**Annex C — MVP Validation Documents**  
Contains the MVP Validation Framework and Model, validation questionnaire/forms, response records, validation highlights, and other supporting evidence gathered during MVP validation.

**Annex D — Project Schedule and Task Tracking Records**  
Contains detailed project activities, assignments, sprint/task records, and implementation progress maintained through ClickUp and related project records.

**Annex E — Implementation and Development Records**  
Contains sprint implementation reports, GitHub pull-request records, feature verification evidence, and development records used to verify implemented PanelAssist features.

**Annex F — Software Testing and Validation Documents**  
Contains the Software Test Plan, Test Cases, Test Execution Results, Test Reports, User Acceptance Testing (UAT) records, and usability-testing results produced during the testing phase.

**Annex G — Deployment and Configuration Records**  
Contains deployment procedures, environment configuration information, migration records, release information, and deployment evidence for the staging and production environments.

**Annex H — Adviser Consultation and Project Meeting Records**  
Contains adviser consultation records, project decisions, meeting notes, and other records supporting project management and scope decisions.

These annexes are maintained in the team's designated project repositories and shared documentation storage. Annexes that are still under development will be finalized according to the project schedule and updated as the SPMP evolves.

**10.  Index**

Alphabetical index of key terms, tools and standards used in this plan. Numbers refer to the section numbers of this SPMP in which the term appears.

**Term	Section(s)**

**A**

ASR	1.1.1, 1.1.2, 1.1.4, 3, 5.1.3, 5.2.1, 5.2.3, 5.2.4, 5.3.7, 6.2, 7.4, 7.7

AssemblyAI	1.1.2, 1.1.4, 5.1.3, 5.2.3, 5.2.4, 5.3.3, 5.3.7, 6.2, 7.7

**C**

Capstone 1	1.1.1, 2, 4.3, 5.1.1, 5.1.4, 5.2.1, 5.3.5

Capstone 2	1.1.1, 1.2, 4.3, 5.1.1, 5.1.4, 5.3.7, 5.3.8

CIT-U	1.1.1, 3

ClickUp	4.2, 5.1.1, 5.1.3, 5.1.4, 5.2.4, 5.3, 5.3.2, 5.3.3, 5.3.5, 5.3.6, 6.2, 7.5, 7.6, 9

Cohen’s Kappa	1.1.1

**F**

FAISS	1.1.2, 1.1.4, 3, 5.2.1, 5.2.3, 6.2, 7.7, 8.2

FastAPI	1.1.2, 6.2

FR	3, 5.2.1, 7.2, 7.4

**G**

GitHub	4.2, 5.1.3, 5.1.4, 5.2.3, 5.2.4, 5.3, 5.3.3, 5.3.4, 5.3.8, 6.2, 7.1, 7.5, 7.6, 9

GQM	1.1.1, 3, 6.2

**I**

ISO 9241-11	1.1.1, 2, 7.2

**J**

JWT	3, 5.3.7

**M**

MVP	1.1.1, 1.1.3, 1.1.4, 1.2, 2, 3, 4.3, 5.1.1, 5.1.4, 5.2.1, 5.2.2, 5.3, 5.3.5, 5.3.6, 6.1, 6.2, 7.2, 7.3, 7.5, 9

**N**

NASA-TLX	1.1.1, 3, 5.2.1, 7.4

NFR	3, 5.2.1, 5.3.7, 7.2, 7.4

NLP	1.1.1, 1.1.2, 3, 6.2, 7.4

**P**

PR	1.1.1, 3, 5.2.1, 5.3.1, 5.3.4, 5.3.6, 5.3.7, 7.4, 7.5, 7.6

**R**

React	1.1.2, 6.2

RTM	1.1.3, 1.1.4, 3, 4.3, 5.2.1, 5.2.2, 5.2.3, 5.3.1, 5.3.4, 5.3.6, 5.3.8, 6.2, 7.1, 7.2, 7.3, 7.4, 7.6, 9

**S**

SDD	1.1.3, 1.1.4, 2, 3, 4.3, 5.2.1, 5.2.2, 5.3.2, 5.3.4, 5.3.6, 5.3.7, 5.3.8, 6.1, 6.2, 7.1, 7.2, 7.3, 7.4, 7.5, 7.6, 7.8, 9

Sentence-Transformers	1.1.2, 1.1.4, 5.2.3, 6.2, 7.7

spaCy	1.1.2, 1.1.4, 5.2.3, 6.2, 7.7

SRS	1.1.1, 1.1.3, 1.1.4, 2, 4.3, 5.2.1, 5.2.2, 5.3.1, 5.3.2, 5.3.4, 5.3.6, 5.3.7, 5.3.8, 6.1, 6.2, 7.1, 7.2, 7.3, 7.4, 7.5, 7.6, 7.8, 8.1, 8.3, 9

Student Switcher	1.1.1, 5.2.1

SUS	1.1.1, 4.3, 5.2.1, 7.4

**T**

TAM	1.1.1, 5.2.1, 7.4

**U**

UAT	1.1.1, 4.3, 5.2.1, 5.3.4, 5.3.7, 6.2, 7.6, 9

**W**

WBS	1.2, 4.3, 5.1.1, 5.1.4, 5.2.1, 5.2.4, 5.3.7, 6.1, 7.4, 7.5, 7.6, 8.1, 8.2, 8.3

WebSocket	5.3.7, 7.2, 8.1

[image1]: <data:image/png;base64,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>