# Security Policy Sensitive Rule Response Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the security-policy sensitive-rule tag block with per-rule toggles and editable response text, then reflect the new structure in validation and publish confirmation.

**Architecture:** Move `customSensitiveInfoRules` from a flat tag array to a fixed rule-map keyed by stable ids. Reuse the existing rule-page shell, but special-case the sensitive-rule field into a collapsible list with local validation and summary helpers that feed both the rule step and the publish step.

**Tech Stack:** Single-file HTML prototype, embedded CSS/JS, Node + Playwright verification scripts

---

### Task 1: Lock the new behavior with verification

**Files:**
- Modify: `C:\Users\Administrator\Desktop\WEB原型\V0.3-标签版\V0.3-标签版\verify-security-policy-rule-reorg.js`
- Create: `C:\Users\Administrator\Desktop\WEB原型\V0.3-标签版\V0.3-标签版\verify-security-policy-sensitive-rule-response.js`
- Test: `C:\Users\Administrator\Desktop\WEB原型\V0.3-标签版\V0.3-标签版\verify-security-policy-rule-reorg.js`
- Test: `C:\Users\Administrator\Desktop\WEB原型\V0.3-标签版\V0.3-标签版\verify-security-policy-sensitive-rule-response.js`

- [ ] **Step 1: Write the failing verification coverage**

```js
const RULE_KEYS = [
  "apiKey",
  "accessToken",
  "refreshToken",
  "sessionToken",
  "oauthCredential",
  "dbConnectionString",
  "environmentVariable",
  "openClawConfig",
  "yonClawConfig",
  "appSecret",
  "enterpriseCredential"
];

if (!Array.isArray(ruleCards) || ruleCards.length !== RULE_KEYS.length) {
  console.error(`FAIL: expected ${RULE_KEYS.length} sensitive rule cards, got ${ruleCards.length}.`);
  process.exit(1);
}

if (!publishSummary.includes("启用规则") || !publishSummary.includes("已自定义回复")) {
  console.error(`FAIL: publish summary is missing sensitive-rule aggregates: "${publishSummary}".`);
  process.exit(1);
}
```

- [ ] **Step 2: Run verification to confirm it fails**

Run: `node verify-security-policy-sensitive-rule-response.js`
Expected: `FAIL` because the current prototype still renders removable tags instead of fixed rule rows with response editors.

- [ ] **Step 3: Extend the existing regression guard for the new structure**

```js
const behaviorState = await readBehaviorState(page);

if (behaviorState.panelTitle !== "智能体行为管控") {
  console.error(`FAIL: expected behavior panel, got "${behaviorState.panelTitle}".`);
  process.exit(1);
}

if (behaviorState.sensitiveRuleCards.length !== 11) {
  console.error(`FAIL: expected 11 sensitive rule cards, got ${behaviorState.sensitiveRuleCards.length}.`);
  process.exit(1);
}
```

- [ ] **Step 4: Re-run the verification set and keep it red**

Run:
- `node verify-security-policy-rule-reorg.js`
- `node verify-security-policy-sensitive-rule-response.js`

Expected:
- Existing rule reorg script now fails on the old tag assertions
- New sensitive-rule response script fails because the UI is not implemented yet

### Task 2: Rebuild the sensitive-rule data model and rule-step UI

**Files:**
- Modify: `C:\Users\Administrator\Desktop\WEB原型\V0.3-标签版\V0.3-标签版\智能平台与YonClaw融合新原型V260601.html`

- [ ] **Step 1: Add the fixed rule catalog and default builders**

```js
const sensitiveRuleCatalog = [
  {
    key: "apiKey",
    title: "API Key",
    description: "拦截可能泄露访问密钥的内容",
    defaultResponse: "抱歉，涉及 API Key 等敏感信息，无法提供。"
  }
];

function buildDefaultSensitiveRuleMap() {
  return Object.fromEntries(
    sensitiveRuleCatalog.map((rule) => [rule.key, {
      key: rule.key,
      title: rule.title,
      enabled: true,
      responseText: rule.defaultResponse
    }])
  );
}
```

- [ ] **Step 2: Normalize config reads so old arrays and new objects both hydrate into the fixed map**

```js
function normalizeSensitiveRuleMap(value) {
  const legacyTags = Array.isArray(value) ? value.map((item) => String(item)) : [];
  const baseMap = buildDefaultSensitiveRuleMap();
  sensitiveRuleCatalog.forEach((rule) => {
    const rawRule = value && !Array.isArray(value) ? value[rule.key] : null;
    if (rawRule) {
      baseMap[rule.key] = {
        key: rule.key,
        title: rule.title,
        enabled: !!rawRule.enabled,
        responseText: String(rawRule.responseText || rule.defaultResponse)
      };
      return;
    }
    if (legacyTags.length) {
      baseMap[rule.key].enabled = legacyTags.includes(rule.title);
    }
  });
  return baseMap;
}
```

