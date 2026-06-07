const fs = require("fs");
const path = require("path");

const htmlFile = fs.readdirSync(process.cwd()).find((name) => name.endsWith(".html") && !name.endsWith(".bak"));

if (!htmlFile) {
  console.error("FAIL: No target HTML file found.");
  process.exit(1);
}

async function openSecurityPolicy(page) {
  await page.evaluate(() => {
    const entry = document.getElementById("openSecurityPolicy");
    if (!entry) throw new Error("missing #openSecurityPolicy");
    entry.click();
  });
  await page.waitForSelector("#securityPolicyPage.active");
}

async function readSecurityPolicyState(page) {
  return page.evaluate(() => {
    const isVisible = (node) => !!node && !node.hidden && window.getComputedStyle(node).display !== "none";
    const workTabs = Array.from(document.querySelectorAll("#securityPolicyPage .tab-strip .work-tab"))
      .filter((node) => isVisible(node))
      .map((node) => node.textContent.replace(/\s+/g, " ").trim());
    const footerButtons = Array.from(document.querySelectorAll("#securityPolicyRuleView .security-policy-rule-footer-btn"))
      .filter((node) => isVisible(node))
      .map((node) => node.textContent.replace(/\s+/g, " ").trim());
    const stepLabels = Array.from(document.querySelectorAll("#securityPolicyRuleView .security-policy-rule-step"))
      .filter((node) => isVisible(node))
      .map((node) => node.textContent.replace(/\s+/g, " ").trim());
    return {
      headline: document.getElementById("securityPolicyTitle")?.textContent?.trim() || "",
      ruleVisible: isVisible(document.getElementById("securityPolicyRuleView")),
      centerVisible: isVisible(document.getElementById("securityPolicyCenterView")),
      createVisible: isVisible(document.getElementById("securityPolicyCreateView")),
      publishVisible: isVisible(document.getElementById("securityPolicyPublishView")),
      editorVisible: isVisible(document.getElementById("securityPolicyEditorView")),
      clientsVisible: isVisible(document.getElementById("securityPolicyClientsView")),
      workTabs,
      stepLabels,
      footerButtons
    };
  });
}

(async () => {
  const { chromium } = require("playwright");
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1600, height: 1100 } });
  const fileUrl = "file:///" + path.join(process.cwd(), htmlFile).replace(/\\/g, "/");

  await page.goto(fileUrl);
  await openSecurityPolicy(page);

  const state = await readSecurityPolicyState(page);
  await browser.close();

  if (!state.ruleVisible) {
    console.error(`FAIL: Security policy entry should open the rule page directly, got ${JSON.stringify(state)}.`);
    process.exit(1);
  }

  if (state.headline !== "全员基线策略") {
    console.error(`FAIL: Security policy entry should target the baseline policy, got headline "${state.headline}".`);
    process.exit(1);
  }

  if (state.centerVisible || state.createVisible || state.publishVisible || state.editorVisible || state.clientsVisible) {
    console.error(`FAIL: Only the rule page should remain visible, got ${JSON.stringify(state)}.`);
    process.exit(1);
  }

  if (state.workTabs.length !== 1) {
    console.error(`FAIL: Only one security policy tab should be visible, got ${JSON.stringify(state.workTabs)}.`);
    process.exit(1);
  }

  if (state.stepLabels.length) {
    console.error(`FAIL: The direct rule page should not render other step tabs, got ${JSON.stringify(state.stepLabels)}.`);
    process.exit(1);
  }

  const expectedButtons = ["取消", "保存并下发YonClaw"];
  if (JSON.stringify(state.footerButtons) !== JSON.stringify(expectedButtons)) {
    console.error(`FAIL: Expected footer buttons ${JSON.stringify(expectedButtons)}, got ${JSON.stringify(state.footerButtons)}.`);
    process.exit(1);
  }

  console.log("Security policy direct rule page passed.");
})().catch((error) => {
  console.error("FAIL:", error && error.stack ? error.stack : String(error));
  process.exit(1);
});
