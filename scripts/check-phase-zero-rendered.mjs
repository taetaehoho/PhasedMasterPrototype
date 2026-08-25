import { chromium } from "playwright-core";

const auditUrl = process.env.PHASE_ZERO_AUDIT_URL;
if (!auditUrl) {
  console.error("Set PHASE_ZERO_AUDIT_URL to the deployed or locally served candidate, then run this gate again.");
  process.exit(1);
}

const executablePath = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const browser = await chromium.launch({ headless: true, executablePath });
const errors = [];
const warnings = [];
const page = await browser.newPage({ viewport: { width: 1512, height: 1100 } });

const fail = (message) => errors.push(message);
await page.goto(auditUrl, { waitUntil: "networkidle" });

for (const width of [1512, 768, 390]) {
  await page.setViewportSize({ width, height: 1100 });
  await page.waitForTimeout(120);
  const foundationCount = await page.locator(".phaseUniversalFoundation, .phaseTabFoundation").count();
  if (!foundationCount) fail(`${width}px: Phase 0 universal specimens did not render.`);
}

await page.setViewportSize({ width: 390, height: 1100 });
const undersized = await page.locator(".phaseUniversalFoundation button, .phaseUniversalFoundation a, .phaseTabFoundation button, .phaseTabFoundation a").evaluateAll((nodes) => nodes.flatMap((node) => {
  const rect = node.getBoundingClientRect();
  const style = getComputedStyle(node);
  if (style.display === "none" || style.visibility === "hidden" || rect.width === 0 || rect.height === 0) return [];
  return rect.width + .01 < 44 || rect.height + .01 < 44 ? [`${node.tagName.toLowerCase()}.${node.className || "(no-class)"} = ${rect.width.toFixed(1)}×${rect.height.toFixed(1)}`] : [];
}));
if (undersized.length) fail(`390px targets below 44×44:\n${undersized.join("\n")}`);

const unnamedIconControls = await page.locator(".phaseUniversalFoundation button, .phaseUniversalFoundation a, .phaseTabFoundation button, .phaseTabFoundation a").evaluateAll((nodes) => nodes.flatMap((node) => {
  const rect = node.getBoundingClientRect();
  if (!rect.width || !rect.height) return [];
  const visibleText = (node.textContent || "").trim();
  const hasGraphic = Boolean(node.querySelector("svg, img"));
  const name = node.getAttribute("aria-label") || node.getAttribute("aria-labelledby") || visibleText;
  return hasGraphic && !visibleText && !name ? [`${node.tagName.toLowerCase()}.${node.className || "(no-class)"}`] : [];
}));
if (unnamedIconControls.length) fail(`Icon-only controls without accessible names: ${unnamedIconControls.join(", ")}`);

await page.setViewportSize({ width: 1512, height: 1100 });
for (const tablist of await page.locator(".phaseTabFoundation [role=tablist]").all()) {
  const tabs = tablist.locator("[role=tab]");
  if (await tabs.count() < 2) continue;
  const before = await tablist.evaluate((node) => ({ height: node.getBoundingClientRect().height, parentHeight: node.closest(".phaseTabFoundation__preview")?.getBoundingClientRect().height ?? 0 }));
  const weightsBefore = await tabs.evaluateAll((nodes) => nodes.map((node) => getComputedStyle(node).fontWeight));
  await tabs.nth(1).click();
  const after = await tablist.evaluate((node) => ({ height: node.getBoundingClientRect().height, parentHeight: node.closest(".phaseTabFoundation__preview")?.getBoundingClientRect().height ?? 0 }));
  const weightsAfter = await tabs.evaluateAll((nodes) => nodes.map((node) => getComputedStyle(node).fontWeight));
  if (Math.abs(before.height - after.height) > .5 || Math.abs(before.parentHeight - after.parentHeight) > .5) fail("Tab selection changed tab-row or owning-panel height.");
  if (weightsBefore.some((weight, index) => weight !== weightsAfter[index])) fail("Tab selection changed label weight.");
}

for (const link of await page.locator(".phaseUniversalLink").all()) {
  const rest = await link.evaluate((node) => getComputedStyle(node).textDecorationLine);
  await link.hover();
  const hover = await link.evaluate((node) => getComputedStyle(node).textDecorationLine);
  await link.focus();
  const focus = await link.evaluate((node) => getComputedStyle(node).textDecorationLine);
  if (rest !== hover || rest !== focus || rest !== "none") fail("A universal link changes decoration on hover or focus.");
}

