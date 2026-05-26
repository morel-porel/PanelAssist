import { useMemo } from 'react'
import { useParams } from 'react-router-dom'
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
    <ScoreConsolidationDashboard
      sessionId={sessionId}
      students={students}
    />
  )
}

export default ConsolidationPage
