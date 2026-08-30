import test from 'node:test'
import assert from 'node:assert/strict'

import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

const filePath = resolve('src/pages/consolidation/ReportPage.jsx')
const source = readFileSync(filePath, 'utf8')

function assertIncludes(needle) {
  assert.match(source, new RegExp(needle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')))
}

test('report page shows pending status for unsubmitted criterion cells', () => {
  assertIncludes('submission_state === \'Pending\'')
  assertIncludes('Pending')
})

test('report page renders audit details when available', () => {
  assertIncludes('panelistScore.audit')
  assertIncludes('audit.action')
  assertIncludes('audit.logged_at')
})
