# Test Execution Rules

## Using the Test Results Updater

**ALWAYS use the updater utility** to prevent JSON corruption:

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

## MANDATORY Protocol

**BEFORE starting test:**

1. Load the updater: `const updater = require('./public/js/test-results-updater.js');`
2. Count steps in public/test-cases.json
3. Start test: `updater.setTestRunning(testId, 0, 'Test starting');`

**FOR EACH step:**

1. **BEFORE** executing step N:
   ```javascript
   updater.setTestRunning(testId, N, `Starting Step ${N}: [description]`);
   ```
2. **EXECUTE** the step
3. **AFTER** step completes:
   ```javascript
   updater.updateTestResult(testId, {
     currentStep: N,
     notes: `Completed Step ${N}: [results]`,
   });
   ```
4. **VERIFY** - Check return value is `true`
5. Only then proceed to next step

**BEFORE marking passed/failed:**

- Use `updater.setTestPassed()` or `updater.setTestFailed()`
- Verify currentStep = total_steps
- Include all executionData metrics

## Screenshots

- **ALL** Playwright screenshots → `.playwright-mcp/` directory
- Use relative path: `.playwright-mcp/screenshot-name.png`
- Never save screenshots in root or other directories

## Forbidden

- ❌ Modify public/test-cases.json
- ❌ Edit public/test-results.json directly (use updater only)
- ❌ Execute step N+1 before updating step N
- ❌ Combine steps into one update
