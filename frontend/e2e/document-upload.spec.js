import { Buffer } from 'node:buffer'
import { test, expect } from '@playwright/test'
import process from 'node:process'
import { existsSync } from 'node:fs'
import { writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'

const python = process.env.E2E_PYTHON || resolve(existsSync('../backend/.venv/Scripts/python.exe') ? '../backend/.venv/Scripts/python.exe' : '../backend/.venv/bin/python')

const api = 'http://127.0.0.1:8770'

test('real browser uploads DOCX and PDF; indexed DOCX evidence is retrieved', async ({ page, request }) => {
  const wordName = `browser-research-${Date.now()}.docx`
  const pdfName = `browser-appendix-${Date.now()}.pdf`
  const tokens = await (await request.get(`${api}/__fixtures__/tokens`)).json()
  await page.addInitScript((token) => sessionStorage.setItem('jwt_token', token), tokens.admin)
  await page.goto('/admin/upload?session_id=upload-session')
  const input = page.getByLabel('PDF or Word document')
  await expect(input).toHaveAttribute('accept', '.pdf,.docx')
  await expect(page.getByLabel('Session ID')).toHaveValue('upload-session')
  // Generate representative files using the real parser libraries in the companion backend fixture.
  const { execFileSync } = await import('node:child_process')
  const bytes = execFileSync(python, ['-c', "import docx,io,base64; d=docx.Document(); d.add_heading('Methods',1); d.add_paragraph('The violet heron experiment monitors forest humidity using calibrated sensors.'); b=io.BytesIO(); d.save(b); print(base64.b64encode(b.getvalue()).decode())"])
  await input.setInputFiles({ name: wordName, mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', buffer: Buffer.from(bytes.toString().trim(), 'base64') })
  await page.getByRole('button', { name: 'Upload & Index' }).click()
  await expect(page.getByText(wordName, { exact: true })).toBeVisible()
  await expect(page.getByText(wordName, { exact: true }).locator('../..').getByText('Ready', { exact: true })).toBeVisible({ timeout: 60000 })
  const response = await request.post(`${api}/api/documents/query`, { headers: { Authorization: `Bearer ${tokens.panelist}` }, data: { session_id: 'upload-session', student_id: 'student', query_text: 'violet heron forest humidity' } })
  expect(response.status()).toBe(200)
  const results = (await response.json()).results
  expect(results.some(result => result.source_filename === wordName && result.passage_text.includes('calibrated sensors'))).toBe(true)
  expect(results[0].passage_text).toContain('calibrated sensors')
  const pdf = execFileSync(python, ['-c', "import fitz,base64; d=fitz.open(); p=d.new_page(); p.insert_text((72,72),'PDF browser regression evidence.'); print(base64.b64encode(d.tobytes()).decode())"])
  await input.setInputFiles({ name: pdfName, mimeType: 'application/pdf', buffer: Buffer.from(pdf.toString().trim(), 'base64') })
  await page.getByRole('button', { name: 'Upload & Index' }).click()
  await expect(page.getByText(pdfName, { exact: true })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Upload & Index' })).toBeEnabled({ timeout: 60000 })
  await expect(page.getByText(pdfName, { exact: true }).locator('../..').getByText('Ready', { exact: true })).toBeVisible()
})

test('validation, multipart session context, pending, failed and upload errors', async ({ page }, testInfo) => {
  let documents = []
  let posts = 0
  await page.route('**/api/documents/status?*', route => route.fulfill({ json: { documents } }))
  await page.route('**/api/documents/upload', async route => {
    posts++
    const body = route.request().postDataBuffer().toString()
    expect(body).toContain('name="session_id"\r\n\r\nupload-session')
    expect(body).toContain('filename="valid.docx"')
    documents = [{ doc_id: 'word', original_filename: 'valid.docx', indexing_status: 'pending' }]
    await route.fulfill({ json: documents[0] })
  })
  await page.goto('/admin/upload?session_id=upload-session')
  const input = page.getByLabel('PDF or Word document')
  await input.setInputFiles({ name: 'bad.txt', mimeType: 'application/pdf', buffer: Buffer.from('unsupported') })
  await page.getByRole('button', { name: 'Upload & Index' }).click()
  await expect(page.getByText('Only PDF (.pdf) and Word Document (.docx) files are supported', { exact: true })).toBeVisible()
  expect(posts).toBe(0)
  const oversized = testInfo.outputPath('large.docx')
  await writeFile(oversized, Buffer.alloc(50 * 1024 * 1024 + 1))
  await input.setInputFiles(oversized)
  await page.getByRole('button', { name: 'Upload & Index' }).click()
  await expect(page.getByText('File too large (max 50MB)', { exact: true })).toBeVisible()
  expect(posts).toBe(0)
  await input.setInputFiles({ name: 'valid.docx', mimeType: '', buffer: Buffer.from('synthetic request test') })
  await page.getByRole('button', { name: 'Upload & Index' }).click()
  await expect(page.getByText('Indexing document...', { exact: true })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Upload & Index' })).toBeDisabled()
  documents = [{ doc_id: 'existing', original_filename: 'existing.pdf', indexing_status: 'ready' }, { ...documents[0], indexing_status: 'failed', failure_reason: 'Invalid DOCX content' }]
  await expect(page.getByText('Failed', { exact: true })).toBeVisible()
  await expect(page.getByText('Document indexing failed. See the failed document below for details.')).toBeVisible()
  await expect(page.getByText('Invalid DOCX content')).toBeVisible()
  await page.route('**/api/documents/upload', route => route.fulfill({ status: 413, json: { detail: 'File size exceeds 50 MB limit' } }))
  await input.setInputFiles({ name: 'valid.docx', mimeType: '', buffer: Buffer.from('retry') })
  await page.getByRole('button', { name: 'Upload & Index' }).click()
  await expect(page.getByText('File size exceeds 50 MB limit', { exact: true })).toBeVisible()
})

