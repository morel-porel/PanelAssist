import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'

const source = readFileSync(new URL('./SessionAdministrationPage.jsx', import.meta.url), 'utf8')

test('session join password has a visibility toggle', () => {
  assert.match(source, /showJoinPassword/)
  assert.match(source, /type=\{showJoinPassword \? 'text' : 'password'\}/)
  assert.match(source, /Show session join password/)
})
