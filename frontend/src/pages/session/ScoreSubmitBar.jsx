import { useState } from 'react'
import api from '../../api/axios'
import useSessionStore from '../../store/sessionStore'

export default function ScoreSubmitBar({
  studentName,
  studentId,
  overrideScores = {},
  criteria = [],
  isSubmitted = false,
  onSubmitAttempt,
  onSuccess,
}) {
  const sessionId = useSessionStore((state) => state.sessionId)
  const panelistId = useSessionStore((state) => state.panelistId)
  const recordSubmission = useSessionStore((state) => state.recordSubmission)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const isValidScore = (value) => {
    if (value === null || value === undefined || value === '') return false

    const numericValue = Number(value)
    return Number.isFinite(numericValue) && numericValue >= 1 && numericValue <= 5
  }

  const allScored =
    criteria.length > 0 &&
    criteria.every((criterion) => isValidScore(overrideScores[criterion.id]))

  const handleClick = async () => {
    onSubmitAttempt?.()

    if (!studentId || !allScored || isSubmitted || isSubmitting) return

    const scores = criteria.map((criterion) => ({
      criterion: criterion.name,
      value: Number(overrideScores[criterion.id]),
    }))

    const payload = {
      session_id: sessionId,
      student_id: studentId,
      panelist_id: panelistId,
      scores,
    }

    try {
      setIsSubmitting(true)
      await api.post('/api/scores/submit', payload)

      recordSubmission(payload.student_id, scores)

      onSuccess?.({ studentName, criteriaCount: criteria.length })
    } catch (err) {
      console.error('Score submission failed:', err?.response?.data ?? err)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-[#D5D3CC] bg-white px-6 py-4">
      <p className="text-sm italic text-[#245f48]/75">
        Suggestions only - panelist decides final
      </p>

      <div className="flex flex-col items-end gap-1">
        {isSubmitted ? (
          <p className="text-xs font-semibold text-[#2E7D5E]">
            Scores submitted for this student
          </p>
        ) : !allScored && (
          <p className="text-xs text-[#245f48]/60">
            Submit requires all {criteria.length} criteria scored from 1 to 5
          </p>
        )}
        <button
          disabled={!studentId || isSubmitted || isSubmitting}
          onClick={handleClick}
          type="button"
          className={[
            'rounded-full px-5 py-2 text-sm font-semibold text-white transition-colors',
            !isSubmitted && !isSubmitting
              ? 'bg-[#2E7D5E] hover:bg-[#245f48] cursor-pointer'
              : 'bg-[#2E7D5E]/55 cursor-not-allowed',
          ].join(' ')}
        >
          {isSubmitted
            ? 'Submitted ✓'
            : isSubmitting
              ? 'Submitting scores...'
              : `Submit scores for ${studentName}`}
        </button>
      </div>
    </footer>
  )
}
