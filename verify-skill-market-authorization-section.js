const fs = require("fs");
const path = require("path");

const htmlFile = fs.readdirSync(__dirname).find((name) => name.endsWith(".html") && !name.endsWith(".bak"));

if (!htmlFile) {
  console.error("FAIL: No target HTML file found.");
  process.exit(1);
}

const html = fs.readFileSync(path.join(__dirname, htmlFile), "utf8");
const sectionSourceMatch = html.match(/function buildSkillMarketDetailSections\(config\)\s*\{([\s\S]*?)\n\s*function openSkillMarketDetail\(card\)/);

if (!sectionSourceMatch) {
  console.error("FAIL: Could not locate buildSkillMarketDetailSections(config).");
  process.exit(1);
}

const sectionSource = sectionSourceMatch[1];

const checks = [
  {
    ok: /title:\s*"授权范围"/.test(sectionSource),
    message: "Skill market detail board should render an authorization scope section."
  },
  {
    ok: /label:\s*"已分配权限范围"/.test(sectionSource),
    message: "Skill market detail board should keep the assigned scope field."
  },
  {
    ok: !/title:\s*"额外信息"/.test(sectionSource),
    message: "Skill market detail board should not render the extra info section title."
  },
  {
    ok: !/label:\s*"默认启用",\s*value:\s*config\.defaultEnabled/.test(sectionSource),
    message: "Skill market detail board should not render the default enabled field in the detail board."
  },
  {
    ok: !/label:\s*"说明",\s*value:\s*"当前右侧看板仅展示创建技能配置项与扩展信息，不展示 AU 相关字段。"/.test(sectionSource),
    message: "Skill market detail board should not render the explanation field."
  }
];

const failures = checks.filter((check) => !check.ok);

if (failures.length) {
  failures.forEach((failure) => console.error(`FAIL: ${failure.message}`));
  process.exit(1);
}

console.log("Skill market authorization section verification passed.");
