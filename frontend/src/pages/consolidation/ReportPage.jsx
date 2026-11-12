import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import api from '../../api/axios'
import logoWhite from '../../assets/logo-white.png'
import logoGreen from '../../assets/logo-green.png'

function getErrorMessage(error, fallback) {
  const data = error?.response?.data

  if (typeof data === 'string') return data

  const detail = data?.detail
  if (typeof detail === 'string') return detail

  return detail?.message ?? data?.message ?? data?.error ?? fallback
}

function getFilenameFromDisposition(disposition) {
  if (!disposition) return 'report.csv'

  const encodedMatch = disposition.match(/filename\*=UTF-8''([^;]+)/i)
  if (encodedMatch?.[1]) {
    return decodeURIComponent(encodedMatch[1].replace(/"/g, ''))
  }

  const filenameMatch = disposition.match(/filename="?([^"]+)"?/i)
  return filenameMatch?.[1] ?? 'report.csv'
}

function formatSessionDateTime(session) {
  const date = session?.defense_date ?? 'Unavailable'
  const time = session?.defense_time || 'Not set'

  return `${date} ${time}`
}

function StatusBadge({ state }) {
  if (state === 'Submitted') {
    return (
      <span className="rounded-full bg-[#2E7D5E] px-3 py-1 text-xs font-semibold text-white">
        Submitted
      </span>
    )
  }

  return (
    <span className="rounded-full border border-amber-300 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">
      Pending
    </span>
  )
}

function getPanelistScore(criterion, panelistId) {
  return (criterion?.panelist_scores ?? []).find(
    (score) => String(score.panelist_id) === String(panelistId),
  )
}

function formatAuditAction(action) {
  const readableAction = action.replace(/_/g, ' ').toLowerCase()
  return readableAction.charAt(0).toUpperCase() + readableAction.slice(1)
}

function getSuggestionScore(criterion, panelistScore) {
  if (!Array.isArray(criterion?.suggestions) || criterion.suggestions.length === 0) {
    return null
  }

  if (panelistScore?.suggestion_score !== null && panelistScore?.suggestion_score !== undefined) {
    return panelistScore.suggestion_score
  }

  const suggestion = criterion.suggestions.find(
    (item) => String(item.panelist_id) === String(panelistScore?.panelist_id),
  )

  return suggestion?.score ?? null
}

function ScoreCell({ criterion, panelist }) {
  const panelistScore = getPanelistScore(criterion, panelist.panelist_id)
  const isSubmitted = panelistScore?.submission_state === 'Submitted'
  const isPending = panelistScore?.submission_state === 'Pending'
  const hasFinalScore =
    panelistScore?.final_score !== null && panelistScore?.final_score !== undefined
  const suggestionScore = getSuggestionScore(criterion, panelistScore)

  if (isPending || !isSubmitted) {
    return (
      <div className="flex flex-col items-center gap-1">
        <span className="inline-flex items-center rounded-full border border-amber-300 bg-amber-50 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-amber-700">
          Pending
        </span>
        {panelistScore?.audit ? (
          <span className="text-[10px] text-[#245f48]/70">
            {formatAuditAction(panelistScore.audit.action)}
          </span>
        ) : null}
      </div>
    )
  }

  if (!hasFinalScore) {
    return <span className="text-base text-[#245f48]/40">—</span>
  }

  return (
    <div className="flex flex-col items-center">
      <div>
        <span className="inline-flex items-center rounded-full bg-[#2E7D5E] px-3 py-1 text-xs font-semibold text-white">
          {panelistScore.final_score}
        </span>
        {panelistScore.override_flag === true ? (
          <span className="ml-1 text-xs text-amber-600">↑ override</span>
        ) : null}
      </div>
      <p className="mt-2 max-w-xs whitespace-pre-wrap break-words text-left text-xs">
        <strong>Panelist explanation: </strong>{panelistScore.reason || 'No explanation provided'}
      </p>
      {suggestionScore !== null && suggestionScore !== undefined ? (
        <span className="mt-0.5 text-xs text-[#245f48]/60">
          Suggested: {suggestionScore}
        </span>
      ) : null}
      {panelistScore.audit ? (
        <div className="mt-1 text-left text-[10px] text-[#245f48]/70">
          <div className="font-semibold">{formatAuditAction(panelistScore.audit.action)}</div>
          <div>{new Date(panelistScore.audit.logged_at).toLocaleString()}</div>
        </div>
      ) : null}
    </div>
  )
}

function StudentReportSection({ panelists, student }) {
  if (student.details_visible !== true) return (
    <section className="break-inside-avoid overflow-hidden rounded-lg border border-[#D5D3CC] bg-white print:border-[#D5D3CC] print:bg-white">
      <h2 className="bg-[#2E7D5E] px-6 py-3 text-sm font-bold text-white print:bg-white print:text-black">
        {student.name}
      </h2>
      <div className="p-6">
        <p className="text-sm text-[#245f48] print:text-black">
          Submit your own assessment for this student to view panelists’ scores and explanations.
        </p>
      </div>
    </section>
  )
  const criteria = Array.isArray(student.criteria) ? student.criteria : []

  return (
    <section className="break-inside-avoid overflow-hidden rounded-lg border border-[#D5D3CC] bg-white print:border-[#D5D3CC] print:bg-white">
      <h2 className="bg-[#2E7D5E] px-6 py-3 text-sm font-bold text-white print:bg-white print:text-black">
        {student.name}
      </h2>
      <div className="p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="mt-1 text-sm text-[#245f48]/70 print:text-black">
              Defense order: {student.defense_order}
            </p>
            <p className="mt-1 text-sm text-[#245f48]/70 print:text-black">
              {student.submission_count} / {student.total_panelists} panelists submitted
            </p>
          </div>
          <StatusBadge state={student.submission_state} />
        </div>

        <div className="mt-5 overflow-x-auto print:overflow-visible">
          <table className="w-full table-auto border-collapse text-sm print:w-full">
            <thead>
              <tr>
                <th className="bg-[#F0EFEA] px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-[#2E7D5E] print:bg-white print:text-black">
                  Criterion
                </th>
                {panelists.map((panelist) => (
                  <th
                    className="bg-[#F0EFEA] px-4 py-3 text-center text-xs font-semibold uppercase tracking-wide text-[#2E7D5E] print:bg-white print:text-black"
                    key={panelist.panelist_id}
                  >
                    {panelist.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {criteria.map((criterion) => (
                <tr className="border-t border-[#D5D3CC]" key={criterion.criterion_id}>
                  <th className="px-4 py-3 text-left text-sm font-semibold text-[#245f48] print:text-black">
                    {criterion.criterion_name}
                  </th>
                  {panelists.map((panelist) => (
                    <td
                      className="px-4 py-3 text-center align-top"
                      key={`${criterion.criterion_id}-${panelist.panelist_id}`}
                    >
                      <ScoreCell criterion={criterion} panelist={panelist} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-5 rounded-md border border-[#D5D3CC] bg-[#F8F7F3] p-3 print:border-[#D5D3CC] print:bg-white">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-[#2E7D5E] print:text-black">
            Audit trail
          </h3>
          {criteria.some((criterion) =>
            (criterion.panelist_scores ?? []).some((score) => score?.audit),
          ) ? (
            <ul className="mt-3 space-y-2 text-xs text-[#245f48]/75 print:text-black">
              {criteria.flatMap((criterion) =>
                (criterion.panelist_scores ?? [])
                  .filter((score) => score?.audit)
                  .map((score) => (
                    <li key={`${criterion.criterion_id}-${score.panelist_id}`}>
                      <span className="font-semibold">{criterion.criterion_name}</span> — {score.panelist_name}: {formatAuditAction(score.audit.action)} ({new Date(score.audit.logged_at).toLocaleString()})
                    </li>
                  )),
              )}
            </ul>
          ) : (
            <p className="mt-3 text-xs text-[#245f48]/60 print:text-black">No audit entries available.</p>
          )}
        </div>
      </div>
    </section>
  )
}

export default function ReportPage() {
  const { sessionId } = useParams()
  const [report, setReport] = useState(null)
  const [loading, setLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')
  const [downloading, setDownloading] = useState(false)
  const [downloadError, setDownloadError] = useState('')

  const panelists = Array.isArray(report?.panelists) ? report.panelists : []
  const students = useMemo(() => {
    const reportStudents = Array.isArray(report?.students) ? report.students : []

    return [...reportStudents].sort(
      (first, second) => (first.defense_order ?? 0) - (second.defense_order ?? 0),
    )
  }, [report])

  useEffect(() => {
    if (!sessionId) return

    let ignore = false

    async function loadReport() {
      setLoading(true)
      setErrorMessage('')

      try {
        const response = await api.get(`/api/reports/sessions/${sessionId}/summary`)
        if (!ignore) {
          setReport(response.data)
        }
      } catch (error) {
        if (!ignore) {
          setErrorMessage(getErrorMessage(error, 'Could not load session report'))
        }
      } finally {
        if (!ignore) {
          setLoading(false)
        }
      }
    }

    loadReport()

    return () => {
      ignore = true
    }
  }, [sessionId])

  const handleDownloadCsv = useCallback(async () => {
    if (!sessionId || downloading) return

    setDownloading(true)
    setDownloadError('')

    try {
      const response = await api.get(`/api/reports/sessions/${sessionId}/csv`, {
        responseType: 'blob',
      })
      const filename = getFilenameFromDisposition(response.headers?.['content-disposition'])
      const url = window.URL.createObjectURL(response.data)
      const anchor = document.createElement('a')

      anchor.href = url
      anchor.download = filename
      document.body.appendChild(anchor)
      anchor.click()
      anchor.remove()
      window.URL.revokeObjectURL(url)
    } catch {
      setDownloadError('Download failed — please try again')
    } finally {
      setDownloading(false)
    }
  }, [downloading, sessionId])

  const session = report?.session

  return (
    <div className="min-h-screen bg-[#F0EFEA] text-[#245f48] print:bg-white print:text-black">
      <style>
        {`
          @media print {
            @page {
              margin: 1.5cm;
              size: A4;
            }

            body {
              background: #ffffff;
              color: #000000;
              margin: 1.5cm;
              font-size: 11pt;
            }

            table {
              width: 100%;
              page-break-inside: auto;
            }

            thead {
              display: table-header-group;
            }

            tr {
              page-break-inside: avoid;
              page-break-after: auto;
            }

            section {
              page-break-inside: avoid;
              break-inside: avoid;
            }

            .report-header {
              display: block !important;
            }
          }
        `}
      </style>
      <header className="report-header relative overflow-hidden bg-[#2E7D5E] px-6 py-4 text-white print:bg-white print:text-black print:border-0 print:p-0">
        <div className="absolute -left-20 top-20 h-64 w-80 rotate-12 rounded-[36%] bg-[#245f48]/50 blur-3xl print:hidden" />
        <div className="absolute right-[-4rem] top-[-3rem] h-72 w-96 -rotate-12 rounded-[42%] bg-white/16 blur-3xl print:hidden" />
        <div className="absolute left-1/3 top-1/3 h-56 w-80 rotate-6 rounded-[40%] bg-[#0B4C3B]/34 blur-3xl print:hidden" />
        <div className="absolute right-10 top-[42%] h-44 w-64 -rotate-12 rounded-[34%] bg-white/14 blur-2xl print:hidden" />
        <div className="absolute bottom-24 right-12 h-52 w-72 rotate-6 rounded-[34%] bg-[#0B4C3B]/42 blur-2xl print:hidden" />
        <div className="absolute bottom-[-4rem] left-1/4 h-56 w-80 -rotate-6 rounded-[38%] bg-white/12 blur-3xl print:hidden" />
        <div className="relative z-10 flex w-full flex-col gap-3">
          <div className="flex items-center gap-3">
            <img alt="PanelAssist" className="h-7 w-auto print:hidden" src={logoWhite} />
            <img alt="PanelAssist" className="hidden h-7 w-auto print:block" src={logoGreen} />
            <p className="text-xs font-bold uppercase tracking-[0.24em] text-white/80 print:text-black">
              Report
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/25 pt-3 print:hidden">
            <Link
              className="whitespace-nowrap rounded-full bg-white px-5 py-2 text-sm font-semibold text-[#245f48] transition hover:bg-white/90"
              to={`/consolidation/${sessionId}`}
            >
              Back to consolidation
            </Link>
            <div className="ml-auto flex flex-wrap gap-3">
              <button
                className={[
                  'whitespace-nowrap rounded-full bg-white px-5 py-2 text-sm font-semibold text-[#245f48] transition hover:bg-white/90',
                  downloading ? 'cursor-not-allowed opacity-70' : '',
                ].join(' ')}
                disabled={downloading}
                onClick={handleDownloadCsv}
                type="button"
              >
                {downloading ? 'Downloading...' : 'Download CSV'}
              </button>
              <button
                className="whitespace-nowrap rounded-full bg-white px-5 py-2 text-sm font-semibold text-[#245f48] transition hover:bg-white/90"
                onClick={() => window.print()}
                type="button"
              >
                Print report
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="w-full flex flex-col gap-6 px-6 py-8">
        <section className="rounded-lg border border-[#D5D3CC] bg-white p-5 print:border-[#D5D3CC] print:bg-white">
          <h1 className="text-2xl font-semibold text-[#245f48] print:text-black">
            Session Report
          </h1>
          <div className="mt-3 grid gap-1 text-sm text-[#245f48]/70 print:text-black sm:grid-cols-2">
            <p>Title: {session?.title ?? 'Unavailable'}</p>
            <p>Session ID: {session?.session_id ?? sessionId}</p>
            <p>Status: {session?.status ?? 'Unavailable'}</p>
            <p>Defense date and time: {formatSessionDateTime(session)}</p>
          </div>
        </section>
        <p className="rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-sm font-semibold text-amber-700 print:border-[#D5D3CC] print:bg-white print:text-black">
          Suggestions only — panelist decides final. No final grade is computed or shown.
        </p>

        {downloadError ? (
          <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700 print:hidden">
            {downloadError}
          </p>
        ) : null}

        {loading ? (
          <section className="rounded-lg border border-[#D5D3CC] bg-white p-5">
            <p className="text-sm font-semibold text-[#245f48]/70">Loading report...</p>
          </section>
        ) : null}

        {errorMessage ? (
          <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">
            {errorMessage}
          </p>
        ) : null}

        {!loading && !errorMessage && panelists.length === 0 ? (
          <section className="rounded-lg border border-[#D5D3CC] bg-white p-5">
            <p className="text-sm font-semibold text-[#245f48]/70">No panelists assigned</p>
          </section>
        ) : null}

        {!loading && !errorMessage && students.length === 0 ? (
          <section className="rounded-lg border border-[#D5D3CC] bg-white p-5">
            <p className="text-sm font-semibold text-[#245f48]/70">No students in this session</p>
          </section>
        ) : null}

        {!loading && !errorMessage && panelists.length > 0
          ? students.map((student) => (
            <StudentReportSection
              key={student.student_id}
              panelists={panelists}
              student={student}
            />
          ))
          : null}
      </div>
    </div>
  )
}
