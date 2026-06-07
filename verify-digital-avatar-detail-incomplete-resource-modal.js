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

  const targets = [
    {
      key: "avatar-li",
      expectedStatus: "未激活",
      expectedBadge: "待激活",
      expectedSnippet: "尚未完成首次激活"
    },
    {
      key: "avatar-wang",
      expectedStatus: "激活中",
      expectedBadge: "分配中",
      expectedSnippet: "正在创建沙箱环境"
    },
    {
      key: "avatar-zhou-failed",
      expectedStatus: "激活失败",
      expectedBadge: "激活失败",
      expectedSnippet: "触发回滚"
    }
  ];

  for (const target of targets) {
    await page.locator(`[data-digital-avatar-detail="${target.key}"]`).click();
    await page.waitForSelector("#digitalAvatarDetailModal.active");

    const state = await page.evaluate(() => ({
      status: document.getElementById("digitalAvatarDetailStatus")?.textContent.trim() || "",
      placeholderTitle: document.querySelector(".digital-avatar-detail-resource-placeholder-title")?.textContent.trim() || "",
      placeholderBadge: document.querySelector(".digital-avatar-detail-resource-placeholder-status")?.textContent.trim() || "",
      placeholderText: document.querySelector(".digital-avatar-detail-resource-placeholder-text")?.textContent.trim() || "",
      resourceCardCount: document.querySelectorAll("#digitalAvatarDetailResourceSections .digital-avatar-detail-resource-card").length
    }));

    if (state.status !== target.expectedStatus) {
      throw new Error(`Expected detail status ${target.expectedStatus}, got ${state.status || "empty"} for ${target.key}.`);
    }

    if (state.placeholderTitle !== "沙箱分配资源未完成，暂不展示沙箱环境配置") {
      throw new Error(`Expected placeholder title for ${target.key}, got ${state.placeholderTitle || "empty"}.`);
    }

    if (state.placeholderBadge !== target.expectedBadge) {
      throw new Error(`Expected placeholder badge ${target.expectedBadge}, got ${state.placeholderBadge || "empty"} for ${target.key}.`);
    }

    if (!state.placeholderText.includes(target.expectedSnippet)) {
      throw new Error(`Expected placeholder text to include ${target.expectedSnippet}, got ${state.placeholderText || "empty"} for ${target.key}.`);
    }

    if (state.resourceCardCount !== 0) {
      throw new Error(`Expected no sandbox resource cards for ${target.key}, got ${state.resourceCardCount}.`);
    }

    if (target.key === "avatar-wang") {
      await page.screenshot({ path: path.join(screenshotDir, "digital-avatar-detail-incomplete-resource.png"), fullPage: true });
    }

    await page.locator("#confirmDigitalAvatarDetailModal").click();
    await page.waitForSelector("#digitalAvatarDetailModal", { state: "hidden" });
  }

  await browser.close();
  console.log("Digital avatar incomplete resource detail verification passed.");
})().catch((error) => {
  console.error(`FAIL: ${error?.message || error}`);
  process.exit(1);
});
