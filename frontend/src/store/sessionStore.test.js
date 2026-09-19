import assert from 'node:assert/strict'
import test from 'node:test'

class MemoryStorage {
  values = new Map()

  getItem(key) {
    return this.values.get(key) ?? null
  }

  setItem(key, value) {
    this.values.set(key, String(value))
  }

  removeItem(key) {
    this.values.delete(key)
  }
}

globalThis.window = { sessionStorage: new MemoryStorage() }

const { default: useSessionStore } = await import('./sessionStore.js')

function initializeTwoStudents() {
  useSessionStore.getState().setSessionData({
    sessionId: 'session-1',
    panelistId: 'panelist-1',
    studentList: [
      { student_id: 'student-a', name: 'Student A' },
      { student_id: 'student-b', name: 'Student B' },
    ],
  })
}

test('human reasons restore A -> B -> A drafts and survive local reload', () => {
  initializeTwoStudents()
  const store = useSessionStore.getState()
  store.setReasonDrafts({ novelty: 'A: original contribution\nwith evidence' })
  store.setCurrentStudentIndex(1)
  assert.deepEqual(useSessionStore.getState().reasonDrafts, {})
  store.setReasonDrafts({ novelty: 'B: different explanation' })
  store.setCurrentStudentIndex(0)
  assert.equal(useSessionStore.getState().reasonDrafts.novelty, 'A: original contribution\nwith evidence')
  store.restoreFromStorage()
  assert.equal(useSessionStore.getState().reasonDrafts.novelty, 'A: original contribution\nwith evidence')
})

test('server restoration keeps submitted reasons attached to the correct student and criterion', () => {
  initializeTwoStudents()
  const store = useSessionStore.getState()
  store.setCurrentStudentIndex(1)
  store.setReasonDrafts({ depth: 'B unsaved draft' })
  store.restoreSubmittedAssessment('student-a', [{ criterion: 'Technical Depth', value: 4, reason: 'Saved A reason' }], [{ id: 'depth', name: 'Technical Depth' }])
  assert.equal(useSessionStore.getState().reasonDrafts.depth, 'B unsaved draft')
  store.setCurrentStudentIndex(0)
  assert.equal(useSessionStore.getState().reasonDrafts.depth, 'Saved A reason')
  assert.equal(useSessionStore.getState().overrideScores.depth, 4)
  store.setSessionData({ sessionId: 'other', studentList: [] })
  assert.deepEqual(useSessionStore.getState().reasonDraftsByStudent, {})
})

test('custom scores, suggestions and submissions remain student-specific', () => {
  initializeTwoStudents()
  const store = useSessionStore.getState()
  store.setOverrideScores({ 'technical-depth': 5, 'evidence-use': 4 })
  store.mergeScoreSuggestionsForStudent('student-a', { customClarity: { score: 4 } })
  store.recordSubmission('student-a', [{ criterion: 'Technical Depth', value: 5 }])
  store.setCurrentStudentIndex(1)
  assert.deepEqual(useSessionStore.getState().overrideScores, {})
  assert.deepEqual(useSessionStore.getState().scoreSuggestions, {})
  assert.equal(useSessionStore.getState().submittedScores['student-b'], undefined)
  useSessionStore.getState().setOverrideScores({ 'technical-depth': 2 })
  store.setCurrentStudentIndex(0)
  assert.equal(useSessionStore.getState().overrideScores['technical-depth'], 5)
})

test('manual selection isolates transcript, suggestions, and overrides', () => {
  initializeTwoStudents()
  let store = useSessionStore.getState()
  store.appendTranscriptSegmentForStudent('student-a', { text: 'A transcript' })
  store.mergeScoreSuggestionsForStudent('student-a', { clarity: { score: 4 } })
  store.setOverrideScores({ clarity: 4 })

  store.setCurrentStudentIndex(1)
  store = useSessionStore.getState()
  assert.deepEqual(store.transcriptBuffer, [])
  assert.deepEqual(store.scoreSuggestions, {})
  assert.deepEqual(store.overrideScores, {})

  store.appendTranscriptSegmentForStudent('student-b', { text: 'B transcript' })
  store.mergeScoreSuggestionsForStudent('student-b', { clarity: { score: 3 } })
  store.setOverrideScores({ clarity: 3 })

  store.setCurrentStudentIndex(0)
  store = useSessionStore.getState()
  assert.equal(store.transcriptBuffer[0].text, 'A transcript')
  assert.equal(store.scoreSuggestions.clarity.score, 4)
  assert.equal(store.overrideScores.clarity, 4)
})

test('late async data is routed to its originating student', () => {
  initializeTwoStudents()
  useSessionStore.getState().setCurrentStudentIndex(1)
  useSessionStore.getState().appendTranscriptSegmentForStudent(
    'student-a',
    { text: 'Late A transcript' },
  )
  useSessionStore.getState().mergeScoreSuggestionsForStudent(
    'student-a',
    { pacing: { score: 5 } },
  )

  let store = useSessionStore.getState()
  assert.deepEqual(store.transcriptBuffer, [])
  assert.deepEqual(store.scoreSuggestions, {})

  store.setCurrentStudentIndex(0)
  store = useSessionStore.getState()
  assert.equal(store.transcriptBuffer[0].text, 'Late A transcript')
  assert.equal(store.scoreSuggestions.pacing.score, 5)
})

test('refresh restores the selected student and its partition', () => {
  initializeTwoStudents()
  useSessionStore.getState().setCurrentStudentIndex(1)
  useSessionStore.getState().setOverrideScores({ coherence: 3 })

  useSessionStore.setState({
    currentStudentIndex: 0,
    overrideScores: {},
    overrideScoresByStudent: {},
  })
  useSessionStore.getState().restoreFromStorage()

  const restored = useSessionStore.getState()
  assert.equal(restored.currentStudentIndex, 1)
  assert.equal(restored.overrideScores.coherence, 3)
})

test('manual scoring remains available without transcript or retrieval data', () => {
  initializeTwoStudents()
  const store = useSessionStore.getState()
  assert.deepEqual(store.transcriptBuffer, [])
  assert.deepEqual(store.scoreSuggestions, {})

  store.setOverrideScores({ clarity: 4, pacing: 4 })
  assert.deepEqual(useSessionStore.getState().overrideScores, {
    clarity: 4,
    pacing: 4,
  })
})

test('automatic claim evidence stays partitioned by originating student', () => {
  const store = useSessionStore.getState()
  store.setSessionData({
    sessionId: 'session-a',
    studentList: [
      { student_id: 'student-a', name: 'A' },
      { student_id: 'student-b', name: 'B' },
    ],
  })

  useSessionStore.getState().recordAutomaticClaimForStudent('student-a', {
    transcriptSegmentId: 'segment-a',
    claimText: 'Student A claim',
    results: [],
  })

  const state = useSessionStore.getState()
  assert.equal(state.automaticClaimsByStudent['student-a'][0].claimText, 'Student A claim')
  assert.deepEqual(state.automaticClaimsByStudent['student-b'], undefined)
})

test('invalid student attribution is ignored instead of using an index key', () => {
  initializeTwoStudents()
  useSessionStore.getState().appendTranscriptSegmentForStudent(
    'missing-student',
    { text: 'Must not be stored' },
  )

  const store = useSessionStore.getState()
  assert.deepEqual(store.transcriptBuffersByStudent, {})
  assert.deepEqual(store.transcriptBuffer, [])
})
