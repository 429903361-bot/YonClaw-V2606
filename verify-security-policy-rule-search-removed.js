const fs = require("fs");

const htmlFile = fs.readdirSync(process.cwd()).find((name) => name.endsWith(".html") && name.includes("YonClaw") && !name.endsWith(".bak"));

if (!htmlFile) {
  console.error("FAIL: No target HTML file found.");
  process.exit(1);
}

const html = fs.readFileSync(htmlFile, "utf8");

if (/placeholder="搜索配置项名称"/.test(html)) {
  console.error("FAIL: Rule page search input should be removed.");
  process.exit(1);
}

if (/data-rule-field="keyword"/.test(html)) {
  console.error("FAIL: Rule page should no longer render a keyword field.");
  process.exit(1);
}

if (/dataset\.ruleField === "keyword"/.test(html)) {
  console.error("FAIL: Rule page should not keep keyword input handling after removing the search box.");
  process.exit(1);
}

console.log("Security policy rule search removal verification passed.");
