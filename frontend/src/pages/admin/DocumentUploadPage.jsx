import { useEffect, useRef, useState } from 'react'
import api from '../../api/axios'
import useSessionStore from '../../store/sessionStore'

const MAX_FILE_SIZE = 50 * 1024 * 1024

function getStudentId(student) {
  return student?.id ?? student?.student_id ?? student?.studentId ?? ''
}

function getStudentName(student) {
  return (
    student?.name ??
    student?.full_name ??
    student?.student_name ??
    student?.studentName ??
    'Unnamed student'
  )
}

function getErrorMessage(error, fallback) {
  const data = error?.response?.data

  if (typeof data === 'string') return data

  return data?.message ?? data?.detail ?? data?.error ?? fallback
}

export default function DocumentUploadPage() {
  const storeSessionId = useSessionStore((state) => state.sessionId)
  const studentList = useSessionStore((state) => state.studentList)
  const currentStudentIndex = useSessionStore((state) => state.currentStudentIndex)

  const currentStudent = studentList[currentStudentIndex]
  const initialStudentId = getStudentId(currentStudent) || getStudentId(studentList[0])

  const [sessionId, setSessionId] = useState(storeSessionId ?? '')
  const [studentId, setStudentId] = useState(initialStudentId)
  const [selectedFile, setSelectedFile] = useState(null)
  const [status, setStatus] = useState('idle')
  const [errorMessage, setErrorMessage] = useState('')
  const pollTimerRef = useRef(null)

  useEffect(() => {
    setSessionId(storeSessionId ?? '')
  }, [storeSessionId])

  useEffect(() => {
    if (!studentId && initialStudentId) {
      setStudentId(initialStudentId)
    }
  }, [initialStudentId, studentId])

  useEffect(() => {
    return () => {
      if (pollTimerRef.current) {
        clearTimeout(pollTimerRef.current)
      }
    }
  }, [])

  const stopPolling = () => {
    if (pollTimerRef.current) {
      clearTimeout(pollTimerRef.current)
      pollTimerRef.current = null
    }
  }

  const updateError = (message) => {
    stopPolling()
    setStatus('error')
    setErrorMessage(message)
  }

  const pollStatus = async (targetSessionId, targetStudentId) => {
    try {
      const response = await api.get('/api/documents/status', {
        params: {
          session_id: targetSessionId,
          student_id: targetStudentId,
        },
      })

      const nextStatus = response.data?.status

      if (nextStatus === 'ready') {
        stopPolling()
        setStatus('ready')
        return
      }

      if (nextStatus === 'error') {
        updateError(response.data?.message ?? 'Upload failed, please try again')
        return
      }

      setStatus('indexing')
      pollTimerRef.current = setTimeout(() => {
        pollStatus(targetSessionId, targetStudentId)
      }, 2000)
    } catch (error) {
      updateError(getErrorMessage(error, 'Upload failed, please try again'))
    }
  }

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

    if (
      selectedFile.type !== 'application/pdf' &&
      !selectedFile.name.toLowerCase().endsWith('.pdf')
    ) {
      updateError('File is not a PDF')
      return
    }

    if (selectedFile.size > MAX_FILE_SIZE) {
      updateError('File too large (max 50MB)')
      return
    }

    const trimmedSessionId = String(sessionId).trim()
    const trimmedStudentId = String(studentId).trim()
    const formData = new FormData()

    formData.append('session_id', trimmedSessionId)
    formData.append('student_id', trimmedStudentId)
    formData.append('file', selectedFile)

    try {
      setStatus('uploading')

      await api.post('/api/documents/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      })

      setStatus('indexing')
      pollTimerRef.current = setTimeout(() => {
        pollStatus(trimmedSessionId, trimmedStudentId)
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
    <div className="min-h-screen bg-[#F0EFEA] px-6 py-8 text-[#245f48]">
      <div className="mx-auto flex max-w-3xl flex-col gap-6">
        <header>
          <p className="text-xs font-semibold uppercase tracking-wide text-[#2E7D5E]">
            Admin
          </p>
          <h1 className="mt-1 text-2xl font-semibold text-[#245f48]">
            Upload student document
          </h1>
        </header>

        <section className="rounded-lg border border-[#D5D3CC] bg-white p-5">
          <div className="grid gap-4 md:grid-cols-2">
            <label className="flex flex-col gap-2 text-sm font-semibold text-[#245f48]">
              Session ID
              <input
                className="rounded-md border border-[#D5D3CC] px-3 py-2 text-sm font-medium text-[#245f48] outline-none transition focus:border-[#2E7D5E] focus:ring-2 focus:ring-[#2E7D5E]/20"
                onChange={(event) => setSessionId(event.target.value)}
                type="text"
                value={sessionId}
              />
            </label>

            <label className="flex flex-col gap-2 text-sm font-semibold text-[#245f48]">
              Student
              <select
                className="rounded-md border border-[#D5D3CC] bg-white px-3 py-2 text-sm font-medium text-[#245f48] outline-none transition focus:border-[#2E7D5E] focus:ring-2 focus:ring-[#2E7D5E]/20"
                onChange={(event) => setStudentId(event.target.value)}
                value={studentId}
              >
                {studentList.map((student) => {
                  const optionStudentId = getStudentId(student)

                  return (
                    <option key={optionStudentId} value={optionStudentId}>
                      {getStudentName(student)}
                    </option>
                  )
                })}
              </select>
            </label>
          </div>

          <div className="mt-4">
            <label className="flex flex-col gap-2 text-sm font-semibold text-[#245f48]">
              PDF document
              <input
                accept=".pdf"
                className="rounded-md border border-[#D5D3CC] bg-white px-3 py-2 text-sm font-medium text-[#245f48] file:mr-4 file:rounded-full file:border-0 file:bg-[#2E7D5E] file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white hover:file:bg-[#245f48]"
                onChange={handleFileChange}
                type="file"
              />
            </label>
          </div>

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
        </section>
      </div>
    </div>
  )
}
