import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import api from '../../api/axios'
import useSessionStore from '../../store/sessionStore'

const MAX_FILE_SIZE = 50 * 1024 * 1024

function getErrorMessage(error, fallback) {
  const data = error?.response?.data

  if (typeof data === 'string') return data

  return data?.message ?? data?.detail ?? data?.error ?? fallback
}

export default function DocumentUploadPage() {
  const storeSessionId = useSessionStore((state) => state.sessionId)
  const [searchParams] = useSearchParams()
  const querySessionId = searchParams.get('session_id')

  const [sessionId, setSessionId] = useState(querySessionId ?? storeSessionId ?? '')
  const [selectedFile, setSelectedFile] = useState(null)
  const [status, setStatus] = useState('idle')
  const [documents, setDocuments] = useState([])
  const [errorMessage, setErrorMessage] = useState('')
  const pollTimerRef = useRef(null)
  const pollStatusRef = useRef(null)

  useEffect(() => {
    return () => {
      if (pollTimerRef.current) {
        clearTimeout(pollTimerRef.current)
      }
    }
  }, [])

  const stopPolling = useCallback(() => {
    if (pollTimerRef.current) {
      clearTimeout(pollTimerRef.current)
      pollTimerRef.current = null
    }
  }, [])

  const updateError = useCallback((message) => {
    stopPolling()
    setStatus('error')
    setErrorMessage(message)
  }, [stopPolling])

  const pollStatus = useCallback(async (targetSessionId) => {
    try {
      const response = await api.get('/api/documents/status', {
        params: {
          session_id: targetSessionId,
        },
      })

      const nextDocuments = Array.isArray(response.data?.documents)
        ? response.data.documents
        : [response.data].filter((document) => document?.doc_id)
      setDocuments(nextDocuments)

      if (!nextDocuments.some((document) => document.indexing_status === 'pending')) {
        stopPolling()
        if (nextDocuments.some((document) => document.indexing_status === 'failed')) {
          setStatus('error')
          setErrorMessage('Document indexing failed. See the failed document below for details.')
        } else {
          setStatus(nextDocuments.length ? 'ready' : 'idle')
        }
        return
      }

      setStatus('indexing')
      pollTimerRef.current = setTimeout(() => {
        pollStatusRef.current?.(targetSessionId)
      }, 2000)
    } catch (error) {
      if (error?.response?.status === 404) {
        stopPolling()
        setDocuments([])
        setStatus('idle')
        setErrorMessage('')
        return
      }
      updateError(getErrorMessage(error, 'Upload failed, please try again'))
    }
  }, [stopPolling, updateError])

  useEffect(() => {
    pollStatusRef.current = pollStatus
  }, [pollStatus])

  useEffect(() => {
    const initialSessionId = String(sessionId).trim()
    if (!initialSessionId) return

    const timerId = window.setTimeout(() => {
      pollStatus(initialSessionId)
    }, 0)

    return () => window.clearTimeout(timerId)
  }, [pollStatus, sessionId])

  const handleFileChange = (event) => {
    const file = event.target.files?.[0] ?? null

    setSelectedFile(file)
    setStatus('idle')
    setErrorMessage('')
  }

  const handleUploadClick = async () => {
    stopPolling()
    setErrorMessage('')

    if (!selectedFile) {
      updateError('No file selected')
      return
    }

    if (!/\.(pdf|docx)$/i.test(selectedFile.name)) {
      updateError('Only PDF (.pdf) and Word Document (.docx) files are supported')
      return
    }

    if (selectedFile.size > MAX_FILE_SIZE) {
      updateError('File too large (max 50MB)')
      return
    }

    const trimmedSessionId = String(sessionId).trim()
    const formData = new FormData()

    formData.append('session_id', trimmedSessionId)
    formData.append('file', selectedFile)

    try {
      setStatus('uploading')

      const response = await api.post('/api/documents/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      })

      setDocuments((currentDocuments) => [
        ...currentDocuments,
        {
          doc_id: response.data.doc_id,
          original_filename: response.data.original_filename,
          indexing_status: response.data.indexing_status,
          failure_reason: null,
        },
      ])
      setSelectedFile(null)
      setStatus('indexing')
      pollTimerRef.current = setTimeout(() => {
        pollStatus(trimmedSessionId)
      }, 2000)
    } catch (error) {
      updateError(getErrorMessage(error, 'Upload failed, please try again'))
    }
  }

  const statusText = {
    idle: 'Idle',
    uploading: 'Uploading...',
    indexing: 'Indexing document...',
    ready: 'Ready ✓',
    error: errorMessage,
  }[status]

  return (
    <div className="min-h-screen bg-[#F0EFEA] text-base text-[#245f48]">
      <header className="bg-gradient-to-br from-[#2E7D5E] to-[#245f48] px-6 py-8 text-white">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-5">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-white/80">
              Admin
            </p>
            <h1 className="mt-2 text-3xl font-semibold text-white">
              Upload session documents
            </h1>
            <p className="mt-1 text-sm text-white/90">
              Each document will be shared across the entire defense session.
            </p>
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-6 py-8">
        {sessionId.trim() && (
          <Link
            className="w-fit rounded-full border border-[#2E7D5E] px-5 py-2 text-sm font-semibold text-[#245f48] hover:bg-[#2E7D5E]/10"
            to={`/admin/session/${sessionId}/readiness`}
          >
            Back to readiness checklist
          </Link>
        )}

        <section className="overflow-hidden rounded-lg border border-[#D5D3CC] bg-white">
          <h2 className="bg-[#2E7D5E] px-6 py-3 text-sm font-bold text-white">
            Upload document
          </h2>
          <div className="p-6">
            <div className="flex flex-col gap-4">
              <label className="flex flex-col gap-2 text-sm font-semibold text-[#245f48]">
                Session ID
                <input
                    className="rounded-md border border-[#D5D3CC] px-3 py-2 text-sm font-medium text-[#245f48] outline-none transition focus:border-[#2E7D5E] focus:ring-2 focus:ring-[#2E7D5E]/20"
                    onChange={(event) => setSessionId(event.target.value)}
                    readOnly
                    type="text"
                    value={sessionId}
                />
              </label>

              <label className="flex flex-col gap-2 text-sm font-semibold text-[#245f48]">
                PDF or Word document
                <input
                    accept=".pdf,.docx"
                    className="rounded-md border border-[#D5D3CC] bg-white px-3 py-2 text-sm font-medium text-[#245f48] file:mr-4 file:rounded-full file:border-0 file:bg-[#2E7D5E] file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white hover:file:bg-[#245f48]"
                    onChange={handleFileChange}
                    type="file"
                />
              </label>
            </div>
            <p className="mt-2 text-sm text-[#245f48]/70">
              Supported formats: PDF (.pdf) and Word Document (.docx). Maximum size: 50MB.
            </p>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
              <div
                  className={[
                    'min-h-10 rounded-md border px-3 py-2 text-sm font-semibold',
                    status === 'ready'
                        ? 'border-[#2E7D5E]/30 bg-[#2E7D5E]/10 text-[#2E7D5E]'
                        : status === 'error'
                            ? 'border-red-200 bg-red-50 text-red-700'
                            : 'border-[#D5D3CC] bg-[#F0EFEA] text-[#245f48]/75',
                  ].join(' ')}
              >
                {statusText}
              </div>

              <button
                  className={[
                    'rounded-full px-5 py-2 text-sm font-semibold text-white transition-colors',
                    status === 'uploading' || status === 'indexing'
                        ? 'cursor-not-allowed bg-[#2E7D5E]/55'
                        : 'cursor-pointer bg-[#2E7D5E] hover:bg-[#245f48]',
                  ].join(' ')}
                  disabled={status === 'uploading' || status === 'indexing'}
                  onClick={handleUploadClick}
                  type="button"
              >
                Upload & Index
              </button>
            </div>

            {status === 'ready' && Boolean(sessionId.trim()) ? (
                <div className="mt-5">
                  <Link
                      className="rounded-full bg-[#2E7D5E] px-5 py-2 text-sm font-semibold text-white hover:bg-[#245f48]"
                      to={`/admin/session/${sessionId}/readiness`}
                  >
                    Return to readiness checklist
                  </Link>
                </div>
            ) : null}
          </div>
        </section>

        <section className="overflow-hidden rounded-lg border border-[#D5D3CC] bg-white">
          <div className="flex items-center justify-between gap-3 bg-[#2E7D5E] px-6 py-3">
            <h2 className="text-sm font-bold text-white">Session documents</h2>
            <span className="rounded-full border border-white/50 bg-white/10 px-3 py-1 text-xs font-semibold text-white">
              {documents.length} file{documents.length === 1 ? '' : 's'}
            </span>
          </div>
          <div className="p-6">
            <div>
                <p className="mt-1 text-sm text-[#245f48]/70">
                  Every upload keeps its own indexing state and source identity.
                </p>
            </div>

            <div className="mt-4 space-y-2">
              {documents.length === 0 ? (
                <p className="rounded-md border border-dashed border-[#D5D3CC] px-3 py-4 text-sm text-[#245f48]/65">
                  No documents uploaded for this session yet.
                </p>
              ) : documents.map((document) => {
                const ready = document.indexing_status === 'ready'
                const failed = document.indexing_status === 'failed'
                return (
                  <div
                    className="flex items-start justify-between gap-4 rounded-md border border-[#D5D3CC] bg-[#F0EFEA] px-3 py-3"
                    key={document.doc_id}
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[#245f48]">
                        {document.original_filename}
                      </p>
                      {failed && document.failure_reason ? (
                        <p className="mt-1 text-xs text-red-700">{document.failure_reason}</p>
                      ) : null}
                    </div>
                    <span className={[
                      'shrink-0 rounded-full border px-3 py-1 text-xs font-semibold',
                      ready
                        ? 'border-[#2E7D5E]/30 bg-[#2E7D5E]/10 text-[#2E7D5E]'
                        : failed
                          ? 'border-red-200 bg-red-50 text-red-700'
                          : 'border-amber-200 bg-amber-50 text-amber-800',
                    ].join(' ')}>
                      {ready ? 'Ready' : failed ? 'Failed' : 'Pending'}
                    </span>
                  </div>
                )
              })}
            </div>
          </div>
        </section>
      </main>
    </div>
  )
}
