const fs = require("fs");
const path = require("path");

const htmlFile = fs.readdirSync(".").find((name) => name.endsWith(".html") && !name.endsWith(".bak"));

if (!htmlFile) {
  console.error("FAIL: No target HTML file found in the current directory.");
  process.exit(1);
}

const html = fs.readFileSync(path.join(".", htmlFile), "utf8");

const checks = [
  {
    ok: /id="agentMarketSwitchLink"[^>]*>切换至技能中心</.test(html),
    message: "Agent center title switch link is missing."
  },
  {
    ok: /id="skillMarketPage"/.test(html),
    message: "Skill center page container is missing."
  },
  {
    ok: /id="skillMarketSwitchLink"[^>]*>切换至智能体中心</.test(html),
    message: "Skill center reverse switch link is missing."
  },
  {
    ok: /id="skillMarketSearchInput"/.test(html) && /id="skillMarketCategoryList"/.test(html) && /id="skillMarketGrid"/.test(html),
    message: "Skill center filters or grid container is incomplete."
  },
  {
    ok: (html.match(/data-skill-market-card/g) || []).length >= 8,
    message: "Skill center cards are missing or incomplete."
  },
  {
    ok: /if \(page === "skillMarket"\) skillMarketPage\?\.classList\.add\("active"\);/.test(html),
    message: "showPage() does not activate the skill center page."
  },
  {
    ok: /function showSkillMarketPage\(\)\s*\{\s*showPage\("skillMarket"\);/.test(html),
    message: "showSkillMarketPage() is missing."
  },
  {
    ok: /addEventListener\("click",\s*showSkillMarketPage\)/.test(html) || /agentMarketSwitchLink\?\..*showSkillMarketPage/.test(html),
    message: "The switch-to-skill-center click binding is missing."
  },
  {
    ok: /skillMarketSwitchLink\?\..*showAgentMarketPage/.test(html),
    message: "The switch-back-to-agent-center click binding is missing."
  },
  {
    ok: /function applySkillMarketFilters\(/.test(html) && /function setSkillMarketCardStatus\(/.test(html),
    message: "Skill center filter or status toggle logic is missing."
  }
];

const failures = checks.filter((check) => !check.ok);

if (failures.length) {
  failures.forEach((failure) => console.error(`FAIL: ${failure.message}`));
  process.exit(1);
}

console.log("Skill center verification passed.");
