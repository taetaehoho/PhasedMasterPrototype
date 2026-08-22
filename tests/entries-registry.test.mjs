import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import ts from "typescript";

const read = (path) => readFile(new URL(`../${path}`, import.meta.url), "utf8");

async function loadRegistry() {
  const source = await read("app/entries/registry.ts");
  const output = ts.transpileModule(source, {
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext },
  }).outputText;
  return import(`data:text/javascript;base64,${Buffer.from(output).toString("base64")}`);
}

test("My Entries registry covers every valid semantic combination without duplicate IDs", async () => {
  const registry = await loadRegistry();
  const validation = registry.validateEntryRegistry();
  assert.deepEqual(validation, { valid: true, errors: [] });
  assert.equal(registry.ENTRY_SCENARIOS.length, 267, "shape × state × evidence inventory changed without an explicit conservation update");
  assert.equal(new Set(registry.ENTRY_SCENARIOS.map((scenario) => scenario.id)).size, 267);
  assert.deepEqual(registry.ENTRY_COUNT_EQUIVALENCE_CLASSES, ["none", "1", "4", "9", "12"]);

  for (const scenario of registry.ENTRY_SCENARIOS) {
    assert.ok(scenario.expectedBySurface.desktop, `${scenario.id} lost desktop expectations`);
    assert.ok(scenario.expectedBySurface.mobile, `${scenario.id} lost mobile expectations`);
    assert.equal(scenario.domain, scenario.route.domain, `${scenario.id} routes to the wrong domain`);
  }
});

test("every legacy market row, state, and URL key remains conserved", async () => {
  const [page, registrySource] = await Promise.all([read("app/page.tsx"), read("app/entries/registry.ts")]);
  const matrix = page.slice(page.indexOf("const ENTRIES_COVERAGE_MATRIX"), page.indexOf("function EntriesScenarioSelect"));
  const marketTypes = [...matrix.matchAll(/type: "([^"]+)"/g)].map((match) => match[1]);
  assert.equal(marketTypes.length, 16, "the original market matrix must retain all 16 distinct domain routes");
  for (const type of marketTypes) assert.match(registrySource, new RegExp(`"${type}"`), `${type} lost registry coverage`);

  for (const state of ["live", "won", "lost", "void", "partial", "upcoming", "pending", "in-play", "settling", "early-loss", "data-gap", "active"]) {
    assert.match(registrySource, new RegExp(`"${state}"`), `${state} lost registry coverage`);
  }
  for (const key of [
    "entriesDomain", "entriesViewport", "entriesSportsType", "entriesSportsLegs", "entriesSportsState", "entriesSportsCount",
    "entriesMentionsSide", "entriesMentionsLegs", "entriesMentionsState", "entriesMentionsCount",
    "entriesCryptoType", "entriesCryptoState", "entriesCryptoCount", "entriesCultureType", "entriesCultureState", "entriesCultureCount",
  ]) assert.match(registrySource, new RegExp(`"${key}"`), `${key} lost compatibility coverage`);
});

test("invalid and legacy My Entries URLs rewrite to canonical compatible values", async () => {
  const registry = await loadRegistry();
  const input = new URLSearchParams({
    entriesSportsType: "moneyline",
    entriesSportsLegs: "8",
    entriesSportsState: "partial",
    entriesSportsEvidence: "one-void-valid",
    entriesSportsCount: "multiple",
    entriesCryptoType: "single-single",
    entriesCryptoState: "early-loss",
    entriesCryptoEvidence: "wrong-with-later-windows",
  });
  const canonical = registry.canonicalizeEntrySearchParams(input);
  assert.equal(canonical.changed, true);
  assert.equal(canonical.params.get("entriesSportsLegs"), "1");
  assert.equal(canonical.params.get("entriesSportsState"), "void");
  assert.equal(canonical.params.get("entriesSportsEvidence"), "all-void");
  assert.equal(canonical.params.get("entriesSportsCount"), "4");
  assert.equal(canonical.params.get("entriesCryptoState"), "lost");
  assert.equal(canonical.params.get("entriesCryptoEvidence"), "wrong");
});

test("finder vocabulary reaches customer, internal, exceptional, and empty intents", async () => {
  const registry = await loadRegistry();
  for (const query of ["refunded", "under review", "settling", "early loss", "data gap", "mobile empty", "miss pending"]) {
    assert.ok(registry.findEntryScenarios(query).length > 0, `${query} should find at least one scenario`);
  }
});

test("comparison groups classify all domains and never self-certify from registry metadata", async () => {
  const [registry, page] = await Promise.all([loadRegistry(), read("app/page.tsx")]);
  for (const group of registry.ENTRY_COMPARISON_GROUPS) {
    assert.deepEqual(Object.keys(group.domains).sort(), ["crypto", "culture", "mentions", "sports"]);
    for (const mapping of Object.values(group.domains)) {
      assert.ok(["shared", "intentional", "unsupported"].includes(mapping.classification));
      if (mapping.classification !== "unsupported") assert.ok(mapping.scenarioId, `${group.id} has an unrouteable supported cell`);
    }
  }
  assert.match(page, /function EntriesObservedSpecimen/);
  assert.match(page, /querySelector<HTMLElement>\("\[data-entry-card\]"\)/);
  assert.match(page, /data-entry-financial-mode/);
  assert.match(page, /setObservation\(\{ outcome: failures\.length \? "Drift"/);
  const observedSpecimen = page.slice(page.indexOf("function EntriesObservedSpecimen"), page.indexOf("function EntriesCoverageNavigator"));
  assert.doesNotMatch(observedSpecimen, /expected\.status|scenario\.status/);
});

test("shipping and in-context My Entries components expose the same observable contract", async () => {
  const [page, cryptoCard, cryptoList] = await Promise.all([
    read("app/page.tsx"),
    read("app/crypto/full/components/LiveEntryCard.jsx"),
    read("app/crypto/full/components/EntriesList.jsx"),
  ]);
  for (const domain of ["sports", "mentions", "culture"]) assert.match(page, new RegExp(`data-entry-domain="${domain}"`));
  assert.match(page, /data-entry-card/);
  assert.match(page, /data-entry-evidence/);
  assert.match(page, /data-entry-financial-mode/);
  assert.match(cryptoCard, /data-entry-domain="crypto"/);
  assert.match(cryptoCard, /data-entry-evidence=\{state\}/);
  assert.match(cryptoList, /data-entry-domain="crypto"/);
});

test("state conservation and drift policy are documented for outsiders", async () => {
  const [contract, conservation, drift, routeMatrix] = await Promise.all([
    read("docs/handoff/entries-scenarios.md"),
    read("docs/handoff/entries-state-conservation.md"),
    read("docs/handoff/entries-drift-and-self-review.md"),
    read("docs/handoff/route-state-matrix.md"),
  ]);
  assert.match(conservation, /Preserve every state by default/);
  assert.match(conservation, /No removals are approved at this baseline/);
  assert.match(drift, /Expectations and observations are separate/);
  assert.match(drift, /flagged to the product owner/i);
  assert.match(contract, /Evidence preset/);
  assert.match(contract, /State and evidence coverage/);
  assert.match(routeMatrix, /entriesMode=review\|compare/);
  assert.match(routeMatrix, /entriesSportsEvidence=/);
});
