import scenarioDocument from "../../docs/handoff/slip-scenarios/scenarios.json";
import invariantDocument from "../../docs/handoff/slip-scenarios/invariants.json";
import type {
  SlipCoverageRow,
  SlipDomain,
  SlipInvariant,
  SlipRegistryValidation,
  SlipScenarioDefinition,
  SlipScenarioSearchResult,
} from "./model";

export const SLIP_DOMAINS: SlipDomain[] = ["sports", "mentions", "culture", "crypto"];
export const SLIP_BASELINE_SCENARIO_COUNT = scenarioDocument.baselineScenarioCount;
export const SLIP_BASELINE_FUNDING_FIXTURE_COUNT = scenarioDocument.baselineFundingFixtureCount;

export const SLIP_SCENARIOS = scenarioDocument.scenarios as SlipScenarioDefinition[];
export const SLIP_INVARIANTS = invariantDocument.invariants as SlipInvariant[];
export const SLIP_SCENARIO_BY_ID = new Map(SLIP_SCENARIOS.map((scenario) => [scenario.id, scenario]));

export const SLIP_COVERAGE_ROWS: SlipCoverageRow[] = SLIP_SCENARIOS.map((definition) => ({
  id: definition.id,
  category: definition.matrixCategory,
  journeyGroup: definition.journeyGroup,
  scenario: definition.label,
  behavior: definition.expectedBehavior,
  sports: definition.domains.sports.displayValue,
  mentions: definition.domains.mentions.displayValue,
  culture: definition.domains.culture.displayValue,
  crypto: definition.domains.crypto.displayValue,
  definition,
}));

// This is the implementation side of the documentation contract. Adding a
// fixture name to scenarios.json without an adapter here is treated as drift;
// removing one from either side is caught by the registry tests.
export const SLIP_IMPLEMENTATION_FIXTURES = new Set([
  "sportsScenarioConfig", "mentionsScenarioConfig", "cultureScenarioConfig", "cryptoScenarioConfig", "crossVerticalConflict",
  "stale", "disconnected", "reconnecting", "session-expired", "unknown-submit",
  "settling", "won", "lost", "voided", "mobile-collapsed", "mobile-expanded",
  "no-funds", "no-picks", "no-credits", "credits-available", "credits-off", "credit-funded", "mixed-funded", "insufficient-picks",
  "credits-expiring", "cash-funded", "below-minimum", "payout-cap", "no-quote", "cash-shortfall", "submitting", "submitted",
]);

export function isSlipImplementationFixture(fixture?: string): boolean {
  return Boolean(fixture && SLIP_IMPLEMENTATION_FIXTURES.has(fixture));
}

const WALLET_FUNDING_FIXTURES = new Set([
  "no-funds", "no-picks", "no-credits", "credits-available", "credits-off", "credit-funded", "mixed-funded", "insufficient-picks",
  "credits-expiring", "cash-funded", "below-minimum", "payout-cap", "no-quote", "cash-shortfall", "submitting", "submitted",
]);

