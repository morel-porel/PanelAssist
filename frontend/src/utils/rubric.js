const defaultCriteria = [
  { id: 'clarity', name: 'Clarity' },
  { id: 'pacing', name: 'Pacing' },
  { id: 'technical-vocabulary-use', name: 'Technical Vocabulary Use' },
  { id: 'coherence', name: 'Coherence' },
]

export function normalizeCriteria(rubricConfig) {
  const raw = Array.isArray(rubricConfig) ? rubricConfig : rubricConfig?.criteria
  if (!Array.isArray(raw)) return defaultCriteria
  return raw.map((c) => ({
    ...c,
    id: c.criterion_id ?? c.criterionId ?? c.id ?? c.criterion_name ?? c.name,
    name: c.criterion_name ?? c.criterionName ?? c.name ?? String(c),
  }))
}

export const strategyLabels = {
  sentence_count: 'Sentence-count proxy; does not establish clarity or correctness.',
  technical_terms: 'Technical-term occurrence proxy; does not establish accurate use.',
  connective_phrases: 'Connective-phrase proxy; does not establish logical coherence.',
}

export function supportsSuggestions(criterion) {
  return Object.hasOwn(strategyLabels, criterion?.scoring_strategy ?? '')
}

export function validateRubric(name, criteria) {
  if (!name.trim()) return 'Enter a rubric name.'
  if (!criteria.length || criteria.some((c) => !c.criterion_name.trim())) {
    return 'Add at least one criterion and name every criterion.'
  }
  const names = criteria.map((c) => c.criterion_name.trim().toLowerCase())
  if (new Set(names).size !== names.length) return 'Criterion names must be unique.'
  return ''
}
