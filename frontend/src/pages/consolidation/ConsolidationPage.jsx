import { useMemo } from 'react'
import { Link, useParams } from 'react-router-dom'
import ScoreConsolidationDashboard from '../../component/Consolidation/ScoreConsolidationDashboard'
import useSessionStore from '../../store/sessionStore'

function normalizeStudent(student, index, currentStudentIndex) {
  const student_id = student?.student_id ?? student?.id ?? student?.studentId ?? `student-${index + 1}`
  const student_name =
    student?.student_name ??
    student?.name ??
    student?.studentName ??
    `Student ${index + 1}`

  return {
    student_id,
    student_name,
    status: student?.status ?? (index === currentStudentIndex ? 'active' : 'pending'),
  }
}

function ConsolidationPage() {
  const params = useParams()
  const storedSessionId = useSessionStore((state) => state.sessionId)
  const panelistId = useSessionStore((state) => state.panelistId)
  const studentList = useSessionStore((state) => state.studentList)
  const currentStudentIndex = useSessionStore((state) => state.currentStudentIndex)

  const sessionId = params.sessionId ?? storedSessionId
  const isPanelistViewer = Boolean(panelistId) && storedSessionId === sessionId
  const students = useMemo(
    () => (storedSessionId === sessionId ? studentList : []).map((student, index) => normalizeStudent(student, index, currentStudentIndex)),
    [currentStudentIndex, studentList, storedSessionId, sessionId],
  )

  return (
    <div className="min-h-screen bg-[#F0EFEA] text-[#245f48]">
      {sessionId ? (
        <div className="border-b border-[#D5D3CC] bg-white px-6 py-3">
          <div className="flex items-center justify-between">
            {isPanelistViewer && (
              <Link
                className="rounded-full bg-[#2E7D5E] px-5 py-2 text-sm font-semibold text-white hover:bg-[#245f48]"
                to={`/session/${sessionId}`}
              >
                Back to scoring
              </Link>
            )}
            <Link
              className="ml-auto rounded-full bg-[#2E7D5E] px-5 py-2 text-sm font-semibold text-white hover:bg-[#245f48]"
              to={`/consolidation/${sessionId}/report`}
            >
              View report
            </Link>
          </div>
        </div>
      ) : null}
      <ScoreConsolidationDashboard
        key={sessionId}
        sessionId={sessionId}
        students={students}
      />
    </div>
  )
}

export default ConsolidationPage
