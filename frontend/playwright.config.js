import { defineConfig } from '@playwright/test'
import process from 'node:process'

const port = process.env.E2E_FRONTEND_PORT || '4179'
const baseURL = `http://127.0.0.1:${port}`

export default defineConfig({
  testDir: './e2e',
  fullyParallel: false,
  workers: 1,
  timeout: 60000,
  use: { baseURL, headless: true, channel: process.env.PLAYWRIGHT_CHANNEL || undefined },
  webServer: {
    command: `npm run dev -- --host 127.0.0.1 --port ${port} --strictPort`,
    url: baseURL,
    env: { VITE_API_URL: process.env.E2E_API_URL || 'http://127.0.0.1:8769' },
    reuseExistingServer: false,
  },
})
