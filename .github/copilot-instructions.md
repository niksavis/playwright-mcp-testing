# Agent Test Execution Guide

## ALWAYS Use test-executor.js

**Required pattern for all test executions:**

```javascript
const { startTest } = require("./test-executor.js");
const test = startTest("TC-001"); // Auto-loads steps from test-cases.json

test.beginStep(1, "Navigate to site");
// ... Playwright MCP browser actions ...
test.completeStep("Successfully navigated");

test.beginStep(2, "Press Tab keys");
// ... MCP actions ...
const tabCount = 85;
test.completeStep(`${tabCount} Tab presses required`);

test.pass("Test completed successfully", { tabCount, wcagCompliance: "PASS" });
```

**Why test-executor.js:**

- ✅ Auto-loads step count from JSON (no manual counting)
- ✅ No approval prompts (import once, use many times)
- ✅ Chain-style API (readable, maintainable)
- ✅ Automatic result validation and atomic writes

## Alternative: Direct Updater Usage

If you need fine-grained control, use the updater directly:

```javascript
const updater = require("./public/js/test-results-updater.js");

// Start test
updater.setTestRunning("TC-001", 0, "Test starting");

// Before each step N
updater.setTestRunning("TC-001", N, `Starting Step ${N}`);

// After each step completes
updater.updateTestResult("TC-001", {
  currentStep: N,
  notes: `Completed Step ${N}: details`,
});

// Mark as passed
updater.setTestPassed("TC-001", totalSteps, "Summary", { metrics });

// Mark as failed
updater.setTestFailed("TC-001", stepNumber, "Reason", { error });
```

**Updater Functions:**

- `updateTestResult(testId, update)` - Update any fields (status, currentStep, notes, executionData)
- `setTestRunning(testId, currentStep, notes)` - Mark as running
- `setTestPassed(testId, totalSteps, notes, executionData)` - Mark as passed
- `setTestFailed(testId, currentStep, notes, executionData)` - Mark as failed
- `resetTest(testId)` - Reset to pending
- `getTestResult(testId)` - Get current result
- `getAllResults()` - Get all results

**Validation:** Updater automatically validates JSON syntax, status values (pending/running/passed/failed), step numbers, and uses atomic writes (temp file + rename) to prevent corruption.

## Files

- `public/test-cases.json` → **READ ONLY**
- `public/test-results.json` → **WRITE via updater only** (automatic validation)

## Step Tracking

- **One-based**: Step 1 = 1, Step 2 = 2, Step N = N
- **N steps** → final currentStep = **N**
- **currentStep=0** means "not started yet"

## Execution Protocol

**BEFORE starting test:**

1. `const test = startTest('TC-001');` - Auto-loads from JSON
2. Test begins at currentStep = 0

**FOR EACH step:**

1. `test.beginStep(N, 'description')` - Marks step N as starting
2. **EXECUTE** the Playwright MCP browser actions
3. `test.completeStep('results')` - Records completion
4. Only then proceed to next step

**AFTER all steps:**

- `test.pass('summary', { metrics })` - Mark as passed
- OR `test.fail('reason', { error })` - Mark as failed
- Verify currentStep = total_steps before marking passed

## Screenshots

- **ALL** Playwright screenshots → `.playwright-mcp/` directory
- Use relative path: `.playwright-mcp/screenshot-name.png`
- Never save screenshots in root or other directories

## Rules

- ❌ Never modify `public/test-cases.json` during execution
- ❌ Never edit `public/test-results.json` directly (use test-executor.js)
- ❌ Never execute step N+1 before completing step N
- ✅ Always use test-executor.js for test execution
- ✅ Always save screenshots to `.playwright-mcp/`
