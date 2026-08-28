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
  if (metrics.chips !== 3) errors.push(`${viewport.width}px: expected exactly three active unique reactions, found ${metrics.chips}.`);
  if (metrics.cardOverflow > 1) errors.push(`${viewport.width}px: Community Pick card overflows horizontally by ${metrics.cardOverflow}px.`);
  if (viewport.width <= 720) {
    if (metrics.footerWrap !== "nowrap") errors.push(`${viewport.width}px: Community Pick footer must not wrap.`);
    if (metrics.footerOverflow > 1) errors.push(`${viewport.width}px: Community Pick footer overflows horizontally by ${metrics.footerOverflow}px.`);
    if (new Set(metrics.controlTops).size !== 1) errors.push(`${viewport.width}px: reactions, Add reaction, and Copy are not on one line.`);
    if (metrics.controlTargets.some((target) => target.height < 44)) errors.push(`${viewport.width}px: every visible footer control must expose a 44px touch target.`);
  }

  await card.locator(".reactionAdd").click();
  const picker = await card.locator(".reactionPicker__option").evaluateAll((options) => options.map((option) => ({
    emoji: option.textContent?.trim() ?? "",
    disabled: option.disabled,
  }))).catch(() => []);
  const active = new Set(["🚀", "💯", "😂"]);
  if (picker.length !== 6) errors.push(`${viewport.width}px: expected the six governed reaction choices, found ${picker.length}.`);
  for (const option of picker) {
    if (active.has(option.emoji) && option.disabled) errors.push(`${viewport.width}px: active reaction ${option.emoji} must remain operable at the cap.`);
    if (!active.has(option.emoji) && !option.disabled) errors.push(`${viewport.width}px: new unique reaction ${option.emoji} must be disabled at the cap.`);
  }
  await page.close();
}

await browser.close();
if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}
console.log("Phase 12 Community reaction cap passes at 1512px, 768px, and 390px.");
