function normalizeScore(value) {
  if (value === null || value === undefined || value === '') {
    return null
  }

  const numericValue = Number(value)
  if (!Number.isFinite(numericValue) || numericValue < 1 || numericValue > 5) {
    return null
  }

  return numericValue
}

export default function CriterionRow({
  criterionName,
  description,
  descriptors = {},
  strategyLabel,
  reason = '',
  onReasonChange,
  readOnly = false,
  suggestionSupported = false,
  suggestionValue,
  isInsufficient = false,
  overrideValue,
  submitAttempted = false,
  onOverrideChange,
}) {
  const normalizedSuggestion = normalizeScore(suggestionSupported ? suggestionValue : null)
  const normalizedOverride = normalizeScore(overrideValue)
  const hasOverride =
    normalizedSuggestion !== null &&
    normalizedOverride !== null &&
    normalizedOverride !== normalizedSuggestion
  const isRequired = submitAttempted && normalizedOverride === null

  return (
    <div
      className={[
        'rounded-md border bg-white px-4 py-3',
        isRequired ? 'border-red-400 bg-red-50' : 'border-[#D5D3CC]',
      ].join(' ')}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-sm font-semibold text-[#245f48]">
              {criterionName}
            </h3>
            {hasOverride && (
              <span className="text-xs font-semibold text-[#2E7D5E]">
                Manual override
              </span>
            )}
            {isRequired && (
              <span className="rounded-full border border-red-300 bg-red-100 px-2 py-0.5 text-xs font-semibold text-red-700">
                Required
              </span>
            )}
          </div>

          {description && <p className="mt-2 text-sm text-[#245f48]/80">{description}</p>}
          {Object.keys(descriptors).length > 0 && <details className="mt-2 text-xs">
            <summary className="cursor-pointer">Score descriptions</summary>
            {Object.entries(descriptors).map(([score, text]) => <p key={score}>{score}: {text}</p>)}
          </details>}
          {suggestionSupported && <p className="mt-2 text-xs">Automated suggestion - advisory only. {strategyLabel}</p>}
          <div className="mt-2">
            {!suggestionSupported ? (
              <span className="text-sm italic text-[#245f48]/65">
                AI suggestion unavailable - enter a manual score
              </span>
            ) : isInsufficient ? (
              <span className="inline-flex rounded-full border border-amber-300 bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-800">
                Insufficient data
              </span>
            ) : normalizedSuggestion !== null ? (
              <span className="inline-flex rounded-full border border-[#2E7D5E]/30 bg-[#2E7D5E]/10 px-2.5 py-1 text-xs font-semibold text-[#245f48]">
                {normalizedSuggestion}/5
              </span>
            ) : (
              <span className="text-sm italic text-[#245f48]/65">
                {criterionName} - waiting...
              </span>
            )}
          </div>
        </div>

        <label className="flex shrink-0 flex-col gap-1 text-xs font-semibold uppercase text-[#245f48]/70">
          Panelist score
          <input
            aria-label={`${criterionName} panelist score`}
            className={[
              'h-10 w-20 rounded-md border bg-white px-2 text-center text-sm font-semibold text-[#245f48] outline-none focus:ring-2 focus:ring-[#2E7D5E]/30',
              isRequired ? 'border-red-400' : 'border-[#D5D3CC]',
            ].join(' ')}
            disabled={readOnly}
            max="5"
            min="1"
            onChange={(event) => onOverrideChange(event.target.value)}
            step="1"
            type="number"
            value={overrideValue}
          />
        </label>
      </div>
      <details className="mt-3 text-sm text-[#245f48]" open={reason ? true : undefined}>
        <summary className="cursor-pointer">Your explanation (optional)</summary>
        <label className="mt-2 block">
          <span className="sr-only">{criterionName} explanation (optional)</span>
          <textarea aria-label={`${criterionName} explanation (optional)`} rows={2}
            maxLength={1000} value={reason} disabled={readOnly}
            onChange={(event) => onReasonChange?.(event.target.value)}
            className="mt-1 w-full resize-y rounded border border-[#D5D3CC] p-2"
            placeholder="Your academic judgment, in your own words" />
        </label>
        <span className="text-xs">{reason.length}/1000 characters · Written by you</span>
      </details>
    </div>
  )
}
