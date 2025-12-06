/**
 * Test Runner - Dynamically executes tests from test-cases.json
 * Usage: node test-runner.js TC-001
 *
 * This runner loads test definitions from test-cases.json and displays them.
 * Agents should execute tests using test-executor.js for actual test automation.
 */

const fs = require("fs");
const path = require("path");
const updater = require("./public/js/test-results-updater.js");

/**
 * Load test cases from JSON file
 */
function loadTestCases() {
  try {
    const testCasesPath = path.join(__dirname, "public", "test-cases.json");
    const content = fs.readFileSync(testCasesPath, "utf-8");
    const data = JSON.parse(content);
    return data.testCases;
  } catch (error) {
    console.error("❌ Error loading test-cases.json:", error.message);
    return [];
  }
}

/**
 * Display test case details
 */
function displayTestCase(testCase) {
  console.log(`\n${"=".repeat(70)}`);
  console.log(`📋 ${testCase.id}: ${testCase.title}`);
  console.log(`${"=".repeat(70)}`);
  console.log(`Category: ${testCase.category}`);
  console.log(`Priority: ${testCase.priority}`);
  console.log(`\nObjective:\n  ${testCase.objective}`);

  if (testCase.prerequisites?.length > 0) {
    console.log(`\nPrerequisites:`);
    testCase.prerequisites.forEach((pre) => console.log(`  • ${pre}`));
  }

  console.log(`\nSteps (${testCase.steps.length} total):`);
  testCase.steps.forEach((step, idx) => {
    console.log(`  ${idx + 1}. ${step.action}: ${step.detail}`);
  });

  console.log(`\nPass Criteria:`);
  testCase.passCriteria.forEach((criteria) => console.log(`  ✓ ${criteria}`));

  if (testCase.prompts?.length > 0) {
    console.log(`\n${"─".repeat(70)}`);
    console.log(`Agent Prompts for Copilot:`);
    console.log(`${"─".repeat(70)}`);
    testCase.prompts.forEach((prompt, idx) => {
      console.log(`\nPrompt ${idx + 1}:`);
      console.log(`  ${prompt}`);
    });
  }

  if (testCase.notes) {
    console.log(`\n📝 Notes: ${testCase.notes}`);
  }

  console.log(`\n${"=".repeat(70)}\n`);
}

/**
 * Show how to execute a test with agent
 */
function showExecutionInstructions(testId, testCase) {
  console.log(`\n📌 To execute this test:`);
  console.log(`\n1. Agent Execution (Recommended):`);
  console.log(
    `   Tell GitHub Copilot: "Execute ${testId} using test-executor.js"\n`
  );

  console.log(`2. Code Template:`);
  console.log(`   \`\`\`javascript`);
  console.log(`   const { startTest } = require('./test-executor.js');`);
  console.log(
    `   const test = startTest('${testId}', ${testCase.steps.length});`
  );
  console.log(`   `);
  console.log(`   // Execute each step with MCP browser actions`);
  testCase.steps.forEach((step, idx) => {
    console.log(`   test.beginStep(${idx + 1}, '${step.action}');`);
    console.log(`   // ... MCP actions for: ${step.detail} ...`);
    console.log(`   test.completeStep('Step ${idx + 1} complete');`);
    console.log(``);
  });
  console.log(
    `   test.pass('${testCase.title} completed', { /* metrics */ });`
  );
  console.log(`   \`\`\``);
  console.log(``);
}

/**
 * List all available tests
 */
function listAllTests() {
  const testCases = loadTestCases();

  if (testCases.length === 0) {
    console.log("❌ No test cases found in test-cases.json");
    return;
  }

  console.log(`\n📚 Available Test Cases (${testCases.length} total):\n`);
  testCases.forEach((tc) => {
    console.log(`  ${tc.id}: ${tc.title}`);
    console.log(
      `    Category: ${tc.category} | Priority: ${tc.priority} | Steps: ${tc.steps.length}`
    );
    console.log(``);
  });
}

/**
 * Main execution
 */
async function runTest(testId) {
  const testCases = loadTestCases();

  if (testCases.length === 0) {
    console.error("❌ No test cases found in test-cases.json");
    process.exit(1);
  }

  const testCase = testCases.find((tc) => tc.id === testId);

  if (!testCase) {
    console.error(`❌ Test ${testId} not found in test-cases.json`);
    console.log("\nAvailable tests:");
    testCases.forEach((tc) => console.log(`  - ${tc.id}: ${tc.title}`));
    process.exit(1);
  }

  // Display test case
  displayTestCase(testCase);

  // Show execution instructions
  showExecutionInstructions(testId, testCase);

  console.log(
    `✅ Test ${testId} is ready. Use an agent to execute the steps above.\n`
  );

  return { success: true, testCase };
}

// CLI execution
if (require.main === module) {
  const testId = process.argv[2];

  if (!testId) {
    console.log("Usage: node test-runner.js <TEST_ID>");
    listAllTests();
    process.exit(1);
  }

  runTest(testId).catch((error) => {
    console.error("Fatal error:", error);
    process.exit(1);
  });
}

module.exports = { runTest, loadTestCases, displayTestCase, listAllTests };
