import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import api from '../../api/axios'
import ConsolidationScoreGrid from './ConsolidationScoreGrid'
import SubmissionCountBadge from './SubmissionCountBadge'

const MAX_RECONNECT_ATTEMPTS = 3
const RECONNECT_DELAYS_MS = [1000, 2000, 4000]

function createConsolidationSocketUrl(sessionId, token) {
  const apiUrl = import.meta.env.VITE_API_URL || window.location.origin
  const normalizedUrl = new URL(apiUrl)
  const scheme = normalizedUrl.protocol === 'https:' ? 'wss' : 'ws'

  const params = new URLSearchParams({ token })
  return `${scheme}://${normalizedUrl.host}/ws/consolidation/${encodeURIComponent(sessionId)}?${params}`
}

function isValidScoreUpdatePayload(payload) {
  if (
    !payload ||
    typeof payload.session_id !== 'string' ||
    typeof payload.student_id !== 'string' ||
    !Array.isArray(payload.criteria) ||
    !Number.isInteger(payload.submission_count) ||
    !Number.isInteger(payload.total_panelists)
  ) {
    return false
  }

  return payload.criteria.every((criterionView) => (
    criterionView &&
    typeof criterionView.criterion === 'string' &&
    Array.isArray(criterionView.scores) &&
    criterionView.scores.every((score) => (
      score &&
      typeof score.panelist_id === 'string' &&
      (typeof score.final_score === 'number' || score.final_score === null)
    ))
  ))
}

function isValidSubmissionErrorPayload(payload) {
  return Boolean(
    payload &&
    typeof payload.session_id === 'string' &&
    typeof payload.student_id === 'string' &&
    typeof payload.panelist_id === 'string' &&
    typeof payload.message === 'string',
  )
}

function derivePanelists(criteria) {
  const panelists = new Set()

  criteria.forEach((criterionView) => {
    criterionView.scores.forEach((score) => {
      panelists.add(score.panelist_id)
    })
  })

  return Array.from(panelists)
}

function getStudentId(student) {
  return student?.student_id ?? student?.id ?? student?.studentId ?? null
}

function getStudentName(student) {
  return student?.student_name ?? student?.name ?? student?.studentName ?? 'Selected student'
}

function getStudentIdFromSummary(student) {
  return student?.student_id ?? student?.id ?? student?.studentId ?? null
}

function buildInitialConsolidationView(sessionId, summaryData, fallbackStudentId) {
  const students = Array.isArray(summaryData?.students) ? summaryData.students : []
  if (students.length === 0) {
    return null
  }

  const targetStudent = students.find(
    (student) => String(getStudentIdFromSummary(student)) === String(fallbackStudentId),
  ) ?? students[0]

  if (!targetStudent) {
    return null
  }

  const criteria = (targetStudent.criteria ?? []).map((criterion) => ({
    criterion: criterion.criterion_name,
    scores: (criterion.panelist_scores ?? []).map((score) => ({
      panelist_id: score.panelist_id,
      final_score: score.final_score ?? null,
      suggestion_score: score.suggestion_score ?? null,
      override_flag: score.override_flag ?? false,
      submission_state: score.submission_state,
      panelist_name: score.panelist_name,
    })),
  }))

  return {
    session_id: sessionId,
    student_id: getStudentIdFromSummary(targetStudent),
    submission_count: targetStudent.submission_count ?? 0,
    total_panelists: targetStudent.total_panelists ?? 0,
    criteria,
  }
}

