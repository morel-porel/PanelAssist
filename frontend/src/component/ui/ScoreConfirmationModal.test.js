import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

const filePath = resolve('src/component/ui/ScoreConfirmationModal.jsx')
const source = readFileSync(filePath, 'utf8')

test('submission modal includes a consolidation navigation action', () => {
  assert.match(source, /View consolidation/i)
  assert.match(source, /onViewConsolidation/i)
})
