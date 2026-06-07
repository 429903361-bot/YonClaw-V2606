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
    label: "digital avatar tabs include running monitor",
    pattern: /data-digital-avatar-tab="management"[^>]*>数智分身管理[\s\S]*data-digital-avatar-tab="monitor"[^>]*>运行监控/
  },
  {
    label: "running monitor pane exists with collapsed filter card",
    pattern: /data-digital-avatar-pane="monitor"[\s\S]*digital-avatar-monitor-filter-card collapsed" id="digitalAvatarMonitorFilterCard"/
  },
  {
    label: "monitor filters include organization agent and date range",
    pattern: /筛选条件[\s\S]*组织[\s\S]*数智分身[\s\S]*智能体[\s\S]*日期范围[\s\S]*重置[\s\S]*查询/
  },
  {
    label: "monitor stats include activation sessions token and exception count",
    pattern: /已激活分身[\s\S]*在线分身[\s\S]*今日会话数[\s\S]*今日 Token[\s\S]*今日异常数/
  },
  {
    label: "runtime log table columns exist",
    pattern: /数智分身操作日志[\s\S]*数智分身ID[\s\S]*操作事件[\s\S]*执行结果[\s\S]*data-digital-avatar-runtime-detail="runtime-zhang"/
  },
  {
    label: "runtime detail modal exists",
    pattern: /id="digitalAvatarRuntimeDetailModal"[\s\S]*执行日志详情[\s\S]*id="digitalAvatarRuntimeMetaGrid"[\s\S]*id="digitalAvatarRuntimeStepList"/
  },
  {
    label: "runtime detail data and interaction hooks exist",
    pattern: /const digitalAvatarRuntimeDetailData = \{[\s\S]*"runtime-zhao"[\s\S]*setActiveDigitalAvatarTab\("management"\);[\s\S]*openDigitalAvatarRuntimeDetailModal/
  }
];

const failures = checks.filter((check) => !check.pattern.test(html));

if (failures.length) {
  console.error("Missing required digital avatar running monitor pieces:");
  failures.forEach((failure) => console.error(`- ${failure.label}`));
  process.exit(1);
}

console.log("digital avatar running monitor checks passed");
