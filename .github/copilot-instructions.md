# Playwright MCP Test Execution Instructions

## Critical Rules

### 1. NEVER Modify `test-cases.json`

- READ ONLY - contains static test definitions

### 2. ALWAYS Update `test-results.json`

- Update in real-time during test execution
- Update `currentStep` AFTER completing EACH step
- Update `lastUpdated` timestamp on EVERY change

## File Locations

| File                | Purpose           | Access     |
| ------------------- | ----------------- | ---------- |
| `test-cases.json`   | Test definitions  | READ ONLY  |
| `test-results.json` | Execution results | READ/WRITE |

## test-results.json Schema

```json
{
  "lastUpdated": "ISO-8601 timestamp",
  "results": [
    {
      "testId": "TC-XXX",
      "status": "pending|running|passed|failed",
      "currentStep": 0,
      "notes": "Execution observations",
      "executionData": {}
    }
  ]
}
```

## Step Tracking (CRITICAL)

- `currentStep` is **zero-based**: Step 1 = 0, Step 2 = 1, Step 3 = 2, Step 4 = 3
- For **N steps**, final `currentStep` must equal **N-1**
- Update `currentStep` **IMMEDIATELY after completing each step**

### For Each Step:

1. Execute the step action
2. Verify it completed successfully
3. Update `test-results.json`: increment `currentStep`, update `notes`, update `lastUpdated`

### Before Marking Passed/Failed:

- Verify `currentStep` equals (total steps - 1)
- Ensure ALL steps are documented in `notes`

## Test Execution Workflow

### Starting a Test

1. Read `test-results.json` to preserve other results
2. Set status: `"running"`, currentStep: `0`
3. Write back to `test-results.json`

### During Execution

- Execute steps sequentially
- Update `test-results.json` after EACH step completes
- Do NOT skip step updates

### After Completion

1. Set `status` to `"passed"` or `"failed"`
2. Verify `currentStep` = total steps - 1
3. Add final `notes` and `executionData`

## Example: 4-Step Test Progression

| After Step | currentStep | status  |
| ---------- | ----------- | ------- |
| Step 1     | 0           | running |
| Step 2     | 1           | running |
| Step 3     | 2           | running |
| Step 4     | 3           | passed  |

## Reminders

✅ Update `test-results.json` after EVERY step  
✅ Always update `lastUpdated` timestamp  
✅ Document observations in `notes`  
❌ NEVER modify `test-cases.json`  
❌ NEVER skip step updates
