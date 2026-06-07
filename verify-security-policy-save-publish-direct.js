const fs = require("fs");

const htmlFile = fs.readdirSync(process.cwd()).find((name) => name.endsWith(".html") && name.includes("YonClaw") && !name.endsWith(".bak"));

if (!htmlFile) {
  console.error("FAIL: No target HTML file found.");
  process.exit(1);
}

const html = fs.readFileSync(htmlFile, "utf8");

if (!html.includes('id="securityPolicyPublishModalLayer"')) {
  console.error("FAIL: Expected the existing security policy publish modal markup to remain available.");
  process.exit(1);
}

if (/function openRuleSavePublishConfirmModal\(\)/.test(html)) {
  console.error("FAIL: Rule-page save-publish flow should no longer use a dedicated confirmation-modal opener.");
  process.exit(1);
}

if (!/if \(action === "save-publish"\)\s*\{\s*confirmRuleSavePublish\(\);\s*return;\s*\}/.test(html)) {
  console.error('FAIL: Expected "save-publish" to publish directly without opening a confirmation modal.');
  process.exit(1);
}

if (/请谨慎操作，确认无误后在下方点击“确认下发”后再执行下发。/.test(html)) {
  console.error("FAIL: Direct publish flow should not keep the extra warning copy in the modal.");
  process.exit(1);
}

console.log("Security policy direct save-publish verification passed.");
