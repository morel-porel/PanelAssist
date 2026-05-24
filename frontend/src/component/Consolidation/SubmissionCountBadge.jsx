function SubmissionCountBadge({ submission_count = 0, total_panelists = 0 }) {
  const submittedCount = Number.isInteger(submission_count) ? submission_count : 0
  const panelistCount = Number.isInteger(total_panelists) ? total_panelists : 0
  const isComplete = panelistCount > 0 && submittedCount === panelistCount

  return (
    <span
      className={[
        'inline-flex items-center rounded-full px-3 py-1 text-sm font-semibold',
        isComplete
          ? 'bg-[#2E7D5E] text-white'
          : 'border border-[#2E7D5E] bg-[#2E7D5E]/10 text-[#245f48]',
      ].join(' ')}
    >
      {isComplete
        ? 'All submissions complete'
        : `${submittedCount} / ${panelistCount} panelists submitted`}
    </span>
  )
}

export default SubmissionCountBadge
