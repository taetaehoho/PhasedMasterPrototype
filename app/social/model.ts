export type SocialDomain = "sports" | "crypto" | "mentions" | "culture";

export type SocialReaction = {
  emoji: string;
  count: number;
  mine: boolean;
};

export type SocialFeedScenario = {
  id: string;
  domain: SocialDomain;
  introducedInPhase: number;
  handle: string;
  when: string;
  selectionIds: string[];
  stake: number;
  reactions: SocialReaction[];
  expiresAfterMs?: number;
};

export type SocialConnectionScenario = {
  followers: string[];
  following: string[];
};

export type CommunityPickAttributionMode = "tail" | "fade";

export type CommunitySubmittedPick = {
  sourcePickId: string;
  relationship: "same" | "opposite";
};

export type CommunityAttributedEntry = {
  id: string;
  creatorHandle: string;
  winnerHandle: string;
  winnerDisplayName: string;
  sourceEntryIds: string[];
  sourceEntryLabel: string;
  sourceEntryReference: string;
  sourcePickIds: string[];
  submittedPicks: CommunitySubmittedPick[];
  attributionMode: CommunityPickAttributionMode;
  wager: number;
  grossPayout: number;
  group: string;
  ageDays: number;
  timestamp: string;
  relativeTime: string;
};

export type CommunityCreatorFeeEvent = CommunityAttributedEntry & {
  creatorFee: number;
};

export type CommunityCreatorFeeNotification = {
  id: string;
  creatorHandle: string;
  attributionMode: CommunityPickAttributionMode;
  sourceEntryId: string;
  sourceEntryLabel: string;
  leadWinnerHandle: string;
  leadWinnerDisplayName: string;
  uniqueWinnerCount: number;
  winningEntryCount: number;
  totalCreatorFee: number;
  relativeTime: string;
};
