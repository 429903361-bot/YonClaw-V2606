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

  await page.goto(fileUrl);
  await page.evaluate(() => {
    if (typeof showAgentMarketPage === "function") showAgentMarketPage();
  });

  const initialState = await page.evaluate(() => ({
    hasProductMultiselect: !!document.getElementById("agentMarketProductMultiselect"),
    hasVersionMultiselect: !!document.getElementById("agentMarketAdaptVersionMultiselect"),
    initialVisibleCount: Array.from(document.querySelectorAll("#agentMarketGrid [data-market-card]")).filter((card) => !card.hidden).length
  }));

  if (!initialState.hasProductMultiselect || !initialState.hasVersionMultiselect) {
    await browser.close();
    console.error("FAIL: Agent market product-line or adapt-version multiselect is missing.");
    process.exit(1);
  }

  await page.locator("#agentMarketProductTrigger").click();
  await page.locator('input[name="agentMarketProducts"][value="YonBIP高级版"]').check();
  const productState = await page.evaluate(() => ({
    placeholderVisible: getComputedStyle(document.getElementById("agentMarketProductPlaceholder")).display !== "none",
    tags: Array.from(document.querySelectorAll("#agentMarketProductTags .csk-multiselect-tag")).map((node) => node.textContent?.trim() || ""),
    visibleNames: Array.from(document.querySelectorAll("#agentMarketGrid [data-market-card]"))
      .filter((card) => !card.hidden)
      .map((card) => card.dataset.marketName || "")
  }));

  await page.locator("#agentMarketAdaptVersionTrigger").click();
  await page.locator('input[name="agentMarketAdaptVersions"][value="V5R0"]').check();
  const versionState = await page.evaluate(() => ({
    tags: Array.from(document.querySelectorAll("#agentMarketAdaptVersionTags .csk-multiselect-tag")).map((node) => node.textContent?.trim() || ""),
    visibleNames: Array.from(document.querySelectorAll("#agentMarketGrid [data-market-card]"))
      .filter((card) => !card.hidden)
      .map((card) => card.dataset.marketName || "")
  }));

  await page.selectOption("#agentMarketStatusFilter", "up");
  const combinedState = await page.evaluate(() => ({
    visibleNames: Array.from(document.querySelectorAll("#agentMarketGrid [data-market-card]"))
      .filter((card) => !card.hidden)
      .map((card) => ({
        name: card.dataset.marketName || "",
        status: card.dataset.marketStatus || "",
        productLines: card.dataset.marketProductLines || "",
        adaptVersion: card.dataset.marketAdaptVersion || ""
      }))
  }));

  await browser.close();

  if (initialState.initialVisibleCount !== 8) {
    console.error(`FAIL: Agent market should initially show 8 cards, got ${initialState.initialVisibleCount}.`);
    process.exit(1);
  }

  if (productState.placeholderVisible) {
    console.error("FAIL: Agent market product-line placeholder should hide after selecting a value.");
    process.exit(1);
  }

  if (productState.tags.join("|") !== "YonBIP高级版") {
    console.error(`FAIL: Agent market product-line tags should show the selected value, got [${productState.tags.join(", ")}].`);
    process.exit(1);
  }

  if ([...productState.visibleNames].sort().join("|") !== ["合同审查助手", "会议纪要小助手", "培训课程推荐助手"].sort().join("|")) {
    console.error(`FAIL: Agent market product-line filter should show only YonBIP高级版 cards, got [${productState.visibleNames.join(", ")}].`);
    process.exit(1);
  }

  if (versionState.tags.join("|") !== "V5R0") {
    console.error(`FAIL: Agent market adapt-version tags should show the selected value, got [${versionState.tags.join(", ")}].`);
    process.exit(1);
  }

  if ([...versionState.visibleNames].sort().join("|") !== ["会议纪要小助手"].sort().join("|")) {
    console.error(`FAIL: Agent market product-line + adapt-version filter should narrow to the expected cards, got [${versionState.visibleNames.join(", ")}].`);
    process.exit(1);
  }

  if (combinedState.visibleNames.length !== 1) {
    console.error(`FAIL: Combined agent market filters should show exactly one card, got ${combinedState.visibleNames.length}.`);
    process.exit(1);
  }

  const onlyCard = combinedState.visibleNames[0];
  if (onlyCard.name !== "会议纪要小助手" || onlyCard.status !== "up" || !onlyCard.productLines.includes("YonBIP高级版") || onlyCard.adaptVersion !== "V5R0") {
    console.error(`FAIL: Combined agent market filters returned the wrong card: ${JSON.stringify(onlyCard)}.`);
    process.exit(1);
  }

  console.log("Agent market product/version multiselect filter passed.");
})().catch((error) => {
  console.error(`FAIL: ${error?.message || error}`);
  process.exit(1);
});
