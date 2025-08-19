import fs from "fs";
import path from "path";

function debugLog(message, data = null) {
  const logDir = path.join(process.cwd(), "data");
  if (!fs.existsSync(logDir)) fs.mkdirSync(logDir, { recursive: true });
  const logPath = path.join(logDir, "debug-reporter.log");

  let output = `[${new Date().toISOString()}] ${message}`;
  if (data) {
    try {
      output += " " + JSON.stringify(data, null, 2);
    } catch {
      output += " " + String(data);
    }
  }
  fs.appendFileSync(logPath, output + "\n");
}

class CustomReporter {
  onBegin(config, suite) {
    debugLog("onBegin", { totalTests: suite.allTests().length });
    this.results = [];
    this.outputDir = path.join(process.cwd(), "data", "results");
    if (!fs.existsSync(this.outputDir)) {
      fs.mkdirSync(this.outputDir, { recursive: true });
    }
  }

  onTestBegin(test) {
    debugLog("onTestBegin", { test: test.title });
    this.currentTest = {
      id: test.id,
      name: test.title,
      status: "running",
      steps: []
    };
  }

  async onStepEnd(test, result, step) {
    debugLog("onStepEnd", { step: step.title });

    if(step.category !== 'hook' && 
        step.category !== 'fixture' && step.title !== 'Launch browser' && 
        step.title !== 'Create context' && step.title !== 'Create page' && 
        step.title !== 'Screenshot') {
        const screenshotName = `${Date.now()}-${step.title.replace(/[^a-z0-9]/gi, "_")}.png`;
    const screenshotPath = path.join(this.outputDir, screenshotName);

    try {
      const page = global.__PW_PAGES__?.[result.workerIndex];
      if (page) {
        await page.screenshot({ path: screenshotPath, fullPage: true });
      }
    } catch (err) {
      debugLog("Screenshot error", err.message);
    }

    this.currentTest.steps.push({
      name: step.title,
      category: step.category,
      status: step.error ? "failed" : "passed",
      screenshot: screenshotPath
    });
    }
  }

  onTestEnd(test, result) {
    debugLog("onTestEnd", { test: test.title, status: result.status });
    this.currentTest.status = result.status;
    this.results.push(this.currentTest);
  }

  onEnd() {
    debugLog("onEnd - saving results");
    const outputPath = path.join(this.outputDir, "last-run.json");
    fs.writeFileSync(outputPath, JSON.stringify(this.results, null, 2));
  }
}

export default CustomReporter;
