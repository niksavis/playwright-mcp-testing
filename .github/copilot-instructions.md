# Test Execution Rules

## Files

- `test-cases.json` → **READ ONLY**
- `test-results.json` → **WRITE after EVERY step**

## Step Tracking

- **One-based**: Step 1 = 1, Step 2 = 2, Step N = N
- **N steps** → final currentStep = **N**
- **currentStep=0** means "not started yet"

## MANDATORY Protocol

**BEFORE starting test:**

1. Count steps in test-cases.json
2. Write: status="running", currentStep=0

**AFTER EACH step:**

1. Execute step
2. **IMMEDIATELY** write to test-results.json:
   - Set currentStep = step number (1, 2, 3, etc.)
   - Update notes with step description
   - Update lastUpdated
3. **STOP** - confirm write succeeded
4. Only then proceed to next step

**BEFORE marking passed/failed:**

- Verify currentStep = total_steps
- Verify notes list ALL steps

## Screenshots

- **ALL** Playwright screenshots → `.playwright-mcp/` directory
- Use relative path: `.playwright-mcp/screenshot-name.png`
- Never save screenshots in root or other directories

## Forbidden

- ❌ Modify test-cases.json
- ❌ Execute step N+1 before writing step N
- ❌ Combine steps into one write
- ❌ Skip currentStep values
