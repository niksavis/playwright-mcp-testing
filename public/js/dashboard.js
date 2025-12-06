// Test case data - loaded from external JSON file
let testCases = [];
let testCasesData = null;

// State
let selectedTestIndex = -1;
let testResults = [];

// DOM elements
const testListEl = document.getElementById("testList");
const mainContentEl = document.getElementById("mainContent");
const logListEl = document.getElementById("logList");
const toastEl = document.getElementById("toast");

// Load test cases from JSON file
async function loadTestCases() {
  try {
    const response = await fetch("test-cases.json");
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    testCasesData = await response.json();
    testCases = testCasesData.testCases;
    testResults = testCases.map(() => ({
      status: "pending",
      currentStep: 0,
      notes: "",
      executionData: null,
    }));
    document.getElementById(
      "testCount"
    ).textContent = `${testCases.length} tests`;
    addLog(
      `Loaded ${testCases.length} test cases from test-cases.json`,
      "success"
    );
    return true;
  } catch (error) {
    addLog(`Failed to load test-cases.json: ${error.message}`, "error");
    showToast("Failed to load test cases", "error");
    mainContentEl.innerHTML = `
      <div class="empty-state">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
          <circle cx="12" cy="12" r="10"/>
          <path d="M12 8v4M12 16h.01"/>
        </svg>
        <h3>Failed to Load Test Cases</h3>
        <p>Could not load test-cases.json. Make sure you're running via a web server (npm start).</p>
        <p style="margin-top: 12px; font-size: 14px; color: var(--error);">${error.message}</p>
      </div>
    `;
    return false;
  }
}

// Initialize
async function init() {
  // Populate initial timestamp
  const initialTime = document.querySelector(".log-time");
  if (initialTime && !initialTime.textContent) {
    initialTime.textContent = new Date().toLocaleTimeString();
  }

  const loaded = await loadTestCases();
  if (loaded) {
    renderTestList();
    updateStats();

    // Try to load saved results
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const data = JSON.parse(saved);
        // Only restore if test count matches
        if (data.results && data.results.length === testCases.length) {
          testResults = data.results;
          updateStats();
          renderTestList();
          addLog(
            `Auto-loaded saved results from ${new Date(
              data.timestamp
            ).toLocaleString()}`,
            "info"
          );
        }
      } catch (e) {
        // Ignore invalid saved data
      }
    }
  }
  addLog("Dashboard ready", "info");
}

function renderTestList() {
  testListEl.innerHTML = testCases
    .map((tc, i) => {
      const status = testResults[i]?.status || "pending";
      const statusColor =
        status === "passed"
          ? "var(--success)"
          : status === "failed"
          ? "var(--error)"
          : status === "running"
          ? "var(--warning)"
          : "var(--text-muted)";
      return `
    <div class="test-item ${status} ${
        selectedTestIndex === i ? "selected" : ""
      }" 
         onclick="selectTest(${i})" data-index="${i}">
      <div class="test-number">${i + 1}</div>
      <div class="test-info">
        <div class="test-id">${
          tc.id
        } <span style="font-size: 11px; padding: 2px 6px; border-radius: 4px; background: ${
        tc.priority === "High"
          ? "var(--error)"
          : tc.priority === "Medium"
          ? "var(--warning)"
          : "var(--bg-hover)"
      }; color: white; margin-left: 6px;">${
        tc.priority
      }</span><span style="font-size: 11px; padding: 2px 6px; border-radius: 4px; background: ${statusColor}; color: white; margin-left: 6px;">${status.toUpperCase()}</span></div>
        <div class="test-title">${tc.title}</div>
        <div class="test-category">${tc.category}</div>
      </div>
    </div>
  `;
    })
    .join("");
}

function selectTest(index) {
  if (index < 0 || index >= testCases.length) return;
  selectedTestIndex = index;
  renderTestList();
  renderTestDetails();
  addLog(
    `Selected: ${testCases[index].id} - ${testCases[index].title}`,
    "info"
  );
}

