import assert from 'node:assert/strict'
import fs from 'node:fs'
import test from 'node:test'

const panelSource = fs.readFileSync(
  new URL('./DocumentVerificationPanel.jsx', import.meta.url),
  'utf8',
)
const dashboardSource = fs.readFileSync(
  new URL('../../pages/session/SessionDashboard.jsx', import.meta.url),
  'utf8',
)

test('automatic claim evidence includes attribution, provenance, and disclaimer', () => {
  assert.match(panelSource, /Automatic claim evidence/)
  assert.match(panelSource, /studentName/)
  assert.match(panelSource, /formatDetectedAt\(claim\.detectedAt\)/)
  assert.match(panelSource, /source_filename=\{result\.source_filename\}/)
  assert.match(panelSource, /does not determine the student&apos;s score/)
})

test('manual search remains available alongside automatic retrieval', () => {
  assert.match(panelSource, /Manual Search/)
  assert.match(panelSource, /<ManualQueryInput/)
  assert.match(panelSource, /Manual search remains available below/)
})

test('delayed claim events route by payload student rather than active student', () => {
  assert.match(dashboardSource, /recordAutomaticClaimForStudent\(payloadStudentId/)
  assert.match(dashboardSource, /payload\.session_id === sessionId/)
  assert.doesNotMatch(
    dashboardSource,
    /recordAutomaticClaimForStudent\(currentStudentId/,
  )
})
