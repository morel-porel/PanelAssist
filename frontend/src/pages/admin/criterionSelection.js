export const categories = ['Presentation / Communication', 'Content / Defense Quality', 'Custom']
export const criterionKey = (c) => `${c.rubric_id ?? 'library'}:${c.criterion_id}`
export const conflictsWithSelection = (selected, criterion) => selected.some((c) =>
  criterionKey(c) !== criterionKey(criterion) &&
  (c.criterion_id.toLowerCase() === criterion.criterion_id.toLowerCase() ||
   c.criterion_name.trim().toLowerCase() === criterion.criterion_name.trim().toLowerCase()))

export function toggleCriterion(selected, criterion) {
  if (selected.some((c) => criterionKey(c) === criterionKey(criterion))) {
    return selected.filter((c) => criterionKey(c) !== criterionKey(criterion))
  }
  return conflictsWithSelection(selected, criterion) ? selected : [...selected, criterion]
}

export function moveCriterion(selected, index, direction) {
  const target = index + direction
  if (target < 0 || target >= selected.length) return selected
  const result = [...selected]
  ;[result[index], result[target]] = [result[target], result[index]]
  return result
}

export const selectionPayload = (selected) => selected.map(({ criterion_id, rubric_id }) =>
  rubric_id ? { criterion_id, rubric_id } : { criterion_id })
