import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import api from '../../api/axios'

const CREATED_SESSION_STORAGE_PREFIX = 'panelassist_created_session_'

function getStoredSession(sessionId) {
  if (!sessionId) return null

  const storedSession = sessionStorage.getItem(
    `${CREATED_SESSION_STORAGE_PREFIX}${sessionId}`,
  )

  if (!storedSession) return null

  try {
    return JSON.parse(storedSession)
  } catch {
    return null
  }
}

function getErrorMessage(error, fallback) {
  const data = error?.response?.data

  if (typeof data === 'string') return data

  return data?.message ?? data?.detail ?? data?.error ?? fallback
}

function StatusPill({ ready, warning = false, children }) {
  const className = ready
    ? 'border-[#2E7D5E]/30 bg-[#2E7D5E]/10 text-[#2E7D5E]'
    : warning
      ? 'border-red-200 bg-red-50 text-red-700'
      : 'border-[#D5D3CC] bg-[#F0EFEA] text-[#245f48]/70'

  return (
    <span className={`rounded-full border px-3 py-1 text-xs font-semibold ${className}`}>
      {children}
    </span>
  )
}

function ChecklistItem({ description, ready, title, warning = false }) {
  return (
    <div className="flex flex-col gap-3 border-b border-[#D5D3CC] py-4 last:border-b-0 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="text-sm font-semibold text-[#245f48]">{title}</p>
        <p className="mt-1 text-sm text-[#245f48]/70">{description}</p>
      </div>
      <StatusPill ready={ready} warning={warning}>
        {ready ? 'Ready' : warning ? 'Needs attention' : 'Pending'}
      </StatusPill>
    </div>
  )
}

export default function SessionReadinessPage() {
  const { sessionId } = useParams()
  const { state } = useLocation()
  const session = state?.session ?? getStoredSession(sessionId)

  const [panelists, setPanelists] = useState([])
  const [panelistsLoading, setPanelistsLoading] = useState(false)
  const [panelistsError, setPanelistsError] = useState('')
  const [documentStatus, setDocumentStatus] = useState(null)
  const [documentError, setDocumentError] = useState('')
  const [documentLoading, setDocumentLoading] = useState(false)

  const students = useMemo(
    () => (Array.isArray(session?.student_names) ? session.student_names : []),
    [session],
  )

  const rubricName = session?.rubric_name ?? 'Default defense rubric'
  const documentReady = documentStatus?.indexing_status === 'ready'
  const documentFailed = documentStatus?.indexing_status === 'failed'
  const sessionReady =
    panelists.length > 0 && students.length > 0 && Boolean(rubricName) && documentReady

  const loadPanelists = useCallback(async () => {
    if (!sessionId) return

    setPanelistsLoading(true)
    setPanelistsError('')

    try {
      const response = await api.get(`/api/sessions/${sessionId}/panelists`)
      setPanelists(
        Array.isArray(response.data?.panelists) ? response.data.panelists : [],
      )
    } catch (error) {
      setPanelists([])
      setPanelistsError(getErrorMessage(error, 'Could not load panelists'))
    } finally {
      setPanelistsLoading(false)
    }
  }, [sessionId])

  const loadDocumentStatus = useCallback(async () => {
    if (!sessionId) return

    setDocumentLoading(true)
    setDocumentError('')

    try {
      const response = await api.get('/api/documents/status', {
        params: { session_id: sessionId },
      })
      setDocumentStatus(response.data)
    } catch (error) {
      setDocumentStatus(null)
      setDocumentError(getErrorMessage(error, 'No indexed document found yet'))
    } finally {
      setDocumentLoading(false)
    }
  }, [sessionId])

  useEffect(() => {
    const timerId = window.setTimeout(() => {
      loadPanelists()
      loadDocumentStatus()
    }, 0)

    return () => {
      window.clearTimeout(timerId)
    }
  }, [loadDocumentStatus, loadPanelists])

  const documentDescription = documentStatus
    ? `Latest document status: ${documentStatus.indexing_status}`
    : documentError || 'Upload and index a PDF before the defense starts.'

  return (
    <div className="min-h-screen bg-[#F0EFEA] px-6 py-8 text-[#245f48]">
      <div className="mx-auto flex max-w-4xl flex-col gap-6">
        <header className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-[#2E7D5E]">
              Admin
            </p>
            <h1 className="mt-1 text-2xl font-semibold text-[#245f48]">
              Session readiness
            </h1>
            <p className="mt-1 text-sm text-[#245f48]/70">
              Check setup status before allowing panelists to begin.
            </p>
          </div>
          <StatusPill ready={sessionReady} warning={!sessionReady}>
            {sessionReady ? 'Ready to start' : 'Setup incomplete'}
          </StatusPill>
        </header>

        <section className="rounded-lg border border-[#D5D3CC] bg-white p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-[#2E7D5E]">
            Session
          </p>
          <div className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
            <p>Session ID: {sessionId}</p>
            <p>Session code: {session?.session_code ?? 'Unavailable'}</p>
            <p>Title: {session?.title ?? 'Unavailable'}</p>
            <p>Status: {session?.status ?? 'Unavailable'}</p>
            <p>Defense date: {session?.defense_date ?? 'Unavailable'}</p>
            <p>Defense time: {session?.defense_time || 'Not set'}</p>
          </div>
        </section>

        <section className="rounded-lg border border-[#D5D3CC] bg-white p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-[#2E7D5E]">
              Readiness checklist
            </p>
            <button
              className={[
                'rounded-full px-5 py-2 text-sm font-semibold text-white',
                panelistsLoading || documentLoading
                  ? 'cursor-not-allowed bg-[#2E7D5E]/55'
                  : 'bg-[#2E7D5E] hover:bg-[#245f48]',
              ].join(' ')}
              disabled={panelistsLoading || documentLoading}
              onClick={() => {
                loadPanelists()
                loadDocumentStatus()
              }}
              type="button"
            >
              {panelistsLoading || documentLoading ? 'Checking...' : 'Refresh'}
            </button>
          </div>

          <div className="mt-2">
            <ChecklistItem
              description={
                panelistsError ||
                `${panelists.length} panelist${panelists.length === 1 ? '' : 's'} assigned`
              }
              ready={panelists.length > 0}
              title="Panelists assigned"
              warning={Boolean(panelistsError)}
            />
            <ChecklistItem
              description={`${students.length} student${students.length === 1 ? '' : 's'} added to defense order`}
              ready={students.length > 0}
              title="Students added"
            />
            <ChecklistItem
              description={rubricName}
              ready={Boolean(rubricName)}
              title="Rubric attached"
            />
            <ChecklistItem
              description={documentDescription}
              ready={documentReady}
              title="Document indexed"
              warning={documentFailed || Boolean(documentError)}
            />
          </div>
        </section>

        <section className="rounded-lg border border-[#D5D3CC] bg-white p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-[#2E7D5E]">
            Assigned panelists
          </p>
          <div className="mt-3 grid gap-2 text-sm">
            {panelists.length > 0 ? (
              panelists.map((panelist) => (
                <div
                  className="rounded-md border border-[#D5D3CC] bg-[#F0EFEA] px-3 py-2"
                  key={panelist.panelist_id}
                >
                  <p className="font-semibold text-[#245f48]">{panelist.name}</p>
                  <p className="text-xs text-[#245f48]/70">
                    {panelist.panelist_id}
                  </p>
                </div>
              ))
            ) : (
              <p className="text-sm text-[#245f48]/70">
                {panelistsLoading ? 'Loading panelists...' : 'No panelists assigned yet.'}
              </p>
            )}
          </div>
        </section>

        <div className="flex flex-wrap gap-3">
          <Link
            className="rounded-full bg-[#2E7D5E] px-5 py-2 text-sm font-semibold text-white hover:bg-[#245f48]"
            to={`/admin/upload?session_id=${sessionId}`}
          >
            Upload document
          </Link>
          <Link
            className="rounded-full border border-[#2E7D5E] px-5 py-2 text-sm font-semibold text-[#245f48] hover:bg-[#2E7D5E]/10"
            to="/admin"
          >
            Back to sessions
          </Link>
        </div>
      </div>
    </div>
  )
}