function renderTestDetails() {
  if (selectedTestIndex < 0) {
    mainContentEl.innerHTML = `
      <div class="empty-state">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
          <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"/>
          <path d="M9 12l2 2 4-4"/>
        </svg>
        <h3>Select a Test Case</h3>
        <p>Choose a test from the sidebar to view details and execute.</p>
      </div>
    `;
    return;
  }

  const tc = testCases[selectedTestIndex];
  const result = testResults[selectedTestIndex];

  mainContentEl.innerHTML = `
    <div class="main-header">
      <h2>${tc.id}: ${tc.title}</h2>
      <p>Category: ${tc.category} | Priority: <strong style="color: ${
    tc.priority === "High"
      ? "var(--error)"
      : tc.priority === "Medium"
      ? "var(--warning)"
      : "var(--text-muted)"
  }">${tc.priority}</strong> | Status: <strong style="color: var(--${
    result.status === "passed"
      ? "success"
      : result.status === "failed"
      ? "error"
      : "text-muted"
  })">${result.status.toUpperCase()}</strong></p>
    </div>
    <div class="test-details">
      <div class="section">
        <div class="section-title">🎯 Objective</div>
        <div class="objective-box">${tc.objective}</div>
      </div>
      
      <div class="section">
        <div class="section-title">📋 Test Steps</div>
        <div class="steps-list">
          ${tc.steps
            .map((step, i) => {
              const stepNum = i + 1;
              const isCompleted =
                stepNum <= result.currentStep &&
                (result.status === "passed" ||
                  result.status === "failed" ||
                  stepNum < result.currentStep);
              const isCurrent =
                result.status === "running" && stepNum === result.currentStep;
              return `
            <div class="step ${
              isCompleted ? "completed" : isCurrent ? "current" : ""
            }">
              <div class="step-number">${stepNum}</div>
              <div class="step-content">
                <div class="step-action">${step.action}</div>
                <div class="step-detail">${step.detail}</div>
              </div>
            </div>
          `;
            })
            .join("")}
        </div>
      </div>
      
      <div class="section">
        <div class="section-title">💬 Copilot Prompts</div>
        <div class="prompts-box">
          ${tc.prompts
            .map(
              (p) =>
                `<div class="prompt-item" onclick="copyPrompt('${p.replace(
                  /'/g,
                  "\\'"
                )}')">${p}</div>`
            )
            .join("")}
        </div>
        <button class="btn btn-copy-all btn-lg" style="width: 100%; margin-top: 16px;" onclick="copyAllPrompts()">
          📋 Copy All Prompts for Agent Chat
        </button>
        <p style="text-align: center; font-size: 14px; color: var(--text-muted); margin-top: 8px;">
          Paste directly into GitHub Copilot Chat (Agent Mode)
        </p>
      </div>
      
      <div class="section">
        <div class="section-title">✅ Pass Criteria</div>
        <div class="objective-box">
          <ul style="margin: 0; padding-left: 20px;">
            ${tc.passCriteria
              .map((c) => `<li style="margin-bottom: 8px;">${c}</li>`)
              .join("")}
          </ul>
        </div>
      </div>
      
      ${
        tc.prerequisites && tc.prerequisites.length > 0
          ? `
      <div class="section">
        <div class="section-title">📌 Prerequisites</div>
        <div class="objective-box" style="background: rgba(99, 102, 241, 0.1);">
          <ul style="margin: 0; padding-left: 20px;">
            ${tc.prerequisites
              .map((p) => `<li style="margin-bottom: 6px;">${p}</li>`)
              .join("")}
          </ul>
        </div>
      </div>`
          : ""
      }
      
      ${
        tc.notes
          ? `
      <div class="section">
        <div class="section-title">📝 Notes</div>
        <div class="objective-box" style="font-size: 14px; color: var(--text-muted);">
          ${tc.notes}
        </div>
      </div>`
          : ""
      }
      
      ${
        result.executionData || result.notes
          ? `
      <div class="section">
        <div class="section-title">🧪 Execution Results</div>
        <div class="objective-box" style="background: rgba(16, 185, 129, 0.1); border-color: var(--success);">
          ${
            result.notes
              ? `<div style="margin-bottom: 12px;">${result.notes}</div>`
              : ""
          }
          ${
            result.executionData
              ? `
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 12px; margin-top: 8px;">
              ${
                result.executionData.tabCount
                  ? `<div><strong>Tab Count:</strong> ${result.executionData.tabCount}</div>`
                  : ""
              }
              ${
                result.executionData.tabDelayMs
                  ? `<div><strong>Tab Delay:</strong> ${result.executionData.tabDelayMs}ms</div>`
                  : ""
              }
              ${
                result.executionData.responseTime
                  ? `<div><strong>Response Time:</strong> ${result.executionData.responseTime}ms</div>`
                  : ""
              }
              ${
                result.executionData.executedAt
                  ? `<div><strong>Executed:</strong> ${new Date(
                      result.executionData.executedAt
                    ).toLocaleString()}</div>`
                  : ""
              }
            </div>
          `
              : ""
          }
        </div>
      </div>`
          : ""
      }
    </div>
    <div class="action-bar">
      <button class="btn btn-secondary" onclick="prevStep()">← Prev Step</button>
      <button class="btn btn-primary" onclick="nextStep()">Next Step →</button>
      <button class="btn btn-success" onclick="passTest()">✓ Pass</button>
      <button class="btn btn-danger" onclick="failTest()">✕ Fail</button>
      <button class="btn btn-secondary" onclick="resetTest()">↺ Reset</button>
    </div>
  `;
}

function nextStep() {
  if (selectedTestIndex < 0) return;
  const result = testResults[selectedTestIndex];
  const tc = testCases[selectedTestIndex];
  if (result.currentStep < tc.steps.length) {
    result.currentStep++;
    result.status = "running";
    addLog(
      `Step ${result.currentStep}: ${tc.steps[result.currentStep - 1].action}`,
      "action"
    );
    renderTestList();
    renderTestDetails();
  }
}

function prevStep() {
  if (selectedTestIndex < 0) return;
  const result = testResults[selectedTestIndex];
  if (result.currentStep > 1) {
    result.currentStep--;
    if (result.status === "passed" || result.status === "failed") {
      result.status = "running";
      updateStats();
      renderTestList();
    }
    renderTestDetails();
  }
}

function passTest() {
  if (selectedTestIndex < 0) return;
  const tc = testCases[selectedTestIndex];
  testResults[selectedTestIndex].status = "passed";
  testResults[selectedTestIndex].currentStep = tc.steps.length;
  addLog(`✓ PASSED: ${tc.id} - ${tc.title}`, "success");
  showToast(`${tc.id} marked as PASSED`, "success");
  updateStats();
  renderTestList();
  renderTestDetails();
}

function failTest() {
  if (selectedTestIndex < 0) return;
  const tc = testCases[selectedTestIndex];
  testResults[selectedTestIndex].status = "failed";
  testResults[selectedTestIndex].currentStep = tc.steps.length;
  addLog(`✕ FAILED: ${tc.id} - ${tc.title}`, "error");
  showToast(`${tc.id} marked as FAILED`, "error");
  updateStats();
  renderTestList();
  renderTestDetails();
}

function resetTest() {
  if (selectedTestIndex < 0) return;
  testResults[selectedTestIndex] = {
    status: "pending",
    currentStep: 0,
    notes: "",
    executionData: null,
  };
  const tc = testCases[selectedTestIndex];
  addLog(`↺ Reset: ${tc.id}`, "info");
  updateStats();
  renderTestList();
  renderTestDetails();
}

function resetAll() {
  if (!confirm("Reset all test results?")) return;
  testResults = testCases.map(() => ({
    status: "pending",
    currentStep: 0,
    notes: "",
    executionData: null,
  }));
  selectedTestIndex = -1;
  addLog("All tests reset", "info");
  updateStats();
  renderTestList();
  renderTestDetails();
  showToast("All tests reset");
}

function updateStats() {
  const passed = testResults.filter((r) => r.status === "passed").length;
  const failed = testResults.filter((r) => r.status === "failed").length;
  const pending = testResults.filter(
    (r) => r.status === "pending" || r.status === "running"
  ).length;
  document.getElementById("passedCount").textContent = passed;
  document.getElementById("failedCount").textContent = failed;
  document.getElementById("pendingCount").textContent = pending;
}

function addLog(message, type = "info") {
  const time = new Date().toLocaleTimeString();
  const entry = document.createElement("div");
  entry.className = `log-entry ${type}`;
  entry.innerHTML = `<div class="log-time">${time}</div><div class="log-message">${message}</div>`;
  logListEl.appendChild(entry);
  logListEl.scrollTop = logListEl.scrollHeight;
}

function clearLog() {
  logListEl.innerHTML = "";
  addLog("Log cleared", "info");
}

function copyPrompt(text) {
  navigator.clipboard.writeText(text).then(() => {
    showToast("Prompt copied to clipboard");
    addLog(`Copied: "${text}"`, "action");
  });
}

function copyAllPrompts() {
  if (selectedTestIndex < 0) return;
  const tc = testCases[selectedTestIndex];

  // Build a comprehensive prompt for the agent with MCP instructions
  const fullPrompt = `## Test Case: ${tc.id} - ${tc.title}

