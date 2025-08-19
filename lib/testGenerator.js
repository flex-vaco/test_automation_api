import Tests from '../dbschemas/Tests.js';
import { useGemini } from '../llm/GenerativeAI.js'
import fs from 'fs';


export async function generateTest(url, story, elements) {
  console.log("started generating test file...");
  const prompt = `You are a Playwright test generator.

Generate a high-quality Playwright test using @playwright/test in TypeScript.

DO NOT generate test code based only on the scenario.

You have access to a live instance of the provided URL and can interactively inspect its DOM and UI behavior. Follow these guidelines:
Understand the the website context before generating test case.
Exploration & Prioritization: Analyze the provided page and the user story. 

Robust Locators: Use locators that are resilient to changes.

Use fallback strategies only if primary locators are not available. For example, use a CSS selector like [name="username"] or [aria-label="Username"].

Avoid brittle selectors like css=div:nth-child(2) > input.

Assertions for Validation:

Make a test fail explicitly if a key element to interact with is not found or if an expected condition is not met. Use standard Playwright assertions for this, as they will automatically fail the test on an error.

Complete Test File:

Generate a complete, executable Playwright test file in TypeScript.

Use import { test, expect } from '@playwright/test';.

Do not use manual waits (page.waitForTimeout) or hardcoded timeouts. Playwright's auto-retrying assertions and actions handle waiting automatically.

Error Handling: Let Playwright handle test failures. A failed assertion or action will naturally fail the test. Do not wrap tests in try/catch and use test.fail() unless a specific, complex error handling scenario is required.

Your output must be raw, valid, executable test code only.

need a clean format like output must be clean {testCode: raw, valid, executable test code only, testData: data you enter/use in test should be in json, tests: the tests with name should be clean json format}

Here is page ${elements}

URL: ${url}

Story: ${story}`;

  return useGemini(prompt);
}

function extractTests(fileContent) {
  const regex = /test\s*\(\s*['"`](.*?)['"`]\s*,\s*async\s*\(\{.*?\}\)\s*=>\s*\{([\s\S]*?)\}\s*\)\s*;/g;
  let match;
  const tests = [];

  while ((match = regex.exec(fileContent)) !== null) {
    tests.push({
      name: match[1].trim(),
      code: match[2].trim()
    });
  }
  return tests;
}

export async function saveTestsFromFile(itemId, filePath) {
  const fileContent = fs.readFileSync(filePath, "utf-8");
  const tests = extractTests(fileContent);

  const docs = tests.map(t => ({ itemId, ...t }));
  await Tests.insertMany(docs);

  return docs;
}