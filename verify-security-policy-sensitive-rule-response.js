const fs = require("fs");
const path = require("path");

const htmlFile = fs.readdirSync(process.cwd()).find((name) => name.endsWith(".html") && !name.endsWith(".bak"));

if (!htmlFile) {
  console.error("FAIL: No target HTML file found.");
  process.exit(1);
}

async function openRuleStep(page) {
  await page.evaluate(() => {
    if (typeof window.__openSecurityPolicy === "function") window.__openSecurityPolicy();
  });
  await page.waitForSelector("#securityPolicyPage.active");
  await page.waitForSelector(".security-policy-rule-nav-item");
}

async function readSaveState(page) {
  return page.evaluate(() => ({
    notice: document.querySelector(".security-policy-editor-notice")?.textContent?.replace(/\s+/g, " ").trim() || "",
    versionBadge: document.getElementById("securityPolicyVersionBadge")?.textContent?.replace(/\s+/g, " ").trim() || "",
    locationRuleChecked: !!Array.from(document.querySelectorAll(".security-policy-rule-item")).find((row) =>
      row.querySelector(".security-policy-rule-item-copy strong")?.textContent?.trim() === "禁止获取位置信息"
    )?.querySelector('input[type="checkbox"]')?.checked
  }));
}

(async () => {
  const { chromium } = require("playwright");
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1680, height: 1200 } });
  const fileUrl = "file:///" + path.join(process.cwd(), htmlFile).replace(/\\/g, "/");

  await page.goto(fileUrl);
  await openRuleStep(page);
  const initialVersionBadge = (await page.locator("#securityPolicyVersionBadge").textContent())?.replace(/\s+/g, " ").trim() || "";

  await page.locator(".security-policy-rule-item").filter({ hasText: "禁止获取位置信息" }).locator(".staff-config-toggle").click();
  await page.waitForTimeout(100);
  await page.locator('[data-rule-action="save-publish"]').click();
  await page.waitForTimeout(300);

  const savedState = await readSaveState(page);
  await browser.close();

  if (!savedState.notice.includes("已保存并下发 YonClaw")) {
    console.error(`FAIL: Expected save notice after publish, got "${savedState.notice}".`);
    process.exit(1);
  }

  if (savedState.versionBadge === initialVersionBadge) {
    console.error(`FAIL: Expected version badge to change after save-and-publish, got "${savedState.versionBadge}".`);
    process.exit(1);
  }

  if (savedState.locationRuleChecked) {
    console.error("FAIL: Expected the location rule to stay disabled after save-and-publish.");
    process.exit(1);
  }

  console.log("Security policy save-and-publish flow passed.");
})().catch((error) => {
  console.error("FAIL:", error && error.stack ? error.stack : String(error));
  process.exit(1);
});
