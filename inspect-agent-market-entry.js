const fs = require("fs");
const path = require("path");

const htmlFile = fs.readdirSync(process.cwd()).find((name) => name.endsWith(".html") && name.includes("YonClaw"));
if (!htmlFile) {
  console.error("html file not found");
  process.exit(1);
}

const html = fs.readFileSync(path.join(process.cwd(), htmlFile), "utf8");

const checks = [
  { label: "agent market entry click handler", pattern: /document\.getElementById\("openAgentSkillMarket"\)\?\.addEventListener\("click", \(\) => \{\s*closeMenu\(\);\s*showAgentMarketPage\(\);\s*fallbackShowPage\("agentMarketPage"\);\s*\}\);/s },
  { label: "showPage activates agent market", pattern: /if \(page === "agentMarket"\) agentMarketPage\?\.classList\.add\("active"\);/ },
  { label: "agent market active style", pattern: /\.agent-market-page\.active\s*\{\s*display:grid;/s }
];

const failures = checks.filter((check) => !check.pattern.test(html));
if (failures.length) {
  console.error("entry wiring check failed:");
  failures.forEach((failure) => console.error(`- ${failure.label}`));
  process.exit(1);
}

console.log("agent market entry wiring checks passed");
