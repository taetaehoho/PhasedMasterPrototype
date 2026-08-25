import fs from "node:fs";

const page = fs.readFileSync(new URL("../app/page.tsx", import.meta.url), "utf8");
const errors = [];
const appendixSpecimenStart = page.indexOf("function AppendixSpecimen(");
const appendixSpecimenEnd = page.indexOf("function DemoPhaseSpecimen(", appendixSpecimenStart);
const appendixSpecimen = page.slice(appendixSpecimenStart, appendixSpecimenEnd);

if (!page.includes("async function installParentDesignSystem(frameDocument: Document)")) {
  errors.push("Appendix frames must share one design-system installation path.");
}
if (!page.includes("Array.from(document.styleSheets)") || !page.includes("Array.from(stylesheet.cssRules")) {
  errors.push("Appendix frames must synchronously snapshot the parent design system before mounting recommendations.");
}
if (!page.includes('style.dataset.parentDesignSystem = "ready"')) {
  errors.push("A successful synchronous design-system snapshot must mark the frame ready.");
}
if (!page.includes("link[rel=\"stylesheet\"], style")) {
  errors.push("Appendix frames must retain a same-origin stylesheet fallback.");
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
if (!page.includes('(streaksSubmitted || streaksDemoState.mode === "locked")')) {
  errors.push("The Locked Streaks demo state must deterministically render the post-selection nudge.");
}
if (!page.includes('demoPhase === APPENDIX_DEMO_PHASE && demoSection !== "components"')) {
  errors.push("Phase 10 must route its Components section through the shared component catalogue.");
}
if (!page.includes('className={demoPhase === APPENDIX_DEMO_PHASE && demoSection !== "components" ? "page appendixPage"')) {
  errors.push("Phase 10 Components must use the standard inset component-catalogue page shell, not the full-bleed appendix shell.");
}
if (!page.includes('phase === 10 ? <>') || !page.includes('actualCard("Completed contest nudge contract"')) {
  errors.push("The completed contest nudge contract must live in the Phase 10 Components section.");
}
if (appendixSpecimen.includes("<CompletedContestNudgeContractSpecimen")) {
  errors.push("The Phase 10 In context specimen must not render component contract documentation.");
}

if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}

console.log("Appendix frame style handoff verified.");
