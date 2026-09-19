import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'

const audioServiceSource = readFileSync(new URL('./AudioCaptureService.js', import.meta.url), 'utf8')
const dashboardSource = readFileSync(
  new URL('../pages/session/SessionDashboard.jsx', import.meta.url),
  'utf8',
)

test('unexpected audio websocket close releases capture resources before interruption', () => {
  assert.match(
    audioServiceSource,
    /websocket\.addEventListener\('close', \(event\) => \{[\s\S]*if \(!stopRequested\) \{[\s\S]*stopRequested = true[\s\S]*cleanupResources\(\)[\s\S]*emitBrowserEvent\(EVENT_NAMES\.INTERRUPTION/,
  )
})

test('stopped audio capture does not continue queueing chunks', () => {
  assert.match(
    audioServiceSource,
    /function sendAudioChunk\(chunk\) \{[\s\S]*if \(stopRequested\) \{[\s\S]*return[\s\S]*\}/,
  )
})

test('dashboard marks microphone capture disabled after interruption', () => {
  assert.match(
    dashboardSource,
    /const onInterruption = \(event\) => \{[\s\S]*setMicPermissionDenied\(true\)[\s\S]*setAudioCaptureEnabled\(false\)[\s\S]*setAudioStatus/,
  )
})
