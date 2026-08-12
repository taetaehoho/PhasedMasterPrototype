export type SlipDomain = "sports" | "mentions" | "culture" | "crypto";

export type SlipMatrixCategory =
  | "Composition"
  | "Rules"
  | "Account"
  | "Eligibility"
  | "Funding"
  | "Stake"
  | "Pricing"
  | "Availability"
  | "Recovery"
  | "Submission"
  | "Settlement"
  | "Interaction"
  | "Responsive";

export type SlipJourneyGroup =
  | "Start and composition"
  | "Account, stake, and eligibility"
  | "Pricing, availability, and recovery"
  | "Funding"
  | "Submission and results"
  | "Interaction and surfaces";

export type SlipCoverageStatus = "supported" | "policy" | "conditional" | "not-applicable";
export type SlipParity = "required" | "domain-specific";
export type SlipSurface = "desktop" | "mobile";

export type SlipDomainCoverage = {
  status: SlipCoverageStatus;
  displayValue: string;
  parity: SlipParity;
  fixture?: string;
  rationale?: string;
};

export type SlipScenarioVariant = {
  id: string;
  label: string;
  fixture: string;
  aliases?: string[];
  expectedBehavior?: string;
};

export type SlipAllowedDifference = {
  dimension: "terminology" | "composition" | "grouping" | "surface" | "settlement" | "policy";
  reason: string;
  approvedBy: "product-owner";
  source: "baseline-contract" | "owner-approved";
};

export type SlipScenarioDefinition = {
  id: string;
  label: string;
  matrixCategory: SlipMatrixCategory;
  journeyGroup: SlipJourneyGroup;
  kind: "state" | "rule" | "interaction" | "surface";
  summary: string;
  expectedBehavior: string;
  aliases: string[];
  section: "core" | "exceptions" | "funding" | "messages" | "coverage";
  documentation: { file: string; anchor: string };
  domains: Record<SlipDomain, SlipDomainCoverage>;
  variants: SlipScenarioVariant[];
  allowedDifferences: SlipAllowedDifference[];
};

export type SlipInvariant = {
  id: string;
  label: string;
  description: string;
  documentation: { file: string; anchor: string };
  verification: string;
  domains: SlipDomain[];
};

export type SlipScenarioSearchResult = {
  scenario: SlipScenarioDefinition;
  variant?: SlipScenarioVariant;
};

export type SlipCoverageRow = {
  id: string;
  category: SlipMatrixCategory;
  journeyGroup: SlipJourneyGroup;
  scenario: string;
  behavior: string;
  sports: string;
  mentions: string;
  culture: string;
  crypto: string;
  definition: SlipScenarioDefinition;
};

export type SlipRegistryValidation = {
  valid: boolean;
  errors: string[];
  scenarioCount: number;
  fundingFixtureCount: number;
  intentionalDifferenceCount: number;
};
