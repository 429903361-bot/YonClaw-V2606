const fs = require("fs");
const path = require("path");

const htmlFile = fs.readdirSync(process.cwd()).find((name) => name.endsWith(".html") && name.includes("YonClaw"));
const html = fs.readFileSync(path.join(process.cwd(), htmlFile), "utf8");

const checks = [
  {
    label: "hero stats wrapper markup",
    pattern: /<div class="agent-market-stats">[\s\S]*id="agentMarketTotalCount"[\s\S]*id="agentMarketTodayCount"[\s\S]*<\/div>\s*<div class="agent-market-hero-art"/
  },
  {
    label: "hero copy grid placement",
    pattern: /\.agent-market-hero-copy\s*\{[\s\S]*grid-column:1 \/ span 5;[\s\S]*grid-row:1;/
  },
  {
    label: "hero stats grid placement",
    pattern: /\.agent-market-stats\s*\{[\s\S]*grid-column:1 \/ span 5;[\s\S]*grid-row:2;[\s\S]*grid-template-columns:repeat\(5, minmax\(0,1fr\)\);/
  },
  {
    label: "hero art grid placement",
    pattern: /\.agent-market-hero-art\s*\{[\s\S]*grid-column:6;[\s\S]*grid-row:1 \/ span 2;/
  },
  {
    label: "page hero layout matches skill market pattern",
    pattern: /\.agent-market-page \.agent-market-hero\s*\{[\s\S]*grid-template-columns:repeat\(5, minmax\(0,1fr\)\) minmax\(220px,\s*\.95fr\);[\s\S]*grid-template-rows:auto auto;/
  }
];

const failures = checks.filter((check) => !check.pattern.test(html));
if (failures.length) {
  console.error("Missing required agent market hero-layout pieces:");
  failures.forEach((failure) => console.error(`- ${failure.label}`));
  process.exit(1);
}

console.log("agent market hero layout checks passed");
