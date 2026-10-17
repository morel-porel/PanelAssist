import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import api from '../../api/axios'
import useSessionStore from '../../store/sessionStore'
import { startCapture, stopCapture } from '../../services/AudioCaptureService'
import TranscriptPanel from './TranscriptPanel'
import RubricScoringPanel from './RubricScoringPanel'
import ScoreSubmitBar from './ScoreSubmitBar'
import StudentSwitcher from './StudentSwitcher'
import DocumentVerificationPanel from '../../component/DocumentVerification/DocumentVerificationPanel'
import ScoreConfirmationModal from '../../component/ui/ScoreConfirmationModal'
import MicrophoneWarningBanner from '../../component/ui/MicrophoneWarningBanner'

import { normalizeCriteria } from '../../utils/rubric.js'
import { hasStudentId } from '../../utils/studentId.js'

function getStoredToken() {
  return sessionStorage.getItem('jwt_token') ?? sessionStorage.getItem('jwt')
}

function getStudentId(student) {
  return student?.id ?? student?.student_id ?? student?.studentId ?? null
}

function getStudentName(student) {
  return (
    student?.name ??
    student?.full_name ??
    student?.student_name ??
    student?.studentName ??
    'No student selected'
  )
}

function hasSubmittedScore(student, submittedScores) {
  const keys = [
    student?.id,
    student?.student_id,
    student?.studentId,
  ].filter((key) => key !== null && key !== undefined)

  return keys.some((key) => Boolean(submittedScores?.[key]))
}

function createScoringUrl({ sessionId, panelistId, token }) {
  const apiUrl = import.meta.env.VITE_API_URL || window.location.origin
  const normalizedUrl = new URL(apiUrl)
  const scheme = normalizedUrl.protocol === 'https:' ? 'wss' : 'ws'
  const url = new URL(`${scheme}://${normalizedUrl.host}/stream/scoring`)

  url.searchParams.set('session_id', sessionId)
  url.searchParams.set('panelist_id', panelistId)

  if (token) {
    url.searchParams.set('token', token)
  }

  return url.toString()
}

function normalizeTranscriptEvent(eventData) {
  try {
    const parsedEvent = JSON.parse(eventData)

    if (parsedEvent.type && parsedEvent.type !== 'transcript_segment') {
      return null
    }

    return {
      id: parsedEvent.sequence_number ?? `${Date.now()}-${Math.random()}`,
      studentId: parsedEvent.student_id ?? parsedEvent.studentId ?? null,
      text: parsedEvent.text ?? '',
    }
  } catch {
    return {
      id: `${Date.now()}-${Math.random()}`,
      text: eventData,
    }
  }
}

function normalizeSuggestionPayload(payload) {
  if (payload.type === 'score_suggestions' && Array.isArray(payload.suggestions)) {
    return payload.suggestions
  }

  if (payload.type === 'score_suggestion' && payload.suggestion) {
    return [payload.suggestion]
  }

  if (payload.type === 'score_suggestion') {
    return [payload]
  }

  return []
}

function mapSuggestionsByCriterion(suggestions) {
  return suggestions.reduce((mappedSuggestions, suggestion) => {
    const criterionId =
      suggestion.criterion_id ??
      suggestion.criterionId ??
      suggestion.id ??
      suggestion.criterion ??
      suggestion.criterion_name ??
      suggestion.name

    if (criterionId) {
      mappedSuggestions[criterionId] = suggestion
    }

    return mappedSuggestions
  }, {})
}

// ---------------------------------------------------------------------------

