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
  const studentList = useSessionStore((state) => state.studentList)
  const currentStudentIndex = useSessionStore((state) => state.currentStudentIndex)

  const sessionId = storedSessionId ?? params.sessionId
  const students = useMemo(
    () => studentList.map((student, index) => normalizeStudent(student, index, currentStudentIndex)),
    [currentStudentIndex, studentList],
  )

  return (
    <>
      {sessionId ? (
        <Link
          className="fixed right-6 top-4 z-10 rounded-full bg-[#2E7D5E] px-5 py-2 text-sm font-semibold text-white hover:bg-[#245f48]"
          to={`/consolidation/${sessionId}/report`}
        >
          View report
        </Link>
      ) : null}
      <ScoreConsolidationDashboard
        sessionId={sessionId}
        students={students}
      />
    </>
  )
}

export default ConsolidationPage
