const fs = require("fs");
const path = require("path");

const htmlFile = fs.readdirSync(process.cwd()).find((name) => name.endsWith(".html") && !name.endsWith(".bak"));

if (!htmlFile) {
  console.error("FAIL: No target HTML file found.");
  process.exit(1);
}

const html = fs.readFileSync(path.join(process.cwd(), htmlFile), "utf8");

const checks = [
  {
    ok: /function syncSkillMarketCardActions\(card\)[\s\S]*?\{\s*action:\s*"detail"[\s\S]*?\{\s*action:\s*"history",\s*label:\s*"历史版本"/.test(html),
    message: "Skill market card actions are missing the history button."
  },
  {
    ok: /function openSkillMarketVersionHistory\(card\)\s*\{/.test(html),
    message: "Skill market is missing a dedicated history bridge function."
  },
  {
    ok: /if \(action === "history"\)\s*\{\s*openSkillMarketVersionHistory\(card\);\s*return;\s*\}/.test(html),
    message: "Skill market click handler does not route the history action to the version history modal."
  },
  {
    ok: /title\.textContent = name \? `版本历史 - \$\{name\}` : "版本历史";/.test(html)
      && /skillVersionHistoryBody\.innerHTML = \[[\s\S]*?renderSkillVersionCard\(/.test(html),
    message: "Skill version history modal rendering logic is missing."
  }
];

const failures = checks.filter((check) => !check.ok);

if (failures.length) {
  failures.forEach((failure) => console.error(`FAIL: ${failure.message}`));
  process.exit(1);
}

console.log("Skill market history interaction passed.");
