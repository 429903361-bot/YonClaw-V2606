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

  await page.goto(fileUrl);
  await page.waitForLoadState("load");

  await page.evaluate(() => {
    if (typeof showPage === "function") showPage("digitalAvatar");
  });
  await page.waitForSelector("#digitalAvatarPage.active");

  const pageState = await page.evaluate(() => ({
    menuText: document.getElementById("openStaffDigitalAvatarManagement")?.textContent.trim() || "",
    workTab: document.querySelector("#digitalAvatarPage .work-tab.active")?.textContent.replace("×", "").trim() || "",
    title: document.querySelector("#digitalAvatarPage h1")?.textContent.trim() || "",
    assignButton: document.getElementById("openDigitalAvatarAssignModal")?.textContent.trim() || ""
  }));

  await page.locator("#openDigitalAvatarAssignModal").click();
  await page.waitForSelector("#collaboratorModal.active");

  const modalState = await page.evaluate(() => {
    const collaboratorsTab = document.querySelector('#collaboratorModal [data-collab-tab="collaborators"]');
    const accessTab = document.querySelector('#collaboratorModal [data-collab-tab="access"]');
    const typeTabs = Array.from(document.querySelectorAll("#collaboratorModal [data-access-type]"))
      .map((node) => node.textContent.trim())
      .filter(Boolean);
    const selectedEmpty = document.querySelector("#accessSelectedList .access-empty")?.textContent.trim() || "";

    return {
      title: document.getElementById("collaboratorModalTitle")?.textContent.trim() || "",
      collaboratorsHidden: !!collaboratorsTab?.hidden,
      collaboratorsDisabled: !!collaboratorsTab?.disabled,
      accessActive: !!accessTab?.classList.contains("active"),
      accessVisible: !!accessTab?.offsetParent,
      allVisibleChecked: !!document.getElementById("accessAllVisible")?.checked,
      typeTabs,
      selectedEmpty
    };
  });

  await browser.close();

  if (pageState.menuText !== "数智分身管理") {
    throw new Error(`Expected menu text to be 数智分身管理, got ${pageState.menuText || "empty"}.`);
  }

  if (pageState.workTab !== "数智分身管理") {
    throw new Error(`Expected work tab to be 数智分身管理, got ${pageState.workTab || "empty"}.`);
  }

  if (pageState.title !== "数智分身管理") {
    throw new Error(`Expected page title to be 数智分身管理, got ${pageState.title || "empty"}.`);
  }

  if (pageState.assignButton !== "分配分身") {
    throw new Error(`Expected assign button text to be 分配分身, got ${pageState.assignButton || "empty"}.`);
  }

  if (modalState.title !== "设置权限") {
    throw new Error(`Expected modal title to be 设置权限, got ${modalState.title || "empty"}.`);
  }

  if (!modalState.collaboratorsHidden || !modalState.collaboratorsDisabled) {
    throw new Error("Assign modal should hide and disable the collaborator tab.");
  }

  if (!modalState.accessActive || !modalState.accessVisible) {
    throw new Error("Assign modal should open directly on the access-permission tab.");
  }

  if (modalState.allVisibleChecked) {
    throw new Error("Assign modal should start with all-visible unchecked.");
  }

  const expectedTabs = ["组织", "组织成员", "角色", "角色成员", "用户"];
  if (expectedTabs.join("|") !== modalState.typeTabs.join("|")) {
    throw new Error(`Expected access type tabs ${expectedTabs.join("、")}, got ${modalState.typeTabs.join("、") || "empty"}.`);
  }

  if (!modalState.selectedEmpty.includes("请选择组织")) {
    throw new Error(`Expected empty selected state prompt, got ${modalState.selectedEmpty || "empty"}.`);
  }

  console.log("Sandbox resource management modal verification passed.");
})().catch((error) => {
  console.error(`FAIL: ${error?.message || error}`);
  process.exit(1);
});
