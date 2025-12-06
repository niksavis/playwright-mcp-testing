# Test Execution Architecture

## Overview

This project demonstrates Playwright MCP-based test execution with a dashboard for tracking test results.

## File Usage

### ✅ Server-Side Components (Node.js)

#### `test-executor.js`

- **Purpose:** Server-side test execution wrapper
- **Usage:** Provides `TestExecutor` class for Node.js scripts
- **Status:** ✅ Fully functional
- **Example:**

  ```javascript
  const { startTest } = require('./test-executor.js');
  const test = startTest('TC-001');
  test.beginStep(1, 'Navigate');
  test.completeStep('Done');
  ```

#### `test-runner.js`

- **Purpose:** CLI tool to display test case details
- **Usage:** `node test-runner.js TC-001`
- **Status:** ✅ Fully functional
- **Use Case:** View test details before execution

#### `server.js`

- **Purpose:** Express server with test-executor API endpoint
- **API Endpoint:** `POST /api/test-executor`
- **Status:** ✅ Fully functional
- **Handles:** All test state updates via JSON requests

---

### ✅ CORRECT APPROACH - Playwright Request API

When testing external websites, use Playwright's `page.request` API which **bypasses CORS**:

```javascript
// ✅ WORKS - Bypasses CORS
await mcp_pw-mcp-testin_browser_run_code({
  code: `
    await page.request.post('http://localhost:3000/api/test-executor', {
      data: { action: 'start', testId: 'TC-001' }
    });
  `
});
```

```javascript
// ❌ FAILS - CORS error on external sites
await page.evaluate(async () => {
  await TestExecutor.start('TC-001'); // TypeError: Failed to fetch
});
```

---

## Dashboard & Prompt Generation

### `dashboard.js`

- **Purpose:** Web UI for test management
- **Prompt Generation:** ✅ Updated to use `page.request.post()`
- **Function:** `copyAllPrompts()` generates correct executable prompts
- **Status:** ✅ Generates CORS-safe prompts

### `dashboard.html`

- **Purpose:** Dashboard UI
- **Status:** ✅ Fully functional
- **Features:** Auto-polls `test-results.json`, displays test status

---

## Why CORS is an Issue

### The Problem

When testing external websites (e.g., <https://example.com>):

1. Browser page is on `https://example.com`
2. Test executor API is on `http://localhost:3000`
3. Browser's same-origin policy blocks fetch from HTTPS → HTTP
4. `TestExecutor` helper fails with "Failed to fetch"

### The Solution

Playwright's `page.request` API:

- Runs in Node.js context (not browser)
- Bypasses CORS restrictions
- Can call localhost APIs regardless of page origin

---

## Recommended Usage

### For External Sites (Production Use)

```javascript
// Use page.request.post() in browser_run_code
await page.request.post('http://localhost:3000/api/test-executor', {
  data: { action: 'start', testId: 'TC-001' }
});
```

### For Node.js Scripts

```javascript
// Use test-executor.js directly
const test = startTest('TC-001');
```

---

## File Summary

| File                 | Used? | Notes                                     |
| -------------------- | ----- | ----------------------------------------- |
| `test-executor.js`   | ✅ Yes | Server-side only                          |
| `test-runner.js`     | ✅ Yes | CLI tool                                  |
| `server.js`          | ✅ Yes | API server                                |
| `dashboard.js`       | ✅ Yes | Generates correct prompts                 |
| `focus-highlight.js` | ✅ Yes | MCP init script for visual focus tracking |

---

## Best Practices

1. **Always use `page.request.post()`** for test-executor API calls
2. **Use MCP browser actions** for page interactions (navigate, click, type, etc.)
3. **Use `page.evaluate()`** only for DOM inspection, not API calls
4. **Let dashboard generate prompts** - it uses the correct CORS-safe approach
5. **Sequential execution** - Complete each step before moving to the next
