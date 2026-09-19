import { create } from 'zustand'
import { hasStudentId } from '../utils/studentId.js'

const SESSION_DATA_STORAGE_KEY = 'panelassist_session_data'
const SESSION_RUNTIME_STORAGE_KEY = 'panelassist_session_runtime'
const LEGACY_TRANSCRIPT_STORAGE_KEY = 'panelassist_transcript_buffer'
const SUBMITTED_SCORES_STORAGE_KEY = 'submittedScores'

const initialState = {
  sessionId: null,
  panelistId: null,
  panelistName: null,
  defenseTitle: null,
  sessionTitle: null,
  sessionStatus: null,
  rubricConfig: [],
  studentList: [],
  currentStudentIndex: 0,
  transcriptBuffer: [],
  scoreSuggestions: {},
  overrideScores: {},
  reasonDrafts: {},
  transcriptBuffersByStudent: {},
  scoreSuggestionsByStudent: {},
  overrideScoresByStudent: {},
  reasonDraftsByStudent: {},
  automaticClaimsByStudent: {},
  submittedScores: {},
}

const normalizeStudent = (student) => ({
  ...student,
  id: student.id ?? student.studentId ?? student.student_id ?? null,
})

const normalizeSessionData = (data) => ({
  sessionId: data.sessionId ?? data.session_id ?? null,
  panelistId: data.panelistId ?? data.panelist_id ?? null,
  panelistName: data.panelistName ?? data.panelist_name ?? null,
  defenseTitle: data.defenseTitle ?? data.defense_title ?? null,
  sessionTitle: data.sessionTitle ?? data.session_title ?? null,
  sessionStatus: data.sessionStatus ?? data.session_status ?? data.status ?? null,
  rubricConfig: data.rubricConfig ?? data.rubric_config ?? [],
  studentList: (data.studentList ?? data.student_list ?? []).map(normalizeStudent),
})

const getSessionStorage = () => {
  if (typeof window === 'undefined') {
    return null
  }

  return window.sessionStorage
}

const parseStoredJson = (key, fallback) => {
  const storage = getSessionStorage()
  const storedValue = storage?.getItem(key)

  if (!storedValue) {
    return fallback
  }

  try {
    return JSON.parse(storedValue)
  } catch {
    return fallback
  }
}

const readSessionData = () => {
  const storedSessionData = getSessionStorage()?.getItem(SESSION_DATA_STORAGE_KEY)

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
  const runtimeData = parseStoredJson(SESSION_RUNTIME_STORAGE_KEY, null)

  if (runtimeData?.submittedScores) {
    return runtimeData.submittedScores
  }

  const storedScores = getSessionStorage()?.getItem(SUBMITTED_SCORES_STORAGE_KEY)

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
  getSessionStorage()?.setItem(SESSION_DATA_STORAGE_KEY, JSON.stringify(normalizedData))
  return normalizedData
}

const getStudentKey = (state, index = state.currentStudentIndex) => {
  const student = state.studentList[index]
  const studentId = student?.id ?? student?.student_id ?? student?.studentId

  return hasStudentId(studentId) ? String(studentId) : null
}

const getStudentKeyById = (state, studentId) => {
  if (studentId === null || studentId === undefined) return null
  const key = String(studentId)
  return state.studentList.some((student) => String(student.id) === key) ? key : null
}

const readRuntimeData = () => {
  const runtimeData = parseStoredJson(SESSION_RUNTIME_STORAGE_KEY, {})
  const legacyTranscriptBuffer = parseStoredJson(LEGACY_TRANSCRIPT_STORAGE_KEY, [])

  return {
    currentStudentIndex: Number.isInteger(runtimeData.currentStudentIndex)
      ? runtimeData.currentStudentIndex
      : 0,
    transcriptBuffersByStudent:
      runtimeData.transcriptBuffersByStudent ??
      (Array.isArray(legacyTranscriptBuffer) && legacyTranscriptBuffer.length > 0
        ? { 'student-index-0': legacyTranscriptBuffer }
        : {}),
    scoreSuggestionsByStudent: runtimeData.scoreSuggestionsByStudent ?? {},
    overrideScoresByStudent: runtimeData.overrideScoresByStudent ?? {},
    reasonDraftsByStudent: runtimeData.reasonDraftsByStudent ?? {},
    automaticClaimsByStudent: runtimeData.automaticClaimsByStudent ?? {},
    submittedScores: runtimeData.submittedScores ?? readSubmittedScores(),
  }
}

