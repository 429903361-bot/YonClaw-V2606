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
    ok: /id="skillMarketProductMultiselect"/.test(html),
    message: "Product-line multiselect is missing from the skill market toolbar."
  },
  {
    ok: /id="skillMarketMinVersionMultiselect"/.test(html),
    message: "Min-version multiselect is missing from the skill market toolbar."
  },
  {
    ok: /name="skillMarketProducts"/.test(html) && /name="skillMarketMinVersions"/.test(html),
    message: "Skill market multiselect checkbox groups are incomplete."
  },
  {
    ok: /data-skill-market-min-version=/.test(html),
    message: "Skill market cards are missing min-version metadata."
  },
  {
    ok: /data-skill-market-product-lines=/.test(html),
    message: "Skill market cards are missing product-line metadata."
  },
  {
    ok: /function getSkillMarketSelectedValues\(/.test(html)
      && /skillMarketProductMultiselect/.test(html)
      && /skillMarketMinVersionMultiselect/.test(html),
    message: "Skill market multiselect helpers are missing."
  },
  {
    ok: /const selectedProducts = getSkillMarketSelectedValues\("skillMarketProducts"\)/.test(html)
      && /const selectedMinVersions = getSkillMarketSelectedValues\("skillMarketMinVersions"\)/.test(html),
    message: "Skill market filtering does not read multiselect values."
  },
  {
    ok: /const cardProducts = \(card\.dataset\.skillMarketProductLines \|\| ""\)/.test(html)
      && /selectedProducts\.some\(\(value\) => cardProducts\.includes\(value\)\)/.test(html)
      && /selectedMinVersions\.includes\(card\.dataset\.skillMarketMinVersion/.test(html),
    message: "Skill market filtering does not apply product/min-version multiselect logic."
  }
];

const failures = checks.filter((check) => !check.ok);

if (failures.length) {
  failures.forEach((failure) => console.error(`FAIL: ${failure.message}`));
  process.exit(1);
}

console.log("Skill market multiselect filter verification passed.");
