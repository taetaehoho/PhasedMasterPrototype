import fs from "node:fs";

const phases = JSON.parse(fs.readFileSync(new URL("../app/wip-phase-contracts.json", import.meta.url), "utf8"));
const evidence = JSON.parse(fs.readFileSync(new URL("../app/wip-phase-evidence.json", import.meta.url), "utf8"));
const exceptions = JSON.parse(fs.readFileSync(new URL("../app/design-contract-exceptions.json", import.meta.url), "utf8"));
const page = fs.readFileSync(new URL("../app/page.tsx", import.meta.url), "utf8");
const styles = fs.readFileSync(new URL("../app/globals.css", import.meta.url), "utf8");
const phase13Doc = fs.readFileSync(new URL("../docs/handoff/phase-13-activity-contract.md", import.meta.url), "utf8");
const handoffReadme = fs.readFileSync(new URL("../docs/handoff/README.md", import.meta.url), "utf8");
const universalComponentsDoc = fs.readFileSync(new URL("../docs/handoff/universal-components.md", import.meta.url), "utf8");
const packageJson = JSON.parse(fs.readFileSync(new URL("../package.json", import.meta.url), "utf8"));
const renderedPhaseZeroGate = fs.readFileSync(new URL("./check-phase-zero-rendered.mjs", import.meta.url), "utf8");
const renderedProductGate = fs.readFileSync(new URL("./check-product-rendered.mjs", import.meta.url), "utf8");
const renderedPhase13Gate = fs.readFileSync(new URL("./check-phase-13-rendered.mjs", import.meta.url), "utf8");
const phase13Manifest = JSON.parse(fs.readFileSync(new URL("../app/phase-13-audit-manifest.json", import.meta.url), "utf8"));
const phase13References = [
  "component-index.md",
  "scope-and-sequencing.md",
  "phase-coverage-matrix.md",
  "visual-regression-matrix.md",
  "feature-requirements.md",
  "acceptance-and-handoff.md",
  "route-state-matrix.md",
].map((file) => [file, fs.readFileSync(new URL(`../docs/handoff/${file}`, import.meta.url), "utf8")]);
const phase13ReferenceRequirements = {
  "component-index.md": ["Comment pick chip", "Handoff readiness", "24px per second", "1512px, 768px, and 390px"],
  "acceptance-and-handoff.md": ["14px / 20px above 900px", "12px / 16px at 900px and below", "Every Behavior and New / Reuse existing / Unchanged line"],
  "feature-requirements.md": ["The change occurs at one breakpoint", "24px per second", "link to its exact desktop, responsive, or mobile specimen"],
  "phase-coverage-matrix.md": ["Required evidence covers 1512px, 768px, and 390px", "Missing visual coverage is contract drift"],
  "route-state-matrix.md": ["Components 03 proves comment-chip fit", "Review loaded single/combo, loading, Activity error, long content, signed out, and reduced motion"],
  "scope-and-sequencing.md": ["Required review widths are 1512px, 768px, and 390px", "Every behavior and New / Reuse existing / Unchanged item"],
  "visual-regression-matrix.md": ["At exactly 900px and below", "record rest, hover, keyboard focus, reset, and reduced-motion evidence", "Open every Phase 13 **View example** link"],
};
const phase14Doc = fs.readFileSync(new URL("../docs/handoff/market-context.md", import.meta.url), "utf8");
const phase14References = [
  "component-index.md",
  "scope-and-sequencing.md",
  "phase-coverage-matrix.md",
  "visual-regression-matrix.md",
  "feature-requirements.md",
  "acceptance-and-handoff.md",
  "route-state-matrix.md",
].map((file) => [file, fs.readFileSync(new URL(`../docs/handoff/${file}`, import.meta.url), "utf8")]);
const errors = [];
for (const component of ["Tabs", "Chips", "Avatars", "Links", "Accordion", "Footer"]) {
  if (!page.includes(`>${component}<`) || !universalComponentsDoc.includes(`## ${component}`)) errors.push(`Phase 0 must visibly document the universal ${component} component and its handoff contract.`);
}
for (const requirement of ["UniversalVariantTable", "Use case", "Used on", "Contract rule", "Done means", "Changing selection must not resize the tab row or its owning panel", "Neutral metadata · text only", "Neutral metadata · leading icon", "No link variant gains an underline on hover", "Mobile · 390px", "Vault is not a footer destination at any viewport", "Markets precedes Contests", "copyright is always last"]) {
  if (!page.includes(requirement) && !universalComponentsDoc.includes(requirement)) errors.push(`Phase 0 universal component contract is missing: ${requirement}`);
}
if (!handoffReadme.includes("universal-components.md")) errors.push("The handoff index must link to the Phase 0 universal component contract.");
for (const requirement of ["canonical searchable Phase 0 contract", "1512px desktop", "behavioral, not a sentence-presence check", "documented derived colors", "Avatar fallback is not part of this contract"]) {
  if (!universalComponentsDoc.includes(requirement)) errors.push(`The canonical Phase 0 contract is missing: ${requirement}`);
}
if (!packageJson.scripts?.["check:phase-zero-specimens"]?.includes("check-phase-zero-specimens.mjs") || !packageJson.scripts?.["check:handoff-readiness"]?.includes("check:phase-zero-specimens")) errors.push("Handoff readiness must execute the Phase 0 specimen browser gate.");
if (!packageJson.scripts?.["check:product-rendered"]?.includes("check-product-rendered.mjs") || !packageJson.scripts?.["check:handoff-readiness"]?.includes("check:product-rendered")) errors.push("Handoff readiness must execute the rendered product-route browser gate.");
if (!packageJson.scripts?.["check:phase-13-rendered"]?.includes("check-phase-13-rendered.mjs") || !packageJson.scripts?.["check:handoff-readiness"]?.includes("check:phase-13-rendered")) errors.push("Handoff readiness must execute the rendered Phase 13 prevention gate.");
for (const renderedRequirement of ["1512, 768, 390", "44×44", "accessible names", "Tab selection changed", "changes decoration", "Vault appears", "Display-only chip variants", "Collapsed Accordion content remains in the focus order", "Opening one Accordion closed its independent sibling", "Reduced-motion Accordion reveal still transitions"]) {
  if (!renderedPhaseZeroGate.includes(renderedRequirement)) errors.push(`The rendered Phase 0 gate is missing: ${renderedRequirement}`);
}
for (const renderedRequirement of ["PRODUCT_AUDIT_URL", "PRODUCT_AUDIT_ROUTES", "interactiveSelector", "[role=tablist]", "ArrowRight", "fill", "stroke", "new Date().getFullYear()", "semantic color-token discovery unavailable"]) {
  if (!renderedProductGate.includes(renderedRequirement)) errors.push(`The rendered product gate is missing: ${renderedRequirement}`);
}
for (const renderedRequirement of ["phase-13-audit-manifest.json", "requiredWidths", "MarketSocialPanel", "ArrowRight", "reducedMotion", "private financial data", "per-market-rules", "Moderna must render one grouped Resolution-rules section with five accordions", "multiple grouped disclosures must remain open"]) {
  if (!renderedPhase13Gate.includes(renderedRequirement)) errors.push(`The rendered Phase 13 gate is missing: ${renderedRequirement}`);
}
for (const contractRequirement of ["Handoff quick reference", "900px boundary changes Activity question typography and panel height", "720px boundary changes the In-context composition", "Canonical review routes", "mentionEntry=none|placed|multiple"]) {
  if (!phase13Doc.includes(contractRequirement)) errors.push(`The canonical Phase 13 handoff contract is missing: ${contractRequirement}`);
}
const phase13Evidence = evidence.find((item) => item.phase === 13);
const phase13EvidenceNotes = phase13Evidence?.verificationNotes?.join(" ") ?? "";
const phase13ReviewArtifact = phase13Evidence?.viewportReviewArtifact;
const phase13ReviewArtifactContent = phase13ReviewArtifact && fs.existsSync(new URL(`../${phase13ReviewArtifact}`, import.meta.url))
  ? fs.readFileSync(new URL(`../${phase13ReviewArtifact}`, import.meta.url), "utf8")
  : "";
