import { useState } from 'react'
import ScoreConfirmationModal from '../../component/ui/ScoreConfirmationModal'
import api from '../../api/axios'
import useSessionStore from '../../store/sessionStore'
import { hasStudentId } from '../../utils/studentId.js'

const SUBMIT_ERROR_FALLBACK = 'Failed to submit scores. Please try again.'

function getSubmitErrorMessage(error) {
  const data = error?.response?.data

  if (typeof data === 'string') return data

  const detail = data?.detail
  if (typeof detail === 'string') return detail

  return detail?.message ?? data?.message ?? data?.error ?? SUBMIT_ERROR_FALLBACK
}

export default function ScoreSubmitBar({
  studentName,
  studentId,
  overrideScores = {},
  reasonDrafts = {},
  criteria = [],
  isSubmitted = false,
  onSubmitAttempt,
  onSuccess,
}) {
  const sessionId = useSessionStore((state) => state.sessionId)
  const panelistId = useSessionStore((state) => state.panelistId)
  const recordSubmission = useSessionStore((state) => state.recordSubmission)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [reviewPayload, setReviewPayload] = useState(null)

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
    setSubmitError('')

    if (!hasStudentId(studentId) || !allScored || isSubmitted || isSubmitting) return

    const scores = criteria.map((criterion) => ({
      criterion: criterion.name,
      value: Number(overrideScores[criterion.id]),
      reason: reasonDrafts[criterion.id]?.trim() || null,
    }))

    const payload = {
      session_id: sessionId,
      student_id: studentId,
      panelist_id: panelistId,
      scores,
    }

    setReviewPayload(payload)
  }

  const confirmSubmission = async () => {
    if (!reviewPayload || isSubmitting) return
    const payload = reviewPayload
    const scores = payload.scores
    try {
      setIsSubmitting(true)
      await api.post('/api/scores/submit', payload)

      recordSubmission(payload.student_id, scores)
      setReviewPayload(null)

      onSuccess?.({ studentName, criteriaCount: criteria.length })
    } catch (err) {
      setReviewPayload(null)
      setSubmitError(getSubmitErrorMessage(err))
      console.error('Score submission failed:', err?.response?.data ?? err)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <>
    <ScoreConfirmationModal isOpen={Boolean(reviewPayload)} studentName={studentName}
      reviewScores={reviewPayload?.scores} onConfirm={confirmSubmission}
      isSubmitting={isSubmitting} onDone={() => setReviewPayload(null)} />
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
        {submitError && (
          <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            {submitError}
          </p>
        )}
        <button
          disabled={!hasStudentId(studentId) || isSubmitted || isSubmitting}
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
    </>
  )
}
