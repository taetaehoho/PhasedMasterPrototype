import { chromium } from "playwright-core";

const baseUrl = process.env.PRODUCT_AUDIT_URL;
if (!baseUrl) {
  console.error("Set PRODUCT_AUDIT_URL to the deployed or locally served product candidate.");
  process.exit(1);
}

const parseRoutes = () => {
  const authored = process.env.PRODUCT_AUDIT_ROUTES?.trim();
  if (!authored) return ["?phase=22"];
  try {
    const parsed = JSON.parse(authored);
    if (Array.isArray(parsed) && parsed.every((route) => typeof route === "string" && route.trim())) return parsed;
  } catch {}
  return authored.split(",").map((route) => route.trim()).filter(Boolean);
};
const routes = parseRoutes();
if (!routes.length) {
  console.error("PRODUCT_AUDIT_ROUTES did not contain any routes.");
  process.exit(1);
}

const launchOptions = { headless: true };
if (process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH) launchOptions.executablePath = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH;
const browser = await chromium.launch(launchOptions);
const page = await browser.newPage({ viewport: { width: 1512, height: 1100 } });
const errors = [];
const fail = (route, width, message) => errors.push(`${route} · ${width}px: ${message}`);
const widths = [1512, 768, 390];
const interactiveSelector = "button, a[href], input:not([type=hidden]), select, textarea, summary, [role=button], [role=link], [role=tab], [role=switch], [role=checkbox], [role=radio], [tabindex]:not([tabindex='-1'])";

await page.addInitScript(() => {
  const style = document.createElement("style");
  style.dataset.productAudit = "deterministic-motion";
  style.textContent = "*,*::before,*::after{animation-duration:0s!important;animation-delay:0s!important;transition-duration:0s!important;transition-delay:0s!important;scroll-behavior:auto!important}";
  document.documentElement.append(style);
});

const settle = async () => {
  await page.evaluate(async () => {
    await document.fonts?.ready;
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  });
};
const visible = (node) => {
  const style = getComputedStyle(node);
  const rect = node.getBoundingClientRect();
  return style.display !== "none" && style.visibility !== "hidden" && rect.width > 0 && rect.height > 0;
};
const nodeName = (node) => {
  const text = (node.getAttribute("aria-label") || node.textContent || "").trim().replace(/\s+/g, " ").slice(0, 80);
  return `${node.tagName.toLowerCase()}${node.id ? `#${node.id}` : ""}${typeof node.className === "string" && node.className ? `.${node.className.trim().replace(/\s+/g, ".")}` : ""}${text ? ` “${text}”` : ""}`;
};

