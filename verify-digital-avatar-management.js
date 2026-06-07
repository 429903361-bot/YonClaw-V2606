const fs = require("fs");
const path = require("path");

const htmlFile = fs.readdirSync(process.cwd()).find((name) => name.endsWith(".html") && name.includes("YonClaw"));

if (!htmlFile) {
  console.error("Could not find target HTML prototype file.");
  process.exit(1);
}

const html = fs.readFileSync(path.join(process.cwd(), htmlFile), "utf8");

const checks = [
  {
    label: "menu entry under staff section",
    pattern: /id="openStaffDigitalAvatarManagement"[^>]*>数智分身管理<\/a>/
  },
  {
    label: "digital avatar page container",
    pattern: /<section class="digital-avatar-page" id="digitalAvatarPage">/
  },
  {
    label: "page title",
    pattern: /<h1>数智分身管理<\/h1>/
  },
  {
    label: "stats overview section",
    pattern: /数智分身概况[\s\S]*data-avatar-stat="total"[\s\S]*data-avatar-stat="activation"/
  },
  {
    label: "list table section",
    pattern: /数智分身列表[\s\S]*用户分身[\s\S]*所属组织[\s\S]*最后运行时间/
  },
  {
    label: "batch disable button is in management list header",
    pattern: /<div class="digital-avatar-list-head">[\s\S]*?<h2>数智分身列表<\/h2>[\s\S]*?id="digitalAvatarBatchDisableBtn"[^>]*>批量停用<\/button>/
  },
  {
    label: "header actions keep only reminder and assign buttons",
    pattern: /<div class="digital-avatar-action-row">[\s\S]*?openDigitalAvatarReminder[\s\S]*?openDigitalAvatarAssignModal[\s\S]*?<\/div>/
  },
  {
    label: "batch disable button removed from page header",
    pattern: /<div class="digital-avatar-action-row">(?:(?!批量停用)[\s\S])*<\/div>/
  },
  {
    label: "page switch hook",
    pattern: /showPage\("digitalAvatar"\)/
  },
  {
    label: "staff menu click hook",
    pattern: /openStaffDigitalAvatarManagement[\s\S]*showPage\("digitalAvatar"\)/
  }
];

const failures = checks.filter((check) => !check.pattern.test(html));

if (failures.length) {
  console.error("Missing required digital avatar management pieces:");
  failures.forEach((failure) => console.error(`- ${failure.label}`));
  process.exit(1);
}

console.log("digital avatar management checks passed");
