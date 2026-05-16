import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import useSessionStore from '../../store/sessionStore'
import { startCapture, stopCapture } from '../../services/AudioCaptureService'
import TranscriptPanel from './TranscriptPanel'
import MicrophoneWarningBanner from '../../component/ui/MicrophoneWarningBanner'

const defaultCriteria = [
    'Clarity',
    'Pacing',
    'Technical Vocabulary Use',
    'Coherence',
]

function StubLabel({ children }) {
    return (
        <span className="inline-flex w-fit rounded-sm border border-[#D5D3CC] bg-[#F0EFEA] px-2 py-1 text-xs font-semibold uppercase tracking-wide text-[#245f48]">
            {children}
        </span>
    )
}

function RubricScoringPanelStub({ rubricConfig }) {
    const criteria =
        rubricConfig.length > 0
            ? rubricConfig.slice(0, 4).map((criterion) => criterion.criterion_name)
            : defaultCriteria

    return (
        <aside className="flex h-full w-[380px] flex-col bg-[#F0EFEA]">
            <div className="border-b border-[#D5D3CC] px-5 py-4">
                <StubLabel>RubricScoringPanel stub - replace in Task 5.1</StubLabel>
            </div>
            <div className="flex flex-1 flex-col gap-3 overflow-y-auto p-5">
                {criteria.map((criterionName) => (
                    <div
                        className="flex items-center justify-between rounded-md border border-[#D5D3CC] bg-white px-4 py-3"
                        key={criterionName}
                    >
                        <span className="text-sm font-medium text-[#245f48]">
                            {criterionName}
                        </span>
                        <span className="text-sm italic text-[#2E7D5E]">waiting&hellip;</span>
                    </div>
                ))}
            </div>
        </aside>
    )
}

function ScoreSubmitBarStub({ studentName }) {
    return (
        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-[#D5D3CC] bg-white px-6 py-4">
            <div className="flex flex-col gap-1">
                <StubLabel>ScoreSubmitBar stub - replace in Task 5.1</StubLabel>
                <p className="text-sm italic text-[#245f48]/75">
                    Suggestions only &mdash; panelist decides final
                </p>
            </div>
            <button
                className="rounded-md bg-[#2E7D5E]/55 px-4 py-2 text-sm font-semibold text-white"
                disabled
                type="button"
            >
                Submit scores for {studentName}
            </button>
        </footer>
    )
}

function SessionDashboard() {
  const navigate = useNavigate()
  const [micPermissionDenied, setMicPermissionDenied] = useState(false)
  const isAuthenticated = Boolean(
    sessionStorage.getItem('jwt') ?? sessionStorage.getItem('jwt_token'),
  )
  
  const sessionId     = useSessionStore((state) => state.sessionId)
  const panelistId    = useSessionStore((state) => state.panelistId)
  const defenseTitle  = useSessionStore((state) => state.defenseTitle)
  const rubricConfig  = useSessionStore((state) => state.rubricConfig)
  const studentList   = useSessionStore((state) => state.studentList)
  const currentStudent = studentList[0]
  const currentStudentName = currentStudent?.name ?? 'No student selected'

    useEffect(() => {
        if (!sessionStorage.getItem('jwt') && !sessionStorage.getItem('jwt_token')) {
            navigate('/', { replace: true })
        }
    }, [navigate])

   useEffect(() => {
    const onPermissionDenied = () => {
      setMicPermissionDenied(true)
    }

    window.addEventListener('microphone-permission-denied', onPermissionDenied)

    return () => {
      window.removeEventListener('microphone-permission-denied', onPermissionDenied)
    }
  }, [])

  useEffect(() => {
    if (!sessionId || !panelistId || !currentStudent?.id) {
      return undefined
    }

    startCapture({
      sessionId,
      studentId: currentStudent?.id,
      panelistId,
      token: sessionStorage.getItem('jwt_token') ?? sessionStorage.getItem('jwt'),
    })

    return () => {
      stopCapture()
    }
  }, [sessionId, panelistId, currentStudent?.id])

  useEffect(() => {
    if (!sessionId || !panelistId) return undefined;

    const token = sessionStorage.getItem('jwt') ?? sessionStorage.getItem('jwt_token');
    const scoringUrl = `ws://localhost:8000/stream/scoring?session_id=${sessionId}&panelist_id=${panelistId}&token=${token}`;
    
    console.log("Connecting to Task 3.2 Scoring Channel...");
    const scoringWs = new WebSocket(scoringUrl);

    scoringWs.onopen = () => {
      console.log("✅ Task 3.2 Backend Scoring Channel Connected Successfully!");
    };

    scoringWs.onmessage = (event) => {
      const data = JSON.parse(event.data);
      console.log("📥 Real-time Score Suggestions received on client:", data);
    };

    scoringWs.onerror = (err) => {
      console.error("❌ Scoring WebSocket Error:", err);
    };

    return () => {
      scoringWs.close();
    };
  }, [sessionId, panelistId]);

  if (!isAuthenticated) {
    return null
  }

  return (
    <div className="flex h-screen flex-col bg-[#F0EFEA] text-[#245f48]">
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

      {micPermissionDenied && (
        <div className="mx-6 mt-4">
          <MicrophoneWarningBanner visible={micPermissionDenied} />
        </div>
      )}

      <main
        className="flex min-h-0 flex-1"
        data-panelist-id={panelistId ?? ''}
        data-session-id={sessionId ?? ''}
      >
        <TranscriptPanel />
        <RubricScoringPanelStub rubricConfig={rubricConfig} />
      </main>

      <ScoreSubmitBarStub studentName={currentStudentName} />
    </div>
  )
}

export default SessionDashboard
