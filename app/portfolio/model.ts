export type PortfolioDomain = "sports" | "mentions" | "crypto" | "culture" | "contests" | "streaks";

export type PortfolioArchetype = "market-entry" | "contest-entry" | "streak-entry";

export type PortfolioLifecycle =
  | "scheduled"
  | "active"
  | "pending-resolution"
  | "won"
  | "lost"
  | "voided"
  | "expired";

export type PortfolioViewport = "desktop" | "responsive" | "mobile";

export type PortfolioProvenance = "shipping" | "local-audit";

export type PortfolioTerminalResult = "won" | "lost" | "voided";

export type PortfolioResultRequirement = "required" | "decision-required" | "not-applicable";

export type PortfolioResultCompletenessStatus = "covered" | "missing" | "decision-required" | "not-applicable";

export type PortfolioResultCompletenessCell = {
  requirement: PortfolioResultRequirement;
  status: PortfolioResultCompletenessStatus;
  scenarioIds: string[];
  note?: string;
};

export type PortfolioResultCompletenessRow = {
  domain: PortfolioDomain;
  label: string;
  results: Record<PortfolioTerminalResult, PortfolioResultCompletenessCell>;
};

export type PortfolioResultShapeRequirement = {
  domain: PortfolioDomain;
  label: string;
  axes: Partial<Pick<PortfolioScenarioAxis, "family" | "market" | "composition" | "entryCount">>;
  requiredResults: PortfolioTerminalResult[];
};

export type PortfolioLifecyclePhase = "pregame" | "live";

export type PortfolioLifecycleShapeRequirement = {
  domain: PortfolioDomain;
  label: string;
  axes: Partial<Pick<PortfolioScenarioAxis, "family" | "market" | "composition" | "entryCount">>;
  requiredLifecycles: PortfolioLifecyclePhase[];
};

export type PortfolioDetailBlockKind =
  | "pick-list"
  | "scoreboard"
  | "numeric-progress"
  | "price-chart"
  | "window-groups"
  | "phrase-evidence"
  | "outcome-evidence"
  | "contest-roster"
  | "contest-entry-switcher"
  | "adjustment-notice"
  | "streak-progress"
  | "streak-history";

export type PortfolioContractBlock = "identity" | "status" | "metrics" | "actions" | PortfolioDetailBlockKind;

export type PortfolioScenarioAxis = {
  family: string;
  market?: string;
  composition?: string;
  lifecycle: string;
  pickCount?: { min: number; max: number };
  entryCount?: "one" | "multiple";
};

export type PortfolioScenarioExpectations = {
  requiredBlocks: PortfolioContractBlock[];
  prohibitedBlocks: PortfolioContractBlock[];
  financialMeaning: "potential-payout" | "won" | "lost" | "refund" | "recalculated" | "not-applicable";
};

export type PortfolioScenario = {
  id: string;
  domain: PortfolioDomain;
  archetype: PortfolioArchetype;
  axes: PortfolioScenarioAxis;
  result?: PortfolioTerminalResult;
  fixture: string;
  provenance: PortfolioProvenance;
  parityGroups: string[];
  expectations: PortfolioScenarioExpectations;
  legacyStateIds: string[];
  note: string;
  groupLabel: string;
  choiceLabel: string;
  viewports?: PortfolioViewport[];
};

export type PortfolioReviewScenario = PortfolioScenario & {
  label: string;
  reviewKind?: "local-crypto";
  lifecycle?: "active" | "settling" | "won" | "lost" | "voided";
  composition?: "single-window" | "multi-window";
};

export type PortfolioIdentity = {
  title: string;
  subtitle?: string;
  image?: string;
};

export type PortfolioMetric = {
  key: string;
  label: string;
  value: string | number;
};

export type PortfolioCapability = "open-details" | "share" | "switch-entry" | "view-history" | "make-pick";

export type PortfolioDetailBlock =
  | { kind: "pick-list"; pickIds: string[] }
  | { kind: "scoreboard"; fixtureId: string }
  | { kind: "numeric-progress"; current: number; target: number; unit: string }
  | { kind: "price-chart"; seriesIds: string[] }
  | { kind: "window-groups"; windowIds: string[] }
  | { kind: "phrase-evidence"; phraseIds: string[] }
  | { kind: "outcome-evidence"; outcomeIds: string[] }
  | { kind: "contest-roster"; entryIds: string[] }
  | { kind: "contest-entry-switcher"; entryIds: string[]; selectedEntryId: string }
  | { kind: "adjustment-notice"; message: string }
  | { kind: "streak-progress"; completed: number; target: number }
  | { kind: "streak-history"; pickIds: string[] };

export type PortfolioItemCommon = {
  id: string;
  domain: PortfolioDomain;
  identity: PortfolioIdentity;
  lifecycle: PortfolioLifecycle;
  displayStatus: string;
  metrics: PortfolioMetric[];
  detailBlocks: PortfolioDetailBlock[];
  capabilities: PortfolioCapability[];
};

export type MarketEntryViewModel = PortfolioItemCommon & { archetype: "market-entry" };
export type ContestEntryViewModel = PortfolioItemCommon & { archetype: "contest-entry" };
export type StreakEntryViewModel = PortfolioItemCommon & { archetype: "streak-entry" };

export type PortfolioItemViewModel = MarketEntryViewModel | ContestEntryViewModel | StreakEntryViewModel;
