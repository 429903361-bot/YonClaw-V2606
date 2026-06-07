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
  await page.evaluate(() => {
    if (typeof showAgentMarketPage === "function") showAgentMarketPage();
    window.scrollTo(0, 360);
  });
  await page.waitForTimeout(200);

  const cards = await page.evaluate(() => {
    return Array.from(document.querySelectorAll("#agentMarketGrid .agent-market-card"))
      .filter((card) => !card.hidden)
      .map((card) => {
        const actions = card.querySelector(".agent-market-actions");
        const buttons = Array.from(actions?.querySelectorAll("button") || []);
        const rowPositions = [...new Set(buttons.map((button) => Math.round(button.getBoundingClientRect().top)))];
        return {
          name: card.dataset.marketName || "",
          source: card.dataset.marketSource || "",
          buttonCount: buttons.length,
          rowCount: rowPositions.length,
          buttonTexts: buttons.map((button) => button.textContent.trim())
        };
      });
  });

  await browser.close();

  const failures = cards.filter((card) => card.source === "preset" && card.buttonCount > 3 && card.rowCount > 1);
  if (failures.length) {
    failures.forEach((card) => {
      console.error(`FAIL: ${card.name} has ${card.buttonCount} actions split across ${card.rowCount} rows: ${card.buttonTexts.join(" / ")}`);
    });
    process.exit(1);
  }

  console.log("Agent market actions stay on a single row.");
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
