import { useCallback, useState } from 'react'
import api from '../../api/axios'
import { hasStudentId } from '../../utils/studentId.js'

const GENERIC_ERROR_MESSAGE = 'Search failed — please try again.'

const styles = {
  wrapper: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  row: {
    display: 'flex',
    gap: '10px',
    width: '100%',
  },
  input: {
    flex: 1,
    minWidth: 0,
    border: '1px solid #D5D3CC',
    borderRadius: '6px',
    color: '#26332E',
    fontSize: '0.9375rem',
    lineHeight: 1.4,
    padding: '10px 12px',
  },
  button: {
    alignItems: 'center',
    background: '#245f48',
    border: '1px solid #245f48',
    borderRadius: '6px',
    color: '#FFFFFF',
    cursor: 'pointer',
    display: 'inline-flex',
    fontSize: '0.9375rem',
    fontWeight: 700,
    justifyContent: 'center',
    minHeight: '42px',
    width: '104px',
  },
  disabledButton: {
    background: '#7D978D',
    borderColor: '#7D978D',
    cursor: 'not-allowed',
  },
  disabledInput: {
    background: '#F0EFEA',
    color: 'rgba(38, 51, 46, 0.6)',
    cursor: 'not-allowed',
  },
  spinner: {
    animation: 'document-query-spin 0.8s linear infinite',
    border: '2px solid rgba(255, 255, 255, 0.38)',
    borderTopColor: '#FFFFFF',
    borderRadius: '999px',
    height: '16px',
    width: '16px',
  },
  error: {
    color: '#9A3412',
    fontSize: '0.875rem',
    margin: 0,
  },
  footer: {
    color: 'rgba(36, 95, 72, 0.62)',
    fontSize: '0.8125rem',
    lineHeight: 1.45,
    margin: '6px 0 0',
  },
}

function getDocumentQueryErrorMessage(status) {
  if (status === 403) {
    return 'Access denied — you are not assigned to this session.'
  }

  if (status === 422) {
    return 'No indexed documents found for this session. Ensure at least one document has been uploaded and indexed before the session begins.'
  }

  return GENERIC_ERROR_MESSAGE
}

async function postDocumentQuery({ queryText, sessionId, studentId }) {
  try {
    const response = await api.post('/api/documents/query', {
      session_id: sessionId,
      student_id: studentId,
      query_text: queryText,
    })
    const data = response.data

    if (!Array.isArray(data.results)) {
      throw new Error(GENERIC_ERROR_MESSAGE)
    }

    return data.results
  } catch (error) {
    if (error.response?.status) {
      throw new Error(getDocumentQueryErrorMessage(error.response.status), {
        cause: error,
      })
    }

    throw error
  }
}

export default function ManualQueryInput({ sessionId, studentId, onResults }) {
  const [queryText, setQueryText] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  const submitQuery = useCallback(async () => {
    if (isLoading || !hasStudentId(studentId)) {
      return
    }

    setIsLoading(true)
    setErrorMessage('')

    try {
      const requestStudentId = studentId
      const results = await postDocumentQuery({
        queryText: queryText.trim(),
        sessionId,
        studentId: requestStudentId,
      })

      onResults(results, requestStudentId)
    } catch (error) {
      setErrorMessage(error.message || GENERIC_ERROR_MESSAGE)
    } finally {
      setIsLoading(false)
    }
  }, [isLoading, onResults, queryText, sessionId, studentId])

  const handleKeyDown = useCallback(
    (event) => {
      if (event.key === 'Enter') {
        event.preventDefault()
        submitQuery()
      }
    },
    [submitQuery],
  )

  const isDisabled = isLoading || !hasStudentId(studentId)
  const buttonStyle = isDisabled
    ? { ...styles.button, ...styles.disabledButton }
    : styles.button
  const inputStyle = isDisabled
    ? { ...styles.input, ...styles.disabledInput }
    : styles.input

  return (
    <div style={styles.wrapper}>
      <style>
        {'@keyframes document-query-spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }'}
      </style>
      <div style={styles.row}>
        <input
          aria-label="Document verification search"
          disabled={isDisabled}
          onChange={(event) => setQueryText(event.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="e.g. accuracy, baseline model, dataset..."
          style={inputStyle}
          type="text"
          value={queryText}
        />
        <button
          disabled={isDisabled}
          onClick={submitQuery}
          style={buttonStyle}
          type="button"
        >
          {isLoading ? <span aria-label="Searching" style={styles.spinner} /> : 'Search'}
        </button>
      </div>

      {errorMessage ? <p style={styles.error}>{errorMessage}</p> : null}

      <p style={styles.footer}>
        Results within &le;10 s &nbsp;&middot;&nbsp; Panelist judges
        independently — no auto-scoring
      </p>
    </div>
  )
}
