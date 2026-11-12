import { useMemo } from 'react'
import { Link, useParams } from 'react-router-dom'
import ScoreConsolidationDashboard from '../../component/Consolidation/ScoreConsolidationDashboard'
import useSessionStore from '../../store/sessionStore'
import { isAdminSession } from '../../utils/adminSession'
import logoWhite from '../../assets/logo-white.png'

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
  const isAdminViewer = !isPanelistViewer && isAdminSession()
  const students = useMemo(
    () => (storedSessionId === sessionId ? studentList : []).map((student, index) => normalizeStudent(student, index, currentStudentIndex)),
    [currentStudentIndex, studentList, storedSessionId, sessionId],
  )

  return (
    <div className="min-h-screen bg-[#F0EFEA] text-[#245f48]">
      {sessionId ? (
        <header className="relative overflow-hidden bg-[#2E7D5E] px-6 py-4 text-white print:bg-white print:text-black">
          <div className="absolute -left-20 top-20 h-64 w-80 rotate-12 rounded-[36%] bg-[#245f48]/50 blur-3xl print:hidden" />
          <div className="absolute right-[-4rem] top-[-3rem] h-72 w-96 -rotate-12 rounded-[42%] bg-white/16 blur-3xl print:hidden" />
          <div className="absolute left-1/3 top-1/3 h-56 w-80 rotate-6 rounded-[40%] bg-[#0B4C3B]/34 blur-3xl print:hidden" />
          <div className="absolute right-10 top-[42%] h-44 w-64 -rotate-12 rounded-[34%] bg-white/14 blur-2xl print:hidden" />
          <div className="absolute bottom-24 right-12 h-52 w-72 rotate-6 rounded-[34%] bg-[#0B4C3B]/42 blur-2xl print:hidden" />
          <div className="absolute bottom-[-4rem] left-1/4 h-56 w-80 -rotate-6 rounded-[38%] bg-white/12 blur-3xl print:hidden" />
          <div className="relative z-10 flex w-full flex-col gap-3">
            <div className="flex items-center gap-3">
              <img alt="PanelAssist" className="h-7 w-auto" src={logoWhite} />
              <p className="text-xs font-bold uppercase tracking-[0.24em] text-white/80 print:text-black">
                Consolidation
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/25 pt-3">
              {isPanelistViewer && (
                <Link
                  className="whitespace-nowrap rounded-full bg-white px-5 py-2 text-sm font-semibold text-[#245f48] transition hover:bg-white/90"
                  to={`/session/${sessionId}`}
                >
                  Back to scoring
                </Link>
              )}
              {isAdminViewer && (
                <>
                  <Link
                    className="whitespace-nowrap rounded-full bg-white px-5 py-2 text-sm font-semibold text-[#245f48] transition hover:bg-white/90"
                    to={`/session/${sessionId}`}
                  >
                    Back to defense session
                  </Link>
                  <Link
                    className="whitespace-nowrap rounded-full bg-white px-5 py-2 text-sm font-semibold text-[#245f48] transition hover:bg-white/90"
                    to={`/admin/session/${sessionId}/readiness`}
                  >
                    Back to session readiness
                  </Link>
                </>
              )}
              <Link
                className="ml-auto whitespace-nowrap rounded-full bg-white px-5 py-2 text-sm font-semibold text-[#245f48] transition hover:bg-white/90"
                to={`/consolidation/${sessionId}/report`}
              >
                View report
              </Link>
            </div>
          </div>
        </header>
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
