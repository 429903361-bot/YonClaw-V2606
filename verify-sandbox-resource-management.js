const fs = require("fs");
const path = require("path");

const htmlFile = fs.readdirSync(process.cwd()).find((name) => name.endsWith(".html") && name.includes("YonClaw"));

if (!htmlFile) {
  console.error("Could not find target HTML prototype file.");
  process.exit(1);
}

const html = fs.readFileSync(path.join(process.cwd(), htmlFile), "utf8");

const checks = [
  {
    label: "menu entry renamed to digital avatar management",
    pattern: /id="openStaffDigitalAvatarManagement"[^>]*>数智分身管理<\/a>/
  },
  {
    label: "digital avatar work tab renamed",
    pattern: /<div class="work-tab active">数智分身管理 <span>×<\/span><\/div>/
  },
  {
    label: "digital avatar page title renamed",
    pattern: /<h1>数智分身管理<\/h1>/
  },
  {
    label: "assign button has dedicated hook",
    pattern: /<button class="digital-avatar-btn primary" id="openDigitalAvatarAssignModal" type="button">分配分身<\/button>/
  },
  {
    label: "digital avatar assign uses access only collaborator modal",
    pattern: /function openDigitalAvatarAssignModal\(\)\s*{\s*openCollaboratorModal\(\{\s*accessTarget:\s*\{\s*kind:\s*"digital-avatar-assign"/
  },
  {
    label: "digital avatar assign target supports empty default selection",
    pattern: /let digitalAvatarAssignScopeState = \{ allVisible: false, selected: \[\] \};/
  },
  {
    label: "digital avatar assign modal hides collaborator tab and opens access tab",
    pattern: /const accessOnly = !!options\.accessOnly;[\s\S]*collaboratorsTab\.hidden = marketAccessOnly \|\| accessOnly;[\s\S]*openCollaboratorModal\(\{ fromStaff: true, staffCard: card, tab: "access", accessOnly: true \}\);/
  }
];

const failures = checks.filter((check) => !check.pattern.test(html));

if (failures.length) {
  console.error("Missing required sandbox resource management pieces:");
  failures.forEach((failure) => console.error(`- ${failure.label}`));
  process.exit(1);
}

console.log("sandbox resource management checks passed");
