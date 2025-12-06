/**
 * Test Results Updater - Safe, atomic updates to test-results.json
 * Prevents JSON corruption by validating before writing
 */

const fs = require("fs");
const path = require("path");

const RESULTS_FILE = path.join(__dirname, "..", "test-results.json");

/**
 * Read current test results
 * @returns {Object} Current results object with results array and lastUpdated
 */
function readResults() {
  try {
    if (!fs.existsSync(RESULTS_FILE)) {
      return {
        results: [],
        lastUpdated: new Date().toISOString(),
      };
    }
    const content = fs.readFileSync(RESULTS_FILE, "utf-8");
    return JSON.parse(content);
  } catch (error) {
    console.error("Error reading test-results.json:", error.message);
    // Return empty structure if file is corrupted
    return {
      results: [],
      lastUpdated: new Date().toISOString(),
    };
  }
}

/**
 * Write test results atomically
 * @param {Object} data - Results object to write
 * @returns {boolean} Success status
 */
function writeResults(data) {
  try {
    // Validate structure
    if (!data.results || !Array.isArray(data.results)) {
      throw new Error("Invalid results structure: results must be an array");
    }

    // Ensure lastUpdated exists
    data.lastUpdated = new Date().toISOString();

    // Convert to JSON and validate it's parseable
    const jsonString = JSON.stringify(data, null, 2);
    JSON.parse(jsonString); // Validate by parsing

    // Write atomically (write to temp file, then rename)
    const tempFile = RESULTS_FILE + ".tmp";
    fs.writeFileSync(tempFile, jsonString, "utf-8");
    fs.renameSync(tempFile, RESULTS_FILE);

    return true;
  } catch (error) {
    console.error("Error writing test-results.json:", error.message);
    return false;
  }
}

/**
 * Update a single test result
 * @param {string} testId - Test ID (e.g., "TC-001")
 * @param {Object} update - Update object with status, currentStep, notes, executionData
 * @returns {boolean} Success status
 */
function updateTestResult(testId, update) {
  try {
    const data = readResults();

    // Validate testId
    if (!testId || typeof testId !== "string") {
      throw new Error("testId must be a non-empty string");
    }

    // Validate update object
    const validUpdate = {
      testId: testId,
    };

    if (update.status !== undefined) {
      if (!["pending", "running", "passed", "failed"].includes(update.status)) {
        throw new Error("status must be: pending, running, passed, or failed");
      }
      validUpdate.status = update.status;
    }

    if (update.currentStep !== undefined) {
      if (typeof update.currentStep !== "number" || update.currentStep < 0) {
        throw new Error("currentStep must be a non-negative number");
      }
      validUpdate.currentStep = update.currentStep;
    }

    if (update.notes !== undefined) {
      validUpdate.notes = String(update.notes);
    }

    if (update.executionData !== undefined) {
      if (typeof update.executionData !== "object") {
        throw new Error("executionData must be an object");
      }
      validUpdate.executionData = update.executionData;
    }

    // Find existing result or create new
    const index = data.results.findIndex((r) => r.testId === testId);

    if (index >= 0) {
      // Update existing - merge with existing data
      data.results[index] = {
        ...data.results[index],
        ...validUpdate,
      };
    } else {
      // Add new result
      data.results.push(validUpdate);
    }

    return writeResults(data);
  } catch (error) {
    console.error("Error updating test result:", error.message);
    return false;
  }
}

/**
 * Update test to "running" status and set currentStep
 * @param {string} testId - Test ID
 * @param {number} currentStep - Current step (0 = not started, 1-N = step number)
 * @param {string} notes - Optional notes about current step
 * @returns {boolean} Success status
 */
function setTestRunning(testId, currentStep = 0, notes = "") {
  return updateTestResult(testId, {
    status: "running",
    currentStep: currentStep,
    notes:
      notes || `Step ${currentStep}${currentStep === 0 ? " (starting)" : ""}`,
  });
}

/**
 * Mark test as passed
 * @param {string} testId - Test ID
 * @param {number} totalSteps - Total number of steps
 * @param {string} notes - Summary notes
 * @param {Object} executionData - Test-specific metrics
 * @returns {boolean} Success status
 */
function setTestPassed(testId, totalSteps, notes = "", executionData = {}) {
  return updateTestResult(testId, {
    status: "passed",
    currentStep: totalSteps,
    notes: notes || "Test passed successfully",
    executionData: executionData,
  });
}

/**
 * Mark test as failed
 * @param {string} testId - Test ID
 * @param {number} currentStep - Step where failure occurred
 * @param {string} notes - Failure reason
 * @param {Object} executionData - Test-specific metrics
 * @returns {boolean} Success status
 */
function setTestFailed(testId, currentStep, notes = "", executionData = {}) {
  return updateTestResult(testId, {
    status: "failed",
    currentStep: currentStep,
    notes: notes || "Test failed",
    executionData: executionData,
  });
}

/**
 * Reset test to pending
 * @param {string} testId - Test ID
 * @returns {boolean} Success status
 */
function resetTest(testId) {
  return updateTestResult(testId, {
    status: "pending",
    currentStep: 0,
    notes: "",
    executionData: {},
  });
}

/**
 * Get result for a specific test
 * @param {string} testId - Test ID
 * @returns {Object|null} Test result or null if not found
 */
function getTestResult(testId) {
  const data = readResults();
  return data.results.find((r) => r.testId === testId) || null;
}

/**
 * Get all test results
 * @returns {Array} Array of all test results
 */
function getAllResults() {
  const data = readResults();
  return data.results;
}

// Export functions
if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    updateTestResult,
    setTestRunning,
    setTestPassed,
    setTestFailed,
    resetTest,
    getTestResult,
    getAllResults,
    readResults,
    writeResults,
  };
}