const persistRuntimeData = (state) => {
  const runtimeData = {
    currentStudentIndex: state.currentStudentIndex,
    transcriptBuffersByStudent: state.transcriptBuffersByStudent,
    scoreSuggestionsByStudent: state.scoreSuggestionsByStudent,
    overrideScoresByStudent: state.overrideScoresByStudent,
    reasonDraftsByStudent: state.reasonDraftsByStudent,
    automaticClaimsByStudent: state.automaticClaimsByStudent,
    submittedScores: state.submittedScores,
  }

  const storage = getSessionStorage()
  storage?.setItem(SESSION_RUNTIME_STORAGE_KEY, JSON.stringify(runtimeData))
  storage?.setItem(SUBMITTED_SCORES_STORAGE_KEY, JSON.stringify(state.submittedScores))
}

const pickStudentRuntimeState = (state, index = state.currentStudentIndex) => {
  const studentKey = getStudentKey(state, index)

  return {
    transcriptBuffer: studentKey ? state.transcriptBuffersByStudent[studentKey] ?? [] : [],
    scoreSuggestions: studentKey ? state.scoreSuggestionsByStudent[studentKey] ?? {} : {},
    overrideScores: studentKey ? state.overrideScoresByStudent[studentKey] ?? {} : {},
    reasonDrafts: studentKey ? state.reasonDraftsByStudent[studentKey] ?? {} : {},
  }
}

const clearRuntimeStorage = () => {
  const storage = getSessionStorage()
  storage?.removeItem(SESSION_RUNTIME_STORAGE_KEY)
  storage?.removeItem(LEGACY_TRANSCRIPT_STORAGE_KEY)
  storage?.removeItem(SUBMITTED_SCORES_STORAGE_KEY)
}

