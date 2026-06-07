const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");

const htmlFile = fs
  .readdirSync(".")
  .find((name) => name.endsWith(".html") && name.includes("YonClaw") && !name.endsWith(".bak"));

if (!htmlFile) {
  console.error("FAIL: No target HTML file found.");
  process.exit(1);
}

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1920, height: 1000 } });
  const fileUrl = `file:///${encodeURI(path.resolve(htmlFile).replace(/\\/g, "/"))}`;
  const screenshotDir = path.join(process.cwd(), "test-results");
  const screenshotPath = path.join(screenshotDir, "dialog-log-yonclaw-tip.png");

  fs.mkdirSync(screenshotDir, { recursive: true });

  await page.goto(fileUrl);
  await page.evaluate(() => {
    if (typeof showDialogLogPage === "function") {
      showDialogLogPage();
    }
  });
  await page.waitForTimeout(200);

  const result = await page.evaluate(() => {
    const tip = document.querySelector(".dialog-log-inline-tip");
    const icon = document.querySelector(".dialog-log-inline-tip-icon");
    const exportTools = document.querySelector(".dialog-log-export-tools");
    const tableHead = document.querySelector(".dialog-log-table thead");
    const dialogLogPage = document.getElementById("dialogLogPage");
    const readRect = (node) => (node ? {
      top: node.getBoundingClientRect().top,
      right: node.getBoundingClientRect().right,
      bottom: node.getBoundingClientRect().bottom,
      left: node.getBoundingClientRect().left,
      width: node.getBoundingClientRect().width,
      height: node.getBoundingClientRect().height
    } : null);

    return {
      pageActive: dialogLogPage?.classList.contains("active") || false,
      tipText: tip?.lastElementChild?.textContent?.replace(/\s+/g, " ").trim() || "",
      hasIcon: Boolean(icon),
      tipRect: readRect(tip),
      exportRect: readRect(exportTools),
      tableHeadRect: readRect(tableHead)
    };
  });

  await page.screenshot({ path: screenshotPath });
  await browser.close();

  const failures = [];
  const expectedText = "YonClaw客户端只上报领域预置智能体、企业智能体的对话日志。";

  if (!result.pageActive) {
    failures.push("Dialog log page did not become active before verification.");
  }

  if (result.tipText !== expectedText) {
    failures.push(`Dialog log tip text is "${result.tipText}", expected "${expectedText}".`);
  }

  if (!result.hasIcon) {
    failures.push("Dialog log tip is missing the exclamation icon.");
  }

  if (!result.tipRect || !result.exportRect || !result.tableHeadRect) {
    failures.push("Dialog log tip, export tools, or table header could not be measured.");
  } else {
    const overlapsExport =
      result.tipRect.left < result.exportRect.right &&
      result.tipRect.right > result.exportRect.left &&
      result.tipRect.top < result.exportRect.bottom &&
      result.tipRect.bottom > result.exportRect.top;

    if (overlapsExport) {
      failures.push(
        `Dialog log tip overlaps export tools. tip=${JSON.stringify(result.tipRect)} export=${JSON.stringify(result.exportRect)}`
      );
    }

    if (result.tipRect.bottom > result.tableHeadRect.top) {
      failures.push(
        `Dialog log tip drops into the table header row. tip=${JSON.stringify(result.tipRect)} tableHead=${JSON.stringify(result.tableHeadRect)}`
      );
    }
  }

  if (failures.length) {
    failures.forEach((message) => console.error(`FAIL: ${message}`));
    process.exit(1);
  }

  console.log(`Dialog log YonClaw tip visual verification passed. Screenshot: ${screenshotPath}`);
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
