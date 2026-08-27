import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const manifest = JSON.parse(fs.readFileSync(new URL("../app/phase-13-audit-manifest.json", import.meta.url), "utf8"));
const contract = fs.readFileSync(new URL("../docs/handoff/phase-13-activity-contract.md", import.meta.url), "utf8");
const wipContracts = JSON.parse(fs.readFileSync(new URL("../app/wip-phase-contracts.json", import.meta.url), "utf8"));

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
