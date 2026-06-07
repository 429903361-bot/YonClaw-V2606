const fs = require("fs");
const path = require("path");

const htmlFile = fs.readdirSync(".").find((name) => name.endsWith(".html") && !name.endsWith(".bak"));

if (!htmlFile) {
  console.error("FAIL: No target HTML file found.");
  process.exit(1);
}

const html = fs.readFileSync(path.join(".", htmlFile), "utf8");

const checks = [
  {
    ok: /grid-template-columns:minmax\(260px,1\.2fr\) repeat\(6, minmax\(0,.72fr\)\);/.test(html),
    message: "Skill market toolbar grid is not configured for a single-row 7-column layout."
  },
  {
    ok: /grid-template-columns:minmax\(260px,1\.2fr\) repeat\(6, minmax\(0,.72fr\)\);[\s\S]*gap:10px;/.test(html),
    message: "Skill market toolbar spacing was not tightened for single-row layout."
  }
];

const failures = checks.filter((check) => !check.ok);

if (failures.length) {
  failures.forEach((failure) => console.error(`FAIL: ${failure.message}`));
  process.exit(1);
}

console.log("Skill market toolbar single-row verification passed.");
