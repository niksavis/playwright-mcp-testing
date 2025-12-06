// Focus highlight script for Playwright MCP demos
// This script enhances focus visibility for accessibility testing demonstrations
// Includes action counter badge showing focus sequence number

(function () {
  // Global action counter - persists across focus changes
  if (typeof window._mcpActionCounter === "undefined") {
    window._mcpActionCounter = 0;
  }

  // Badge element reference
  let badgeElement = null;

  function createBadgeElement() {
    if (badgeElement) return badgeElement;

    const badge = document.createElement("div");
    badge.id = "mcp-action-badge";

    // Apply all styles inline to bypass CSP
    badge.style.cssText = `
      position: fixed !important;
      display: none;
      background: #ff0000 !important;
      color: #ffffff !important;
      font-size: 14px !important;
      font-weight: bold !important;
      font-family: Arial, sans-serif !important;
      min-width: 24px !important;
      height: 24px !important;
      line-height: 24px !important;
      text-align: center !important;
      border-radius: 50% !important;
      z-index: 2147483647 !important;
      pointer-events: none !important;
      box-shadow: 0 2px 8px rgba(0,0,0,0.5) !important;
      border: 2px solid #ffffff !important;
      padding: 0 4px !important;
    `;

    document.body.appendChild(badge);
    badgeElement = badge;
    console.log("[MCP Demo] Badge element created");
    return badge;
  }

  function updateBadge(number, targetRect) {
    const badge = createBadgeElement();
    badge.textContent = number;
    badge.style.display = "block";
    badge.style.top = Math.max(0, targetRect.top - 14) + "px";
    badge.style.left =
      Math.min(window.innerWidth - 30, targetRect.right - 4) + "px";
  }

  function hideBadge() {
    if (badgeElement) {
      badgeElement.style.display = "none";
    }
  }

  function applyFocusStyle(element) {
    // Store original outline
    if (!element._mcpOriginalOutline) {
      element._mcpOriginalOutline = element.style.outline || "";
      element._mcpOriginalOutlineOffset = element.style.outlineOffset || "";
      element._mcpOriginalBoxShadow = element.style.boxShadow || "";
    }

    // Apply focus styles inline
    element.style.outline = "3px solid #ff0000";
    element.style.outlineOffset = "2px";
    element.style.boxShadow = "0 0 10px 3px rgba(255, 0, 0, 0.5)";
  }

  function removeFocusStyle(element) {
    if (element && element._mcpOriginalOutline !== undefined) {
      element.style.outline = element._mcpOriginalOutline;
      element.style.outlineOffset = element._mcpOriginalOutlineOffset;
      element.style.boxShadow = element._mcpOriginalBoxShadow;
      delete element._mcpOriginalOutline;
      delete element._mcpOriginalOutlineOffset;
      delete element._mcpOriginalBoxShadow;
    }
  }

  let lastFocusedElement = null;

  function handleFocus(event) {
    const target = event.target;
    if (
      !target ||
      target === document.body ||
      target === document.documentElement
    )
      return;
    if (target.id === "mcp-action-badge") return;

    // Remove style from previous element
    if (lastFocusedElement && lastFocusedElement !== target) {
      removeFocusStyle(lastFocusedElement);
    }

    // Increment counter
    window._mcpActionCounter++;
    lastFocusedElement = target;

    // Apply focus style
    applyFocusStyle(target);

    // Position and show badge
    const rect = target.getBoundingClientRect();
    updateBadge(window._mcpActionCounter, rect);

    console.log(
      `[MCP Demo] Action #${window._mcpActionCounter}: Focus on ${
        target.tagName
      }${target.placeholder ? " (" + target.placeholder + ")" : ""}${
        target.textContent ? ' "' + target.textContent.slice(0, 20) + '"' : ""
      }`
    );
  }

  function handleBlur(event) {
    const target = event.target;
    // Delay hiding to allow seeing the last action
    setTimeout(() => {
      if (
        document.activeElement === document.body ||
        document.activeElement === target
      ) {
        hideBadge();
      }
    }, 150);
  }

  function init() {
    // Ensure badge is created once body exists
    if (document.body) {
      createBadgeElement();
    } else {
      document.addEventListener("DOMContentLoaded", createBadgeElement);
    }

    // Listen for focus events
    document.addEventListener("focus", handleFocus, true);
    document.addEventListener("blur", handleBlur, true);

    console.log(
      "[MCP Demo] Focus highlight initialized. Counter:",
      window._mcpActionCounter
    );
  }

  // Reset counter function (can be called from test scripts)
  window._mcpResetCounter = function () {
    window._mcpActionCounter = 0;
    hideBadge();
    if (lastFocusedElement) {
      removeFocusStyle(lastFocusedElement);
      lastFocusedElement = null;
    }
    console.log("[MCP Demo] Action counter reset to 0");
  };

  // Get current counter value
  window._mcpGetCounter = function () {
    return window._mcpActionCounter;
  };

  // Initialize
  init();
})();
