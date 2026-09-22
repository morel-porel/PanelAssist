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
      <p className="text-sm font-semibold text-[#245f48]">{label}</p>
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

  return (
    <div className="min-h-screen bg-[#F0EFEA] px-6 py-8 text-[#245f48]">
      <div className="mx-auto flex max-w-3xl flex-col gap-6">
        <header>
          <p className="text-xs font-semibold uppercase tracking-wide text-[#2E7D5E]">
            Admin
          </p>
          <h1 className="mt-1 text-2xl font-semibold text-[#245f48]">
            Administrator Session Setup
          </h1>
          <p className="mt-1 text-sm text-[#245f48]/70">
            Create a defense session and prepare access for panelists.
          </p>
        </header>

        <ErrorBanner>{errorMessage}</ErrorBanner>

        {!adminUser ? (
          <section className="rounded-lg border border-[#D5D3CC] bg-white p-5">
            <form className="flex flex-col gap-4" onSubmit={handleAdminLogin}>
              <TextInput
                autoComplete="username"
                label="Admin user ID"
                onChange={(value) =>
                  setAdminCredentials((current) => ({
                    ...current,
                    user_id: value,
                  }))
                }
                required
                value={adminCredentials.user_id}
              />
              <TextInput
                autoComplete="current-password"
                label="Admin password"
                onChange={(value) =>
                  setAdminCredentials((current) => ({
                    ...current,
                    password: value,
                  }))
                }
                required
                type="password"
                value={adminCredentials.password}
              />

              <div className="flex justify-end">
                <button
                  className={[
                    'rounded-full px-5 py-2 text-sm font-semibold text-white',
                    loginLoading
                      ? 'bg-[#2E7D5E]/55 cursor-not-allowed'
                      : 'bg-[#2E7D5E] hover:bg-[#245f48]',
                  ].join(' ')}
                  disabled={loginLoading}
                  type="submit"
                >
                  {loginLoading ? 'Signing in...' : 'Sign in'}
                </button>
              </div>
            </form>
          </section>
        ) : (
          <>
            <section className="rounded-lg border border-[#D5D3CC] bg-white p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-[#2E7D5E]">
                    Signed in
                  </p>
                  <p className="mt-1 text-sm font-semibold text-[#245f48]">
                    {adminUser.name}
                  </p>
                </div>
                <button
                  className="text-xs font-semibold text-red-500"
                  onClick={handleSignOut}
                  type="button"
                >
                  Sign out
                </button>
              </div>
            </section>

            <section className="rounded-lg border border-[#D5D3CC] bg-white p-5">
              <form className="flex flex-col gap-4" onSubmit={handleCreateSession}>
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
                <TextInput
                  autoComplete="new-password"
                  error={fieldErrors.password}
                  helperText="Panelists use this to join — not your admin password"
                  label="Session join password"
                  onChange={(value) => updateForm('password', value)}
                  required
                  type="password"
                  value={form.password}
                />
                <CriteriaPicker selected={selectedCriteria} onChange={setSelectedCriteria} />

                <RepeatableRows
                  addLabel="+ Add Panelist"
                  error={fieldErrors.panelist_ids}
                  items={panelistIds}
                  label="Panelists"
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

                <RepeatableRows
                  addLabel="+ Add Student"
                  error={fieldErrors.student_names}
                  items={studentNames}
                  label="Students"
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

                <div className="flex flex-wrap items-center justify-between gap-3">
                  {normalizeList(panelistIds).length === 0 || normalizeList(studentNames).length === 0 ? (
                    <p className="text-xs font-semibold text-amber-600">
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
              </form>
            </section>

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
          </>
        )}
      </div>
    </div>
  )
}
