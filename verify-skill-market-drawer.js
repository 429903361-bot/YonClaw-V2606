const fs = require("fs");
const path = require("path");

const htmlFile = fs.readdirSync(__dirname).find((name) => name.endsWith(".html") && !name.endsWith(".bak"));

if (!htmlFile) {
  console.error("FAIL: No target HTML file found.");
  process.exit(1);
}

const html = fs.readFileSync(path.join(__dirname, htmlFile), "utf8");

const checks = [
  {
    ok: /id="skillMarketDetailMask"/.test(html) && /id="skillMarketDetailPanel"/.test(html),
    message: "Skill market drawer markup is missing."
  },
  {
    ok: /class="agent-market-detail-body"/.test(html)
      && /class="agent-market-detail-footer"/.test(html)
      && /key:\s*"basic"/.test(html)
      && /key:\s*"behavior"/.test(html),
    message: "Generic right-panel sections are missing."
  },
  {
    ok: /const skillMarketDetailMask = document\.getElementById\("skillMarketDetailMask"\);/.test(html),
    message: "Skill market drawer DOM bindings are missing."
  },
  {
    ok: /function openSkillMarketDetail\(card\)/.test(html) && /function closeSkillMarketDetail\(\)/.test(html),
    message: "Skill market drawer open/close handlers are missing."
  },
  {
    ok: /if \(action === "detail"\) \{\s*openSkillMarketDetail\(card\);/.test(html),
    message: "Skill market detail action still does not open the drawer."
  },
  {
    ok: /skillMarketDetailMask\?\.addEventListener\("click", closeSkillMarketDetail\)/.test(html)
      && /closeSkillMarketDetailButton\?\.addEventListener\("click", closeSkillMarketDetail\)/.test(html),
    message: "Skill market drawer close bindings are missing."
  },
  {
    ok: /renderDetailInfoGrid\(/.test(html)
      && /renderDetailSections\(/.test(html)
      && /label:\s*"产品线"/.test(html)
      && /label:\s*"最低支持版本"/.test(html)
      && /label:\s*"配置服务器地址"/.test(html),
    message: "Skill market drawer is not rendering generic create-skill fields."
  },
  {
    ok: !/renderSkillMarketPreviewField\("AU信息配置"/.test(html)
      && !/renderSkillMarketPreviewField\("智能工作任务"/.test(html)
      && !/renderSkillMarketPreviewField\("计量说明"/.test(html)
      && !/renderSkillMarketPreviewField\("AU（AU点数）"/.test(html),
    message: "Skill market drawer should not render AU configuration fields."
  }
];

const failures = checks.filter((check) => !check.ok);

if (failures.length) {
  failures.forEach((failure) => console.error(`FAIL: ${failure.message}`));
  process.exit(1);
}

console.log("Skill market drawer verification passed.");
