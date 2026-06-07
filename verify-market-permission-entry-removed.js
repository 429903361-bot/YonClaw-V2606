const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");

const htmlFile = fs.readdirSync(process.cwd()).find((name) => name.endsWith(".html") && name.includes("YonClaw") && !name.endsWith(".bak"));

if (!htmlFile) {
  console.error("FAIL: No target HTML file found.");
  process.exit(1);
}

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1920, height: 1000 } });
  const fileUrl = `file:///${encodeURI(path.resolve(htmlFile).replace(/\\/g, "/"))}`;

  await page.goto(fileUrl);

  const collectCardActions = async (pageName, selector, showPageFn) => {
    await page.evaluate((fnName) => {
      if (typeof window[fnName] === "function") window[fnName]();
      window.scrollTo(0, 360);
    }, showPageFn);
    await page.waitForTimeout(200);

    return page.evaluate(({ pageName, selector }) => {
      return Array.from(document.querySelectorAll(selector))
        .filter((card) => !card.hidden)
        .map((card) => {
          const buttons = Array.from(card.querySelectorAll("button"));
          return {
            pageName,
            name: card.dataset.marketName || card.dataset.skillMarketName || card.querySelector("h3")?.textContent?.trim() || "",
            buttonTexts: buttons.map((button) => button.textContent.trim()),
            buttonActions: buttons.map((button) => button.dataset.marketAction || button.dataset.skillMarketAction || "")
          };
        });
    }, { pageName, selector });
  };

  const agentCards = await collectCardActions("智能体市场", "#agentMarketGrid .agent-market-card", "showAgentMarketPage");
  const skillCards = await collectCardActions("技能市场", "#skillMarketGrid .skill-market-card", "showSkillMarketPage");

  await browser.close();

  const cards = [...agentCards, ...skillCards];
  if (!cards.length) {
    console.error("FAIL: No market cards found for verification.");
    process.exit(1);
  }

  const failures = cards.filter((card) => card.buttonTexts.includes("设置权限") || card.buttonActions.includes("permission"));

  if (failures.length) {
    failures.forEach((card) => {
      console.error(`FAIL: ${card.pageName} card "${card.name}" still shows permission action: ${card.buttonTexts.join(" / ")}`);
    });
    process.exit(1);
  }

  console.log("Market cards no longer show permission actions.");
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
