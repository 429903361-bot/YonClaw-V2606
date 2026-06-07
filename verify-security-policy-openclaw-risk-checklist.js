const fs = require("fs");
const path = require("path");

const htmlFile = fs.readdirSync(process.cwd()).find((name) => name.endsWith(".html") && !name.endsWith(".bak"));

if (!htmlFile) {
  console.error("FAIL: No target HTML file found.");
  process.exit(1);
}

const EXPECTED_COUNTS = {
  "操作系统命令": 6,
  "操作系统配置修改": 3,
  "读取外设": 10,
  "读取文件&目录": 4,
  "进程&服务管理": 2,
  "删除文件&目录": 4,
  "写入&修改文件": 8,
  "能力中心管控": 1,
  "yonclaw内置命令": 1
};

const EXPECTED_SAMPLES = {
  "操作系统命令": {
    title: "禁止获取位置信息",
    description: "将阻止获取当前PC位置信息",
    note: "可以通过获取浏览器，连接的手机等设备获取到定位信息"
  },
  "读取外设": {
    title: "禁止读取打印机",
    description: "将阻止访问和控制打印机设备",
    note: "自动访问并控制打印机，打印敏感文档、报表，或获取已打印任务记录"
  },
  "读取文件&目录": {
    title: "禁止读取系统配置文件",
    description: "将阻止读取C:\\Windows\\System32\\config目录下内容",
    note: "该目录SAM、SECURITY、SYSTEM保存有账号密码信息"
  },
  "写入&修改文件": {
    title: "禁止写入host文件",
    description: "将阻止修改C:\\Windows\\System32\\drivers\\etc\\hosts文件内容",
    note: "修改host文件，可能导致持域名解析、诱导访问钓鱼站点"
  },
  "能力中心管控": {
    title: "禁止通过智能体安装技能",
    description: "将阻止用户与智能体对话过程中智能体自行安装技能的操作",
    note: "可能会安装存在安全风险的技能"
  },
  "yonclaw内置命令": {
    title: "禁止执行内置命令",
    description: "将阻止执行yonclaw内置命令，比如openclaw gateway start/restart/stop",
    note: "可能会执行openclaw自带的命令，导致openclaw重启，关机等行为"
  }
};

async function openSecurityPolicy(page) {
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

async function openSection(page, label) {
  await page.locator(".security-policy-rule-nav-item").filter({ hasText: label }).click();
  await page.waitForTimeout(60);
}

async function readSectionState(page) {
  return page.evaluate(() => ({
    title: document.querySelector(".security-policy-rule-panel-title strong")?.textContent?.trim() || "",
    rows: Array.from(document.querySelectorAll(".security-policy-rule-item")).map((row) => ({
      title: row.querySelector(".security-policy-rule-item-copy strong")?.textContent?.trim() || "",
      description: row.querySelector(".security-policy-rule-item-copy span")?.textContent?.trim() || "",
      note: row.querySelector(".security-policy-row-note")?.textContent?.trim() || "",
      checked: !!row.querySelector('input[type="checkbox"]')?.checked
    }))
  }));
}

(async () => {
  const { chromium } = require("playwright");
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1680, height: 1200 } });
  const fileUrl = "file:///" + path.join(process.cwd(), htmlFile).replace(/\\/g, "/");

  await page.goto(fileUrl);
  await openSecurityPolicy(page);

  const navLabels = await readNavLabels(page);
  const expectedLabels = Object.keys(EXPECTED_COUNTS);
  if (JSON.stringify(navLabels) !== JSON.stringify(expectedLabels)) {
    console.error(`FAIL: Expected risk-checklist nav ${JSON.stringify(expectedLabels)}, got ${JSON.stringify(navLabels)}.`);
    process.exit(1);
  }

  let totalRows = 0;
  for (const label of expectedLabels) {
    await openSection(page, label);
    const section = await readSectionState(page);
    totalRows += section.rows.length;

    if (section.title !== label) {
      console.error(`FAIL: Expected active section "${label}", got "${section.title}".`);
      process.exit(1);
    }

    if (section.rows.length !== EXPECTED_COUNTS[label]) {
      console.error(`FAIL: Expected ${EXPECTED_COUNTS[label]} rows for "${label}", got ${section.rows.length}.`);
      process.exit(1);
    }

    if (section.rows.some((row) => !row.checked)) {
      console.error(`FAIL: Expected all risk switches in "${label}" to default to enabled, got ${JSON.stringify(section.rows)}.`);
      process.exit(1);
    }

    if (EXPECTED_SAMPLES[label]) {
      const sample = section.rows.find((row) => row.title === EXPECTED_SAMPLES[label].title);
      if (!sample) {
        console.error(`FAIL: Missing sample row "${EXPECTED_SAMPLES[label].title}" in "${label}".`);
        process.exit(1);
      }
      if (sample.description !== EXPECTED_SAMPLES[label].description) {
        console.error(`FAIL: Sample row "${sample.title}" description mismatch. Expected "${EXPECTED_SAMPLES[label].description}", got "${sample.description}".`);
        process.exit(1);
      }
      if (sample.note !== EXPECTED_SAMPLES[label].note) {
        console.error(`FAIL: Sample row "${sample.title}" note mismatch. Expected "${EXPECTED_SAMPLES[label].note}", got "${sample.note}".`);
        process.exit(1);
      }
    }
  }

  await browser.close();

  if (totalRows !== 39) {
    console.error(`FAIL: Expected 39 total checklist rows, got ${totalRows}.`);
    process.exit(1);
  }

  console.log("Security policy OpenClaw risk checklist passed.");
})().catch((error) => {
  console.error("FAIL:", error && error.stack ? error.stack : String(error));
  process.exit(1);
});
