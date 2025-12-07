# Agent Test Execution Guide

## CRITICAL RULES

1. **NEVER use `run_in_terminal` or `node -e` for ANYTHING** - No terminal commands allowed!
2. **Use `page.request.post()` for test-executor API** (NOT browser fetch/TestExecutor - CORS issue!)
3. **Use `mcp_pw-mcp-testin_browser_run_code` for loops** (Tab presses, waits, etc.)
4. **Use MCP Playwright browser actions ONLY** (navigate, click, snapshot, run_code, etc.)
5. **Complete each step sequentially** (API beginStep → MCP actions → API completeStep)

## Screenshot Naming Convention

**CRITICAL:** When taking screenshots, use ONLY the filename (no path prefix). The `--output-dir=.playwright-mcp` setting handles the directory.

### Format: `TC-{TestID}-Step-{StepNum}-{Description}.png`

**Examples:**

- `TC-001-Step-2-Search-Results.png`
- `TC-002-Step-3-Verify-Focus-Indicator.png`
- `TC-003-Step-1-Homepage-Loaded.png`

**Rules:**

- Use hyphens to separate words in description
- Keep description concise (2-4 words)
- Use PascalCase or kebab-case for description
- NO path prefix (not `.playwright-mcp/filename.png`, just `filename.png`)

```javascript
// ✅ CORRECT - filename only
(await mcp_pw) -
  mcp -
  testin_browser_take_screenshot({
    filename: "TC-002-Step-3-Verify-Focus-Indicator.png",
  });

// ❌ WRONG - includes path (creates nested folders)
(await mcp_pw) -
  mcp -
  testin_browser_take_screenshot({
    filename: ".playwright-mcp/TC-002-Step-3-Verify-Focus-Indicator.png",
  });
```

### Recording Screenshots in Test Results

Include screenshot paths in the `data` object when completing steps or marking tests passed:

```javascript
await page.request.post("http://localhost:3000/api/test-executor", {
  data: {
    action: "pass",
    testId: "TC-002",
    stepNum: 4,
    summary: "Test completed successfully",
    data: {
      tabCount: 85,
      screenshots: ["TC-002-Step-3-Verify-Focus-Indicator.png"],
    },
  },
});
```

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

## Step Tracking

- Steps are **1-based**: Step 1 = 1, Step 2 = 2, etc.
- **currentStep=0** means test not started
- **currentStep=N** after N steps completed
- Test passes only when **currentStep equals total steps**

## File Access Rules

- `public/test-cases.json` → **READ ONLY** (never modify)
- `public/test-results.json` → **AUTO-UPDATED** (never edit directly)

## Example: Repetitive Tab Key Presses

```javascript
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
        document.activeElement?.placeholder || document.activeElement?.tagName
      );
      if (focused?.toLowerCase().includes('search') || focused?.toLowerCase().includes('such')) break;
    }
    console.log('Tab presses to reach target:', tabCount);
  `,
  });
```

## Critical Rules

1. **NEVER use run_in_terminal** - No terminal commands!
2. **Use page.request.post()** for API calls (NOT browser fetch - CORS!)
3. **For loops/repetitive actions:** Use `mcp_pw-mcp-testin_browser_run_code`
4. **Pattern:** beginStep → MCP actions → completeStep (sequential)
5. **Screenshots:** Save to `.playwright-mcp/` directory only
6. **Use MCP actions:** navigate, click, snapshot, type, hover, run_code, etc.