**Objective:** ${tc.objective}

**IMPORTANT: Update test-results.json during execution!**
Before starting, update \`test-results.json\` with status "running" and currentStep 0.
Update currentStep as you progress through each step.
After completion, set status to "passed" or "failed" with notes and executionData.

**Steps to execute using Playwright MCP:**
${tc.steps.map((s, i) => `${i + 1}. **${s.action}**: ${s.detail}`).join("\n")}

**Prompts for each step:**
${tc.prompts.map((p, i) => `${i + 1}. ${p}`).join("\n")}

**Pass Criteria:**
${tc.passCriteria.map((c) => `- ${c}`).join("\n")}

**BEFORE each step, update test-results.json:**
\`\`\`json
{
  "lastUpdated": "2025-12-06T15:54:07.005Z",
  "results": [{
    "testId": "${tc.id}",
    "status": "running",
    "currentStep": 0,
    "notes": "Step description...",
    "executionData": {}
  }]
}
\`\`\`

**AFTER each step completion:**
- Keep currentStep at same value
- Update notes with completion details
- Update lastUpdated
- Then move to next step (increment currentStep before executing)

**After test completion:**
- Set status to "passed" or "failed"
- Verify currentStep equals total number of steps
- Add complete notes with observations
- Include relevant executionData metrics
- ✅ PASS if all criteria are met
- ❌ FAIL if any criteria are not met (explain what failed)`;

  navigator.clipboard.writeText(fullPrompt).then(() => {
    showToast("All prompts copied! Paste in Copilot Agent Chat", "success");
    addLog(`Copied full test prompt for ${tc.id}`, "action");
    // Mark test as running
    testResults[selectedTestIndex].status = "running";
    updateStats();
    renderTestList();
  });
}

