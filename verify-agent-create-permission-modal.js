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

  await page.evaluate(() => {
    if (typeof openConfigPage === "function") openConfigPage("list", { mode: "create" });
  });
  await page.waitForSelector("#configPage.active");
  await page.locator("#openCollaboratorModal").click();
  await page.waitForSelector("#collaboratorModal.active");

  const createModalState = await page.evaluate(() => {
    const modal = document.querySelector("#collaboratorModal .collaborator-modal");
    const collaboratorsTab = document.querySelector('#collaboratorModal [data-collab-tab="collaborators"]');
    const accessTab = document.querySelector('#collaboratorModal [data-collab-tab="access"]');
    return {
      createOnlyClass: modal?.classList.contains("agent-config-collaborators-only") || false,
      collaboratorsActive: collaboratorsTab?.classList.contains("active") || false,
      accessVisible: !!accessTab?.offsetParent,
      accessHidden: !!accessTab?.hidden,
      accessDisabled: !!accessTab?.disabled
    };
  });

  await page.locator("#cancelCollaboratorModal").click();
  await page.waitForFunction(() => !document.getElementById("collaboratorModal")?.classList.contains("active"));

  await page.evaluate(() => {
    if (typeof showAgentMarketPage === "function") showAgentMarketPage();
  });
  const marketPublishButton = page.locator('[data-market-card][data-market-status="wait"] [data-market-action="toggle-status"]').first();
  if (await marketPublishButton.count() === 0) {
    throw new Error("Agent market should expose at least one wait-status publish action.");
  }
  await marketPublishButton.click();
  await page.waitForSelector("#collaboratorModal.active");

  const marketModalState = await page.evaluate(() => {
    const modal = document.querySelector("#collaboratorModal .collaborator-modal");
    return {
      createOnlyClass: modal?.classList.contains("agent-config-collaborators-only") || false,
      title: document.getElementById("collaboratorModalTitle")?.textContent.trim() || "",
      publishPaneVisible: !document.getElementById("collabPublishPane")?.hidden,
      bodyVisible: !!document.querySelector("#collaboratorModal .collab-body")?.offsetParent
    };
  });

  await browser.close();

  if (!createModalState.createOnlyClass) {
    console.error("FAIL: Agent create permission modal should enter collaborator-only mode.");
    process.exit(1);
  }

  if (!createModalState.collaboratorsActive) {
    console.error("FAIL: Agent create permission modal should stay on the collaborator tab.");
    process.exit(1);
  }

  if (createModalState.accessVisible || !createModalState.accessHidden || !createModalState.accessDisabled) {
    console.error("FAIL: Agent create permission modal should hide and disable the access-permission tab.");
    process.exit(1);
  }

  if (marketModalState.createOnlyClass) {
    console.error("FAIL: Market permission modal should not inherit the create-page collaborator-only state.");
    process.exit(1);
  }

  if (marketModalState.title !== "上架设置" || !marketModalState.publishPaneVisible || marketModalState.bodyVisible) {
    console.error("FAIL: Market publish modal should reset into the current publish-only mode.");
    process.exit(1);
  }

  console.log("Agent create permission modal verification passed.");
})().catch((error) => {
  console.error("FAIL:", error && error.stack ? error.stack : String(error));
  process.exit(1);
});
