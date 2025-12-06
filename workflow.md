# Complete Testing Workflow

## Overview

This framework enables testers to define browser automation tests in JSON and execute them using AI agents (GitHub Copilot) with real-time monitoring. No coding required for test creation.

**Three Key Files:**

1. `test-cases.json` - Define your tests (what to test)
2. `test-executor.js` - Agent executes tests (how to test)  
3. Dashboard - Monitor live results (see what's happening)

---

## Quick Start (5 Steps)

### 1️⃣ Add Your Test

Edit `public/test-cases.json`:

```json
{
  "id": "TC-006",
  "title": "Login Flow Test",
  "category": "Authentication",
  "priority": "High",
  "objective": "Verify user can log in successfully",
  "prerequisites": ["Fresh browser session"],
  "steps": [
    { "action": "Navigate", "detail": "Open login page" },
    { "action": "Enter Credentials", "detail": "Type username and password" },
    { "action": "Submit", "detail": "Click login button" },
    { "action": "Verify", "detail": "Confirm redirect to dashboard" }
  ],
  "prompts": [
    "Navigate to https://example.com/login",
    "Enter 'testuser' in username field and 'password123' in password field",
    "Click the login button",
    "Verify the page redirects to the dashboard and shows 'Welcome, testuser'"
  ],
  "passCriteria": [
    "Login succeeds without errors",
    "Redirects to dashboard",
    "Username is displayed"
  ],
  "notes": "Use test credentials from environment"
}
```

**Save the file** - no code changes needed anywhere else!

### 2️⃣ Start Dashboard

```bash
npm start
```

Open browser to `http://localhost:3000`

The dashboard automatically loads all tests from `test-cases.json` including your new TC-006.

### 3️⃣ Select Test & Copy Prompt

In the dashboard:

1. **Click on TC-006** (or press `6` if it's the 6th test)
2. View the test details, steps, and prompts
3. **Click "📋 Copy All Prompts for Agent Chat"**

This copies ready-to-execute code to your clipboard.

### 4️⃣ Execute with Copilot

1. Open **VS Code**
2. Open **GitHub Copilot Chat** (`Ctrl+Alt+I` or `Cmd+Alt+I`)
3. Enable **Agent Mode** (toggle in chat interface)
4. **Paste** the copied prompt
5. **Press Enter**

Copilot will:

- Load the test using `test-executor.js`
- Execute each step with Playwright MCP browser actions
- Update results after each step
- Mark test as passed/failed

### 5️⃣ Watch & Review

**While test runs:**

- Dashboard auto-refreshes every 2 seconds
- Shows current step (1/4, 2/4, 3/4, 4/4)
- Updates status (pending → running → passed/failed)
- Displays notes from each step

**After completion:**

- View pass/fail status
- Check execution metrics (timing, screenshots, etc.)
- Results saved to `public/test-results.json`
- Use "Reset All Tests" button to clear all results

---

## What the AI Agent Does

When you paste the prompt, Copilot generates and executes code like this:

```javascript
const { startTest } = require('./test-executor.js');
const test = startTest('TC-006');  // Auto-loads 4 steps from JSON

// Step 1
test.beginStep(1, 'Navigate');
// Copilot: browser_navigate to https://example.com/login
test.completeStep('Navigated to login page');

// Step 2
test.beginStep(2, 'Enter Credentials');
// Copilot: browser_type in username/password fields
test.completeStep('Credentials entered');

// Step 3
test.beginStep(3, 'Submit');
// Copilot: browser_click on login button
test.completeStep('Login button clicked');

// Step 4
test.beginStep(4, 'Verify');
// Copilot: browser_snapshot to verify dashboard
test.completeStep('Redirected to dashboard, username displayed');

// Final
test.pass('Login flow completed successfully', {
  loginTime: '1.2s',
  redirectUrl: '/dashboard'
});
```

**Key Points:**

- `test-executor.js` updates `test-results.json` automatically
- Dashboard polls the file and shows updates
- No manual JSON editing needed
- No approval prompts (imported once)

---

## System Architecture

```text
┌──────────────────────┐
│  test-cases.json     │  ← Tester adds test definitions
│  (Source of Truth)   │
└──────────┬───────────┘
           │
     ┌─────┴──────┐
     ↓            ↓
┌────────────┐ ┌─────────────────┐
│ Dashboard  │ │ test-executor.js│  ← Agent executes
│ (Monitor)  │ │ (Execute)       │
└─────┬──────┘ └────────┬────────┘
      │                 │
      └────────┬────────┘
               ↓
    ┌──────────────────┐
    │ test-results.json│  ← Results storage
    │ (Auto-updated)   │
    └──────────────────┘
```

**Data Flow:**

1. Tester defines tests in `test-cases.json`
2. Dashboard reads and displays tests
3. Agent executes using `test-executor.js`
4. Executor writes to `test-results.json`
5. Dashboard polls and displays updates

---

## File Responsibilities

| File                       | Purpose           | Modified By              | Format                     |
| -------------------------- | ----------------- | ------------------------ | -------------------------- |
| `public/test-cases.json`   | Test definitions  | **Tester (manual)**      | READ ONLY during execution |
| `test-executor.js`         | Execution wrapper | Agent reads, auto-loads  | Node.js module             |
| `public/test-results.json` | Results storage   | **test-executor (auto)** | Updated atomically         |
| `public/dashboard.html`    | Monitoring UI     | Browser displays         | HTML/JS                    |

**Important:** Never edit `test-results.json` manually - let `test-executor.js` handle it.

---

## Adding More Tests

Simply add another object to `test-cases.json`:

```json
{
  "testCases": [
    { "id": "TC-001", "title": "Existing test..." },
    { "id": "TC-002", "title": "Another test..." },
    {
      "id": "TC-NEW",
      "title": "Your New Test",
      "steps": [...],
      "prompts": [...]
    }
  ]
}
```

**That's it!** Refresh the dashboard and TC-NEW appears instantly.

---

## Viewing Test Details (Without Executing)

```bash
# View specific test
node test-runner.js TC-006

# List all tests
npm test
```

The `test-runner.js` script displays:

- Test objective and steps
- Agent prompts
- Pass criteria
- Code template for manual execution

---

## Dashboard Features

### Keyboard Shortcuts

| Key   | Action                |
| ----- | --------------------- |
| `1-5` | Select test by number |
| `↑/↓` | Navigate test steps   |
| `P`   | Mark as Passed        |
| `F`   | Mark as Failed        |
| `R`   | Reset test            |

### Real-time Updates

The dashboard polls `test-results.json` every 2 seconds and shows:

- **Test Status**: pending, running, passed, failed
- **Current Step**: Which step is executing (1/5, 2/5, etc.)
- **Notes**: What happened in each step
- **Execution Data**: Metrics like timing, counts, screenshots

### Activity Log

Live log of all actions:

- Test started
- Step N began
- Step N completed
- Test passed/failed

**Note:** Results are automatically persisted to `test-results.json`. Use the "Reset All Tests" button to clear all test results and start fresh.

---

## Example: Complete Test Execution

**Scenario:** Test the shopping cart on an e-commerce site

**1. Define test in test-cases.json:**

```json
{
  "id": "TC-CART",
  "title": "Shopping Cart Flow",
  "steps": [
    { "action": "Navigate", "detail": "Open product page" },
    { "action": "Add to Cart", "detail": "Click add button" },
    { "action": "View Cart", "detail": "Open cart page" },
    { "action": "Verify", "detail": "Check item appears" }
  ],
  "prompts": [
    "Navigate to https://shop.example.com/products/widget",
    "Click the 'Add to Cart' button",
    "Click the cart icon in navigation",
    "Verify 'Widget' appears in cart with price $29.99"
  ],
  "passCriteria": ["Item in cart", "Price correct", "Quantity is 1"]
}
```

**2. Start dashboard:**

```bash
npm start
```

**3. In dashboard:** Click TC-CART → Copy prompts

**4. In Copilot Chat:** Paste and execute

**5. Copilot does:**

- Navigates to product page
- Finds and clicks "Add to Cart" button
- Opens cart page
- Verifies widget is in cart
- Records result: PASSED with executionData

**6. Dashboard shows:**

- ✅ TC-CART: PASSED
- Steps: 4/4 complete
- Notes: "Widget successfully added, price verified: $29.99"
- Metrics: { itemName: "Widget", price: "$29.99", quantity: 1 }

---

## Troubleshooting

### Dashboard shows "Failed to Load Test Cases"

- **Cause:** Not running via web server
- **Fix:** Run `npm start` (don't just open HTML file directly)

### Test doesn't update in dashboard

- **Cause:** File polling stopped or browser cache
- **Fix:** Refresh browser (F5) or check browser console for errors

### Copilot can't find test-executor.js

- **Cause:** Running from wrong directory
- **Fix:** Make sure you're in project root (`playwright-mcp-testing/`)

### MCP server not responding

- **Cause:** Playwright MCP server not started
- **Fix:** In VS Code, press `Ctrl+Shift+P` → `MCP: List Servers` → Start `playwright` server

### Test results not saving

- **Cause:** File permissions or test-executor.js not loaded
- **Fix:** Check file permissions on `public/test-results.json`

---

## Advanced Usage

### Screenshots

All screenshots are automatically saved to `.playwright-mcp/` directory:

```javascript
test.beginStep(3, 'Verify homepage');
// Copilot: browser_take_screenshot saved to .playwright-mcp/tc-cart-step3.png
test.completeStep('Homepage screenshot captured');
```

Reference in execution data:

```javascript
test.pass('Test completed', {
  screenshots: ['.playwright-mcp/tc-cart-step3.png']
});
```

### Custom Metrics

Add test-specific metrics to execution data:

```javascript
test.pass('Performance test completed', {
  responseTime: '1.2s',
  pageLoadTime: '2.5s',
  resourceCount: 45,
  wcagCompliance: 'AAA'
});
```

These appear in the dashboard's execution data panel.

### Running Multiple Tests

Execute tests sequentially by pasting multiple prompts:

1. Copy TC-001 prompt → Paste in Copilot → Execute
2. Copy TC-002 prompt → Paste in Copilot → Execute
3. Copy TC-003 prompt → Paste in Copilot → Execute

Each test tracks independently in `test-results.json`.

---

## Best Practices

✅ **DO:**

- Add clear, descriptive test steps
- Include detailed prompts for the AI
- Specify exact pass criteria
- Use meaningful test IDs (TC-LOGIN, TC-CHECKOUT)
- Save dashboard results after important test runs

❌ **DON'T:**

- Modify `test-results.json` manually
- Edit `test-cases.json` while tests are running
- Run tests without starting MCP server
- Save screenshots outside `.playwright-mcp/` directory

---

## Summary

**Complete workflow in 5 steps:**

1. **Add test** to `test-cases.json`
2. **Start dashboard** (`npm start`)
3. **Copy prompts** from dashboard
4. **Paste in Copilot** (Agent Mode)
5. **Watch results** update live

**Key advantages:**

- ✅ No coding required for test creation
- ✅ AI executes browser automation
- ✅ Real-time monitoring
- ✅ Unlimited tests in JSON
- ✅ Automatic result tracking

**For detailed agent instructions, see:** `.github/copilot-instructions.md`
