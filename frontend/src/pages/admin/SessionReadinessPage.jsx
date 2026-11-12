import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import api from '../../api/axios'
import useSessionStore from '../../store/sessionStore'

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

  const detail = data?.detail
  if (typeof detail === 'string') return detail
  return detail?.message ?? data?.message ?? data?.error ?? fallback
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
  const navigate = useNavigate()
  const setSessionData = useSessionStore((storeState) => storeState.setSessionData)
  const session = state?.session ?? getStoredSession(sessionId)

  const [panelists, setPanelists] = useState([])
  const [issuedCodes, setIssuedCodes] = useState({})
  const [codeCopyMessage, setCodeCopyMessage] = useState('')
  const [copiedPanelistId, setCopiedPanelistId] = useState(null)
  const [issuing, setIssuing] = useState(false)
  const [credentialError, setCredentialError] = useState('')
  const [panelistsLoading, setPanelistsLoading] = useState(false)
  const [panelistsError, setPanelistsError] = useState('')
  const [documentStatus, setDocumentStatus] = useState(null)
  const [documentError, setDocumentError] = useState('')
  const [documentLoading, setDocumentLoading] = useState(false)
  const [readiness, setReadiness] = useState(null)
  const [lifecycleError, setLifecycleError] = useState('')
  const [starting, setStarting] = useState(false)
  const documentPollTimerRef = useRef(null)
  const loadDocumentStatusRef = useRef(null)

  const students = useMemo(
    () => (Array.isArray(session?.student_names) ? session.student_names : []),
    [session],
  )

  const rubricName = session?.rubric_name ?? 'Default defense rubric'
  const documents = Array.isArray(documentStatus?.documents)
    ? documentStatus.documents
    : Array.isArray(readiness?.documents)
      ? readiness.documents.map((document) => ({
          ...document,
          original_filename: document.filename,
        }))
      : []
  const documentFailed = documents.some((document) => document.indexing_status === 'failed')
  const documentMissing = documentStatus?.indexing_status === 'missing' || documents.length === 0
  const sessionReady = Boolean(readiness?.ready)
  const sessionStatus = readiness?.status ?? session?.status ?? 'Unavailable'
  const uploadLink = `/admin/upload?session_id=${sessionId}`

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

  const loadReadiness = useCallback(async () => {
    if (!sessionId) return null
    setLifecycleError('')
    try {
      const response = await api.get(`/api/sessions/${sessionId}/readiness`)
      setReadiness(response.data)
      return response.data
    } catch (error) {
      setReadiness(null)
      setLifecycleError(getErrorMessage(error, 'Could not load session readiness'))
      return null
    }
  }, [sessionId])

  const stopDocumentPolling = useCallback(() => {
    if (documentPollTimerRef.current) {
      window.clearTimeout(documentPollTimerRef.current)
      documentPollTimerRef.current = null
    }
  }, [])

  const loadDocumentStatus = useCallback(async (isPoll = false) => {
    if (!sessionId) return

    stopDocumentPolling()
    if (!isPoll) {
      setDocumentLoading(true)
      setDocumentError('')
    }

    try {
      const response = await api.get('/api/documents/status', {
        params: { session_id: sessionId },
      })
      const nextDocuments = Array.isArray(response.data?.documents)
        ? response.data.documents
        : [response.data].filter((document) => document?.doc_id)

      setDocumentStatus(response.data)
      await loadReadiness()

      if (nextDocuments.some((document) => document.indexing_status === 'pending')) {
        documentPollTimerRef.current = window.setTimeout(() => {
          loadDocumentStatusRef.current?.(true)
        }, 3000)
      }
    } catch (error) {
      if (error?.response?.status === 404) {
        setDocumentStatus({
          indexing_status: 'missing',
          original_filename: '',
          failure_reason: null,
        })
        setDocumentError('')
      } else {
        setDocumentStatus({
          indexing_status: 'error',
          original_filename: '',
          failure_reason: 'Unable to check document status',
        })
        setDocumentError(
          getErrorMessage(error, 'Unable to check document status'),
        )
      }
    } finally {
      setDocumentLoading(false)
    }
  }, [loadReadiness, sessionId, stopDocumentPolling])

  useEffect(() => {
    loadDocumentStatusRef.current = loadDocumentStatus
  }, [loadDocumentStatus])

  useEffect(() => {
    const timerId = window.setTimeout(() => {
      loadPanelists()
      loadDocumentStatus()
      loadReadiness()
    }, 0)

    return () => {
      window.clearTimeout(timerId)
      stopDocumentPolling()
    }
  }, [loadDocumentStatus, loadPanelists, loadReadiness, stopDocumentPolling])

  const issueAccessCode = async (panelist) => {
    const replacingCode = Boolean(issuedCodes[panelist.panelist_id])
    if (
      replacingCode &&
      !window.confirm(`Replacing this code for ${panelist.name} will invalidate the previous code. Continue?`)
    ) return

    setIssuing(true)
    setCredentialError('')
    try {
      const { data } = await api.post(`/api/sessions/${sessionId}/panelists/${panelist.panelist_id}/credential`)
      setIssuedCodes((codes) => ({
        ...codes,
        [panelist.panelist_id]: data.access_code,
      }))
      setCodeCopyMessage('')
      setCopiedPanelistId(null)
    } catch (error) {
      setCredentialError(getErrorMessage(error, 'Could not issue access code'))
    } finally { setIssuing(false) }
  }

  const handleCopyAccessCode = async (panelistId) => {
    const code = issuedCodes[panelistId]
    if (!code) return

    try {
      await navigator.clipboard.writeText(code)
      setCodeCopyMessage('Private access code copied')
    } catch {
      setCodeCopyMessage('Could not copy code. Select it and copy manually.')
    }
    setCopiedPanelistId(panelistId)
  }

  const handleStartSession = async () => {
    setStarting(true)
    setLifecycleError('')
    try {
      const latest = await loadReadiness()
      if (!latest?.ready || latest.status !== 'Pending') return
      await api.post(`/api/sessions/${sessionId}/start`)
      setSessionData({
        sessionId,
        sessionTitle: latest.title ?? session?.title ?? null,
        sessionStatus: 'Active',
        studentList: latest.student_list ?? [],
      })
      navigate(`/session/${sessionId}`)
    } catch (error) {
      const message = getErrorMessage(error, 'Could not start session')
      await loadReadiness()
      setLifecycleError(message)
    } finally {
      setStarting(false)
    }
  }

  const documentDescription = (() => {
    if (documentLoading && !documentStatus) {
      return (
        <span className="text-xs text-[#245f48]/60">
          Checking document status...
        </span>
      )
    }

    if (documentMissing) {
      return (
        <>
          <span className="text-xs font-semibold text-red-700">
            No document uploaded
          </span>{' '}
          <Link className="text-xs font-semibold text-[#2E7D5E] underline" to={uploadLink}>
            Upload document
          </Link>
        </>
      )
    }

    if (documents.length > 0) {
      return (
        <div className="mt-2 space-y-2">
          {documents.map((document) => {
            const ready = document.indexing_status === 'ready'
            const failed = document.indexing_status === 'failed'
            return (
              <div className="flex items-start justify-between gap-3" key={document.doc_id}>
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-[#245f48]">
                    {document.original_filename ?? document.filename}
                  </p>
                  {failed && document.failure_reason ? (
                    <p className="text-xs text-red-700">{document.failure_reason}</p>
                  ) : null}
                </div>
                <span className={[
                  'shrink-0 text-xs font-semibold',
                  ready ? 'text-[#2E7D5E]' : failed ? 'text-red-700' : 'text-amber-700',
                ].join(' ')}>
                  {ready ? '✓ Ready' : failed ? '✗ Failed' : '⏳ Pending'}
                </span>
              </div>
            )
          })}
          <Link className="text-xs font-semibold text-[#2E7D5E] underline" to={uploadLink}>
            Upload another document
          </Link>
        </div>
      )
    }

    return documentError || 'Upload and index a PDF before the defense starts.'
  })()

  return (
    <div className="min-h-screen bg-[#F0EFEA] text-base text-[#245f48]">
      <header className="bg-gradient-to-br from-[#2E7D5E] to-[#245f48] px-6 py-8 text-white">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-white/80">
                Admin
              </p>
              <h1 className="mt-2 text-3xl font-semibold text-white">
                Session Readiness
              </h1>
              <p className="mt-1 text-sm text-white/90">
                Check setup status before allowing panelists to begin.
              </p>
            </div>
            <StatusPill ready={sessionReady} warning={!sessionReady}>
              {sessionReady ? 'Ready to start' : 'Setup incomplete'}
            </StatusPill>
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-6 py-8">
        <section className="overflow-hidden rounded-lg border border-[#D5D3CC] bg-white">
          <h2 className="bg-[#2E7D5E] px-6 py-3 text-sm font-bold text-white">
            Session
          </h2>
          <div className="grid gap-2 p-6 text-sm sm:grid-cols-2">
            <p>Session ID: {sessionId}</p>
            <p>Session code: {session?.session_code ?? 'Unavailable'}</p>
            <p>Title: {session?.title ?? 'Unavailable'}</p>
            <p>Status: {sessionStatus}</p>
            <p>Defense date: {session?.defense_date ?? 'Unavailable'}</p>
            <p>Defense time: {session?.defense_time || 'Not set'}</p>
          </div>
        </section>

        <section className="overflow-hidden rounded-lg border border-[#D5D3CC] bg-white">
          <div className="flex flex-wrap items-center justify-between gap-3 bg-[#2E7D5E] px-6 py-3">
            <h2 className="text-sm font-bold text-white">
              Readiness checklist
            </h2>
            <button
              className={[
                'rounded-full px-5 py-2 text-sm font-semibold',
                panelistsLoading || documentLoading
                  ? 'cursor-not-allowed bg-white/55 text-[#245f48]'
                  : 'bg-white text-[#245f48] hover:bg-white/90',
              ].join(' ')}
              disabled={panelistsLoading || documentLoading}
              onClick={() => {
                loadPanelists()
                loadDocumentStatus()
                loadReadiness()
              }}
              type="button"
            >
              {panelistsLoading || documentLoading ? 'Checking...' : 'Refresh'}
            </button>
          </div>

          <div className="px-6">
            <ChecklistItem
              description={
                panelistsError ||
                `${panelists.length} panelist${panelists.length === 1 ? '' : 's'} assigned`
              }
              ready={Boolean(readiness?.checks?.panelists_assigned)}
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
              ready={Boolean(readiness?.checks?.rubric_valid)}
              title="Rubric ready"
            />
            <ChecklistItem
              description={documentDescription}
              ready={Boolean(readiness?.checks?.document_ready)}
              title="Document indexed"
              warning={
                !readiness?.checks?.document_ready &&
                (documentFailed || documentMissing || Boolean(documentError))
              }
            />
          </div>
        </section>

        <section className="overflow-hidden rounded-lg border border-[#D5D3CC] bg-white">
          <h2 className="bg-[#2E7D5E] px-6 py-3 text-sm font-bold text-white">
            Assigned panelists
          </h2>
          <div className="p-6">
            <p className="text-sm">Issue a private code to each panelist and deliver it individually. Existing sessions also require these codes.</p>
            {credentialError && <p role="alert" className="text-red-700">{credentialError}</p>}
            <div className="mt-3 grid gap-2 text-sm">
              {panelists.length > 0 ? (
                panelists.map((panelist) => (
                  <div
                    className="rounded-md border border-[#D5D3CC] bg-[#F0EFEA] px-3 py-2"
                    key={panelist.panelist_id}
                  >
                    <p className="font-semibold text-[#245f48]">{panelist.name}</p>
                    <button
                      type="button"
                      disabled={issuing}
                      onClick={() => issueAccessCode(panelist)}
                      className="my-2 rounded border border-[#2E7D5E] px-3 py-1 text-sm"
                    >
                      {issuedCodes[panelist.panelist_id]
                        ? 'Replace private access code'
                        : 'Issue / replace private access code'}
                    </button>
                    {issuedCodes[panelist.panelist_id] && (
                      <div className="mt-1 rounded border border-amber-300 bg-amber-50 p-3">
                        <p className="text-xs font-semibold uppercase tracking-wide text-[#2E7D5E]">
                          Private access code — copy now
                        </p>
                        <div className="mt-2 flex flex-wrap items-center gap-2">
                          <code className="break-all rounded border border-amber-300 bg-white px-2 py-1 font-mono">
                            {issuedCodes[panelist.panelist_id]}
                          </code>
                          <button
                            type="button"
                            onClick={() => handleCopyAccessCode(panelist.panelist_id)}
                            className="rounded border border-[#2E7D5E] px-3 py-1 text-xs font-semibold text-[#245f48] hover:bg-[#2E7D5E]/10"
                          >
                            Copy
                          </button>
                        </div>
                        {copiedPanelistId === panelist.panelist_id && codeCopyMessage && (
                          <p aria-live="polite" className="mt-1 text-xs text-[#245f48]/70">
                            {codeCopyMessage}
                          </p>
                        )}
                        <p className="mt-2 text-xs text-[#245f48]/70">
                          Share only with this panelist. This code will not be shown again.
                        </p>
                      </div>
                    )}
                    <p className="mt-1 font-mono text-[10px] text-[#245f48]/50">
                      ID: {panelist.panelist_id}
                    </p>
                  </div>
                ))
              ) : (
                <p className="text-sm text-[#245f48]/70">
                  {panelistsLoading ? 'Loading panelists...' : 'No panelists assigned yet.'}
                </p>
              )}
            </div>
          </div>
        </section>

        <div className="flex flex-wrap gap-3">
          <button
            className="rounded-full bg-[#2E7D5E] px-5 py-2 text-sm font-semibold text-white enabled:hover:bg-[#245f48] disabled:cursor-not-allowed disabled:opacity-50"
            disabled={!sessionReady || sessionStatus !== 'Pending' || starting}
            onClick={handleStartSession}
            type="button"
          >
            {starting ? 'Starting...' : 'Start Session'}
          </button>
          {sessionStatus === 'Active' && (
            <Link
              className="rounded-full bg-[#2E7D5E] px-5 py-2 text-sm font-semibold text-white hover:bg-[#245f48]"
              to={`/session/${sessionId}`}
            >
              Monitor defense
            </Link>
          )}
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
        {lifecycleError && (
          <p className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {lifecycleError}
          </p>
        )}
      </main>
    </div>
  )
}
