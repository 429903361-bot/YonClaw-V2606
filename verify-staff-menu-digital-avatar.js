const fs = require("fs");
const path = require("path");

const htmlFile = fs.readdirSync(process.cwd()).find((name) => name.endsWith(".html") && name.includes("YonClaw"));

if (!htmlFile) {
  console.error("Could not find target HTML prototype file.");
  process.exit(1);
}

const html = fs.readFileSync(path.join(process.cwd(), htmlFile), "utf8");

const staffSectionMatch = html.match(/<div class="mega-title">数智员工<\/div>[\s\S]*?<div class="mega-grid">([\s\S]*?)<\/div>\s*<\/section>/);

if (!staffSectionMatch) {
  console.error("Could not find 数智员工 menu section.");
  process.exit(1);
}

const staffGrid = staffSectionMatch[1];

const checks = [
  {
    label: "staff management remains",
    pass: /id="openStaffManagement"[^>]*>数智员工管理<\/a>/.test(staffGrid)
  },
  {
    label: "staff skill management removed",
    pass: !/>技能管理<\/a>/.test(staffGrid)
  },
  {
    label: "staff digital avatar management added",
    pass: /id="openStaffDigitalAvatarManagement"[^>]*>数智分身管理<\/a>/.test(staffGrid)
  },
  {
    label: "staff custom rules remains",
    pass: />自定义规则管理<\/a>/.test(staffGrid)
  },
  {
    label: "staff digital avatar click routes to digital avatar page",
    pass: /openStaffDigitalAvatarManagement[\s\S]*showPage\("digitalAvatar"\)/.test(html)
  }
];

const failures = checks.filter((check) => !check.pass);

if (failures.length) {
  console.error("Missing required staff menu digital avatar pieces:");
  failures.forEach((failure) => console.error(`- ${failure.label}`));
  process.exit(1);
}

console.log("staff menu digital avatar checks passed");