function showToast(message, type = "") {
  toastEl.textContent = message;
  toastEl.className = `toast show ${type}`;
  setTimeout(() => toastEl.classList.remove("show"), 2500);
}

// Persistence
const STORAGE_KEY = "playwright-mcp-test-results";
const BROADCAST_CHANNEL = "playwright-mcp-results";

// BroadcastChannel for real-time updates from other tabs/windows
let resultsChannel;
try {
  resultsChannel = new BroadcastChannel(BROADCAST_CHANNEL);
  resultsChannel.onmessage = (event) => {
    const { action, testId, testIndex, status, message } = event.data;

    if (action === "updateStatus" && testIndex !== undefined) {
      testResults[testIndex].status = status;
      addLog(
        `📡 Remote update: ${
          testCases[testIndex]?.id
        } → ${status.toUpperCase()}`,
        status === "passed" ? "success" : status === "failed" ? "error" : "info"
      );
      updateStats();
      renderTestList();
      if (selectedTestIndex === testIndex) renderTestDetails();
      showToast(
        `${testCases[testIndex]?.id} ${status}`,
        status === "passed" ? "success" : "error"
      );
    }

    if (action === "log" && message) {
      addLog(`📡 ${message}`, "info");
    }
  };
  addLog("Real-time sync enabled (BroadcastChannel)", "info");
} catch (e) {
  addLog("BroadcastChannel not supported", "info");
}

// Also listen for localStorage changes from other tabs
window.addEventListener("storage", (event) => {
  if (event.key === STORAGE_KEY && event.newValue) {
    try {
      const data = JSON.parse(event.newValue);
      testResults = data.results;
      addLog("📡 Results synced from another tab", "info");
      updateStats();
      renderTestList();
      if (selectedTestIndex >= 0) renderTestDetails();
    } catch (e) {}
  }
});

function saveResults() {
  const data = { results: testResults, timestamp: new Date().toISOString() };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  addLog("Results saved to localStorage", "success");
  showToast("Results saved", "success");
}

function loadResults() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) {
    const data = JSON.parse(saved);
    testResults = data.results;
    addLog(
      `Results loaded (saved: ${new Date(data.timestamp).toLocaleString()})`,
      "success"
    );
    showToast("Results loaded", "success");
    updateStats();
    renderTestList();
    if (selectedTestIndex >= 0) renderTestDetails();
  } else {
    showToast("No saved results found");
    addLog("No saved results in localStorage", "info");
  }
}

