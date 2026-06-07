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
    ok: !/<th>\s*原厂智能体\s*<\/th>/.test(html),
    message: "Dialog log table header still includes the original-agent column."
  },
  {
    ok: !/renderDialogLogTable\(\)\s*\{[\s\S]*?<td><span class="dialog-log-origin-name"/.test(html),
    message: "Dialog log rows still render the original-agent table cell."
  }
];

const failures = checks.filter((check) => !check.ok);

if (failures.length) {
  failures.forEach((failure) => console.error(`FAIL: ${failure.message}`));
  process.exit(1);
}

console.log("Dialog log original-agent column removal verification passed.");
