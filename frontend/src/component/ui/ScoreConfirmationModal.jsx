/**
 * ScoreConfirmationModal
 *
 * Shown after a successful POST /api/scores/submit response.
 *
 * Props:
 *   isOpen        {boolean}  Controls visibility.
 *   studentName   {string}   Name of the student whose scores were submitted.
 *   criteriaCount {number}   Number of criteria recorded (default 4).
 *   onDone        {function} Called when the "Done" button is clicked.
 */
export default function ScoreConfirmationModal({
  isOpen,
  reviewScores,
  onConfirm,
  isSubmitting = false,
  studentName,
  criteriaCount = 4,
  onDone,
  onViewConsolidation,
  sessionId,
}) {
  if (!isOpen) return null
  if (reviewScores) return (
    <div role="dialog" aria-modal="true" aria-label="Review your assessment"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4">
      <section className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl">
        <h2 className="text-lg font-bold">Review your assessment — {studentName}</h2>
        <p className="mt-2 text-sm">Only your scores and explanations are shown.</p>
        <div className="my-4 max-h-[60vh] space-y-3 overflow-auto">
          {reviewScores.map((score) => <div key={score.criterion} className="rounded border p-3">
            <h3 className="font-semibold">{score.criterion}: {score.value} / 5</h3>
            <p className="whitespace-pre-wrap break-words text-sm">{score.reason || 'No explanation provided'}</p>
          </div>)}
        </div>
        <div className="flex justify-end gap-3">
          <button type="button" disabled={isSubmitting} onClick={onDone} className="rounded border px-4 py-2">Cancel</button>
          <button type="button" disabled={isSubmitting} onClick={onConfirm} className="rounded bg-[#2E7D5E] px-4 py-2 text-white">
            {isSubmitting ? 'Submitting...' : 'Confirm submission'}
          </button>
        </div>
      </section>
    </div>
  )

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 px-4"
    >
      <div className="w-full max-w-sm rounded-xl border border-[#2E7D5E]/30 bg-white px-8 py-8 text-center shadow-xl">
        <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full border-2 border-[#2E7D5E] bg-[#2E7D5E]/10">
          <svg
            aria-hidden="true"
            className="h-7 w-7 text-[#2E7D5E]"
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2.5}
            viewBox="0 0 24 24"
          >
            <path d="M5 13l4 4L19 7" />
          </svg>
        </div>

        <h2
          id="confirm-modal-title"
          className="text-lg font-bold text-[#245f48]"
        >
          Scores submitted
        </h2>

        <p className="mt-1 text-sm font-medium text-[#245f48]">
          {studentName}
        </p>

        <p className="mt-3 text-sm text-[#245f48]/70">
          All {criteriaCount} criteria recorded.
          <br />
          Forwarded to consolidation.
        </p>

        <div className="mt-7 flex flex-col gap-3">
          {onViewConsolidation && sessionId ? (
            <button
              onClick={onViewConsolidation}
              type="button"
              className="w-full rounded-full bg-[#2E7D5E] py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#245f48]"
            >
              View consolidation
            </button>
          ) : null}
          <button
            onClick={onDone}
            type="button"
            className="w-full rounded-full border border-[#2E7D5E]/30 bg-white py-2.5 text-sm font-semibold text-[#245f48] transition-colors hover:bg-[#F0EFEA]"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  )
}
