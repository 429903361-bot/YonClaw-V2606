const fs = require("fs");
const path = require("path");

const htmlFile = fs.readdirSync(process.cwd()).find((name) => name.endsWith(".html") && !name.endsWith(".bak"));

if (!htmlFile) {
  console.error("FAIL: No target HTML file found.");
  process.exit(1);
}

const BUILTIN_UP_NAME = "image-diff";
const BUILTIN_WAIT_NAME = "\u6587\u6863\u63d0\u53d6\u52a9\u624b";
const TEXT = {
  domainPreset: "\u9886\u57df\u9884\u7f6e",
  custom: "\u4f01\u4e1a\u81ea\u5b9a\u4e49",
  publishTitle: "\u4e0a\u67b6\u8bbe\u7f6e",
  publish: "\u4e0a\u67b6",
  normalUpdate: "\u666e\u901a\u66f4\u65b0",
  forceUpdate: "\u5f3a\u5236\u66f4\u65b0",
  authorizedVisible: "\u6388\u6743\u53ef\u89c1",
  save: "\u4fdd\u5b58",
  offlineTitle: "\u586b\u5199\u6539\u8fdb\u610f\u89c1"
};

function expectEqual(actual, expected, message) {
  if (actual !== expected) {
    throw new Error(`${message}, got "${actual}".`);
  }
}

