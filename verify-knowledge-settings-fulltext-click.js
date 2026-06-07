const fs = require("fs");
const path = require("path");

const htmlFile = fs.readdirSync(process.cwd()).find((name) => name.endsWith(".html") && name.includes("YonClaw") && !name.endsWith(".bak"));

if (!htmlFile) {
  console.error("FAIL: No target HTML file found.");
  process.exit(1);
}

(async () => {
  const { chromium } = require("playwright");
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1600, height: 1000 } });
  const fileUrl = `file:///${encodeURI(path.resolve(htmlFile).replace(/\\/g, "/"))}`;

  await page.goto(fileUrl);
  await page.evaluate(() => {
    if (typeof openConfigPage === "function") {
      openConfigPage("list", { mode: "edit" });
    }
  });
  await page.waitForSelector("#configPage.active");
  await page.locator("#configPage .claw-skill-config-btn").first().click();
  await page.waitForSelector("#knowledgeSettingsModal.active");

  const fulltextOption = page.locator("#knowledgeSettingsModal [data-kb-search-strategy='fulltext']");
  const mixedOption = page.locator("#knowledgeSettingsModal [data-kb-search-strategy='mixed']");

  if (await fulltextOption.count() === 0) {
    throw new Error("Knowledge settings search strategy options should expose a clickable 全文 item.");
  }

  await fulltextOption.click();

  const state = await page.evaluate(() => {
    const readActive = (selector) => {
      const option = document.querySelector(selector);
      return option?.querySelector(".red-radio")?.classList.contains("on") || false;
    };
    const limitRow = document.querySelector("#knowledgeSettingsModal [data-kb-fulltext-limit-row]");
    const limitInput = document.querySelector("#knowledgeSettingsModal [data-kb-fulltext-limit-input]");
    return {
      fulltextActive: readActive("#knowledgeSettingsModal [data-kb-search-strategy='fulltext']"),
      mixedActive: readActive("#knowledgeSettingsModal [data-kb-search-strategy='mixed']"),
      limitVisible: !!limitRow && !limitRow.hidden && limitRow.offsetParent !== null,
      limitValue: limitInput?.value || ""
    };
  });

  await browser.close();

  if (!state.fulltextActive) {
    throw new Error("Clicking 全文 should activate its radio state.");
  }

  if (state.mixedActive) {
    throw new Error("Clicking 全文 should clear the previous 混合 selection.");
  }

  if (!state.limitVisible) {
    throw new Error("Clicking 全文 should show the 返回字数上限 field.");
  }

  if (state.limitValue !== "10000") {
    throw new Error(`返回字数上限 should default to 10000, got "${state.limitValue}".`);
  }

  console.log("Knowledge settings full-text click verification passed.");
})().catch((error) => {
  console.error(`FAIL: ${error?.message || error}`);
  process.exit(1);
});
