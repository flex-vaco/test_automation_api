
import base from "@playwright/test";
import fs from "fs";
import path from "path";

export const test = base.extend({
  page: async ({ page }, use, testInfo) => {
    global.__PW_RESULTS__ = global.__PW_RESULTS__ || {};
    const results = (global.__PW_RESULTS__[testInfo.title] = []);

    page.on("requestfinished", async (req) => {
      const screenshotName = `${Date.now()}-${req.url().replace(/[^a-z0-9]/gi, "_")}.png`;
      const screenshotDir = path.join(process.cwd(), "data", "results");
      if (!fs.existsSync(screenshotDir)) fs.mkdirSync(screenshotDir, { recursive: true });

      const screenshotPath = path.join(screenshotDir, screenshotName);
      await page.screenshot({ path: screenshotPath, fullPage: true });

      results.push({
        step: `Request finished: ${req.url()}`,
        screenshot: screenshotPath
      });
    });

    await use(page);
  }
});

export const expect = base.expect;
