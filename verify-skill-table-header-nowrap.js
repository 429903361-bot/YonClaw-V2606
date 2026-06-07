const fs = require("fs");

const html = fs.readFileSync("智能平台与YonClaw融合新原型V260521.html", "utf8");

const checks = [
  {
    ok: /\.enterprise-head\s*,\s*\.enterprise-row\s*\{[\s\S]*grid-template-columns:\s*2fr\s+\.82fr\s+1fr\s+minmax\(132px,\s*\.82fr\)\s+\.8fr\s+\.76fr\s+\.7fr\s+1\.2fr\s+1\.82fr\s*;[\s\S]*min-width:\s*1420px\s*;/m.test(html),
    message: "Enterprise skill table columns do not reserve enough width for the minimum supported version header."
  },
  {
    ok: /\.enterprise-head\s*>\s*div\s*,\s*\.enterprise-row\s*>\s*div\s*\{[\s\S]*padding:\s*0 12px\s*;[\s\S]*\}\s*[\s\S]*?\.enterprise-head\s*>\s*div\s*\{[\s\S]*white-space:\s*nowrap\s*;/m.test(html),
    message: "Enterprise skill table header cells do not enforce single-line labels."
  }
];

const failures = checks.filter((check) => !check.ok);
if (failures.length) {
  failures.forEach((failure) => console.error(`FAIL: ${failure.message}`));
  process.exit(1);
}

console.log("Skill table header nowrap verification passed.");
