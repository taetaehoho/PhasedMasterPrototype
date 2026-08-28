import { chromium } from "playwright-core";

const baseUrl = process.env.PHASE_12_AUDIT_URL;
if (!baseUrl) {
  console.error("Set PHASE_12_AUDIT_URL to the deployed or locally served candidate.");
  process.exit(1);
}

const launchOptions = { headless: true };
if (process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH) launchOptions.executablePath = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH;
const browser = await chromium.launch(launchOptions);
const errors = [];
const viewports = [
  { width: 1512, height: 1100, review: "desktop" },
  { width: 768, height: 1100, review: "responsive" },
  { width: 390, height: 1000, review: "mobile" },
];

for (const viewport of viewports) {
  const page = await browser.newPage({ viewport: { width: viewport.width, height: viewport.height } });
  const route = `?phase=12&section=components&component=4&viewport=${viewport.review}&componentState=reaction-limit&embed=component-review`;
  await page.goto(new URL(route, baseUrl).href, { waitUntil: "domcontentloaded" });
  const card = page.locator(".phaseActualComponent .feedCard").first();
  await card.waitFor({ state: "visible", timeout: 10_000 }).catch(() => undefined);
  await page.evaluate(async () => {
    await document.fonts?.ready;
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  });

  const metrics = await card.evaluate((element) => {
    const footer = element.querySelector(".feedCard__footer");
    const chips = [...element.querySelectorAll(".reactionChip")];
    const add = element.querySelector(".reactionAdd");
    const copy = element.querySelector(".feedCopyButton");
    const controls = [...chips, add, copy].filter(Boolean);
    return {
      chips: chips.length,
      addVisible: Boolean(add),
      footerWrap: footer ? getComputedStyle(footer).flexWrap : "missing",
      footerOverflow: footer ? footer.scrollWidth - footer.clientWidth : 1,
      cardOverflow: element.scrollWidth - element.clientWidth,
      controlTops: controls.map((control) => Math.round(control.getBoundingClientRect().top)),
      controlTargets: controls.map((control) => ({
        width: Math.round(control.getBoundingClientRect().width),
        height: Math.round(control.getBoundingClientRect().height),
      })),
    };
  }).catch(() => null);

  if (!metrics) {
    errors.push(`${viewport.width}px: Community Pick reaction-limit specimen is missing.`);
    await page.close();
    continue;
  }
  if (metrics.chips !== 5) errors.push(`${viewport.width}px: expected exactly five active unique reactions, found ${metrics.chips}.`);
  if (metrics.addVisible) errors.push(`${viewport.width}px: Add reaction must be hidden when five unique reactions are active.`);
  if (metrics.cardOverflow > 1) errors.push(`${viewport.width}px: Community Pick card overflows horizontally by ${metrics.cardOverflow}px.`);
  if (viewport.width <= 720) {
    if (metrics.footerWrap !== "nowrap") errors.push(`${viewport.width}px: Community Pick footer must not wrap.`);
    if (metrics.footerOverflow > 1) errors.push(`${viewport.width}px: Community Pick footer overflows horizontally by ${metrics.footerOverflow}px.`);
    if (new Set(metrics.controlTops).size !== 1) errors.push(`${viewport.width}px: reactions and Copy are not on one line.`);
    if (metrics.controlTargets.some((target) => target.height < 44)) errors.push(`${viewport.width}px: every visible footer control must expose a 44px touch target.`);
  }

  const mine = card.locator(".reactionChip--mine");
  if (await mine.count() !== 1) {
    errors.push(`${viewport.width}px: reaction-limit specimen must expose one removable viewer reaction.`);
  } else {
    await mine.click();
    const restoredAdd = card.locator(".reactionAdd");
    if (await restoredAdd.count() !== 1) {
      errors.push(`${viewport.width}px: Add reaction must return after the visible unique count drops below five.`);
    } else {
      await restoredAdd.click();
      const pickerOptions = card.locator(".reactionPicker__option");
      if (await pickerOptions.count() !== 6) errors.push(`${viewport.width}px: the restored picker must retain all six governed emoji choices.`);
    }
  }

  await page.close();
}

await browser.close();
if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}
console.log("Phase 12 Community reaction cap passes at 1512px, 768px, and 390px.");
