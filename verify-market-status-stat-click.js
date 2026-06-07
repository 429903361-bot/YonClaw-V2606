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

  const getVisibleAgentStatuses = async () => page.evaluate(() => {
    return Array.from(document.querySelectorAll("#agentMarketGrid [data-market-card]"))
      .filter((card) => !card.hidden)
      .map((card) => card.dataset.marketStatus || "");
  });

  const getVisibleAgentNames = async () => page.evaluate(() => {
    return Array.from(document.querySelectorAll("#agentMarketGrid [data-market-card]"))
      .filter((card) => !card.hidden)
      .map((card) => card.dataset.marketName || "");
  });

  const getVisibleSkillStatuses = async () => page.evaluate(() => {
    return Array.from(document.querySelectorAll("#skillMarketGrid [data-skill-market-card]"))
      .filter((card) => !card.hidden)
      .map((card) => card.dataset.skillMarketStatus || "");
  });

  const getVisibleSkillNames = async () => page.evaluate(() => {
    return Array.from(document.querySelectorAll("#skillMarketGrid [data-skill-market-card]"))
      .filter((card) => !card.hidden)
      .map((card) => card.dataset.skillMarketName || "");
  });

  await page.goto(fileUrl);
  await page.evaluate(() => {
    if (typeof showAgentMarketPage === "function") showAgentMarketPage();
  });

  await page.locator('.agent-market-stat[data-stat-icon="up"] strong').click();
  const agentUpState = await page.evaluate(() => ({
    filterValue: document.getElementById("agentMarketStatusFilter")?.value || "",
    activeStat: document.querySelector('.agent-market-stat.active')?.dataset.statIcon || "",
    visibleCount: Array.from(document.querySelectorAll("#agentMarketGrid [data-market-card]")).filter((card) => !card.hidden).length
  }));
  const agentUpStatuses = await getVisibleAgentStatuses();

  await page.locator('.agent-market-stat[data-stat-icon="up"] strong').click();
  const agentResetState = await page.evaluate(() => ({
    filterValue: document.getElementById("agentMarketStatusFilter")?.value || "",
    activeStat: document.querySelector('.agent-market-stat.active')?.dataset.statIcon || "",
    visibleCount: Array.from(document.querySelectorAll("#agentMarketGrid [data-market-card]")).filter((card) => !card.hidden).length
  }));

  await page.locator('.agent-market-stat[data-stat-icon="today"] strong').click();
  const agentTodayState = await page.evaluate(() => ({
    filterValue: document.getElementById("agentMarketStatusFilter")?.value || "",
    activeStat: document.querySelector('.agent-market-stat.active')?.dataset.statIcon || "",
    visibleCount: Array.from(document.querySelectorAll("#agentMarketGrid [data-market-card]")).filter((card) => !card.hidden).length
  }));
  const agentTodayNames = await getVisibleAgentNames();

  await page.evaluate(() => {
    if (typeof showSkillMarketPage === "function") showSkillMarketPage();
  });
  await page.locator('.skill-market-stat[data-skill-stat-icon="wait"] strong').click();
  const skillWaitState = await page.evaluate(() => ({
    filterValue: document.getElementById("skillMarketStatusFilter")?.value || "",
    activeStat: document.querySelector('.skill-market-stat.active')?.dataset.skillStatIcon || "",
    visibleCount: Array.from(document.querySelectorAll("#skillMarketGrid [data-skill-market-card]")).filter((card) => !card.hidden).length
  }));
  const skillWaitStatuses = await getVisibleSkillStatuses();

  await page.locator('.skill-market-stat[data-skill-stat-icon="wait"] strong').click();
  const skillWaitResetState = await page.evaluate(() => ({
    filterValue: document.getElementById("skillMarketStatusFilter")?.value || "",
    activeStat: document.querySelector('.skill-market-stat.active')?.dataset.skillStatIcon || "",
    visibleCount: Array.from(document.querySelectorAll("#skillMarketGrid [data-skill-market-card]")).filter((card) => !card.hidden).length
  }));

  await page.locator('.skill-market-stat[data-skill-stat-icon="today"] strong').click();
  const skillTodayState = await page.evaluate(() => ({
    filterValue: document.getElementById("skillMarketStatusFilter")?.value || "",
    activeStat: document.querySelector('.skill-market-stat.active')?.dataset.skillStatIcon || "",
    visibleCount: Array.from(document.querySelectorAll("#skillMarketGrid [data-skill-market-card]")).filter((card) => !card.hidden).length
  }));
  const skillTodayNames = await getVisibleSkillNames();

  await page.locator('.skill-market-stat[data-skill-stat-icon="today"] strong').click();
  const skillResetState = await page.evaluate(() => ({
    filterValue: document.getElementById("skillMarketStatusFilter")?.value || "",
    activeStat: document.querySelector('.skill-market-stat.active')?.dataset.skillStatIcon || "",
    visibleCount: Array.from(document.querySelectorAll("#skillMarketGrid [data-skill-market-card]")).filter((card) => !card.hidden).length
  }));

  await browser.close();

  if (agentUpState.filterValue !== "up") {
    console.error(`FAIL: Agent market status filter should sync to "up" after clicking the stat, got "${agentUpState.filterValue}".`);
    process.exit(1);
  }

  if (agentUpState.activeStat !== "up") {
    console.error(`FAIL: Agent market active stat should be "up", got "${agentUpState.activeStat}".`);
    process.exit(1);
  }

  if (!agentUpStatuses.length || agentUpStatuses.some((status) => status !== "up")) {
    console.error(`FAIL: Agent market visible cards should all be "up", got [${agentUpStatuses.join(", ")}].`);
    process.exit(1);
  }

  if (agentResetState.filterValue !== "all") {
    console.error(`FAIL: Agent market should reset to "all" when clicking the same stat again, got "${agentResetState.filterValue}".`);
    process.exit(1);
  }

  if (agentResetState.activeStat) {
    console.error(`FAIL: Agent market should clear active stat after reset, got "${agentResetState.activeStat}".`);
    process.exit(1);
  }

  if (agentResetState.visibleCount !== 8) {
    console.error(`FAIL: Agent market should restore all 8 cards after reset, got ${agentResetState.visibleCount}.`);
    process.exit(1);
  }

  if (agentTodayState.filterValue !== "all") {
    console.error(`FAIL: Agent market today stat should keep the status select at "all", got "${agentTodayState.filterValue}".`);
    process.exit(1);
  }

  if (agentTodayState.activeStat !== "today") {
    console.error(`FAIL: Agent market active stat should be "today", got "${agentTodayState.activeStat}".`);
    process.exit(1);
  }

  if (agentTodayState.visibleCount !== 4) {
    console.error(`FAIL: Agent market today stat should show 4 cards, got ${agentTodayState.visibleCount}.`);
    process.exit(1);
  }

  if ([...agentTodayNames].sort().join("|") !== ["企业画像AI助理", "合同审查助手", "会议纪要小助手", "差旅报销助手"].sort().join("|")) {
    console.error(`FAIL: Agent market today stat should show the expected 4 newest cards, got [${agentTodayNames.join(", ")}].`);
    process.exit(1);
  }

  if (skillWaitState.filterValue !== "wait") {
    console.error(`FAIL: Skill market status filter should sync to "wait" after clicking the stat, got "${skillWaitState.filterValue}".`);
    process.exit(1);
  }

  if (skillWaitState.activeStat !== "wait") {
    console.error(`FAIL: Skill market active stat should be "wait", got "${skillWaitState.activeStat}".`);
    process.exit(1);
  }

  if (!skillWaitStatuses.length || skillWaitStatuses.some((status) => status !== "wait")) {
    console.error(`FAIL: Skill market visible cards should all be "wait", got [${skillWaitStatuses.join(", ")}].`);
    process.exit(1);
  }

  if (skillWaitResetState.filterValue !== "all") {
    console.error(`FAIL: Skill market should reset to "all" when clicking the same stat again, got "${skillWaitResetState.filterValue}".`);
    process.exit(1);
  }

  if (skillWaitResetState.activeStat) {
    console.error(`FAIL: Skill market should clear active stat after reset, got "${skillWaitResetState.activeStat}".`);
    process.exit(1);
  }

  if (skillWaitResetState.visibleCount !== 8) {
    console.error(`FAIL: Skill market should restore all 8 cards after reset, got ${skillWaitResetState.visibleCount}.`);
    process.exit(1);
  }

  if (skillTodayState.filterValue !== "all") {
    console.error(`FAIL: Skill market today stat should keep the status select at "all", got "${skillTodayState.filterValue}".`);
    process.exit(1);
  }

  if (skillTodayState.activeStat !== "today") {
    console.error(`FAIL: Skill market active stat should be "today", got "${skillTodayState.activeStat}".`);
    process.exit(1);
  }

  if (skillTodayState.visibleCount !== 6) {
    console.error(`FAIL: Skill market today stat should show 6 cards, got ${skillTodayState.visibleCount}.`);
    process.exit(1);
  }

  if ([...skillTodayNames].sort().join("|") !== ["image-diff", "文档提取助手", "企业搜索", "短信发送", "数据脱敏", "文本摘要"].sort().join("|")) {
    console.error(`FAIL: Skill market today stat should show the expected 6 newest cards, got [${skillTodayNames.join(", ")}].`);
    process.exit(1);
  }

  if (skillResetState.filterValue !== "all") {
    console.error(`FAIL: Skill market should reset to "all" when clicking the same today stat again, got "${skillResetState.filterValue}".`);
    process.exit(1);
  }

  if (skillResetState.activeStat) {
    console.error(`FAIL: Skill market should clear active stat after today reset, got "${skillResetState.activeStat}".`);
    process.exit(1);
  }

  if (skillResetState.visibleCount !== 8) {
    console.error(`FAIL: Skill market should restore all 8 cards after today reset, got ${skillResetState.visibleCount}.`);
    process.exit(1);
  }

  console.log("Market status stat click interaction passed.");
})().catch((error) => {
  console.error(`FAIL: ${error?.message || error}`);
  process.exit(1);
});
