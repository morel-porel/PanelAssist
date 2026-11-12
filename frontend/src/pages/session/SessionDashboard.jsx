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
import logoWhite from '../../assets/logo-white.png'
import { isAdminSession } from '../../utils/adminSession'

function getStoredToken() {
  return sessionStorage.getItem('jwt_token') ?? sessionStorage.getItem('jwt')
}

function getSessionExitNotice(error) {
  if (error?.response?.status !== 401) return null

  const detail = error.response.data?.detail
  if (typeof detail !== 'string') return null

  const normalizedDetail = detail.toLowerCase()
  if (normalizedDetail.includes('individual panelist access code')) {
    return 'Your access has ended. Please sign in again.'
  }
  if (normalizedDetail.includes('session is closed')) {
    return 'This session has been closed.'
  }

  return null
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
  const [fetchedTitle, setFetchedTitle] = useState('')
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

  const leaveToLogin = useCallback((message) => {
    stopCapture()
    sessionStorage.removeItem('jwt_token')
    sessionStorage.removeItem('jwt')
    clearSession()
    navigate('/login', { replace: true, state: { notice: message } })
  }, [clearSession, navigate])

  const currentStudent     = studentList[currentStudentIndex]
  const currentStudentId   = getStudentId(currentStudent)
  const currentStudentName = getStudentName(currentStudent)
  const currentStudentSubmitted = hasSubmittedScore(currentStudent, submittedScores)
  const dashboardTitle = defenseTitle ?? sessionTitle ?? (fetchedTitle || 'Untitled defense')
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
      setFetchedTitle(data.session?.title ?? '')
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
    }).catch((error) => {
      if (cancelled) return
      const notice = getSessionExitNotice(error)
      if (notice) leaveToLogin(notice)
    })
    return () => { cancelled = true }
  }, [sessionId, panelistId, criteria, leaveToLogin, restoreSubmittedAssessment])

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
      .catch((error) => {
        const notice = getSessionExitNotice(error)
        if (notice) {
          leaveToLogin(notice)
          return
        }
        setSessionError(
          error?.response?.data?.detail ?? 'Unable to load session status',
        )
      })
  }, [leaveToLogin, sessionId, setSessionStatus])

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
      .catch((error) => {
        const notice = getSessionExitNotice(error)
        if (notice) {
          leaveToLogin(notice)
          return
        }
        // Keep the generic label; the dashboard should never expose raw ids here.
      })
  }, [leaveToLogin, panelistId, panelistName, sessionId, setSessionMetadata])

  useEffect(() => {
    const clearSessionStatusPoll = () => {
      if (sessionStatusPollRef.current) {
        window.clearInterval(sessionStatusPollRef.current)
        sessionStatusPollRef.current = null
      }
    }

    if (!sessionId || !getStoredToken() || sessionStatus === 'Closed') {
      clearSessionStatusPoll()
      return undefined
    }

    sessionStatusPollRef.current = window.setInterval(async () => {
      try {
        const response = await api.get(`/api/sessions/${sessionId}/readiness`)
        const nextStatus = response.data?.status ?? null
        setSessionStatus(nextStatus)

        if (nextStatus === 'Closed') {
          clearSessionStatusPoll()
        }
      } catch (error) {
        const notice = getSessionExitNotice(error)
        if (notice) {
          leaveToLogin(notice)
          return
        }
        // Keep polling; the initial load effect owns the visible error state.
      }
    }, 5000)

    return () => {
      clearSessionStatusPoll()
    }
  }, [leaveToLogin, sessionId, sessionStatus, setSessionStatus])

  useEffect(() => {
    if (sessionStatus === 'Closed') {
      leaveToLogin('This session has been closed.')
    }
  }, [leaveToLogin, sessionStatus])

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
    if (!sessionId || !window.confirm('Close this session? All panelists will be signed out.')) return
    setClosing(true)
    setSessionError('')
    try {
      await api.post(`/api/sessions/${sessionId}/close`)
      leaveToLogin('This session has been closed.')
    } catch (error) {
      const notice = getSessionExitNotice(error)
      if (notice) {
        leaveToLogin(notice)
        return
      }
      const detail = error?.response?.data?.detail
      setSessionError(typeof detail === 'string' ? detail : 'Could not close session')
    } finally {
      setClosing(false)
    }
  }, [leaveToLogin, sessionId])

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
      <header className="relative overflow-hidden bg-[#2E7D5E] px-6 py-4 text-white">
        <div className="absolute -left-20 top-20 h-64 w-80 rotate-12 rounded-[36%] bg-[#245f48]/50 blur-3xl" />
        <div className="absolute right-[-4rem] top-[-3rem] h-72 w-96 -rotate-12 rounded-[42%] bg-white/16 blur-3xl" />
        <div className="absolute left-1/3 top-1/3 h-56 w-80 rotate-6 rounded-[40%] bg-[#0B4C3B]/34 blur-3xl" />
        <div className="absolute right-10 top-[42%] h-44 w-64 -rotate-12 rounded-[34%] bg-white/14 blur-2xl" />
        <div className="absolute bottom-24 right-12 h-52 w-72 rotate-6 rounded-[34%] bg-[#0B4C3B]/42 blur-2xl" />
        <div className="absolute bottom-[-4rem] left-1/4 h-56 w-80 -rotate-6 rounded-[38%] bg-white/12 blur-3xl" />
        <div className="relative z-10 flex flex-col gap-3">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <img alt="PanelAssist" className="h-7 w-auto" src={logoWhite} />
              <p className="text-xs font-bold uppercase tracking-[0.24em] text-white/80">
                Defense session
              </p>
            </div>
            <div className="flex items-center gap-3">
              {isAdminSession() && !panelistId && sessionId && (
                <button
                  className="whitespace-nowrap text-xs font-semibold text-white/85 transition hover:text-white"
                  onClick={() => navigate(`/admin/session/${sessionId}/readiness`)}
                  type="button"
                >
                  Back to session readiness
                </button>
              )}
              <button
                className="whitespace-nowrap text-xs font-semibold text-white/85 transition hover:text-white"
                onClick={handleSignOut}
                type="button"
              >
                Sign out
              </button>
            </div>
          </div>
          <h1 className="truncate text-2xl font-semibold text-white">
            {dashboardTitle}
          </h1>
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/25 pt-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-white/30 bg-white/15 px-3 py-1 text-xs font-semibold text-white">
                Status: {sessionStatus ?? 'Loading'}
              </span>
              <span className="rounded-full border border-white/30 bg-white/15 px-3 py-1 text-xs font-semibold text-white">
                {panelistDashboardLabel}
              </span>
              <span className="text-xs font-medium text-white/80">
                Mic: {audioStatus}
              </span>
              <span className="text-xs font-medium text-white/80">
                Scoring stream: {scoringSocketLive ? 'Live' : 'Closed'}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {isActive && (
                <button
                  className="whitespace-nowrap rounded-full bg-white px-3 py-1 text-xs font-semibold text-red-700 transition hover:bg-white/90 disabled:opacity-50"
                  disabled={closing}
                  onClick={handleCloseSession}
                  type="button"
                >
                  {closing ? 'Closing...' : 'Close Session'}
                </button>
              )}
              {isActive && sessionId && (
                <button
                  className="whitespace-nowrap rounded-full bg-white px-3 py-1 text-xs font-semibold text-[#245f48] transition hover:bg-white/90 disabled:opacity-50"
                  onClick={handleOpenConsolidation}
                  type="button"
                >
                  View consolidation
                </button>
              )}
              <button
                className={[
                  'whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold transition-colors',
                  audioCaptureEnabled
                    ? 'bg-red-600 text-white hover:bg-red-700'
                    : 'bg-white text-[#245f48] hover:bg-white/90',
                ].join(' ')}
                disabled={!isActive}
                onClick={handleToggleMicrophone}
                type="button"
              >
                {audioCaptureEnabled ? 'Stop microphone' : 'Start microphone'}
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#D5D3CC] bg-white px-6 py-2">
        <div className="flex max-w-full flex-wrap items-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-wide text-[#2E7D5E]">
            Now evaluating
          </span>
          {isActive && <StudentSwitcher />}
          <span className="text-xs font-medium text-[#245f48]/65">
            Active student: {currentStudentName}
          </span>
        </div>
      </div>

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
