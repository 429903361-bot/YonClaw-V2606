const fs = require("fs");
const path = require("path");

const htmlFile = fs.readdirSync(process.cwd()).find((name) => name.endsWith(".html") && !name.endsWith(".bak"));

if (!htmlFile) {
  console.error("FAIL: No target HTML file found.");
  process.exit(1);
}

const AGENT_WAIT_NAME = "\u5e02\u573a\u6d1e\u5bdf\u5206\u6790\u5e08";
const SKILL_WAIT_NAME = "\u6587\u6863\u63d0\u53d6\u52a9\u624b";
const SERVICE_CODE = "SES_IA_MDM001";
const SERVICE_NAME = "\u9996\u5e2d\u667a\u80fd\u5b98";
const APP_NAME = "[YAIYM] \u667a\u53cb";
const IDENTITY_SCOPE = "\u666e\u901a\u5458\u5de5";

const TEXT = {
  publishTitle: "\u4e0a\u67b6\u8bbe\u7f6e",
  publish: "\u4e0a\u67b6",
  normalUpdate: "\u666e\u901a\u66f4\u65b0",
  forceUpdate: "\u5f3a\u5236\u66f4\u65b0",
  allVisible: "\u5168\u5458\u53ef\u89c1",
  authorizedVisible: "\u6388\u6743\u53ef\u89c1"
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

async function readPublishState(page, cardSelector) {
  return page.evaluate((selector) => {
    const card = document.querySelector(selector);
    const isVisible = (node) => {
      if (!node) return false;
      const style = window.getComputedStyle(node);
      const rect = node.getBoundingClientRect();
      return style.display !== "none" && style.visibility !== "hidden" && rect.width > 0 && rect.height > 0;
    };

    return {
      modalVisible: document.getElementById("collaboratorModal")?.classList.contains("active") || false,
      title: document.getElementById("collaboratorModalTitle")?.textContent.trim() || "",
      saveText: document.getElementById("saveCollaborators")?.textContent.trim() || "",
      backHidden: document.getElementById("backCollaboratorStep")?.hidden !== false,
      publishPaneVisible: !document.getElementById("collabPublishPane")?.hidden,
      accessPaneVisible: isVisible(document.getElementById("collabAccessPane")),
      tabsVisible: isVisible(document.querySelector("#collaboratorModal .collab-tabs")),
      bodyVisible: isVisible(document.querySelector("#collaboratorModal .collab-body")),
      updateMode: document.getElementById("collabPublishUpdateMode")?.value || "",
      allVisibleChecked: document.getElementById("collabPublishVisibilityAll")?.checked || false,
      authorizedVisibleChecked: document.getElementById("collabPublishVisibilityAuthorized")?.checked || false,
      serviceInfoVisible: isVisible(document.getElementById("collabPublishServiceInfo")),
      serviceCode: document.getElementById("collabPublishServiceCode")?.value || "",
      serviceName: document.getElementById("collabPublishServiceName")?.value || "",
      serviceApp: document.getElementById("collabPublishApp")?.value || "",
      identityScopes: Array.from(document.querySelectorAll('input[name="collabPublishIdentityScopes"]:checked')).map((input) => input.value),
      status: card?.dataset.marketStatus || card?.dataset.skillMarketStatus || "",
      actions: Array.from(card?.querySelectorAll("[data-market-action], [data-skill-market-action]") || []).map((button) => (
        button.dataset.marketAction || button.dataset.skillMarketAction || ""
      )),
      updateModeOnCard: card?.dataset.marketUpdateMode || card?.dataset.skillMarketUpdateMode || ""
    };
  }, cardSelector);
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

  const initialAgentActions = await page.evaluate(() => {
    return Array.from(document.querySelectorAll("[data-market-card]"))
      .filter((card) => !card.hidden)
      .map((card) => ({
        name: card.dataset.marketName || "",
        actions: Array.from(card.querySelectorAll("[data-market-action]")).map((button) => button.dataset.marketAction || "")
      }));
  });

  if (!initialAgentActions.length) {
    throw new Error("Expected visible agent market cards.");
  }
  initialAgentActions.forEach((card) => {
    if (card.actions.includes("permission")) {
      throw new Error(`Agent market card "${card.name}" should no longer expose a permission action.`);
    }
    if (!card.actions.includes("history")) {
      throw new Error(`Agent market card "${card.name}" should expose a history action.`);
    }
  });

  const agentCardSelector = `[data-market-card][data-market-name="${AGENT_WAIT_NAME}"]`;
  await page.locator(`${agentCardSelector} [data-market-action="toggle-status"]`).click();

  const agentPublishState = await readPublishState(page, agentCardSelector);
  if (!agentPublishState.modalVisible) {
    throw new Error("Agent market publish should open the collaborator modal.");
  }
  expectEqual(agentPublishState.title, TEXT.publishTitle, "Agent market publish title should use the publish-only mode");
  expectEqual(agentPublishState.saveText, TEXT.publish, "Agent market publish button text should publish directly");
  if (!agentPublishState.backHidden) {
    throw new Error("Agent market publish-only modal should hide the back button.");
  }
  if (!agentPublishState.publishPaneVisible) {
    throw new Error("Agent market publish-only modal should show the publish pane immediately.");
  }
  if (agentPublishState.accessPaneVisible || agentPublishState.tabsVisible || agentPublishState.bodyVisible) {
    throw new Error("Agent market publish-only modal should hide the legacy permission and collaborator panels by default.");
  }
  expectEqual(agentPublishState.updateMode, TEXT.forceUpdate, "Agent market publish-only modal should default to force update");
  if (!agentPublishState.allVisibleChecked || agentPublishState.authorizedVisibleChecked) {
    throw new Error("Agent market publish-only modal should default to all-visible scope.");
  }
  if (agentPublishState.serviceInfoVisible) {
    throw new Error("Agent market publish-only modal should hide service info while all-visible is selected.");
  }
  expectEqual(agentPublishState.status, "wait", "Agent market card should stay wait while publish modal is open");

  await page.check("#collabPublishVisibilityAuthorized");
  const agentAuthorizedState = await readPublishState(page, agentCardSelector);
  if (!agentAuthorizedState.authorizedVisibleChecked || agentAuthorizedState.allVisibleChecked) {
    throw new Error("Switching agent market publish to authorized visibility should update the radio state.");
  }
  if (!agentAuthorizedState.serviceInfoVisible) {
    throw new Error("Agent market authorized visibility should reveal the service info form.");
  }
  if (agentAuthorizedState.accessPaneVisible) {
    throw new Error("Agent market authorized visibility should keep the legacy access picker hidden.");
  }
  expectList(agentAuthorizedState.identityScopes, [IDENTITY_SCOPE], "Agent market authorized visibility should default identity scope to normal employee");

  let agentDialogMessage = "";
  page.once("dialog", async (dialog) => {
    agentDialogMessage = dialog.message();
    await dialog.accept();
  });
  await page.click("#saveCollaborators");
  await page.waitForTimeout(50);
  expectIncludes(agentDialogMessage, "\u670d\u52a1\u7f16\u7801", "Agent market authorized publish should require service info before publish");

  const agentAfterFailedSave = await readPublishState(page, agentCardSelector);
  if (!agentAfterFailedSave.modalVisible) {
    throw new Error("Agent market publish modal should remain open after validation fails.");
  }

  await page.fill("#collabPublishServiceCode", SERVICE_CODE);
  await page.fill("#collabPublishServiceName", SERVICE_NAME);
  await page.selectOption("#collabPublishApp", APP_NAME);
  await page.click("#saveCollaborators");

  const agentAfterPublish = await readPublishState(page, agentCardSelector);
  if (agentAfterPublish.modalVisible) {
    throw new Error("Agent market publish-only modal should close after save.");
  }
  expectEqual(agentAfterPublish.status, "up", "Agent market publish should update card status to up");
  expectEqual(agentAfterPublish.updateModeOnCard, TEXT.forceUpdate, "Agent market publish should persist the selected update mode");
  expectList(agentAfterPublish.actions, ["history", "detail", "toggle-status"], "Published agent market cards should keep history, detail and toggle-status actions");

  await page.locator(`${agentCardSelector} [data-market-action="detail"]`).click();
  const agentDetailBody = await page.locator("#agentMarketDetailBody").innerText();
  expectIncludes(agentDetailBody, TEXT.forceUpdate, "Agent market detail should show the persisted update mode");
  expectIncludes(agentDetailBody, SERVICE_CODE, "Agent market detail should show the saved service code");
  expectIncludes(agentDetailBody, SERVICE_NAME, "Agent market detail should show the saved service name");
  expectIncludes(agentDetailBody, APP_NAME, "Agent market detail should show the saved application");
  expectIncludes(agentDetailBody, IDENTITY_SCOPE, "Agent market detail should show the saved identity scope");
  expectIncludes(agentDetailBody, TEXT.authorizedVisible, "Agent market detail should show the authorized visibility scope");
  await page.evaluate(() => {
    if (typeof closeAgentMarketDetail === "function") closeAgentMarketDetail();
    if (typeof showSkillMarketPage === "function") showSkillMarketPage();
  });

  const initialSkillActions = await page.evaluate(() => {
    return Array.from(document.querySelectorAll("[data-skill-market-card]"))
      .filter((card) => !card.hidden)
      .map((card) => ({
        name: card.dataset.skillMarketName || "",
        actions: Array.from(card.querySelectorAll("[data-skill-market-action]")).map((button) => button.dataset.skillMarketAction || "")
      }));
  });

  if (!initialSkillActions.length) {
    throw new Error("Expected visible skill market cards.");
  }
  initialSkillActions.forEach((card) => {
    if (card.actions.includes("permission")) {
      throw new Error(`Skill market card "${card.name}" should no longer expose a permission action.`);
    }
    if (card.actions.includes("history")) {
      throw new Error(`Skill market card "${card.name}" should not expose an agent-market history action.`);
    }
  });

  const skillCardSelector = `[data-skill-market-card][data-skill-market-name="${SKILL_WAIT_NAME}"]`;
  await page.locator(`${skillCardSelector} [data-skill-market-action="toggle-status"]`).click();

  const skillPublishState = await readPublishState(page, skillCardSelector);
  if (!skillPublishState.modalVisible) {
    throw new Error("Skill market publish should open the collaborator modal.");
  }
  expectEqual(skillPublishState.title, TEXT.publishTitle, "Skill market publish title should use the publish-only mode");
  expectEqual(skillPublishState.saveText, TEXT.publish, "Skill market publish button text should publish directly");
  if (!skillPublishState.backHidden) {
    throw new Error("Skill market publish-only modal should hide the back button.");
  }
  if (!skillPublishState.publishPaneVisible) {
    throw new Error("Skill market publish-only modal should show the publish pane immediately.");
  }
  if (skillPublishState.accessPaneVisible || skillPublishState.tabsVisible || skillPublishState.bodyVisible) {
    throw new Error("Skill market publish-only modal should hide the legacy permission and collaborator panels by default.");
  }
  if (!skillPublishState.allVisibleChecked || skillPublishState.authorizedVisibleChecked) {
    throw new Error("Skill market publish-only modal should default to all-visible scope.");
  }

  await page.check("#collabPublishVisibilityAuthorized");
  const authorizedState = await readPublishState(page, skillCardSelector);
  if (!authorizedState.authorizedVisibleChecked || authorizedState.allVisibleChecked) {
    throw new Error("Switching to authorized visibility should update the publish-only visibility mode.");
  }
  if (authorizedState.accessPaneVisible) {
    throw new Error("Authorized visibility should keep the legacy access picker hidden.");
  }

  await page.selectOption("#collabPublishUpdateMode", TEXT.forceUpdate);
  await page.click("#saveCollaborators");

  const skillAfterPublish = await readPublishState(page, skillCardSelector);
  if (skillAfterPublish.modalVisible) {
    throw new Error("Skill market publish-only modal should close after save.");
  }
  expectEqual(skillAfterPublish.status, "up", "Skill market publish should update card status to up");
  expectEqual(skillAfterPublish.updateModeOnCard, TEXT.forceUpdate, "Skill market publish should persist the selected update mode");
  expectList(skillAfterPublish.actions, ["detail", "toggle-status"], "Published skill market cards should keep only detail and toggle-status actions");

  await page.locator(`${skillCardSelector} [data-skill-market-action="detail"]`).click();
  const skillDetailBody = await page.locator("#skillMarketDetailBody").innerText();
  expectIncludes(skillDetailBody, TEXT.forceUpdate, "Skill market detail should show the persisted update mode");
  expectIncludes(skillDetailBody, TEXT.authorizedVisible, "Skill market detail should show the authorized visibility scope");

  await browser.close();
  console.log("Market publish permission flow passed.");
})().catch((error) => {
  console.error(`FAIL: ${error?.message || error}`);
  process.exit(1);
});
