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
    id: c.criterion_id ?? c.criterionId ?? c.id ?? c.criterion_name ?? c.name,
    name: c.criterion_name ?? c.criterionName ?? c.name ?? String(c),
  }))
}

export function supportsSuggestions(name) {
  return defaultCriteria.some((c) => c.name.toLowerCase() === name.trim().toLowerCase())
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
