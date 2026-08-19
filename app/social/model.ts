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
