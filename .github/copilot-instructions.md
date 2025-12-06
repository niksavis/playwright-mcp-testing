# Playwright MCP Test Execution Instructions

## Overview

This project uses Playwright MCP to execute manual test cases defined in `test-cases.json`. Test results are stored separately in `test-results.json` to maintain clean separation between test definitions and execution data.

## Critical Rules

### 1. NEVER Modify `test-cases.json`

- This file contains static test definitions
- It is the source of truth for test cases
- Only humans should edit this file to add/modify test cases
- During test execution, READ ONLY from this file

### 2. ALWAYS Update `test-results.json`

- This file stores all execution results
- Update it in real-time during test execution (every 2 seconds for step progress)
- Structure must follow the schema defined below

## File Locations

| File                | Purpose           | Access                                        |
| ------------------- | ----------------- | --------------------------------------------- |
| `test-cases.json`   | Test definitions  | READ ONLY                                     |
| `test-results.json` | Execution results | READ/WRITE                                    |
| `dashboard.html`    | Live dashboard    | Opens at http://localhost:3000/dashboard.html |

## MCP Configuration

Playwright MCP runs with these settings (configured in `.vscode/mcp.json`):

- **Browser**: Chrome
- **Viewport**: 1280x720
- **Init Script**: Focus highlight with action counter badge

## test-cases.json Structure (READ ONLY)

Each test case contains:

| Field           | Description                                    |
| --------------- | ---------------------------------------------- |
| `id`            | Unique identifier (e.g., "TC-001")             |
| `title`         | Human-readable test name                       |
| `objective`     | What the test validates                        |
| `prerequisites` | Required setup (e.g., "Fresh browser session") |
| `steps`         | Array of {action, detail} objects              |
| `prompts`       | Ready-to-use MCP prompts for each step         |
| `passCriteria`  | Conditions that must be met for PASS           |
| `notes`         | Additional context (may include translations)  |

**Always read the full test case** to understand prerequisites and notes before execution.

## test-results.json Schema

```json
{
  "lastUpdated": "ISO-8601 timestamp",
  "results": [
    {
      "testId": "TC-XXX",
      "status": "pending|running|passed|failed",
      "currentStep": 0,
      "notes": "Execution observations and findings",
      "executionData": {
        "executedAt": "ISO-8601 timestamp",
        "duration": 1234,
        "tabCount": 85,
        "tabDelayMs": 200,
        "responseTime": 500,
        "screenshots": ["path/to/screenshot.png"],
        "errors": ["error message if any"]
      }
    }
  ]
}
```

### Field Descriptions

| Field           | Type   | Description                                           |
| --------------- | ------ | ----------------------------------------------------- |
| `lastUpdated`   | string | ISO-8601 timestamp, update on EVERY change            |
| `testId`        | string | Must match `id` from test-cases.json (e.g., "TC-001") |
| `status`        | string | One of: `pending`, `running`, `passed`, `failed`      |
| `currentStep`   | number | Zero-based index of current step (0-3 for 4 steps)    |
| `notes`         | string | Human-readable execution notes and observations       |
| `executionData` | object | Test-specific metrics (varies by test type)           |

## Test Execution Workflow

### Before Starting a Test

1. Read the test case from `test-cases.json`
2. Read existing `test-results.json` to preserve other test results
3. Update or add the result for this test with status: `"running"`, currentStep: `0`
4. Set `lastUpdated` to current ISO timestamp
5. Write the complete results array back to `test-results.json`

### Re-running a Test

When re-running a test that already has results:

1. Read the existing `test-results.json`
2. Find the result with matching `testId`
3. **Replace** that result object with new execution data
4. Keep all other test results unchanged
5. Write the complete file back

```json
// If TC-001 exists, replace it. If not, add it.
{
  "lastUpdated": "2025-12-06T15:00:00.000Z",
  "results": [
    { "testId": "TC-001", ... },  // Updated
    { "testId": "TC-002", ... }   // Unchanged from previous runs
  ]
}
```

### During Test Execution

1. **Update currentStep** as you progress through steps (every 2 seconds max)
2. **Update lastUpdated** on every change
3. The dashboard polls `test-results.json` every 2 seconds for live updates

### After Test Completion

1. Set `status` to `"passed"` or `"failed"`
2. Set `currentStep` to the last step index
3. Add `notes` with observations
4. Populate `executionData` with relevant metrics
5. Update `lastUpdated`

## Example: Updating test-results.json

### Starting TC-001

```json
{
  "lastUpdated": "2025-12-06T14:30:00.000Z",
  "results": [
    {
      "testId": "TC-001",
      "status": "running",
      "currentStep": 0,
      "notes": "",
      "executionData": {
        "executedAt": "2025-12-06T14:30:00.000Z"
      }
    }
  ]
}
```

### Progressing to Step 2

```json
{
  "lastUpdated": "2025-12-06T14:30:15.000Z",
  "results": [
    {
      "testId": "TC-001",
      "status": "running",
      "currentStep": 1,
      "notes": "Navigation complete, starting tab count",
      "executionData": {
        "executedAt": "2025-12-06T14:30:00.000Z"
      }
    }
  ]
}
```

### Test Completed

```json
{
  "lastUpdated": "2025-12-06T14:32:00.000Z",
  "results": [
    {
      "testId": "TC-001",
      "status": "passed",
      "currentStep": 3,
      "notes": "Search box reached successfully. Focus indicator visible.",
      "executionData": {
        "executedAt": "2025-12-06T14:30:00.000Z",
        "duration": 120000,
        "tabCount": 85,
        "tabDelayMs": 200
      }
    }
  ]
}
```

## Test-Specific Execution Data

### TC-001: Keyboard Navigation

```json
"executionData": {
  "tabCount": 85,
  "tabDelayMs": 200,
  "focusVisible": true
}
```

### TC-002: Cookie Consent

```json
"executionData": {
  "bannerFound": true,
  "bannerText": "Accept cookies...",
  "dismissed": true
}
```

### TC-003: Search Performance

```json
"executionData": {
  "searchQuery": "tarife",
  "responseTime": 1500,
  "resultsCount": 10
}
```

### TC-004: Form Configuration

```json
"executionData": {
  "planSelected": "Unlimited",
  "optionsAvailable": ["data", "contract"],
  "validationWorking": true
}
```

### TC-005: Shopping Cart

```json
"executionData": {
  "productName": "iPhone 15",
  "productPrice": "€999",
  "addedToCart": true,
  "cartVerified": true
}
```

## Playwright MCP Commands Reference

### Navigation

```
Navigate to https://www.drei.at
```

### Keyboard

```
Press Tab key
Press Tab key 85 times with 200ms delay between each press
```

### Clicking

```
Click the "Accept" button
Click on the search icon
```

### Typing

```
Type "tarife" in the search field
```

### Verification

```
Verify the search box has focus
Check if the cookie banner is dismissed
```

## Dashboard Integration

The dashboard at `http://localhost:3000/dashboard.html`:

- Polls `test-results.json` every 2 seconds
- Shows real-time step progress
- Displays execution results after completion
- All test case info comes from `test-cases.json`
- All execution data comes from `test-results.json`

## Important Reminders

1. ✅ Update `test-results.json` frequently during execution
2. ✅ Always update `lastUpdated` timestamp
3. ✅ Use proper status values: pending, running, passed, failed
4. ✅ Include meaningful notes about observations
5. ❌ NEVER modify `test-cases.json`
6. ❌ Don't skip updating currentStep during multi-step tests
