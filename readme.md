# Playwright MCP Testing Dashboard

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Node](https://img.shields.io/badge/node-%3E%3D18.0.0-brightgreen.svg)

AI-powered browser automation testing with real-time monitoring. Define tests in JSON, execute with GitHub Copilot, watch results live.

## What is This?

A testing framework that combines:

- **Playwright MCP** - Browser automation via Model Context Protocol
- **GitHub Copilot Agent Mode** - AI executes tests from natural language prompts
- **Real-time Dashboard** - Live monitoring of test execution and results

Write test cases in JSON, let AI agents handle the browser automation, watch results update in real-time. No traditional test code required.

## Quick Start

```bash
npm start  # Opens dashboard at http://localhost:3000
```

**5-Step Workflow:**

1. Add test to `public/test-cases.json`
2. Click test in dashboard
3. Copy prompts
4. Paste in GitHub Copilot (Agent Mode)
5. Watch live results

**📘 Complete Guide:** [workflow.md](./workflow.md)

## Dashboard Features

- Real-time status updates (2-second polling)
- Keyboard shortcuts (1-5 for tests, P/F/R for actions)
- Copy all prompts for agent execution
- Save/Load results to localStorage
- Live activity log

## Example Test

```json
{
  "id": "TC-001",
  "title": "Keyboard Navigation Test",
  "steps": [
    { "action": "Navigate", "detail": "Open website" },
    { "action": "Test Tab Keys", "detail": "Press Tab repeatedly" },
    { "action": "Verify", "detail": "Check focus indicators" }
  ],
  "prompts": [
    "Navigate to https://example.com",
    "Press Tab key and count until focus returns to start",
    "Verify focus indicators are visible per WCAG AAA"
  ]
}
```

Add this to `test-cases.json`, refresh dashboard, and execute via Copilot.

## For AI Agents

**Agent instructions:** See [.github/copilot-instructions.md](.github/copilot-instructions.md)

**Execution pattern:**

```javascript
const { startTest } = require('./test-executor.js');
const test = startTest('TC-001');

test.beginStep(1, 'Navigate');
// ... MCP browser actions ...
test.completeStep('Navigation completed');

test.pass('Test completed', { metrics: 'data' });
```
