# Agent Test Execution Guide

## CRITICAL RULES

1. **NEVER use `run_in_terminal` or `node -e` for ANYTHING** - No terminal commands allowed!
2. **Use `mcp_pw-mcp-testin_browser_run_code` for loops** (Tab presses, waits, etc.)
3. **Use MCP Playwright browser actions ONLY** (navigate, click, snapshot, run_code, etc.)
4. **Complete each step sequentially** (beginStep → MCP actions → completeStep)
5. **Save all screenshots to `.playwright-mcp/` directory only**

## Test Execution Pattern

**IMPORTANT:** You must execute test-executor calls via `mcp_pw-mcp-testin_browser_run_code` with the complete test flow:

```javascript
// Use MCP browser_run_code to execute the entire test:
const { startTest } = require("./test-executor.js");
const test = startTest("TC-001");

test.beginStep(1, "Navigate to website");
// Now use MCP navigate action
test.completeStep("Navigated successfully");

test.beginStep(2, "Press Tab multiple times");
// Use browser_run_code for loops:
// await page.keyboard.press('Tab'); in a loop
test.completeStep("Completed 85 Tab presses");

test.pass("Test completed", { tabCount: 85 });
```

## Test Executor API

- `startTest(testId)` - Initialize test, auto-loads steps from JSON
- `test.beginStep(N, "description")` - Mark step N as starting
- `test.completeStep("notes")` - Mark current step as complete
- `test.pass("summary", {data})` - Mark test passed (currentStep must equal total steps)
- `test.fail("reason", {data})` - Mark test failed

## Step Tracking

- Steps are **1-based**: Step 1 = 1, Step 2 = 2, etc.
- **currentStep=0** means test not started
- **currentStep=N** after N steps completed
- Test passes only when **currentStep equals total steps**

## File Access Rules

- `public/test-cases.json` → **READ ONLY** (never modify)
- `public/test-results.json` → **AUTO-UPDATED** (never edit directly)
- Screenshots → **`.playwright-mcp/filename.png`** (never save elsewhere)

## Handling Repetitive Actions (Loops)

For repetitive actions like pressing Tab 85 times:

```javascript
// ✅ CORRECT: Use browser_run_code with Playwright loop
(await mcp_pw) -
  mcp -
  testin_browser_run_code({
    code: `
    let count = 0;
    while (count < 85) {
      await page.keyboard.press('Tab');
      await page.waitForTimeout(200);
      count++;
      // Check if target element is focused
      const focused = await page.evaluate(() => 
        document.activeElement?.getAttribute('placeholder')
      );
      if (focused === 'Search...') break;
    }
    console.log(\`Total: \${count}\`);
  `,
  });
```

❌ **NEVER** press Tab 85 times individually
❌ **NEVER** use `run_in_terminal` with node commands

## What NOT to Do

❌ Run ANY terminal commands: `run_in_terminal` is FORBIDDEN  
❌ Individual actions in loops (use `browser_run_code` instead)  
❌ Edit JSON files directly  
❌ Skip steps or execute out of order  
❌ Save screenshots outside `.playwright-mcp/`

## What TO Do

✅ Use `browser_run_code` for Playwright loops and complex logic  
✅ Use MCP browser actions (navigate, click, snapshot, type, etc.)  
✅ Update test-executor via `browser_run_code` with require()  
✅ Complete steps sequentially  
✅ Let test-executor handle all JSON updates automatically
