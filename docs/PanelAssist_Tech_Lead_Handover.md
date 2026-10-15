# PanelAssist — Tech Lead Handover

**Audience:** the tech lead, returning after time away from the project.
**Reflects:** project documents and ticket results as last reviewed in late September 2026 (SRS v1.7, current SDD, SPMP draft, RTM CSVs, T1–T14 results).
**Read this first:** the schedule in this document has been moving. Sprint 1 was planned to end **Oct 10** and the feature freeze is **Oct 16**. Everything marked "not started" below must be **re-verified against `dev`** before you rely on it (commands in §12).

**Evidence tags used throughout**
- **[VERIFIED]** — confirmed directly in the repo by the T1/T2 verification passes.
- **[DOC]** — stated in a project document, not independently checked in code.
- **[ASSUMED]** — inferred, needs confirmation.

---

## 1. The 60-second version

PanelAssist is a web tool that helps faculty panelists during capstone/thesis oral defenses. It shows rubric criteria, transcribes speech live, suggests communication scores, retrieves relevant passages from uploaded project documents, and consolidates every panelist's scores. **It never produces a final grade. Every AI output is advisory and panelists can override or dismiss it.**

Where we are:
1. Capstone 1 ended with a roughly 60% MVP, deployed and live.
2. MVP validation ran with **13 of a targeted 30** respondents plus two adviser consultations.
3. Validation exposed many gaps between what the **documents claimed** and what the **code actually does**. We rewrote the SRS, SDD and SPMP to match verified reality.
4. **Ten of the thirteen validation findings are not implemented yet.** Implementation Weeks 4–7 are the window to fix the highest-priority ones.
5. Deployment and testing (Weeks 8–9) follow, ending around **Oct 31**.

Your most important job: **keep the code, the documents and the plan telling the same story.** That mismatch is the single biggest problem the project has had (risk R-01).

---

## 2. People, roles, and reporting line

| Person | Role (Capstone 2) |
|---|---|
| Muriel Pacio | Project Manager, tech lead, DevOps. Owns the SPMP, adviser contact, deployments |
| John Luis Leanda | Backend developer |
| Michelu Tia Lim | Frontend developer and UI/UX; diagrams |
| Elissa Mae Casas | Frontend developer; SDD owner |
| Jascha Base | QA, validation and requirements lead; SRS/RTM owner; owns the validation instruments |
| Jasmine Tulin | Capstone adviser (consulted at phase gates only, not weekly) |
| Ralph Laviste | Professor (sets deliverables, evaluates at milestones and final defense) |

**[ASSUMED]** the role split above was inferred from SRS/SDD authorship and the Capstone 1 sprint plan. Confirm with the team.

**Reporting line:** Professor → Adviser → five-person team.
**Process rules:** work is tracked in **ClickUp**. Code goes through **GitHub pull requests**, reviewed by at least one other member, then merges to `dev`. The "T1–T14" labels are just the numbering of the current documentation-refactor batch, not a separate tracking system.

---

## 3. Product constraints that must never be broken

These are non-negotiable and shape every feature and test:

1. The system never computes, displays or suggests a final grade.
2. All AI/NLP output is advisory: transcription, score suggestions, retrieved passages, auto-detected claims. Panelists keep full override and dismissal authority.
3. Manual scoring and manual document query must work even if ASR, NLP or retrieval is down.
4. All access is session-scoped. Cross-session data leakage is a correctness failure, not just a security concern.
5. Closing a session must lock panelists out (this is **not yet verified**, see §8 and R-04).

---

## 4. Architecture and infrastructure

