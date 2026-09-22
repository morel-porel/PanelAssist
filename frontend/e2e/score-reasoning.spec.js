import { test, expect } from '@playwright/test'
import process from 'node:process'

const api = process.env.E2E_API_URL || 'http://127.0.0.1:8769'
const names = ['Technical Depth', 'Evidence Use', 'Q&A Responsiveness']
const explanation = ('Strong technical justification.\n<script>literal text</script>\n' + 'Detailed human explanation. '.repeat(40)).slice(0, 1000).trim()

async function setup(request, useDefault = false) {
  const auth = await request.post(`${api}/api/auth/admin-login`, { data: { user_id: 'e2e-admin', password: 'e2e-admin-only' } })
  const owner = (await auth.json()).jwt_token
  const headers = { Authorization: `Bearer ${owner}` }
  const rubricResponse = await request.post(`${api}/api/rubrics`, { headers, data: {
    name: `Browser rubric ${Date.now()}`, criteria: names.map((name, i) => ({ criterion_id: `custom-${i}`, criterion_name: name })),
  } })
  expect(rubricResponse.status()).toBe(201)
  const rubric = await rubricResponse.json()
  const code = `E2E-${Date.now()}`
  const response = await request.post(`${api}/api/sessions`, { headers, data: {
    title: 'Reasoning browser defense', session_code: code, password: 'session-only',
    defense_date: '2026-09-19', rubric_id: useDefault ? 'default-defense-rubric' : rubric.rubric_id,
    panelist_ids: ['Browser Panelist A', 'Browser Panelist B'], student_names: ['Student 1', 'Student 2'],
  } })
  expect(response.ok()).toBeTruthy()
  const { session_id: sid } = await response.json()
  await request.post(`${api}/__fixtures__/sessions/${sid}/indexed-document`, { headers })
  const roster = await request.get(`${api}/api/sessions/${sid}/panelists`, { headers })
  return { owner, headers, code, sid, panelists: (await roster.json()).panelists }
}

async function login(page, fixture, slot, key) {
  await page.goto('/login')
  await page.getByPlaceholder('e.g. DEF-2526-01').fill(fixture.code)
  await page.locator('input[type="password"]').first().fill('session-only')
  await expect(page.locator('select')).toBeEnabled()
  await page.locator('select').selectOption(String(slot))
  await page.getByLabel('Individual panelist access code').fill(key)
  await page.getByRole('button', { name: 'Join session' }).click()
  await expect(page).toHaveURL(/\/session$/)
}

async function score(page, reason = explanation) {
  for (const name of names) await page.getByLabel(`${name} panelist score`, { exact: true }).fill('4')
  await page.getByText('Your explanation (optional)', { exact: true }).first().click()
  await page.getByLabel(`${names[0]} explanation (optional)`, { exact: true }).fill(reason)
}

