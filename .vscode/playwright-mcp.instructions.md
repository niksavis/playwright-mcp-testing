---
description: Rules for Playwright MCP test execution
applyTo: "**"
---

# Playwright MCP Test Execution Rules

## Golden Rules

1. **NEVER modify `public/test-cases.json`** - Read only, contains test definitions
2. **ALWAYS update `public/test-results.json`** - Write execution results here
3. **Update every 2 seconds** - Dashboard polls for real-time updates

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

## File Writing

To update public/test-results.json during execution:

```javascript
// 1. Read existing results
const existing = JSON.parse(readFile("public/test-results.json"));

// 2. Find or create result for this test
const index = existing.results.findIndex((r) => r.testId === testId);
const newResult = { testId, status, currentStep, notes, executionData };

if (index >= 0) {
  existing.results[index] = newResult; // Update existing
} else {
  existing.results.push(newResult); // Add new
}

// 3. Write complete file
existing.lastUpdated = new Date().toISOString();
writeFile("public/test-results.json", JSON.stringify(existing, null, 2));
```
