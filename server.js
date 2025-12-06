/**
 * Simple static file server for the Playwright MCP presentation
 * No external dependencies - uses only Node.js built-in modules
 */

const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = process.env.PORT || 3000;
const PUBLIC_DIR = path.join(__dirname, "public"); // Serve from public directory

// MIME types for common file extensions
const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".ico": "image/x-icon",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".ttf": "font/ttf",
  ".md": "text/markdown; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
};

/**
 * Get MIME type for a file extension
 */
function getMimeType(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  return MIME_TYPES[ext] || "application/octet-stream";
}

/**
 * Serve a static file
 */
function serveFile(res, filePath) {
  fs.readFile(filePath, (err, data) => {
    if (err) {
      if (err.code === "ENOENT") {
        res.writeHead(404, { "Content-Type": "text/plain" });
        res.end("404 Not Found");
      } else {
        res.writeHead(500, { "Content-Type": "text/plain" });
        res.end("500 Internal Server Error");
      }
      return;
    }

    const mimeType = getMimeType(filePath);
    res.writeHead(200, { "Content-Type": mimeType });
    res.end(data);
  });
}

/**
 * Handle incoming HTTP requests
 */
function handleRequest(req, res) {
  // Parse URL and remove query string early
  let urlPath = req.url.split("?")[0];

  // Handle POST request to reset results
  if (req.method === "POST" && urlPath === "/reset-results") {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk.toString();
    });
    req.on("end", () => {
      try {
        const data = JSON.parse(body);
        const testResultsPath = path.join(PUBLIC_DIR, "test-results.json");
        fs.writeFileSync(
          testResultsPath,
          JSON.stringify(data, null, 2),
          "utf-8"
        );
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ success: true }));
      } catch (err) {
        res.writeHead(500, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ error: err.message }));
      }
    });
    return;
  }

  // Handle CORS preflight for test executor API
  if (req.method === "OPTIONS" && urlPath === "/api/test-executor") {
    res.writeHead(200, {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    });
    res.end();
    return;
  }

  // Handle POST request for test execution API
  if (req.method === "POST" && urlPath === "/api/test-executor") {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk.toString();
    });
    req.on("end", () => {
      try {
        const { action, testId, stepNum, description, notes, summary, data } =
          JSON.parse(body);
        const { startTest } = require("./test-executor.js");

        let result = { success: true };

        switch (action) {
          case "start":
            const test = startTest(testId);
            result.testId = testId;
            result.totalSteps = test.totalSteps;
            break;

          case "beginStep":
            startTest(testId).currentStep = stepNum - 1;
            startTest(testId).beginStep(stepNum, description);
            result.step = stepNum;
            break;

          case "completeStep":
            const t1 = startTest(testId);
            t1.currentStep = stepNum;
            t1.completeStep(notes);
            result.step = stepNum;
            break;

          case "pass":
            const t2 = startTest(testId);
            t2.currentStep = stepNum;
            t2.pass(summary, data || {});
            result.status = "passed";
            break;

          case "fail":
            const t3 = startTest(testId);
            t3.currentStep = stepNum;
            t3.fail(summary, data || {});
            result.status = "failed";
            break;

          default:
            throw new Error(`Unknown action: ${action}`);
        }

        res.writeHead(200, {
          "Content-Type": "application/json",
          "Access-Control-Allow-Origin": "*",
        });
        res.end(JSON.stringify(result));
      } catch (err) {
        res.writeHead(500, {
          "Content-Type": "application/json",
          "Access-Control-Allow-Origin": "*",
        });
        res.end(JSON.stringify({ success: false, error: err.message }));
      }
    });
    return;
  }

  // Only allow GET requests for static files
  if (req.method !== "GET") {
    res.writeHead(405, { "Content-Type": "text/plain" });
    res.end("405 Method Not Allowed");
    return;
  }

  // Decode URL-encoded characters
  urlPath = decodeURIComponent(urlPath);

  // Default to dashboard.html for root path
  if (urlPath === "/" || urlPath === "") {
    urlPath = "/dashboard.html";
  }

  // Security: prevent directory traversal attacks
  const normalizedPath = path.normalize(urlPath);
  if (normalizedPath.includes("..")) {
    res.writeHead(403, { "Content-Type": "text/plain" });
    res.end("403 Forbidden");
    return;
  }

  // Construct full file path (serve from public directory)
  const filePath = path.join(PUBLIC_DIR, normalizedPath);

  // Check if file exists and serve it
  fs.stat(filePath, (err, stats) => {
    if (err) {
      res.writeHead(404, { "Content-Type": "text/plain" });
      res.end("404 Not Found");
      return;
    }

    if (stats.isDirectory()) {
      // Try to serve index.html from the directory
      const indexPath = path.join(filePath, "index.html");
      serveFile(res, indexPath);
    } else {
      serveFile(res, filePath);
    }
  });
}

/**
 * Initialize test-results.json if it doesn't exist
 */
function initializeTestResults() {
  const testResultsPath = path.join(PUBLIC_DIR, "test-results.json");

  if (!fs.existsSync(testResultsPath)) {
    const emptyResults = {
      results: [],
      lastUpdated: new Date().toISOString(),
    };
    fs.writeFileSync(
      testResultsPath,
      JSON.stringify(emptyResults, null, 2),
      "utf-8"
    );
    console.log("✓ Created empty test-results.json");
  }
}

/**
 * Initialize test-cases.json if it doesn't exist
 */
function initializeTestCases() {
  const testCasesPath = path.join(PUBLIC_DIR, "test-cases.json");

  if (!fs.existsSync(testCasesPath)) {
    const emptyTestCases = {
      meta: {
        version: "1.0",
        description:
          "Test cases for Playwright MCP testing. Add your own test cases to this file.",
        exampleSite: "https://example.com",
      },
      testCases: [],
    };
    fs.writeFileSync(
      testCasesPath,
      JSON.stringify(emptyTestCases, null, 2),
      "utf-8"
    );
    console.log("✓ Created empty test-cases.json");
  }
}

// Create and start the server
const server = http.createServer(handleRequest);

server.listen(PORT, () => {
  // Initialize JSON files on startup
  initializeTestCases();
  initializeTestResults();

  console.log("");
  console.log("╔════════════════════════════════════════════════════════════╗");
  console.log("║                                                            ║");
  console.log("║   🎭 Playwright MCP Test Dashboard                         ║");
  console.log("║                                                            ║");
  console.log(
    `║   Dashboard:    http://localhost:${PORT}/                     ║`
  );
  console.log(
    `║   Presentation: http://localhost:${PORT}/presentation.html    ║`
  );
  console.log("║                                                            ║");
  console.log("║   Press Ctrl+C to stop the server                          ║");
  console.log("║                                                            ║");
  console.log("╚════════════════════════════════════════════════════════════╝");
  console.log("");
});

// Handle server errors
server.on("error", (err) => {
  if (err.code === "EADDRINUSE") {
    console.error(`Error: Port ${PORT} is already in use.`);
    console.error(`Try setting a different port: PORT=3001 node server.js`);
  } else {
    console.error("Server error:", err);
  }
  process.exit(1);
});

// Graceful shutdown
process.on("SIGINT", () => {
  console.log("\nShutting down server...");
  server.close(() => {
    console.log("Server stopped.");
    process.exit(0);
  });
});
