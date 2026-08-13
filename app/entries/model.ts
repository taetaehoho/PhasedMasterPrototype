export type EntryDomain = "sports" | "mentions" | "crypto" | "culture";

export type EntrySurface = "desktop" | "mobile";

export type EntryLifecycle = "upcoming" | "live" | "pending" | "settled" | "empty";

export type EntryOutcome = "unresolved" | "won" | "lost" | "voided" | "recalculated" | null;

export type EntryCondition =
  | "early-loss"
  | "data-gap"
  | "under-review"
  | "mixed-evidence"
  | "all-void"
  | "pending-certification";

export type EntryIntent = {
  lifecycle: EntryLifecycle;
  outcome: EntryOutcome;
  condition?: EntryCondition;
};

export type SportsScenarioRoute = {
  domain: "sports";
  market: "moneyline" | "spread" | "total-over" | "total-under" | "game-prop" | "player-prop" | "combo";
  picks: number;
  state: "live" | "won" | "lost" | "void" | "partial";
  evidence: "in-play" | "all-unresolved" | "mixed-hit-in-play" | "all-hit" | "miss-with-retained-facts" | "all-void" | "one-void-valid";
};

export type MentionsScenarioRoute = {
  domain: "mentions";
  side: "yes" | "no";
  picks: number;
  state: "upcoming" | "live" | "pending" | "won" | "lost" | "void" | "partial";
  evidence: "no-facts" | "all-unresolved" | "confirmed-and-unresolved" | "one-under-review" | "pending-certification" | "all-match" | "miss-with-retained-facts" | "all-void" | "one-void-valid";
};

export type CryptoScenarioRoute = {
  domain: "crypto";
  composition: "single-single" | "single-multiple" | "multi-single" | "multi-multiple";
  state: "in-play" | "settling" | "won" | "lost" | "early-loss" | "data-gap";
  evidence: "live-upcoming" | "settling" | "all-correct" | "wrong" | "wrong-with-later-windows" | "missing-resolution-data";
};

export type CultureScenarioRoute = {
  domain: "culture";
  composition: "binary" | "multi-outcome";
  state: "active" | "won" | "lost" | "void" | "partial";
  evidence: "open" | "all-match" | "mixed-factual-outcomes" | "all-void" | "one-void-valid";
};

export type EmptyScenarioRoute = {
  domain: EntryDomain;
  state: "no-entries";
};

export type EntryScenarioRoute = SportsScenarioRoute | MentionsScenarioRoute | CryptoScenarioRoute | CultureScenarioRoute | EmptyScenarioRoute;

export type EmptyBehavior = "omitted" | "recovery";
export type FinancialMode = "potential" | "settled" | "zero" | "returned" | "recalculated" | "not-applicable";

export type SurfaceExpectation = {
  availability: "supported" | "unsupported";
  heading: "shown" | "omitted";
  emptyBehavior: EmptyBehavior | "not-applicable";
  financialMode: FinancialMode;
  pickEvidenceRequired: boolean;
};

export type EntryScenarioDefinition = {
  id: string;
  title: string;
  domain: EntryDomain;
  intent: EntryIntent;
  route: EntryScenarioRoute;
  aliases: string[];
  searchTerms: string[];
  compareGroups: string[];
  expectedBySurface: Record<EntrySurface, SurfaceExpectation>;
  documentation: {
    summary: string;
    rationale: string;
    owner: string;
    sourceFixture: string;
    relatedScenarios: string[];
  };
};

export type ComparisonClassification = "shared" | "intentional" | "unsupported";

export type EntryComparisonGroup = {
  id: string;
  label: string;
  description: string;
  invariant: string;
  domains: Record<EntryDomain, { classification: ComparisonClassification; scenarioId?: string; rationale?: string }>;
};

export type CanonicalEntryQuery = Record<string, string>;

export type EntryRegistryValidation = { valid: boolean; errors: string[] };
