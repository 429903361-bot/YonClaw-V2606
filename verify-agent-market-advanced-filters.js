const fs = require("fs");
const path = require("path");

const filePath = path.join(__dirname, "智能平台与YonClaw融合新原型V260521.html");
const html = fs.readFileSync(filePath, "utf8");

const checks = [
  { label: "agent market source filter", pattern: /id="agentMarketSourceFilter"/ },
  { label: "agent market sort filter", pattern: /id="agentMarketSortFilter"/ },
  { label: "source filter option preset", pattern: /<option value="preset">领域预置<\/option>/ },
  { label: "source filter option custom", pattern: /<option value="custom">租户自定义<\/option>/ },
  { label: "source tag style", pattern: /\.agent-market-tag\.source/ },
  { label: "sort helper", pattern: /function sortAgentMarketCards\(cards, sortMode\)/ },
  { label: "source filter listener", pattern: /agentMarketSourceFilter\?\.addEventListener\("change", applyAgentMarketFilters\)/ },
  { label: "sort filter listener", pattern: /agentMarketSortFilter\?\.addEventListener\("change", applyAgentMarketFilters\)/ },
  { label: "source dataset", pattern: /data-market-source="(preset|custom)"/ },
  { label: "usage dataset", pattern: /data-market-usage="\d+"/ },
  { label: "created dataset", pattern: /data-market-created="\d+"/ }
];

const failures = checks.filter((check) => !check.pattern.test(html));

if (failures.length) {
  console.error("Missing required agent market advanced filter pieces:");
  failures.forEach((failure) => console.error(`- ${failure.label}`));
  process.exit(1);
}

console.log("agent market advanced filter checks passed");
