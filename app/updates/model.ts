export type YourUpdateVariant = "action" | "live-delta" | "boundary" | "multi-entry" | "result" | "achievement";

export type YourUpdatePriority = "critical" | "high" | "medium" | "low";

export type YourUpdateRankingFamily = "action-due" | "live-change" | "result" | "achievement" | "reminder";

export type YourUpdateDestination = "contests" | "markets" | "crypto" | "sports" | "leaderboard" | "activity";

export type YourUpdateTone = "urgent" | "live" | "positive" | "negative" | "neutral";

export type YourUpdateArtwork =
  | { kind: "none" }
  | { kind: "asset"; src: string; alt: string }
  | { kind: "streaks"; alt: string }
  | { kind: "matchup"; gameId: string };

export type YourUpdateEvidence =
  | { kind: "countdown"; value: string; label: string; progress?: number; progressLabel?: string; steps?: { current: number; total: number; label: string } }
  | { kind: "streak"; current: number; goal: number; reward: string }
  | { kind: "delta"; from: string; to: string; change: string; direction: "up" | "down" | "neutral" }
  | { kind: "market-combo"; items: Array<{ label: string; from: string; to: string }> }
  | { kind: "roster"; from: string; to: string; change: string; members: Array<{ name: string; points: string; state: "live" | "final" }> }
  | { kind: "boundary"; value: string; label: string; supporting: string; direction: "safer" | "closer" | "outside" }
  | { kind: "entries"; items: Array<{ label: string; state: "safe" | "risk" | "out" | "pending" }>; summary: string }
  | { kind: "result"; value: string; label: string; supporting?: string }
  | { kind: "performance"; value: string; label: string; supporting: string; points: number[]; chartLabel: string }
  | { kind: "achievement"; value: string; label: string; supporting?: string };

export type YourUpdateScenario = {
  id: string;
  objectId: string;
  variant: YourUpdateVariant;
  rankingFamily: YourUpdateRankingFamily;
  priority: YourUpdatePriority;
  rank: number;
  tone: YourUpdateTone;
  status: string;
  timestamp: string;
  headline: string;
  context: string;
  supporting: string;
  actionLabel: string;
  destination: YourUpdateDestination;
  artwork: YourUpdateArtwork;
  evidence: YourUpdateEvidence;
  trigger: string;
  lifetime: string;
  supersedes?: string[];
  supersededBy?: string;
  projected?: boolean;
  v1Eligible?: boolean;
};

export type YourUpdatesFeedId = "mixed" | "one-highlight" | "two-highlights" | "contests" | "markets" | "live" | "results" | "celebrations" | "reminders" | "multi-entry" | "empty";

export type YourUpdatesFeed = {
  id: YourUpdatesFeedId;
  label: string;
  summary: string;
  scenarioIds: string[];
};

export type YourUpdatesHomeCoverageRow = {
  domain: "contest" | "market" | "performance";
  family: string;
  label: string;
  scenarioIds: string[];
};