for (const route of routes) {
  const url = new URL(route, baseUrl).href;
  await page.goto(url, { waitUntil: "domcontentloaded" });
  await page.locator("main").waitFor({ state: "visible", timeout: 10_000 }).catch(() => undefined);
  await settle();
  if (!await page.locator("main").count()) fail(route, 1512, "Product route did not render a main landmark.");

  for (const width of widths) {
    await page.setViewportSize({ width, height: 1100 });
    await settle();

    if (width === 390) {
      const undersized = await page.locator(interactiveSelector).evaluateAll((nodes) => nodes.flatMap((node) => {
        const style = getComputedStyle(node);
        const rect = node.getBoundingClientRect();
        if (style.display === "none" || style.visibility === "hidden" || !rect.width || !rect.height) return [];
        if (node.closest("[inert], [aria-hidden=true]") || node.disabled) return [];
        const label = (node.getAttribute("aria-label") || node.textContent || node.tagName).trim().replace(/\s+/g, " ").slice(0, 80);
        return rect.width + .01 < 44 || rect.height + .01 < 44 ? [`${label}: ${rect.width.toFixed(1)}×${rect.height.toFixed(1)}`] : [];
      }));
      if (undersized.length) fail(route, width, `interactive targets below 44×44:\n${undersized.join("\n")}`);
    }

    for (const tablist of await page.locator("[role=tablist]").all()) {
      if (!await tablist.isVisible()) continue;
      const tabs = tablist.locator("[role=tab]:visible");
      const count = await tabs.count();
      if (count < 2) continue;
      const heights = await tabs.evaluateAll((nodes) => nodes.map((node) => node.getBoundingClientRect().height));
      if (Math.max(...heights) - Math.min(...heights) > .5) fail(route, width, `tab set has unequal heights: ${heights.map((height) => height.toFixed(1)).join(", ")}`);
      const perTabIndicators = await tabs.evaluateAll((nodes) => nodes.filter((node) => {
        for (const pseudo of ["::before", "::after"]) {
          const style = getComputedStyle(node, pseudo);
          if (style.content !== "none" && style.display !== "none" && parseFloat(style.height) >= 1 && style.backgroundColor !== "rgba(0, 0, 0, 0)") return true;
        }
        return false;
      }).length);
      if (perTabIndicators > 1) fail(route, width, `tablist renders ${perTabIndicators} per-tab indicators instead of one selected/shared indicator.`);
      const selectedIndex = await tabs.evaluateAll((nodes) => nodes.findIndex((node) => node.getAttribute("aria-selected") === "true"));
      const startIndex = selectedIndex >= 0 ? selectedIndex : 0;
      await tabs.nth(startIndex).focus();
      await page.keyboard.press("ArrowRight");
      const keyboardMoved = await tabs.evaluateAll((nodes, before) => {
        const active = nodes.indexOf(document.activeElement);
        const selected = nodes.findIndex((node) => node.getAttribute("aria-selected") === "true");
        return active !== before || selected !== before;
      }, startIndex);
      if (!keyboardMoved) fail(route, width, `tablist did not respond to ArrowRight keyboard navigation: ${await tablist.getAttribute("aria-label") || "unnamed tablist"}`);
      if (width === 390) {
        const clipped = await tabs.evaluateAll((nodes) => nodes.flatMap((node) => {
          if (node.getAttribute("aria-selected") !== "true") return [];
          const rect = node.getBoundingClientRect();
          const owner = node.closest("[role=tablist]").getBoundingClientRect();
          return rect.left + .5 < owner.left || rect.right - .5 > owner.right ? [true] : [];
        }));
        if (clipped.length) fail(route, width, "selected tab is not scrolled into the visible tablist viewport.");
      }
    }

    const unnamed = await page.locator(interactiveSelector).evaluateAll((nodes) => nodes.flatMap((node) => {
      const style = getComputedStyle(node);
      const rect = node.getBoundingClientRect();
      if (style.display === "none" || style.visibility === "hidden" || !rect.width || !rect.height) return [];
      const text = (node.textContent || "").trim();
      const name = node.getAttribute("aria-label") || node.getAttribute("aria-labelledby") || node.getAttribute("title") || text;
      return !name ? [node.outerHTML.slice(0, 160)] : [];
    }));
    if (unnamed.length) fail(route, width, `interactive elements without accessible names:\n${unnamed.join("\n")}`);
  }

  await page.setViewportSize({ width: 1512, height: 1100 });
  await settle();
  for (const link of await page.locator("a[href]:visible").all()) {
    const before = await link.evaluate((node) => getComputedStyle(node).textDecorationLine);
    await link.hover();
    const hover = await link.evaluate((node) => getComputedStyle(node).textDecorationLine);
    await link.focus();
    const focus = await link.evaluate((node) => getComputedStyle(node).textDecorationLine);
    if (before !== hover || before !== focus || hover.includes("underline") || focus.includes("underline")) fail(route, 1512, `link decoration changes on hover/focus: ${await link.evaluate(nodeName)}`);
  }

  for (const width of [1512, 390]) {
    await page.setViewportSize({ width, height: 1100 });
    await settle();
    for (const footer of await page.locator(".lobbyFooter:visible").all()) {
      const footerFacts = await footer.evaluate((root) => {
        const text = root.textContent || "";
        const interactive = [...root.querySelectorAll("button, a[href]")].flatMap((node) => {
          const rect = node.getBoundingClientRect();
          if (getComputedStyle(node).display === "none" || !rect.width || !rect.height) return [];
          return innerWidth === 390 && (rect.width + .01 < 44 || rect.height + .01 < 44) ? [`${(node.textContent || node.getAttribute("aria-label") || node.tagName).trim()} ${rect.width.toFixed(1)}×${rect.height.toFixed(1)}`] : [];
        });
        const bottom = root.querySelector(".lobbyFooter__bottom")?.textContent?.trim() || "";
        return { text, interactive, bottom };
      });
      if (/\bVault\b/.test(footerFacts.text)) fail(route, width, "Vault appears in the product footer.");
      if (footerFacts.text.indexOf("Markets") < 0 || footerFacts.text.indexOf("Contests") < footerFacts.text.indexOf("Markets")) fail(route, width, "Markets must precede Contests in the product footer.");
      if (footerFacts.interactive.length) fail(route, width, `footer targets below 44×44:\n${footerFacts.interactive.join("\n")}`);
      const year = new Date().getFullYear();
      if (!new RegExp(`© Longshot ${year}\\. All rights reserved\\.$`).test(footerFacts.bottom)) fail(route, width, `copyright must be the final footer item for ${year}.`);
    }
  }

  const colorFacts = await page.locator("body").evaluate((root) => {
    const rootStyle = getComputedStyle(document.documentElement);
    const tokenNames = [...rootStyle].filter((name) => name.startsWith("--color-"));
    const probe = document.createElement("i");
    probe.style.position = "fixed";
    probe.style.visibility = "hidden";
    document.body.append(probe);
    const tokenValues = new Set();
    for (const name of tokenNames) {
      const value = rootStyle.getPropertyValue(name).trim();
      for (const property of ["color", "backgroundColor", "borderColor", "fill", "stroke"]) {
        probe.style[property] = value;
        const resolved = getComputedStyle(probe)[property];
        if (resolved && resolved !== "none" && resolved !== "transparent" && resolved !== "rgba(0, 0, 0, 0)") tokenValues.add(resolved);
        probe.style[property] = "";
      }
    }
    probe.remove();
    const unexplained = new Set();
    const nodes = [root, ...root.querySelectorAll("*")];
    for (const node of nodes) {
      const rect = node.getBoundingClientRect();
      const style = getComputedStyle(node);
      if (style.display === "none" || style.visibility === "hidden" || !rect.width || !rect.height) continue;
      const properties = ["color"];
      if (style.backgroundColor !== "rgba(0, 0, 0, 0)" && style.backgroundColor !== "transparent") properties.push("backgroundColor");
      for (const side of ["Top", "Right", "Bottom", "Left"]) {
        if (style[`border${side}Style`] !== "none" && parseFloat(style[`border${side}Width`]) > 0) properties.push(`border${side}Color`);
      }
      if (style.outlineStyle !== "none" && parseFloat(style.outlineWidth) > 0) properties.push("outlineColor");
      if (node instanceof SVGElement) properties.push("fill", "stroke");
      for (const property of properties) {
        const value = style[property];
        if (!value || value === "none" || value === "transparent" || value === "rgba(0, 0, 0, 0)" || tokenValues.has(value)) continue;
        unexplained.add(`${node.tagName.toLowerCase()}${node.id ? `#${node.id}` : ""}${typeof node.className === "string" && node.className ? `.${node.className.trim().replace(/\\s+/g, ".")}` : ""}:${property}=${value}`);
      }
    }
    return { tokenCount: tokenNames.length, unexplained: [...unexplained] };
  });
  if (colorFacts.tokenCount < 10) fail(route, 1512, `semantic color-token discovery unavailable (${colorFacts.tokenCount} tokens found).`);
  if (colorFacts.unexplained.length) fail(route, 1512, `unexplained computed colors (including SVG fill/stroke):\n${colorFacts.unexplained.join("\n")}`);
}

await browser.close();
if (errors.length) {
  for (const error of errors) console.error(`FAIL: ${error}`);
  process.exit(1);
}
console.log(`Product rendered contract passes ${routes.length} route(s) at ${widths.join(", ")}px.`);
