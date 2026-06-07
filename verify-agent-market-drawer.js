const fs = require("fs");
const path = require("path");

const filePath = path.join(__dirname, "智能平台与YonClaw融合新原型V260521.html");
const html = fs.readFileSync(filePath, "utf8");

const checks = [
  { label: "drawer mask markup", pattern: /id="agentMarketDetailMask"/ },
  { label: "drawer mask style", pattern: /\.agent-market-detail-mask\s*\{/ },
  { label: "drawer overlay style", pattern: /\.agent-market-detail-panel\s*\{\s*[\s\S]*position:fixed;/ },
  { label: "drawer right anchor", pattern: /\.agent-market-detail-panel\s*\{\s*[\s\S]*right:0;/ },
  { label: "drawer transform hidden", pattern: /\.agent-market-detail-panel\s*\{\s*[\s\S]*transform:translateX\(100%\)/ },
  { label: "drawer active transform", pattern: /\.agent-market-detail-panel\.active\s*\{\s*[\s\S]*transform:translateX\(0\)/ },
  { label: "content no reflow grid override removed", pattern: /agent-market-content\.detail-open\s*\{\s*[\s\S]*grid-template-columns:minmax\(0,1fr\) 420px;/, negate: true },
  { label: "mask click close binding", pattern: /agentMarketDetailMask\?\.addEventListener\("click", closeAgentMarketDetail\)/ },
  { label: "mask active toggled on open", pattern: /agentMarketDetailMask\?\.classList\.add\("active"\)/ },
  { label: "mask cleared on close", pattern: /agentMarketDetailMask\?\.classList\.remove\("active"\)/ }
];

const failures = checks.filter((check) => {
  const matched = check.pattern.test(html);
  return check.negate ? matched : !matched;
});

if (failures.length) {
  console.error("Missing required agent market drawer pieces:");
  failures.forEach((failure) => console.error(`- ${failure.label}`));
  process.exit(1);
}

console.log("agent market drawer checks passed");