function ScoreConsolidationDashboard({ sessionId, students = [] }) {
  const [consolidationView, setConsolidationView] = useState(null)
  const [assignedPanelists, setAssignedPanelists] = useState([])
  const [summaryStudents, setSummaryStudents] = useState([])
  const [summaryData, setSummaryData] = useState(null)
  const [initialLoadError, setInitialLoadError] = useState(null)
  const [submissionError, setSubmissionError] = useState(null)
  const [wsStatus, setWsStatus] = useState('connecting')

  const wsRef = useRef(null)
  const reconnectAttemptsRef = useRef(0)
  const reconnectTimerRef = useRef(null)
  const errorClearTimerRef = useRef(null)
  const closedByUnmountRef = useRef(false)
  const reconnectScheduledRef = useRef(false)

  const effectiveStudents = students.length > 0 ? students : summaryStudents

  const activeStudent = useMemo(() => {
    if (consolidationView?.student_id) {
      const matchingStudent = effectiveStudents.find(
        (student) => String(getStudentId(student)) === String(consolidationView.student_id),
      )

      if (matchingStudent) {
        return matchingStudent
      }
    }

    return effectiveStudents.find((student) => student.status === 'active') ?? effectiveStudents[0] ?? null
  }, [consolidationView, effectiveStudents])

  const activeStudentName = getStudentName(activeStudent)
  const panelists = useMemo(() => {
    if (assignedPanelists.length > 0) {
      return assignedPanelists.map((panelist) => panelist.panelist_id)
    }

    return derivePanelists(consolidationView?.criteria ?? [])
  }, [assignedPanelists, consolidationView?.criteria])
  const visibleWsStatus = sessionId ? wsStatus : 'disconnected'

  const handleSelectStudent = useCallback((studentId) => {
    if (studentId === null || studentId === undefined || !summaryData) {
      return
    }

    const hydratedView = buildInitialConsolidationView(sessionId, summaryData, studentId)
    if (hydratedView) {
      setConsolidationView(hydratedView)
      setInitialLoadError(null)
    }
  }, [sessionId, summaryData])

  const scheduleReconnect = useCallback((connect) => {
    if (closedByUnmountRef.current || reconnectScheduledRef.current) {
      return
    }

    if (reconnectAttemptsRef.current >= MAX_RECONNECT_ATTEMPTS) {
      return
    }

    const delay = RECONNECT_DELAYS_MS[reconnectAttemptsRef.current]
    reconnectAttemptsRef.current += 1
    reconnectScheduledRef.current = true

    reconnectTimerRef.current = window.setTimeout(() => {
      reconnectScheduledRef.current = false
      connect()
    }, delay)
  }, [])

  const handleMessage = useCallback((event) => {
    if (typeof event.data !== 'string') {
      console.warn('Ignoring non-string consolidation WebSocket message')
      return
    }

    let parsedEvent

    try {
      parsedEvent = JSON.parse(event.data)
    } catch (error) {
      console.warn('Ignoring malformed consolidation WebSocket message', error)
      return
    }

    if (parsedEvent?.type === 'score_update') {
      if (!isValidScoreUpdatePayload(parsedEvent.payload)) {
        console.warn('Ignoring invalid score_update payload', parsedEvent.payload)
        return
      }

      setConsolidationView(parsedEvent.payload)
      return
    }

    if (parsedEvent?.type === 'submission_error') {
      if (!isValidSubmissionErrorPayload(parsedEvent.payload)) {
        console.warn('Ignoring invalid submission_error payload', parsedEvent.payload)
        return
      }

      setSubmissionError(parsedEvent.payload)
      window.clearTimeout(errorClearTimerRef.current)
      errorClearTimerRef.current = window.setTimeout(() => {
        setSubmissionError(null)
      }, 10000)
      return
    }

    console.warn('Ignoring unrecognized consolidation WebSocket event type', parsedEvent?.type)
  }, [])

  useEffect(() => {
    if (!sessionId) {
      return
    }

    api.get(`/api/sessions/${sessionId}/panelists`)
      .then((res) => setAssignedPanelists(res.data.panelists ?? []))
      .catch(() => {})

    api.get(`/api/reports/sessions/${sessionId}/summary`)
      .then((res) => {
        const summary = res.data ?? {}
        const nextSummaryStudents = Array.isArray(summary.students) ? summary.students : []
        const nextStudentId = nextSummaryStudents[0]?.student_id ?? null

        setSummaryStudents(
          nextSummaryStudents.map((student) => ({
            student_id: getStudentIdFromSummary(student),
            student_name: student.name,
            status: student.submission_state === 'Submitted' ? 'active' : 'pending',
          })),
        )
        setSummaryData(summary)

        const hydratedView = buildInitialConsolidationView(sessionId, summary, nextStudentId)
        if (hydratedView) {
          setConsolidationView(hydratedView)
          setInitialLoadError(null)
        } else {
          setConsolidationView(null)
          setInitialLoadError('No persisted score data found for this session.')
        }
      })
      .catch(() => {
        setSummaryStudents([])
        setSummaryData(null)
        setConsolidationView(null)
        setInitialLoadError('Could not load the persisted session summary.')
      })
  }, [sessionId])

  useEffect(() => {
    const token = sessionStorage.getItem('jwt_token') ?? sessionStorage.getItem('jwt')

    if (!sessionId || !token) {
      return undefined
    }

    closedByUnmountRef.current = false

    const connect = () => {
      if (closedByUnmountRef.current) {
        return
      }

      setWsStatus('connecting')

      const socket = new WebSocket(createConsolidationSocketUrl(sessionId, token))
      wsRef.current = socket

      socket.addEventListener('open', () => {
        reconnectAttemptsRef.current = 0
        reconnectScheduledRef.current = false
        setWsStatus('connected')
      })

      socket.addEventListener('message', handleMessage)

      socket.addEventListener('error', (event) => {
        console.warn('Consolidation WebSocket error', event)
        setWsStatus('disconnected')
        scheduleReconnect(connect)
      })

      socket.addEventListener('close', (event) => {
        if (closedByUnmountRef.current) {
          return
        }

        console.warn('Consolidation WebSocket closed', event.code, event.reason)
        setWsStatus('disconnected')
        scheduleReconnect(connect)
      })
    }

    connect()

    return () => {
      closedByUnmountRef.current = true
      reconnectScheduledRef.current = false
      window.clearTimeout(reconnectTimerRef.current)
      window.clearTimeout(errorClearTimerRef.current)

      if (wsRef.current) {
        wsRef.current.close(1000, 'Consolidation dashboard unmounted')
        wsRef.current = null
      }
    }
  }, [handleMessage, scheduleReconnect, sessionId])

  return (
    <div className="flex h-screen flex-col bg-[#F0EFEA] text-[#245f48]">
      {visibleWsStatus === 'disconnected' && (
        <div className="mx-6 mt-4 mb-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          Connection lost — attempting to reconnect...
        </div>
      )}

      {submissionError !== null && (
        <div className="mx-6 mt-4 mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          Score submission failed for {submissionError.panelist_id} — please resubmit
        </div>
      )}

      <div className="flex min-h-0 flex-1">
        <aside className="w-56 shrink-0 border-r border-[#D5D3CC] bg-white px-4 py-4">
          <div className="mb-3">
            <h2 className="text-xs font-semibold uppercase tracking-wide text-[#2E7D5E]">
              Students in session
            </h2>
          </div>
          <nav className="space-y-1" aria-label="Students in session">
            {effectiveStudents.map((student) => {
              const studentId = getStudentId(student)
              // Once a student is selected for viewing, the highlight follows the selection, not the live-defense pointer.
              const isActive = consolidationView?.student_id
                ? String(studentId) === String(consolidationView.student_id)
                : student.status === 'active'

              return (
                <button
                  className={[
                    'mb-1 flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-left transition',
                    isActive
                      ? 'bg-[#2E7D5E] text-sm font-semibold text-white'
                      : 'border border-[#D5D3CC] text-sm text-[#245f48]/70 hover:bg-[#F0EFEA]',
                  ].join(' ')}
                  disabled={studentId === null || !summaryData}
                  key={studentId ?? getStudentName(student)}
                  onClick={() => handleSelectStudent(studentId)}
                  type="button"
                >
                  <span className="min-w-0 truncate text-sm font-semibold">
                    {getStudentName(student)}
                  </span>
                  <span
                    className={[
                      'shrink-0 rounded-full px-2 py-0.5 text-xs',
                      isActive
                        ? 'bg-white/20'
                        : 'border border-[#D5D3CC] text-[#245f48]/50',
                    ].join(' ')}
                  >
                    {isActive ? 'Active' : 'Pending'}
                  </span>
                </button>
              )
            })}
          </nav>
        </aside>

        <main className="flex min-w-0 flex-1 flex-col overflow-auto px-6 py-4">
          <div className="mb-5 flex items-center justify-end">
            <SubmissionCountBadge
              submission_count={consolidationView?.submission_count ?? 0}
              total_panelists={consolidationView?.total_panelists ?? 0}
            />
          </div>

          {initialLoadError && consolidationView === null && assignedPanelists.length === 0 ? (
            <div className="flex flex-1 items-center justify-center rounded-lg border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-700">
              {initialLoadError}
            </div>
          ) : assignedPanelists.length === 0 && consolidationView === null ? (
            <div className="flex flex-1 items-center justify-center rounded-lg border border-[#D5D3CC] bg-white p-4 text-sm font-medium text-[#245f48]/65">
              Waiting for score submissions...
            </div>
          ) : (
            <ConsolidationScoreGrid
              criteria={consolidationView?.criteria ?? []}
              panelists={panelists}
              panelistNames={assignedPanelists}
              student_name={activeStudentName}
            />
          )}
        </main>
      </div>

      <footer className="border-t border-[#D5D3CC] bg-white px-6 py-3 text-center text-xs text-[#245f48]/65">
        Dashboard updates within ≤5 s of submission (NFR-P3) · Zero manual tabulation errors
      </footer>
    </div>
  )
}

export default ScoreConsolidationDashboard