const footerFacts = await page.locator(".phaseFooterFoundation").evaluate((root) => {
  const previewText = [...root.querySelectorAll(".phaseFooterFoundation__preview .lobbyFooter")].map((node) => node.textContent || "").join(" ");
  const text = previewText;
  const markets = text.indexOf("Markets");
  const contests = text.indexOf("Contests");
  const mobile = root.querySelector(".phaseFooterFoundation__preview--mobile");
  const mobileTargets = mobile ? [...mobile.querySelectorAll("button, a")].flatMap((node) => {
    const rect = node.getBoundingClientRect();
    return rect.width + .01 < 44 || rect.height + .01 < 44 ? [`${(node.textContent || node.getAttribute("aria-label") || node.tagName).trim()} ${rect.width.toFixed(1)}×${rect.height.toFixed(1)}`] : [];
  }) : ["mobile specimen missing"];
  const legal = [...root.querySelectorAll(".lobbyFooter__bottom")].map((node) => (node.textContent || "").trim());
  return { hasVault: /\bVault\b/.test(text), orderCorrect: markets >= 0 && contests > markets, mobileTargets, legal };
});
if (footerFacts.hasVault) fail("Vault appears in the universal footer.");
if (!footerFacts.orderCorrect) fail("Markets must precede Contests in the universal footer.");
if (footerFacts.mobileTargets.length) fail(`Footer mobile targets below 44×44: ${footerFacts.mobileTargets.join(", ")}`);
if (footerFacts.legal.some((line) => !/© Longshot 2026\. All rights reserved\.$/.test(line))) fail("Copyright must be the last footer item.");

const chipFacts = await page.locator("#foundation-chips").evaluate((root) => ({
  hasTextNeutral: Boolean(root.querySelector(".phaseUniversalChip:not(.phaseUniversalChip--icon)")),
  hasIconNeutral: Boolean(root.querySelector(".phaseUniversalChip--icon .libraryIcon")),
  displayChipsInteractive: [...root.querySelectorAll(".phaseUniversalChip, .marketPredictionActivityRow__side, .eventChatPosition")].some((node) => node.matches("button, a, [role=button], [role=link], [role=tab]")),
  filterTargets: [...root.querySelectorAll(".phaseUniversalFilter")].flatMap((node) => { const rect = node.getBoundingClientRect(); return rect.width + .01 < 44 || rect.height + .01 < 44 ? [`${rect.width.toFixed(1)}×${rect.height.toFixed(1)}`] : []; }),
}));
if (!chipFacts.hasTextNeutral || !chipFacts.hasIconNeutral) fail("Neutral metadata must demonstrate both text-only and leading-icon variants.");
if (chipFacts.displayChipsInteractive) fail("Display-only chip variants expose interactive semantics.");
if (chipFacts.filterTargets.length) fail(`Interactive chip targets below 44×44: ${chipFacts.filterTargets.join(", ")}`);

const unexplainedColors = await page.locator(".phaseUniversalFoundation, .phaseTabFoundation").evaluateAll((roots) => {
  const tokenValues = new Set();
  const rootStyle = getComputedStyle(document.documentElement);
  const probe = document.createElement("i");
  probe.style.display = "none";
  document.body.append(probe);
  for (const name of [...document.styleSheets].flatMap((sheet) => { try { return [...sheet.cssRules].flatMap((rule) => rule.style ? [...rule.style].map((property) => property.startsWith("--color-") ? property : null).filter(Boolean) : []); } catch { return []; } })) {
    const value = rootStyle.getPropertyValue(name).trim();
    if (value) {
      probe.style.color = value;
      tokenValues.add(getComputedStyle(probe).color);
      probe.style.backgroundColor = value;
      tokenValues.add(getComputedStyle(probe).backgroundColor);
    }
  }
  probe.remove();
  const properties = ["color", "backgroundColor", "borderTopColor", "borderRightColor", "borderBottomColor", "borderLeftColor", "outlineColor"];
  const found = new Set();
  for (const root of roots) for (const node of [root, ...root.querySelectorAll("*")]) for (const property of properties) {
    const value = getComputedStyle(node)[property];
    if (value && value !== "rgba(0, 0, 0, 0)" && value !== "transparent" && !tokenValues.has(value)) found.add(`${node.className || node.tagName}:${property}=${value}`);
  }
  return [...found].slice(0, 30);
});
if (unexplainedColors.length) warnings.push(`Review derived or unexplained computed colors (non-blocking until mapped to a documented exception):\n${unexplainedColors.join("\n")}`);

await browser.close();
for (const warning of warnings) console.warn(`WARN: ${warning}`);
if (errors.length) {
  for (const error of errors) console.error(`FAIL: ${error}`);
  process.exit(1);
}
console.log("Phase 0 rendered handoff contract passes at 1512px, 768px, and 390px.");
