const fs = require("fs");

const html = fs.readFileSync("智能平台与YonClaw融合新原型V260521.html", "utf8");

const checks = [
  {
    ok: !/label class="required">版本号<\/label>/.test(html),
    message: "Agent create form should remove the version field."
  },
  {
    ok: /id="agentProductLineMultiselect"/.test(html),
    message: "Agent create form is missing the product-line multiselect."
  },
  {
    ok: /name="agentProductLines" value="YonBIP高级版"/.test(html) && /name="agentProductLines" value="YonSuite"/.test(html),
    message: "Agent create form product-line options are incomplete."
  },
  {
    ok: /id="agentAdaptVersionMultiselect"/.test(html),
    message: "Agent create form is missing the adapt-version multiselect."
  },
  {
    ok: /name="agentAdaptVersions" value="V3R5"/.test(html) && /name="agentAdaptVersions" value="V3R6"/.test(html) && /name="agentAdaptVersions" value="V5R0"/.test(html),
    message: "Agent create form adapt-version options are incomplete."
  },
  {
    ok: /renderAgentMarketPreviewField\("产品线", renderAgentMarketPreviewChipValue\(config\.productLine\), \{ raw: true \}\)/.test(html),
    message: "Preview should render product lines as tag chips."
  },
  {
    ok: /renderAgentMarketPreviewField\("适配版本", renderAgentMarketPreviewChipValue\(config\.adaptVersion\), \{ raw: true \}\)/.test(html),
    message: "Preview should render adapt versions as tag chips."
  }
];

const failures = checks.filter((check) => !check.ok);
if (failures.length) {
  failures.forEach((failure) => console.error(`FAIL: ${failure.message}`));
  process.exit(1);
}

console.log("Agent create form multiselect verification passed.");
