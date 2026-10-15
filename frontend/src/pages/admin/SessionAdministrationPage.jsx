import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../../api/axios'
import CriteriaPicker from './CriteriaPicker'
import { selectionPayload } from './criterionSelection'

const inputClassName =
  'rounded-md border border-[#D5D3CC] px-3 py-2 text-sm font-medium text-[#245f48] outline-none transition focus:border-[#2E7D5E] focus:ring-2 focus:ring-[#2E7D5E]/20'

const CREATED_SESSION_STORAGE_PREFIX = 'panelassist_created_session_'

const initialForm = {
  title: '',
  defense_date: '',
  defense_time: '',
  session_code: '',
  password: '',
}

const initialFieldErrors = {
  title: '',
  defense_date: '',
  defense_time: '',
  session_code: '',
  password: '',
  panelist_ids: '',
  student_names: '',
}

function getStoredAdminUser() {
  if (!sessionStorage.getItem('jwt_token')) {
    return null
  }

  const storedUser = sessionStorage.getItem('panelassist_admin_user')

  if (!storedUser) {
    return {
      user_id: '',
      name: 'Administrator',
      role: 'session_admin',
    }
  }

  try {
    return JSON.parse(storedUser)
  } catch {
    return {
      user_id: '',
      name: 'Administrator',
      role: 'session_admin',
    }
  }
}

function getErrorMessage(error, fallback) {
  const data = error?.response?.data

  if (typeof data === 'string') return data

  return data?.message ?? data?.detail ?? data?.error ?? fallback
}

function normalizeList(items) {
  return items.map((item) => item.trim()).filter(Boolean)
}

function hasDuplicateNames(items) {
  const seenNames = new Set()

  return items.some((item) => {
    const normalizedName = item.toLowerCase()

    if (seenNames.has(normalizedName)) {
      return true
    }

    seenNames.add(normalizedName)
    return false
  })
}

function formatTime(value) {
  if (!value) return ''
  return value.length === 5 ? `${value}:00` : value
}

function storeCreatedSession(session) {
  if (!session?.session_id) return

  sessionStorage.setItem(
    `${CREATED_SESSION_STORAGE_PREFIX}${session.session_id}`,
    JSON.stringify(session),
  )
}

function getValidationErrors(details) {
  const nextErrors = { ...initialFieldErrors }

  if (!Array.isArray(details)) {
    return nextErrors
  }

  details.forEach((detail) => {
    const field = detail?.loc?.[detail.loc.length - 1]
    const message = detail?.msg

    if (field && message && Object.prototype.hasOwnProperty.call(nextErrors, field)) {
      nextErrors[field] = message
    }
  })

  return nextErrors
}

function FieldError({ children }) {
  if (!children) return null

  return <p className="text-xs font-normal text-red-700">{children}</p>
}

function HelperText({ children }) {
  return <p className="mt-1 text-xs font-normal text-[#245f48]/60">{children}</p>
}

function ErrorBanner({ children }) {
  if (!children) return null

  return (
    <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">
      {children}
    </div>
  )
}

function TextInput({
  autoComplete,
  error,
  helperText,
  label,
  onChange,
  placeholder,
  required = false,
  type = 'text',
  value,
}) {
  return (
    <label className="flex flex-col gap-2 text-sm font-semibold text-[#245f48]">
      {label}
      <input
        autoComplete={autoComplete}
        className={inputClassName}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        required={required}
        type={type}
        value={value}
      />
      {helperText ? <HelperText>{helperText}</HelperText> : null}
      <FieldError>{error}</FieldError>
    </label>
  )
}

function RepeatableRows({
  addLabel,
  error,
  items,
  label,
  onAdd,
  onChange,
  onRemove,
  placeholder,
}) {
  return (
    <div className="flex flex-col gap-2">
      {label ? <p className="text-sm font-semibold text-[#245f48]">{label}</p> : null}
      <div className="flex flex-col gap-2">
        {items.map((item, index) => (
          <div className="flex items-center gap-2" key={index}>
            <input
              className={`${inputClassName} flex-1`}
              onChange={(event) => onChange(index, event.target.value)}
              placeholder={placeholder}
              type="text"
              value={item}
            />
            <button
              className="text-xs font-semibold text-red-500"
              onClick={() => onRemove(index)}
              type="button"
            >
              Remove
            </button>
          </div>
        ))}
      </div>
      <button
        className="rounded-full px-5 py-2 text-sm font-semibold text-white bg-[#2E7D5E] hover:bg-[#245f48]"
        onClick={onAdd}
        type="button"
      >
        {addLabel}
      </button>
      <FieldError>{error}</FieldError>
    </div>
  )
}

