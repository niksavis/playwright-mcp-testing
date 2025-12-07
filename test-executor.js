/**
 * Agent Test Executor - Simplified interface for AI agents
 * This wrapper eliminates the need for agents to construct complex updater calls
 * Dynamically loads test definitions from test-cases.json
 */

const fs = require("fs");
const path = require("path");
const updater = require("./public/js/test-results-updater.js");

/**
 * Load test case from JSON
 */
function loadTestCase(testId) {
  try {
    const testCasesPath = path.join(__dirname, "public", "test-cases.json");
    const content = fs.readFileSync(testCasesPath, "utf-8");
    const data = JSON.parse(content);
    return data.testCases.find((tc) => tc.id === testId);
  } catch (error) {
    console.error("❌ Error loading test case:", error.message);
    return null;
  }
}

class TestExecutor {
  constructor(testId, totalSteps) {
    this.testId = testId;
    this.totalSteps = totalSteps || 0;
    this.currentStep = 0;
    this.testCase = null;

    // Auto-load test case if not provided totalSteps
    if (!totalSteps) {
      this.testCase = loadTestCase(testId);
      if (this.testCase) {
        this.totalSteps = this.testCase.steps.length;
        console.log(
          `[${testId}] Auto-loaded from test-cases.json (${this.totalSteps} steps)`
        );
      }
    }
  }

  /**
   * Start the test
   */
  start() {
    updater.setTestRunning(this.testId, 0, "Test starting");
    console.log(`[${this.testId}] Started`);
    return this;
  }

  /**
   * Begin a step
   * @param {number} stepNum - Step number
   * @param {string} description - What the step does
   */
  beginStep(stepNum, description) {
    this.currentStep = stepNum;
    updater.setTestRunning(
      this.testId,
      stepNum,
      `Starting Step ${stepNum}: ${description}`
    );
    console.log(`[${this.testId}] → Step ${stepNum}: ${description}`);
    return this;
  }

  /**
   * Complete a step successfully
   * @param {string} notes - What happened
   */
  completeStep(notes) {
    updater.updateTestResult(this.testId, {
      currentStep: this.currentStep,
      notes: `Completed Step ${this.currentStep}: ${notes}`,
    });
    console.log(`[${this.testId}] ✓ Step ${this.currentStep}: ${notes}`);
    return this;
  }

  /**
   * Mark entire test as passed
   * @param {string} summary - Overall summary
   * @param {Object} data - Execution metrics (e.g., { tabCount: 85, screenshots: ['TC-002-Step-3-Focus.png'] })
   */
  pass(summary, data = {}) {
    updater.setTestPassed(this.testId, this.totalSteps, summary, data);
    console.log(`[${this.testId}] ✅ PASSED: ${summary}`);
    return this;
  }

  /**
   * Mark test as failed
   * @param {string} reason - Why it failed
   * @param {Object} data - Error data (e.g., { error: 'message', screenshots: ['TC-002-Step-2-Error.png'] })
   */
  fail(reason, data = {}) {
    updater.setTestFailed(this.testId, this.currentStep, reason, data);
    console.error(`[${this.testId}] ❌ FAILED: ${reason}`);
    return this;
  }

  /**
   * Get current test state
   */
  getState() {
    return updater.getTestResult(this.testId);
  }
}

/**
 * Quick-start function for agents
 * Usage: const test = startTest('TC-001', 4);
 * Or auto-load from JSON: const test = startTest('TC-001');
 */
function startTest(testId, totalSteps) {
  return new TestExecutor(testId, totalSteps).start();
}

/**
 * Get test case details from JSON
 */
function getTestCase(testId) {
  return loadTestCase(testId);
}

/**
 * One-liner for step execution
 * Usage: await executeStep('TC-001', 1, 'Navigate', async () => { ... })
 */
async function executeStep(testId, stepNum, description, executionFn) {
  const result = updater.getTestResult(testId) || {};

  updater.setTestRunning(
    testId,
    stepNum,
    `Starting Step ${stepNum}: ${description}`
  );
  console.log(`[${testId}] → Step ${stepNum}: ${description}`);

  try {
    const output = await executionFn();

    updater.updateTestResult(testId, {
      currentStep: stepNum,
      notes: `Completed Step ${stepNum}: ${description}${
        output ? ` - ${output}` : ""
      }`,
    });
    console.log(`[${testId}] ✓ Step ${stepNum} complete`);

    return output;
  } catch (error) {
    updater.setTestFailed(
      testId,
      stepNum,
      `Failed at Step ${stepNum}: ${error.message}`,
      { error: error.message }
    );
    console.error(`[${testId}] ❌ Step ${stepNum} failed:`, error.message);
    throw error;
  }
}

module.exports = {
  TestExecutor,
  startTest,
  getTestCase,
  executeStep,
  updater, // Re-export for direct access if needed
};
