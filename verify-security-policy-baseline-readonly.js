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

async function readBaselineState(page) {
  return page.evaluate(() => {
    const visibleTabs = Array.from(document.querySelectorAll("#securityPolicyPage .tab-strip .work-tab"))
      .filter((node) => !node.hidden && window.getComputedStyle(node).display !== "none")
      .map((node) => node.textContent.replace(/\s+/g, " ").trim());
    return {
      headline: document.getElementById("securityPolicyTitle")?.textContent?.trim() || "",
      scopeBadge: document.getElementById("securityPolicyScopeBadge")?.textContent?.replace(/\s+/g, " ").trim() || "",
      ruleVisible: !document.getElementById("securityPolicyRuleView")?.hidden,
      createVisible: !document.getElementById("securityPolicyCreateView")?.hidden,
      visibleTabs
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
  const state = await readBaselineState(page);

  await browser.close();

  if (state.headline !== "全员基线策略") {
    console.error(`FAIL: Expected direct baseline headline, got "${state.headline}".`);
    process.exit(1);
  }

  if (state.scopeBadge !== "生效范围：全员可见") {
    console.error(`FAIL: Expected the baseline scope to stay fixed for all users, got "${state.scopeBadge}".`);
    process.exit(1);
  }

  if (!state.ruleVisible || state.createVisible) {
    console.error(`FAIL: Expected only the baseline rule page to be visible, got ${JSON.stringify(state)}.`);
    process.exit(1);
  }

  if (state.visibleTabs.length !== 1) {
    console.error(`FAIL: Expected a single visible tab for the simplified baseline page, got ${JSON.stringify(state.visibleTabs)}.`);
    process.exit(1);
  }

  console.log("Security policy baseline direct page passed.");
})().catch((error) => {
  console.error("FAIL:", error && error.stack ? error.stack : String(error));
  process.exit(1);
});
