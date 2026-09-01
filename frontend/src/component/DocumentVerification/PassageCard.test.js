import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'

const panelSource = readFileSync(
  new URL('./DocumentVerificationPanel.jsx', import.meta.url),
  'utf8',
)
const cardSource = readFileSync(new URL('./PassageCard.jsx', import.meta.url), 'utf8')

test('document verification forwards source filename to every passage card', () => {
  assert.match(panelSource, /source_filename=\{result\.source_filename\}/)
})

test('passage card renders the public source filename', () => {
  assert.match(cardSource, /Source: \{source_filename/)
  assert.doesNotMatch(cardSource, /file_path/)
})

test('passage card labels DOCX locations as sections/paragraphs, not pages', () => {
  assert.match(cardSource, /isDocx/)
  assert.match(cardSource, /endsWith\('\.docx'\)/)
  assert.doesNotMatch(cardSource, /Section \{section_label\}, p\. \{page_number\}/)
})
