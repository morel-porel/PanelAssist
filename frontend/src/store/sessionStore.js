import { create } from 'zustand'

const SESSION_DATA_STORAGE_KEY = 'panelassist_session_data'
const SUBMITTED_SCORES_STORAGE_KEY = 'submittedScores'

const initialState = {
  sessionId: null,
  panelistId: null,
  defenseTitle: null,
  rubricConfig: [],
  studentList: [],
  currentStudentIndex: 0,
  submittedScores: {},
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

const readSessionData = () => {
  const storedSessionData = sessionStorage.getItem(SESSION_DATA_STORAGE_KEY)

  if (!storedSessionData) {
    return {}
  }

  try {
    return normalizeSessionData(JSON.parse(storedSessionData))
  } catch {
    return {}
  }
}

const readSubmittedScores = () => {
  const storedScores = sessionStorage.getItem(SUBMITTED_SCORES_STORAGE_KEY)

  if (!storedScores) {
    return {}
  }

  try {
    return JSON.parse(storedScores)
  } catch {
    return {}
  }
}

const persistSessionData = (data) => {
  const normalizedData = normalizeSessionData(data)
  sessionStorage.setItem(SESSION_DATA_STORAGE_KEY, JSON.stringify(normalizedData))
  return normalizedData
}

const useSessionStore = create((set) => ({
  ...initialState,

  setSessionData: (data) =>
    set({
      ...persistSessionData(data),
      currentStudentIndex: 0,
    }),

  setSession: (data) =>
    set({
      ...persistSessionData(data),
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

      sessionStorage.setItem(
        SUBMITTED_SCORES_STORAGE_KEY,
        JSON.stringify(submittedScores),
      )

      return { submittedScores }
    }),

  restoreFromStorage: () =>
    set({
      ...readSessionData(),
      submittedScores: readSubmittedScores(),
    }),

  clearSession: () => {
    sessionStorage.removeItem('jwt')
    sessionStorage.removeItem('jwt_token')
    sessionStorage.removeItem(SESSION_DATA_STORAGE_KEY)
    sessionStorage.removeItem(SUBMITTED_SCORES_STORAGE_KEY)
    set(initialState)
  },
}))

export default useSessionStore
