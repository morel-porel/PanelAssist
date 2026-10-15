# PanelAssist — Tech Lead Handover (v2)

**Audience:** the tech lead.
**Version:** v2, updated October 15, 2026, after the tech lead's own verification audit and after Muriel's decisions on the open questions.
**Replaces:** v1 (late September). Where v1 and this file disagree, this file wins.

**Evidence tags**
- **[VERIFIED]** — confirmed in the repo or running system by the tech lead on Oct 15.
- **[DOC]** — stated in a project document, not checked in code.
- **[DECISION]** — decided by Muriel.
- **[ASSUMED]** — inferred, needs confirmation.

**Dates that matter now:** feature freeze **Oct 16**. Deployment and system testing **Oct 19–24**. Usability testing through **Oct 30**. Test documents and results final **Oct 31**.

---

## 0. What changed since v1

| Change | Detail |
|---|---|
| Code state audited | The tech lead verified all 13 validation findings, the Tier 1 list and the 10 document-vs-code mismatches against `dev` (§7, §8) |
| Decisions made | DOCX upload UI will be fixed; optional upload deferred; multi-document treated as implemented; close-session lockout will be fixed in code, not by editing the SRS (§9) |
| New deliverable | **STD (Software Test Document)** — template received (§12) |
| Source documents staged | [VERIFIED] The SRS, SDD, SPMP, both RTM CSVs, and STD template are now present under `docs/` (§11) |
| SPMP error found | The SPMP says there is no automated frontend test suite. **There is one: 37 passing tests.** SPMP §5.3.4 and §6.2 must be corrected (§11) |
| Test baseline | Backend: 82 tests, 2 environmental errors (`python-docx` not installed in the audit interpreter). Frontend: 37 pass (§7.4) |
| Navigation | Reclassified from "not started" to **in progress (partial)** |

---

## 1. The 60-second version

PanelAssist is a web tool that helps faculty panelists during capstone and thesis oral defenses: rubric criteria on screen, live transcription, advisory communication-score suggestions, document passage retrieval, and multi-panelist score consolidation. **It never produces a final grade. All AI output is advisory and panelists can always override or dismiss it.**

State of play:
1. Capstone 1 MVP is deployed. Capstone 2 validation ran with **13 of a targeted 30** respondents and two adviser consultations.
2. The repository copies currently identify the documents as **SRS v1.7 by Base (September 26, 2026)**, **SDD v2.0 by Leanda (September 28, 2026)**, and **SPMP v1.1 published September 28, 2026**. The SPMP front matter does not identify a single document author. They were due Sept 19 and are late [VERIFIED].
3. **No product code has merged since the Sept 30 admin-pages merge.** The October commits were documentation only [VERIFIED].
4. Most validation findings are still not implemented. The freeze is tomorrow, so the plan now is **correctness first, features later** (§10).
5. The next documentation deliverable is the **STD**, which depends on the code being settled (§12).

---

## 2. People and roles

| Person | Role |
|---|---|
| Muriel Pacio | Project Manager, tech lead, DevOps. SPMP owner, adviser contact, deployments |
| John Luis Leanda | Backend |
| Michelu Tia Lim | Frontend, UI/UX, diagrams |
| Elissa Mae Casas | Frontend, SDD owner |
| Jascha Base | QA, validation, requirements; SRS/RTM owner |
| Jasmine Tulin | Adviser (phase gates only) |
| Ralph Laviste | Professor |

**[ASSUMED]** roles were inferred from SRS/SDD authorship. Work is tracked in **ClickUp**. Code goes through GitHub pull requests with at least one reviewer, merged to `dev`. "T1–T14" are just the numbers of the earlier documentation-refactor task batch.

---

## 3. Product constraints (non-negotiable)

1. Never compute, display or suggest a final grade.
2. All AI/NLP output is advisory, with full panelist override and dismissal.
3. Manual scoring and manual document query must work when ASR, NLP or retrieval is down.
4. All access is session-scoped. Cross-session leakage is a correctness failure.
5. Closing a session must lock panelists out. **This currently fails** (§8 item 1) and is being fixed.

---

## 4. Architecture and infrastructure

