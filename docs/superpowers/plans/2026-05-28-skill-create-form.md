# Skill Create Form Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Update the skill creation modal so it removes `Slug` and `版本号`, adds required product-line multiselect and AU configuration fields, and changes the enterprise list column from `版本` to `最低支持版本`.

**Architecture:** Keep the work inside the existing single-file prototype `智能平台与YonClaw融合新原型V260521.html`. Update the modal markup and styles first, then wire the new state and validation into the existing publish handler so created rows render the selected product lines and minimum supported version consistently.

**Tech Stack:** Static HTML, CSS, vanilla JavaScript, Node.js verification script

---

### Task 1: Add a regression check for the approved form structure

**Files:**
- Create: `C:\Users\Administrator\Desktop\原型\V0.3-标签版\verify-skill-create-form.js`
- Test: `C:\Users\Administrator\Desktop\原型\V0.3-标签版\verify-skill-create-form.js`

- [ ] **Step 1: Write the failing test**

```js
const fs = require("fs");
const html = fs.readFileSync("智能平台与YonClaw融合新原型V260521.html", "utf8");

if (/id="cskSlug"/.test(html)) throw new Error("Slug field should be removed");
if (/id="cskVersion"/.test(html)) throw new Error("Version field should be removed");
if (!/id="cskProductLineMultiselect"/.test(html)) throw new Error("Product-line multiselect is missing");
if (!/id="cskAuTask"/.test(html)) throw new Error("AU task field is missing");
if (!/最低支持版本<\/div>/.test(html)) throw new Error("Enterprise list header was not updated");
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node verify-skill-create-form.js`
Expected: FAIL because the current modal still contains `cskSlug` / `cskVersion` and does not contain the new fields.

- [ ] **Step 3: Write minimal implementation**

```html
<!-- Remove the slug and version rows -->
<!-- Add cskProductLineMultiselect and AU fields -->
```

- [ ] **Step 4: Run test to verify it passes**

Run: `node verify-skill-create-form.js`
Expected: PASS with `Skill create form verification passed.`

### Task 2: Update the modal structure and styling

**Files:**
- Modify: `C:\Users\Administrator\Desktop\原型\V0.3-标签版\智能平台与YonClaw融合新原型V260521.html`
- Test: `C:\Users\Administrator\Desktop\原型\V0.3-标签版\verify-skill-create-form.js`

- [ ] **Step 1: Write the failing test**

```js
if (!/YB旗舰版/.test(html) || !/YB超级版/.test(html) || !/YS标准版/.test(html) || !/YS专业版/.test(html) || !/NCC/.test(html)) {
  throw new Error("Product-line options are incomplete");
}
if (!/id="cskAuDesc"/.test(html) || !/id="cskAuPoint"/.test(html)) {
  throw new Error("AU configuration fields are incomplete");
}
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node verify-skill-create-form.js`
Expected: FAIL because the current modal markup does not include the requested product-line or AU configuration fields.

- [ ] **Step 3: Write minimal implementation**

```html
<div class="csk-row">
  <div class="csk-label required">产品线</div>
  <div class="csk-field">
    <div class="csk-multiselect" id="cskProductLineMultiselect">...</div>
  </div>
</div>
<div class="csk-row">
  <div class="csk-label required">AU信息配置</div>
  <div class="csk-field">...</div>
</div>
```

- [ ] **Step 4: Run test to verify it passes**

Run: `node verify-skill-create-form.js`
Expected: PASS with the new field ids and product-line options present in the HTML.

### Task 3: Wire publish logic and enterprise list rendering

**Files:**
- Modify: `C:\Users\Administrator\Desktop\原型\V0.3-标签版\智能平台与YonClaw融合新原型V260521.html`
- Test: `C:\Users\Administrator\Desktop\原型\V0.3-标签版\verify-skill-create-form.js`

- [ ] **Step 1: Write the failing test**

```js
if (!/const selectedProductLines =/.test(html)) throw new Error("Publish logic does not collect product lines");
if (!/const auTask =/.test(html) || !/const auPoint =/.test(html)) throw new Error("Publish logic does not collect AU fields");
if (!/请填写带 \\* 的必填项/.test(html)) throw new Error("Required-field validation was lost");
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node verify-skill-create-form.js`
Expected: FAIL because the current publish handler still reads slug/version instead of product lines and AU configuration.

- [ ] **Step 3: Write minimal implementation**

```js
const selectedProductLines = getCreateSkillSelectedProductLines();
const auTask = cskAuTask.value.trim();
const auDesc = cskAuDesc.value.trim();
const auPoint = cskAuPoint.value.trim();
if (!selectedProductLines.length || !auTask || !auDesc || !auPoint) {
  alert("请填写带 * 的必填项");
  return;
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `node verify-skill-create-form.js`
Expected: PASS after publish logic reflects the new required fields and the enterprise list header reads `最低支持版本`.

### Task 4: Verify the modal interaction in a browser

**Files:**
- Modify: `C:\Users\Administrator\Desktop\原型\V0.3-标签版\智能平台与YonClaw融合新原型V260521.html`
- Test: `C:\Users\Administrator\Desktop\原型\V0.3-标签版\verify-skill-create-form.js`

- [ ] **Step 1: Write the failing test**

```text
Open the local HTML file, trigger the create-skill modal, and confirm the old fields are gone while the new ones are visible.
```

- [ ] **Step 2: Run test to verify it fails**

Run: a browser-based check against the unmodified page
Expected: the modal still shows `Slug` and `版本号`, so the visual check fails against the approved design.

- [ ] **Step 3: Write minimal implementation**

```text
No additional implementation if Tasks 2-3 already satisfy the browser check; otherwise fix the specific markup or script mismatch.
```

- [ ] **Step 4: Run test to verify it passes**

Run: browser-based verification plus `node verify-skill-create-form.js`
Expected: the modal shows the new fields, the enterprise list header is updated, and the script prints `Skill create form verification passed.`
