export type YourUpdateVariant = "action" | "live-delta" | "boundary" | "multi-entry" | "result" | "achievement";

export type YourUpdatePriority = "critical" | "high" | "medium" | "low";

export type YourUpdateRankingFamily = "action-due" | "live-change" | "result" | "achievement" | "reminder";

export type YourUpdateDestination = "contests" | "crypto" | "sports" | "leaderboard" | "activity";

export type YourUpdateTone = "urgent" | "live" | "positive" | "negative" | "neutral";

export type YourUpdateArtwork =
  | { kind: "asset"; src: string; alt: string }
  | { kind: "matchup"; gameId: string };

export type YourUpdateEvidence =
  | { kind: "countdown"; value: string; label: string; progress?: number; progressLabel?: string }
  | { kind: "delta"; from: string; to: string; change: string; direction: "up" | "down" | "neutral" }
  | { kind: "boundary"; value: string; label: string; supporting: string; direction: "safer" | "closer" | "outside" }
  | { kind: "entries"; items: Array<{ label: string; state: "safe" | "risk" | "out" | "pending" }>; summary: string }
  | { kind: "result"; value: string; label: string; supporting?: string }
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
  escalated?: boolean;
  projected?: boolean;
};

export type YourUpdatesFeedId = "mvp-live-markets" | "mvp-combo" | "mvp-starting-soon" | "mvp-two-markets" | "mvp-hidden" | "mixed" | "live" | "results" | "celebrations" | "reminders" | "multi-entry" | "empty";

export type YourUpdatesFeed = {
  id: YourUpdatesFeedId;
  label: string;
  summary: string;
  scenarioIds: string[];
};
