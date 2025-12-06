# Playwright MCP Testing Framework

A professional testing framework for AI-driven browser automation using Playwright MCP (Model Context Protocol) with GitHub Copilot.

## Overview

This project provides:

- **Interactive Dashboard** — Real-time test execution tracking with live updates
- **Presentation Slides** — MCP architecture and Playwright integration
- **Extensible Test Cases** — Ready for your own testing scenarios
- **Agent Instructions** — Pre-configured rules for Copilot to execute tests

The included test cases use [drei.at](https://www.drei.at) as an example website. Replace the URL with any site you want to test.

## Quick Start

### 1. Open in VS Code

Open this folder in VS Code.

### 2. Start the Dashboard

```bash
npm start
```

Opens at [http://localhost:3000](http://localhost:3000) (dashboard is the default page).

> **Note**: No `npm install` needed — the server uses only Node.js built-in modules.

### 3. Configure MCP in VS Code

1. Press `Ctrl+Shift+P` → `MCP: List Servers`
2. Start the `playwright` server (click ▶️)
3. Trust the server when prompted

### 4. Enable Agent Mode

Open Copilot Chat (`Ctrl+Alt+I`) and enable **Agent Mode**.

Now you can control the browser with natural language!

## Project Structure

```text
playwright-testing/
├── public/                     # Public web assets
│   ├── css/                    # Stylesheets
│   │   ├── dashboard.css       # Dashboard styles
│   │   └── presentation.css    # Presentation styles
│   ├── js/                     # JavaScript files
│   │   ├── dashboard.js        # Dashboard functionality
│   │   ├── presentation.js     # Presentation navigation
│   │   └── test-results-updater.js  # Safe JSON update utility
│   ├── dashboard.html          # Main testing interface
│   ├── presentation.html       # MCP introduction slides
│   ├── test-cases.json         # Test definitions (READ ONLY during tests)
│   ├── test-results.json       # Execution results (updated during tests)
│   └── favicon.svg             # Site favicon
├── server.js                   # Static file server (serves from public/)
├── package.json                # Project configuration
├── readme.md                   # This file
├── license                     # MIT License
├── .github/
│   └── copilot-instructions.md # Agent execution rules
└── .vscode/
    ├── mcp.json                # MCP server configuration
    ├── focus-highlight.js      # Visual focus indicator script
    └── playwright-mcp.instructions.md  # Quick reference for agents
```

## File Separation

| File                       | Purpose                                          | Access         |
| -------------------------- | ------------------------------------------------ | -------------- |
| `public/test-cases.json`   | Test definitions (steps, prompts, pass criteria) | **READ ONLY**  |
| `public/test-results.json` | Execution results (status, notes, metrics)       | **READ/WRITE** |

**Important**: Agents should NEVER modify `test-cases.json`. All execution data goes to `test-results.json`.

## Test Results Updater

The `public/js/test-results-updater.js` utility prevents JSON corruption when updating test results:

```javascript
const updater = require('./public/js/test-results-updater.js');

// Start test
updater.setTestRunning('TC-001', 0, 'Test starting');

// Update progress
updater.setTestRunning('TC-001', 1, 'Starting Step 1');
updater.updateTestResult('TC-001', {
  currentStep: 1,
  notes: 'Completed Step 1'
});

// Complete test
updater.setTestPassed('TC-001', 5, 'All criteria met', {
  metric1: value1
});
```

**Features:**

- Atomic writes (temp file + rename) prevent corruption
- Validates JSON syntax and status values before writing
- Returns boolean for error handling
- Simplifies agent workflow

See `.github/copilot-instructions.md` for complete usage.

## Dashboard Features

- **Test Selection** — Click or keyboard (1-5) to select tests
- **Step Tracking** — Navigate through test steps with real-time updates
- **Status Management** — Pass, Fail, or Reset tests
- **Activity Log** — Real-time action logging
- **Persistence** — Save/Load results to localStorage
- **File Polling** — Auto-updates from `public/test-results.json` every 2 seconds
- **Execution Results** — Shows metrics from test runs (tab count, response time, etc.)

### Keyboard Shortcuts

| Key   | Action             |
| ----- | ------------------ |
| `1-5` | Select test        |
| `P`   | Pass current test  |
| `F`   | Fail current test  |
| `R`   | Reset current test |
| `S`   | Save results       |
| `↑/↓` | Navigate steps     |

## Included Test Cases

| ID     | Test                              | Category        |
| ------ | --------------------------------- | --------------- |
| TC-001 | Keyboard Navigation Accessibility | Accessibility   |
| TC-002 | Cookie Consent Banner             | UI Interaction  |
| TC-003 | Search Performance                | Performance     |
| TC-004 | Mobile Plan Form                  | Form Validation |
| TC-005 | Shopping Cart Flow                | E2E Workflow    |

## Adding New Test Cases

Test cases are stored in `public/test-cases.json`. The dashboard loads this file automatically.

**To add a new test case:**

1. Open `public/test-cases.json`
2. Add a new object to the `testCases` array:

```json
{
  "id": "TC-006",
  "title": "Your Test Title",
  "category": "Category",
  "priority": "High",
  "objective": "What this test validates.",
  "prerequisites": ["Prerequisite 1", "Prerequisite 2"],
  "steps": [
    { "action": "Step 1", "detail": "Step details" },
    { "action": "Step 2", "detail": "Step details" }
  ],
  "prompts": [
    "Prompt for Copilot to execute",
    "Another prompt"
  ],
  "passCriteria": ["Criterion 1", "Criterion 2"]
}
```

1. Refresh the dashboard — new tests appear automatically

## MCP Configuration

The `.vscode/mcp.json` configures the Playwright MCP server:

```json
{
  "servers": {
    "playwright": {
      "command": "npx",
      "args": ["-y", "@playwright/mcp@latest", "--browser", "chrome"]
    }
  }
}
```

### Focus Highlight Script

The `focus-highlight.js` script adds visual indicators:

- Red border on focused elements
- Numbered action badges
- CSP-compliant inline styles

## Dashboard API

The dashboard exposes `window.demoAPI` for programmatic control:

```javascript
// Basic controls
demoAPI.selectTest(0)           // Select test by index
demoAPI.passTest()              // Mark current test passed
demoAPI.failTest()              // Mark current test failed
demoAPI.resetTest()             // Reset current test
demoAPI.addLog('message')       // Add log entry

// Persistence
demoAPI.saveResults()           // Save to localStorage
demoAPI.loadResults()           // Load from localStorage

// Remote/External updates
demoAPI.updateTestById('TC-001', 'passed')  // Update by test ID
demoAPI.updateTestStatus(0, 'failed')       // Update by index
demoAPI.broadcast('log', { message: 'Hi' }) // Send to other tabs
```

### Real-time Sync

The dashboard supports real-time updates via:

- **BroadcastChannel** — Syncs across browser tabs/windows
- **localStorage events** — Syncs when another tab saves results

### Copy All Prompts

Click **"📋 Copy All Prompts for Agent Chat"** to copy a complete test script formatted for GitHub Copilot Agent mode. The generated prompt includes:

- Test objective and steps
- Instructions to update `public/test-results.json`
- JSON template for result updates
- Pass/fail criteria

Paste directly into Copilot Chat to execute the test.

## Agent Instructions

The project includes instruction files that tell Copilot how to execute tests:

- `.github/copilot-instructions.md` — Comprehensive rules and examples
- `.vscode/playwright-mcp.instructions.md` — Quick reference

These ensure the agent:

1. Never modifies `public/test-cases.json`
2. Updates `public/test-results.json` with status and metrics
3. Updates `currentStep` BEFORE executing each step (0=not started, 1-N=step number)
4. Provides real-time dashboard updates during test execution

## Prerequisites

| Requirement    | Version | Check            |
| -------------- | ------- | ---------------- |
| VS Code        | 1.102+  | `code --version` |
| GitHub Copilot | Active  | Check extensions |
| Chrome/Edge    | Latest  | Installed        |

**Optional**: Node.js 18+ (only if using `npm start` instead of Live Server)

## Troubleshooting

### MCP Server Won't Start

1. Check Node.js: `node --version` (must be 18+)
2. Test npx: `npx @playwright/mcp@latest --help`
3. Restart VS Code and try again

### Browser Not Found

Configure different browser in `.vscode/mcp.json`:

- `chrome` (default)
- `msedge`
- `chromium`

### Port 3000 In Use

```bash
PORT=3001 npm start
```

## External Resources

- [Model Context Protocol](https://modelcontextprotocol.io)
- [Playwright MCP](https://github.com/microsoft/playwright-mcp)
- [VS Code MCP Guide](https://code.visualstudio.com/docs/copilot/chat/mcp-servers)
- [Playwright Docs](https://playwright.dev)

## License

MIT License — See [license](license) file.
