export type SearchEntityKind =
  | "League"
  | "Team"
  | "Player"
  | "Profile"
  | "Event"
  | "Market"
  | "Contest"
  | "Topic"
  | "Concept";

export type SearchCategory = "Sports" | "Crypto" | "Mentions" | "Culture" | "Contests" | "Social";

export type SearchLifecycle = "open" | "live" | "closed" | "resolved" | "settled" | "unavailable";

export type SearchAliasRole = "contract" | "outcome" | "symbol" | "subject" | "team" | "handle" | "synonym";

export type SearchAlias = {
  value: string;
  role: SearchAliasRole;
  display?: string;
};

export type SearchDestination =
  | { type: "sports-game"; gameId: string }
  | { type: "detail-market"; marketId: string }
  | { type: "contest"; contestId: string; state: "open" | "live" | "settled" }
  | { type: "league"; league: string }
  | { type: "market-section"; section: "all" | "crypto" | "sports" | "mentions" | "more" }
  | { type: "team"; teamKey: string; league?: string }
  | { type: "player"; name: string; teamKey: string }
  | { type: "profile"; handle: string }
  | { type: "concept"; definitionId: string };

export type SearchCoverageStatus = "indexed" | "excluded" | "missing";

export type SearchEntityCandidate = {
  id: string;
  kind: SearchEntityKind;
  category: SearchCategory;
  title: string;
  meta: string;
  aliases: SearchAlias[];
  introducedInPhase: 11 | 12 | 14 | 15 | 16;
  lifecycle?: SearchLifecycle;
  actionable: boolean;
  destination?: SearchDestination;
  icon?: string;
  source: string;
  sourceId: string;
  coverageStatus: SearchCoverageStatus;
  exclusionReason?: string;
  player?: { name: string; team: string };
  profile?: { name: string; handle: string; avatar: string; joined: string };
};

export type SearchResult = SearchEntityCandidate & {
  score: number;
  matchedAlias?: SearchAlias;
};

export type SearchCoverageSummary = {
  eligible: number;
  indexed: number;
  aliases: number;
  historical: number;
  excluded: number;
  missing: number;
};

export type SearchRegistryValidation = { valid: boolean; errors: string[] };
