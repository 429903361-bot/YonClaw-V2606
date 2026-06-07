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
    label: "expiry reminder button stays in page header with assign action",
    pass: /<div class="digital-avatar-action-row">[\s\S]*?<button class="digital-avatar-btn" id="openDigitalAvatarReminder" type="button">到期提醒<\/button>[\s\S]*?<button class="digital-avatar-btn primary" id="openDigitalAvatarAssignModal" type="button">分配分身<\/button>[\s\S]*?<\/div>/.test(html)
  },
  {
    label: "expiry reminder modal includes selected count and selected toggle",
    pass: /id="digitalAvatarReminderSelectedCount"[\s\S]*?id="toggleDigitalAvatarReminderSelected"/.test(html)
  },
  {
    label: "search input supports user name email and phone",
    pass: /id="digitalAvatarReminderSearchInput"[^>]*placeholder="请输入用户名称\/邮箱\/手机号"/.test(html)
  },
  {
    label: "selected list panel exists",
    pass: /id="digitalAvatarReminderSelectedPanel"[\s\S]*?id="digitalAvatarReminderSelectedList"/.test(html)
  },
  {
    label: "reminder table body is data driven",
    pass: /<tbody id="digitalAvatarReminderTableBody"><\/tbody>/.test(html)
  },
  {
    label: "member dataset includes Yang Ke search fixture",
    pass: /const digitalAvatarReminderMembers = \[[\s\S]*?name: "杨柯"[\s\S]*?phone: "13500181977"[\s\S]*?email: "yangke@yonyou\.com"/.test(html)
  },
  {
    label: "filtered member renderer exists",
    pass: /function getDigitalAvatarReminderFilteredMembers\(\)[\s\S]*?function renderDigitalAvatarReminderTable\(\)/.test(html)
  },
  {
    label: "selected summary and selected list renderer exist",
    pass: /function renderDigitalAvatarReminderSelectedList\(\)[\s\S]*?function renderDigitalAvatarReminderSummary\(\)/.test(html)
  },
  {
    label: "selected cards include remove button",
    pass: /data-digital-avatar-reminder-selected-remove=/.test(html)
  },
  {
    label: "search input updates reminder keyword",
    pass: /digitalAvatarReminderSearchInput\?\.addEventListener\("input",[\s\S]*?updateDigitalAvatarReminderKeyword\(/.test(html)
  },
  {
    label: "select all checkbox drives visible member selection",
    pass: /digitalAvatarReminderSelectAll\?\.addEventListener\("change",[\s\S]*?getDigitalAvatarReminderVisibleMembers\(\)/.test(html)
  },
  {
    label: "selected toggle expands selected list",
    pass: /digitalAvatarReminderSelectedToggle\?\.addEventListener\("click",[\s\S]*?selectedExpanded = !digitalAvatarReminderState\.selectedExpanded/.test(html)
  },
  {
    label: "selected remove handler updates shared selected state",
    pass: /digitalAvatarReminderSelectedList\?\.addEventListener\("click",[\s\S]*?selectedIds\.delete\(button\.dataset\.digitalAvatarReminderSelectedRemove\)[\s\S]*?renderDigitalAvatarReminder\(\)/.test(html)
  },
  {
    label: "confirm action requires at least one selected member",
    pass: /function confirmDigitalAvatarReminderModal\(\) \{[\s\S]*?if \(!digitalAvatarReminderState\.selectedIds\.size\) \{[\s\S]*?alert\("请选择至少一个通知成员"\)/.test(html)
  }
];

const failures = checks.filter((check) => !check.pass);

if (failures.length) {
  console.error("Missing required digital avatar expiry reminder pieces:");
  failures.forEach((failure) => console.error(`- ${failure.label}`));
  process.exit(1);
}

console.log("digital avatar expiry reminder checks passed");
