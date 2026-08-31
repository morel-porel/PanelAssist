import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'

const uploadSource = readFileSync(new URL('./DocumentUploadPage.jsx', import.meta.url), 'utf8')
const readinessSource = readFileSync(new URL('./SessionReadinessPage.jsx', import.meta.url), 'utf8')

test('upload page appends a pending upload and renders independent document states', () => {
  assert.match(uploadSource, /\.\.\.currentDocuments/)
  assert.match(uploadSource, /documents\.map\(\(document\)/)
  assert.match(uploadSource, /ready \? 'Ready' : failed \? 'Failed' : 'Pending'/)
  assert.match(uploadSource, /key=\{document\.doc_id\}/)
})

test('readiness page renders every document returned by the backend', () => {
  assert.match(readinessSource, /documents\.map\(\(document\)/)
  assert.match(readinessSource, /document\.original_filename \?\? document\.filename/)
  assert.match(readinessSource, /Upload another document/)
})
