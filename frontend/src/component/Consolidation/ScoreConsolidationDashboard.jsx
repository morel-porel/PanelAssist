import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import api from '../../api/axios'
import ConsolidationScoreGrid from './ConsolidationScoreGrid'
import SubmissionCountBadge from './SubmissionCountBadge'
import { buildInitialConsolidationView, receiveScoreUpdate, hydrateViews, submissionStatus } from './consolidationState.js'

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

function ScoreConsolidationDashboard({ sessionId, students = [] }) {
  const [viewsByStudent, setViewsByStudent] = useState({})
  const [selectedStudentId, setSelectedStudentId] = useState(null)
  const consolidationView = viewsByStudent[selectedStudentId] ?? null
  const [assignedPanelists, setAssignedPanelists] = useState([])
  const [summaryStudents, setSummaryStudents] = useState([])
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
    if (viewsByStudent[studentId]) setSelectedStudentId(studentId)
  }, [viewsByStudent])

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

      if (parsedEvent.payload.session_id !== sessionId) return
      setViewsByStudent((current) => receiveScoreUpdate(current, parsedEvent.payload))
      return
    }

    if (parsedEvent?.type === 'submission_error') {
      if (!isValidSubmissionErrorPayload(parsedEvent.payload)) {
        console.warn('Ignoring invalid submission_error payload', parsedEvent.payload)
        return
      }

      if (parsedEvent.payload.session_id !== sessionId) return
      setSubmissionError(parsedEvent.payload)
      window.clearTimeout(errorClearTimerRef.current)
      errorClearTimerRef.current = window.setTimeout(() => {
        setSubmissionError(null)
      }, 10000)
      return
    }

    console.warn('Ignoring unrecognized consolidation WebSocket event type', parsedEvent?.type)
  }, [sessionId])

  useEffect(() => {
    if (!sessionId) {
      return
    }

    let cancelled = false

    api.get(`/api/sessions/${sessionId}/panelists`)
      .then((res) => { if (!cancelled) setAssignedPanelists(res.data.panelists ?? []) })
      .catch(() => {})

    api.get(`/api/reports/sessions/${sessionId}/summary`)
      .then((res) => {
        if (cancelled) return
        const summary = res.data ?? {}
        const nextSummaryStudents = Array.isArray(summary.students) ? summary.students : []
        const nextStudentId = nextSummaryStudents[0]?.student_id ?? null

        setSummaryStudents(
          nextSummaryStudents.map((student) => ({
            student_id: getStudentIdFromSummary(student),
            student_name: student.name,
          })),
        )
        const summaryViews = Object.fromEntries(nextSummaryStudents.map((student) => [
          student.student_id, buildInitialConsolidationView(sessionId, summary, student.student_id),
        ]))
        setViewsByStudent((current) => hydrateViews(summaryViews, current))
        setSelectedStudentId((current) => current ?? nextStudentId)
        setInitialLoadError(nextSummaryStudents.length ? null : 'No persisted score data found for this session.')
      })
      .catch(() => {
        if (cancelled) return
        setSummaryStudents([])
        setInitialLoadError('Could not load the persisted session summary.')
      })
    return () => { cancelled = true }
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
              const isActive = selectedStudentId !== null &&
                String(studentId) === String(selectedStudentId)

              return (
                <button
                  className={[
                    'mb-1 flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-left transition',
                    isActive
                      ? 'bg-[#2E7D5E] text-sm font-semibold text-white'
                      : 'border border-[#D5D3CC] text-sm text-[#245f48]/70 hover:bg-[#F0EFEA]',
                  ].join(' ')}
                  disabled={!viewsByStudent[studentId]}
                  aria-pressed={Boolean(isActive)}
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
                    {submissionStatus(viewsByStudent[studentId])}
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
