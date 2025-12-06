# Playwright MCP Testing Framework

A professional testing framework for AI-driven browser automation using Playwright MCP (Model Context Protocol) with GitHub Copilot.

## Overview

This project provides:

- **Interactive Dashboard** — Real-time test execution tracking
- **Presentation Slides** — MCP architecture and Playwright integration
- **Extensible Test Cases** — Ready for your own testing scenarios

The included test cases use [drei.at](https://www.drei.at) as an example website. Replace the URL with any site you want to test.

## Quick Start

### 1. Open in VS Code

Open this folder in VS Code.

### 2. Start the Dashboard

#### Option A: Live Server (recommended)

1. Install the "Live Server" extension
2. Right-click `dashboard.html` → "Open with Live Server"

#### Option B: Node.js server

```bash
npm start
```

Open [http://localhost:3000/dashboard.html](http://localhost:3000/dashboard.html) in your browser.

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
├── dashboard.html          # Main testing interface
├── presentation.html       # MCP introduction slides
├── test-cases.json         # Test case data (edit this!)
├── server.js               # Static file server
├── package.json            # Project configuration
├── readme.md               # This file
├── license                 # MIT License
└── .vscode/
    ├── mcp.json            # MCP server configuration
    └── focus-highlight.js  # Visual focus indicator script
```

## Files

| File                | Purpose                                  |
| ------------------- | ---------------------------------------- |
| `dashboard.html`    | Real-time test execution dashboard       |
| `test-cases.json`   | Test case data — add your tests here     |
| `presentation.html` | 7-slide MCP introduction for teams/demos |

## Dashboard Features

- **Test Selection** — Click or keyboard (1-5) to select tests
- **Step Tracking** — Navigate through test steps
- **Status Management** — Pass, Fail, or Reset tests
- **Activity Log** — Real-time action logging
- **Persistence** — Save/Load results to localStorage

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

Test cases are stored in `test-cases.json`. The dashboard loads this file automatically.

**To add a new test case:**

1. Open `test-cases.json`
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

Click **"📋 Copy All Prompts for Agent Chat"** to copy a complete test script formatted for GitHub Copilot Agent mode. Paste directly into the chat.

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
