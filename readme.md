# Playwright MCP Testing Dashboard

AI-powered browser automation testing with real-time monitoring. Define tests in JSON, execute with GitHub Copilot, watch results live.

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

## Prerequisites

- Node.js 18+
- VS Code with GitHub Copilot
- Playwright MCP server

### MCP Setup

1. Press `Ctrl+Shift+P` → `MCP: List Servers`
2. Start `playwright` server
3. Trust the server

### Enable Agent Mode

Open Copilot Chat (`Ctrl+Alt+I`) and toggle **Agent Mode** on.

## Key Files

| File                       | Purpose                                   |
| -------------------------- | ----------------------------------------- |
| `public/test-cases.json`   | Define tests (READ ONLY during execution) |
| `test-executor.js`         | Agent execution wrapper                   |
| `public/test-results.json` | Auto-updated results                      |
| `public/dashboard.html`    | Real-time monitoring                      |

## CLI Tools

```bash
npm test                   # List all tests
node test-runner.js TC-001 # View test details
```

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

## License

MIT
