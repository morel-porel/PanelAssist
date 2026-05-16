import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import useSessionStore from '../../store/sessionStore'
import { startCapture, stopCapture } from '../../services/AudioCaptureService'
import TranscriptPanel from './TranscriptPanel'
import RubricScoringPanel from './RubricScoringPanel'
import ScoreSubmitBar from './ScoreSubmitBar'
import ScoreConfirmationModal from '../../component/ui/ScoreConfirmationModal'
import MicrophoneWarningBanner from '../../component/ui/MicrophoneWarningBanner'

// ---------------------------------------------------------------------------
// Criteria normalisation
// Derives a flat [{ id, name }] array from whatever shape rubricConfig arrives
// in, matching the same logic already used inside RubricScoringPanel.
// Both ScoreSubmitBar (completeness check + payload) and RubricScoringPanel
// (rendering) must work from the same ordered list.
// ---------------------------------------------------------------------------
const DEFAULT_CRITERIA = [
  { id: 'clarity',                name: 'Clarity' },
  { id: 'pacing',                 name: 'Pacing' },
  { id: 'technical-vocabulary-use', name: 'Technical Vocabulary Use' },
  { id: 'coherence',              name: 'Coherence' },
]

function normalizeCriteria(rubricConfig) {
  const raw = Array.isArray(rubricConfig)
    ? rubricConfig
    : rubricConfig?.criteria

  if (!Array.isArray(raw) || raw.length === 0) return DEFAULT_CRITERIA

  return raw.slice(0, 4).map((c) => ({
    id:   c.criterion_id ?? c.criterionId ?? c.id ?? c.criterion_name ?? c.name,
    name: c.criterion_name ?? c.criterionName ?? c.name ?? String(c),
  }))
}

// ---------------------------------------------------------------------------

function SessionDashboard() {
  const navigate = useNavigate()

  const [micPermissionDenied, setMicPermissionDenied] = useState(false)

  // submitAttempted lives here so both RubricScoringPanel (highlights) and
  // ScoreSubmitBar (fires the attempt) share the same flag.
  const [submitAttempted, setSubmitAttempted] = useState(false)

  // Scores exposed upward from RubricScoringPanel via onScoresChange.
  const [overrideScores, setOverrideScores] = useState({})

  // Confirmation modal state.
  const [modalOpen, setModalOpen]               = useState(false)
  const [modalStudentName, setModalStudentName] = useState('')
  const [modalCriteriaCount, setModalCriteriaCount] = useState(4)

  const isAuthenticated = Boolean(
    sessionStorage.getItem('jwt') ?? sessionStorage.getItem('jwt_token'),
  )

  const sessionId           = useSessionStore((s) => s.sessionId)
  const panelistId          = useSessionStore((s) => s.panelistId)
  const defenseTitle        = useSessionStore((s) => s.defenseTitle)
  const rubricConfig        = useSessionStore((s) => s.rubricConfig)
  const studentList         = useSessionStore((s) => s.studentList)
  const currentStudentIndex = useSessionStore((s) => s.currentStudentIndex)
  const advanceStudent      = useSessionStore((s) => s.advanceStudent)

  const currentStudent     = studentList[currentStudentIndex]
  const currentStudentName = currentStudent?.name ?? 'No student selected'

  // Stable criteria list shared between RubricScoringPanel and ScoreSubmitBar.
  const criteria = normalizeCriteria(rubricConfig)

  // ------------------------------------------------------------------
  // Auth guard
  // ------------------------------------------------------------------
  useEffect(() => {
    if (!sessionStorage.getItem('jwt') && !sessionStorage.getItem('jwt_token')) {
      navigate('/', { replace: true })
    }
  }, [navigate])

  // ------------------------------------------------------------------
  // Microphone permission denied
  // ------------------------------------------------------------------
  useEffect(() => {
    const onPermissionDenied = () => setMicPermissionDenied(true)
    window.addEventListener('microphone-permission-denied', onPermissionDenied)
    return () => window.removeEventListener('microphone-permission-denied', onPermissionDenied)
  }, [])

  // ------------------------------------------------------------------
  // Audio capture lifecycle — restart when student changes
  // ------------------------------------------------------------------
  useEffect(() => {
    if (!sessionId || !panelistId || !currentStudent?.id) return undefined

    startCapture({
      sessionId,
      studentId: currentStudent.id,
      panelistId,
      token: sessionStorage.getItem('jwt_token') ?? sessionStorage.getItem('jwt'),
    })

    return () => stopCapture()
  }, [sessionId, panelistId, currentStudent?.id])

  // ------------------------------------------------------------------
  // Handlers
  // ------------------------------------------------------------------
  const handleScoresChange = useCallback((scores) => {
    setOverrideScores(scores)
  }, [])

  const handleSubmitAttempt = useCallback(() => {
    setSubmitAttempted(true)
  }, [])

  const handleSubmitSuccess = useCallback(({ studentName, criteriaCount }) => {
    setModalStudentName(studentName)
    setModalCriteriaCount(criteriaCount)
    setModalOpen(true)
  }, [])

  const handleModalDone = useCallback(() => {
    setModalOpen(false)
    // Reset per-student state before moving on.
    setSubmitAttempted(false)
    setOverrideScores({})
    advanceStudent()
  }, [advanceStudent])

  // ------------------------------------------------------------------
  // Render
  // ------------------------------------------------------------------
  if (!isAuthenticated) return null

  return (
    <div className="flex h-screen flex-col bg-[#F0EFEA] text-[#245f48]">
      {/* Header */}
      <header className="flex items-center justify-between gap-4 border-b border-[#D5D3CC] bg-white px-6 py-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-[#2E7D5E]">
            Defense session
          </p>
          <h1 className="mt-1 text-2xl font-semibold text-[#245f48]">
            {defenseTitle ?? 'Untitled defense'}
          </h1>
        </div>
        <div className="flex flex-col items-end gap-1">
          <span className="text-xs font-semibold uppercase tracking-wide text-[#2E7D5E]">
            Now evaluating
          </span>
          <span className="rounded-full border border-[#2E7D5E] bg-[#2E7D5E]/10 px-3 py-1 text-sm font-semibold text-[#245f48]">
            {currentStudentName}
          </span>
        </div>
      </header>

      {/* Microphone warning banner */}
      {micPermissionDenied && (
        <div className="mx-6 mt-4">
          <MicrophoneWarningBanner visible={micPermissionDenied} />
        </div>
      )}

      {/* Main content area */}
      <main
        className="flex min-h-0 flex-1"
        data-panelist-id={panelistId ?? ''}
        data-session-id={sessionId ?? ''}
      >
        <TranscriptPanel />
        <RubricScoringPanel
          onScoresChange={handleScoresChange}
          panelistId={panelistId}
          rubricConfig={rubricConfig}
          sessionId={sessionId}
          submitAttempted={submitAttempted}
        />
      </main>

      {/* Bottom bar — replaces ScoreSubmitBarStub */}
      <ScoreSubmitBar
        criteria={criteria}
        overrideScores={overrideScores}
        studentName={currentStudentName}
        onSubmitAttempt={handleSubmitAttempt}
        onSuccess={handleSubmitSuccess}
      />

      {/* Confirmation modal */}
      <ScoreConfirmationModal
        isOpen={modalOpen}
        studentName={modalStudentName}
        criteriaCount={modalCriteriaCount}
        onDone={handleModalDone}
      />
    </div>
  )
}

export default SessionDashboard
