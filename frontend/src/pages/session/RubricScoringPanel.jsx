import { useEffect, useMemo, useState } from 'react'
import CriterionRow from './CriterionRow'

const DEFAULT_CRITERIA = [
  {
    criterion_id: 'clarity',
    criterion_name: 'Clarity',
  },
  {
    criterion_id: 'pacing',
    criterion_name: 'Pacing',
  },
  {
    criterion_id: 'technical-vocabulary-use',
    criterion_name: 'Technical Vocabulary Use',
  },
  {
    criterion_id: 'coherence',
    criterion_name: 'Coherence',
  },
]

function normalizeCriteria(rubricConfig) {
  const configuredCriteria = Array.isArray(rubricConfig)
    ? rubricConfig
    : rubricConfig?.criteria

  const criteria =
    Array.isArray(configuredCriteria) && configuredCriteria.length > 0
      ? configuredCriteria
      : DEFAULT_CRITERIA

  return criteria.slice(0, 4).map((criterion) => ({
    id:
      criterion.criterion_id ??
      criterion.criterionId ??
      criterion.id ??
      criterion.criterion_name ??
      criterion.name,
    name:
      criterion.criterion_name ??
      criterion.criterionName ??
      criterion.name ??
      String(criterion),
  }))
}

function createScoringUrl({ sessionId, panelistId, token }) {
  const apiUrl = import.meta.env.VITE_API_URL || window.location.origin
  const normalizedUrl = new URL(apiUrl)
  const scheme = normalizedUrl.protocol === 'https:' ? 'wss' : 'ws'
  const url = new URL(`${scheme}://${normalizedUrl.host}/stream/scoring`)
  

  url.searchParams.set('session_id', sessionId)
  url.searchParams.set('panelist_id', panelistId)

  if (token) {
    url.searchParams.set('token', token)
  }

  return url.toString()
}

export default function RubricScoringPanel({
  rubricConfig = [],
  sessionId,
  panelistId,
  submitAttempted = false,
  onScoresChange,
}) {
  const criteria = useMemo(() => normalizeCriteria(rubricConfig), [rubricConfig])
  const [suggestionsByCriterion, setSuggestionsByCriterion] = useState({})
  const [overrideScores, setOverrideScores] = useState({})

  useEffect(() => {
    onScoresChange?.(overrideScores)
  }, [onScoresChange, overrideScores])

  useEffect(() => {
    if (!sessionId || !panelistId) {
      return undefined
    }

    const token = sessionStorage.getItem('jwt_token') ?? sessionStorage.getItem('jwt')
    const websocket = new WebSocket(
      createScoringUrl({ sessionId, panelistId, token }),
    )

    websocket.addEventListener('message', (event) => {
      let payload

      try {
        payload = JSON.parse(event.data)
      } catch {
        return
      }

      if (payload.type !== 'score_suggestions' || !Array.isArray(payload.suggestions)) {
        return
      }

      setSuggestionsByCriterion((currentSuggestions) => {
        const nextSuggestions = { ...currentSuggestions }

        payload.suggestions.forEach((suggestion) => {
          nextSuggestions[suggestion.criterion_id] = suggestion
        })

        return nextSuggestions
      })
    })

    return () => {
      websocket.close()
    }
  }, [panelistId, sessionId])

  const updateOverrideScore = (criterionId, value) => {
    setOverrideScores((currentScores) => ({
      ...currentScores,
      [criterionId]: value,
    }))
  }

  return (
    <aside className="flex h-full w-[380px] flex-col bg-[#F0EFEA]">
      <div className="border-b border-[#D5D3CC] bg-white px-5 py-4">
        <p className="text-sm font-semibold text-[#245f48]">
          Suggestions only - panelist decides final
        </p>
      </div>

      <div className="flex flex-1 flex-col gap-3 overflow-y-auto p-5">
        {criteria.map((criterion) => {
          const suggestion = suggestionsByCriterion[criterion.id]

          return (
            <CriterionRow
              criterionName={criterion.name}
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
