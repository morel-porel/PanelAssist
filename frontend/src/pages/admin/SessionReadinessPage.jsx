import { Link, useLocation, useParams } from 'react-router-dom'

export default function SessionReadinessPage() {
  const { sessionId } = useParams()
  const { state } = useLocation()
  const session = state?.session

  return (
    <div className="min-h-screen bg-[#F0EFEA] px-6 py-8 text-[#245f48]">
      <div className="mx-auto flex max-w-3xl flex-col gap-6">
        <header>
          <p className="text-xs font-semibold uppercase tracking-wide text-[#2E7D5E]">
            Admin
          </p>
          <h1 className="mt-1 text-2xl font-semibold text-[#245f48]">
            Session readiness
          </h1>
        </header>

        <section className="rounded-lg border border-[#D5D3CC] bg-white p-5">
          <div className="grid gap-2 text-sm">
            <p>Session ID: {sessionId}</p>
            <p>Session code: {session?.session_code ?? 'Unavailable'}</p>
            <p>Title: {session?.title ?? 'Unavailable'}</p>
            <p>Status: {session?.status ?? 'Unavailable'}</p>
          </div>

          <div className="mt-5 flex flex-wrap gap-3">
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
        </section>
      </div>
    </div>
  )
}