| Layer | Technology |
|---|---|
| Frontend | React + Vite, Zustand (`sessionStore.js`). `npm test` runs 37 tests |
| Backend | FastAPI, SQLAlchemy, Alembic, PostgreSQL. Alembic head: `e84b2d9c610a` |
| Real time | WebSockets (audio, transcript, suggestions, consolidation) |
| ASR | AssemblyAI streaming, English only |
| NLP | spaCy |
| Retrieval | Sentence-Transformers + FAISS |
| Auth | JWT, session-scoped, 480-minute expiry. Separate admin and panelist flows |
| Hosting | **DigitalOcean droplet**, 4 GiB / 2 vCPU / 80 GiB SSD / 4,000 GiB transfer, ₱1,450/month, behind Caddy |
| Domain | `murielpacio.com`, about ₱200/year |
| Environments | Production `https://panelassist.murielpacio.com`. Staging `https://panelassistdev.murielpacio.com` (HTTP 200 verified Oct 15). Same droplet |
| Cost | AssemblyAI on free credits, no paid budget |

`render.yaml` is still tracked in the repo and describes Render deployment. **Hosting is the droplet.** The file is misleading and should be removed.

---

## 5. How we got here (brief)

Capstone 1 panel feedback: automate speaker identification; tie document search into the product; add an end-of-session summary; extend document upload and file types; better transcription and Bisaya; document verification should judge substance; AI insight on rubric meaning; better UI/UX and feature cohesion.

Course sequence: validation (Weeks 1–2) → refactor SRS/SDD/RTM (Week 3) → implementation (Weeks 4–7) → deployment and testing (Weeks 8–9). Required order: Validation → Deliverables → **Validation Results Consultation** → Requirements Refactoring.

---

## 6. MVP validation results

**Framework:** ISO 9241-11, supported by SUS, short TAM, a NASA-TLX memory item, task success and time-on-task, expert review of AI output, UAT, and GQM.

**Sample:** 13 responses (7 Panelist, 2 Teacher/Coordinator, 1 Student Org Member, 1 Student, 1 Intern, 1 Electrical Estimator). Only 2 are clearly faculty. Most left the session code blank.

**Scores (1–5):** all items 4.15–4.46. Lowest were "scoring matches how I work" and "suggestions relevant to criteria" (both 4.15). UAT/SUS results are not analyzed anywhere yet.

**Priority findings:** (1) navigation, (2) rubric content-vs-delivery balance, (3) optional document upload, (4) AI explanation of scores, (5) mobile layout, (6) smaller items.

---

## 7. What the code actually does (verified Oct 15)

### 7.1 The 13 validation findings

| # | Finding | Status | Evidence |
|---|---|---|---|
| 1 | In-app navigation | **In progress (partial)** | Routes and some links exist (session → consolidation, consolidation → report). No shared nav on every page. `App.jsx` |
| 2 | Optional/deferred document upload | Not started | `_readiness()` requires at least one indexed document. `sessions.py` |
| 3 | Visible score reasoning | **Merged** | Panelist-authored `Score.reason`. No AI-generated rationale. `score.py`, `reports.py` |
| 4 | Responsive live grading | Not started | Login/admin pages are responsive. Live grading screen is not |
| 5 | Document content-grading | Not started | Retrieval returns passages only |
| 6 | Panelist comments on report | Not started | No model, endpoint or UI |
| 7 | Numbered claim references | Not started | `DocumentVerificationPanel.jsx` shows text, student, timestamp only |
| 8 | Submission-success confirmation | **Merged** | `ScoreConfirmationModal.jsx` with consolidation link |
| 9 | Transcript export | Not started | Report export is CSV of scores only |
| 10 | Floating document viewer | Not started | Passage cards only |
| 11 | Edit Session page | Not started | No session PUT/PATCH route |
| 12 | Expanded short/code-switched claim detection | Not started | `claim_detection.py` still uses minimum character/word thresholds |
| 13 | Password visibility toggle | **Merged, partial** | Present on admin password and session-login password. Missing on session join password and per-panelist access code |

### 7.2 Confirmed implementation facts

