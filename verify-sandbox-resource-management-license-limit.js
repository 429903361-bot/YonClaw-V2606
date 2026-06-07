const fs = require("fs");
const path = require("path");

const htmlFile = fs.readdirSync(process.cwd()).find((name) => name.endsWith(".html") && name.includes("YonClaw"));

if (!htmlFile) {
  console.error("FAIL: No target HTML file found.");
  process.exit(1);
}

(async () => {
  const { chromium } = require("playwright");
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1600, height: 1000 } });
  const fileUrl = "file:///" + path.join(process.cwd(), htmlFile).replace(/\\/g, "/");
  let dialogMessage = "";

  page.on("dialog", async (dialog) => {
    dialogMessage = dialog.message();
    await dialog.accept();
  });

  await page.goto(fileUrl);
  await page.waitForLoadState("load");

  await page.evaluate(() => {
    if (typeof showPage === "function") showPage("digitalAvatar");
  });
  await page.waitForSelector("#digitalAvatarPage.active");

  await page.locator("#openDigitalAvatarAssignModal").click();
  await page.waitForSelector("#collaboratorModal.active");

  await page.locator('#collaboratorModal [data-access-type="org"]').click();
  await page.locator('#accessPickerList [data-access-id="org-yonyou"]').click();
  await page.locator('#collaboratorModal [data-access-type="role"]').click();
  await page.locator('#accessPickerList [data-access-id="role-org"]').click();
  await page.locator("#saveCollaborators").click();

  await page.waitForTimeout(200);

  const modalStillOpen = await page.locator("#collaboratorModal.active").count();

  await browser.close();

  const expectedMessage = "当前已选用户数超过已购买的用户许可数10，请重新选择。";
  if (dialogMessage !== expectedMessage) {
    throw new Error(`Expected alert message to be "${expectedMessage}", got "${dialogMessage || "empty"}".`);
  }

  if (!modalStillOpen) {
    throw new Error("Collaborator modal should remain open after license validation fails.");
  }

  console.log("Sandbox resource management license-limit verification passed.");
})().catch((error) => {
  console.error(`FAIL: ${error?.message || error}`);
  process.exit(1);
});
