export function buildInitialConsolidationView(sessionId, summaryData, fallbackStudentId) {
  const students = Array.isArray(summaryData?.students) ? summaryData.students : []
  if (students.length === 0) {
    return null
  }

  const targetStudent = students.find(
    (student) => String(student.student_id) === String(fallbackStudentId),
  ) ?? students[0]

  if (!targetStudent) {
    return null
  }

  const criteria = (targetStudent.criteria ?? []).map((criterion) => ({
    criterion: criterion.criterion_name,
    scores: (criterion.panelist_scores ?? []).map((score) => ({
      panelist_id: score.panelist_id,
      final_score: score.final_score ?? null,
      reason: score.reason ?? null,
      suggestion_score: score.suggestion_score ?? null,
      override_flag: score.override_flag ?? false,
      submission_state: score.submission_state,
      panelist_name: score.panelist_name,
    })),
  }))

  return {
    details_visible: targetStudent.details_visible === true,
    session_id: sessionId,
    student_id: targetStudent.student_id,
    submission_count: targetStudent.submission_count ?? 0,
    total_panelists: targetStudent.total_panelists ?? 0,
    criteria,
  }
}

export function receiveScoreUpdate(views, payload) {
  return { ...views, [payload.student_id]: payload }
}

export function hydrateViews(summaryViews, currentViews) {
  // A live event can arrive while the initial HTTP summary is in flight.
  return { ...summaryViews, ...currentViews }
}

export function submissionStatus(view) {
  if (!view) return 'Loading'
  if (view.total_panelists > 0 && view.submission_count >= view.total_panelists) return 'Submitted'
  return view.submission_count > 0 ? 'Partial' : 'Pending'
}