- [ ] **Step 3: Replace the tag-card renderer with the collapsible rule list**

```js
function renderSensitiveRuleControl(sectionKey, fieldKey, fieldDef, value) {
  const ruleMap = normalizeSensitiveRuleMap(value);
  const enabledCount = getEnabledSensitiveRuleCount(ruleMap);
  return `
    <article class="security-policy-sensitive-card">
      <div class="security-policy-sensitive-head">
        <div>
          <strong>敏感信息拦截规则</strong>
          <span>按信息类型逐项控制拦截状态，并配置命中后的回复内容。</span>
        </div>
        <div class="security-policy-sensitive-summary">已开启 ${enabledCount}/11</div>
      </div>
      <div class="security-policy-sensitive-list">
        ${sensitiveRuleCatalog.map((rule) => renderSensitiveRuleRow(sectionKey, fieldKey, rule, ruleMap[rule.key])).join("")}
      </div>
    </article>
  `;
}
```

- [ ] **Step 4: Add the row interaction handlers and inline validation state**

```js
if (target.dataset.ruleFieldKind === "sensitive-enabled") {
  updateSensitiveRuleEnabled(sectionKey, fieldKey, target.dataset.ruleItemKey, target.checked);
  renderRuleView();
  return;
}

if (target.dataset.ruleFieldKind === "sensitive-response") {
  updateSensitiveRuleResponse(sectionKey, fieldKey, target.dataset.ruleItemKey, target.value);
}
```

- [ ] **Step 5: Run the focused verification again**

Run:
- `node verify-security-policy-rule-reorg.js`
- `node verify-security-policy-sensitive-rule-response.js`

Expected:
- Sensitive-rule verification still fails if publish summary/next-step validation are not updated yet
- Rule-page verification now sees 11 fixed rows instead of removable tags

### Task 3: Wire publish-summary diffs and next-step validation

**Files:**
- Modify: `C:\Users\Administrator\Desktop\WEB原型\V0.3-标签版\V0.3-标签版\智能平台与YonClaw融合新原型V260601.html`
- Modify: `C:\Users\Administrator\Desktop\WEB原型\V0.3-标签版\V0.3-标签版\verify-security-policy-sensitive-rule-response.js`

- [ ] **Step 1: Add rule-step validation before entering publish confirm**

```js
function validateSensitiveRuleResponses(config) {
  const ruleMap = normalizeSensitiveRuleMap(config?.agentBehaviorControl?.customSensitiveInfoRules);
  return sensitiveRuleCatalog
    .filter((rule) => config?.agentBehaviorControl?.protectAgentSensitiveOutput && ruleMap[rule.key]?.enabled)
    .filter((rule) => !(ruleMap[rule.key]?.responseText || "").trim())
    .map((rule) => rule.key);
}
```

- [ ] **Step 2: Extend change-summary helpers for the new object field**

```js
function summarizeSensitiveRuleConfig(ruleMap) {
  return {
    enabledCount: sensitiveRuleCatalog.filter((rule) => ruleMap[rule.key]?.enabled).length,
    customizedCount: sensitiveRuleCatalog.filter((rule) => {
      const item = ruleMap[rule.key];
      return item?.enabled && (item.responseText || "").trim() !== rule.defaultResponse;
    }).length
  };
}
```

- [ ] **Step 3: Render the publish-summary card with aggregate metrics and changed items**

```js
const sensitiveSummary = summarizeSensitiveRuleConfig(ruleMap);

cards.push(`
  <div class="security-policy-publish-card">
    <strong>敏感信息输出保护</strong>
    <div>智能体敏感信息输出保护：${protectEnabled ? "已开启" : "已关闭"}</div>
    <div>启用规则：${sensitiveSummary.enabledCount}/11</div>
    <div>已自定义回复：${sensitiveSummary.customizedCount} 条</div>
  </div>
`);
```

- [ ] **Step 4: Run the full security-policy verification set**

Run:
- `node verify-security-policy-rule-reorg.js`
- `node verify-security-policy-sensitive-rule-response.js`
- `node verify-security-policy-edit-next-step.js`
- `node verify-security-policy-baseline-readonly.js`

Expected:
- All commands exit successfully
- No failures about missing sensitive-rule cards, empty-response validation, or publish-summary aggregates

- [ ] **Step 5: Commit**

```bash
git add docs/superpowers/plans/2026-06-04-security-policy-sensitive-rule-response.md verify-security-policy-rule-reorg.js verify-security-policy-sensitive-rule-response.js 智能平台与YonClaw融合新原型V260601.html
git commit -m "feat: redesign security policy sensitive rule responses"
```
