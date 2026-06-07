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
    ok: /data-skill-market-product-lines=/.test(html),
    message: "Skill cards are missing product-line metadata for multi-line display."
  },
  {
    ok: !/☆\s*4\./.test(html) && !/评分<\/span>/.test(html),
    message: "Skill card rating stars were not removed."
  },
  {
    ok: /class="skill-market-card-products"/.test(html),
    message: "Skill card product-line field is missing."
  },
  {
    ok: /name="skillMarketProducts" value="YB旗舰版"/.test(html)
      && /name="skillMarketProducts" value="YB超级版"/.test(html)
      && /name="skillMarketProducts" value="YS标准版"/.test(html)
      && /name="skillMarketProducts" value="YS专业版"/.test(html),
    message: "Skill market product filter options were not expanded to detailed product lines."
  },
  {
    ok: /const cardProducts = \(card\.dataset\.skillMarketProductLines \|\| ""\)/.test(html)
      && /selectedProducts\.some\(\(value\) => cardProducts\.includes\(value\)\)/.test(html),
    message: "Skill market filtering does not support cards with multiple product lines."
  }
];

const failures = checks.filter((check) => !check.ok);

if (failures.length) {
  failures.forEach((failure) => console.error(`FAIL: ${failure.message}`));
  process.exit(1);
}

console.log("Skill market card verification passed.");