// Load results from test-results.json file (for Playwright MCP integration)
let lastFileTimestamp = null;
let hasLoggedEmptyResults = false;
async function loadFileResults() {
  try {
    const response = await fetch("test-results.json?t=" + Date.now());
    if (!response.ok) {
      // File doesn't exist - this is normal on fresh run, silently skip
      if (response.status === 404) return;
      throw new Error(`HTTP ${response.status}`);
    }
    const data = await response.json();

    if (!data.results || data.results.length === 0) {
      // Only log once when empty, not on every poll
      if (!hasLoggedEmptyResults) {
        hasLoggedEmptyResults = true;
      }
      return;
    }

    // Reset the flag when we have results
    hasLoggedEmptyResults = false;

    // Check if this is new data
    if (data.lastUpdated === lastFileTimestamp) {
      return; // No new data
    }
    lastFileTimestamp = data.lastUpdated;

    // Apply results by test ID
    let updatedCount = 0;
    for (const result of data.results) {
      const index = testCases.findIndex((tc) => tc.id === result.testId);
      if (index >= 0) {
        const hasChanges =
          testResults[index].status !== result.status ||
          testResults[index].currentStep !== result.currentStep;

        if (result.status) testResults[index].status = result.status;
        testResults[index].notes = result.notes || "";
        testResults[index].executionData = result.executionData || null;

        // Update current step for real-time step tracking
        if (typeof result.currentStep === "number") {
          testResults[index].currentStep = result.currentStep;
        }

        if (hasChanges) {
          updatedCount++;
          const stepInfo =
            typeof result.currentStep === "number"
              ? ` [Step ${result.currentStep}]`
              : "";
          const tabInfo = result.executionData?.tabCount
            ? ` (${result.executionData.tabCount} tabs)`
            : "";
          addLog(
            `📥 ${result.testId} → ${
              result.status?.toUpperCase() || "UPDATE"
            }${stepInfo}${tabInfo}`,
            result.status === "passed"
              ? "success"
              : result.status === "failed"
              ? "error"
              : "info"
          );
        }
      }
    }

    if (updatedCount > 0) {
      updateStats();
      renderTestList();
      if (selectedTestIndex >= 0) renderTestDetails();
      showToast(`Loaded ${updatedCount} result(s) from file`, "success");
    }
  } catch (error) {
    addLog(`Failed to load test-results.json: ${error.message}`, "error");
  }
}

// Auto-poll for file results every 2 seconds
let filePollingEnabled = false;
function startFilePolling() {
  if (filePollingEnabled) return;
  filePollingEnabled = true;
  addLog("🔄 Auto-polling test-results.json enabled", "info");
  setInterval(loadFileResults, 2000);
}

// Start polling on load
window.addEventListener("load", () => {
  startFilePolling();
});

// Keyboard shortcuts
document.addEventListener("keydown", (e) => {
  if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;

  // Dynamic number keys based on test count
  const num = parseInt(e.key);
  if (num >= 1 && num <= testCases.length) {
    selectTest(num - 1);
    return;
  }

  if (e.key.toLowerCase() === "p") {
    passTest();
    return;
  }
  if (e.key.toLowerCase() === "f") {
    failTest();
    return;
  }
  if (e.key.toLowerCase() === "r") {
    resetTest();
    return;
  }
  if (e.key.toLowerCase() === "s") {
    saveResults();
    return;
  }
  if (e.key === "ArrowDown") {
    nextStep();
    return;
  }
  if (e.key === "ArrowUp") {
    prevStep();
    return;
  }
});

// Expose API for external control
window.demoAPI = {
  selectTest,
  passTest,
  failTest,
  resetTest,
  resetAll,
  updateAction: (step) => {
    if (selectedTestIndex >= 0) {
      testResults[selectedTestIndex].currentStep = step;
      renderTestDetails();
    }
  },
  addLog,
  saveResults,
  loadResults,
  reloadTestCases: loadTestCases,
  getResults: () => testResults,
  getTestCases: () => testCases,
  getTestCasesData: () => testCasesData,

  // Methods for external/remote updates
  updateTestStatus: (testIndex, status) => {
    if (testIndex >= 0 && testIndex < testCases.length) {
      testResults[testIndex].status = status;
      updateStats();
      renderTestList();
      if (selectedTestIndex === testIndex) renderTestDetails();
      addLog(
        `${testCases[testIndex].id} → ${status.toUpperCase()}`,
        status === "passed" ? "success" : status === "failed" ? "error" : "info"
      );
    }
  },

  // Find test by ID and update
  updateTestById: (testId, status) => {
    const index = testCases.findIndex((tc) => tc.id === testId);
    if (index >= 0) {
      testResults[index].status = status;
      updateStats();
      renderTestList();
      if (selectedTestIndex === index) renderTestDetails();
      addLog(
        `${testId} → ${status.toUpperCase()}`,
        status === "passed" ? "success" : status === "failed" ? "error" : "info"
      );
      showToast(
        `${testId} ${status}`,
        status === "passed" ? "success" : "error"
      );
    }
  },

  // Broadcast update to other tabs/windows
  broadcast: (action, data) => {
    if (resultsChannel) {
      resultsChannel.postMessage({ action, ...data });
    }
  },
};

// Start the dashboard
window.addEventListener("load", init);
