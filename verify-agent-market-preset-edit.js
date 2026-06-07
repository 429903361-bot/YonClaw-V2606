const fs = require("fs");
const path = require("path");

const htmlFile = fs.readdirSync(process.cwd()).find((name) => name.endsWith(".html") && !name.endsWith(".bak"));

if (!htmlFile) {
  console.error("FAIL: No target HTML file found.");
  process.exit(1);
}

const PRESET_UP_NAME = "\u4f01\u4e1a\u753b\u50cfAI\u52a9\u7406";
const PRESET_WAIT_NAME = "\u5e02\u573a\u6d1e\u5bdf\u5206\u6790\u5e08";
const PRESET_DOWN_NAME = "\u5dee\u65c5\u62a5\u9500\u52a9\u624b";
const CUSTOM_UP_NAME = "\u5ba2\u6237\u670d\u52a1\u52a9\u624b";
const SERVICE_CODE = "SES_IA_MDM001";
const SERVICE_NAME = "\u9996\u5e2d\u667a\u80fd\u5b98";
const APP_NAME = "[YAIYM] \u667a\u53cb";
const IDENTITY_SCOPE = "\u666e\u901a\u5458\u5de5";

const TEXT = {
  editTitle: "\u7f16\u8f91\u667a\u80fd\u4f53",
  cancel: "\u53d6\u6d88",
  save: "\u4fdd\u5b58",
  saveAndPublish: "\u4fdd\u5b58\u5e76\u4e0a\u67b6",
  saveAndRelease: "\u4fdd\u5b58\u5e76\u53d1\u5e03",
  publishTitle: "\u4e0a\u67b6\u8bbe\u7f6e",
  publish: "\u4e0a\u67b6",
  normalUpdate: "\u666e\u901a\u66f4\u65b0",
  forceUpdate: "\u5f3a\u5236\u66f4\u65b0",
  authorizedVisible: "\u6388\u6743\u53ef\u89c1",
  setPermission: "\u8bbe\u7f6e\u6743\u9650",
  export: "\u5bfc\u51fa"
};

function expectEqual(actual, expected, message) {
  if (actual !== expected) {
    throw new Error(`${message}, got "${actual}".`);
  }
}

function expectList(actual, expected, message) {
  const actualJoined = actual.join("|");
  const expectedJoined = expected.join("|");
  if (actualJoined !== expectedJoined) {
    throw new Error(`${message}, got [${actual.join(", ")}].`);
  }
}

