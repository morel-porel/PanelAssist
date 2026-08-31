import { useState } from 'react'
import ManualQueryInput from './ManualQueryInput'
import PassageCard from './PassageCard'

const styles = {
  panel: {
    background: '#FFFFFF',
    boxSizing: 'border-box',
    display: 'flex',
    flexDirection: 'column',
    gap: '18px',
    padding: '24px',
    width: '100%',
  },
  headerGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
  },
  title: {
    color: '#245f48',
    fontSize: '1.125rem',
    fontWeight: 700,
    lineHeight: 1.3,
    margin: 0,
  },
  subtitle: {
    color: 'rgba(36, 95, 72, 0.68)',
    fontSize: '0.875rem',
    lineHeight: 1.45,
    margin: 0,
  },
  resultsGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  resultsTitle: {
    color: '#245f48',
    fontSize: '0.9375rem',
    fontWeight: 700,
    lineHeight: 1.35,
    margin: 0,
  },
  empty: {
    color: 'rgba(36, 95, 72, 0.62)',
    fontSize: '0.9375rem',
    fontStyle: 'italic',
    lineHeight: 1.5,
    margin: 0,
  },
}

export default function DocumentVerificationPanel({ sessionId, studentId }) {
  const [resultState, setResultState] = useState(null)
  const results = resultState?.studentId === studentId ? resultState.results : null

  const hasResults = Array.isArray(results) && results.length > 0
  const isEmpty = Array.isArray(results) && results.length === 0

  return (
    <section style={styles.panel}>
      <div style={styles.headerGroup}>
        <h2 style={styles.title}>Manual verification query</h2>
        <p style={styles.subtitle}>
          Type a keyword or phrase to search the indexed session documents
        </p>
      </div>

      <ManualQueryInput
        key={studentId}
        onResults={(nextResults, requestStudentId) => {
          setResultState({ studentId: requestStudentId, results: nextResults })
        }}
        sessionId={sessionId}
        studentId={studentId}
      />

      {isEmpty ? (
        <p style={styles.empty}>
          No matching passages found. Try a different keyword.
        </p>
      ) : null}

      {hasResults ? (
        <div style={styles.resultsGroup}>
          <h3 style={styles.resultsTitle}>Results — top 3 passages</h3>
          {results.slice(0, 3).map((result) => (
            <PassageCard
              key={result.rank}
              page_number={result.page_number}
              passage_text={result.passage_text}
              rank={result.rank}
              section_label={result.section_label}
              source_filename={result.source_filename}
            />
          ))}
        </div>
      ) : null}
    </section>
  )
}
