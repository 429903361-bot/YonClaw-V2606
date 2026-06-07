const fs = require("fs");
const path = require("path");

const htmlFile = fs.readdirSync(process.cwd()).find((name) => name.endsWith(".html") && name.includes("YonClaw"));

if (!htmlFile) {
  console.error("FAIL: No target HTML file found.");
  process.exit(1);
}

(async () => {
  const { chromium } = require("playwright");
  const screenshotDir = path.join(process.cwd(), "tmp-playwright");
  if (!fs.existsSync(screenshotDir)) fs.mkdirSync(screenshotDir, { recursive: true });
  const browser = await chromium.launch({
    executablePath: "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe"
  });
  const page = await browser.newPage({ viewport: { width: 1600, height: 1100 } });
  const fileUrl = "file:///" + path.join(process.cwd(), htmlFile).replace(/\\/g, "/");

  await page.goto(fileUrl);
  await page.waitForLoadState("load");

  await page.evaluate(() => {
    if (typeof showPage === "function") showPage("digitalAvatar");
  });
  await page.waitForSelector("#digitalAvatarPage.active");
  await page.locator('[data-digital-avatar-tab="monitor"]').click();
  await page.waitForSelector('[data-digital-avatar-pane="monitor"].active');

  const collapsedState = await page.evaluate(() => ({
    activeTab: document.querySelector('[data-digital-avatar-tab].active')?.textContent.trim() || "",
    filterCollapsed: document.getElementById("digitalAvatarMonitorFilterCard")?.classList.contains("collapsed"),
    filterState: document.getElementById("digitalAvatarMonitorFilterState")?.textContent.trim() || "",
    toggleText: document.getElementById("digitalAvatarMonitorFilterToggleText")?.textContent.trim() || "",
    statCount: document.querySelectorAll(".digital-avatar-monitor-stat-card").length,
    logRows: document.querySelectorAll('[data-digital-avatar-pane="monitor"] tbody tr').length
  }));

  await page.screenshot({ path: path.join(screenshotDir, "digital-avatar-run-monitor-collapsed.png"), fullPage: true });

  await page.locator("#digitalAvatarMonitorFilterToggle").click();
  await page.waitForTimeout(150);
  await page.screenshot({ path: path.join(screenshotDir, "digital-avatar-run-monitor-expanded.png"), fullPage: true });

  const expandedState = await page.evaluate(() => ({
    filterCollapsed: document.getElementById("digitalAvatarMonitorFilterCard")?.classList.contains("collapsed"),
    filterState: document.getElementById("digitalAvatarMonitorFilterState")?.textContent.trim() || "",
    toggleText: document.getElementById("digitalAvatarMonitorFilterToggleText")?.textContent.trim() || "",
    hasOrg: document.body.textContent.includes("组织"),
    hasDateRange: document.body.textContent.includes("日期范围")
  }));

  await page.locator('[data-digital-avatar-runtime-detail="runtime-zhang"]').click();
  await page.waitForSelector("#digitalAvatarRuntimeDetailModal.active");
  await page.screenshot({ path: path.join(screenshotDir, "digital-avatar-run-monitor-detail.png"), fullPage: true });

  const detailState = await page.evaluate(() => ({
    title: document.getElementById("digitalAvatarRuntimeDetailTitle")?.textContent.trim() || "",
    result: document.getElementById("digitalAvatarRuntimeResult")?.textContent.trim() || "",
    summaryCards: document.querySelectorAll("#digitalAvatarRuntimeSummary .digital-avatar-runtime-summary-card").length,
    stepCount: document.querySelectorAll("#digitalAvatarRuntimeStepList .digital-avatar-runtime-step-item").length
  }));

  await browser.close();

  if (collapsedState.activeTab !== "运行监控") {
    throw new Error(`Expected active tab to be 运行监控, got ${collapsedState.activeTab || "empty"}.`);
  }

  if (!collapsedState.filterCollapsed || collapsedState.filterState !== "（已折叠）" || collapsedState.toggleText !== "展开") {
    throw new Error("Running monitor filter should default to collapsed state.");
  }

  if (collapsedState.statCount !== 5) {
    throw new Error(`Expected 5 monitor stat cards, got ${collapsedState.statCount}.`);
  }

  if (collapsedState.logRows < 7) {
    throw new Error(`Expected at least 7 runtime log rows, got ${collapsedState.logRows}.`);
  }

  if (expandedState.filterCollapsed || expandedState.filterState !== "（已展开）" || expandedState.toggleText !== "收起") {
    throw new Error("Running monitor filter should expand after toggle.");
  }

  if (!expandedState.hasOrg || !expandedState.hasDateRange) {
    throw new Error("Expanded filter should show organization and date range controls.");
  }

  if (detailState.title !== "执行日志详情") {
    throw new Error(`Expected runtime detail title to be 执行日志详情, got ${detailState.title || "empty"}.`);
  }

  if (detailState.result !== "正常") {
    throw new Error(`Expected runtime detail result to be 正常, got ${detailState.result || "empty"}.`);
  }

  if (detailState.summaryCards !== 4 || detailState.stepCount < 3) {
    throw new Error("Runtime detail modal should render summary cards and execution steps.");
  }

  console.log("Digital avatar run monitor interactive verification passed.");
})().catch((error) => {
  console.error(`FAIL: ${error?.message || error}`);
  process.exit(1);
});
