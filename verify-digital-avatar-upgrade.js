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
    label: "digital avatar tabs include upgrade tab",
    pattern: /data-digital-avatar-tab="management"[^>]*>数智分身管理[\s\S]*data-digital-avatar-tab="monitor"[^>]*>运行监控[\s\S]*data-digital-avatar-tab="upgrade"[^>]*>版本升级/
  },
  {
    label: "upgrade pane exists",
    pattern: /data-digital-avatar-pane="upgrade"[\s\S]*当前版本[\s\S]*最新版本[\s\S]*运行天数[\s\S]*最近升级时间/
  },
  {
    label: "upgrade filters include status and date range",
    pattern: /升级状态[\s\S]*全部状态[\s\S]*开始时间[\s\S]*结束时间[\s\S]*重置[\s\S]*查询/
  },
  {
    label: "upgrade table contains version history rows",
    pattern: /版本号[\s\S]*升级时间[\s\S]*升级状态[\s\S]*升级耗时[\s\S]*V2\.7\.0[\s\S]*2026-06-15 00:12[\s\S]*升级成功/
  },
  {
    label: "upgrade pagination exists",
    pattern: /共 5 条[\s\S]*10 条\/页[\s\S]*跳至[\s\S]*页/
  }
];

const failures = checks.filter((check) => !check.pattern.test(html));

if (failures.length) {
  console.error("Missing required digital avatar upgrade pieces:");
  failures.forEach((failure) => console.error(`- ${failure.label}`));
  process.exit(1);
}

console.log("digital avatar upgrade checks passed");
