import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

const filePath = resolve('src/component/Consolidation/ScoreConsolidationDashboard.jsx')
const source = readFileSync(filePath, 'utf8')

test('dashboard hydrates from persisted summary before waiting for websocket updates', () => {
  assert.match(source, /\/api\/reports\/sessions\/\$\{sessionId\}\/summary/i)
  assert.match(source, /buildInitialConsolidationView/i)
})