function SessionDashboard() {
  const navigate = useNavigate()
  const { sessionId: routeSessionId } = useParams()

  const [micPermissionDenied, setMicPermissionDenied] = useState(false)
  const [activePanel, setActivePanel] = useState('rubric')
  const [scoringSocketLive, setScoringSocketLive] = useState(false)
  const [audioCaptureEnabled, setAudioCaptureEnabled] = useState(false)
  const [audioStatus, setAudioStatus] = useState('Idle')
  const [sessionError, setSessionError] = useState('')
  const [sessionActiveBanner, setSessionActiveBanner] = useState(false)
  const [closing, setClosing] = useState(false)
  const prevSessionStatusRef = useRef(null)
  const sessionStatusPollRef = useRef(null)

  // submitAttempted lives here so both RubricScoringPanel (highlights) and
  // ScoreSubmitBar (fires the attempt) share the same flag.
  const [submitAttempted, setSubmitAttempted] = useState(false)

  // Confirmation modal state.
  const [modalOpen, setModalOpen]               = useState(false)
  const [modalStudentName, setModalStudentName] = useState('')
  const [modalCriteriaCount, setModalCriteriaCount] = useState(4)

  const isAuthenticated = Boolean(getStoredToken())

  const storedSessionId     = useSessionStore((s) => s.sessionId)
  const sessionId           = routeSessionId ?? storedSessionId
  const panelistId          = useSessionStore((s) => s.panelistId)
  const panelistName        = useSessionStore((s) => s.panelistName)
  const defenseTitle        = useSessionStore((s) => s.defenseTitle)
  const sessionTitle        = useSessionStore((s) => s.sessionTitle)
  const rubricConfig        = useSessionStore((s) => s.rubricConfig)
  const studentList         = useSessionStore((s) => s.studentList)
  const currentStudentIndex = useSessionStore((s) => s.currentStudentIndex)
  const transcriptBuffer    = useSessionStore((s) => s.transcriptBuffer)
  const scoreSuggestions    = useSessionStore((s) => s.scoreSuggestions)
  const reasonDrafts = useSessionStore((s) => s.reasonDrafts)
  const setReasonDrafts = useSessionStore((s) => s.setReasonDrafts)
  const restoreSubmittedAssessment = useSessionStore((s) => s.restoreSubmittedAssessment)
  const overrideScores      = useSessionStore((s) => s.overrideScores)
  const submittedScores     = useSessionStore((s) => s.submittedScores)
  const appendTranscriptSegmentForStudent = useSessionStore((s) => s.appendTranscriptSegmentForStudent)
  const mergeScoreSuggestionsForStudent   = useSessionStore((s) => s.mergeScoreSuggestionsForStudent)
  const automaticClaimsByStudent = useSessionStore((s) => s.automaticClaimsByStudent)
  const recordAutomaticClaimForStudent = useSessionStore((s) => s.recordAutomaticClaimForStudent)
  const setOverrideScores       = useSessionStore((s) => s.setOverrideScores)
  const sessionStatus           = useSessionStore((s) => s.sessionStatus)
  const setSessionStatus        = useSessionStore((s) => s.setSessionStatus)
  const setSessionMetadata      = useSessionStore((s) => s.setSessionMetadata)
  const clearSession               = useSessionStore((s) => s.clearSession)

  const currentStudent     = studentList[currentStudentIndex]
  const currentStudentId   = getStudentId(currentStudent)
  const currentStudentName = getStudentName(currentStudent)
  const currentStudentSubmitted = hasSubmittedScore(currentStudent, submittedScores)
  const dashboardTitle = defenseTitle ?? sessionTitle ?? 'Untitled defense'
  const panelistDashboardLabel = panelistName
    ? `${panelistName} Dashboard`
    : 'Panelist Dashboard'
  const isActive = sessionStatus === 'Active'

  // Stable criteria list shared between RubricScoringPanel and ScoreSubmitBar.
  const panelTabs = [
    { id: 'rubric', label: 'Rubric Scoring' },
    { id: 'verification', label: 'Document Verification' },
  ]
  const criteria = useMemo(() => normalizeCriteria(rubricConfig), [rubricConfig])

  useEffect(() => {
    if (!sessionId || !panelistId || !getStoredToken()) return
    let cancelled = false
    api.get(`/api/reports/sessions/${sessionId}/summary`).then(({ data }) => {
      if (cancelled) return
      for (const student of data.students ?? []) {
        if (!student.details_visible) continue
        const scores = (student.criteria ?? []).map((criterion) => {
          const own = criterion.panelist_scores.find((score) => score.panelist_id === panelistId)
          return { criterion: criterion.criterion_name, value: own?.final_score, reason: own?.reason }
        })
        if (scores.length && scores.every((score) => score.value != null)) {
          restoreSubmittedAssessment(student.student_id, scores, criteria)
        }
      }
    }).catch(() => { /* Consolidation provides retry/error feedback; keep local drafts. */ })
    return () => { cancelled = true }
  }, [sessionId, panelistId, criteria, restoreSubmittedAssessment])

  // ------------------------------------------------------------------
  // Auth guard
  // ------------------------------------------------------------------
  useEffect(() => {
    if (!getStoredToken()) {
      navigate('/login', { replace: true })
    }
  }, [navigate])

  useEffect(() => {
    if (!sessionId || !getStoredToken()) return
    api.get(`/api/sessions/${sessionId}/readiness`)
      .then((response) => setSessionStatus(response.data?.status ?? null))
      .catch((error) => setSessionError(
        error?.response?.data?.detail ?? 'Unable to load session status',
      ))
  }, [sessionId, setSessionStatus])

  useEffect(() => {
    if (!sessionId || !panelistId || panelistName || !getStoredToken()) return

    api.get(`/api/sessions/${sessionId}/panelists`)
      .then((response) => {
        const panelists = Array.isArray(response.data?.panelists)
          ? response.data.panelists
          : []
        const currentPanelist = panelists.find(
          (panelist) => String(panelist.panelist_id) === String(panelistId),
        )

        if (currentPanelist?.name) {
          setSessionMetadata({ panelistName: currentPanelist.name })
        }
      })
      .catch(() => {
        // Keep the generic label; the dashboard should never expose raw ids here.
      })
  }, [panelistId, panelistName, sessionId, setSessionMetadata])

  useEffect(() => {
    const clearSessionStatusPoll = () => {
      if (sessionStatusPollRef.current) {
        window.clearInterval(sessionStatusPollRef.current)
        sessionStatusPollRef.current = null
      }
    }

    if (!sessionId || !getStoredToken() || sessionStatus === 'Active' || sessionStatus === 'Closed') {
      clearSessionStatusPoll()
      return undefined
    }

    sessionStatusPollRef.current = window.setInterval(async () => {
      try {
        const response = await api.get(`/api/sessions/${sessionId}/readiness`)
        const nextStatus = response.data?.status ?? null
        setSessionStatus(nextStatus)

        if (nextStatus === 'Active' || nextStatus === 'Closed') {
          clearSessionStatusPoll()
        }
      } catch {
        // Keep polling; the initial load effect owns the visible error state.
      }
    }, 5000)

    return () => {
      clearSessionStatusPoll()
    }
  }, [sessionId, sessionStatus, setSessionStatus])

  useEffect(() => {
    const prevSessionStatus = prevSessionStatusRef.current
    let dismissTimer

    if (prevSessionStatus !== null && prevSessionStatus !== 'Active' && sessionStatus === 'Active') {
      setSessionActiveBanner(true)
      dismissTimer = window.setTimeout(() => {
        setSessionActiveBanner(false)
      }, 5000)
    }

    prevSessionStatusRef.current = sessionStatus

    return () => {
      if (dismissTimer) {
        window.clearTimeout(dismissTimer)
      }
    }
  }, [sessionStatus])

  // ------------------------------------------------------------------
  // Microphone permission denied
  // ------------------------------------------------------------------
  useEffect(() => {
    const onPermissionDenied = () => {
      setMicPermissionDenied(true)
      setAudioCaptureEnabled(false)
      setAudioStatus('Permission denied')
    }
    const onInterruption = (event) => {
      setMicPermissionDenied(true)
      setAudioCaptureEnabled(false)
      setAudioStatus(event.detail?.reason ?? 'Interrupted')
    }
    const onResumed = () => {
      setMicPermissionDenied(false)
      setAudioStatus('Live')
    }
    const onDisconnected = () => {
      setAudioCaptureEnabled(false)
      setAudioStatus('Closed')
    }

    window.addEventListener('microphone-permission-denied', onPermissionDenied)
    window.addEventListener('audio-capture-interruption', onInterruption)
    window.addEventListener('audio-capture-connected', onResumed)
    window.addEventListener('audio-capture-disconnected', onDisconnected)

    return () => {
      window.removeEventListener('microphone-permission-denied', onPermissionDenied)
      window.removeEventListener('audio-capture-interruption', onInterruption)
      window.removeEventListener('audio-capture-connected', onResumed)
      window.removeEventListener('audio-capture-disconnected', onDisconnected)
    }
  }, [])

  // ------------------------------------------------------------------
  // Transcript events from the existing audio capture service
  // ------------------------------------------------------------------
  useEffect(() => {
    const onTranscriptSegment = (event) => {
      const segment = normalizeTranscriptEvent(event.detail?.data)

      if (!hasStudentId(segment?.studentId) || !segment?.text?.trim()) {
        return
      }

      appendTranscriptSegmentForStudent(segment.studentId, segment)
    }

    window.addEventListener('transcript-segment-received', onTranscriptSegment)

    return () => {
      window.removeEventListener('transcript-segment-received', onTranscriptSegment)
    }
  }, [appendTranscriptSegmentForStudent])

  // ------------------------------------------------------------------
  // Audio capture lifecycle — restart when student changes
  // ------------------------------------------------------------------
  useEffect(() => {
    const token = getStoredToken()

    if (
      !audioCaptureEnabled ||
      !isActive ||
      !token ||
      !sessionId ||
      !panelistId ||
      !hasStudentId(currentStudentId)
    ) {
      return undefined
    }

    startCapture({
      sessionId,
      studentId: currentStudentId,
      panelistId,
      token,
    })

    return () => stopCapture()
  }, [audioCaptureEnabled, isActive, sessionId, panelistId, currentStudentId])

  // ------------------------------------------------------------------
  // Scoring WebSocket lifecycle
  // ------------------------------------------------------------------
  useEffect(() => {
    const token = getStoredToken()

    if (!isActive || !token || !sessionId || !panelistId) {
      return undefined
    }

    const websocket = new WebSocket(
      createScoringUrl({ sessionId, panelistId, token }),
    )
    let closedByCleanup = false

    websocket.addEventListener('open', () => {
      setScoringSocketLive(true)
    })

    websocket.addEventListener('message', (event) => {
      let payload

      try {
        payload = JSON.parse(event.data)
      } catch {
        console.warn('Ignoring malformed scoring WebSocket message')
        return
      }

      if (payload.type === 'microphone_interruption') {
        setMicPermissionDenied(true)
        return
      }

      if (payload.type === 'microphone_resumed') {
        setMicPermissionDenied(false)
        return
      }

      const payloadStudentId = payload.student_id ?? payload.studentId
      if (!hasStudentId(payloadStudentId)) {
        return
      }

      if (
        (payload.type === 'claim_retrieval' || payload.type === 'claim_retrieval_error') &&
        payload.session_id === sessionId
      ) {
        recordAutomaticClaimForStudent(payloadStudentId, {
          transcriptSegmentId: payload.transcript_segment_id,
          claimText: payload.claim_text,
          detectedAt: payload.detected_at,
          results: Array.isArray(payload.results) ? payload.results : [],
          errorMessage: payload.type === 'claim_retrieval_error' ? payload.message : '',
        })
        return
      }

      const suggestions = normalizeSuggestionPayload(payload)
      if (suggestions.length === 0) {
        return
      }

      mergeScoreSuggestionsForStudent(
        payloadStudentId,
        mapSuggestionsByCriterion(suggestions),
      )
    })

    websocket.addEventListener('error', (event) => {
      console.warn('Scoring WebSocket error', event)
    })

    websocket.addEventListener('close', (event) => {
      setScoringSocketLive(false)

      if (!closedByCleanup) {
        console.warn('Scoring WebSocket closed', event.code, event.reason)
      }
    })

    return () => {
      closedByCleanup = true
      setScoringSocketLive(false)
      websocket.close(1000, 'Session dashboard unmounted')
    }
  }, [isActive, mergeScoreSuggestionsForStudent, panelistId, recordAutomaticClaimForStudent, sessionId])

  // ------------------------------------------------------------------
  // Handlers
  // ------------------------------------------------------------------
  const handleScoresChange = useCallback((scores) => {
    setOverrideScores(scores)
  }, [setOverrideScores])

  const handleSubmitAttempt = useCallback(() => {
    setSubmitAttempted(true)
  }, [])

  const handleSubmitSuccess = useCallback(({ studentName, criteriaCount }) => {
    setModalStudentName(studentName)
    setModalCriteriaCount(criteriaCount)
    setModalOpen(true)
  }, [])

  const handleToggleMicrophone = useCallback(() => {
    if (audioCaptureEnabled) {
      stopCapture()
      setAudioCaptureEnabled(false)
      setAudioStatus('Closed')
      return
    }

    setMicPermissionDenied(false)
    setAudioCaptureEnabled(true)
    setAudioStatus('Starting')
  }, [audioCaptureEnabled])

  const handleModalDone = useCallback(() => {
    setModalOpen(false)
    setSubmitAttempted(false)
  }, [])

  const handleViewConsolidation = useCallback(() => {
    if (!sessionId) return
    setModalOpen(false)
    setSubmitAttempted(false)
    navigate(`/consolidation/${sessionId}`)
  }, [navigate, sessionId])

  const handleOpenConsolidation = useCallback(() => {
    if (!sessionId) return
    if (audioCaptureEnabled && !window.confirm(
      'Leaving this page will stop the microphone. Continue to consolidation?')) return
    navigate(`/consolidation/${sessionId}`)
  }, [audioCaptureEnabled, navigate, sessionId])

  const handleCloseSession = useCallback(async () => {
    if (!sessionId || !window.confirm('Close this session and continue to consolidation?')) return
    setClosing(true)
    setSessionError('')
    try {
      const response = await api.post(`/api/sessions/${sessionId}/close`)
      setSessionStatus(response.data.status)
      stopCapture()
      navigate(`/consolidation/${sessionId}`)
    } catch (error) {
      const detail = error?.response?.data?.detail
      setSessionError(typeof detail === 'string' ? detail : 'Could not close session')
    } finally {
      setClosing(false)
    }
  }, [navigate, sessionId, setSessionStatus])

  const handleSignOut = useCallback(() => {
    if (!window.confirm('Sign out of this session?')) return
    stopCapture()
    sessionStorage.removeItem('jwt_token')
    sessionStorage.removeItem('jwt')
    clearSession()
    navigate('/login', { replace: true })
  }, [clearSession, navigate])

  // ------------------------------------------------------------------
  // Render
  // ------------------------------------------------------------------
  if (!isAuthenticated) return null

  return (
    <div className="flex h-screen flex-col bg-[#F0EFEA] text-[#245f48]">
      {/* Header */}
      <header className="flex flex-col gap-4 border-b border-[#D5D3CC] bg-white px-6 py-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wide text-[#2E7D5E]">
            Defense session
          </p>
          <h1 className="mt-1 truncate text-2xl font-semibold text-[#245f48]">
            {dashboardTitle}
          </h1>
          <span className="mt-2 inline-flex rounded-full border border-[#2E7D5E]/30 bg-[#2E7D5E]/10 px-3 py-1 text-xs font-semibold text-[#2E7D5E]">
            Status: {sessionStatus ?? 'Loading'}
          </span>
          <div className="mt-3 ms-2 inline-flex rounded-md border border-[#D5D3CC] bg-[#F0EFEA] px-3 py-1 text-sm font-semibold text-[#245f48]">
            {panelistDashboardLabel}
          </div>
        </div>
        <div className="flex flex-col gap-3 lg:items-end">
          <div className="flex max-w-full flex-col gap-2 lg:items-end">
            <span className="text-xs font-semibold uppercase tracking-wide text-[#2E7D5E]">
              Now evaluating
            </span>
            {isActive && <StudentSwitcher />}
            <span className="text-xs font-medium text-[#245f48]/65">
              Active student: {currentStudentName}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2 lg:justify-end">
            {isActive && (
              <button
                className="rounded-full border border-red-600 px-3 py-1 text-xs font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50"
                disabled={closing}
                onClick={handleCloseSession}
                type="button"
              >
                {closing ? 'Closing...' : 'Close Session'}
              </button>
            )}
            {isActive && sessionId && (
              <button
                className="rounded-full px-3 py-1 text-xs font-semibold text-white bg-[#2E7D5E] hover:bg-[#245f48] transition-colors"
                onClick={handleOpenConsolidation}
                type="button"
              >
                View consolidation
              </button>
            )}
            <button
              className="rounded-full px-3 py-1 text-xs font-semibold text-white bg-[#2E7D5E] hover:bg-[#245f48] transition-colors"
              onClick={handleSignOut}
              type="button"
            >
              Sign out
            </button>
            <button
              className={[
                'rounded-full px-3 py-1 text-xs font-semibold text-white transition-colors',
                audioCaptureEnabled
                  ? 'bg-red-600 hover:bg-red-700'
                  : 'bg-[#2E7D5E] hover:bg-[#245f48]',
              ].join(' ')}
              disabled={!isActive}
              onClick={handleToggleMicrophone}
              type="button"
            >
              {audioCaptureEnabled ? 'Stop microphone' : 'Start microphone'}
            </button>
            <span className="text-xs font-medium text-[#245f48]/65">
              Mic: {audioStatus}
            </span>
            <span className="text-xs font-medium text-[#245f48]/65">
              Scoring stream: {scoringSocketLive ? 'Live' : 'Closed'}
            </span>
          </div>
        </div>
      </header>

      {sessionActiveBanner && (
        <div className="mx-6 mt-4 flex items-center justify-between rounded-lg border border-[#2E7D5E]/30 bg-[#2E7D5E]/10 px-4 py-3 text-sm font-semibold text-[#2E7D5E]">
          <span>
            Session is now Active — live transcript, scoring, and document verification are ready.
          </span>
          <button
            aria-label="Dismiss active session notification"
            className="ml-4 text-[#2E7D5E]/60 hover:text-[#2E7D5E]"
            onClick={() => setSessionActiveBanner(false)}
            type="button"
          >
            ×
          </button>
        </div>
      )}

      {sessionError && (
        <div className="mx-6 mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {sessionError}
        </div>
      )}

      {!isActive && (
        <div className="m-6 rounded-xl border border-[#D5D3CC] bg-white p-8 text-center">
          <h2 className="text-xl font-semibold text-[#245f48]">
            {sessionStatus === 'Closed' ? 'This session is closed' : 'This session is not active'}
          </h2>
          <p className="mt-2 text-sm text-[#245f48]/70">
            Live transcript, scoring, and document actions are available only while the session is Active.
          </p>
          {sessionStatus === 'Closed' && sessionId && (
            <button
              className="mt-4 rounded-full px-5 py-2 text-sm font-semibold text-white bg-[#2E7D5E] hover:bg-[#245f48]"
              onClick={() => navigate(`/consolidation/${sessionId}`)}
              type="button"
            >
              View consolidation
            </button>
          )}
        </div>
      )}

      {isActive && !hasStudentId(currentStudentId) && (
        <div className="m-6 rounded-xl border border-amber-200 bg-amber-50 p-6 text-center text-sm font-medium text-amber-800">
          Select an active student to continue.
        </div>
      )}

      {/* Microphone warning banner */}
      {micPermissionDenied && (
        <div className="mx-6 mt-4">
          <MicrophoneWarningBanner visible={micPermissionDenied} />
        </div>
      )}

      {/* Main content area */}
      {isActive && hasStudentId(currentStudentId) && <main
        className="flex min-h-0 flex-1"
        data-panelist-id={panelistId ?? ''}
        data-session-id={sessionId ?? ''}
      >
        <TranscriptPanel segments={transcriptBuffer} />
        <aside className="flex h-full w-[420px] shrink-0 flex-col border-l border-[#D5D3CC] bg-[#F0EFEA] lg:w-[460px] xl:w-[520px]">
          <div className="border-b border-[#D5D3CC] bg-white px-4 py-3">
            <div
              aria-label="Right panel selector"
              className="grid grid-cols-2 rounded-lg border border-[#D5D3CC] bg-[#F0EFEA] p-1"
              role="tablist"
            >
              {panelTabs.map((tab) => {
                const isActive = activePanel === tab.id
                const tabId = `right-panel-tab-${tab.id}`
                const panelId = `right-panel-${tab.id}`

                return (
                  <button
                    aria-controls={panelId}
                    aria-selected={isActive}
                    className={[
                      'rounded-md px-3 py-2 text-sm font-semibold transition-colors',
                      'focus:outline-none focus:ring-2 focus:ring-[#2E7D5E]/30',
                      isActive
                        ? 'bg-white text-[#245f48] shadow-sm'
                        : 'text-[#245f48]/70 hover:bg-white/70 hover:text-[#245f48]',
                    ].join(' ')}
                    id={tabId}
                    key={tab.id}
                    onClick={() => setActivePanel(tab.id)}
                    role="tab"
                    type="button"
                  >
                    {tab.label}
                  </button>
                )
              })}
            </div>
          </div>

          <div className="min-h-0 flex-1 overflow-hidden">
            <div
              aria-hidden={activePanel !== 'rubric'}
              aria-labelledby="right-panel-tab-rubric"
              className={activePanel === 'rubric' ? 'h-full' : 'hidden'}
              id="right-panel-rubric"
              role="tabpanel"
            >
              <RubricScoringPanel
                onScoresChange={handleScoresChange}
                overrideScores={overrideScores}
                reasonDrafts={reasonDrafts}
                onReasonsChange={setReasonDrafts}
                readOnly={currentStudentSubmitted}
                rubricConfig={rubricConfig}
                scoreSuggestions={scoreSuggestions}
                submitAttempted={submitAttempted}
              />
            </div>

            <div
              aria-hidden={activePanel !== 'verification'}
              aria-labelledby="right-panel-tab-verification"
              className={activePanel === 'verification' ? 'h-full overflow-y-auto bg-white' : 'hidden'}
              id="right-panel-verification"
              role="tabpanel"
            >
              <DocumentVerificationPanel
                automaticClaims={hasStudentId(currentStudentId)
                  ? automaticClaimsByStudent[String(currentStudentId)] ?? []
                  : []}
                sessionId={sessionId}
                studentId={currentStudentId}
                studentName={currentStudentName}
              />
            </div>
          </div>
        </aside>
      </main>}

      {/* Bottom bar — replaces ScoreSubmitBarStub */}
      {isActive && hasStudentId(currentStudentId) && <ScoreSubmitBar key={currentStudentId}
        criteria={criteria}
        isSubmitted={currentStudentSubmitted}
        overrideScores={overrideScores}
        reasonDrafts={reasonDrafts}
        studentName={currentStudentName}
        studentId={currentStudentId}
        onSubmitAttempt={handleSubmitAttempt}
        onSuccess={handleSubmitSuccess}
      />}

      {/* Confirmation modal */}
      <ScoreConfirmationModal
        isOpen={modalOpen}
        studentName={modalStudentName}
        criteriaCount={modalCriteriaCount}
        onDone={handleModalDone}
        onViewConsolidation={handleViewConsolidation}
        sessionId={sessionId}
      />
    </div>
  )
}

export default SessionDashboard
