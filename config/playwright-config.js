import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: '../tests',
  timeout: 30000,
  reporter: [
    ['json', { outputFile: '../test-results/report.json' }]
  ],
  use: {
    headless: false,
    screenshot: 'on'
  },
});