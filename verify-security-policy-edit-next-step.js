const fs = require("fs");
const path = require("path");

const htmlFile = fs.readdirSync(process.cwd()).find((name) => name.endsWith(".html") && !name.endsWith(".bak"));

if (!htmlFile) {
  console.error("FAIL: No target HTML file found.");
  process.exit(1);
}

async function openSecurityPolicy(page) {
  await page.evaluate(() => {
    if (typeof window.__openSecurityPolicy === "function") window.__openSecurityPolicy();
  });
  await page.waitForSelector("#securityPolicyPage.active");
}

async function readRuleShellState(page) {
  return page.evaluate(() => {
    const visibleTexts = (selector) => Array.from(document.querySelectorAll(selector))
      .filter((node) => !node.hidden && window.getComputedStyle(node).display !== "none")
      .map((node) => node.textContent.replace(/\s+/g, " ").trim());
    return {
      stepLabels: visibleTexts("#securityPolicyRuleView .security-policy-rule-step"),
      footerButtons: visibleTexts("#securityPolicyRuleView .security-policy-rule-footer-btn"),
      createVisible: !document.getElementById("securityPolicyCreateView")?.hidden,
      publishVisible: !document.getElementById("securityPolicyPublishView")?.hidden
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

  const ruleState = await readRuleShellState(page);
  const expectedButtons = ["取消", "保存并下发YonClaw"];

  if (ruleState.stepLabels.length) {
    console.error(`FAIL: Expected the simplified rule page to hide other steps, got ${JSON.stringify(ruleState.stepLabels)}.`);
    process.exit(1);
  }

  if (JSON.stringify(ruleState.footerButtons) !== JSON.stringify(expectedButtons)) {
    console.error(`FAIL: Expected footer buttons ${JSON.stringify(expectedButtons)}, got ${JSON.stringify(ruleState.footerButtons)}.`);
    process.exit(1);
  }

  if (ruleState.createVisible || ruleState.publishVisible) {
    console.error(`FAIL: Expected the create/publish steps to stay hidden, got ${JSON.stringify(ruleState)}.`);
    process.exit(1);
  }

  await page.locator('[data-rule-action="cancel"]').click();
  await page.waitForTimeout(120);

  const pageStillActive = await page.evaluate(() => {
    const securityPolicyPage = document.getElementById("securityPolicyPage");
    return !!securityPolicyPage && securityPolicyPage.classList.contains("active") && !securityPolicyPage.hidden;
  });

  await browser.close();

  if (pageStillActive) {
    console.error("FAIL: Cancel should exit the simplified security policy page.");
    process.exit(1);
  }

  console.log("Security policy simplified footer flow passed.");
})().catch((error) => {
  console.error("FAIL:", error && error.stack ? error.stack : String(error));
  process.exit(1);
});
