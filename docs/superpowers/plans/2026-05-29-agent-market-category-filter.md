# Agent Market Category Filter Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a skill-market-style category statistics panel and synced category filtering to the agent market page.

**Architecture:** Keep the existing single-file prototype structure and extend the current agent market data flow instead of extracting a shared market framework. Mirror the skill market's category-panel interaction while preserving the agent market's existing card layout, detail drawer, and footer logic.

**Tech Stack:** Static HTML, scoped CSS, in-page vanilla JavaScript, local verification with Node string checks

---

### Task 1: Add regression coverage for required markup and hooks

**Files:**
- Create: `C:\Users\Administrator\Desktop\原型\V0.3-标签版\verify-agent-market-category-filter.js`
- Modify: `C:\Users\Administrator\Desktop\原型\V0.3-标签版\智能平台与YonClaw融合新原型V260521.html`

- [ ] **Step 1: Write the failing verification script**

Add a Node script that asserts the agent market contains:

- `id="agentMarketCategoryList"`
- `class="agent-market-body"`
- `function syncAgentMarketCategoryCounts()`
- a click handler for `agentMarketCategoryList`

- [ ] **Step 2: Run script to verify it fails**

Run: `node verify-agent-market-category-filter.js`
Expected: non-zero exit with at least one missing requirement

- [ ] **Step 3: Implement the missing markup and hooks**

Update the prototype page so the script can find the required structure and functions.

- [ ] **Step 4: Run script to verify it passes**

Run: `node verify-agent-market-category-filter.js`
Expected: `agent market category filter checks passed`

### Task 2: Add agent market category panel structure and styling

**Files:**
- Modify: `C:\Users\Administrator\Desktop\原型\V0.3-标签版\智能平台与YonClaw融合新原型V260521.html`

- [ ] **Step 1: Wrap the agent market content body into a two-column layout**
- [ ] **Step 2: Add the left category panel with initial category buttons**
- [ ] **Step 3: Add scoped `agent-market-category-*` CSS matching the skill market interaction style**

### Task 3: Extend agent market filtering logic

**Files:**
- Modify: `C:\Users\Administrator\Desktop\原型\V0.3-标签版\智能平台与YonClaw融合新原型V260521.html`
- Test: `C:\Users\Administrator\Desktop\原型\V0.3-标签版\verify-agent-market-category-filter.js`

- [ ] **Step 1: Add helpers to read category buttons and sync active state**
- [ ] **Step 2: Add category-count refresh based on current card data**
- [ ] **Step 3: Update `applyAgentMarketFilters()` to sync active state and keep detail-closing behavior**
- [ ] **Step 4: Bind category list click events and refresh counts after status changes**

### Task 4: Verify the final page contract

**Files:**
- Test: `C:\Users\Administrator\Desktop\原型\V0.3-标签版\verify-agent-market-category-filter.js`

- [ ] **Step 1: Run the verification script**

Run: `node verify-agent-market-category-filter.js`
Expected: `agent market category filter checks passed`

- [ ] **Step 2: Sanity-check no placeholder text**

Run: `rg -n "TODO|TBD|待定" "C:\Users\Administrator\Desktop\原型\V0.3-标签版\智能平台与YonClaw融合新原型V260521.html"`
Expected: no new placeholder lines related to this feature
