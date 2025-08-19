import express from 'express';
import bodyParser from 'body-parser';
import cors from 'cors';
import { generateTest, extractTests, saveTestsFromFile } from './lib/testGenerator.js';
import { runTest } from './lib/testRunner.js';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import { scanPage } from './lib/scanner.js';

import { connectMongoDb } from './config/db.js'

import projectRoutes from './routes/projectRoutes.js';
import itemRoutes from './routes/itemRoutes.js';
import testsRoutes from './routes/testsRoutes.js';
import testRunRoutes from './routes/testRunRoutes.js';
import Items from './dbschemas/Items.js';
import { saveItemScanData } from './service/itemService.js';
import { saveGeneratedTestData } from './service/testService.js';

dotenv.config();

const app = express();
const PORT = 4000;

app.use(cors());
app.use(bodyParser.json());
await connectMongoDb();

app.post('/api/generate-test', async (req, res) => {
  const testPath = path.join('tests', 'generated.spec.ts');
  const elementPath = path.join('data', 'page-elements.html');
  const { url, story, itemId } = req.body;
  try {
    let {html, element, hash, scannedAt} = await scanPage(url);
    
    // fs.writeFileSync(elementPath, html);

    let skipGenerating = saveItemScanData({itemId, element, hash, scannedAt});
    if(skipGenerating === false) {
      let data = await generateTest(url, story, html);
      data = data.replaceAll('```', '');
      data = data.replaceAll('json', '');
      data = JSON.parse(data);
    
    let testCode = data.testCode;

    testCode = testCode.replace("@playwright/test", "../config/setup.js");

    fs.writeFileSync(testPath, testCode);

    saveTestsFromFile(itemId, testPath);
    
    saveGeneratedTestData({testCode, testData: data.testData, tests: data.tests});
    
    // const output = await runTest({headless: false, testFilePath: 'tests/generated.spec.ts'});
    res.json({ testData: data.testData, tests: data.tests});
    } else {
      res.json({message: "there are no change found on page, does not required to test page again."})
    }
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get("/api/run-tests", async (req, res) => {
  const {mode, browser} = req.body; 
  const output = await runTest({mode, testFilePath: 'tests/generated.spec.ts', browser});
  res.json({result: output});
});

app.use('/test-report', express.static('test-results/test-report.json'));

app.use("/projects", projectRoutes);
app.use("/items", itemRoutes);
app.use("/tests", testsRoutes);
app.use("/test-run", testRunRoutes);

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});