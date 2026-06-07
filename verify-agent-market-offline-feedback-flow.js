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
  const feedback = "请补充会议纪要摘要质量说明，并明确友空间可见范围。";
  const offlineMode = "force";

  await page.goto(fileUrl);
  await page.evaluate(() => {
    if (typeof showPage === "function") showPage("list");
  });

  const initialListState = await page.evaluate(() => {
    const card = document.querySelector('#agentListCardWrap [data-template-key="meeting-note"]');
    return {
      exists: !!card,
      status: card?.dataset.agentCardStatus || "",
      statusText: card?.querySelector(".status")?.textContent.trim() || "",
      actions: Array.from(card?.querySelectorAll(".actions button") || []).map((button) => button.textContent.trim()),
      feedback: card?.dataset.offlineFeedback || "",
      notify: card?.dataset.offlineNotify || "",
      mode: card?.dataset.offlineMode || ""
    };
  });

  if (!initialListState.exists) {
    throw new Error("Expected a list-page card linked to template key \"meeting-note\".");
  }
  if (initialListState.status !== "down" || initialListState.statusText !== "已下架") {
    throw new Error(`List-page mock card should default to 已下架, got ${JSON.stringify(initialListState)}.`);
  }
  if (!initialListState.actions.includes("改进意见")) {
    throw new Error(`List-page mock card should expose 改进意见 by default, got [${initialListState.actions.join(", ")}].`);
  }
  if (initialListState.feedback !== feedback || initialListState.notify !== "true" || initialListState.mode !== "normal") {
    throw new Error(`List-page mock card should preload offline feedback data, got ${JSON.stringify(initialListState)}.`);
  }

  await page.click('#agentListCardWrap [data-template-key="meeting-note"] [data-card-action="improvement"]');
  const initialReviewState = await page.evaluate(() => ({
    visible: document.getElementById("agentOfflineFeedbackModal")?.classList.contains("active") || false,
    readonly: document.getElementById("agentOfflineFeedbackText")?.readOnly || false,
    text: document.getElementById("agentOfflineFeedbackText")?.value || "",
    notifyChecked: document.getElementById("agentOfflineFeedbackNotify")?.checked || false,
    saveHidden: document.getElementById("agentOfflineFeedbackSave")?.hidden !== false,
    mode: document.querySelector('input[name="agentOfflineMode"]:checked')?.value || "",
    modeDisabled: Array.from(document.querySelectorAll('input[name="agentOfflineMode"]')).every((input) => input.disabled)
  }));

  if (!initialReviewState.visible || !initialReviewState.readonly) {
    throw new Error("Default list-page improvement modal should open in readonly mode.");
  }
  if (initialReviewState.text !== feedback || !initialReviewState.notifyChecked || !initialReviewState.saveHidden || initialReviewState.mode !== "normal" || !initialReviewState.modeDisabled) {
    throw new Error(`Default list-page improvement modal should show seeded feedback, got ${JSON.stringify(initialReviewState)}.`);
  }

  await page.click("#agentOfflineFeedbackCancel");
  await page.evaluate(() => {
    if (typeof showAgentMarketPage === "function") showAgentMarketPage();
  });

  const marketCard = page.locator('[data-market-card][data-template-key="meeting-note"]').first();
  if (await marketCard.count() !== 1) {
    throw new Error("Expected a market card linked to template key \"meeting-note\".");
  }

  await marketCard.locator('[data-market-action="toggle-status"]').click();
  const editState = await page.evaluate(() => ({
    visible: document.getElementById("agentOfflineFeedbackModal")?.classList.contains("active") || false,
    readonly: document.getElementById("agentOfflineFeedbackText")?.readOnly || false,
    notifyChecked: document.getElementById("agentOfflineFeedbackNotify")?.checked || false,
    saveText: document.getElementById("agentOfflineFeedbackSave")?.textContent.trim() || "",
    modeOptions: Array.from(document.querySelectorAll('input[name="agentOfflineMode"]')).map((input) => input.value),
    mode: document.querySelector('input[name="agentOfflineMode"]:checked')?.value || ""
  }));

  if (!editState.visible) {
    throw new Error("Unpublishing an up market card should open the offline feedback modal.");
  }
  if (editState.readonly) {
    throw new Error("Market-side offline feedback should be editable.");
  }
  if (editState.notifyChecked) {
    throw new Error("Offline feedback notify checkbox should default to unchecked.");
  }
  if (editState.saveText !== "保存") {
    throw new Error(`Offline feedback save button should be \"保存\", got \"${editState.saveText}\".`);
  }
  if (editState.modeOptions.join("|") !== "normal|force") {
    throw new Error(`Offline feedback modal should expose normal and force mode options, got [${editState.modeOptions.join(", ")}].`);
  }
  if (editState.mode !== "normal") {
    throw new Error(`Offline feedback modal should default to normal mode, got \"${editState.mode}\".`);
  }

  await page.fill("#agentOfflineFeedbackText", feedback);
  await page.check("#agentOfflineFeedbackNotify");
  await page.check(`input[name="agentOfflineMode"][value="${offlineMode}"]`);
  await page.click("#agentOfflineFeedbackSave");

  const marketAfterSave = await page.evaluate(() => {
    const card = document.querySelector('[data-market-card][data-template-key="meeting-note"]');
    return {
      status: card?.dataset.marketStatus || "",
      feedback: card?.dataset.offlineFeedback || "",
      notify: card?.dataset.offlineNotify || "",
      mode: card?.dataset.offlineMode || "",
      badge: card?.querySelector("[data-market-status-badge]")?.textContent.trim() || "",
      actionText: card?.querySelector('[data-market-action="toggle-status"]')?.textContent.trim() || "",
      modalVisible: document.getElementById("agentOfflineFeedbackModal")?.classList.contains("active") || false
    };
  });

  if (marketAfterSave.modalVisible) {
    throw new Error("Offline feedback modal should close after saving.");
  }
  if (marketAfterSave.status !== "down") {
    throw new Error(`Market card should become down after saving offline feedback, got \"${marketAfterSave.status}\".`);
  }
  if (marketAfterSave.feedback !== feedback) {
    throw new Error(`Market card should persist offline feedback, got \"${marketAfterSave.feedback}\".`);
  }
  if (marketAfterSave.notify !== "true") {
    throw new Error(`Market card should persist offline notify state, got \"${marketAfterSave.notify}\".`);
  }
  if (marketAfterSave.mode !== offlineMode) {
    throw new Error(`Market card should persist offline mode, got \"${marketAfterSave.mode}\".`);
  }
  if (marketAfterSave.badge !== "已下架") {
    throw new Error(`Market card badge should become 已下架, got \"${marketAfterSave.badge}\".`);
  }
  if (marketAfterSave.actionText !== "上架") {
    throw new Error(`Market card action should become 上架 after offline save, got \"${marketAfterSave.actionText}\".`);
  }

  await page.evaluate(() => {
    if (typeof showPage === "function") showPage("list");
  });

  const listFilterState = await page.evaluate(() => {
    const statusFilter = document.getElementById("agentListStatusFilter");
    return {
      exists: !!statusFilter,
      values: statusFilter ? Array.from(statusFilter.options).map((option) => option.value || option.textContent.trim()) : []
    };
  });

  if (!listFilterState.exists) {
    throw new Error("Agent list page should expose a dedicated status filter for automation.");
  }
  if (!listFilterState.values.includes("down")) {
    throw new Error(`Agent list status filter should include down, got [${listFilterState.values.join(", ")}].`);
  }

  await page.selectOption("#agentListStatusFilter", "down");
  const listAfterFilter = await page.evaluate(() => {
    const cards = Array.from(document.querySelectorAll("#agentListCardWrap .agent-card"));
    const visible = cards.filter((card) => !card.hidden).map((card) => ({
      key: card.dataset.templateKey || "",
      name: card.querySelector(".agent-name")?.textContent.replace("↑", "").trim() || "",
      status: card.dataset.agentCardStatus || "",
      statusText: card.querySelector(".status")?.textContent.trim() || "",
      actions: Array.from(card.querySelectorAll(".actions button")).map((button) => button.textContent.trim()),
      mode: card.dataset.offlineMode || ""
    }));
    return { visibleCount: visible.length, visible };
  });

  if (listAfterFilter.visibleCount !== 1) {
    throw new Error(`Filtering the list page by 已下架 should show exactly one card, got ${listAfterFilter.visibleCount}.`);
  }

  const linkedCard = listAfterFilter.visible[0];
  if (linkedCard.key !== "meeting-note") {
    throw new Error(`Expected the linked list card to stay visible after filtering, got \"${linkedCard.key}\".`);
  }
  if (linkedCard.status !== "down" || linkedCard.statusText !== "已下架") {
    throw new Error(`Linked list card should be 已下架, got ${JSON.stringify(linkedCard)}.`);
  }
  if (!linkedCard.actions.includes("改进意见")) {
    throw new Error(`Linked list card should expose 改进意见, got [${linkedCard.actions.join(", ")}].`);
  }
  if (linkedCard.mode !== offlineMode) {
    throw new Error(`Linked list card should keep the saved offline mode, got \"${linkedCard.mode}\".`);
  }

  await page.click('#agentListCardWrap [data-template-key="meeting-note"] [data-card-action="improvement"]');
  const reviewState = await page.evaluate(() => ({
    visible: document.getElementById("agentOfflineFeedbackModal")?.classList.contains("active") || false,
    readonly: document.getElementById("agentOfflineFeedbackText")?.readOnly || false,
    text: document.getElementById("agentOfflineFeedbackText")?.value || "",
    notifyChecked: document.getElementById("agentOfflineFeedbackNotify")?.checked || false,
    saveHidden: document.getElementById("agentOfflineFeedbackSave")?.hidden !== false,
    mode: document.querySelector('input[name="agentOfflineMode"]:checked')?.value || "",
    modeDisabled: Array.from(document.querySelectorAll('input[name="agentOfflineMode"]')).every((input) => input.disabled)
  }));

  if (!reviewState.visible) {
    throw new Error("Clicking 改进意见 on a down list card should open the offline feedback modal.");
  }
  if (!reviewState.readonly) {
    throw new Error("List-side offline feedback review should be readonly.");
  }
  if (reviewState.text !== feedback) {
    throw new Error(`Readonly improvement feedback should show the saved content, got \"${reviewState.text}\".`);
  }
  if (!reviewState.notifyChecked) {
    throw new Error("Readonly improvement feedback should show the saved notify choice.");
  }
  if (!reviewState.saveHidden) {
    throw new Error("Readonly improvement feedback should hide the save action.");
  }
  if (reviewState.mode !== offlineMode || !reviewState.modeDisabled) {
    throw new Error(`Readonly improvement feedback should show the saved offline mode, got ${JSON.stringify(reviewState)}.`);
  }

  await browser.close();
  console.log("Agent market offline feedback flow passed.");
})().catch(async (error) => {
  console.error(`FAIL: ${error?.message || error}`);
  process.exit(1);
});
