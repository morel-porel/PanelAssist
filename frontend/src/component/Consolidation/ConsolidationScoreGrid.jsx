function formatPanelistLabel(index) {
  return `Panelist ${index + 1}`
}

function findScoreForPanelist(scores, panelistId) {
  return scores.find((score) => score.panelist_id === panelistId)
}

function ScoreCell({ score }) {
  if (!score) {
    return <span className="text-base text-[#245f48]/40">—</span>
  }

  if (score.final_score === null) {
    return (
      <span className="inline-flex items-center rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">
        Insuff. data
      </span>
    )
  }

  return (
    <div>
      <span className="inline-flex items-center rounded-full bg-[#2E7D5E] px-3 py-1 text-xs font-semibold text-white">
        {score.final_score} / 5
      </span>
      {score.reason ? <details className="mt-2 max-w-xs text-left text-xs text-[#245f48]">
        <summary className="cursor-pointer underline">View explanation</summary>
        <p className="mt-2 max-h-48 overflow-auto whitespace-pre-wrap break-words">{score.reason}</p>
      </details> : <p className="mt-2 text-xs text-[#245f48]/65">No explanation provided</p>}
    </div>
  )
}

function ConsolidationScoreGrid({
  criteria = [],
  panelists = [],
  panelistNames = [],
  student_name = 'Selected student',
}) {
  return (
    <section className="overflow-hidden rounded-lg border border-[#D5D3CC] bg-white">
      <div className="border-b border-[#D5D3CC] px-4 py-3">
        <h1 className="text-base font-semibold text-[#245f48]">
          Scoring - {student_name}
        </h1>
        <p className="mt-0.5 text-xs text-[#245f48]/65">
          Scores update automatically as panelists submit · Suggestions only — panelist decides final
        </p>
      </div>

      <div className="min-h-0 overflow-auto">
        <table className="w-full text-sm">
          <thead className="bg-[#F0EFEA] text-xs font-semibold uppercase tracking-wide text-[#2E7D5E]">
            <tr>
              <th className="px-4 py-3 text-left">
                Criterion
              </th>
              {panelists.map((panelistId, index) => (
                <th
                  className="px-4 py-3 text-left"
                  key={panelistId}
                >
                  {panelistNames[index]?.name ?? formatPanelistLabel(index)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {criteria.map((criterionView) => (
              <tr className="border-t border-[#D5D3CC]" key={criterionView.criterion}>
                <th className="px-4 py-3 text-left font-medium text-[#245f48]">
                  {criterionView.criterion}
                </th>
                {panelists.map((panelistId) => (
                  <td
                    className="px-4 py-3 text-center"
                    key={`${criterionView.criterion}-${panelistId}`}
                  >
                    <ScoreCell score={findScoreForPanelist(criterionView.scores, panelistId)} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}

export default ConsolidationScoreGrid
