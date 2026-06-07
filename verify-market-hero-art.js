const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");

const htmlFile = fs.readdirSync(process.cwd()).find((name) => name.endsWith(".html") && name.includes("YonClaw") && !name.endsWith(".bak"));

if (!htmlFile) {
  console.error("FAIL: No target HTML file found.");
  process.exit(1);
}

async function readHeroState(page, showPageExpression, selector) {
  await page.evaluate(showPageExpression);
  await page.waitForTimeout(200);
  return page.evaluate((rootSelector) => {
    const root = document.querySelector(rootSelector);
    if (!root) return null;
    const img = root.querySelector("img");
    const svg = root.querySelector("svg");
    const rect = root.getBoundingClientRect();
    return {
      hasImg: !!img,
      imgSrc: img?.getAttribute("src") || "",
      imgNaturalWidth: img?.naturalWidth || 0,
      imgNaturalHeight: img?.naturalHeight || 0,
      hasSvg: !!svg,
      svgViewBoxWidth: svg?.viewBox?.baseVal?.width || 0,
      svgViewBoxHeight: svg?.viewBox?.baseVal?.height || 0,
      width: Math.round(rect.width),
      height: Math.round(rect.height)
    };
  }, selector);
}

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1600, height: 900 } });
  const heroFailures = [];
  const fileUrl = `file:///${encodeURI(path.resolve(htmlFile).replace(/\\/g, "/"))}`;

  page.on("requestfailed", (request) => {
    const url = request.url();
    if (url.includes("market-hero-art")) {
      heroFailures.push({ url, error: request.failure()?.errorText || "" });
    }
  });

  await page.goto(fileUrl);

  const agentState = await readHeroState(
    page,
    () => {
      if (typeof showAgentMarketPage === "function") showAgentMarketPage();
    },
    ".agent-market-page.active .agent-market-hero-art"
  );

  const skillState = await readHeroState(
    page,
    () => {
      if (typeof showSkillMarketPage === "function") showSkillMarketPage();
    },
    ".skill-market-page.active .skill-market-hero-art"
  );

  await browser.close();

  const failures = [];
  if (!agentState) {
    failures.push("Agent market hero art container is missing.");
  } else if (!(agentState.hasSvg || agentState.imgNaturalWidth > 0)) {
    failures.push(`Agent market hero art did not render. State: ${JSON.stringify(agentState)}`);
  }

  if (!skillState) {
    failures.push("Skill market hero art container is missing.");
  } else if (!(skillState.hasSvg || skillState.imgNaturalWidth > 0)) {
    failures.push(`Skill market hero art did not render. State: ${JSON.stringify(skillState)}`);
  }

  if (heroFailures.length) {
    failures.push(`Hero art asset requests failed: ${JSON.stringify(heroFailures)}`);
  }

  if (failures.length) {
    failures.forEach((message) => console.error(`FAIL: ${message}`));
    process.exit(1);
  }

  console.log("Market hero art verification passed.");
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
