import { test, expect } from '@playwright/test'

for (const width of [1280, 390]) {
  test(`criteria scroll internally and remain selectable at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 })
    const criteria = Array.from({ length: 36 }, (_, i) => ({
      criterion_id: `scroll-${i}`, criterion_name: `Practice criterion ${i}`,
      description: i === 35 ? 'LongDescription'.repeat(100) : 'A meaningful assessment description.',
      category: ['Presentation / Communication', 'Content / Defense Quality', 'Custom'][i % 3],
      scoring_strategy: 'manual_only',
    }))
    await page.route('**/api/rubrics/criteria/library', async (route) => {
      if (route.request().method() === 'POST') {
        const item = { ...route.request().postDataJSON(), criterion_id: 'created-scroll', scoring_strategy: 'manual_only' }
        criteria.push(item)
        await route.fulfill({ status: 201, json: item })
      } else await route.fulfill({ json: criteria })
    })
    await page.route('**/api/rubrics', (route) => route.fulfill({ json: { rubrics: [] } }))
    await page.goto('/admin')
    await page.evaluate(() => sessionStorage.setItem('jwt_token', 'ui-fixture-only'))
    await page.reload()
    const list = page.getByRole('region', { name: 'Browse assessment criteria' })
    await expect(list.getByRole('checkbox')).toHaveCount(36)
    const metrics = await list.evaluate((node) => ({ height: node.clientHeight, total: node.scrollHeight, width: node.clientWidth, fullWidth: node.scrollWidth, overflow: getComputedStyle(node).overflowY }))
    expect(metrics.height).toBeLessThanOrEqual(384)
    expect(metrics.total).toBeGreaterThan(metrics.height)
    expect(metrics.fullWidth).toBeLessThanOrEqual(metrics.width + 1)
    expect(metrics.overflow).toBe('auto')
    await list.focus()
    await page.keyboard.press('End')
    await expect.poll(() => list.evaluate((node) => node.scrollTop)).toBeGreaterThan(0)
    await page.getByLabel('Select Practice criterion 35', { exact: true }).check()
    await expect(page.getByText('Selected criteria: 1', { exact: true })).toBeVisible()
    await page.getByLabel('Select Practice criterion 0', { exact: true }).check()
    await expect(page.getByText('Selected criteria: 2', { exact: true })).toBeVisible()
    await page.getByText('Create custom criterion', { exact: true }).click()
    await page.getByLabel('Criterion name', { exact: true }).fill('Scroll custom')
    await page.getByLabel('Criterion description', { exact: true }).fill('Custom description retained')
    await page.getByRole('button', { name: 'Save criterion', exact: true }).click()
    await page.getByLabel('Select Scroll custom', { exact: true }).check()
    await expect(page.getByText('Selected criteria: 3', { exact: true })).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
    await list.scrollIntoViewIfNeeded()
    await page.screenshot({ path: test.info().outputPath(`criteria-scroll-${width}.png`), fullPage: true })
    // A short list contracts naturally rather than keeping a forced fixed height.
    criteria.splice(0, criteria.length, criteria[0])
    await page.reload()
    await expect(list.getByRole('checkbox')).toHaveCount(1)
    expect(await list.evaluate((node) => node.clientHeight)).toBeLessThan(320)
  })
}
