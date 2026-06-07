const fs = require("fs");
const path = require("path");

const htmlFile = fs.readdirSync(process.cwd()).find((name) => name.endsWith(".html") && name.includes("YonClaw"));
const html = fs.readFileSync(path.join(process.cwd(), htmlFile), "utf8");

const checks = [
  { label: "today stat markup", pattern: /id="agentMarketTodayCount"/ },
  { label: "today stat icon selector", pattern: /\.agent-market-page \.agent-market-stat\[data-stat-icon="today"\]/ },
  { label: "today stat data", pattern: /const agentMarketStats = \{ total: \d+, up: \d+, wait: \d+, down: \d+, today: \d+ \};/ },
  { label: "today stat sync", pattern: /if \(agentMarketTodayCount\) agentMarketTodayCount\.textContent = String\(agentMarketStats\.today\);/ }
];

const failures = checks.filter((check) => !check.pattern.test(html));
if (failures.length) {
  console.error("Missing required agent market today-stat pieces:");
  failures.forEach((failure) => console.error(`- ${failure.label}`));
  process.exit(1);
}

console.log("agent market today stat checks passed");
