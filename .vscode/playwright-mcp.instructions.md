---
description: Rules for Playwright MCP test execution
applyTo: "**"
---

# Playwright MCP Test Execution Rules

## Golden Rules

1. **NEVER modify `public/test-cases.json`** - Read only, contains test definitions
2. **ALWAYS use the updater** - `require('./public/js/test-results-updater.js')`
3. **Never edit JSON directly** - Use updater functions to prevent corruption
4. **Update every step** - Dashboard polls for real-time updates

## When Executing Tests

### Read Test Definition

```javascript
// From public/test-cases.json - DO NOT MODIFY
const testCase = testCases.find((tc) => tc.id === "TC-001");
// Use: testCase.steps, testCase.prompts, testCase.passCriteria
```

### Write Results to public/test-results.json

```json
{
  "lastUpdated": "2025-12-06T14:30:00.000Z",  // ALWAYS update this
  "results": [{
    "testId": "TC-001",
    "status": "running",        // pending|running|passed|failed
    "currentStep": 0,           // ONE-BASED: 0=not started, 1=step 1, etc.
    "notes": "Observation...",
    "executionData": { ... }    // Test-specific metrics
  }]
}
```

## Step-by-Step Execution

1. **Start**: Read existing results, set status="running", currentStep=0
2. **Before each step**: Set currentStep=N (1, 2, 3, etc.) before executing step N
3. **After each step**: Update notes with completion details, keep currentStep=N
4. **Complete**: Set status="passed"|"failed", verify currentStep equals total steps, add executionData

### Re-running Tests

When re-running a test, **preserve other test results**:

1. Read existing `public/test-results.json`
2. Find and replace the result with matching `testId`
3. Keep other results unchanged
4. Write complete file back

## Test-Specific Data

| Test   | Key Metrics                            |
| ------ | -------------------------------------- |
| TC-001 | tabCount, tabDelayMs, focusVisible     |
| TC-002 | bannerFound, dismissed                 |
| TC-003 | responseTime, resultsCount             |
| TC-004 | planSelected, validationWorking        |
| TC-005 | productName, addedToCart, cartVerified |

## Screenshots

- **ALL** Playwright screenshots → `.playwright-mcp/` directory
- Use relative path: `.playwright-mcp/screenshot-name.png`
- Never save screenshots in root or other directories

## Using the Updater

Load at start of test execution:

```javascript
const updater = require("./public/js/test-results-updater.js");
```

### Start Test

```javascript
updater.setTestRunning("TC-001", 0, "Test starting");
```

### Before Each Step

```javascript
updater.setTestRunning("TC-001", stepNumber, `Starting Step ${stepNumber}`);
```

### After Each Step

```javascript
updater.updateTestResult("TC-001", {
  currentStep: stepNumber,
  notes: `Completed Step ${stepNumber}: details`,
});
```

### Mark as Passed

```javascript
updater.setTestPassed("TC-001", totalSteps, "All criteria met", {
  metric1: value1,
  metric2: value2,
});
```

### Mark as Failed

```javascript
updater.setTestFailed("TC-001", currentStep, "Failure reason", {
  error: "details",
});
```

**All updater functions return boolean** (true=success, false=error). Updater uses atomic writes and validates all inputs before writing.
