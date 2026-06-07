# Agent Market Authorized Service Info Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add authorized-only service info fields to the agent market publish dialog and change the default update mode to `强制更新`.

**Architecture:** Reuse the existing collaborator modal publish mode, but add an agent-market-only service info section that is conditionally rendered when `授权可见` is selected. Persist the service info in card datasets and merge it into the agent detail config so the dialog and detail drawer can both rehydrate the same state.

**Tech Stack:** Static HTML, CSS, vanilla JavaScript, Playwright verification scripts

---

### Task 1: Write the failing verification first

**Files:**
- Modify: `C:\Users\Administrator\Desktop\WEB原型\V0.3-标签版\V0.3-标签版\verify-market-publish-permission-flow.js`
- Modify: `C:\Users\Administrator\Desktop\WEB原型\V0.3-标签版\V0.3-标签版\verify-agent-market-preset-edit.js`

- [ ] **Step 1: Update the agent-market publish assertions**

Make the scripts expect:

- default update mode is `强制更新`
- agent publish shows an authorized-only service info form
- `适用身份范围` defaults to `普通员工`
- authorized publish is blocked until service info is complete
- successful publish persists the service info

- [ ] **Step 2: Run the verification scripts and confirm they fail**

Run:

```powershell
$env:NODE_PATH="$env:LOCALAPPDATA\npm-cache\_npx\e41f203b7505f1fb\node_modules"; node verify-market-publish-permission-flow.js
$env:NODE_PATH="$env:LOCALAPPDATA\npm-cache\_npx\e41f203b7505f1fb\node_modules"; node verify-agent-market-preset-edit.js
```

Expected: failures showing the page still defaults to `普通更新` and does not yet expose the required service info fields.

### Task 2: Add the authorized-only service info UI

**Files:**
- Modify: `C:\Users\Administrator\Desktop\WEB原型\V0.3-标签版\V0.3-标签版\智能平台与YonClaw融合新原型V260601.html`

- [ ] **Step 1: Extend the publish card markup**

Add an agent-market service info section with:

- service code input
- service name input
- application select
- identity-scope multiselect

- [ ] **Step 2: Add the supporting styles**

Style the authorized-only form so it matches the existing publish card and stays hidden while `全员可见` is selected.

- [ ] **Step 3: Run the agent-market verification again**

Run:

```powershell
$env:NODE_PATH="$env:LOCALAPPDATA\npm-cache\_npx\e41f203b7505f1fb\node_modules"; node verify-market-publish-permission-flow.js
```

Expected: the script still fails, but now on missing behavior or persistence rather than missing DOM.

### Task 3: Wire state, validation, and persistence

**Files:**
- Modify: `C:\Users\Administrator\Desktop\WEB原型\V0.3-标签版\V0.3-标签版\智能平台与YonClaw融合新原型V260601.html`

- [ ] **Step 1: Add service-info state helpers**

Implement helpers to:

- detect whether the current publish flow needs service info
- load saved service info from the target card
- collect current form values
- persist values back to the card dataset

- [ ] **Step 2: Change the default update mode for agent publish**

Ensure agent market publish defaults to `强制更新` unless the card already has a saved update mode.

- [ ] **Step 3: Validate authorized-only requirements**

Before publish succeeds, require:

- at least one selected access-scope entry
- non-empty service code
- non-empty service name
- selected application
- at least one identity-scope value

- [ ] **Step 4: Surface saved service info in the detail drawer**

Merge saved service info into the agent detail config and render it in a read-only section.

- [ ] **Step 5: Run the targeted verification scripts**

Run:

```powershell
$env:NODE_PATH="$env:LOCALAPPDATA\npm-cache\_npx\e41f203b7505f1fb\node_modules"; node verify-market-publish-permission-flow.js
$env:NODE_PATH="$env:LOCALAPPDATA\npm-cache\_npx\e41f203b7505f1fb\node_modules"; node verify-agent-market-preset-edit.js
```

Expected: both scripts pass.

### Task 4: Final regression confirmation

**Files:**
- Modify: `C:\Users\Administrator\Desktop\WEB原型\V0.3-标签版\V0.3-标签版\智能平台与YonClaw融合新原型V260601.html` if needed

- [ ] **Step 1: Re-run the skill-market publish regression**

Run:

```powershell
$env:NODE_PATH="$env:LOCALAPPDATA\npm-cache\_npx\e41f203b7505f1fb\node_modules"; node verify-skill-market-market-alignment.js
```

Expected: pass, confirming the agent-market-specific service form did not regress the shared skill-market flow.
