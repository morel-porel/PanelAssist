import useSessionStore from '../../store/sessionStore'

const TAB_LIMIT = 6

function getStudentDisplayName(student, index) {
  return (
    student?.name ??
    student?.full_name ??
    student?.student_name ??
    student?.studentName ??
    `Student ${index + 1}`
  )
}

function getStudentId(student, index) {
  return (
    student?.id ??
    student?.student_id ??
    student?.studentId ??
    index
  )
}

function hasSubmittedScore(student, index, submittedScores) {
  const keys = [
    student?.id,
    student?.student_id,
    student?.studentId,
    getStudentId(student, index),
  ].filter((key) => key !== null && key !== undefined)

  return keys.some((key) => Boolean(submittedScores?.[key]))
}

function StudentSwitcher() {
  const studentList = useSessionStore((state) => state.studentList)
  const currentStudentIndex = useSessionStore((state) => state.currentStudentIndex)
  const setCurrentStudentIndex = useSessionStore((state) => state.setCurrentStudentIndex)
  const submittedScores = useSessionStore((state) => state.submittedScores)

  if (!Array.isArray(studentList) || studentList.length === 0) {
    return null
  }

  if (studentList.length > TAB_LIMIT) {
    return (
      <label className="flex items-center gap-2 text-sm font-semibold text-[#245f48]">
        <span className="sr-only">Select active student</span>
        <select
          className="max-w-full rounded-full border border-[#D5D3CC] bg-white px-3 py-1.5 text-sm font-semibold text-[#245f48] shadow-sm focus:border-[#2E7D5E] focus:outline-none focus:ring-2 focus:ring-[#2E7D5E]/25"
          onChange={(event) => setCurrentStudentIndex(Number(event.target.value))}
          value={currentStudentIndex}
        >
          {studentList.map((student, index) => {
            const submitted = hasSubmittedScore(student, index, submittedScores)

            return (
              <option key={getStudentId(student, index)} value={index}>
                {getStudentDisplayName(student, index)}
                {submitted ? ' - Submitted' : ''}
              </option>
            )
          })}
        </select>
      </label>
    )
  }

  return (
    <nav
      aria-label="Active student"
      className="flex max-w-full flex-wrap items-center justify-end gap-2"
    >
      {studentList.map((student, index) => {
        const isActive = index === currentStudentIndex
        const submitted = hasSubmittedScore(student, index, submittedScores)

        return (
          <button
            aria-current={isActive ? 'true' : undefined}
            className={[
              'max-w-[12rem] rounded-full border px-3 py-1.5 text-sm font-semibold transition-colors',
              'focus:outline-none focus:ring-2 focus:ring-[#2E7D5E]/30',
              isActive
                ? 'border-[#2E7D5E] bg-[#2E7D5E] text-white shadow-sm'
                : 'border-[#D5D3CC] bg-white text-[#245f48]/75 hover:border-[#2E7D5E] hover:text-[#245f48]',
            ].join(' ')}
            key={getStudentId(student, index)}
            onClick={() => setCurrentStudentIndex(index)}
            type="button"
          >
            <span className="block truncate">
              {getStudentDisplayName(student, index)}
            </span>
            {submitted && (
              <span
                className={[
                  'mt-0.5 block text-[11px] font-semibold leading-4',
                  isActive ? 'text-white/85' : 'text-[#2E7D5E]',
                ].join(' ')}
              >
                Submitted &#10003;
              </span>
            )}
          </button>
        )
      })}
    </nav>
  )
}

export default StudentSwitcher
