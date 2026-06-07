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
    label: "status filter includes activation failed",
    pattern: /<option>全部状态<\/option>[\s\S]*<option>未激活<\/option>[\s\S]*<option>激活失败<\/option>[\s\S]*<option>激活中<\/option>/
  },
  {
    label: "failed status style exists",
    pattern: /\.digital-avatar-status\.failed\s*\{[\s\S]*color:#e60012;[\s\S]*background:#ffe9ea;/
  },
  {
    label: "pending row shows detail and activate",
    pattern: /<span class="digital-avatar-status pending">未激活<\/span>[\s\S]*data-digital-avatar-detail="avatar-li">详情<\/button><a>激活<\/a>/
  },
  {
    label: "activation failed row exists and shows detail activate",
    pattern: /周沐澄[\s\S]*<span class="digital-avatar-status failed">激活失败<\/span>[\s\S]*data-digital-avatar-detail="avatar-zhou-failed">详情<\/button><a>激活<\/a>/
  },
  {
    label: "disabled row hides stop action",
    pattern: /赵语宸[\s\S]*<span class="digital-avatar-status disabled">已停用<\/span>[\s\S]*data-digital-avatar-detail="avatar-zhao">详情<\/button><\/div><\/td>/
  },
  {
    label: "expired row hides stop action",
    pattern: /孙若溪[\s\S]*<span class="digital-avatar-status expired">已过期<\/span>[\s\S]*data-digital-avatar-detail="avatar-sun">详情<\/button><\/div><\/td>/
  },
  {
    label: "activation failed detail data exists",
    pattern: /"avatar-zhou-failed":\s*\{[\s\S]*statusText:\s*"激活失败"[\s\S]*statusClass:\s*"failed"/
  }
];

const failures = checks.filter((check) => !check.pattern.test(html));

if (failures.length) {
  console.error("Missing required digital avatar status action pieces:");
  failures.forEach((failure) => console.error(`- ${failure.label}`));
  process.exit(1);
}

console.log("digital avatar status actions checks passed");
