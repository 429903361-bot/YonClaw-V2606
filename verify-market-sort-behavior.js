const fs = require("fs");
const path = require("path");

const htmlFile = fs.readdirSync(process.cwd()).find((name) => name.endsWith(".html") && !name.endsWith(".bak"));

if (!htmlFile) {
  console.error("FAIL: No target HTML file found.");
  process.exit(1);
}

(async () => {
  const { chromium } = require("playwright");
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1600, height: 1000 } });
  const fileUrl = "file:///" + path.join(process.cwd(), htmlFile).replace(/\\/g, "/");

  const getVisibleAgentCards = async () => page.evaluate(() => {
    return Array.from(document.querySelectorAll("#agentMarketGrid [data-market-card]"))
      .filter((card) => !card.hidden)
      .map((card) => ({
        created: card.dataset.marketCreated || "",
        usage: card.dataset.marketUsage || "",
        source: card.dataset.marketSource || ""
      }));
  });

  const getVisibleSkillCards = async () => page.evaluate(() => {
    return Array.from(document.querySelectorAll("#skillMarketGrid [data-skill-market-card]"))
      .filter((card) => !card.hidden)
      .map((card) => ({
        newest: card.dataset.skillMarketNewest || "",
        usage: card.dataset.skillMarketUsage || "",
        source: card.dataset.skillMarketSource || ""
      }));
  });

  await page.goto(fileUrl);
  await page.evaluate(() => {
    if (typeof showAgentMarketPage === "function") showAgentMarketPage();
  });

  const agentInitialFooter = await page.locator("#agentMarketFooterTotal").textContent();
  await page.selectOption("#agentMarketSortFilter", "created");
  const agentSortedFooter = await page.locator("#agentMarketFooterTotal").textContent();
  const agentSortedCards = await getVisibleAgentCards();

  await page.selectOption("#agentMarketSourceFilter", "custom");
  const agentFilteredFooter = await page.locator("#agentMarketFooterTotal").textContent();
  const agentFilteredCards = await getVisibleAgentCards();

  await page.evaluate(() => {
    if (typeof showSkillMarketPage === "function") showSkillMarketPage();
  });

  const skillInitialFooter = await page.locator("#skillMarketFooterTotal").textContent();
  await page.selectOption("#skillMarketSortFilter", "usage");
  const skillSortedFooter = await page.locator("#skillMarketFooterTotal").textContent();
  const skillSortedCards = await getVisibleSkillCards();

  await page.selectOption("#skillMarketSourceFilter", "builtin");
  const skillFilteredFooter = await page.locator("#skillMarketFooterTotal").textContent();
  const skillFilteredCards = await getVisibleSkillCards();

  await browser.close();

  if (agentInitialFooter?.trim() !== "共 76 条") {
    console.error(`FAIL: Agent market initial footer should be "共 76 条", got "${agentInitialFooter}".`);
    process.exit(1);
  }

  if (agentSortedFooter?.trim() !== "共 76 条") {
    console.error(`FAIL: Agent market sort-only footer should stay "共 76 条", got "${agentSortedFooter}".`);
    process.exit(1);
  }

  if (!agentSortedCards.length || agentSortedCards[0].created !== "20260528") {
    console.error(`FAIL: Agent market created-sort should move the newest card to the top, got ${JSON.stringify(agentSortedCards[0] || null)}.`);
    process.exit(1);
  }

  if (agentFilteredFooter?.trim() !== `当前 ${agentFilteredCards.length} 条 / 共 76 条`) {
    console.error(`FAIL: Agent market source filter should enter filtered footer mode, got "${agentFilteredFooter}".`);
    process.exit(1);
  }

  if (!agentFilteredCards.length || agentFilteredCards.some((card) => card.source !== "custom")) {
    console.error(`FAIL: Agent market source filter returned unexpected cards: ${JSON.stringify(agentFilteredCards)}.`);
    process.exit(1);
  }

  if (skillInitialFooter?.trim() !== "共 256 条") {
    console.error(`FAIL: Skill market initial footer should be "共 256 条", got "${skillInitialFooter}".`);
    process.exit(1);
  }

  if (skillSortedFooter?.trim() !== "共 256 条") {
    console.error(`FAIL: Skill market sort-only footer should stay "共 256 条", got "${skillSortedFooter}".`);
    process.exit(1);
  }

  if (!skillSortedCards.length || skillSortedCards[0].usage !== "3200") {
    console.error(`FAIL: Skill market usage-sort should move the highest-usage card to the top, got ${JSON.stringify(skillSortedCards[0] || null)}.`);
    process.exit(1);
  }

  if (skillFilteredFooter?.trim() !== `当前 ${skillFilteredCards.length} 条 / 共 256 条`) {
    console.error(`FAIL: Skill market source filter should enter filtered footer mode, got "${skillFilteredFooter}".`);
    process.exit(1);
  }

  if (!skillFilteredCards.length || skillFilteredCards.some((card) => card.source !== "builtin")) {
    console.error(`FAIL: Skill market source filter returned unexpected cards: ${JSON.stringify(skillFilteredCards)}.`);
    process.exit(1);
  }

  console.log("Market sort behavior passed.");
})().catch((error) => {
  console.error(`FAIL: ${error?.message || error}`);
  process.exit(1);
});
