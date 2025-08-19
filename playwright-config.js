import { defineConfig } from '@playwright/test';
import path from "path";

export default defineConfig({
  globalSetup: path.resolve("lib/global-setup.js"),
  testDir: 'tests',
  timeout: 30000,
  reporter: [
    ['list'],
    [path.resolve('./lib/CustomReport.js'), {}]
  ],
});