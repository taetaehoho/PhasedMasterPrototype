import fs from "node:fs";
import { chromium } from "playwright-core";

const baseUrl = process.env.PHASE_13_AUDIT_URL;
if (!baseUrl) {
  console.error("Set PHASE_13_AUDIT_URL to the deployed or locally served candidate.");
  process.exit(1);
}
const manifest = JSON.parse(fs.readFileSync(new URL("../app/phase-13-audit-manifest.json", import.meta.url), "utf8"));
const launchOptions = { headless: true };
if (process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH) launchOptions.executablePath = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH;
const browser = await chromium.launch(launchOptions);
const errors = [];
const fail = (scenario, width, message) => errors.push(`${scenario.id} · ${width}px: ${message}`);

for (const scenario of manifest.scenarios) {
  for (const width of manifest.requiredWidths) {
    const page = await browser.newPage({ viewport: { width, height: 1100 } });
    await page.goto(new URL(scenario.route, baseUrl).href, { waitUntil: "domcontentloaded" });
    await page.locator(".phaseActualComponent").first().waitFor({ state: "visible", timeout: 10_000 }).catch(() => undefined);
    await page.evaluate(async () => { await document.fonts?.ready; await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))); });

    if (scenario.kind === "activity-panel") {
      const panel = page.locator(".marketSocialPanel:visible").first();
      if (!await panel.count()) {
        fail(scenario, width, "canonical MarketSocialPanel did not render.");
        await page.close();
        continue;
      }
      const panelHeight = await panel.evaluate((node) => node.getBoundingClientRect().height);
      const expectedHeight = width > 900 ? 440 : 520;
      if (Math.abs(panelHeight - expectedHeight) > .5) fail(scenario, width, `panel is ${panelHeight.toFixed(1)}px high; expected ${expectedHeight}px.`);
      const tabs = panel.locator('[role="tab"]:visible');
      const labels = await tabs.allTextContents();
      if (labels.join("|") !== "Activity|Chat") fail(scenario, width, `expected Activity|Chat tab order, found ${labels.join("|") || "none"}.`);
      const tabHeights = await tabs.evaluateAll((nodes) => nodes.map((node) => node.getBoundingClientRect().height));
      if (tabHeights.some((height) => height + .01 < 44) || Math.max(...tabHeights) - Math.min(...tabHeights) > .5) fail(scenario, width, `tabs must be equal 44px targets; found ${tabHeights.map((height) => height.toFixed(1)).join(", ")}.`);
      const visiblePanels = await panel.locator('[role="tabpanel"]:visible').count();
      if (visiblePanels !== 1) fail(scenario, width, `expected one visible tabpanel, found ${visiblePanels}.`);
      const questions = panel.locator(".marketPredictionActivityRow__question:visible");
      if (!await questions.count()) fail(scenario, width, "loaded Activity contains no authored questions.");
      const expectedType = width > 900 ? "14px" : "12px";
      const questionTypes = await questions.evaluateAll((nodes) => [...new Set(nodes.map((node) => getComputedStyle(node).fontSize))]);
      if (questionTypes.some((size) => size !== expectedType)) fail(scenario, width, `question type must be ${expectedType}; found ${questionTypes.join(", ")}.`);
      const sides = await panel.locator(".marketPredictionActivityRow__side:visible").allTextContents();
      if (!sides.length || sides.some((side) => side !== "Yes" && side !== "No")) fail(scenario, width, "every authored question must retain an explicit Yes or No side.");
      const text = await panel.textContent() || "";
      if (/\b(?:stake|payout|balance|USDC)\b|\$\d/i.test(text)) fail(scenario, width, "public Activity exposes private financial data.");
      if (scenario.market === "Mention" && await panel.locator(".marketPredictionActivityRow__selections").count() && !/pick/i.test(text)) fail(scenario, width, "Mention combo does not retain grouped pick context.");
      if (await tabs.count() >= 2) {
        await tabs.nth(0).focus();
        await page.keyboard.press("ArrowRight");
        const moved = await tabs.nth(1).evaluate((node) => node === document.activeElement || node.getAttribute("aria-selected") === "true");
        if (!moved) fail(scenario, width, "ArrowRight did not move or select the Chat tab.");
        await tabs.nth(1).click();
        const afterHeight = await panel.evaluate((node) => node.getBoundingClientRect().height);
        if (Math.abs(afterHeight - panelHeight) > .5) fail(scenario, width, "Activity → Chat changed the outer panel height.");
      }
    }

    if (scenario.kind === "comment-chip") {
      const chips = page.locator(".commentPickChipSpec .eventChatPosition:visible");
      if (await chips.count() < 2) fail(scenario, width, "fit and overflow chip examples did not render.");
      for (const chip of await chips.all()) {
        const geometry = await chip.evaluate((node) => {
          const style = getComputedStyle(node);
          const prefix = node.querySelector("b");
          const statement = node.querySelector(".eventChatPosition__viewport");
          const probe = document.createElement("span");
          probe.style.color = "var(--color-text-secondary)";
          document.body.append(probe);
          const neutralColor = getComputedStyle(probe).color;
          probe.remove();
          return { height: node.getBoundingClientRect().height, left: style.paddingLeft, right: style.paddingRight, name: node.getAttribute("aria-label"), title: node.getAttribute("title"), prefixColor: prefix ? getComputedStyle(prefix).color : "", statementColor: statement ? getComputedStyle(statement).color : "", neutralColor };
        });
        if (Math.abs(geometry.height - 24) > .5 || geometry.left !== "10px" || geometry.right !== "10px") fail(scenario, width, `chip geometry is ${geometry.height.toFixed(1)}px with ${geometry.left}/${geometry.right} padding.`);
        if (!geometry.name || !/^(Yes|No) position on /.test(geometry.name)) fail(scenario, width, "chip does not expose the complete side and statement as its accessible name.");
        if (geometry.title) fail(scenario, width, "chip uses a browser title tooltip.");
        if (geometry.statementColor !== geometry.neutralColor || geometry.prefixColor === geometry.statementColor) fail(scenario, width, `chip statement must be neutral while its prefix retains direction color; found ${geometry.prefixColor}/${geometry.statementColor}.`);
      }
      const overflow = page.locator(".eventChatPosition--overflowing:visible").first();
      if (!await overflow.count()) fail(scenario, width, "long chip was not classified from measured overflow.");
      else {
        await overflow.hover();
        const animation = await overflow.locator(".eventChatPosition__ticker").evaluate((node) => getComputedStyle(node).animationName);
        if (animation === "none") fail(scenario, width, "normal-motion overflow chip does not animate on hover.");
        await page.emulateMedia({ reducedMotion: "reduce" });
        const reducedAnimation = await overflow.locator(".eventChatPosition__ticker").evaluate((node) => getComputedStyle(node).animationName);
        if (reducedAnimation !== "none") fail(scenario, width, "reduced-motion overflow chip still animates.");
      }
    }
    await page.close();
  }
}

await browser.close();
if (errors.length) {
  for (const error of errors) console.error(`FAIL: ${error}`);
  process.exit(1);
}
console.log(`Phase 13 rendered contract passes ${manifest.scenarios.length} canonical scenarios at ${manifest.requiredWidths.join(", ")}px.`);
