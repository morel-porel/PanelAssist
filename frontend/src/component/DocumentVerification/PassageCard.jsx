const styles = {
  card: {
    border: '1px solid #D5D3CC',
    borderRadius: '8px',
    background: '#FBFAF7',
    padding: '14px 16px',
  },
  meta: {
    margin: 0,
    color: 'rgba(36, 95, 72, 0.68)',
    fontSize: '0.8125rem',
    fontWeight: 600,
    lineHeight: 1.4,
  },
  body: {
    display: '-webkit-box',
    WebkitBoxOrient: 'vertical',
    WebkitLineClamp: 3,
    overflow: 'hidden',
    margin: '8px 0 0',
    color: '#26332E',
    fontSize: '0.9375rem',
    lineHeight: 1.55,
  },
  source: {
    margin: 0,
    color: '#245f48',
    fontSize: '0.875rem',
    fontWeight: 700,
    lineHeight: 1.4,
  },
}

export default function PassageCard({
  rank,
  section_label,
  page_number,
  passage_text,
  source_filename,
}) {
  return (
    <article style={styles.card}>
      <p style={styles.source}>Source: {source_filename || 'Unknown document'}</p>
      <p style={styles.meta}>
        {rank} &nbsp;&middot;&nbsp; Section {section_label}, p. {page_number}
      </p>
      <p style={styles.body}>{passage_text}</p>
    </article>
  )
}
