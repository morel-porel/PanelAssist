import assert from 'node:assert/strict'
import test from 'node:test'
import { normalizeCriteria, supportsSuggestions, validateRubric } from './rubric.js'

test('default rubric retains original names and order', () => {
  assert.deepEqual(normalizeCriteria(null).map((c) => c.name),
    ['Clarity', 'Pacing', 'Technical Vocabulary Use', 'Coherence'])
})

test('custom rubric renders every criterion in saved order', () => {
  const names = ['Technical Depth', 'Evidence Use', 'Clarity', 'Q&A Responsiveness', 'Research Novelty']
  const criteria = names.map((name, i) => ({ criterion_id: String(i), criterion_name: name }))
  assert.deepEqual(normalizeCriteria({ criteria }).map((c) => c.name), names)
  assert.deepEqual(normalizeCriteria({ criteria: [] }), [])
})

test('admin validation rejects blank or duplicate criteria and accepts custom names', () => {
  assert.ok(validateRubric('', [{ criterion_name: 'A' }]))
  assert.ok(validateRubric('Defense', []))
  assert.ok(validateRubric('Defense', [{ criterion_name: ' ' }]))
  assert.ok(validateRubric('Defense', [{ criterion_name: 'A' }, { criterion_name: ' a ' }]))
  assert.equal(validateRubric('Defense', [{ criterion_name: 'Technical Depth' }]), '')
})

test('unsupported criteria have no automatic scoring support', () => {
  assert.equal(supportsSuggestions('Research Novelty'), false)
  assert.equal(supportsSuggestions('Technical Depth'), false)
  assert.equal(supportsSuggestions('Clarity'), false)
  assert.equal(supportsSuggestions({ scoring_strategy: 'sentence_count' }), true)
})