const renderedAuditSummary = `passes ${phase13Manifest.scenarios.length} canonical scenarios`;
const phase13EvidenceHasEveryWidth = phase13Manifest.requiredWidths.every((width) => phase13EvidenceNotes.includes(`${width}px`));
if (!phase13EvidenceNotes.includes(renderedAuditSummary) || !phase13EvidenceHasEveryWidth || /configured Playwright browser binary is unavailable|Rendered browser audit remains pending/i.test(phase13EvidenceNotes)) {
  errors.push("Phase 13 evidence must record the current rendered audit without retaining the obsolete browser-unavailable blocker.");
}
if (Object.values(phase13Evidence?.viewportEvidence ?? {}).every((result) => result === "pass")) {
  for (const requirement of ["Reviewer: Codex", "1512px", "768px", "390px", "Culture", "Mention", "44px", "No remaining open questions"]) {
    if (!phase13ReviewArtifactContent.includes(requirement)) errors.push(`Phase 13 passed viewport evidence is missing named review detail: ${requirement}`);
  }
}
const phase13RoutedStates = new Set(phase13Manifest.scenarios.flatMap((scenario) => scenario.states));
if (!phase13RoutedStates.has("reduced-motion") || phase13Manifest.manualStateEvidence?.["reduced-motion"] || !phase13Manifest.manualStateEvidence?.["signed-out"]) {
  errors.push("Phase 13 must keep reduced motion automated and signed-out coverage explicitly manual until it has a deterministic route.");
}
for (const requirement of ["390px interaction target contract", "Every interactive element rendered at the canonical 390px viewport", "width or height is below 44px", "Color token sheet", "PHASE_ZERO_COLOR_GROUPS", "default, hover, pressed, disabled, focus, positive, negative, warning, and error ramps"]) {
  if (!page.includes(requirement) && !universalComponentsDoc.includes(requirement)) errors.push(`Phase 0 accessibility/token foundation is missing: ${requirement}`);
}
if (!styles.includes(".propMilestoneButton") || !styles.includes("height: 44px") || !styles.includes("min-height: 44px")) errors.push("The canonical prop milestone touch target must remain at least 44px.");
if (!styles.includes(".eventChatAction { min-width: 44px; }")) errors.push("Mobile Chat action targets must preserve the 44px width contract.");
if (!styles.includes(".marketPredictionActivityRow__identity:hover p strong,\n.marketPredictionActivityRow__identity:focus-visible p strong { color: var(--color-text-secondary); text-decoration: none; }") || !styles.includes(".phaseUniversalLink:hover { color: var(--color-text-primary); text-decoration: none; }")) errors.push("Universal and Activity identity link hover states must use their documented neutral colors without adding an underline.");
const requiredPhases = Array.from({ length: 10 }, (_, index) => index + 13);
const requiredFields = ["name", "surfaces", "states", "specificChecks"];
const viewportKeys = ["desktop1512", "responsive768", "mobile390"];
const sameSet = (expected, actual) => Array.isArray(actual) && expected.length === actual.length && expected.every((item) => actual.includes(item));

