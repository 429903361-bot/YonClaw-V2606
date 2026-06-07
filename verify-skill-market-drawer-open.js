const fs = require("fs");
const path = require("path");

const htmlFile = fs.readdirSync(__dirname).find((name) => name.endsWith(".html") && !name.endsWith(".bak"));

if (!htmlFile) {
  console.error("FAIL: No target HTML file found.");
  process.exit(1);
}

(async () => {
  const { chromium } = require("playwright");
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1600, height: 1000 } });
  const fileUrl = "file:///" + path.join(__dirname, htmlFile).replace(/\\/g, "/");

  await page.goto(fileUrl);
  await page.evaluate(() => {
    if (typeof showSkillMarketPage === "function") showSkillMarketPage();
  });
  await page.locator('[data-skill-market-action="detail"]').first().click();

  const state = await page.evaluate(() => {
    const panel = document.getElementById("skillMarketDetailPanel");
    const title = document.getElementById("skillMarketDetailTitle")?.textContent?.trim() || "";
    const bodyText = document.getElementById("skillMarketDetailBody")?.textContent || "";
    return {
      active: panel?.classList.contains("active") || false,
      ariaHidden: panel?.getAttribute("aria-hidden"),
      title,
      hasProductLine: bodyText.includes("产品线"),
      hasMinVersion: bodyText.includes("最低支持版本"),
      hasServerAddress: bodyText.includes("配置服务器地址"),
      hasAuLabel: bodyText.includes("AU信息配置") || bodyText.includes("智能工作任务") || bodyText.includes("计量说明") || bodyText.includes("AU（AU点数）")
    };
  });

  await browser.close();

  if (!state.active || state.ariaHidden !== "false") {
    console.error("FAIL: Skill market drawer did not open.");
    process.exit(1);
  }

  if (!state.title) {
    console.error("FAIL: Skill market drawer title is empty.");
    process.exit(1);
  }

  if (!state.hasProductLine || !state.hasMinVersion || !state.hasServerAddress) {
    console.error("FAIL: Skill market drawer is missing expected create-skill fields.");
    process.exit(1);
  }

  if (state.hasAuLabel) {
    console.error("FAIL: Skill market drawer should not show AU configuration fields.");
    process.exit(1);
  }

  console.log("Skill market drawer interaction passed.");
})();
