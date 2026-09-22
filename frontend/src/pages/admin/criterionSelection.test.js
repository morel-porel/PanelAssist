import test from 'node:test'
import assert from 'node:assert/strict'
import { categories, toggleCriterion, moveCriterion, selectionPayload } from './criterionSelection.js'
import { normalizeCriteria, supportsSuggestions } from '../../utils/rubric.js'

const a = { criterion_id: 'a', criterion_name: 'Clarity', category: categories[0], scoring_strategy: 'sentence_count', description: 'Clear explanation' }
const b = { criterion_id: 'b', criterion_name: 'Technical Understanding', category: categories[1] }

test('individual selection mixes categories without selecting a whole category', () => {
  let selected = toggleCriterion([], a)
  assert.deepEqual(selected, [a])
  selected = toggleCriterion(selected, b)
  assert.equal(selected.length, 2)
  assert.deepEqual(toggleCriterion(selected, a), [b])
})
test('duplicate IDs and case-insensitive names cannot enter the selection', () => {
  assert.deepEqual(toggleCriterion([a], { ...b, criterion_name: ' clarity ' }), [a])
  assert.deepEqual(toggleCriterion([a], { ...a, rubric_id: 'preset' }), [a])
})
test('explicit order and preset source survive request serialization', () => {
  const preset = { ...b, rubric_id: 'saved' }
  const selected = moveCriterion([a, preset], 1, -1)
  assert.deepEqual(selectionPayload(selected), [{ criterion_id: 'b', rubric_id: 'saved' }, { criterion_id: 'a' }])
  assert.deepEqual(moveCriterion(selected, 0, -1), selected)
  assert.equal(normalizeCriteria(selected)[1].description, a.description)
})
test('names cannot enable automation and unknown strategies are unsupported', () => {
  assert.equal(supportsSuggestions(a), true)
  for (const scoring_strategy of [undefined, 'manual_only', 'super_ai_grader', 'toString']) {
    assert.equal(supportsSuggestions({ ...a, scoring_strategy }), false)
  }
  assert.equal(supportsSuggestions({ ...b, criterion_name: 'Pacing' }), false)
})
