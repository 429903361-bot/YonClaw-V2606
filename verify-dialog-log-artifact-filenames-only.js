const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");

const htmlFile = fs.readdirSync(process.cwd()).find((name) => name.endsWith(".html") && name.includes("YonClaw") && !name.endsWith(".bak"));

if (!htmlFile) {
  console.error("FAIL: No target HTML file found.");
  process.exit(1);
}

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1920, height: 1000 } });
  const fileUrl = `file:///${encodeURI(path.resolve(htmlFile).replace(/\\/g, "/"))}`;

  await page.goto(fileUrl);
  await page.evaluate(() => {
    if (typeof showDialogLogPage === "function") {
      showDialogLogPage({ openDetail: true });
    }
  });
  await page.waitForTimeout(200);

  const artifacts = await page.evaluate(() => {
    return Array.from(document.querySelectorAll("#dialogLogDetailContent .dialog-log-artifact-item")).map((item) => ({
      name: item.querySelector(".dialog-log-artifact-name")?.textContent?.trim() || "",
      type: item.querySelector(".dialog-log-artifact-icon")?.textContent?.trim() || "",
      hasDescription: Boolean(item.querySelector(".dialog-log-artifact-desc")),
      hasMeta: Boolean(item.querySelector(".dialog-log-artifact-meta"))
    }));
  });

  await browser.close();

  if (!artifacts.length) {
    console.error("FAIL: No dialog log artifacts were rendered in the detail drawer.");
    process.exit(1);
  }

  const failures = artifacts.flatMap((artifact) => {
    const messages = [];
    if (artifact.hasDescription) {
      messages.push(`FAIL: ${artifact.name || "(unnamed)"} still renders a description line.`);
    }
    if (artifact.hasMeta) {
      messages.push(`FAIL: ${artifact.name || "(unnamed)"} still renders right-side size metadata.`);
    }
    if (!/\.[a-z0-9]+$/i.test(artifact.name)) {
      messages.push(`FAIL: ${artifact.name || "(unnamed)"} does not end with a visible file extension.`);
    }
    if (!artifact.type) {
      messages.push(`FAIL: ${artifact.name || "(unnamed)"} is missing its file-type badge.`);
    }
    return messages;
  });

  if (failures.length) {
    failures.forEach((message) => console.error(message));
    process.exit(1);
  }

  console.log("Dialog log artifact list shows only filename rows with file-type badges.");
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
