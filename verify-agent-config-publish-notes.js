const fs = require("fs");
const path = require("path");

const htmlFile = fs.readdirSync(process.cwd()).find((name) => name.endsWith(".html") && !name.endsWith(".bak"));

if (!htmlFile) {
  console.error("FAIL: No target HTML file found.");
  process.exit(1);
}

const TEXT = {
  noteRequired: "\u8bf7\u8f93\u5165\u66f4\u65b0\u8bf4\u660e",
  notes: "\u672c\u6b21\u66f4\u65b0\u8865\u5145\u4e86\u53d1\u5e03\u8bf4\u660e\u5f39\u7a97\u4e0e\u63d0\u4ea4\u6821\u9a8c\u3002",
  title: "\u66f4\u65b0\u8bf4\u660e"
};

(async () => {
  const { chromium } = require("playwright");
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1600, height: 1000 } });
  const fileUrl = "file:///" + path.join(process.cwd(), htmlFile).replace(/\\/g, "/");

  await page.goto(fileUrl);
  await page.evaluate(() => {
    if (typeof openConfigPage === "function") openConfigPage("list", { mode: "create" });
  });
  await page.waitForSelector("#configPage.active");

  await page.click("#configSavePublish");
  await page.waitForSelector("#agentPublishNoteModal.active");

  const initialModalState = await page.evaluate(() => ({
    title: document.querySelector("#agentPublishNoteModal .modal-titlebar span")?.textContent.trim() || "",
    configActive: document.getElementById("configPage")?.classList.contains("active") || false,
    textareaValue: document.getElementById("agentPublishNotes")?.value || "",
    firstCardStatus: document.querySelector("#listPage .agent-card .status")?.textContent.trim() || ""
  }));

  if (initialModalState.title !== TEXT.title) {
    throw new Error(`Publish notes modal should use title "${TEXT.title}", got "${initialModalState.title}".`);
  }
  if (!initialModalState.configActive) {
    throw new Error("Config page should remain active while publish notes modal is open.");
  }
  if (initialModalState.textareaValue !== "") {
    throw new Error("Publish notes textarea should start empty.");
  }
  if (initialModalState.firstCardStatus === "\u5df2\u53d1\u5e03") {
    throw new Error("Agent should not publish before the notes form is submitted.");
  }

  let alertMessage = "";
  page.once("dialog", async (dialog) => {
    alertMessage = dialog.message();
    await dialog.accept();
  });
  await page.click("#saveAgentPublishNotes");
  await page.waitForTimeout(50);

  if (!alertMessage.includes(TEXT.noteRequired)) {
    throw new Error(`Empty publish notes should show "${TEXT.noteRequired}", got "${alertMessage}".`);
  }

  const afterFailedSubmit = await page.evaluate(() => ({
    modalActive: document.getElementById("agentPublishNoteModal")?.classList.contains("active") || false,
    configActive: document.getElementById("configPage")?.classList.contains("active") || false
  }));

  if (!afterFailedSubmit.modalActive || !afterFailedSubmit.configActive) {
    throw new Error("Validation failure should keep both the publish notes modal and config page open.");
  }

  await page.fill("#agentPublishNotes", TEXT.notes);
  await page.click("#saveAgentPublishNotes");
  await page.waitForTimeout(50);
  await page.waitForSelector("#listPage.active");

  const publishedState = await page.evaluate(() => ({
    modalActive: document.getElementById("agentPublishNoteModal")?.classList.contains("active") || false,
    configActive: document.getElementById("configPage")?.classList.contains("active") || false,
    firstCardStatus: document.querySelector("#listPage .agent-card .status")?.textContent.trim() || "",
    storedNotes: document.querySelector("#listPage .agent-card")?.dataset.publishNotes || ""
  }));

  await browser.close();

  if (publishedState.modalActive) {
    throw new Error("Publish notes modal should close after saving.");
  }
  if (publishedState.configActive) {
    throw new Error("Config page should close after the publish notes form is saved.");
  }
  if (publishedState.firstCardStatus !== "\u5df2\u53d1\u5e03") {
    throw new Error(`Saving publish notes should publish the agent, got status "${publishedState.firstCardStatus}".`);
  }
  if (publishedState.storedNotes !== TEXT.notes) {
    throw new Error("Saving publish notes should persist the submitted notes on the published agent card.");
  }

  console.log("Agent config publish notes flow passed.");
})().catch((error) => {
  console.error(`FAIL: ${error?.message || error}`);
  process.exit(1);
});
