const fs = require("fs");

const htmlFile = fs.readdirSync(process.cwd()).find((name) => name.endsWith(".html") && !name.endsWith(".bak"));

if (!htmlFile) {
  console.error("FAIL: No target HTML file found.");
  process.exit(1);
}

const html = fs.readFileSync(htmlFile, "utf8");

const checks = [
  {
    ok: !/id="cskSlug"/.test(html),
    message: "Slug field should be removed from the create-skill modal."
  },
  {
    ok: !/id="cskVersion"/.test(html),
    message: "Version field should be removed from the create-skill modal."
  },
  {
    ok: /id="cskProductLineMultiselect"/.test(html),
    message: "Product-line multiselect is missing."
  },
  {
    ok: /YB旗舰版/.test(html) && /YB超级版/.test(html) && /YS标准版/.test(html) && /YS专业版/.test(html) && /NCC/.test(html),
    message: "Product-line options are incomplete."
  },
  {
    ok: /id="cskAuTask"/.test(html) && /id="cskAuDesc"/.test(html) && /id="cskAuPoint"/.test(html),
    message: "AU configuration fields are incomplete."
  },
  {
    ok: /<div>最低支持版本<\/div>/.test(html),
    message: "Enterprise list header was not updated to 最低支持版本."
  },
  {
    ok: /const selectedProductLines =/.test(html),
    message: "Publish logic does not collect selected product lines."
  },
  {
    ok: /const auTask =/.test(html) && /const auDesc =/.test(html) && /const auPoint =/.test(html),
    message: "Publish logic does not collect AU configuration fields."
  }
];

const failures = checks.filter((check) => !check.ok);
if (failures.length) {
  failures.forEach((failure) => console.error(`FAIL: ${failure.message}`));
  process.exit(1);
}

console.log("Skill create form verification passed.");
