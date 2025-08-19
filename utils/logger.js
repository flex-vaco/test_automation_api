// utils/logger.ts
import fs from 'fs';
import path from 'path';

const LOG_FILE = '../results/test-log.json';
const SCREENSHOT_DIR = '../results/screenshots';

if (!fs.existsSync(SCREENSHOT_DIR)) fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });

export const logStep = async (test, step, status, page, index) => {
  const log = {
    step,
    status,
    timestamp: new Date().toISOString(),
  };

  const filePath = path.join(SCREENSHOT_DIR, `step-${index}.png`);
  if (page) {
    await page.screenshot({ path: filePath, fullPage: true });
    log['screenshot'] = filePath;
  }

  const logPath = LOG_FILE;
  const logs = fs.existsSync(logPath) ? JSON.parse(fs.readFileSync(logPath, 'utf-8')) : [];
  logs.push(log);
  fs.writeFileSync(logPath, JSON.stringify(logs, null, 2));
};