test('owner issues private codes; two panelists assess two students independently with live reasons', async ({ browser, request }) => {
  const fixture = await setup(request)
  const adminContext = await browser.newContext()
  const admin = await adminContext.newPage()
  await admin.goto('/admin')
  await admin.evaluate(({ owner }) => { sessionStorage.setItem('jwt_token', owner) }, fixture)
  await admin.goto(`/admin/session/${fixture.sid}/readiness`)
  admin.on('dialog', (dialog) => dialog.accept())
  const codes = []
  for (let i = 0; i < 2; i++) {
    await admin.getByRole('button', { name: 'Issue / replace private access code' }).nth(i).click()
    await expect(admin.locator('code')).toBeVisible()
    codes.push(await admin.locator('code').textContent())
    await admin.getByRole('button', { name: 'Hide code' }).click()
  }
  await admin.getByRole('button', { name: 'Start Session', exact: true }).click()
  await expect(admin).toHaveURL(/\/session\//)

  const contextA = await browser.newContext()
  const contextB = await browser.newContext()
  const a = await contextA.newPage()
  const b = await contextB.newPage()
  await login(a, fixture, 0, codes[0])
  await login(b, fixture, 1, codes[1])
  const viewA = await contextA.newPage()
  const viewB = await contextB.newPage()
  // sessionStorage is tab-scoped: copy each panelist's own token to their viewer.
  for (const [source, target] of [[a, viewA], [b, viewB]]) {
    const token = await source.evaluate(() => sessionStorage.getItem('jwt_token'))
    await target.goto('/login')
    await target.evaluate((value) => sessionStorage.setItem('jwt_token', value), token)
    await target.goto(`/consolidation/${fixture.sid}`)
    await expect(target.getByText('Submit your own assessment', { exact: false })).toBeVisible()
  }
  await score(a)
  await a.getByRole('navigation', { name: 'Active student' }).getByRole('button', { name: 'Student 2' }).click()
  await expect(a.getByLabel(`${names[0]} panelist score`, { exact: true })).toHaveValue('')
  await a.getByText('Your explanation (optional)', { exact: true }).first().click()
  await expect(a.getByLabel(`${names[0]} explanation (optional)`, { exact: true })).toHaveValue('')
  await a.getByLabel(`${names[0]} explanation (optional)`, { exact: true }).fill('Student 2 draft')
  await a.getByRole('navigation', { name: 'Active student' }).getByRole('button', { name: 'Student 1' }).click()
  await expect(a.getByLabel(`${names[0]} explanation (optional)`, { exact: true })).toHaveValue(explanation)
  await a.getByRole('button', { name: 'Submit scores for Student 1' }).click()
  const review = a.getByRole('dialog', { name: 'Review your assessment' })
  await expect(review.getByText(explanation, { exact: true })).toBeVisible()
  await expect(review.getByText('No explanation provided')).toHaveCount(2)
  await a.screenshot({ path: test.info().outputPath('score-review.png'), fullPage: true })
  await review.getByRole('button', { name: 'Confirm submission' }).click()
  await expect(a.getByRole('heading', { name: 'Scores submitted', exact: true })).toBeVisible()
  await expect(viewA.getByText('View explanation', { exact: true })).toHaveCount(1)
  await expect(viewB.getByText('Submit your own assessment', { exact: false })).toBeVisible()
  await expect(viewB.getByText(explanation, { exact: true })).toHaveCount(0)
  await viewA.getByRole('navigation', { name: 'Students in session' }).getByRole('button', { name: /Student 2/ }).click()

  await score(b, 'Independent B reason')
  await b.getByRole('button', { name: 'Submit scores for Student 1' }).click()
  await b.getByRole('button', { name: 'Confirm submission' }).click()
  await expect(b.getByRole('heading', { name: 'Scores submitted', exact: true })).toBeVisible()
  await expect(viewB.getByText('View explanation', { exact: true })).toHaveCount(2)
  await expect(viewA.getByRole('button', { name: /Student 2/ })).toHaveAttribute('aria-pressed', 'true')
  await expect(viewA.getByText('Submit your own assessment', { exact: false })).toBeVisible()
  await viewA.getByRole('button', { name: /Student 1/ }).click()
  await viewA.getByText('View explanation', { exact: true }).nth(1).click()
  await expect(viewA.getByText('Independent B reason', { exact: true })).toBeVisible()
  await viewA.screenshot({ path: test.info().outputPath('consolidation-reason.png'), fullPage: true })
  await viewA.getByText('View explanation', { exact: true }).nth(1).click()
  await expect(viewA.getByText('Independent B reason', { exact: true })).not.toBeVisible()
  await viewA.reload()
  await expect(viewA.getByText('View explanation', { exact: true })).toHaveCount(2)
  await expect(viewA.getByText('No explanation provided', { exact: true })).toHaveCount(4)
  await a.reload()
  await expect(a.getByLabel(`${names[0]} explanation (optional)`, { exact: true })).toHaveValue(explanation)
  await expect(a.getByLabel(`${names[0]} panelist score`, { exact: true })).toBeDisabled()
  await a.getByRole('navigation', { name: 'Active student' }).getByRole('button', { name: /Student 2/ }).click()
  await expect(a.getByLabel(`${names[0]} explanation (optional)`, { exact: true })).toHaveValue('Student 2 draft')

  // Failure preserves drafts; a successful retry is explicitly reviewed again.
  for (const name of names) await a.getByLabel(`${name} panelist score`, { exact: true }).fill('3')
  await a.route('**/api/scores/submit', (route) => route.fulfill({ status: 500, contentType: 'application/json', body: '{"detail":"Synthetic failure"}' }), { times: 1 })
  await a.getByRole('button', { name: 'Submit scores for Student 2' }).click()
  await a.getByRole('button', { name: 'Confirm submission' }).click()
  await expect(a.getByText('Synthetic failure', { exact: true })).toBeVisible()
  await expect(a.getByLabel(`${names[0]} explanation (optional)`, { exact: true })).toHaveValue('Student 2 draft')
  await a.getByRole('button', { name: 'Submit scores for Student 2' }).click()
  await a.getByRole('button', { name: 'Confirm submission' }).click()
  await expect(a.getByRole('heading', { name: 'Scores submitted', exact: true })).toBeVisible()
  await viewB.getByRole('button', { name: /Student 2/ }).click()
  await expect(viewB.getByText('Submit your own assessment', { exact: false })).toBeVisible()
  await viewA.goto(`/consolidation/${fixture.sid}/report`)
  await expect(viewA.getByText(explanation, { exact: false })).toBeVisible()
  await viewA.emulateMedia({ media: 'print' })
  await expect(viewA.getByText(explanation, { exact: false })).toBeVisible()
  await contextA.close()
  await contextB.close()
  await adminContext.close()
})

test('default rubric remains optional, review can be cancelled, and relogin restores saved scores', async ({ page, request }) => {
  const fixture = await setup(request, true)
  const keyResponse = await request.post(`${api}/api/sessions/${fixture.sid}/panelists/${fixture.panelists[0].panelist_id}/credential`, { headers: fixture.headers })
  const key = (await keyResponse.json()).access_code
  await request.post(`${api}/api/sessions/${fixture.sid}/start`, { headers: fixture.headers })
  await login(page, fixture, 0, key)
  const defaults = ['Clarity', 'Pacing', 'Technical Vocabulary Use', 'Coherence']
  await expect(page.locator('textarea')).toHaveCount(4)
  for (const name of defaults) await page.getByLabel(`${name} panelist score`, { exact: true }).fill('5')
  await page.getByRole('button', { name: 'Submit scores for Student 1' }).click()
  await expect(page.getByRole('dialog').getByText('No explanation provided')).toHaveCount(4)
  await page.getByRole('button', { name: 'Cancel', exact: true }).click()
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await expect(page.getByLabel('Clarity panelist score', { exact: true })).toHaveValue('5')
  await page.getByRole('button', { name: 'Submit scores for Student 1' }).click()
  await page.getByRole('button', { name: 'Confirm submission' }).click()
  await expect(page.getByRole('heading', { name: 'Scores submitted', exact: true })).toBeVisible()
  await page.evaluate(() => sessionStorage.clear())
  await login(page, fixture, 0, key)
  await expect(page.getByLabel('Clarity panelist score', { exact: true })).toBeDisabled()
  await expect(page.getByLabel('Clarity panelist score', { exact: true })).toHaveValue('5')
  await page.goto(`/consolidation/${fixture.sid}`)
  await expect(page.getByText('No explanation provided', { exact: true })).toHaveCount(4)
})
