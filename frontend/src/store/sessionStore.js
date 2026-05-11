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

const useSessionStore = create((set) => ({
  ...initialState,

  setSessionData: ({
    sessionId,
    panelistId,
    defenseTitle,
    rubricConfig,
    studentList,
  }) =>
    set({
      sessionId,
      panelistId,
      defenseTitle,
      rubricConfig,
      studentList,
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
    sessionStorage.removeItem('submittedScores')
    set(initialState)
  },
}))

export default useSessionStore