- **Student Switcher** (`StudentSwitcher.jsx`, inside `SessionDashboard.jsx`), shown only while a session is Active. No auto-advance after submit.
- **Per-student state** in `sessionStore.js`: `transcriptBuffersByStudent`, `scoreSuggestionsByStudent`, `overrideScoresByStudent`, `reasonDraftsByStudent`, `automaticClaimsByStudent`; `submittedScores` separate.
- **Rubric redesign** (merged, PR #62): `criterion_library.py` (10 standard criteria in "Presentation / Communication" and "Content / Defense Quality"), `list_criteria()`, server-side `resolve_selection()`. `criterion_library` table / `criterion.py` model, scoped by `created_by`, unique name per owner, allow-listed `scoring_strategy` (default `manual_only`). Endpoints `POST`/`GET /api/rubrics/criteria/library`; rubric creation accepts `selected_criteria`. **`MIN_RUBRIC_CRITERIA = 1` is deliberate.**
- **Documents:** backend supports `.pdf` and `.docx` (`document_indexing.py`). Schema, upload state, readiness display and frontend list all support multiple documents.
- **Automated claim retrieval:** active (`automatic_claim_retrieval.py`).
- **Reporting:** CSV export and browser print (`window.print()`). **No server-generated PDF.** `GET /api/reports/sessions/{session_id}/summary` (`reports.py`, `ReportPage.jsx`).
- **Readiness:** `GET /api/sessions/{id}/readiness`. No `/setup-status` route exists.
- **Notifications:** a dismissible status banner only.
- **Admin pages:** admin login, session setup, document upload, readiness, custom rubric selection are in `dev`.

### 7.3 Branch state

- `feature/criterion-based-rubric-redesign` — merged (PR #62).
- `feature/mvp-google-asr` — **unmerged.** Changes AssemblyAI integration, requirements, seed/demo files, adds a PDF fixture; hardcodes `en-US`. Does not deliver Bisaya or code-switching. Bisaya is out of scope, so **do not merge it.**
- `render.yaml` — still tracked; see §4.
- `CAPSTONE_2_GAPS.md` — present. Lists: speaker attribution, English-only ASR, evidence-grounded claims, document-set support, rationale, summary/report integration, testing.

### 7.4 Test baseline

| Suite | Result |
|---|---|
| Backend `python -m unittest discover -s tests -p "test_*.py"` | 82 run, **2 errors**: `ModuleNotFoundError: No module named 'docx'` in `test_docx_lifecycle.py`. Environmental: `requirements.txt` declares `python-docx==1.2.0`, not installed in the audit interpreter. The other 80 completed without reported failures. Earlier in the project, 82 passed once the dependency was installed |
| Frontend `npm test` | **37 pass** |
| Alembic `python -m alembic upgrade head` | Reached `e84b2d9c610a` on the configured PostgreSQL. **Not a clean-database check** |
| Staging | HTTP 200 only. **No authenticated workflow tested** |

A clean 82/82 backend run is required as evidence for the STD.

---

## 8. Document-vs-code mismatches (verified)

| # | Mismatch | Result | Required action |
|---|---|---|---|
| 1 | **Session-close revocation.** `POST /api/sessions/{id}/close` sets `status = "Closed"` but does not rotate credentials. REST authorization checks assignment and credential version, not session status. An old token still works | **Confirmed. Release blocker** | **Fix the code to match the SRS** (§9 D5). Add a replay test first |
| 2 | DOCX: backend accepts it, upload UI is PDF-only (`DocumentUploadPage.jsx`) | Confirmed | **Fix the UI** (§9 D1) |
| 3 | Multi-document UI | Mostly supported; no end-to-end browser check done | Treat as implemented; **verify end to end on staging** (§9 D4) |
| 4 | SRS constraint 8 says four rubric criteria | [DOC] unresolved | Update SRS (Base) |
| 5 | SRS §2.4 lists AES-256 as a mitigation | [DOC] unresolved; no AES-256 in code | Update SRS (Base) |
| 6 | Endpoint names | Code uses `/readiness` and `/api/reports/sessions/{id}/summary` | Check SRS and SDD use these names |
| 7 | `score_suggestions` has a model but no migration | **Confirmed** | Add migration; verify on a clean database |
| 8 | `scoring_reports` and `session_events` in SDD but not in models | **Confirmed absent** | Correct SDD (Casas), or add if genuinely needed (it isn't, per the verified code) |
| 9 | `SECRET_KEY = os.getenv("SECRET_KEY", "changeme")` in `security.py` | **Confirmed** | Fail at startup on missing or placeholder |
| 10 | Stale `render.yaml` | Confirmed | Delete |

---

## 9. Decisions

### Decided (Muriel, Oct 15)
| # | Decision | Consequence |
|---|---|---|
| D1 | **Fix the upload UI to accept `.docx`** | SRS Tx 2.1 stays as written. Add a DOCX upload test case |
| D2 | Tier 1 contents | Muriel delegated this. **Recommended set is in §10.** Confirm before the freeze |
| D3 | **Defer optional document upload** | Readiness gate keeps requiring a document. Confirm the SRS lists this as Deferred/planned, not current |
| D4 | **Treat multi-document support as implemented** | Must pass an end-to-end test on staging. If it fails it becomes a defect, not a doc change |
| D5 | **Close-session lockout is fixed in code so the SRS does not change** | Read NFR-S4's exact wording first and implement the mechanism it names (the SRS describes per-panelist credential rotation). Rotate or invalidate all session panelists' credentials on close, and also reject closed-session access in REST and WebSocket auth as defense in depth |
| — | AES-256 at rest | Descoped permanently |
| — | Bisaya / code-switched ASR | Out of scope; English only |
| — | Hosting | DigitalOcean droplet |
| — | `MIN_RUBRIC_CRITERIA = 1` | Deliberate |
| — | Training plan | None needed |
| — | Product acceptance | Adviser sign-off plus panel/professor evaluation at final defense |

### Still open
1. **Revised submission date** for SRS/SDD/SPMP and whether the adviser was told.
2. **Was the Validation Results Consultation held** before refactoring?
3. ClickUp plan (free or paid) and the team's day-to-day chat tool.
4. Confirm the §10 freeze list.

---

## 10. Scope: what "Tier 1" means and what goes into the freeze

**Tier 1 was the original committed list of six items**, drawn up from validation priority:
1. In-app navigation on every page
2. Optional / deferred document upload
3. DOCX upload UI fix
4. Finish the password visibility toggle
5. Session-close revocation replay test
6. Reconcile schema and endpoint drift

**The tech lead's assessment: all six cannot finish before the Oct 16 freeze.** With optional upload now deferred (D3) and DOCX decided (D1), the remaining work is a mix of correctness and polish.

### Recommended freeze scope (confirm, then execute in this order)

| Order | Item | Owner | Effort |
|---|---|---|---|
| 1 | Replay test for close-session, then the fix (D5) | Leanda; Base for the test | 0.5–1.5 d |
| 2 | Install `python-docx` in the test environment; rerun all 82 | Base | 0.25–0.5 d |
| 3 | `score_suggestions` migration; clean-database migration check | Leanda | 0.5–1 d |
| 4 | `SECRET_KEY` fail-fast | Leanda | 0.25 d |
| 5 | DOCX in upload picker and client validation (D1) | Lim | 0.5 d |
| 6 | Remaining password toggles (join password, panelist access code) | Lim | 0.25–0.5 d |
| 7 | Multi-document end-to-end test on staging (D4) | Base, Pacio | 0.5 d |
| 8 | Authenticated staging smoke test: login, manual scoring, manual query, consolidation, report CSV/print, closed-session lockout | Pacio, Base | 0.5–1 d |
| 9 | Delete `render.yaml` | Pacio | minutes |
| 10 | Navigation: add Home/Back links to pages lacking them (partial, best effort) | Lim, Casas | 0.5–1 d |

### Deferred (not in the freeze)
Optional upload (decided), full app-wide navigation component, and all of Tier 2 (AI rationale, responsive live grading, numbered claims, transcript export, Edit Session page, panelist report comments) and Tier 3 (content-grading, floating viewer, diarization).

**Rule for anything deferred or partial:** the SRS must list it as planned or deferred, never as current behavior, and the STD must list it under "Features not to be tested." Each cut item needs that check.

---

## 11. Document deliverables

| Deliverable | Status | Remaining work |
|---|---|---|
| MVP validation set | Drafted | Confirm submitted. Highlights v2 when responses reach 30 and UAT/SUS is analyzed |
| [SRS-PanelAssist(1).pdf](./SRS-PanelAssist(1).pdf) | v1.7, Base, September 26, 2026 [VERIFIED] | Fix mismatches 4 and 5. **RTM Traceability tab: 27 of 29 rows still say "TBD" in the SDD Reference column.** Fill from the current SDD, complete Priority / Status % / Owner, embed the RTM in the SRS |
| [SDD-PanelAssist (4).pdf](./SDD-PanelAssist%20(4).pdf) | v2.0, Leanda, September 28, 2026 [VERIFIED] | Remove or correct `scoring_reports` / `session_events`. Redraw diagrams still showing auto-advance or the four-criteria minimum |
| [PanelAssist_SPMP.pdf](./PanelAssist_SPMP.pdf) | v1.1, published September 28, 2026; no single author identified in the PDF front matter [VERIFIED] | **Correct frontend testing claims:** §5.3.4 and §6.2 say "no automated frontend test suite" but 37 tests exist. Also: add Pacio to the org chart, finish the Definitions rows, fix "Mediun" in R-08 (confirm these landed) |
| [PanelAssist_RTM_Requirements_Inventory.csv](./PanelAssist_RTM_Requirements_Inventory.csv) | [VERIFIED] Repository copy staged under `docs/` | Keep requirement status and implementation notes synchronized with verified code |
| [PanelAssist_RTM_Traceability_Matrix.csv](./PanelAssist_RTM_Traceability_Matrix.csv) | [VERIFIED] Repository copy staged under `docs/` | Fill the 27 unresolved SDD references and preserve the existing STD case IDs |
| Implementation / Development Reports | Not started | One per sprint |
| [STD TEMPLATE.doc.md](./STD%20TEMPLATE.doc.md) | [VERIFIED] Template staged under `docs/`; project-specific STD not started | §12 |
| Usability Test Results | Not started | SUS, TAM, NASA-TLX, task metrics |

---

## 12. STD (Software Test Document)

### 12.1 What the course requires
Test Plan, Test Cases, Test Reports, Test Execution Results, Usability Test Results, per the course timeline for Weeks 8–9. Per the SPMP, the Test Plan and Test Cases are due to be drafted by about **Oct 17**, with final test documents by **Oct 31**.

### 12.2 Template structure (as provided)

| Section | Heading |
|---|---|
| Front matter | Title page ("Software Test Document for [System Name]"), Change History, Table of Contents |
| **1. Introduction** | 1.1 System Overview · 1.2 Test Approach · 1.3 Definitions and Acronyms |
| **2. Test Plan** | 2.1 Features to be Tested · 2.2 Features not to be Tested · "3.3" Testing Tools and Environment |
| **3. Test Cases** | 3.n Case-n, each with 3.n.1 Purpose · 3.n.2 Inputs · 3.n.3 Expected Outputs & Pass/Fail Criteria · 3.n.4 Test Procedure |
| **Appendix (Test Logs)** | A.1 Log for Test n · A.2 Test Results · A.3 Incident Report |

**Template quirk:** "Testing Tools and Environment" is numbered **3.3** but sits under section 2, and the table of contents repeats it. It should be 2.3. Fix the numbering in the final document or ask the professor which to keep.

### 12.3 What I have not assumed
Nothing about the content of the test cases has been decided. The template gives headings only. The following must be established with the tech lead before writing, not guessed:

1. **The case list.** One or more cases per requirement, using the **IDs already in the RTM's "STD Reference" column** (for example `TC-1.1`). The tech lead should read the RTM Traceability CSV and report which IDs exist and which requirements have none. The STD must reuse those IDs so traceability holds.
2. **What is under test.** Only features verified merged to `dev` after the freeze. Anything deferred or descoped goes in 2.2.
3. **Environment for each case.** Local vs. staging vs. production, browsers, devices, accounts and seed data. Test accounts and credentials must be documented without exposing secrets.
4. **Test approach levels.** Unit (backend `unittest`, frontend `npm test`), integration, system, acceptance and usability. The SPMP §7.2 describes these.
5. **Pass/fail criteria per case.** They must be measurable. SRS NFR numbers (for example retrieval within 10 seconds, submission within 2 minutes, report within 30 seconds) should be used as written. If they can't be measured, the case says so.
6. **The three unverified scenarios** from validation: two-panelist concurrent submission timing, forced retrieval-outage behavior, and simultaneous second-panelist sessions. Plus NFR-P4 load testing, which has never been run.

### 12.4 Cases we already know must exist
These follow directly from verified findings and decisions, regardless of what else the STD contains:
- Close-session lockout: reuse an old token on REST and on the WebSocket after close. Expected rejection (REST error, WebSocket close code 1008).
- DOCX upload through the UI, indexing, then retrieval.
- Multi-document attach, index and retrieve, on staging.
- Manual scoring and manual document query with ASR/retrieval unavailable (product rule 3).
- Missing-criterion submission blocked and highlighted.
- Per-student state isolation when switching students; no auto-advance after submit.
- CSV export and browser-print report.
- Password visibility toggles on all four fields.
- Clean-database migration and startup refusal when `SECRET_KEY` is missing or a placeholder.

---

## 13. Verify before you trust this document

```bash
git fetch --all
git log --oneline origin/dev -30
git branch -r --merged origin/dev

cd backend
pip install -r requirements.txt
python -m unittest discover -s tests -p "test_*.py"     # expect 82 pass once python-docx is installed
python -m alembic upgrade head                          # then repeat against an EMPTY database
grep -rn "changeme" .
grep -rn "_readiness" .

cd ../frontend && npm test                               # expect 37 pass
grep -rn "\.pdf" src/                                    # upload restriction, expect .docx added after D1
```

---

## 14. Working agreements

1. **Verification gate.** Nothing is "implemented" unless merged to `dev` and seen in code, a test, or the running app.
2. **Docs ship with code.** Any change to an endpoint, table or visible behavior comes with the SRS requirement, SDD section and RTM row that need updating.
3. **Name mechanisms precisely.** "Credential rotation," "CSV plus browser print," "dismissible banner."
4. **Unmerged work is "planned,"** with its branch name.
5. **Faculty are the primary evaluators** for AI quality and scoring relevance.
6. **Advisory framing everywhere.**
7. **Report honest limits.** Validation is preliminary at n = 13.
8. **Don't commit, merge, push or deploy** without Muriel's go-ahead. Work on feature branches and open PRs.

---

## 15. Risk register (updated)

| ID | Risk | Rating (L/I) | Status |
|---|---|---|---|
| R-01 | Documentation / code drift | High / High | Open. The frontend-test error in the SPMP is a fresh example |
| R-02 | Unmerged branches mistaken for shipped | Med / High | Open. `feature/mvp-google-asr` is the live case |
| R-03 | Schedule compression, late deliverables | High / High | Open. Freeze is tomorrow; Tier 1 cannot finish in full |
| R-04 | Session-close revocation | Med / High | **Open, confirmed failing, release blocker** |
| R-05 | `SECRET_KEY` default `"changeme"` | Low / High | **Open, confirmed** |
| R-06 | Hosting / index persistence | Low / Med | Closed |
| R-07 | Schema drift | Med / Med | **Open, confirmed** (`score_suggestions`) |
| R-08 | Documents unencrypted | Low / Med | Closed (descoped) |
| R-09 | Small, mixed validation sample | High / Med | Open |
| R-10 | ASR limits, free-tier dependency | High / High | Open. Check AssemblyAI credit balance now |
| R-11 | Untested load and concurrency | Med / High | Open. Goes into the STD |
| R-12 | Single droplet, single operator | Med / High | Open |
| R-13 | Team capacity | High / Med | Open |

---

## 16. Next steps, in order

1. Muriel confirms the §10 freeze list and answers the open items in §9.
2. Leanda and Base: replay test, then the close-session fix (D5). Base installs `python-docx` and records a clean 82/82.
3. Leanda: migration for `score_suggestions`, `SECRET_KEY` fail-fast, clean-database check.
4. Lim: DOCX in the upload UI, remaining password toggles, then minimal navigation links.
5. Pacio and Base: multi-document end-to-end test and authenticated staging smoke test. Delete `render.yaml`.
6. **Freeze Oct 16.** Anything unfinished is listed as deferred in SRS and STD.
7. Tech lead reads the RTM Traceability CSV and reports the test-case ID list (§12.3 item 1).
8. Base and Casas: fix SRS mismatches 4 and 5, fill the RTM's SDD column, correct SDD tables, correct the SPMP frontend-testing claims.
9. STD drafting against the confirmed list, starting Oct 16–17. Execution Oct 19–24.

---

## 17. Glossary

ASR automatic speech recognition · FR/NFR functional / non-functional requirement · GQM Goal–Question–Metric · MVP minimum viable product · NASA-TLX NASA Task Load Index · RTM requirements traceability matrix · SDD software design description · SPMP software project management plan · SRS software requirements specification · STD software test document · SUS System Usability Scale · TAM Technology Acceptance Model · UAT user acceptance testing · WBS work breakdown structure