| Layer | Technology |
|---|---|
| Frontend | React + Vite (static build), Zustand store (`sessionStore.js`) |
| Backend | FastAPI (Python), SQLAlchemy, Alembic, PostgreSQL |
| Real time | WebSockets: audio streaming, transcript delivery, score-suggestion push, consolidation updates |
| ASR | AssemblyAI streaming, **English only** |
| NLP scoring | spaCy-based linguistic feature analysis |
| Retrieval | Sentence-Transformers embeddings + FAISS |
| Auth | JWT, session-scoped. Admin and panelist are separate login flows |
| Hosting | **DigitalOcean droplet**: 4 GiB RAM, 2 vCPU, 80 GiB SSD, 4,000 GiB transfer, **₱1,450/month** [DOC] |
| Domain | `murielpacio.com`, ~₱200/year |
| Environments | Production `https://panelassist.murielpacio.com`, staging `https://panelassistdev.murielpacio.com`, both on the **same droplet** behind Caddy [DOC] |
| Third-party cost | AssemblyAI is on **free trial credits**. No paid budget exists |

**Not Render.** T2 found a `render.yaml` in the repo, but the real host is the DigitalOcean droplet (confirmed by Muriel). The file is probably stale; consider deleting it so it stops misleading people.

Risks tied to this setup: shared prod/staging droplet (R-12), AssemblyAI quota exhaustion (R-10), `SECRET_KEY` falling back to `"changeme"` in code (R-05).

---

## 5. How we got here (short history)

**Capstone 1 panel feedback** (drove everything that followed):
- Speaker identification should be automated; the panelist shouldn't track who is speaking.
- Manual/semantic document search was good but didn't tie into the rest of the product.
- Add an end-of-session summary or insight.
- Document upload was valued; extend it (more files and file types).
- Better transcription and Bisaya support.
- Document verification should assess **substance**, not just communication skill.
- AI insight on the meaning of rubric criteria; stronger UI/UX; better feature cohesion.

**Capstone 2 course sequence (Weeks 1–9):**
- Weeks 1–2: MVP validation with ≥30 users, MVP Validation Report, updated SPMP.
- Week 3: refactor SRS, SDD, traceability matrix.
- Weeks 4–7: full implementation.
- Weeks 8–9: test plan/cases/reports, deployment, system and usability testing.
- Required order: Validation → Deliverables → **Validation Results Consultation** → Requirements Refactoring → Updated SRS/SDD/SPMP.

**Deadlines:** MVP Validation was due Sept 12. SRS, SDD and SPMP were due **Sept 19 and are late.** Whether the adviser was formally notified, and whether the Validation Results Consultation was held first, is **unconfirmed** (see §11).

---

## 6. MVP validation results

**Framework:** ISO 9241-11 (effectiveness, efficiency, satisfaction), supported by SUS, short TAM, a NASA-TLX memory item, task success and time-on-task, expert review of AI output, UAT scenarios, and GQM to tie each SRS target to a metric.

**Sample:** 13 responses. Roles: 7 Panelist, 2 Teacher/Coordinator, 1 Student Org Member, 1 Student, 1 Intern, 1 Electrical Estimator. Only 2 are clearly faculty, so faculty-specific conclusions are weak. Most left the session-code field blank, so self-reports cannot be cross-checked against logs.

**Scores (1–5, n = 13):** all items averaged 4.15–4.46, none below 3.
Highest: faster than current method (4.46), retrieval without delay (4.46), summary reliable (4.46), willing to use for a real session (4.46).
Lowest: scoring matches how I work (4.15), scoring-suggestion relevance (4.15). These are exactly where the written feedback was most critical.

**The UAT/SUS form results have not been analyzed in any document yet.**

