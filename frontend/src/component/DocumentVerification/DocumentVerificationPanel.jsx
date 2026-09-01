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
  automaticSection: {
    background: '#F4F8F5',
    border: '1px solid #CFE0D7',
    borderRadius: '8px',
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
    padding: '16px',
  },
  claimLabel: {
    color: '#2E7D5E',
    fontSize: '0.75rem',
    fontWeight: 800,
    letterSpacing: '0.08em',
    margin: 0,
    textTransform: 'uppercase',
  },
  claimText: {
    color: '#26332E',
    fontSize: '0.9375rem',
    fontWeight: 650,
    lineHeight: 1.5,
    margin: 0,
  },
  claimMeta: {
    color: 'rgba(36, 95, 72, 0.7)',
    fontSize: '0.8125rem',
    margin: 0,
  },
  disclaimer: {
    background: '#FFF8E7',
    borderLeft: '3px solid #D69E2E',
    color: '#694E16',
    fontSize: '0.8125rem',
    lineHeight: 1.45,
    margin: 0,
    padding: '9px 11px',
  },
  divider: {
    border: 0,
    borderTop: '1px solid #E5E2DA',
    margin: 0,
    width: '100%',
  },
  error: {
    color: '#9A3412',
    fontSize: '0.875rem',
    margin: 0,
  },
}

function formatDetectedAt(value) {
  if (!value) return 'Time unavailable'
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? 'Time unavailable' : date.toLocaleTimeString()
}

export default function DocumentVerificationPanel({
  automaticClaims = [],
  sessionId,
  studentId,
  studentName,
}) {
  const [resultState, setResultState] = useState(null)
  const results = resultState?.studentId === studentId ? resultState.results : null

  const hasResults = Array.isArray(results) && results.length > 0
  const isEmpty = Array.isArray(results) && results.length === 0

  return (
    <section style={styles.panel}>
      <div style={styles.headerGroup}>
        <h2 style={styles.title}>Document Verification</h2>
        <p style={styles.subtitle}>
          Review automatically retrieved evidence or search session documents manually.
        </p>
      </div>

      {automaticClaims.length > 0 ? (
        <div style={styles.resultsGroup}>
          <h3 style={styles.resultsTitle}>Recent automatic claims</h3>
          {automaticClaims.map((claim) => (
            <article key={claim.transcriptSegmentId} style={styles.automaticSection}>
              <p style={styles.claimLabel}>Automatic claim evidence</p>
              <p style={styles.claimText}>&ldquo;{claim.claimText}&rdquo;</p>
              <p style={styles.claimMeta}>
                {studentName || 'Selected student'} &middot; {formatDetectedAt(claim.detectedAt)}
              </p>
              {claim.errorMessage ? (
                <p style={styles.error}>{claim.errorMessage} Manual search remains available below.</p>
              ) : claim.results?.length > 0 ? (
                <div style={styles.resultsGroup}>
                  {claim.results.slice(0, 3).map((result) => (
                    <PassageCard
                      key={`${claim.transcriptSegmentId}-${result.rank}`}
                      page_number={result.page_number}
                      passage_text={result.passage_text}
                      rank={result.rank}
                      section_label={result.section_label}
                      source_filename={result.source_filename}
                    />
                  ))}
                </div>
              ) : (
                <p style={styles.empty}>
                  No sufficiently relevant supporting passages were found for this claim.
                </p>
              )}
              <p style={styles.disclaimer}>
                Retrieved evidence is for panelist verification only and does not determine the student&apos;s score.
              </p>
            </article>
          ))}
        </div>
      ) : (
        <p style={styles.empty}>No substantive claims have been detected for this student yet.</p>
      )}

      <hr style={styles.divider} />

      <div style={styles.headerGroup}>
        <h3 style={styles.resultsTitle}>Manual Search</h3>
        <p style={styles.subtitle}>Type a keyword or phrase to search the indexed session documents.</p>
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
