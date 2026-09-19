import test from 'node:test'
import assert from 'node:assert/strict'
import { buildInitialConsolidationView, hydrateViews, receiveScoreUpdate, submissionStatus } from './consolidationState.js'

const view = (studentId, score, count = 1) => ({
  session_id: 'session-1', student_id: studentId,
  submission_count: count, total_panelists: 2,
  criteria: [{ criterion: 'Research Novelty', scores: [{ panelist_id: 'panelist-1', final_score: score }] }],
})

test('authorized summary preserves human reason mapping and explicit visibility', () => {
  const summary = { students: [{ student_id: 'a', details_visible: true, criteria: [{
    criterion_name: 'Technical Depth', panelist_scores: [{ panelist_id: 'p', final_score: 4, reason: 'Human reason' }],
  }] }] }
  const result = buildInitialConsolidationView('s', summary, 'a')
  assert.equal(result.details_visible, true)
  assert.equal(result.criteria[0].scores[0].reason, 'Human reason')
  const protectedSummary = { students: [{ student_id: 'b', details_visible: false, criteria: [] }] }
  assert.equal(buildInitialConsolidationView('s', protectedSummary, 'b').details_visible, false)
  assert.deepEqual(buildInitialConsolidationView('s', protectedSummary, 'b').criteria, [])
})

test('updates keep each student latest scores available when switching back', () => {
  const original = { a: view('a', 4), b: view('b', 3) }
  const updated = receiveScoreUpdate(original, view('b', 5, 2))
  assert.equal(updated.a, original.a)
  assert.equal(updated.b.criteria[0].scores[0].final_score, 5)
  assert.equal(updated.b.submission_count, 2)
  assert.equal(original.b.criteria[0].scores[0].final_score, 3)
  const afterOtherStudentUpdate = receiveScoreUpdate(updated, view('a', 2))
  assert.equal(afterOtherStudentUpdate.b, updated.b)
})

test('late initial summary cannot replace newer live scores', () => {
  const summary = { a: view('a', 1), b: view('b', 2) }
  const live = { b: view('b', 5, 2) }
  const hydrated = hydrateViews(summary, live)
  assert.equal(hydrated.a, summary.a)
  assert.equal(hydrated.b, live.b)
})

test('submission badges reflect completion rather than selected student', () => {
  assert.equal(submissionStatus(null), 'Loading')
  assert.equal(submissionStatus(view('a', null, 0)), 'Pending')
  assert.equal(submissionStatus(view('a', 4, 1)), 'Partial')
  assert.equal(submissionStatus(view('a', 4, 2)), 'Submitted')
  assert.equal(submissionStatus({ total_panelists: 0, submission_count: 0 }), 'Pending')
})

test('summary hydration retains custom criterion order and pending panelist scores', () => {
  const summary = { students: ['a', 'b'].map((id) => ({
    student_id: id, submission_count: id === 'a' ? 1 : 0, total_panelists: 2,
    criteria: ['Technical Explanation', 'Evidence Use', 'Clarity', 'Q&A Responsiveness', 'Research Novelty'].map((name) => ({
      criterion_name: name, panelist_scores: [
        { panelist_id: 'panelist-1', final_score: id === 'a' ? 4 : null },
        { panelist_id: 'panelist-2', final_score: null },
      ],
    })),
  })) }
  const result = buildInitialConsolidationView('session-1', summary, 'b')
  assert.equal(result.student_id, 'b')
  assert.equal(result.submission_count, 0)
  assert.deepEqual(result.criteria.map((c) => c.criterion), summary.students[1].criteria.map((c) => c.criterion_name))
  assert.ok(result.criteria.every((c) => c.scores.every((s) => s.final_score === null)))
  assert.equal(buildInitialConsolidationView('session-1', { students: [] }, null), null)
})