**Key findings, in priority order:**
1. **Navigation** is missing or inconsistent. Five respondents across three roles reported it, and both advisers confirmed it. Easiest, highest-frequency fix.
2. **Rubric over-weights delivery/pacing vs. content.** Confirmed by one panelist and both advisers. Partly addressed by the criterion library (PR #62).
3. **Document upload should be optional** and allow later upload and later verification. Both advisers asked for it. Today the readiness gate **requires** a document.
4. **Visible reasoning behind scores.** Arbasto asked for explanation of the *AI's* ratings. What exists is **panelist-authored** reasons only.
5. **Mobile/responsive layout.** Two respondents.
6. **Document content-grading** (new feature), panelist comments on the report, numbered claims, transcript export, floating document viewer, Edit Session page, password visibility toggle, microphone flaw (no repro details yet), expanded claim detection for short/code-switched speech.

---

## 7. What the code actually does (verified)

### 7.1 Status of the 13 validation findings (T1)

| # | Finding | Status | Notes |
|---|---|---|---|
| 1 | In-app navigation | Not started | |
| 2 | Optional/deferred document upload | Not started | `_readiness()` still requires a document |
| 3 | Visible score reasoning | **Merged, but panelist-authored** | `Score.reason`. No AI rationale exists |
| 4 | Mobile/responsive layout | Not started for live grading screens | Login page is responsive |
| 5 | Document content-grading | Not started | |
| 6 | Panelist comments on report | Not started | |
| 7 | Numbered claim references | Not started | |
| 8 | Submission-success confirmation | **Merged** | Modal plus consolidation shortcut |
| 9 | Transcript export | Not started | |
| 10 | Floating document viewer | Not started | |
| 11 | Edit Session page | Not started | No PUT/PATCH route |
| 12 | Expanded claim detection (short/code-switched) | Not started | `feature/mvp-google-asr` does not address it |
| 13 | Password visibility toggle | **Merged, partial** | 2 of 4 password fields |

### 7.2 Confirmed implementation facts (T2)

- **Student Switcher:** `StudentSwitcher.jsx` inside `SessionDashboard.jsx`, shown only while a session is Active. **There is no auto-advance after submit.** Submission only opens `ScoreConfirmationModal`; the panelist switches students manually.
- **Per-student state** in `sessionStore.js`: `transcriptBuffersByStudent`, `scoreSuggestionsByStudent`, `overrideScoresByStudent`, `reasonDraftsByStudent`, `automaticClaimsByStudent`, with `submittedScores` tracked separately.
- **Rubric redesign (merged, PR #62):** `criterion_library.py` with 10 standard criteria in two categories ("Presentation / Communication" and "Content / Defense Quality"); `list_criteria()`; server-side `resolve_selection()` that never trusts client-supplied rubric definitions. Custom criteria live in the `criterion_library` table (model `criterion.py`), scoped by `created_by`, with case-insensitive unique names per owner and an allow-listed `scoring_strategy` defaulting to `manual_only`. Endpoints: `POST` and `GET /api/rubrics/criteria/library`; rubric creation also accepts `selected_criteria`.
- **`MIN_RUBRIC_CRITERIA = 1`** in `rubric.py` is a **deliberate** decision. The old floor of four assumed one fixed four-criterion rubric; it makes no sense once admins author custom rubrics. The floor stays at 1 (not 0) so a rubric can't be saved empty.
- **Documents:** `document_indexing.py` supports `.pdf` and `.docx`. Schema allows multiple documents per session (no uniqueness constraint on `StudentDocument`).
- **Automated claim retrieval:** `automatic_claim_retrieval.py` is active.
- **Session summary:** CSV export (`handleDownloadCsv`) plus **browser print** (`window.print()` with print CSS) in `ReportPage.jsx`. **There is no server-generated PDF.**
- **Session-close mechanism:** per-panelist credential rotation (`credential_hash`, `credential_version` on `session_panelists`, `POST /api/sessions/{session_id}/panelists/{panelist_id}/credential`). **This is not a JWT blacklist.**
- **Notifications:** only a dismissible session-status banner in `SessionDashboard.jsx`. There is no notification feed.
- **Tests:** backend suite is 82 tests, all passing after installing `python-docx` locally. There is **no automated frontend test suite**.

### 7.3 Branch state

- `feature/criterion-based-rubric-redesign` — **merged** to `dev` (PR #62).
- `feature/mvp-google-asr` — **unmerged.** It is only an AssemblyAI → Google STT provider swap with `en-US` hardcoded. It does **not** deliver Bisaya support or better code-switching. Decide whether to finish it, park it, or delete it.

---

## 8. Known mismatches between documents and code

Fix these in the documents (or in the code where noted). Each one is a place a grader or reviewer could catch us.

| # | Mismatch | Where | Action |
|---|---|---|---|
| 1 | **Session-close revocation.** NFR-S4 says credential rotation blocks old access. T2 found tokens live 480 minutes (`ACCESS_TOKEN_EXPIRE_MINUTES=480`) and no revocation mechanism | SRS NFR-S4 vs. auth code | Write a replay test (close session, reuse old token on REST **and** WebSocket). Fix code or correct the NFR (R-04) |
| 2 | **DOCX.** Backend indexes DOCX, but the upload UI hard-rejects non-PDF files client-side | Frontend upload vs. SRS Tx 2.1 | Decide: fix the UI, or soften SRS wording (**open decision**) |
| 3 | **Multi-document UI** unverified. Schema supports it | SRS/SDD | Verify admin can attach several documents through the UI before documenting it as working |
| 4 | SRS constraint 8 "Rubric Scope" still says four criteria | SRS | Update to match PR #62 |
| 5 | SRS §2.4 data-privacy row still lists AES-256 as a mitigation | SRS | Remove; encryption is descoped |
| 6 | Endpoint drift: `/setup-status` vs `/readiness`; `/reports` path | SRS/SDD vs. routes | Reconcile against actual routers |
| 7 | `score_suggestions` has a model but no matching migration | Backend | Run `alembic upgrade head` on a clean DB and diff against models (R-07) |
| 8 | `scoring_reports` and `session_events` appear in the SDD but not in T2's table list | SDD | Verify they exist; correct SDD if not |
| 9 | `SECRET_KEY` falls back to `"changeme"` if unset | Backend config | Fail at startup when missing or placeholder (R-05) |
| 10 | Stale `render.yaml` | Repo | Remove or label as unused |

---

## 9. Decisions made vs. still open

### Decided
| Decision | Outcome |
|---|---|
| AES-256 encryption at rest | **Descoped permanently.** NFR-S1 stays in the SRS Deferred list. Current controls: session-scoped access, credential rotation, audit logging. Disclose in test reports |
| Bisaya / code-switched ASR | **Out of scope for Capstone 2.** System stays English-only |
| Hosting | **DigitalOcean droplet.** Not Render. FAISS indexes sit on persistent disk |
| Rubric minimum | `MIN_RUBRIC_CRITERIA = 1` |
| Project training plan | No staff training needed |
| Product acceptance | Adviser sign-off at phase gates plus panel/professor evaluation at final defense. No external client acceptance step |

### Open (need an answer from you, Muriel, or the adviser)
1. **DOCX upload UI:** fix it or soften the SRS wording.
2. **Tier confirmation:** which Tier 1 and Tier 2 items are actually committed (see §10).
3. **Multi-document UI:** does it work end to end?
4. **Revised submission date** for SRS/SDD/SPMP, and whether the adviser has been formally told.
5. **Validation Results Consultation:** held or not? The course sequence requires it before refactoring.
6. **`feature/mvp-google-asr`:** finish, park, or delete.
7. **Whether ClickUp is on a paid plan**, and the team's day-to-day chat tool (both left as "confirm" in the SPMP).

---

## 10. Scope tiers and plan

Tiers were set from the validation priority ranking. **They are proposals until the team or adviser confirms them.** Roughly three implementation weeks were left when they were drawn up, so assume Tier 2 is at risk.

**Tier 1 — committed (Sprint 1, target Oct 10)**
1. In-app navigation on **every** page, including consolidation and report.
2. Optional / deferred document upload (relax the `_readiness()` gate; update SRS Tx 2.1 and 4.3).
3. DOCX upload UI fix or SRS softening.
4. Finish password visibility toggle (access-code and join-password fields).
5. Session-close revocation replay test.
6. Reconcile schema and endpoint drift (§8 items 6–8).

**Tier 2 — if capacity allows (Sprint 2, target Oct 17)**
AI-generated rationale for score suggestions; responsive layout for live grading screens; numbered claim references; transcript export; Edit Session page (needs a new PUT/PATCH route); panelist comments on report.

**Tier 3 — stretch only, not promised**
Document content-grading; floating document viewer; speaker diarization.

**Permanently out of scope:** AES-256 at rest, Bisaya/code-switched ASR, native mobile apps, any automatic final-grade computation.

**Rule:** if Tier 1 slips past Oct 10, **drop Tier 2** rather than move the freeze.

**Assumed calendar** (Week 1 = Aug 31, 2026; confirm against the course calendar)

| Phase | Dates |
|---|---|
| MVP validation | Aug 31 – Sept 12 |
| Refactoring docs | Sept 14 – Sept 19 (late) |
| Sprint 1 (Tier 1) and respondent recruitment | Sept 28 – Oct 10 |
| Sprint 2 and hardening; Test Plan/Cases drafted | Oct 12 – Oct 17 |
| Feature freeze, staging deploy | Oct 16 – Oct 17 |
| Deployment and system testing | Oct 19 – Oct 24 |
| Acceptance and usability testing | through Oct 30 |
| Test documents and results final | Oct 31 |

**Critical path:** Tier 1 merge → freeze → staging deploy → test execution → usability testing → Test Reports.

**Testing must explicitly cover three gaps nobody has verified:** two-panelist concurrent submission timing, forced retrieval-outage behavior, and simultaneous second-panelist browser sessions. NFR-P4 (load) was never tested.

---

## 11. Document deliverables: where each one stands

| Deliverable | Status as last reviewed | Remaining work |
|---|---|---|
| **MVP validation set** (Form, Framework PDF, Responses Sheet, Highlights PDF, Drive evidence folder) | Drafted | Confirm submitted. Highlights must be redone when responses reach 30 and when UAT/SUS data is analyzed. Evidence folder is assembly work |
| **SRS v1.7 + RTM** | Text complete | **RTM is stale:** in the Traceability Matrix CSV, 27 of 29 rows still say "TBD — pending T8/T9/T11" in the SDD Reference column. T8–T11 are done, so fill those with real SDD component names. Priority/Status %/Owner columns also need completing. The RTM must be **embedded in the SRS**, not submitted separately. Fix mismatches 4 and 5 in §8 |
| **SDD** | Text updated (T8–T11) | Diagram and label touch-ups from the T10/T11 flags are pending. Verify `scoring_reports` / `session_events`. Redraw diagrams that still show auto-advance or the 4-criteria minimum |
| **SPMP** | Nearly ready | Three small fixes reported: add Muriel Pacio to the org chart's Development Team box (only 4 of 5 names shown); finish the Definitions table (SPMP, SRS, SUS, TAM, UAT, VM, WBS); typo "Mediun" in risk R-08. Confirm these landed |
| **Implementation / Development Reports** | Not started | One per sprint |
| **Software Test Documents** (Test Plan, Cases, Reports) | Not started | Map cases to RTM rows and NFRs; include the three residual gaps |
| **Usability Test Results** | Not started | SUS, TAM, NASA-TLX, task metrics |

**Working files to look for:** `SRS-PanelAssist` / `WORKING_SRS_TEMPLATE`, `SDD-PanelAssist`, `PanelAssist_SPMP`, `PanelAssist_RTM.xlsx` (two tabs: Requirements Inventory, Traceability Matrix), `TICKETS (1-14)`, `PanelAssist_MVP_Validation_Highlights`, `PanelAssist_Validation_Framework`, `Proposal_PanelAssist`, `project_dump.txt`. There is also a `CAPSTONE_2_GAPS.md` referenced in T2 results; I have not seen its contents.

---

## 12. Verify before you trust this document

Run these before planning anything. Don't take "not started" or "merged" on faith, including from this file.

```bash
git fetch --all
git branch -r --merged origin/dev          # what's actually merged
git log --oneline origin/dev -30           # recent history
git diff --stat origin/dev...feature/mvp-google-asr   # what the ASR branch really changes

cd backend
python -m unittest discover -s tests -p "test_*.py"   # expect 82 tests; needs python-docx installed
alembic upgrade head                                   # on a CLEAN db, then compare to models

grep -rn "changeme" backend/                           # insecure SECRET_KEY default
grep -rn "ACCESS_TOKEN_EXPIRE_MINUTES" backend/        # expect 480
grep -rn "_readiness" backend/                         # document-required gate
grep -rn "\.pdf" frontend/src/                         # upload UI file-type restriction
```

Then re-check each Tier 1 item in `dev` and in the staging site, and update §7.1 and §10 of this file.

---

## 13. Working agreements (the lessons from this cycle)

1. **Verification gate.** Nothing is written in the SRS, SDD or SPMP as "implemented" unless it is merged to `dev` and checked in code, with file or PR evidence. Unmerged work is labeled "planned" with its branch name.
2. **Docs ship with code.** Update SRS/SDD/RTM in the same PR cycle as the feature, not at the end of a phase.
3. **Specific mechanisms only.** Say "credential rotation," "CSV + browser print," "dismissible banner" — not "token blacklist," "PDF generation," "notification feed."
4. **Faculty are the primary evaluators.** Students may test workflow clarity only, never AI quality or scoring relevance.
5. **Advisory framing everywhere.** Never describe auto claim detection as fact-checking or any suggestion as a grade.
6. **Report honest limits.** Validation is preliminary at n = 13. Say so.

---

## 14. Risk register (summary)

| ID | Risk | Rating (L/I) | Status |
|---|---|---|---|
| R-01 | Documentation / code drift | High / High | Open |
| R-02 | Unmerged branches mistaken for shipped features | Med / High | Open |
| R-03 | Missed deadline / schedule compression | High / High | Open |
| R-04 | Session-close revocation unverified | Med / High | Open |
| R-05 | `SECRET_KEY` insecure default | Low / High | Open (deployed secret already replaced) |
| R-06 | Hosting / index persistence | Low / Med | **Closed** (DigitalOcean, persistent disk) |
| R-07 | Schema drift (`score_suggestions`, etc.) | Med / Med | Open |
| R-08 | Documents unencrypted at rest | Low / Med | **Closed (descoped)** |
| R-09 | Small, mixed validation sample | High / Med | Open |
| R-10 | ASR limits and free-tier dependency | High / High | Open: monitor AssemblyAI usage weekly; decide on a paid tier before Week 8 if credits run low |
| R-11 | Untested load and concurrency | Med / High | Open |
| R-12 | Single droplet / single-person deployment control | Med / High | Open: write a runbook, give a second member access |
| R-13 | Team capacity | High / Med | Open |

Closed earlier: rubric limited to four criteria (PR #62); no session administration UI (FR-4.1 merged); placeholder `SECRET_KEY` in the deployed environment (replaced; code default tracked as R-05).

---

## 15. Suggested first week for you

1. **Re-verify** everything in §7 and §12 against `dev` and staging. Update the status tables.
2. **Get answers** to the open decisions in §9, especially DOCX, tier confirmation, and the revised submission date.
3. **Run the revocation replay test** (R-04). It decides whether NFR-S4 is true.
4. **Fix the cheap correctness items:** `SECRET_KEY` fail-fast, migrations check, delete or label `render.yaml`.
5. **Start Tier 1 in this order:** navigation (highest evidence, lowest cost), then optional upload, then DOCX UI, then password toggle completion.
6. **Fill the RTM's SDD column** and embed the RTM in the SRS.
7. **Write the deploy runbook** and walk a second member through one redeploy (R-12).
8. **Check AssemblyAI credit balance** and set a weekly reminder.
9. **Start the Test Plan skeleton** in parallel, mapped to RTM rows, with the three residual gaps as explicit cases.

---

## 16. Glossary

ASR automatic speech recognition · FAISS Facebook AI Similarity Search · FR/NFR functional / non-functional requirement · GQM Goal–Question–Metric · MVP minimum viable product · NASA-TLX NASA Task Load Index · RTM requirements traceability matrix · SDD software design description · SPMP software project management plan · SRS software requirements specification · SUS System Usability Scale · TAM Technology Acceptance Model · UAT user acceptance testing · WBS work breakdown structure
