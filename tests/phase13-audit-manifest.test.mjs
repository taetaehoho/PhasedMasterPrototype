import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const manifest = JSON.parse(fs.readFileSync(new URL("../app/phase-13-audit-manifest.json", import.meta.url), "utf8"));
const contract = fs.readFileSync(new URL("../docs/handoff/phase-13-activity-contract.md", import.meta.url), "utf8");
const wipContracts = JSON.parse(fs.readFileSync(new URL("../app/wip-phase-contracts.json", import.meta.url), "utf8"));
const componentIndex = fs.readFileSync(new URL("../docs/handoff/component-index.md", import.meta.url), "utf8");
const coverage = fs.readFileSync(new URL("../docs/handoff/phase-coverage-matrix.md", import.meta.url), "utf8");
const githubHandoff = fs.readFileSync(new URL("../docs/handoff/github-handoff-2026-08-27.md", import.meta.url), "utf8");
const page = fs.readFileSync(new URL("../app/page.tsx", import.meta.url), "utf8");
const readme = fs.readFileSync(new URL("../docs/handoff/README.md", import.meta.url), "utf8");

test("Phase 13 audit manifest covers every required state and boundary width", () => {
  assert.deepEqual(manifest.requiredWidths, [1512, 901, 900, 768, 721, 720, 390]);
  const routed = new Set(manifest.scenarios.flatMap((scenario) => scenario.states));
  const manual = new Set(Object.keys(manifest.manualStateEvidence));
  for (const state of manifest.requiredStates) assert.ok(routed.has(state) || manual.has(state), `${state} requires routed or named manual evidence`);
});

test("Phase 13 readiness copy agrees with the one-line measured-ticker contract", () => {
  const phase13 = wipContracts.find((item) => item.phase === 13);
  assert.ok(phase13);
  const longContentCopy = JSON.stringify({ stateDetails: phase13.stateDetails, acceptanceCriteria: phase13.acceptanceCriteria });
  assert.doesNotMatch(longContentCopy, /long questions? wrap|wrapping long question|Activity questions wrap/i);
  assert.match(longContentCopy, /one line|one-line/);
  assert.match(contract, /one line|one-line/);
});

test("Phase 13 contract IDs connect normative rules to executable scenarios", () => {
  for (const scenario of manifest.scenarios) {
    assert.match(scenario.id, /^P13-[A-Z-]+-\d{2}$/);
    assert.match(contract, new RegExp(`\\b${scenario.id}\\b`), `${scenario.id} must appear in the normative contract`);
    assert.ok(scenario.route.includes("phase=13"));
  }
});

test("Phase 13 component numbering and handoff destinations stay aligned", () => {
  const phase13 = wipContracts.find((item) => item.phase === 13);
  assert.ok(phase13);

  const authoredOrder = [
    "Latest Aug 27 handoff updates",
    "New Aug 28 · Per-market Rules accordions",
    "Culture prediction activity · Updated Aug 27",
    "Mention prediction activity · Updated Aug 27",
    "Comment pick chip · Updated Aug 27",
  ].map((label) => page.indexOf(`actualCard(\"${label}\"`));
  assert.ok(authoredOrder.every((index) => index >= 0), "all Phase 13 authored components must remain present");
  assert.deepEqual([...authoredOrder].sort((a, b) => a - b), authoredOrder, "Phase 13 authored cards must preserve their documented order");
  assert.match(page, /actualCard\("Handoff readiness"/);

  const commentDestinations = [...phase13.visualExamples, ...phase13.changeVisualExamples]
    .filter((example) => /Dedicated comment|Short means|Overflowing chat|Ticker content|Classification uses|At rest|Only the statement|Overflow is measured|Overflowing statements|complete side|browser title|reduced motion|Measured overflow behavior for comment/i.test(example.requirement ?? example.item ?? ""))
    .map((example) => example.destination);
  assert.ok(commentDestinations.length > 0);
  for (const destination of commentDestinations) {
    assert.match(destination, /phase=13&section=components&component=5(?:&|$)/, `stale comment-chip destination: ${destination}`);
  }

  assert.match(contract, /Handoff readiness \| `\?phase=13&section=components&component=0&embed=component-review`/);
  assert.match(contract, /Latest Aug 27 handoff updates \| `\?phase=13&section=components&component=1&embed=component-review`/);
  assert.match(contract, /New Aug 28 · Per-market Rules accordions \| `\?phase=13&section=components&component=2&embed=component-review`/);
  assert.match(contract, /Culture panel \| `\?phase=13&section=components&component=3&embed=component-review`/);
  assert.match(contract, /Mention panel \| `\?phase=13&section=components&component=4&embed=component-review`/);
  assert.match(contract, /Comment position chip \| `\?phase=13&section=components&component=5&embed=component-review`/);
  assert.match(contract, /Analytics \| `\?phase=13&section=components&component=6&embed=component-review`/);
  assert.match(componentIndex, /Component 1 and the second Phase 13 Components destination/i);
  assert.match(coverage, /Handoff readiness.*component 0.*Latest Aug 27 handoff updates.*component 1/i);
  assert.match(readme, /component=1&viewport=desktop&release=279/);
  assert.match(githubHandoff, /component=1&viewport=desktop&release=279/);
  assert.doesNotMatch(readme, /Phase 13 Components now begins with \*\*Latest Aug 27 handoff updates/);
  assert.doesNotMatch(githubHandoff, /Components tab now begins with \*\*Latest Aug 27 handoff updates/);
});