for (const phase of requiredPhases) {
  const contract = phases.find((item) => item.phase === phase);
  if (!contract) {
    errors.push(`Phase ${phase} is missing its WIP contract.`);
    continue;
  }
  for (const field of requiredFields) {
    if (!contract[field] || (Array.isArray(contract[field]) && contract[field].length === 0)) {
      errors.push(`Phase ${phase} is missing ${field}.`);
    }
  }
  const phaseLine = new RegExp(`\\{ id: ${phase},[^\\n]+status: \"([^\"]+)\"`).exec(page);
  if (!phaseLine) errors.push(`Phase ${phase} is missing from DEMO_PHASES.`);
  const saved = evidence.find((item) => item.phase === phase);
  if (!saved) {
    errors.push(`Phase ${phase} is missing its evidence record.`);
    continue;
  }
  if (!sameSet(contract.surfaces, saved.coveredSurfaces)) errors.push(`Phase ${phase} surface coverage does not match its contract.`);
  if (!sameSet(contract.states, saved.coveredStates)) errors.push(`Phase ${phase} state coverage does not match its contract.`);
  for (const viewport of viewportKeys) {
    if (!['pending', 'pass', 'fail'].includes(saved.viewportEvidence?.[viewport])) errors.push(`Phase ${phase} has an invalid ${viewport} evidence status.`);
  }
  if (phaseLine && phaseLine[1] !== "WIP") {
    if (!page.includes(`data-handoff-contract-phase={${phase}}`) && !page.includes("data-handoff-contract-phase={phase}")) errors.push(`Phase ${phase} cannot leave WIP without a phase-specific executable handoff report.`);
    if (viewportKeys.some((viewport) => saved.viewportEvidence[viewport] !== "pass")) errors.push(`Phase ${phase} cannot leave WIP until all three viewport checks pass.`);
    if (!saved.openQuestionsResolved) errors.push(`Phase ${phase} cannot leave WIP with unresolved open questions.`);
    if (phaseLine[1] === "Complete" && (!saved.qaArtifact || !saved.visualBaseline || !saved.accessibilityReview)) {
      errors.push(`Phase ${phase} cannot become Complete until the engineering build has QA, visual, and accessibility evidence.`);
    }
  }
}

