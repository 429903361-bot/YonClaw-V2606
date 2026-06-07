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

  const skillState = await page.evaluate(() => {
    const cards = Array.from(document.querySelectorAll("#selectedSkillsList .claw-skill-card"));
    const card = cards.find((item) => {
      const name = item.querySelector(".claw-skill-name")?.textContent.trim();
      return name === "客户查询";
    });

    if (!card) {
      return { missing: true };
    }

    const badge = card.querySelector(".claw-skill-state-badge");
    const note = card.querySelector(".claw-skill-state-note");
    const cardStyle = getComputedStyle(card);
    const badgeStyle = badge ? getComputedStyle(badge) : null;

    return {
      missing: false,
      unavailableClass: card.classList.contains("is-unavailable"),
      badgeText: badge?.textContent.trim() || "",
      noteText: note?.textContent.trim() || "",
      borderColor: cardStyle.borderColor,
      backgroundImage: cardStyle.backgroundImage,
      badgeBackground: badgeStyle?.backgroundColor || ""
    };
  });

  await browser.close();

  if (skillState.missing) {
    throw new Error("Expected to find the 客户查询 skill card on the agent config page.");
  }

  if (!skillState.unavailableClass) {
    throw new Error("客户查询 skill card should be marked as unavailable.");
  }

  if (skillState.badgeText !== "无权限") {
    throw new Error(`Unavailable skill badge should read 无权限, got "${skillState.badgeText}".`);
  }

  if (!skillState.noteText.includes("当前账号无该技能使用权限")) {
    throw new Error(`Unavailable skill card should warn about missing permission, got "${skillState.noteText}".`);
  }

  if (!skillState.backgroundImage.includes("linear-gradient")) {
    throw new Error("Unavailable skill card should use a dedicated background treatment.");
  }

  if (!skillState.badgeBackground || skillState.badgeBackground === "rgba(0, 0, 0, 0)") {
    throw new Error("Unavailable skill badge should have a visible fill color.");
  }

  console.log("Agent config unavailable skill verification passed.");
})().catch((error) => {
  console.error(`FAIL: ${error?.message || error}`);
  process.exit(1);
});
