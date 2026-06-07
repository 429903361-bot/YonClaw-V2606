const fs = require("fs");
const path = require("path");

const htmlFile = fs.readdirSync(process.cwd()).find((name) => name.endsWith(".html") && !name.endsWith(".bak"));

if (!htmlFile) {
  console.error("FAIL: No target HTML file found.");
  process.exit(1);
}

const EXPECTED_MAIN_NAV = [
  "操作系统命令",
  "操作系统配置修改",
  "读取外设",
  "读取文件&目录",
  "进程&服务管理",
  "删除文件&目录",
  "写入&修改文件",
  "yonclaw内置命令"
];

const EXPECTED_BOTTOM_NAV = ["能力中心管控"];

async function openRuleStep(page) {
  await page.evaluate(() => {
    if (typeof window.__openSecurityPolicy === "function") window.__openSecurityPolicy();
  });
  await page.waitForSelector("#securityPolicyPage.active");
  await page.waitForSelector(".security-policy-rule-nav-item");
}

async function readNavLabels(page) {
  return page.evaluate(() =>
    Array.from(document.querySelectorAll(".security-policy-rule-nav-item > span:first-child"))
      .map((node) => node.textContent.trim())
      .filter(Boolean)
  );
}

async function readNavGroups(page) {
  return page.evaluate(() => ({
    main: Array.from(document.querySelectorAll(".security-policy-rule-nav-main .security-policy-rule-nav-item > span:first-child"))
      .map((node) => node.textContent.trim())
      .filter(Boolean),
    bottom: Array.from(document.querySelectorAll(".security-policy-rule-nav-bottom .security-policy-rule-nav-item > span:first-child"))
      .map((node) => node.textContent.trim())
      .filter(Boolean)
  }));
}

async function readActivePanel(page) {
  return page.evaluate(() => ({
    title: document.querySelector(".security-policy-rule-panel-title strong")?.textContent?.trim() || "",
    rows: Array.from(document.querySelectorAll(".security-policy-rule-item")).map((row) => ({
      title: row.querySelector(".security-policy-rule-item-copy strong")?.textContent?.trim() || "",
      description: row.querySelector(".security-policy-rule-item-copy span")?.textContent?.trim() || ""
    }))
  }));
}

(async () => {
  const { chromium } = require("playwright");
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1600, height: 1100 } });
  const fileUrl = "file:///" + path.join(process.cwd(), htmlFile).replace(/\\/g, "/");

  await page.goto(fileUrl);
  await openRuleStep(page);

  const navGroups = await readNavGroups(page);
  if (JSON.stringify(navGroups.main) !== JSON.stringify(EXPECTED_MAIN_NAV) || JSON.stringify(navGroups.bottom) !== JSON.stringify(EXPECTED_BOTTOM_NAV)) {
    console.error(`FAIL: Expected capability section to render separately at the bottom, got ${JSON.stringify(navGroups)}.`);
    process.exit(1);
  }

  const navLabels = await readNavLabels(page);
  const expectedCombined = [...EXPECTED_MAIN_NAV, ...EXPECTED_BOTTOM_NAV];
  if (JSON.stringify(navLabels) !== JSON.stringify(expectedCombined)) {
    console.error(`FAIL: Expected combined checklist nav ${JSON.stringify(expectedCombined)}, got ${JSON.stringify(navLabels)}.`);
    process.exit(1);
  }

  await page.locator('.security-policy-rule-search input').fill("打印机");
  await page.waitForTimeout(80);
  const printerPanel = await readActivePanel(page);
  if (printerPanel.title !== "读取外设") {
    console.error(`FAIL: Expected search to focus the peripheral section, got "${printerPanel.title}".`);
    process.exit(1);
  }

  if (printerPanel.rows.length !== 1 || printerPanel.rows[0].title !== "禁止读取打印机") {
    console.error(`FAIL: Expected only the printer rule to remain after search, got ${JSON.stringify(printerPanel.rows)}.`);
    process.exit(1);
  }

  if (printerPanel.rows[0].description !== "将阻止访问和控制打印机设备") {
    console.error(`FAIL: Printer rule description mismatch, got "${printerPanel.rows[0].description}".`);
    process.exit(1);
  }

  await page.locator('.security-policy-rule-search input').fill("");
  await page.waitForTimeout(80);
  await page.locator(".security-policy-rule-nav-item").filter({ hasText: "能力中心管控" }).click();
  await page.waitForTimeout(80);

  const capabilityPanel = await readActivePanel(page);
  if (capabilityPanel.title !== "能力中心管控") {
    console.error(`FAIL: Expected capability-center panel, got "${capabilityPanel.title}".`);
    process.exit(1);
  }

  if (capabilityPanel.rows.length !== 1 || capabilityPanel.rows[0].title !== "禁止通过智能体安装技能") {
    console.error(`FAIL: Expected only the capability-center rule to remain in its own section, got ${JSON.stringify(capabilityPanel.rows)}.`);
    process.exit(1);
  }

  await page.locator(".security-policy-rule-nav-item").filter({ hasText: "yonclaw内置命令" }).click();
  await page.waitForTimeout(80);

  const builtinPanel = await readActivePanel(page);
  await browser.close();

  if (builtinPanel.title !== "yonclaw内置命令") {
    console.error(`FAIL: Expected builtin-command panel, got "${builtinPanel.title}".`);
    process.exit(1);
  }

  if (builtinPanel.rows.length !== 1) {
    console.error(`FAIL: Expected 1 builtin-command rule, got ${builtinPanel.rows.length}.`);
    process.exit(1);
  }

  console.log("Security policy rule reorganization passed.");
})().catch((error) => {
  console.error("FAIL:", error && error.stack ? error.stack : String(error));
  process.exit(1);
});
