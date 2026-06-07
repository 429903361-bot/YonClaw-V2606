const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");

const htmlFile = fs.readdirSync(process.cwd()).find((name) => name.endsWith(".html") && name.includes("YonClaw") && !name.endsWith(".bak"));

if (!htmlFile) {
  console.error("FAIL: No target HTML file found.");
  process.exit(1);
}

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1920, height: 1000 } });
  const fileUrl = `file:///${encodeURI(path.resolve(htmlFile).replace(/\\/g, "/"))}`;

  await page.goto(fileUrl);
  await page.evaluate(() => {
    if (typeof showAgentMarketPage === "function") showAgentMarketPage();
    window.scrollTo(0, 360);
  });
  await page.waitForTimeout(200);

  const styles = await page.evaluate(() => {
    const buildButton = document.querySelector(".card-wrap .agent-card .actions button");
    const buildActions = buildButton?.closest(".actions");
    const marketButton = document.querySelector("#agentMarketGrid .agent-market-card .agent-market-actions button");
    const marketActions = marketButton?.closest(".agent-market-actions");

    function pickButtonStyle(button) {
      const style = getComputedStyle(button);
      return {
        color: style.color,
        backgroundColor: style.backgroundColor,
        borderTopWidth: style.borderTopWidth,
        borderTopStyle: style.borderTopStyle,
        borderRadius: style.borderRadius,
        paddingTop: style.paddingTop,
        paddingRight: style.paddingRight,
        paddingBottom: style.paddingBottom,
        paddingLeft: style.paddingLeft,
        fontSize: style.fontSize,
        fontWeight: style.fontWeight
      };
    }

    function pickActionStyle(actions) {
      const style = getComputedStyle(actions);
      return {
        display: style.display,
        justifyContent: style.justifyContent,
        gap: style.gap
      };
    }

    if (!buildButton || !buildActions || !marketButton || !marketActions) return null;
    return {
      buildButton: pickButtonStyle(buildButton),
      buildActions: pickActionStyle(buildActions),
      marketButton: pickButtonStyle(marketButton),
      marketActions: pickActionStyle(marketActions)
    };
  });

  await browser.close();

  if (!styles) {
    console.error("FAIL: Could not locate build-list or market action buttons.");
    process.exit(1);
  }

  const failures = [];
  for (const key of Object.keys(styles.buildButton)) {
    if (styles.marketButton[key] !== styles.buildButton[key]) {
      failures.push(`button ${key}: expected ${styles.buildButton[key]}, got ${styles.marketButton[key]}`);
    }
  }

  for (const key of Object.keys(styles.buildActions)) {
    if (styles.marketActions[key] !== styles.buildActions[key]) {
      failures.push(`actions ${key}: expected ${styles.buildActions[key]}, got ${styles.marketActions[key]}`);
    }
  }

  if (failures.length) {
    failures.forEach((message) => console.error(`FAIL: ${message}`));
    process.exit(1);
  }

  console.log("Agent market actions match build-list action style.");
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