const useSessionStore = create((set) => ({
  ...initialState,

  setSessionData: (data) =>
    set(() => {
      clearRuntimeStorage()
      return {
        ...initialState,
        ...persistSessionData(data),
      }
    }),

  setSessionMetadata: (data) =>
    set((state) => {
      const nextSessionData = {
        sessionId: data.sessionId ?? state.sessionId,
        panelistId: data.panelistId ?? state.panelistId,
        panelistName: data.panelistName ?? data.panelist_name ?? state.panelistName,
        defenseTitle: data.defenseTitle ?? state.defenseTitle,
        sessionTitle: data.sessionTitle ?? state.sessionTitle,
        sessionStatus: data.sessionStatus ?? state.sessionStatus,
        rubricConfig: data.rubricConfig ?? state.rubricConfig,
        studentList: data.studentList ?? state.studentList,
      }

      return persistSessionData(nextSessionData)
    }),

  setSession: (data) =>
    set(() => {
      clearRuntimeStorage()
      return {
        ...initialState,
        ...persistSessionData(data),
      }
    }),

  setSessionStatus: (sessionStatus) =>
    set((state) => {
      const nextSessionData = { ...state, sessionStatus }
      persistSessionData(nextSessionData)
      return { sessionStatus }
    }),

  setCurrentStudentIndex: (index) =>
    set((state) => {
      const maxIndex = Math.max(state.studentList.length - 1, 0)
      const currentStudentIndex = Math.min(Math.max(index, 0), maxIndex)
      const nextState = {
        ...state,
        currentStudentIndex,
      }

      const runtimeState = pickStudentRuntimeState(nextState, currentStudentIndex)
      const finalState = {
        currentStudentIndex,
        ...runtimeState,
      }

      persistRuntimeData({ ...nextState, ...finalState })
      return finalState
    }),

  setTranscriptBuffer: (segments) =>
    set((state) => {
      const studentKey = getStudentKey(state)
      if (!studentKey) return {}
      const transcriptBuffer = Array.isArray(segments) ? segments : []
      const transcriptBuffersByStudent = {
        ...state.transcriptBuffersByStudent,
        [studentKey]: transcriptBuffer,
      }
      const nextState = {
        ...state,
        transcriptBuffer,
        transcriptBuffersByStudent,
      }

      persistRuntimeData(nextState)
      return { transcriptBuffer, transcriptBuffersByStudent }
    }),

  appendTranscriptSegment: (segment) =>
    set((state) => {
      const studentKey = getStudentKey(state)
      if (!studentKey) return {}
      const transcriptBuffer = [...state.transcriptBuffer, segment]
      const transcriptBuffersByStudent = {
        ...state.transcriptBuffersByStudent,
        [studentKey]: transcriptBuffer,
      }
      const nextState = {
        ...state,
        transcriptBuffer,
        transcriptBuffersByStudent,
      }

      persistRuntimeData(nextState)
      return { transcriptBuffer, transcriptBuffersByStudent }
    }),

  appendTranscriptSegmentForStudent: (studentId, segment) =>
    set((state) => {
      const studentKey = getStudentKeyById(state, studentId)
      if (!studentKey) return {}
      const transcriptBuffer = [
        ...(state.transcriptBuffersByStudent[studentKey] ?? []),
        segment,
      ]
      const transcriptBuffersByStudent = {
        ...state.transcriptBuffersByStudent,
        [studentKey]: transcriptBuffer,
      }
      const isActive = studentKey === getStudentKey(state)
      const nextState = {
        ...state,
        transcriptBuffersByStudent,
        ...(isActive ? { transcriptBuffer } : {}),
      }
      persistRuntimeData(nextState)
      return {
        transcriptBuffersByStudent,
        ...(isActive ? { transcriptBuffer } : {}),
      }
    }),

  setScoreSuggestions: (suggestions) =>
    set((state) => {
      const studentKey = getStudentKey(state)
      if (!studentKey) return {}
      const scoreSuggestions = suggestions ?? {}
      const scoreSuggestionsByStudent = {
        ...state.scoreSuggestionsByStudent,
        [studentKey]: scoreSuggestions,
      }
      const nextState = {
        ...state,
        scoreSuggestions,
        scoreSuggestionsByStudent,
      }

      persistRuntimeData(nextState)
      return { scoreSuggestions, scoreSuggestionsByStudent }
    }),

  mergeScoreSuggestions: (suggestions) =>
    set((state) => {
      const studentKey = getStudentKey(state)
      if (!studentKey) return {}
      const scoreSuggestions = {
        ...state.scoreSuggestions,
        ...suggestions,
      }
      const scoreSuggestionsByStudent = {
        ...state.scoreSuggestionsByStudent,
        [studentKey]: scoreSuggestions,
      }
      const nextState = {
        ...state,
        scoreSuggestions,
        scoreSuggestionsByStudent,
      }

      persistRuntimeData(nextState)
      return { scoreSuggestions, scoreSuggestionsByStudent }
    }),

  mergeScoreSuggestionsForStudent: (studentId, suggestions) =>
    set((state) => {
      const studentKey = getStudentKeyById(state, studentId)
      if (!studentKey) return {}
      const scoreSuggestions = {
        ...(state.scoreSuggestionsByStudent[studentKey] ?? {}),
        ...suggestions,
      }
      const scoreSuggestionsByStudent = {
        ...state.scoreSuggestionsByStudent,
        [studentKey]: scoreSuggestions,
      }
      const isActive = studentKey === getStudentKey(state)
      const nextState = {
        ...state,
        scoreSuggestionsByStudent,
        ...(isActive ? { scoreSuggestions } : {}),
      }
      persistRuntimeData(nextState)
      return {
        scoreSuggestionsByStudent,
        ...(isActive ? { scoreSuggestions } : {}),
      }
    }),

  setReasonDrafts: (reasons) => set((state) => {
    const key = getStudentKey(state)
    if (!key) return {}
    const next = { reasonDrafts: reasons, reasonDraftsByStudent: { ...state.reasonDraftsByStudent, [key]: reasons } }
    persistRuntimeData({ ...state, ...next })
    return next
  }),

  restoreSubmittedAssessment: (studentId, scores, criteria) => set((state) => {
    const key = getStudentKeyById(state, studentId)
    if (!key || !scores.length) return {}
    const byName = Object.fromEntries(scores.map((score) => [score.criterion, score]))
    const values = Object.fromEntries(criteria.map((c) => [c.id, byName[c.name]?.value ?? '']))
    const reasons = Object.fromEntries(criteria.map((c) => [c.id, byName[c.name]?.reason ?? '']))
    const next = {
      ...state,
      submittedScores: { ...state.submittedScores, [key]: scores },
      overrideScoresByStudent: { ...state.overrideScoresByStudent, [key]: values },
      reasonDraftsByStudent: { ...state.reasonDraftsByStudent, [key]: reasons },
    }
    Object.assign(next, pickStudentRuntimeState(next))
    persistRuntimeData(next)
    return next
  }),

  setOverrideScores: (scores) =>
    set((state) => {
      const studentKey = getStudentKey(state)
      if (!studentKey) return {}
      const overrideScores = scores ?? {}
      const overrideScoresByStudent = {
        ...state.overrideScoresByStudent,
        [studentKey]: overrideScores,
      }
      const nextState = {
        ...state,
        overrideScores,
        overrideScoresByStudent,
      }

      persistRuntimeData(nextState)
      return { overrideScores, overrideScoresByStudent }
    }),

  markStudentSubmitted: (studentId, scores) =>
    set((state) => {
      const studentKey = getStudentKeyById(state, studentId)
      if (!studentKey) return {}
      const submittedScores = {
        ...state.submittedScores,
        [studentKey]: scores,
      }
      const nextState = {
        ...state,
        submittedScores,
      }

      persistRuntimeData(nextState)
      return { submittedScores }
    }),

  recordAutomaticClaimForStudent: (studentId, claim) =>
    set((state) => {
      const studentKey = getStudentKeyById(state, studentId)
      if (!studentKey || !claim) return {}
      const existingClaims = state.automaticClaimsByStudent[studentKey] ?? []
      const automaticClaimsByStudent = {
        ...state.automaticClaimsByStudent,
        [studentKey]: [claim, ...existingClaims]
          .filter((item, index, items) => (
            items.findIndex((candidate) => (
              candidate.transcriptSegmentId === item.transcriptSegmentId
            )) === index
          ))
          .slice(0, 5),
      }
      const nextState = { ...state, automaticClaimsByStudent }
      persistRuntimeData(nextState)
      return { automaticClaimsByStudent }
    }),

  advanceStudent: () =>
    set((state) => {
      const currentStudentIndex = Math.min(
        state.currentStudentIndex + 1,
        Math.max(state.studentList.length - 1, 0),
      )
      const nextState = {
        ...state,
        currentStudentIndex,
      }
      const runtimeState = pickStudentRuntimeState(nextState, currentStudentIndex)
      const finalState = {
        currentStudentIndex,
        ...runtimeState,
      }

      persistRuntimeData({ ...nextState, ...finalState })
      return finalState
    }),

  recordSubmission: (studentId, scores) =>
    set((state) => {
      const studentKey = getStudentKeyById(state, studentId)
      if (!studentKey) return {}
      const submittedScores = {
        ...state.submittedScores,
        [studentKey]: scores,
      }
      const nextState = {
        ...state,
        submittedScores,
      }

      persistRuntimeData(nextState)
      return { submittedScores }
    }),

  restoreFromStorage: () =>
    set(() => {
      const sessionData = readSessionData()
      const runtimeData = readRuntimeData()
      const state = {
        ...initialState,
        ...sessionData,
        ...runtimeData,
      }
      const maxIndex = Math.max(state.studentList.length - 1, 0)
      const currentStudentIndex = Math.min(
        Math.max(state.currentStudentIndex, 0),
        maxIndex,
      )
      const nextState = {
        ...state,
        currentStudentIndex,
      }

      return {
        ...nextState,
        ...pickStudentRuntimeState(nextState, currentStudentIndex),
      }
    }),

  resetSessionState: () =>
    set((state) => {
      clearRuntimeStorage()
      return {
        ...state,
        currentStudentIndex: 0,
        transcriptBuffer: [],
        scoreSuggestions: {},
        overrideScores: {},
        reasonDrafts: {},
        transcriptBuffersByStudent: {},
        scoreSuggestionsByStudent: {},
        overrideScoresByStudent: {},
        reasonDraftsByStudent: {},
        automaticClaimsByStudent: {},
        submittedScores: {},
      }
    }),

  clearSession: () => {
    const storage = getSessionStorage()
    storage?.removeItem('jwt')
    storage?.removeItem('jwt_token')
    storage?.removeItem(SESSION_DATA_STORAGE_KEY)
    clearRuntimeStorage()
    set(initialState)
  },
}))

export default useSessionStore
