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
  studentName,
  criteriaCount = 4,
  onDone,
  onViewConsolidation,
  sessionId,
}) {
  if (!isOpen) return null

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