for (const [index, exception] of exceptions.entries()) {
  for (const field of ["id", "component", "property", "approvedValue", "reason", "approvedBy"]) {
    if (!exception[field]) errors.push(`Design exception ${index + 1} is missing ${field}.`);
  }
}

if (!page.includes("<WipPhaseContractReport phase={phase}")) {
  errors.push("WIP component pages must render the shared contract report.");
}
for (const kind of ["comment", "analytics"]) {
  if (!page.includes(`<Phase13TabContract kind="${kind}" />`)) errors.push(`Phase 13 ${kind} tab must carry its scoped implementation and QA contract.`);
}
if (!page.includes('<Phase13TabContract kind={category === "More" ? "culture" : "mention"} />')) {
  errors.push("The consolidated Phase 13 Culture/Mention specimen must switch the matching scoped implementation and QA contract with its shipping panel.");
}
for (const requiredText of ["Build and ownership", "Required states", "Responsive values", "Destinations and privacy", "Done means", "Do not send stake, payout, private slip contents, chat text"]) {
  if (!page.includes(requiredText)) errors.push(`Phase 13 tab-level documentation is missing: ${requiredText}`);
}

const activitySpecimen = /function PhaseMarketPredictionActivitySpecimen[\s\S]*?\n}\n\nfunction PhaseReleaseReadinessSpecimen/.exec(page)?.[0] ?? "";
if (!activitySpecimen.includes("<MarketSocialPanel") || activitySpecimen.includes("<MarketPredictionActivity")) {
  errors.push("Phase 13 component specimens must reuse the canonical in-context MarketSocialPanel renderer.");
}
if (!page.includes('<ActivityQuestionTicker label={contract.label} tickerId={`${item.id}:${contract.id}`} onReadingChange={setTickerReading} />\n                  <span className={`marketPredictionActivityRow__side')) {
  errors.push("Phase 13 activity rows must place the question before its content-hugging selection chip.");
}
const phase13 = phases.find((item) => item.phase === 13);
const requiredPhase13States = [
  "Loaded · single",
  "Loaded · combo",
  "Loading",
  "No activity → Chat + Resolution rules",
  "Error · Activity only",
  "Long content",
  "Signed out",
  "Reduced motion",
];
const requiredPhase13Destinations = ["Activity tab", "Chat tab", "Resolution rules tab", "Activity avatar or display name", "Comment position chip", "Comment pick chip documentation link", "Retry", "Send"];
if (!sameSet(requiredPhase13States, phase13?.states) || !sameSet(requiredPhase13States, phase13?.stateDetails?.map((item) => item.state))) {
  errors.push("Phase 13 must define a trigger, behavior, and acceptance line for every required state.");
}
if (phase13?.stateDetails?.some((item) => !item.trigger || !item.behavior || !item.acceptance)) {
  errors.push("Every Phase 13 state must include trigger, behavior, and done-means acceptance text.");
}
if (!sameSet(requiredPhase13Destinations, phase13?.destinations?.map((item) => item.control)) || phase13?.destinations?.some((item) => !item.destination || !item.availability || !item.acceptance)) {
  errors.push("Phase 13 must name the destination, availability, and done-means acceptance for every control.");
}
if (!phase13?.changeMap?.new?.length || !phase13?.changeMap?.existing?.length || !phase13?.changeMap?.unchanged?.length || !phase13?.outOfScope?.length) {
  errors.push("Phase 13 must distinguish new, reused, unchanged, and out-of-scope work.");
}
const phase13ChangeItems = phase13?.changeMap ? [...phase13.changeMap.new, ...phase13.changeMap.existing, ...phase13.changeMap.unchanged] : [];
const phase13ChangeExamples = phase13?.changeVisualExamples ?? [];
if (!sameSet(phase13ChangeItems, phase13ChangeExamples.map((item) => item.item)) || phase13ChangeExamples.some((item) => !/^\/\?phase=(12|13)(?:&section=(?:components&component=\d+|context)(?:&[a-zA-Z]+=[a-zA-Z-]+)*&viewport=(desktop|responsive|mobile))?$/.test(item.destination))) {
  errors.push("Every Phase 13 change-boundary item must link to one valid visual example.");
}
if (!phase13?.sourceOfTruth?.includes("In context") || !phase13?.sourceOfTruth?.includes("canonical") || (phase13?.acceptanceCriteria?.length ?? 0) < 7) {
  errors.push("Phase 13 must name In context as canonical and provide a complete acceptance smoke test.");
}
for (const heading of ["## Change boundary", "## State contract", "## Action and destination contract", "## Comment position chip", "## Acceptance smoke test", "## Source precedence and reconciliation"]) {
  if (!phase13Doc.includes(heading)) errors.push(`Phase 13 normative documentation is missing ${heading}.`);
}
for (const [file, content] of phase13References) {
  if (!content.includes("phase-13-activity-contract.md")) errors.push(`${file} must reference the normative Phase 13 activity contract.`);
  for (const requiredText of phase13ReferenceRequirements[file] ?? []) {
    if (!content.includes(requiredText)) errors.push(`${file} is missing required Phase 13 handoff detail: ${requiredText}`);
  }
}
for (const requiredText of ["### Phase 13 handoff packet", "Every product behavior and every New / Reuse existing / Unchanged item", "A Phase 13 handoff change is incomplete"]) {
  if (!handoffReadme.includes(requiredText)) errors.push(`Handoff README is missing required Phase 13 packet guidance: ${requiredText}`);
}
for (const [file, content] of phase13References) {
  if (/Activity remains the first tab in every state|defaulting to Activity\.|Activity is initially selected;/.test(content)) {
    errors.push(`${file} contains an obsolete unconditional Activity-first rule.`);
  }
}
if (!phase13?.specificChecks.includes("Dedicated comment pick chip documentation covers desktop, mobile, ticker timing, and accessibility") || !page.includes('<PhaseCommentPickChipSpecimen /><Phase13TabContract kind="comment" />') || !page.includes("24px per second, with a 3.5-second minimum leg") || !page.includes("No start hold; 12% hold at the far end of each leg")) {
  errors.push("Phase 13 must include a dedicated comment pick chip component specification with desktop, mobile, and ticker timing values.");
}
const phase13ProductBehaviors = [...(phase13?.specificChecks ?? []), ...(phase13?.behaviorDetails ?? [])];
const phase13VisualExamples = phase13?.visualExamples ?? [];
if (!sameSet(phase13ProductBehaviors, phase13VisualExamples.map((item) => item.requirement)) || phase13VisualExamples.some((item) => !/^\/\?phase=13&section=(?:components&component=\d+|context)(?:&[a-zA-Z]+=[a-zA-Z-]+)*&viewport=(desktop|responsive|mobile)$/.test(item.destination))) {
  errors.push("Every Phase 13 product behavior must link to one valid component specimen and viewport.");
}
if (!page.includes("View example") || !page.includes("processRequirements={WIP_HANDOFF_GATES.map")) {
  errors.push("The Phase 13 checklist must show explicit visual-example links and keep handoff gates separate from product behavior.");
}
const requiredPositionChipBehavior = [
  "Classification uses rendered width after layout, never character count: short when statement scrollWidth minus viewport clientWidth is 1px or less; long when it is greater than 1px",
  "At rest, Yes or No is a fixed prefix: the standalone specimen caps short statements at min(220px, 60% of its row), while inline Chat at 721px and above caps the chip at min(360px, 45% of the identity row)",
  "Only the statement scrolls; the Yes or No prefix, profile identity, timestamp, and chat row remain fixed",
  "Overflow is measured after layout and remeasured on resize, pointer hover, and keyboard focus",
  "Overflowing statements begin moving immediately with no percentage-based start hold, travel at 24px per second, retain a 12% far-end hold, expose the final glyph, and reset when interaction ends",
  "The complete side and statement remain available to assistive technology through the chip accessible name",
  "Do not add a browser title tooltip; pointer and keyboard users receive the same full-text behavior",
  "With reduced motion enabled, animation is disabled and the chip expands statically within the available viewport",
];
if (!sameSet(requiredPositionChipBehavior, phase13?.behaviorDetails)) {
  errors.push("Phase 13 must document the complete position-chip interaction and accessibility contract.");
}
if (!phase13?.specificChecks.includes("Activity tab appears before Chat when activity exists") || !phase13?.specificChecks.includes("Hide Activity until at least one public entry exists") || !phase13?.states.includes("No activity → Chat + Resolution rules")) {
  errors.push("Phase 13 must document the zero-activity Chat and Resolution rules behavior.");
}
if (!phase13?.specificChecks.includes("Whenever MarketSocialPanel is rendered, Activity, Chat, and Resolution rules share one fixed outer height: 440px above 900px and 520px at 900px and below") || !styles.includes(".phaseActualComponent--market-activity > .marketSocialPanel {\n  width: 100%;\n  height: 440px;") || !styles.includes(".phaseActualComponent--market-activity > .marketSocialPanel { height: 520px; }") || !phase13Doc.includes("Non-negotiable tab-height invariant")) {
  errors.push("Phase 13 must lock Activity, Chat, and Resolution rules to the same documented panel height at every review viewport.");
}
if (!page.includes('const hasActivity = activityReviewState !== "empty"') || !page.includes('{ key: "rules", label: "Resolution rules"') || !page.includes('...(hasActivity ? [{ key: "activity"')) {
  errors.push("The canonical market social panel must always expose Chat and Resolution rules while hiding Activity when there are no public entries.");
}
if (!phase13?.specificChecks.includes("Overflowing chat position chips remeasure and reveal the full statement on hover or focus without a browser tooltip") || !page.includes("onPointerEnter={() => { setPointerInside(true); measureTicker(); }}") || !page.includes("onFocus={() => { setHasFocus(true); measureTicker(); }}") || page.includes('title={ticker.overflow')) {
  errors.push("Phase 13 must preserve the accessible overflow behavior for chat position chips.");
}
if (!phase13?.specificChecks.includes("Single-pick entries omit the redundant predicted subheader") || page.includes(': "predicted"}</p>')) {
  errors.push("Phase 13 single-pick activity entries must not render the redundant predicted subheader.");
}
if (!phase13?.specificChecks.includes("Activity question copy is 14px / 20px when the viewport is wider than 900px") || !phase13?.specificChecks.includes("Activity question copy changes to 12px / 16px at 900px and below, including 768px responsive and 390px mobile") || !styles.includes(".marketPredictionActivityRow__selection { min-width: 0; display: flex; align-items: center; gap: 12px; color: var(--color-text-primary); font-size: 14px; line-height: 20px;") || !styles.includes("@media (max-width: 900px) {\n  .marketPredictionActivityRow__selection { font-size: 12px; line-height: 16px; }")) {
  errors.push("Phase 13 must document and render the exact desktop-to-responsive Activity question type breakpoint.");
}
if (!phase13?.specificChecks.includes("Activity questions remain one line; measured overflow becomes a ticker while the selection chip stays fixed") || !styles.includes(".marketPredictionActivityRow__question { min-width: 0; position: relative; flex: 0 1 auto; overflow: hidden; white-space: nowrap;") || !styles.includes(".marketPredictionActivityRow__question--overflowing { flex: 1 1 auto;") || !styles.includes("display: inline-flex; flex: none;")) {
  errors.push("Phase 13 Activity rows must keep questions on one line, ticker measured overflow, and keep the selection chip fixed.");
}
if (!phase13?.specificChecks.includes("Ticker content stays clipped within its chip without shifting the chat row") || !styles.includes("overflow: hidden; contain: paint; border-radius: var(--radius-pill)")) {
  errors.push("Phase 13 ticker content must remain contained inside its position chip.");
}
if (!phase13?.specificChecks.includes("At 721px and above, Chat position chips cap their resting width at min(360px, 45% of the identity row)") || !styles.includes(".eventChatRow__head .eventChatPosition { max-width: min(360px, 45%); }")) {
  errors.push("Phase 13 desktop and tablet Chat position chips must keep the documented compact resting width.");
}
if (!phase13?.specificChecks.includes("Short means the rendered statement fits within the measured chip viewport; long means it overflows that viewport by more than 1px and uses the ticker") || !styles.includes("max-width: min(220px, 60%)") || !page.includes("const rawDistance = text.scrollWidth - viewport.clientWidth;") || !page.includes("const distance = rawDistance > 1 ? rawDistance + 2 : 0;")) {
  errors.push("Phase 13 must define and enforce short versus long position statements by measured overflow, not character count.");
}
if (!page.includes('aria-label={`${sideLabel} position on ${position.label}${position.additionalPicks ? ` plus ${position.additionalPicks} more ${position.additionalPicks === 1 ? "pick" : "picks"}` : ""}`}') || !page.includes("tabIndex={ticker.overflow ? 0 : undefined}")) {
  errors.push("Phase 13 position chips must expose complete accessible text and be keyboard-focusable only when overflow behavior is needed.");
}
if (!styles.includes(".eventChatPosition b { flex: none;") || !styles.includes("animation: eventChatPositionTicker var(--event-chat-ticker-duration) linear infinite alternate;") || !styles.includes("@media (prefers-reduced-motion: reduce)")) {
  errors.push("Phase 13 position chips must keep the side fixed, animate only overflowing text, and provide a reduced-motion fallback.");
}

