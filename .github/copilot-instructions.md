# Test Execution Rules

## Files

- `public/test-cases.json` → **READ ONLY**
- `public/test-results.json` → **WRITE after EVERY step**

## JSON Validation

**CRITICAL**: After EVERY edit to `test-results.json` or `test-cases.json`:

1. **Verify JSON syntax** is valid (no missing commas, brackets, quotes)
2. **Check for common errors**:
   - Missing commas between objects/arrays
   - Duplicate keys in same object
   - Unclosed strings, arrays, or objects
   - Trailing commas (invalid in JSON)
3. **Auto-heal** if errors detected:
   - Fix syntax errors immediately
   - Remove duplicate keys (keep last occurrence)
   - Ensure proper structure
4. **Confirm** file is valid JSON before proceeding

⚠️ **Invalid JSON breaks the dashboard** - validation is MANDATORY

## Step Tracking

- **One-based**: Step 1 = 1, Step 2 = 2, Step N = N
- **N steps** → final currentStep = **N**
- **currentStep=0** means "not started yet"

## MANDATORY Protocol

**BEFORE starting test:**

1. Count steps in public/test-cases.json
2. Write to public/test-results.json: status="running", currentStep=0

**FOR EACH step:**

1. **BEFORE** executing step N: Write to public/test-results.json:
   - Set currentStep = N (1, 2, 3, etc.)
   - Update notes: "Starting Step N: [step description]"
   - Update lastUpdated
2. **EXECUTE** the step
3. **AFTER** step completes: Write to public/test-results.json:
   - Keep currentStep = N
   - Update notes: "Completed Step N: [results]"
   - Update lastUpdated
4. **STOP** - confirm write succeeded
5. Only then proceed to next step

**BEFORE marking passed/failed:**

- Verify currentStep = total_steps
- Verify notes list ALL steps

## Screenshots

- **ALL** Playwright screenshots → `.playwright-mcp/` directory
- Use relative path: `.playwright-mcp/screenshot-name.png`
- Never save screenshots in root or other directories

## Forbidden

- ❌ Modify public/test-cases.json
- ❌ Execute step N+1 before writing step N
- ❌ Combine steps into one write
- ❌ Skip currentStep values
