import api from '../../api/axios'
import useSessionStore from '../../store/sessionStore'

/**
 * ScoreSubmitBar
 *
 * Props:
 *   studentName     {string}   Display name of the current student.
 *   overrideScores  {object}   Map of criterionId → raw input value from RubricScoringPanel.
 *   criteria        {Array}    Normalized criteria array [{ id, name }] from SessionDashboard.
 *   onSubmitAttempt {function} Called on every click so the parent flips submitAttempted=true,
 *                              which triggers red highlights on incomplete CriterionRows.
 *   onSuccess       {function} Called with { studentName, criteriaCount } after a successful
 *                              API response so the parent can open ScoreConfirmationModal.
 */
export default function ScoreSubmitBar({
  studentName,
  overrideScores = {},
  criteria = [],
  onSubmitAttempt,
  onSuccess,
}) {
  const sessionId = useSessionStore((state) => state.sessionId)
  const panelistId = useSessionStore((state) => state.panelistId)
  const studentList = useSessionStore((state) => state.studentList)
  const currentStudentIndex = useSessionStore((state) => state.currentStudentIndex)
  const recordSubmission = useSessionStore((state) => state.recordSubmission)

  const currentStudent = studentList[currentStudentIndex]

  // Button is active only when every criterion has a non-null numeric value.
  const allScored =
    criteria.length > 0 &&
    criteria.every((c) => {
      const raw = overrideScores[c.id]
      if (raw === null || raw === undefined || raw === '') return false
      return !Number.isNaN(Number(raw))
    })

  const handleClick = async () => {
    // Always fire first — parent flips submitAttempted so CriterionRows
    // highlight missing scores in red regardless of whether we proceed.
    onSubmitAttempt?.()

    if (!allScored) return

    // Build the payload matching ScoreSubmitRequest / ScoreItem in
    // backend/app/schemas/scores.py.  ScoreItem fields: criterion, value,
    // suggestion_score (optional).  No override_flag — the backend derives
    // that from the audit trail in 4.1.
    const scores = criteria.map((c) => ({
      criterion: c.name,
      value: Number(overrideScores[c.id]),
      // suggestion_score is omitted intentionally; the frontend doesn't
      // track which value came from the NLP engine vs a manual entry at
      // submission time. The field is optional on the schema.
    }))

    const payload = {
      session_id: sessionId,
      student_id: currentStudent?.id ?? currentStudent?.student_id,
      panelist_id: panelistId,
      scores,
    }

    try {
      await api.post('/api/scores/submit', payload)

      // Persist submitted state to sessionStore / sessionStorage (NFR-R4).
      recordSubmission(payload.student_id, scores)

      onSuccess?.({ studentName, criteriaCount: criteria.length })
    } catch (err) {
      console.error('Score submission failed:', err?.response?.data ?? err)
    }
  }

  return (
    <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-[#D5D3CC] bg-white px-6 py-4">
      <p className="text-sm italic text-[#245f48]/75">
        Suggestions only — panelist decides final
      </p>

      <div className="flex flex-col items-end gap-1">
        {!allScored && (
          <p className="text-xs text-[#245f48]/60">
            ↑ Submit is disabled until all criteria have a score
          </p>
        )}
        <button
          disabled={!allScored}
          onClick={handleClick}
          type="button"
          className={[
            'rounded-full px-5 py-2 text-sm font-semibold text-white transition-colors',
            allScored
              ? 'bg-[#2E7D5E] hover:bg-[#245f48] cursor-pointer'
              : 'bg-[#2E7D5E]/55 cursor-not-allowed',
          ].join(' ')}
        >
          Submit scores for {studentName}
        </button>
      </div>
    </footer>
  )
}
