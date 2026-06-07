const fs = require("fs");
const path = require("path");

const filePath = path.join(__dirname, "智能平台与YonClaw融合新原型V260521.html");
const html = fs.readFileSync(filePath, "utf8");

const checks = [
  { label: "agent market body layout", pattern: /class="agent-market-body"/ },
  { label: "agent market category list", pattern: /id="agentMarketCategoryList"/ },
  { label: "category count sync function", pattern: /function syncAgentMarketCategoryCounts\(\)/ },
  { label: "category active sync function", pattern: /function syncAgentMarketCategoryActive\(value\)/ },
  { label: "category click handler", pattern: /agentMarketCategoryList\?\.addEventListener\("click"/ }
];

const failures = checks.filter((check) => !check.pattern.test(html));

if (failures.length) {
  console.error("Missing required agent market category filter pieces:");
  failures.forEach((failure) => console.error(`- ${failure.label}`));
  process.exit(1);
}

console.log("agent market category filter checks passed");
