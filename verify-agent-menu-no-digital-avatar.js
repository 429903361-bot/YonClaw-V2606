const fs = require("fs");
const path = require("path");

const htmlFile = fs.readdirSync(process.cwd()).find((name) => name.endsWith(".html") && name.includes("YonClaw"));

if (!htmlFile) {
  console.error("Could not find target HTML prototype file.");
  process.exit(1);
}

const html = fs.readFileSync(path.join(process.cwd(), htmlFile), "utf8");

const agentSectionMatch = html.match(/<div class="mega-title">智能体<\/div>[\s\S]*?<div class="mega-grid">([\s\S]*?)<\/div>\s*<\/section>/);

if (!agentSectionMatch) {
  console.error("Could not find 智能体 menu section.");
  process.exit(1);
}

const agentGrid = agentSectionMatch[1];

const checks = [
  {
    label: "agent assistant management remains",
    pass: />智能助理管理<\/a>/.test(agentGrid)
  },
  {
    label: "agent digital avatar removed",
    pass: !/>数字分身管理<\/a>/.test(agentGrid)
  },
  {
    label: "agent common settings remains",
    pass: />通用配置<\/a>/.test(agentGrid)
  }
];

const failures = checks.filter((check) => !check.pass);

if (failures.length) {
  console.error("Missing required agent menu cleanup pieces:");
  failures.forEach((failure) => console.error(`- ${failure.label}`));
  process.exit(1);
}

console.log("agent menu no digital avatar checks passed");
