const fs = require("fs");
const path = require("path");

const htmlFile = fs.readdirSync(".").find((name) => name.endsWith(".html") && !name.endsWith(".bak"));

if (!htmlFile) {
  console.error("FAIL: No target HTML file found.");
  process.exit(1);
}

const html = fs.readFileSync(path.join(".", htmlFile), "utf8");
const channelFilterMatch = html.match(
  /<label>\s*渠道\s*<\/label>\s*<select class="dialog-log-select">([\s\S]*?)<\/select>/
);

if (!channelFilterMatch) {
  console.error("FAIL: Dialog log channel filter select was not found.");
  process.exit(1);
}

const options = Array.from(
  channelFilterMatch[1].matchAll(/<option>\s*([^<]+?)\s*<\/option>/g),
  (match) => match[1].trim()
);

const expectedOptions = ["全部", "无", "微信", "友空间"];

if (JSON.stringify(options) !== JSON.stringify(expectedOptions)) {
  console.error(
    `FAIL: Dialog log channel filter options are ${JSON.stringify(options)}, expected ${JSON.stringify(expectedOptions)}.`
  );
  process.exit(1);
}

console.log("Dialog log channel filter options verification passed.");
