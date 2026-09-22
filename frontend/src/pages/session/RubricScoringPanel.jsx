import { useEffect, useMemo } from 'react'
import CriterionRow from './CriterionRow'

import { normalizeCriteria, supportsSuggestions, strategyLabels } from '../../utils/rubric.js'

export default function RubricScoringPanel({
  rubricConfig = [],
  reasonDrafts = {},
  onReasonsChange,
  readOnly = false,
  scoreSuggestions = {},
  overrideScores = {},
  submitAttempted = false,
  onScoresChange,
}) {
  const criteria = useMemo(() => normalizeCriteria(rubricConfig), [rubricConfig])

  useEffect(() => {
    onScoresChange?.(overrideScores)
  }, [onScoresChange, overrideScores])

  const updateOverrideScore = (criterionId, value) => {
    onScoresChange?.({
      ...overrideScores,
      [criterionId]: value,
    })
  }

  return (
    <aside className="flex h-full w-full flex-col bg-[#F0EFEA]">
      <div className="border-b border-[#D5D3CC] bg-white px-5 py-4">
        <p className="text-sm font-semibold text-[#245f48]">
          Suggestions only - panelist decides final
        </p>
      </div>

      <div className="flex flex-1 flex-col gap-3 overflow-y-auto p-5">
        {criteria.map((criterion) => {
          const suggestion = scoreSuggestions[criterion.id]

          return (
            <CriterionRow
              criterionName={criterion.name}
              reason={reasonDrafts[criterion.id] ?? ''}
              readOnly={readOnly}
              onReasonChange={(value) => onReasonsChange?.({ ...reasonDrafts, [criterion.id]: value })}
              description={criterion.description}
              descriptors={criterion.descriptors}
              strategyLabel={strategyLabels[criterion.scoring_strategy]}
              suggestionSupported={supportsSuggestions(criterion)}
              isInsufficient={Boolean(suggestion?.is_insufficient)}
              key={criterion.id}
              onOverrideChange={(value) => updateOverrideScore(criterion.id, value)}
              overrideValue={overrideScores[criterion.id] ?? ''}
              submitAttempted={submitAttempted}
              suggestionValue={suggestion?.score ?? null}
            />
          )
        })}
      </div>
    </aside>
  )
}
