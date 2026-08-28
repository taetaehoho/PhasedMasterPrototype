import { chromium } from "playwright-core";

const auditUrl = process.env.PHASE_ZERO_AUDIT_URL;
if (!auditUrl) {
  console.error("Set PHASE_ZERO_AUDIT_URL to the deployed or locally served candidate, then run this gate again.");
  process.exit(1);
}

const launchOptions = { headless: true };
if (process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH) launchOptions.executablePath = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH;
const browser = await chromium.launch(launchOptions);
const errors = [];
const page = await browser.newPage({ viewport: { width: 1512, height: 1100 } });

const fail = (message) => errors.push(message);
await page.goto(auditUrl, { waitUntil: "domcontentloaded" });
await page.addStyleTag({ content: "*,*::before,*::after{animation-duration:0s!important;animation-delay:0s!important;transition-duration:0s!important;transition-delay:0s!important;scroll-behavior:auto!important}" });
const settle = () => page.evaluate(async () => {
  await document.fonts?.ready;
  await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
});

for (const width of [1512, 768, 390]) {
  await page.setViewportSize({ width, height: 1100 });
  await settle();
  const foundationCount = await page.locator(".phaseUniversalFoundation, .phaseTabFoundation, .phaseAccordionFoundation").count();
  if (!foundationCount) fail(`${width}px: Phase 0 universal specimens did not render.`);
  const accordionOverflow = await page.locator(".phaseAccordionFoundation").evaluate((node) => node.scrollWidth - node.clientWidth);
  if (accordionOverflow > 1) fail(`${width}px: Phase 0 Accordion overflows horizontally by ${accordionOverflow}px.`);
}

await page.setViewportSize({ width: 390, height: 1100 });
const undersized = await page.locator(".phaseUniversalFoundation button, .phaseUniversalFoundation a, .phaseTabFoundation button, .phaseTabFoundation a, .phaseAccordionFoundation summary, .phaseAccordionFoundation a").evaluateAll((nodes) => nodes.flatMap((node) => {
  const rect = node.getBoundingClientRect();
  const style = getComputedStyle(node);
  if (style.display === "none" || style.visibility === "hidden" || rect.width === 0 || rect.height === 0) return [];
  return rect.width + .01 < 44 || rect.height + .01 < 44 ? [`${node.tagName.toLowerCase()}.${node.className || "(no-class)"} = ${rect.width.toFixed(1)}×${rect.height.toFixed(1)}`] : [];
}));
if (undersized.length) fail(`390px targets below 44×44:\n${undersized.join("\n")}`);

const unnamedIconControls = await page.locator(".phaseUniversalFoundation button, .phaseUniversalFoundation a, .phaseTabFoundation button, .phaseTabFoundation a, .phaseAccordionFoundation summary, .phaseAccordionFoundation a").evaluateAll((nodes) => nodes.flatMap((node) => {
  const rect = node.getBoundingClientRect();
  if (!rect.width || !rect.height) return [];
  const visibleText = (node.textContent || "").trim();
  const hasGraphic = Boolean(node.querySelector("svg, img"));
  const name = node.getAttribute("aria-label") || node.getAttribute("aria-labelledby") || visibleText;
  return hasGraphic && !visibleText && !name ? [`${node.tagName.toLowerCase()}.${node.className || "(no-class)"}`] : [];
}));
if (unnamedIconControls.length) fail(`Icon-only controls without accessible names: ${unnamedIconControls.join(", ")}`);