const phase14 = phases.find((item) => item.phase === 14);
const requiredPhase14States = [
  "Open · both sides · text only",
  "Open · both sides · with media",
  "Open · one-source fallback",
  "Zero valid sources · suppressed",
  "Loading",
  "Source or media failure",
  "Long content or missing avatar",
  "Resolved · single question",
  "Resolved · multi-question",
  "Signed out",
  "Reduced motion",
];
const requiredPhase14Destinations = ["Info tab", "Picks tab", "View on X", "Video poster", "Inline video controls", "Outcome mapping chip"];
if (!sameSet(requiredPhase14States, phase14?.states) || !sameSet(requiredPhase14States, phase14?.stateDetails?.map((item) => item.state))) {
  errors.push("Phase 14 must define a trigger, behavior, and acceptance line for every required state.");
}
if (phase14?.stateDetails?.some((item) => !item.trigger || !item.behavior || !item.acceptance)) {
  errors.push("Every Phase 14 state must include trigger, behavior, and done-means acceptance text.");
}
if (!sameSet(requiredPhase14Destinations, phase14?.destinations?.map((item) => item.control)) || phase14?.destinations?.some((item) => !item.destination || !item.availability || !item.acceptance)) {
  errors.push("Phase 14 must name the destination, availability, and done-means acceptance for every control.");
}
if (!phase14?.changeMap?.new?.length || !phase14?.changeMap?.existing?.length || !phase14?.changeMap?.unchanged?.length || !phase14?.outOfScope?.length) {
  errors.push("Phase 14 must distinguish new, reused, unchanged, and out-of-scope work.");
}
if (!phase14?.sourceOfTruth?.includes("In context") || !phase14?.sourceOfTruth?.includes("canonical") || (phase14?.acceptanceCriteria?.length ?? 0) < 8) {
  errors.push("Phase 14 must name In context as canonical and provide a complete acceptance smoke test.");
}
for (const heading of ["## Change boundary", "## State and acceptance contract", "## Action and destination contract", "### Acceptance smoke test", "### Source precedence and reconciliation"]) {
  if (!phase14Doc.includes(heading)) errors.push(`Phase 14 normative documentation is missing ${heading}.`);
}
for (const [file, content] of phase14References) {
  if (!content.includes("market-context.md")) errors.push(`${file} must reference the normative Phase 14 Market context contract.`);
}
if (!page.includes('function PhaseMarketContextSpecimen') || !page.includes('<MarketContextTakes market={market} takes={takes} loading={loading} />')) {
  errors.push("Phase 14 Components must mount the canonical MarketContextTakes renderer.");
}
if (page.includes('MarketContextTakes({ market, takes, fixture') || page.includes('<MarketContextTakes market={market} takes={takes} fixture')) {
  errors.push("Phase 14 Components must not bypass canonical source and evidence validation.");
}
for (const state of ["open-text", "open-media", "one-source", "zero-source", "loading", "source-media-failure", "long-missing-avatar", "resolved-single", "resolved-multi", "signed-out", "reduced-motion"]) {
  if (!page.includes(`\"${state}\"`)) errors.push(`Phase 14 is missing URL-backed component state ${state}.`);
}
if (!page.includes('marketContextPlacement--mobile') || !page.includes('<MarketContextTakes market={market} takes={reviewContextTakes} />')) {
  errors.push("Phase 14 In context must use the shared MarketContextTakes renderer in mobile Info and the desktop flow.");
}
if (!phase14?.specificChecks.includes("Context is in Info rather than Picks on mobile") || !phase14?.specificChecks.includes("Open and resolved data fail closed when validation fails")) {
  errors.push("Phase 14 must keep mobile context in Info and document fail-closed validation.");
}

const phase17 = phases.find((item) => item.phase === 17);
if (!phase17?.specificChecks.includes("In-context default lands on Home") || !page.includes('} else if (nextPhase === 17) {\n      setActivePage("Home");')) {
  errors.push("Phase 17 In context must open the canonical signed-in Home surface, not fall through to Contests.");
}

if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}

console.log(`WIP phase contracts verified for phases ${requiredPhases[0]}–${requiredPhases.at(-1)}.`);
