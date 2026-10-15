import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'

const source = readFileSync(new URL('./SessionLoginForm.jsx', import.meta.url), 'utf8')

test('panelist access code has a visibility toggle', () => {
  assert.match(source, /showPanelistKey/)
  assert.match(source, /type=\{showPanelistKey \? "text" : "password"\}/)
  assert.match(source, /Show panelist access code/)
})
