import fs from "node:fs";

const page = fs.readFileSync(new URL("../app/page.tsx", import.meta.url), "utf8");
const errors = [];

if (!page.includes("async function installParentDesignSystem(frameDocument: Document)")) {
  errors.push("Appendix frames must share one design-system installation path.");
}
if (!page.includes("link[rel=\"stylesheet\"], style")) {
  errors.push("Appendix frames must copy both linked and inline parent styles.");
}
if (!page.includes("const loaded = await Promise.all(pending);") || !page.includes("if (loaded.some((result) => !result)) return false;")) {
  errors.push("Appendix frame readiness must wait for linked stylesheets to finish loading.");
}
if (!page.includes("if (!await installParentDesignSystem(frameDocument)) return;\n    setStreaksFrameReady(true);")) {
  errors.push("Streaks recommendations must not mount before the parent design system is ready.");
}
if (!page.includes("if (!await installParentDesignSystem(frameDocument)) return;\n    setCryptoDailiesFrameEpoch")) {
  errors.push("Crypto Dailies recommendations must not mount before the parent design system is ready.");
}
if (!page.includes('frame.contentDocument.readyState !== "complete"') || !page.includes('if (view === "streaks") void prepareStreaksFrame();')) {
  errors.push("Cached appendix frames must install parent styles even when their load event finishes before hydration.");
}
if (!page.includes("ref={attachStreaksFrame}") || !page.includes("ref={attachCryptoDailiesFrame}")) {
  errors.push("Appendix frame attachment must recover cached frames whose load event was missed.");
}
if ((page.match(/mount\.ownerDocument\.head\.querySelector\('\[data-parent-design-system=\"ready\"\]'\)/g) ?? []).length !== 2) {
  errors.push("Appendix recommendation portals must remain unmounted unless their frame confirms the design system is ready.");
}

if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}

console.log("Appendix frame style handoff verified.");
