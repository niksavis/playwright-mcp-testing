# Agent Test Execution Guide

## CRITICAL RULES

1. **NEVER use `run_in_terminal` or `node -e` for ANYTHING** - No terminal commands allowed!
2. **Use `page.request.post()` for test-executor API** (NOT browser fetch/TestExecutor - CORS issue!)
3. **Use `mcp_pw-mcp-testin_browser_run_code` for loops** (Tab presses, waits, etc.)
4. **Use MCP Playwright browser actions ONLY** (navigate, click, snapshot, run_code, etc.)
5. **Complete each step sequentially** (API beginStep → MCP actions → API completeStep)
6. **Save all screenshots to `.playwright-mcp/` directory only**

## Test Execution Pattern

**CRITICAL:** Browser-side fetch to localhost APIs fails due to CORS when testing external websites (e.g., https://example.com cannot fetch http://localhost:3000).

**SOLUTION:** Use Playwright's `page.request` API which bypasses CORS restrictions:

```javascript
// Step 1: Navigate first (page must be loaded before API calls)
(await mcp_pw) - mcp - testin_browser_navigate({ url: "https://example.com" });

// Step 2: Start test using Playwright's request API (NOT page.evaluate)
(await mcp_pw) -
  mcp -
  testin_browser_run_code({
    code: `
    // ✅ CORRECT: Use page.request.post (bypasses CORS)
    await page.request.post('http://localhost:3000/api/test-executor', {
      data: { action: 'start', testId: 'TC-001' }
    });
    
    await page.request.post('http://localhost:3000/api/test-executor', {
      data: { action: 'beginStep', testId: 'TC-001', stepNum: 1, description: 'Navigate' }
    });
  `,
  });

// Step 3: Complete step 1
(await mcp_pw) -
  mcp -
  testin_browser_run_code({
    code: `
    await page.request.post('http://localhost:3000/api/test-executor', {
      data: { action: 'completeStep', testId: 'TC-001', stepNum: 1, notes: 'Navigation completed' }
    });
    
    await page.request.post('http://localhost:3000/api/test-executor', {
      data: { action: 'beginStep', testId: 'TC-001', stepNum: 2, description: 'Press Tab' }
    });
  `,
  });

// Step 4: Execute Tab loop with Playwright
(await mcp_pw) -
  mcp -
  testin_browser_run_code({
    code: `
    let tabCount = 0;
    while (tabCount < 100) {
      await page.keyboard.press('Tab');
      await page.waitForTimeout(200);
      tabCount++;
      const focused = await page.evaluate(() => 
        document.activeElement?.placeholder
      );
      if (focused?.includes('Suche')) break;
    }
    console.log('Tab count:', tabCount);
  `,
  });

// Step 5: Complete step and mark test passed
(await mcp_pw) -
  mcp -
  testin_browser_run_code({
    code: `
    await page.request.post('http://localhost:3000/api/test-executor', {
      data: { action: 'completeStep', testId: 'TC-001', stepNum: 2, notes: 'Pressed Tab 85 times' }
    });
    
    // Continue for remaining steps...
    
    await page.request.post('http://localhost:3000/api/test-executor', {
      data: { 
        action: 'pass', 
        testId: 'TC-001', 
        stepNum: 4, 
        summary: 'Test completed', 
        data: { tabCount: 85 } 
      }
    });
  `,
  });
```

## Test Executor API

**IMPORTANT:** Due to CORS restrictions when testing external websites, the browser-based `TestExecutor` helper cannot be used directly. Instead, use Playwright's `page.request` API.

### API Endpoint: `http://localhost:3000/api/test-executor`

**Method:** POST with JSON body containing `{ action, ...params }`

### Available Actions:

```javascript
// Start test (loads steps from test-cases.json)
await page.request.post("http://localhost:3000/api/test-executor", {
  data: { action: "start", testId: "TC-001" },
});

// Begin step
await page.request.post("http://localhost:3000/api/test-executor", {
  data: {
    action: "beginStep",
    testId: "TC-001",
    stepNum: 1,
    description: "Navigate",
  },
});

// Complete step
await page.request.post("http://localhost:3000/api/test-executor", {
  data: {
    action: "completeStep",
    testId: "TC-001",
    stepNum: 1,
    notes: "Success",
  },
});

// Mark test passed
await page.request.post("http://localhost:3000/api/test-executor", {
  data: {
    action: "pass",
    testId: "TC-001",
    stepNum: 4,
    summary: "Test completed",
    data: {},
  },
});

// Mark test failed
await page.request.post("http://localhost:3000/api/test-executor", {
  data: {
    action: "fail",
    testId: "TC-001",
    stepNum: 2,
    summary: "Failed",
    data: {},
  },
});
```

### Why Use page.request Instead of Browser Fetch?

❌ **DOES NOT WORK** (CORS error when page is on external domain):

```javascript
await page.evaluate(async () => {
  // Browser context cannot fetch localhost from external sites
  await fetch("http://localhost:3000/api/test-executor", {
    method: "POST",
    body: JSON.stringify({ action: "start", testId: "TC-001" }),
  }); // ❌ Fails with CORS error
});
```

✅ **WORKS** (Playwright request bypasses CORS):

```javascript
await page.request.post("http://localhost:3000/api/test-executor", {
  data: { action: "start", testId: "TC-001" },
});
```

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
    while (count < 100) {
      await page.keyboard.press('Tab');
      await page.waitForTimeout(200);
      count++;
      const focused = await page.evaluate(() => 
        document.activeElement?.getAttribute('placeholder')
      );
      if (focused?.includes('Search')) break;
    }
    console.log('Total tabs:', count);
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
❌ Use browser `fetch()` or `page.evaluate()` to call localhost API - causes CORS errors

## What TO Do

✅ Use `page.request.post()` for all API calls (bypasses CORS)  
✅ Use `browser_run_code` for Playwright loops and complex logic  
✅ Use MCP browser actions (navigate, click, snapshot, type, etc.)  
✅ Navigate to the test URL BEFORE making API calls  
✅ Complete steps sequentially (beginStep → MCP actions → completeStep)  
✅ Let test-executor handle all JSON updates automatically  
✅ Use `page.evaluate()` only for inspecting page elements, not API calls
