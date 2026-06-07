const fs = require("fs");
const path = require("path");

const htmlFile = fs.readdirSync(process.cwd()).find((name) => name.endsWith(".html") && !name.endsWith(".bak"));

if (!htmlFile) {
  console.error("FAIL: No target HTML file found.");
  process.exit(1);
}

(async () => {
  const { chromium } = require("playwright");
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1600, height: 1000 } });
  const fileUrl = "file:///" + path.join(process.cwd(), htmlFile).replace(/\\/g, "/");

  await page.goto(fileUrl);
  await page.waitForSelector("#listPage.active");

  const editButton = page.locator('#listPage .agent-card [data-card-action="edit"]').first();
  if (await editButton.count() === 0) {
    throw new Error("Build list should expose at least one edit action.");
  }

  await editButton.click();
  await page.waitForSelector("#configPage.active");

  const configState = await page.evaluate(() => ({
    title: document.querySelector("#configPage .claw-modal-head span")?.textContent.trim() || "",
    readonly: document.getElementById("agentConfigName")?.disabled || false
  }));

  if (!configState.title.includes("编辑")) {
    throw new Error(`Edit action should open the config page in edit mode, got title "${configState.title}".`);
  }

  if (configState.readonly) {
    throw new Error("Edit action should keep the config page editable.");
  }

  await page.locator("#openCollaboratorModal").click();
  await page.waitForSelector("#collaboratorModal.active");

  const modalState = await page.evaluate(() => {
    const modal = document.querySelector("#collaboratorModal .collaborator-modal");
    const collaboratorsTab = document.querySelector('#collaboratorModal [data-collab-tab="collaborators"]');
    const accessTab = document.querySelector('#collaboratorModal [data-collab-tab="access"]');
    return {
      collaboratorsOnlyClass: modal?.classList.contains("agent-config-collaborators-only") || false,
      collaboratorsActive: collaboratorsTab?.classList.contains("active") || false,
      accessVisible: !!accessTab?.offsetParent,
      accessHidden: !!accessTab?.hidden,
      accessDisabled: !!accessTab?.disabled
    };
  });

  await browser.close();

  if (!modalState.collaboratorsOnlyClass) {
    throw new Error("Edit-mode permission modal should enter collaborator-only mode.");
  }

  if (!modalState.collaboratorsActive) {
    throw new Error("Edit-mode permission modal should stay on the collaborator tab.");
  }

  if (modalState.accessVisible || !modalState.accessHidden || !modalState.accessDisabled) {
    throw new Error("Edit-mode permission modal should hide and disable the access-permission tab.");
  }

  console.log("Agent config edit permission modal verification passed.");
})().catch((error) => {
  console.error(`FAIL: ${error?.message || error}`);
  process.exit(1);
});
