const fs = require("fs");
const path = require("path");

const htmlFile = fs
  .readdirSync(".")
  .find((name) => name.endsWith(".html") && name.includes("YonClaw") && !name.endsWith(".bak"));

if (!htmlFile) {
  console.error("FAIL: No target HTML file found.");
  process.exit(1);
}

const html = fs.readFileSync(path.join(".", htmlFile), "utf8");
const tipText = "YonClaw客户端只上报领域预置智能体、企业智能体的对话日志。";
const failures = [];

if (!html.includes(tipText)) {
  failures.push("Dialog log page is missing the YonClaw reporting scope tip text.");
}

if (
  !/<div class="dialog-log-table-wrap">[\s\S]*?<div class="dialog-log-inline-tip"[^>]*>[\s\S]*?YonClaw客户端只上报领域预置智能体、企业智能体的对话日志。[\s\S]*?<\/div>[\s\S]*?<table class="dialog-log-table">/m.test(
    html
  )
) {
  failures.push("Dialog log tip is not rendered above the table content area.");
}

if (
  !/\.dialog-log-inline-tip\s*\{[\s\S]*position:\s*absolute;[\s\S]*top:\s*\d+px;[\s\S]*left:\s*\d+px;[\s\S]*\}/m.test(
    html
  )
) {
  failures.push("Dialog log tip styling does not pin the tip into the table header gap.");
}

if (failures.length) {
  failures.forEach((message) => console.error(`FAIL: ${message}`));
  process.exit(1);
}

console.log("Dialog log YonClaw reporting scope tip verification passed.");