const accordion = page.locator(".phaseAccordionFoundation");
const disclosures = accordion.locator(":scope .universalAccordion");
const accordionFacts = await disclosures.evaluateAll((nodes) => nodes.map((node) => {
  const summary = node.querySelector(":scope > summary");
  const panel = node.querySelector(":scope > .universalAccordion__reveal");
  return { open: node.hasAttribute("open"), summaryId: summary?.id, controls: summary?.getAttribute("aria-controls"), panelId: panel?.id, labelledBy: panel?.getAttribute("aria-labelledby"), role: panel?.getAttribute("role") };
}));
if (accordionFacts.length !== 4 || accordionFacts[0].open || !accordionFacts[1].open || accordionFacts[2].open || accordionFacts[3].open) fail("Phase 0 Accordion must show card collapsed/expanded states plus two collapsed contained siblings.");
if (accordionFacts.some((item) => !item.summaryId || item.controls !== item.panelId || item.labelledBy !== item.summaryId || item.role !== "region")) fail("Phase 0 Accordion summary/panel accessibility associations are incomplete.");
if (new Set(accordionFacts.flatMap((item) => [item.summaryId, item.panelId])).size !== accordionFacts.length * 2) fail("Phase 0 Accordion identifiers are not unique.");
const collapsedLink = disclosures.nth(0).locator("a");
await collapsedLink.focus();
if (await collapsedLink.evaluate((node) => node === document.activeElement)) fail("Collapsed Accordion content remains in the focus order.");
const firstSummary = disclosures.nth(0).locator(":scope > summary");
await firstSummary.focus();
await page.keyboard.press("Enter");
if (!await disclosures.nth(0).evaluate((node) => node.open)) fail("Enter did not open the native Accordion summary.");
if (!await disclosures.nth(1).evaluate((node) => node.open)) fail("Opening one Accordion closed its independent sibling.");
await page.keyboard.press("Space");
if (await disclosures.nth(0).evaluate((node) => node.open)) fail("Space did not close the native Accordion summary.");
await disclosures.nth(2).locator(":scope > summary").click();
await disclosures.nth(3).locator(":scope > summary").click();
if (!await disclosures.nth(2).evaluate((node) => node.open) || !await disclosures.nth(3).evaluate((node) => node.open)) fail("Contained Accordion siblings must support independent, simultaneous open state.");
await page.emulateMedia({ reducedMotion: "reduce" });
const accordionMotion = await disclosures.first().locator(":scope > .universalAccordion__reveal").evaluate((node) => getComputedStyle(node).transitionDuration);
if (accordionMotion !== "0s") fail(`Reduced-motion Accordion reveal still transitions (${accordionMotion}).`);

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
const currentYear = new Date().getFullYear();
if (footerFacts.legal.some((line) => !new RegExp(`© Longshot ${currentYear}\\. All rights reserved\\.$`).test(line))) fail("Copyright must be the last footer item and use the current year.");

const chipFacts = await page.locator("#foundation-chips").evaluate((root) => ({
  hasTextNeutral: Boolean(root.querySelector(".phaseUniversalChip:not(.phaseUniversalChip--icon)")),
  hasIconNeutral: Boolean(root.querySelector(".phaseUniversalChip--icon .libraryIcon")),
  displayChipsInteractive: [...root.querySelectorAll(".phaseUniversalChip, .marketPredictionActivityRow__side, .eventChatPosition")].some((node) => node.matches("button, a, [role=button], [role=link], [role=tab]")),
}));
if (!chipFacts.hasTextNeutral || !chipFacts.hasIconNeutral) fail("Neutral metadata must demonstrate both text-only and leading-icon variants.");
if (chipFacts.displayChipsInteractive) fail("Display-only chip variants expose interactive semantics.");

const colorAudit = await page.locator(".phaseUniversalFoundation, .phaseTabFoundation, .phaseAccordionFoundation").evaluateAll((roots) => {
  const tokenValues = new Set();
  const rootStyle = getComputedStyle(document.documentElement);
  const probe = document.createElement("i");
  probe.style.display = "none";
  document.body.append(probe);
  const tokenNames = [...rootStyle].filter((name) => name.startsWith("--color-"));
  for (const name of tokenNames) {
    const value = rootStyle.getPropertyValue(name).trim();
    if (value) {
      probe.style.color = value;
      tokenValues.add(getComputedStyle(probe).color);
      probe.style.backgroundColor = value;
      tokenValues.add(getComputedStyle(probe).backgroundColor);
    }
  }
  probe.remove();
  const found = new Set();
  for (const root of roots) for (const node of [root, ...root.querySelectorAll("*")]) {
    const style = getComputedStyle(node);
    const properties = ["color"];
    if (style.backgroundColor !== "rgba(0, 0, 0, 0)" && style.backgroundColor !== "transparent") properties.push("backgroundColor");
    for (const side of ["Top", "Right", "Bottom", "Left"]) if (style[`border${side}Style`] !== "none" && parseFloat(style[`border${side}Width`]) > 0) properties.push(`border${side}Color`);
    if (style.outlineStyle !== "none" && parseFloat(style.outlineWidth) > 0) properties.push("outlineColor");
    if (node instanceof SVGElement) properties.push("fill", "stroke");
    for (const property of properties) {
      if (property === "backgroundColor" && node.matches?.(".avatar")) continue;
      const value = style[property];
      if (value && value !== "none" && value !== "rgba(0, 0, 0, 0)" && value !== "transparent" && !tokenValues.has(value)) found.add(`${node.className || node.tagName}:${property}=${value}`);
    }
  }
  return { tokenCount: tokenNames.length, unexplained: [...found] };
});
if (colorAudit.tokenCount < 10) fail(`Semantic color-token discovery unavailable (${colorAudit.tokenCount} tokens found).`);
if (colorAudit.unexplained.length) fail(`Derived or unexplained computed colors require a documented exception:\n${colorAudit.unexplained.join("\n")}`);

await browser.close();
if (errors.length) {
  for (const error of errors) console.error(`FAIL: ${error}`);
  process.exit(1);
}
console.log("Phase 0 rendered handoff contract passes at 1512px, 768px, and 390px.");
