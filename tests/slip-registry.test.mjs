import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const read = (path) => readFile(new URL(`../${path}`, import.meta.url), "utf8");
const readJson = async (path) => JSON.parse(await read(path));

const DOMAINS = ["sports", "mentions", "culture", "crypto"];
const FUNDING_FIXTURES = [
  "no-funds", "first-deposit", "no-picks", "no-credits", "credits-available", "credits-off", "credit-funded", "mixed-funded", "insufficient-picks",
  "credits-expiring", "cash-funded", "below-minimum", "payout-cap", "no-quote", "cash-shortfall", "submitting", "submitted",
];

function sliceBetween(source, start, end) {
  const startIndex = source.indexOf(start);
  const endIndex = source.indexOf(end, startIndex + start.length);
  assert.ok(startIndex >= 0, `Missing start marker: ${start}`);
  assert.ok(endIndex > startIndex, `Missing end marker after: ${start}`);
  return source.slice(startIndex, endIndex);
}

function recordKeys(source) {
  return [...source.matchAll(/^\s{2}(?:"([^"]+)"|([a-z][a-z-]*)):\s*\{/gm)].map(([, quoted, bare]) => quoted ?? bare);
}

test("Slip documentation conserves all 40 matrix scenarios with explicit four-domain coverage", async () => {
  const contract = await readJson("docs/handoff/slip-scenarios/scenarios.json");
  assert.equal(contract.baselineScenarioCount, 40);
  assert.equal(contract.scenarios.length, 40);
  assert.equal(new Set(contract.scenarios.map((scenario) => scenario.id)).size, 40);
  for (const scenario of contract.scenarios) {
    assert.deepEqual(Object.keys(scenario.domains).sort(), [...DOMAINS].sort(), `${scenario.id} must classify every domain explicitly`);
    assert.ok(scenario.expectedBehavior, `${scenario.id} lost its expected behavior`);
    assert.ok(scenario.documentation.anchor, `${scenario.id} lost its documentation anchor`);
    for (const [domain, coverage] of Object.entries(scenario.domains)) {
      if (coverage.status === "not-applicable") assert.ok(coverage.rationale, `${scenario.id}.${domain} needs an N/A rationale`);
      else assert.ok(coverage.fixture, `${scenario.id}.${domain} needs a fixture`);
      if (["policy", "conditional"].includes(coverage.status)) assert.ok(coverage.rationale, `${scenario.id}.${domain} needs a conditional rationale`);
    }
  }
});

test("all baseline wallet states, the Aug 21 first-deposit fixture, and every recovery state retain a documented destination", async () => {
  const contract = await readJson("docs/handoff/slip-scenarios/scenarios.json");
  const fixtures = new Set(contract.scenarios.flatMap((scenario) => [
    ...Object.values(scenario.domains).map((coverage) => coverage.fixture),
    ...scenario.variants.map((variant) => variant.fixture),
  ]).filter(Boolean));
  for (const fixture of FUNDING_FIXTURES) assert.ok(fixtures.has(fixture), `${fixture} was not conserved`);
  for (const recovery of ["stale", "disconnected", "reconnecting", "session-expired", "unknown-submit"]) assert.ok(fixtures.has(recovery), `${recovery} was not conserved`);
});

test("workspace consolidation preserves the exact executable support-state inventories", async () => {
  const page = await read("app/page.tsx");
  const funding = recordKeys(sliceBetween(page, "const WALLET_FUNDING_FIXTURES", "const WALLET_FUNDING_SCENARIO_ORDER"));
  const recovery = recordKeys(sliceBetween(page, "const SLIP_RECOVERY_STATES", "function SlipRecoverySpecimen"));
  const eligibility = recordKeys(sliceBetween(page, "const SLIP_ELIGIBILITY_STATES", "function SlipEligibilitySpecimen"));

  assert.deepEqual(funding, FUNDING_FIXTURES, "all baseline wallet states and the Aug 21 first-deposit fixture must survive workspace consolidation");
  assert.deepEqual(recovery, ["stale", "disconnected", "reconnecting", "session-expired", "unknown-submit"]);
  assert.deepEqual(eligibility, ["insufficient", "first-deposit", "minimum", "maximum", "bonus"]);
});

test("every documented fixture has a named implementation adapter", async () => {
  const [contract, registry, page] = await Promise.all([
    readJson("docs/handoff/slip-scenarios/scenarios.json"),
    read("app/slips/registry.ts"),
    read("app/page.tsx"),
  ]);
  const fixtures = new Set(contract.scenarios.flatMap((scenario) => [
    ...Object.values(scenario.domains).map((coverage) => coverage.fixture),
    ...scenario.variants.map((variant) => variant.fixture),
  ]).filter(Boolean));
  for (const fixture of fixtures) assert.match(registry, new RegExp(`"${fixture}"`), `${fixture} needs an implementation fixture registration`);
  assert.match(registry, /Unknown implementation fixture/);
  assert.match(registry, /Unknown variant fixture/);
  assert.doesNotMatch(registry, /findSlipScenarios|searchableText/);
  assert.match(page, /settlementVariantInterruption/);
  assert.match(page, /mobileInitiallyExpanded/);
  assert.match(page, /isSlipImplementationFixture\(fixture\)/);
});

test("legacy matrix labels match the documentation-driven registry one for one", async () => {
  const [page, contract] = await Promise.all([read("app/page.tsx"), readJson("docs/handoff/slip-scenarios/scenarios.json")]);
  const start = page.indexOf("const SLIP_SCENARIO_AUDIT_BASE");
  const end = page.indexOf("const CULTURE_SLIP_SCENARIO_COVERAGE", start);
  assert.ok(start > 0 && end > start);
  const labels = [...page.slice(start, end).matchAll(/scenario: "([^"]+)"/g)].map((match) => match[1]);
  assert.equal(labels.length, 40);
  assert.deepEqual(new Set(contract.scenarios.map((scenario) => scenario.label)), new Set(labels));
});

test("domain-specific differences are explicit and product-owner controlled", async () => {
  const contract = await readJson("docs/handoff/slip-scenarios/scenarios.json");
  for (const scenario of contract.scenarios) {
    for (const [domain, coverage] of Object.entries(scenario.domains)) {
      if (coverage.parity === "domain-specific" && coverage.status !== "not-applicable") {
        assert.ok(scenario.allowedDifferences.length, `${scenario.id}.${domain} has unexplained drift`);
      }
    }
    for (const difference of scenario.allowedDifferences) assert.equal(difference.approvedBy, "product-owner");
  }
});

test("Slip invariants preserve cross-cutting documentation that is not a matrix row", async () => {
  const contract = await readJson("docs/handoff/slip-scenarios/invariants.json");
  for (const invariant of contract.invariants) {
    assert.deepEqual([...invariant.domains].sort(), [...DOMAINS].sort());
    assert.ok(invariant.documentation.anchor);
    assert.ok(invariant.verification);
  }
  for (const id of ["renderer.shipping-provenance", "draft.preservation", "submission.idempotency", "responsive.mobile-dialog", "accessibility.motion"]) {
    assert.ok(contract.invariants.some((invariant) => invariant.id === id), `${id} must remain explicit`);
  }
});

test("retirement is fail-closed and reserved for the product owner", async () => {
  const legacy = await readJson("docs/handoff/slip-scenarios/legacy-map.json");
  assert.equal(legacy.retirementAuthority, "product-owner");
  assert.deepEqual(legacy.retirements, []);
});

test("the master contract requires documentation-driven page updates and visible implementation drift", async () => {
  const [contract, conservation, drift, page, styles] = await Promise.all([
    read("docs/handoff/slip-scenarios.md"),
    read("docs/handoff/slip-state-conservation.md"),
    read("docs/handoff/slip-drift-and-self-review.md"),
    read("app/page.tsx"),
    read("app/globals.css"),
  ]);
  assert.match(contract, /content source for the in-context audit page/);
  assert.match(contract, /marks the implementation out of compliance/);
  assert.match(conservation, /Preserve every state by default/);
  assert.match(conservation, /No removals are approved at this baseline/);
  assert.match(drift, /Behavioral documentation and the affected in-context prototype component move atomically/);
  assert.match(page, /SLIP_COVERAGE_ROWS/);
  assert.doesNotMatch(page, /function SlipScenarioFinder|Find a scenario|slipStateFinder/);
  assert.match(page, /function SlipImplementationCheck/);
  for (const parameter of ["slipScenario", "slipVariant", "slipDomain", "slipCount"]) assert.match(page, new RegExp(`"${parameter}"`));
  for (const retiredParameter of ["slipSurface", "slipCompare"]) assert.match(page, new RegExp(`delete\\("${retiredParameter}"\\)`));
  assert.doesNotMatch(page, /Compare surfaces|Focused slip surface|slipCompareToggle/);
  assert.match(page, /\["desktop", "mobile"\] as SlipSurface\[\]/);
  assert.match(page, /function slipCategoryBehaviorCopy/);
  assert.match(page, /Matches documented target/);
  assert.match(page, /Intentional category difference/);
  assert.match(page, /uses the behavior described above/);
  assert.doesNotMatch(page, /<span>Category behavior<\/span><strong>/);
  assert.doesNotMatch(styles, /\.slipStateFinder/);
  assert.match(styles, /\.slipFocusedSurface > \.slipScenarioExampleCard \{[^}]*background: var\(--color-surface-subtle\)/s);
  assert.match(styles, /\.slipFocusedSurface \.slipScenarioExampleCard__renderer \{[^}]*padding: 24px/s);
});
