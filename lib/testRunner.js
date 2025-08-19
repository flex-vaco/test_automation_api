import { exec } from 'child_process';
import path from 'path';
import fs from "fs";
import Tests from '../dbschemas/Tests.js';

export async function runTest({mode, testFilePath, project}) {
  console.log("Started Running test file...");

  return new Promise((resolve, reject) => {
    const cmd = `npx playwright test ${testFilePath} --config=../config/playwright-config.js ${mode} --project=${project}`;
    exec(cmd, (error, stdout, stderr) => {
      if (error) {
        console.error("Playwright run error:", stderr || error.message);
      }
      try {
        const resultsPath = path.join(process.cwd(), "data", "results", "last-run.json");
        const results = JSON.parse(fs.readFileSync(resultsPath, "utf-8"));
        resolve(results);
      } catch (err) {
        reject(err);
      }
    });
  });
}

export async function runSelectedTests({testIds, mode, browser}) {
  const tests = await Tests.find({ _id: { $in: testIds } });

  if (!tests.length) throw new Error("No tests found for provided IDs");

  const tempFile = "tests/selected-run.spec.ts";

  const fileContent = `
    import { test, expect } from "@playwright/test";
    ${tests.map(t => `
      test("${t.name}", async ({ page }) => {
        ${t.code}
      });
    `).join("\n")}
  `;

  fs.writeFileSync(tempFile, fileContent);

  return new Promise((resolve, reject) => {
    exec(`npx playwright test ${testFilePath} --config=../config/playwright-config.js ${mode} --project=${browser}`, (err, stdout, stderr) => {
      if (err) return reject(stderr || stdout);
      resolve(stdout);
    });
  });
}

