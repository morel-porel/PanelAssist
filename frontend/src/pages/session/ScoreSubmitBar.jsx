// src/pages/session/ScoreSubmitBar.jsx
import api from '../../api/axios'
import useSessionStore from '../../store/sessionStore'

/**
 * ScoreSubmitBar
 *
 * Props:
 *   studentName     {string}   Display name of the current student.
 *   overrideScores  {object}   Map of criterionId → raw input value from RubricScoringPanel.
 *   criteria        {Array}    Normalized criteria array [{ id, name }] from RubricScoringPanel.
 *   onSubmitAttempt {function} Called when the button is clicked so the parent can flip
 *                              submitAttempted=true and trigger red highlights.
 *   onSuccess       {function} Called with the confirmed submission payload after the API
 *                              responds successfully; parent opens the modal.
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

  // Derive completeness: every criterion must have a non-null numeric value.
  const allScored = criteria.length > 0 && criteria.every((c) => {
    const raw = overrideScores[c.id]
    if (raw === null || raw === undefined || raw === '') return false
    const num = Number(raw)
    return !Number.isNaN(num)
  })

  const handleClick = async () => {
    // Always fire onSubmitAttempt first so the parent flips submitAttempted=true,
    // which makes CriterionRow highlight empty rows in red.
    onSubmitAttempt?.()

    if (!allScored) {
      // Validation failed — highlights are now visible. Stop here.
      return
    }

    // Build the payload exactly as the SDD specifies:
    // { session_id, student_id, panelist_id, scores: [{ criterion, value }] }
    const scores = criteria.map((c) => ({
      criterion: c.name,
      value: Number(overrideScores[c.id]),
    }))

    const payload = {
      session_id: sessionId,
      student_id: currentStudent?.id ?? currentStudent?.student_id,
      panelist_id: panelistId,
      scores,
    }

    try {
      await api.post('/api/scores/submit', payload)

      // Persist submitted state to the store (NFR-R4).
      recordSubmission(payload.student_id, scores)

      // Notify parent to open confirmation modal.
      onSuccess?.({ studentName, criteriaCount: criteria.length })
    } catch (err) {
      // Surface a brief console error; the modal will not open.
      // Callers can extend this with a toast/banner if desired.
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
            'rounded-full px-5 py-2 text-sm font-semibold text-white transition-opacity',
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