function expectIncludes(haystack, needle, message) {
  if (!haystack.includes(needle)) {
    throw new Error(`${message}, missing "${needle}".`);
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
  const page = await browser.newPage({ viewport: { width: 1600, height: 1100 } });
  const fileUrl = "file:///" + path.join(process.cwd(), htmlFile).replace(/\\/g, "/");
  const offlineFeedback = "\u8bf7\u8865\u5145\u9002\u7528\u8303\u56f4\u8bf4\u660e\u5e76\u6838\u5bf9\u66f4\u65b0\u8bb0\u5f55";

  await page.goto(fileUrl);
  await page.evaluate(() => {
    if (typeof showSkillMarketPage === "function") showSkillMarketPage();
  });

  const initialState = await page.evaluate(({ builtinUpName, builtinWaitName }) => {
    const readCard = (name) => {
      const card = Array.from(document.querySelectorAll("[data-skill-market-card]")).find((item) => item.dataset.skillMarketName === name);
      return {
        exists: !!card,
        sourceTag: card?.querySelector(".skill-market-card-tags .skill-market-tag.source")?.textContent.trim() || "",
        actions: Array.from(card?.querySelectorAll("[data-skill-market-action]") || []).map((button) => ({
          action: button.dataset.skillMarketAction || "",
          className: button.className
        }))
      };
    };

    return {
      sourceOptions: Array.from(document.querySelectorAll("#skillMarketSourceFilter option")).map((option) => option.textContent.trim()),
      builtinUp: readCard(builtinUpName),
      builtinWait: readCard(builtinWaitName)
    };
  }, { builtinUpName: BUILTIN_UP_NAME, builtinWaitName: BUILTIN_WAIT_NAME });

  expectList(initialState.sourceOptions, ["\u5168\u90e8\u6765\u6e90", TEXT.domainPreset, TEXT.custom], "Skill market source filter should rename the preset option");
  if (!initialState.builtinUp.exists || !initialState.builtinWait.exists) {
    throw new Error(`Expected builtin skill cards for verification, got ${JSON.stringify(initialState)}.`);
  }
  expectEqual(initialState.builtinUp.sourceTag, TEXT.domainPreset, "Published builtin skill should use the domain preset tag");
  expectEqual(initialState.builtinWait.sourceTag, TEXT.domainPreset, "Waiting builtin skill should use the domain preset tag");
  expectList(
    initialState.builtinWait.actions.map((item) => item.action),
    ["detail", "toggle-status"],
    "Waiting builtin skill should expose detail and toggle-status only"
  );
  expectList(
    initialState.builtinUp.actions.map((item) => item.action),
    ["detail", "toggle-status"],
    "Published builtin skill should expose detail and toggle-status only"
  );
  initialState.builtinWait.actions.forEach((item) => {
    expectIncludes(item.className, "agent-market-btn", `Skill market action "${item.action}" should reuse the agent market button class`);
  });

  const waitCard = page.locator(`[data-skill-market-card][data-skill-market-name="${BUILTIN_WAIT_NAME}"]`).first();
  await waitCard.locator('[data-skill-market-action="toggle-status"]').click();

  const publishState = await page.evaluate((name) => {
    const card = document.querySelector(`[data-skill-market-card][data-skill-market-name="${name}"]`);
    const isVisible = (node) => {
      if (!node) return false;
      const style = window.getComputedStyle(node);
      const rect = node.getBoundingClientRect();
      return style.display !== "none" && style.visibility !== "hidden" && rect.width > 0 && rect.height > 0;
    };

    return {
      status: card?.dataset.skillMarketStatus || "",
      modalVisible: document.getElementById("collaboratorModal")?.classList.contains("active") || false,
      title: document.getElementById("collaboratorModalTitle")?.textContent.trim() || "",
      saveText: document.getElementById("saveCollaborators")?.textContent.trim() || "",
      backHidden: document.getElementById("backCollaboratorStep")?.hidden !== false,
      publishPaneVisible: !document.getElementById("collabPublishPane")?.hidden,
      accessPaneVisible: isVisible(document.getElementById("collabAccessPane")),
      updateMode: document.getElementById("collabPublishUpdateMode")?.value || "",
      allVisibleChecked: document.getElementById("collabPublishVisibilityAll")?.checked || false,
      authorizedVisibleChecked: document.getElementById("collabPublishVisibilityAuthorized")?.checked || false
    };
  }, BUILTIN_WAIT_NAME);

  expectEqual(publishState.status, "wait", "Waiting builtin skill should keep wait status while the publish modal is open");
  if (!publishState.modalVisible) {
    throw new Error("Skill market publish action should open the collaborator modal.");
  }
  expectEqual(publishState.title, TEXT.publishTitle, "Skill market publish should use the publish-only title");
  expectEqual(publishState.saveText, TEXT.publish, "Skill market publish should save directly");
  if (!publishState.backHidden || !publishState.publishPaneVisible) {
    throw new Error("Skill market publish-only modal should hide back and show the publish pane immediately.");
  }
  if (publishState.accessPaneVisible) {
    throw new Error("Skill market publish-only modal should keep the access picker hidden while all-visible is selected.");
  }
  expectEqual(publishState.updateMode, TEXT.normalUpdate, "Skill market publish should default to the existing update mode");
  if (!publishState.allVisibleChecked || publishState.authorizedVisibleChecked) {
    throw new Error("Skill market publish should default to all-visible scope.");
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
    allVisibleChecked: document.getElementById("collabPublishVisibilityAll")?.checked || false,
    authorizedVisibleChecked: document.getElementById("collabPublishVisibilityAuthorized")?.checked || false
  }));

  if (authorizedState.accessPaneVisible) {
    throw new Error("Authorized visibility should keep the legacy access picker hidden.");
  }
  if (authorizedState.allVisibleChecked || !authorizedState.authorizedVisibleChecked) {
    throw new Error("Authorized visibility should update the publish-only visibility controls.");
  }

  await page.selectOption("#collabPublishUpdateMode", TEXT.forceUpdate);
  await page.click("#saveCollaborators");

  const afterPublish = await page.evaluate((name) => {
    const card = document.querySelector(`[data-skill-market-card][data-skill-market-name="${name}"]`);
    return {
      modalVisible: document.getElementById("collaboratorModal")?.classList.contains("active") || false,
      status: card?.dataset.skillMarketStatus || "",
      updateMode: card?.dataset.skillMarketUpdateMode || "",
      actions: Array.from(card?.querySelectorAll("[data-skill-market-action]") || []).map((button) => button.dataset.skillMarketAction || "")
    };
  }, BUILTIN_WAIT_NAME);

  if (afterPublish.modalVisible) {
    throw new Error("Skill market publish modal should close after publish.");
  }
  expectEqual(afterPublish.status, "up", "Waiting builtin skill should become up after publish");
  expectEqual(afterPublish.updateMode, TEXT.forceUpdate, "Skill market publish flow should persist the selected update mode");
  expectList(afterPublish.actions, ["detail", "toggle-status"], "Published builtin skill should keep detail and toggle-status only after publish");

  await waitCard.locator('[data-skill-market-action="detail"]').click();
  const detailState = await page.evaluate(() => ({
    title: document.getElementById("skillMarketDetailTitle")?.textContent.trim() || "",
    summary: document.getElementById("skillMarketDetailSummary")?.innerText || "",
    body: document.getElementById("skillMarketDetailBody")?.innerText || ""
  }));
  expectEqual(detailState.title, BUILTIN_WAIT_NAME, "Skill market detail should keep the skill name after publish");
  expectIncludes(detailState.summary, TEXT.domainPreset, "Skill market detail should show the renamed domain preset source");
  expectIncludes(detailState.body, TEXT.forceUpdate, "Skill market detail should show the selected update mode");
  expectIncludes(detailState.body, TEXT.authorizedVisible, "Skill market detail should show the authorized visibility scope");
  await page.evaluate(() => {
    if (typeof closeSkillMarketDetail === "function") closeSkillMarketDetail();
  });

  await waitCard.locator('[data-skill-market-action="toggle-status"]').click();

  const offlineState = await page.evaluate(() => ({
    modalVisible: document.getElementById("agentOfflineFeedbackModal")?.classList.contains("active") || false,
    title: document.getElementById("agentOfflineFeedbackTitle")?.textContent.trim() || "",
    readonly: document.getElementById("agentOfflineFeedbackText")?.readOnly || false,
    saveText: document.getElementById("agentOfflineFeedbackSave")?.textContent.trim() || "",
    mode: document.querySelector('input[name="agentOfflineMode"]:checked')?.value || "",
    notifyChecked: document.getElementById("agentOfflineFeedbackNotify")?.checked || false
  }));

  if (!offlineState.modalVisible) {
    throw new Error("Skill market down action should open the offline feedback modal.");
  }
  expectEqual(offlineState.title, TEXT.offlineTitle, "Skill market offline modal title should match the agent market");
  if (offlineState.readonly) {
    throw new Error("Skill market offline feedback modal should remain editable.");
  }
  expectEqual(offlineState.saveText, TEXT.save, "Skill market offline modal save button should match the agent market");
  expectEqual(offlineState.mode, "normal", "Skill market offline modal should default to normal mode");
  if (offlineState.notifyChecked) {
    throw new Error("Skill market offline feedback notify checkbox should default to unchecked.");
  }

  await page.fill("#agentOfflineFeedbackText", offlineFeedback);
  await page.check("#agentOfflineFeedbackNotify");
  await page.check('input[name="agentOfflineMode"][value="force"]');
  await page.click("#agentOfflineFeedbackSave");

  const afterOffline = await page.evaluate((name) => {
    const card = document.querySelector(`[data-skill-market-card][data-skill-market-name="${name}"]`);
    return {
      modalVisible: document.getElementById("agentOfflineFeedbackModal")?.classList.contains("active") || false,
      status: card?.dataset.skillMarketStatus || "",
      toggleText: card?.querySelector('[data-skill-market-action="toggle-status"]')?.textContent.trim() || "",
      actions: Array.from(card?.querySelectorAll("[data-skill-market-action]") || []).map((button) => button.dataset.skillMarketAction || ""),
      feedback: card?.dataset.skillMarketOfflineFeedback || "",
      notify: card?.dataset.skillMarketOfflineNotify || "",
      mode: card?.dataset.skillMarketOfflineMode || ""
    };
  }, BUILTIN_WAIT_NAME);

  if (afterOffline.modalVisible) {
    throw new Error("Skill market offline feedback modal should close after save.");
  }
  expectEqual(afterOffline.status, "down", "Published builtin skill should become down after saving offline feedback");
  expectEqual(afterOffline.toggleText, TEXT.publish, "Down builtin skill should switch the toggle button back to publish");
  expectList(afterOffline.actions, ["detail", "toggle-status"], "Down builtin skill should keep detail and toggle-status only");
  expectEqual(afterOffline.feedback, offlineFeedback, "Skill market offline feedback should persist on the card");
  expectEqual(afterOffline.notify, "true", "Skill market offline notify state should persist on the card");
  expectEqual(afterOffline.mode, "force", "Skill market offline mode should persist on the card");

  await browser.close();
  console.log("Skill market alignment verification passed.");
})().catch((error) => {
  console.error(`FAIL: ${error?.message || error}`);
  process.exit(1);
});
