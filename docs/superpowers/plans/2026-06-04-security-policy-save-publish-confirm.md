# Security Policy Save Publish Confirm Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make the rule-page `保存并下发YonClaw` action show a simple confirmation prompt before any YonClaw publish happens.

**Architecture:** Keep the current direct publish path, but gate the rule-page footer action behind a native `window.confirm(...)` prompt. If the user confirms, continue into the existing publish function; if canceled, leave the page and edit state unchanged.

**Tech Stack:** Single-file HTML prototype, inline JavaScript, Playwright-based verification scripts

---

### Task 1: Add a regression check for the confirmation step

**Files:**
- Create: `C:\Users\Administrator\Desktop\WEB原型\V0.3-标签版\V0.3-标签版\verify-security-policy-save-publish-confirm.js`
- Test: `C:\Users\Administrator\Desktop\WEB原型\V0.3-标签版\V0.3-标签版\智能平台与YonClaw融合新原型V260601.html`

- [ ] **Step 1: Write the failing test**

Add a structure-level regression script that asserts the rule-page `save-publish` handler uses a native `window.confirm(...)` prompt before calling the existing publish function.

- [ ] **Step 2: Run test to verify it fails**

Run: `node .\verify-security-policy-save-publish-confirm.js`
Expected: FAIL because the current rule-page action does not yet use the required simple confirm prompt.

- [ ] **Step 3: Write minimal implementation**

Update the rule-page click handler so `save-publish` first calls `window.confirm(...)`, then continues into the existing direct publish path only when confirmed.

- [ ] **Step 4: Run test to verify it passes**

Run: `node .\verify-security-policy-save-publish-confirm.js`
Expected: PASS with the confirm prompt wired into the `save-publish` action.

### Task 2: Re-run nearby regression checks

**Files:**
- Modify: `C:\Users\Administrator\Desktop\WEB原型\V0.3-标签版\V0.3-标签版\智能平台与YonClaw融合新原型V260601.html`
- Test: `C:\Users\Administrator\Desktop\WEB原型\V0.3-标签版\V0.3-标签版\verify-security-policy-direct-rule-page.js`
- Test: `C:\Users\Administrator\Desktop\WEB原型\V0.3-标签版\V0.3-标签版\verify-security-policy-edit-next-step.js`

- [ ] **Step 1: Run direct rule shell verification**

Run: `node .\verify-security-policy-direct-rule-page.js`
Expected: PASS and the footer buttons remain unchanged.

- [ ] **Step 2: Run simplified footer flow verification**

Run: `node .\verify-security-policy-edit-next-step.js`
Expected: PASS and cancel still exits the simplified rule page.