(async () => {
  const { chromium } = require("playwright");
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1600, height: 1000 } });
  const fileUrl = "file:///" + path.join(process.cwd(), htmlFile).replace(/\\/g, "/");

  await page.goto(fileUrl);
  await page.evaluate(() => {
    if (typeof showAgentMarketPage === "function") showAgentMarketPage();
  });

  const initialState = await page.evaluate(({ presetUpName, presetWaitName, presetDownName, customUpName }) => {
    const readCard = (name) => {
      const card = Array.from(document.querySelectorAll("[data-market-card]")).find((item) => item.dataset.marketName === name);
      return {
        exists: !!card,
        status: card?.dataset.marketStatus || "",
        actions: Array.from(card?.querySelectorAll("[data-market-action]") || []).map((button) => button.dataset.marketAction || "")
      };
    };

    return {
      presetUp: readCard(presetUpName),
      presetWait: readCard(presetWaitName),
      presetDown: readCard(presetDownName),
      customUp: readCard(customUpName)
    };
  }, {
    presetUpName: PRESET_UP_NAME,
    presetWaitName: PRESET_WAIT_NAME,
    presetDownName: PRESET_DOWN_NAME,
    customUpName: CUSTOM_UP_NAME
  });

  if (!initialState.presetUp.exists || !initialState.presetWait.exists || !initialState.presetDown.exists || !initialState.customUp.exists) {
    throw new Error(`Expected market cards for preset/custom action verification, got ${JSON.stringify(initialState)}.`);
  }
  expectList(initialState.presetUp.actions, ["history", "detail", "toggle-status"], "Published preset card should expose history, detail and toggle-status");
  expectList(initialState.presetWait.actions, ["history", "detail", "edit", "toggle-status"], "Waiting preset card should expose history, detail, edit, toggle-status");
  expectList(initialState.presetDown.actions, ["history", "detail", "edit", "toggle-status"], "Down preset card should expose history, detail, edit, toggle-status");
  expectList(initialState.customUp.actions, ["history", "detail", "toggle-status"], "Custom market card should expose history, detail and toggle-status only");

  await page.click(`[data-market-card][data-market-name="${CUSTOM_UP_NAME}"] [data-market-action="history"]`);
  const historyState = await page.evaluate(() => ({
    modalVisible: document.getElementById("versionHistoryModal")?.classList.contains("active") || false,
    title: document.querySelector("#versionHistoryModal .modal-titlebar span")?.textContent.trim() || ""
  }));

  if (!historyState.modalVisible) {
    throw new Error("Agent market history action should open the shared version history modal.");
  }
  expectEqual(historyState.title, `版本历史 - ${CUSTOM_UP_NAME}`, "Agent market history modal title should use the market card name");
  await page.click("#cancelVersionHistory");

  const presetUpCard = page.locator(`[data-market-card][data-market-name="${PRESET_UP_NAME}"]`).first();
  await presetUpCard.locator('[data-market-action="toggle-status"]').click();
  await page.fill("#agentOfflineFeedbackText", "verify preset edit button after offline");
  await page.click("#agentOfflineFeedbackSave");

  const afterOffline = await page.evaluate((presetUpName) => {
    const card = Array.from(document.querySelectorAll("[data-market-card]")).find((item) => item.dataset.marketName === presetUpName);
    return {
      status: card?.dataset.marketStatus || "",
      actions: Array.from(card?.querySelectorAll("[data-market-action]") || []).map((button) => button.dataset.marketAction || "")
    };
  }, PRESET_UP_NAME);

  expectEqual(afterOffline.status, "down", "Preset up card should become down after offline save");
  expectList(afterOffline.actions, ["history", "detail", "edit", "toggle-status"], "Preset card should keep history and expose edit after becoming down");

  await page.click(`[data-market-card][data-market-name="${PRESET_UP_NAME}"] [data-market-action="edit"]`);

  const editState = await page.evaluate(() => ({
    configActive: document.getElementById("configPage")?.classList.contains("active") || false,
    marketActive: document.getElementById("agentMarketPage")?.classList.contains("active") || false,
    title: document.querySelector("#configPage .claw-modal-head span")?.textContent.trim() || "",
    nameValue: document.getElementById("agentConfigName")?.value || "",
    readonly: document.getElementById("agentConfigName")?.disabled || false,
    footerButtons: Array.from(document.querySelectorAll("#configPage .claw-footer-actions button"))
      .filter((button) => !button.hidden && window.getComputedStyle(button).display !== "none")
      .map((button) => button.textContent.trim())
  }));

  if (!editState.configActive || editState.marketActive) {
    throw new Error("Preset edit action should switch from market page into config page.");
  }
  expectEqual(editState.title, TEXT.editTitle, "Preset edit action should open edit mode");
  if (editState.readonly) {
    throw new Error("Preset edit page should remain editable.");
  }
  if (!editState.nameValue) {
    throw new Error("Preset edit page should retain a visible intelligent-agent name.");
  }
  expectList(editState.footerButtons, [TEXT.cancel, TEXT.save, TEXT.saveAndPublish], "Market preset edit footer should match the preset edit mode");

  await page.click("#configCancel");
  const returnState = await page.evaluate(() => ({
    configActive: document.getElementById("configPage")?.classList.contains("active") || false,
    marketActive: document.getElementById("agentMarketPage")?.classList.contains("active") || false
  }));

  if (returnState.configActive || !returnState.marketActive) {
    throw new Error("Canceling preset edit should return to the agent market page.");
  }

  await page.click(`[data-market-card][data-market-name="${PRESET_UP_NAME}"] [data-market-action="edit"]`);
  await page.click("#configSavePublish");

  const publishState = await page.evaluate(() => {
    const isVisible = (node) => {
      if (!node) return false;
      const style = window.getComputedStyle(node);
      const rect = node.getBoundingClientRect();
      return style.display !== "none" && style.visibility !== "hidden" && rect.width > 0 && rect.height > 0;
    };

    return {
      configActive: document.getElementById("configPage")?.classList.contains("active") || false,
      marketActive: document.getElementById("agentMarketPage")?.classList.contains("active") || false,
      modalVisible: document.getElementById("collaboratorModal")?.classList.contains("active") || false,
      title: document.getElementById("collaboratorModalTitle")?.textContent.trim() || "",
      saveText: document.getElementById("saveCollaborators")?.textContent.trim() || "",
      backHidden: document.getElementById("backCollaboratorStep")?.hidden !== false,
      publishPaneVisible: !document.getElementById("collabPublishPane")?.hidden,
      accessPaneVisible: isVisible(document.getElementById("collabAccessPane")),
      serviceInfoVisible: isVisible(document.getElementById("collabPublishServiceInfo")),
      serviceCode: document.getElementById("collabPublishServiceCode")?.value || "",
      serviceName: document.getElementById("collabPublishServiceName")?.value || "",
      serviceApp: document.getElementById("collabPublishApp")?.value || "",
      identityScopes: Array.from(document.querySelectorAll('input[name="collabPublishIdentityScopes"]:checked')).map((input) => input.value),
      updateMode: document.getElementById("collabPublishUpdateMode")?.value || "",
      allVisibleChecked: document.getElementById("collabPublishVisibilityAll")?.checked || false,
      authorizedVisibleChecked: document.getElementById("collabPublishVisibilityAuthorized")?.checked || false
    };
  });

  if (!publishState.configActive || publishState.marketActive) {
    throw new Error("Save-and-up should keep the preset edit page active while the publish modal opens.");
  }
  if (!publishState.modalVisible) {
    throw new Error("Save-and-up should open the collaborator modal instead of publishing immediately.");
  }
  expectEqual(publishState.title, TEXT.publishTitle, "Preset edit publish flow should use the publish-only title");
  expectEqual(publishState.saveText, TEXT.publish, "Preset edit publish flow should publish directly");
  if (!publishState.backHidden || !publishState.publishPaneVisible) {
    throw new Error("Preset edit publish-only modal should hide the back button and show the publish pane immediately.");
  }
  if (publishState.accessPaneVisible) {
    throw new Error("Preset edit publish-only modal should hide the access picker while all-visible is selected.");
  }
  if (publishState.serviceInfoVisible) {
    throw new Error("Preset edit publish-only modal should hide service info while all-visible is selected.");
  }
  expectEqual(publishState.updateMode, TEXT.forceUpdate, "Preset edit publish-only modal should default update mode to force update");
  if (!publishState.allVisibleChecked || publishState.authorizedVisibleChecked) {
    throw new Error("Preset edit publish-only modal should default to all-visible scope.");
  }

  await page.check("#collabPublishVisibilityAuthorized");
  const authorizedState = await page.evaluate(() => ({
    accessPaneVisible: (() => {
      const node = document.getElementById("collabAccessPane");
      if (!node) return false;
      const style = window.getComputedStyle(node);
      const rect = node.getBoundingClientRect();
      return style.display !== "none" && style.visibility !== "hidden" && rect.width > 0 && rect.height > 0;
    })(),
    serviceInfoVisible: (() => {
      const node = document.getElementById("collabPublishServiceInfo");
      if (!node) return false;
      const style = window.getComputedStyle(node);
      const rect = node.getBoundingClientRect();
      return style.display !== "none" && style.visibility !== "hidden" && rect.width > 0 && rect.height > 0;
    })(),
    identityScopes: Array.from(document.querySelectorAll('input[name="collabPublishIdentityScopes"]:checked')).map((input) => input.value)
  }));
  if (!authorizedState.serviceInfoVisible) {
    throw new Error("Preset edit authorized visibility should reveal the service info form.");
  }
  if (authorizedState.accessPaneVisible) {
    throw new Error("Preset edit authorized visibility should keep the legacy access picker hidden.");
  }
  expectList(authorizedState.identityScopes, [IDENTITY_SCOPE], "Preset edit authorized visibility should default identity scope to normal employee");

  let presetDialogMessage = "";
  page.once("dialog", async (dialog) => {
    presetDialogMessage = dialog.message();
    await dialog.accept();
  });
  await page.click("#saveCollaborators");
  await page.waitForTimeout(50);
  if (!presetDialogMessage.includes("\u670d\u52a1\u7f16\u7801")) {
    throw new Error(`Preset edit authorized publish should require service info, got dialog "${presetDialogMessage}".`);
  }

  await page.fill("#collabPublishServiceCode", SERVICE_CODE);
  await page.fill("#collabPublishServiceName", SERVICE_NAME);
  await page.selectOption("#collabPublishApp", APP_NAME);
  await page.click("#saveCollaborators");

  const finalPublishState = await page.evaluate((presetUpName) => {
    const card = Array.from(document.querySelectorAll("[data-market-card]")).find((item) => item.dataset.marketName === presetUpName);
    return {
      configActive: document.getElementById("configPage")?.classList.contains("active") || false,
      marketActive: document.getElementById("agentMarketPage")?.classList.contains("active") || false,
      modalVisible: document.getElementById("collaboratorModal")?.classList.contains("active") || false,
      status: card?.dataset.marketStatus || "",
      updateMode: card?.dataset.marketUpdateMode || "",
      actions: Array.from(card?.querySelectorAll("[data-market-action]") || []).map((button) => button.dataset.marketAction || "")
    };
  }, PRESET_UP_NAME);

  if (finalPublishState.configActive || !finalPublishState.marketActive) {
    throw new Error("Completing preset edit publish flow should return from config page back to the market page.");
  }
  if (finalPublishState.modalVisible) {
    throw new Error("Publish modal should close after preset edit publish completes.");
  }
  expectEqual(finalPublishState.status, "up", "Preset edit publish flow should restore the market card to up");
  expectEqual(finalPublishState.updateMode, TEXT.forceUpdate, "Preset edit publish flow should persist the selected update mode");
  expectList(finalPublishState.actions, ["history", "detail", "toggle-status"], "Published preset card should keep history and hide edit after publish");

  await page.click(`[data-market-card][data-market-name="${PRESET_UP_NAME}"] [data-market-action="detail"]`);
  const detailBody = await page.locator("#agentMarketDetailBody").innerText();
  if (!detailBody.includes(TEXT.forceUpdate)) {
    throw new Error("Preset edit publish flow should update the market detail update mode.");
  }
  if (!detailBody.includes(TEXT.authorizedVisible)) {
    throw new Error("Preset edit publish flow should update the market detail access scope.");
  }
  if (!detailBody.includes(SERVICE_CODE) || !detailBody.includes(SERVICE_NAME) || !detailBody.includes(APP_NAME) || !detailBody.includes(IDENTITY_SCOPE)) {
    throw new Error("Preset edit publish flow should update the market detail service info.");
  }
  await page.evaluate(() => {
    if (typeof closeAgentMarketDetail === "function") closeAgentMarketDetail();
  });

  await page.evaluate(() => {
    if (typeof showPage === "function") showPage("list");
  });
  await page.click('#agentListCardWrap .agent-card [data-card-action="edit"]');
  const listEditState = await page.evaluate(() => ({
    configActive: document.getElementById("configPage")?.classList.contains("active") || false,
    footerButtons: Array.from(document.querySelectorAll("#configPage .claw-footer-actions button"))
      .filter((button) => !button.hidden && window.getComputedStyle(button).display !== "none")
      .map((button) => button.textContent.trim())
  }));

  if (!listEditState.configActive) {
    throw new Error("Build-list edit action should still open the config page.");
  }
  expectList(
    listEditState.footerButtons,
    [TEXT.cancel, TEXT.setPermission, TEXT.export, TEXT.save, TEXT.saveAndRelease],
    "Build-list edit footer should stay unchanged"
  );

  await browser.close();
  console.log("Agent market preset edit flow passed.");
})().catch((error) => {
  console.error(`FAIL: ${error?.message || error}`);
  process.exit(1);
});