export function validateSlipRegistry(): SlipRegistryValidation {
  const errors: string[] = [];
  const ids = new Set<string>();
  const variantIds = new Set<string>();
  const retainedFundingFixtures = new Set<string>();
  let intentionalDifferenceCount = 0;

  for (const scenario of SLIP_SCENARIOS) {
    if (ids.has(scenario.id)) errors.push(`Duplicate scenario id: ${scenario.id}`);
    ids.add(scenario.id);
    if (!scenario.label || !scenario.expectedBehavior || !scenario.documentation.anchor) errors.push(`Incomplete documentation: ${scenario.id}`);
    for (const domain of SLIP_DOMAINS) {
      const coverage = scenario.domains[domain];
      if (!coverage) {
        errors.push(`Missing explicit ${domain} coverage: ${scenario.id}`);
        continue;
      }
      if (coverage.status === "not-applicable" && !coverage.rationale) errors.push(`Missing N/A rationale: ${scenario.id}.${domain}`);
      if (coverage.status !== "not-applicable" && !coverage.fixture) errors.push(`Missing fixture: ${scenario.id}.${domain}`);
      if (coverage.fixture && !isSlipImplementationFixture(coverage.fixture)) errors.push(`Unknown implementation fixture: ${scenario.id}.${domain}.${coverage.fixture}`);
      if ((coverage.status === "policy" || coverage.status === "conditional") && !coverage.rationale) errors.push(`Missing conditional rationale: ${scenario.id}.${domain}`);
      if (coverage.parity === "domain-specific" && coverage.status !== "not-applicable" && scenario.allowedDifferences.length === 0) errors.push(`Unexplained domain difference: ${scenario.id}.${domain}`);
      if (coverage.fixture && WALLET_FUNDING_FIXTURES.has(coverage.fixture)) retainedFundingFixtures.add(coverage.fixture);
    }
    intentionalDifferenceCount += scenario.allowedDifferences.length;
    for (const difference of scenario.allowedDifferences) {
      if (difference.approvedBy !== "product-owner") errors.push(`Unapproved difference: ${scenario.id}.${difference.dimension}`);
    }
    for (const variant of scenario.variants) {
      if (variantIds.has(variant.id)) errors.push(`Duplicate variant id: ${variant.id}`);
      variantIds.add(variant.id);
      if (!variant.fixture) errors.push(`Missing variant fixture: ${variant.id}`);
      if (variant.fixture && !isSlipImplementationFixture(variant.fixture)) errors.push(`Unknown variant fixture: ${variant.id}.${variant.fixture}`);
      if (WALLET_FUNDING_FIXTURES.has(variant.fixture)) retainedFundingFixtures.add(variant.fixture);
    }
  }

  if (SLIP_SCENARIOS.length !== SLIP_BASELINE_SCENARIO_COUNT) errors.push(`Baseline scenario count changed: ${SLIP_SCENARIOS.length}/${SLIP_BASELINE_SCENARIO_COUNT}`);
  if (retainedFundingFixtures.size !== SLIP_BASELINE_FUNDING_FIXTURE_COUNT) errors.push(`Funding fixture conservation failed: ${retainedFundingFixtures.size}/${SLIP_BASELINE_FUNDING_FIXTURE_COUNT}`);
  for (const invariant of SLIP_INVARIANTS) {
    if (!invariant.documentation.anchor || !invariant.verification) errors.push(`Incomplete invariant: ${invariant.id}`);
    for (const domain of SLIP_DOMAINS) if (!invariant.domains.includes(domain)) errors.push(`Invariant missing ${domain}: ${invariant.id}`);
  }

  return {
    valid: errors.length === 0,
    errors,
    scenarioCount: SLIP_SCENARIOS.length,
    fundingFixtureCount: retainedFundingFixtures.size,
    intentionalDifferenceCount,
  };
}

export const SLIP_COMPLETENESS = validateSlipRegistry();

const searchableText = (result: SlipScenarioSearchResult) => [
  result.scenario.id,
  result.scenario.label,
  result.scenario.matrixCategory,
  result.scenario.journeyGroup,
  result.scenario.summary,
  result.scenario.expectedBehavior,
  ...result.scenario.aliases,
  result.variant?.id ?? "",
  result.variant?.label ?? "",
  ...(result.variant?.aliases ?? []),
].join(" ").toLowerCase();

export function findSlipScenarios(query: string): SlipScenarioSearchResult[] {
  const normalized = query.trim().toLowerCase();
  const results = SLIP_SCENARIOS.flatMap((scenario) => {
    if (!normalized) return [{ scenario }];
    const matchingVariant = scenario.variants.find((variant) => searchableText({ scenario, variant }).includes(normalized));
    if (matchingVariant) return [{ scenario, variant: matchingVariant }];
    return searchableText({ scenario }).includes(normalized) ? [{ scenario }] : [];
  });
  return results;
}

export function firstSupportedSlipDomain(scenario: SlipScenarioDefinition, preferred: SlipDomain = "sports"): SlipDomain {
  if (scenario.domains[preferred].status !== "not-applicable") return preferred;
  return SLIP_DOMAINS.find((domain) => scenario.domains[domain].status !== "not-applicable") ?? "sports";
}
