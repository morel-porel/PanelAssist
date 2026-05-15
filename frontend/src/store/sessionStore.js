import { create } from 'zustand'

const initialState = {
  sessionId: null,
  panelistId: null,
  defenseTitle: null,
  rubricConfig: [],
  studentList: [],
  currentStudentIndex: 0,
  submittedScores: {},
}

const readSubmittedScores = () => {
  const storedScores = sessionStorage.getItem('submittedScores')

  if (!storedScores) {
    return {}
  }

  try {
    return JSON.parse(storedScores)
  } catch {
    return {}
  }
}

const normalizeStudent = (student) => ({
  ...student,
  id: student.id ?? student.studentId ?? student.student_id ?? null,
})

const normalizeSessionData = (data) => ({
  sessionId: data.sessionId ?? data.session_id ?? null,
  panelistId: data.panelistId ?? data.panelist_id ?? null,
  defenseTitle: data.defenseTitle ?? data.defense_title ?? null,
  rubricConfig: data.rubricConfig ?? data.rubric_config ?? [],
  studentList: (data.studentList ?? data.student_list ?? []).map(normalizeStudent),
})

const useSessionStore = create((set) => ({
  ...initialState,

  setSessionData: (data) =>
    set({
      ...normalizeSessionData(data),
      currentStudentIndex: 0,
    }),

  setSession: (data) =>
    set({
      ...normalizeSessionData(data),
      currentStudentIndex: 0,
    }),

  advanceStudent: () =>
    set((state) => ({
      currentStudentIndex: Math.min(
        state.currentStudentIndex + 1,
        Math.max(state.studentList.length - 1, 0),
      ),
    })),

  recordSubmission: (studentId, scores) =>
    set((state) => {
      const submittedScores = {
        ...state.submittedScores,
        [studentId]: scores,
      }

      sessionStorage.setItem('submittedScores', JSON.stringify(submittedScores))

      return { submittedScores }
    }),

  restoreFromStorage: () =>
    set({
      submittedScores: readSubmittedScores(),
    }),

  clearSession: () => {
    sessionStorage.removeItem('jwt')
    sessionStorage.removeItem('jwt_token')
    sessionStorage.removeItem('submittedScores')
    set(initialState)
  },
}))

export default useSessionStore
