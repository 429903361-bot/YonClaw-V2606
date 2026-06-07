# Market Publish Dialog Simplification Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Simplify agent and skill market publish flows into a single-page dialog with update mode and visibility scope, and remove the market permission action buttons.

**Architecture:** Reuse the existing collaborator modal shell, but introduce a market publish-only mode that hides collaborator management and the old two-step transition. Keep the existing access-scope state model, and only inline the access picker when the user chooses authorized visibility.

**Tech Stack:** Static HTML, CSS, vanilla JavaScript, Playwright-based verification scripts

---

### Task 1: Update verification scripts first

**Files:**
- Modify: `verify-market-publish-permission-flow.js`
- Modify: `verify-agent-market-preset-edit.js`
- Modify: `verify-skill-market-market-alignment.js`

- [ ] **Step 1: Write the failing test expectations**

Update the scripts so they assert:

- market cards no longer expose `permission`
- publish opens a single-page modal
- publish button text is directly `上架`
- default visibility is `全员可见`
- authorized visibility can persist a scoped selection

- [ ] **Step 2: Run tests to verify they fail**

Run:

```powershell
$env:NODE_PATH="$env:LOCALAPPDATA\npm-cache\_npx\e41f203b7505f1fb\node_modules"; node verify-market-publish-permission-flow.js
$env:NODE_PATH="$env:LOCALAPPDATA\npm-cache\_npx\e41f203b7505f1fb\node_modules"; node verify-agent-market-preset-edit.js
$env:NODE_PATH="$env:LOCALAPPDATA\npm-cache\_npx\e41f203b7505f1fb\node_modules"; node verify-skill-market-market-alignment.js
```

Expected: failures mentioning stale permission buttons or stale multi-step publish flow.

### Task 2: Add market publish-only modal mode

**Files:**
- Modify: `智能平台与YonClaw融合新原型V260601.html`

- [ ] **Step 1: Add modal markup for visibility mode controls**

Extend the existing publish pane with:

- visibility radio controls
- a scope summary area
- an inline access picker region that is only shown for authorized visibility

- [ ] **Step 2: Run the failing tests again**

Run the same commands from Task 1.

Expected: tests still fail, now because behavior is not wired yet.

- [ ] **Step 3: Implement minimal publish-only modal state**

Add JavaScript state and CSS classes so market publish actions:

- open directly into single-page publish mode
- skip `下一步 / 返回上一步`
- default to `全员可见`
- reveal the inline access picker only when `授权可见` is selected

- [ ] **Step 4: Run targeted tests**

Run:

```powershell
$env:NODE_PATH="$env:LOCALAPPDATA\npm-cache\_npx\e41f203b7505f1fb\node_modules"; node verify-market-publish-permission-flow.js
```

Expected: pass or fail only on remaining market-specific action wiring.

### Task 3: Remove market permission actions and wire save behavior

**Files:**
- Modify: `智能平台与YonClaw融合新原型V260601.html`
- Modify: `verify-agent-market-preset-edit.js`
- Modify: `verify-skill-market-market-alignment.js`

- [ ] **Step 1: Remove permission buttons from market card action renderers**

Update agent and skill market card action generation so no card renders a standalone permission button.

- [ ] **Step 2: Save update mode and visibility in one publish action**

Ensure publish save:

- updates status to `up`
- persists update mode
- persists `accessScopeState`
- refreshes detail drawers and filtered market views

- [ ] **Step 3: Make config-page “保存并上架” reuse the same single-page mode**

Keep the config page open until the single-page publish dialog completes, then return to market.

- [ ] **Step 4: Run all targeted tests**

Run:

```powershell
$env:NODE_PATH="$env:LOCALAPPDATA\npm-cache\_npx\e41f203b7505f1fb\node_modules"; node verify-market-publish-permission-flow.js
$env:NODE_PATH="$env:LOCALAPPDATA\npm-cache\_npx\e41f203b7505f1fb\node_modules"; node verify-agent-market-preset-edit.js
$env:NODE_PATH="$env:LOCALAPPDATA\npm-cache\_npx\e41f203b7505f1fb\node_modules"; node verify-skill-market-market-alignment.js
```

Expected: all three pass.

### Task 4: Final regression confirmation

**Files:**
- Modify: `智能平台与YonClaw融合新原型V260601.html` if needed

- [ ] **Step 1: Re-check down/offline behavior**

Confirm the existing downflow scripts still work or that adjacent publish assertions remain green.

- [ ] **Step 2: Run final regression commands**

Run:

```powershell
$env:NODE_PATH="$env:LOCALAPPDATA\npm-cache\_npx\e41f203b7505f1fb\node_modules"; node verify-market-publish-permission-flow.js
$env:NODE_PATH="$env:LOCALAPPDATA\npm-cache\_npx\e41f203b7505f1fb\node_modules"; node verify-agent-market-preset-edit.js
$env:NODE_PATH="$env:LOCALAPPDATA\npm-cache\_npx\e41f203b7505f1fb\node_modules"; node verify-skill-market-market-alignment.js
```

Expected: each script prints a passing message and exits with code `0`.
