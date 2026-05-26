# Smoke Test Report — Tx3.1-FIX Two-Panelist Flow
**Date:** 2026-05-27
**Tester:** Mich
**Environment:** Local (localhost:5173 / localhost:8000)

## Test Results

### ✅ Two-tab login
- Tab A logged in as Panelist 1 (seed-panelist-1)
- Tab B logged in as Panelist 2 (seed-panelist-2)
- Tab C opened consolidation dashboard

### ✅ Panelist columns pre-render
- Both PANELIST 1 and PANELIST 2 columns visible before any submissions

### ✅ Score submission — Maria Santos
- Tab A submitted scores → Panelist 1 column filled with green badges
- Tab B submitted scores → Panelist 2 column filled without overwriting Panelist 1

### ✅ SubmissionCountBadge
- Transitioned from "0 / 2 panelists submitted" → "2 / 2 panelists submitted"

### ✅ Database verification
- 16 rows total in consolidated_scores (4 criteria × 2 panelists × 2 students)
- All rows have correct panelist_id (seed-panelist-1 or seed-panelist-2)
- No rows with panelist_id = 'seed-admin-1' ✅

## Known Limitations
- Student switching in sidebar is not yet implemented (separate task)
- Criteria rows only appear after first score submission (rubric pre-load not in scope)