export default function SessionAdministrationPage() {
  const [adminUser, setAdminUser] = useState(getStoredAdminUser)
  const [adminCredentials, setAdminCredentials] = useState({
    user_id: '',
    password: '',
  })
  const [showAdminPassword, setShowAdminPassword] = useState(false)
  const [showJoinPassword, setShowJoinPassword] = useState(false)
  const [loginLoading, setLoginLoading] = useState(false)
  const [form, setForm] = useState(initialForm)
  const [panelistIds, setPanelistIds] = useState([''])
  const [studentNames, setStudentNames] = useState([''])
  const [fieldErrors, setFieldErrors] = useState(initialFieldErrors)
  const [errorMessage, setErrorMessage] = useState('')
  const [createdSession, setCreatedSession] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [copyMessage, setCopyMessage] = useState('')
  const [selectedCriteria, setSelectedCriteria] = useState([])

  const canSubmit = useMemo(
    () =>
      Boolean(
        form.title.trim() &&
          form.defense_date &&
          form.session_code.trim() &&
            form.password &&
            selectedCriteria.length > 0,
      ),
    [form, selectedCriteria],
  )

  const updateForm = (field, value) => {
    setForm((current) => ({
      ...current,
      [field]: value,
    }))
    setFieldErrors((current) => ({
      ...current,
      [field]: '',
    }))
    setErrorMessage('')
    setCopyMessage('')
  }

  const updateRepeatableRow = (setter, errorField, index, value) => {
    setter((current) =>
      current.map((item, itemIndex) => (itemIndex === index ? value : item)),
    )
    setFieldErrors((current) => ({
      ...current,
      [errorField]: '',
    }))
    setErrorMessage('')
  }

  const addRepeatableRow = (setter) => {
    setter((current) => [...current, ''])
  }

  const removeRepeatableRow = (setter, index) => {
    setter((current) => {
      const nextItems = current.filter((_, itemIndex) => itemIndex !== index)
      return nextItems.length > 0 ? nextItems : ['']
    })
  }

  const handleAdminLogin = async (event) => {
    event.preventDefault()
    setLoginLoading(true)
    setErrorMessage('')

    try {
      const response = await api.post('/api/auth/admin-login', {
        user_id: adminCredentials.user_id.trim(),
        password: adminCredentials.password,
      })
      const { jwt_token, user_id, name, role } = response.data
      const nextAdminUser = { user_id, name, role }

      sessionStorage.setItem('jwt_token', jwt_token)
      sessionStorage.setItem('panelassist_admin_user', JSON.stringify(nextAdminUser))
      setAdminUser(nextAdminUser)
      setAdminCredentials({ user_id: '', password: '' })
    } catch (error) {
      setErrorMessage(getErrorMessage(error, 'Admin login failed'))
    } finally {
      setLoginLoading(false)
    }
  }

  const handleSignOut = () => {
    sessionStorage.removeItem('jwt_token')
    sessionStorage.removeItem('panelassist_admin_user')
    setAdminUser(null)
    setSelectedCriteria([])
    setCreatedSession(null)
    setErrorMessage('')
    setCopyMessage('')
  }

  const buildPayload = () => {
    const payload = {
      title: form.title.trim(),
      defense_date: form.defense_date,
      session_code: form.session_code.trim(),
      password: form.password,
      panelist_ids: normalizeList(panelistIds),
      student_names: normalizeList(studentNames),
    }

    if (form.defense_time) {
      payload.defense_time = formatTime(form.defense_time)
    }

    payload.selected_criteria = selectionPayload(selectedCriteria)

    return payload
  }

  const handleCreateSession = async (event) => {
    event.preventDefault()

    if (!canSubmit || isSubmitting) {
      return
    }

    if (hasDuplicateNames(normalizeList(panelistIds))) {
      setFieldErrors((current) => ({
        ...current,
        panelist_ids:
          'Duplicate panelist name - each panelist needs a distinct name to avoid slot collisions.',
      }))
      setErrorMessage(
        'Duplicate panelist name - each panelist needs a distinct name to avoid slot collisions.',
      )
      return
    }

    setIsSubmitting(true)
    setErrorMessage('')
    setFieldErrors(initialFieldErrors)
    setCopyMessage('')

    try {
      const response = await api.post('/api/sessions', buildPayload())
      const nextCreatedSession = {
        ...response.data,
        defense_date: form.defense_date,
        defense_time: form.defense_time,
        panelist_ids: normalizeList(panelistIds),
        student_names: normalizeList(studentNames),
        rubric_name: 'Session assessment',
      }

      storeCreatedSession(nextCreatedSession)
      setCreatedSession(nextCreatedSession)
    } catch (error) {
      const status = error?.response?.status

      if (status === 409) {
        setFieldErrors((current) => ({
          ...current,
          session_code: 'Session code already in use',
        }))
        setErrorMessage('Session code already in use')
      } else if (status === 422) {
        setFieldErrors(getValidationErrors(error.response?.data?.detail))
        const detail = error.response?.data?.detail
        setErrorMessage(typeof detail === 'string' ? detail : 'Please check the highlighted fields')
      } else if (status === 401 || status === 403) {
        sessionStorage.removeItem('jwt_token')
        sessionStorage.removeItem('panelassist_admin_user')
        setAdminUser(null)
        setErrorMessage('You are not authorized. Please sign in again.')
      } else if (status === 500) {
        setErrorMessage('Something went wrong, please try again')
      } else {
        setErrorMessage(getErrorMessage(error, 'Something went wrong, please try again'))
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleCopySessionCode = async () => {
    if (!createdSession?.session_code) return

    try {
      await navigator.clipboard.writeText(createdSession.session_code)
      setCopyMessage('Session code copied')
    } catch {
      setErrorMessage('Could not copy session code')
    }
  }

  if (!adminUser) {
    return (
      <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#2E7D5E] px-6 py-10">
        <div className="absolute -left-20 top-20 h-64 w-80 rotate-12 rounded-[36%] bg-[#245f48]/50 blur-3xl" />
        <div className="absolute right-[-4rem] top-[-3rem] h-72 w-96 -rotate-12 rounded-[42%] bg-white/16 blur-3xl" />
        <div className="absolute left-1/4 top-1/3 h-56 w-80 rotate-6 rounded-[40%] bg-[#0B4C3B]/34 blur-3xl" />
        <div className="absolute right-10 top-[42%] h-44 w-64 -rotate-12 rounded-[34%] bg-white/14 blur-2xl" />
        <div className="absolute bottom-24 right-12 h-52 w-72 rotate-6 rounded-[34%] bg-[#0B4C3B]/42 blur-2xl" />
        <div className="absolute bottom-[-4rem] left-1/4 h-56 w-80 -rotate-6 rounded-[38%] bg-white/12 blur-3xl" />

        <main className="relative z-10 w-full max-w-md">
          <div className="mb-8 flex items-center justify-center gap-3 text-white">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-sm font-bold text-[#2E7D5E] shadow-sm">
              P
            </div>
            <p className="text-sm font-bold uppercase tracking-[0.18em]">
              PanelAssist
            </p>
          </div>

          <section className="rounded-2xl border border-white/30 bg-white p-6 shadow-[0_24px_70px_rgba(11,76,59,0.34)]">
            <header className="mb-8">
              <h1 className="text-2xl font-semibold text-[#245f48]">
                Admin sign-in
              </h1>
            </header>

            <ErrorBanner>{errorMessage}</ErrorBanner>

            <form className="mt-6 flex flex-col gap-5" onSubmit={handleAdminLogin}>
              <label className="flex flex-col gap-2">
                <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#245f48]/70">
                  Admin user ID
                </span>
                <input
                  autoComplete="username"
                  className="rounded-md border border-[#D5D3CC] px-3 py-2.5 text-sm font-medium text-[#245f48] outline-none transition focus:border-[#2E7D5E] focus:ring-2 focus:ring-[#2E7D5E]/20"
                  onChange={(event) =>
                    setAdminCredentials((current) => ({
                      ...current,
                      user_id: event.target.value,
                    }))
                  }
                  required
                  type="text"
                  value={adminCredentials.user_id}
                />
              </label>

              <label className="flex flex-col gap-2">
                <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#245f48]/70">
                  Admin password
                </span>
                <div className="relative">
                  <input
                    autoComplete="current-password"
                    className="w-full rounded-md border border-[#D5D3CC] px-3 py-2.5 pr-16 text-sm font-medium text-[#245f48] outline-none transition focus:border-[#2E7D5E] focus:ring-2 focus:ring-[#2E7D5E]/20"
                    onChange={(event) =>
                      setAdminCredentials((current) => ({
                        ...current,
                        password: event.target.value,
                      }))
                    }
                    required
                    type={showAdminPassword ? 'text' : 'password'}
                    value={adminCredentials.password}
                  />
                  <button
                    aria-label={showAdminPassword ? 'Hide password' : 'Show password'}
                    className="absolute inset-y-0 right-3 flex items-center text-[#2E7D5E] transition hover:text-[#245f48]"
                    onClick={() => setShowAdminPassword((current) => !current)}
                    type="button"
                  >
                    {showAdminPassword ? (
                      <svg
                        aria-hidden="true"
                        className="h-4 w-4"
                        fill="none"
                        stroke="currentColor"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        viewBox="0 0 24 24"
                      >
                        <path d="M3 3l18 18" />
                        <path d="M10.6 10.6a2 2 0 0 0 2.8 2.8" />
                        <path d="M9.9 4.2A9.6 9.6 0 0 1 12 4c5 0 8.5 4.5 9.5 8a12.4 12.4 0 0 1-2.1 3.7" />
                        <path d="M6.1 6.1A12.2 12.2 0 0 0 2.5 12c1 3.5 4.5 8 9.5 8a9.7 9.7 0 0 0 4.1-.9" />
                      </svg>
                    ) : (
                      <svg
                        aria-hidden="true"
                        className="h-4 w-4"
                        fill="none"
                        stroke="currentColor"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        viewBox="0 0 24 24"
                      >
                        <path d="M2.5 12c1-3.5 4.5-8 9.5-8s8.5 4.5 9.5 8c-1 3.5-4.5 8-9.5 8s-8.5-4.5-9.5-8Z" />
                        <circle cx="12" cy="12" r="3" />
                      </svg>
                    )}
                  </button>
                </div>
              </label>

              <button
                className={[
                  'w-full rounded-full px-5 py-3 text-sm font-semibold text-white transition-colors',
                  loginLoading
                    ? 'bg-[#2E7D5E]/55 cursor-not-allowed'
                    : 'bg-[#2E7D5E] hover:bg-[#245f48]',
                ].join(' ')}
                disabled={loginLoading}
                type="submit"
              >
                {loginLoading ? 'Signing in...' : 'Sign in'}
              </button>
            </form>
          </section>
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#F0EFEA] text-base text-[#245f48]">
      <header className="bg-gradient-to-br from-[#2E7D5E] to-[#245f48] px-6 py-8 text-white">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-5">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-white/80">
              Admin
            </p>
            <h1 className="mt-2 text-3xl font-semibold text-white">
              Session Setup
            </h1>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/25 pt-4">
            <p className="text-sm font-semibold text-white/90">
              Signed in as {adminUser.name}
            </p>
            <button
              className="text-xs font-semibold text-white/85 transition hover:text-white"
              onClick={handleSignOut}
              type="button"
            >
              Sign out
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-6 py-8">
        <ErrorBanner>{errorMessage}</ErrorBanner>

        <form className="flex flex-col gap-6" onSubmit={handleCreateSession}>
          <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:items-start">
            <div className="flex flex-col gap-6">
              <section className="overflow-hidden rounded-lg border border-[#D5D3CC] bg-white">
                <h2 className="bg-[#2E7D5E] px-6 py-3 text-sm font-bold text-white">
                  Session details
                </h2>
                <div className="flex flex-col gap-4 p-6">
                <TextInput
                  error={fieldErrors.title}
                  label="Session title"
                  onChange={(value) => updateForm('title', value)}
                  required
                  value={form.title}
                />
                <TextInput
                  error={fieldErrors.defense_date}
                  label="Defense date"
                  onChange={(value) => updateForm('defense_date', value)}
                  required
                  type="date"
                  value={form.defense_date}
                />
                <TextInput
                  error={fieldErrors.defense_time}
                  label="Defense time"
                  onChange={(value) => updateForm('defense_time', value)}
                  type="time"
                  value={form.defense_time}
                />
                <TextInput
                  error={fieldErrors.session_code}
                  label="Session code"
                  onChange={(value) => updateForm('session_code', value)}
                  required
                  value={form.session_code}
                />
                <label className="flex flex-col gap-2 text-sm font-semibold text-[#245f48]">
                  Session join password
                  <div className="relative">
                    <input
                      autoComplete="new-password"
                      className={`${inputClassName} pr-16`}
                      onChange={(event) => updateForm('password', event.target.value)}
                      required
                      type={showJoinPassword ? 'text' : 'password'}
                      value={form.password}
                    />
                    <button
                      aria-label={showJoinPassword ? 'Hide session join password' : 'Show session join password'}
                      className="absolute inset-y-0 right-3 text-xs font-semibold text-[#2E7D5E]"
                      onClick={() => setShowJoinPassword((current) => !current)}
                      type="button"
                    >
                      {showJoinPassword ? 'Hide' : 'Show'}
                    </button>
                  </div>
                  <HelperText>Panelists use this to join — not your admin password</HelperText>
                  <FieldError>{fieldErrors.password}</FieldError>
                </label>
                </div>
              </section>

              <section className="overflow-hidden rounded-lg border border-[#D5D3CC] bg-white">
                <h2 className="bg-[#2E7D5E] px-6 py-3 text-sm font-bold text-white">
                  Panelists
                </h2>
                <div className="p-6">
                <RepeatableRows
                  addLabel="+ Add Panelist"
                  error={fieldErrors.panelist_ids}
                  items={panelistIds}
                  label=""
                  onAdd={() => addRepeatableRow(setPanelistIds)}
                  onChange={(index, value) =>
                    updateRepeatableRow(
                      setPanelistIds,
                      'panelist_ids',
                      index,
                      value,
                    )
                  }
                  onRemove={(index) => removeRepeatableRow(setPanelistIds, index)}
                  placeholder="Panelist name (new or existing)"
                />
                </div>
              </section>

              <section className="overflow-hidden rounded-lg border border-[#D5D3CC] bg-white">
                <h2 className="bg-[#2E7D5E] px-6 py-3 text-sm font-bold text-white">
                  Students
                </h2>
                <div className="p-6">
                <RepeatableRows
                  addLabel="+ Add Student"
                  error={fieldErrors.student_names}
                  items={studentNames}
                  label=""
                  onAdd={() => addRepeatableRow(setStudentNames)}
                  onChange={(index, value) =>
                    updateRepeatableRow(
                      setStudentNames,
                      'student_names',
                      index,
                      value,
                    )
                  }
                  onRemove={(index) => removeRepeatableRow(setStudentNames, index)}
                  placeholder="Student name"
                />
                </div>
              </section>
            </div>

            <CriteriaPicker selected={selectedCriteria} onChange={setSelectedCriteria} />
          </div>

          <div className="border-t border-[#D5D3CC] pt-5">
            <div className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-center sm:justify-end">
              {normalizeList(panelistIds).length === 0 || normalizeList(studentNames).length === 0 ? (
                <p className="text-xs font-semibold text-amber-600 sm:max-w-md sm:text-right">
                  {normalizeList(panelistIds).length === 0 && normalizeList(studentNames).length === 0
                    ? 'No panelists or students added yet - session will be created without them.'
                    : normalizeList(panelistIds).length === 0
                      ? 'No panelists added yet - session will be created without them.'
                      : 'No students added yet - session will be created without them.'}
                </p>
              ) : null}
              <button
                className={[
                  'rounded-full px-5 py-2 text-sm font-semibold text-white',
                  !canSubmit || isSubmitting
                    ? 'bg-[#2E7D5E]/55 cursor-not-allowed'
                    : 'bg-[#2E7D5E] hover:bg-[#245f48]',
                ].join(' ')}
                disabled={!canSubmit || isSubmitting}
                type="submit"
              >
                {isSubmitting ? 'Creating...' : 'Create session'}
              </button>
            </div>
          </div>
        </form>

        {createdSession ? (
          <section className="rounded-md border border-[#2E7D5E]/30 bg-[#2E7D5E]/10 px-3 py-2 text-sm font-semibold text-[#2E7D5E]">
            <div className="grid gap-2">
              <p>Session created successfully</p>
              <p>Session ID: {createdSession.session_id}</p>
              <p>Session code: {createdSession.session_code}</p>
              <p>Title: {createdSession.title}</p>
              <p>Status: {createdSession.status}</p>
              <p>Rubric: {createdSession.rubric_name}</p>
              <p>Panelists: {createdSession.panelist_ids.length}</p>
              <p>Students: {createdSession.student_names.length}</p>
            </div>

            <div className="mt-4 flex flex-wrap gap-3">
              <Link
                className="rounded-full px-5 py-2 text-sm font-semibold text-white bg-[#2E7D5E] hover:bg-[#245f48]"
                to={`/admin/upload?session_id=${createdSession.session_id}`}
              >
                Upload document
              </Link>
              <Link
                className="rounded-full px-5 py-2 text-sm font-semibold text-white bg-[#2E7D5E] hover:bg-[#245f48]"
                state={{ session: createdSession }}
                to={`/admin/session/${createdSession.session_id}/readiness`}
              >
                Continue to readiness
              </Link>
              <button
                className="rounded-full px-5 py-2 text-sm font-semibold text-white bg-[#2E7D5E] hover:bg-[#245f48]"
                onClick={handleCopySessionCode}
                type="button"
              >
                Copy session code
              </button>
            </div>

            {copyMessage ? <p className="mt-3">{copyMessage}</p> : null}
          </section>
        ) : null}
      </main>
    </div>
  )
}
