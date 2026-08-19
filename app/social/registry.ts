import type { SocialDomain, SocialFeedScenario } from "./model";

export const SOCIAL_VISIBLE_FEED_LIMIT = 4;
export const SOCIAL_DEMO_REVALIDATION_MS = 10_000;
export const SOCIAL_REFRESH_START_MESSAGE = "Refreshing an unavailable combo…";
export const SOCIAL_REFRESH_COMPLETE_MESSAGE = "Community picks refreshed";

export const SOCIAL_FEED_SCENARIOS: SocialFeedScenario[] = [
  { id: "feed-mahomes", domain: "sports", handle: "fourthandlong", when: "8m ago", selectionIds: ["mahomes-275", "kelce-6rec", "kc-over"], stake: 15, reactions: [{ emoji: "🔥", count: 6, mine: false }, { emoji: "💯", count: 2, mine: false }], expiresAfterMs: SOCIAL_DEMO_REVALIDATION_MS },
  { id: "feed-crypto", domain: "crypto", handle: "kai_btc", when: "18m ago", selectionIds: ["mkt-crypto-multi"], stake: 50, reactions: [{ emoji: "🚀", count: 5, mine: false }] },
  { id: "feed-mentions", domain: "mentions", handle: "linewatcher", when: "32m ago", selectionIds: ["mkt-nebius-cash", "mkt-nebius-gigawatt"], stake: 20, reactions: [{ emoji: "💯", count: 4, mine: false }] },
  { id: "feed-culture", domain: "culture", handle: "bobcombos", when: "47m ago", selectionIds: ["mkt-bieber-boy"], stake: 20, reactions: [{ emoji: "🔥", count: 3, mine: false }] },
  { id: "feed-crypto-single", domain: "crypto", handle: "kai_btc", when: "18m ago", selectionIds: ["mkt-btc-up"], stake: 20, reactions: [{ emoji: "🚀", count: 5, mine: false }] },
  { id: "feed-hurts", domain: "sports", handle: "bobcombos", when: "1h ago", selectionIds: ["kc-ml", "kc-over", "mahomes-275", "kelce-6rec"], stake: 20, reactions: [{ emoji: "🚀", count: 3, mine: false }] },
  { id: "feed-sga", domain: "sports", handle: "combopapi", when: "2h ago", selectionIds: ["sga-30"], stake: 10, reactions: [{ emoji: "🔥", count: 9, mine: true }, { emoji: "😂", count: 1, mine: false }] },
  { id: "feed-jokic", domain: "sports", handle: "linewatcher", when: "3h ago", selectionIds: ["jokic-10ast"], stake: 30, reactions: [{ emoji: "💯", count: 4, mine: false }] },
  { id: "feed-mcdavid", domain: "sports", handle: "northstar", when: "4h ago", selectionIds: ["mcdavid-point"], stake: 12, reactions: [] },
];

export function validateSocialRegistry(scenarios: SocialFeedScenario[] = SOCIAL_FEED_SCENARIOS) {
  const errors: string[] = [];
  const ids = new Set<string>();
  const requiredInitialDomains: SocialDomain[] = ["sports", "crypto", "mentions", "culture"];

  for (const scenario of scenarios) {
    if (ids.has(scenario.id)) errors.push(`Duplicate Social scenario id: ${scenario.id}`);
    ids.add(scenario.id);
    if (scenario.selectionIds.length === 0) errors.push(`Social scenario has no selections: ${scenario.id}`);
  }

  const initialDomains = scenarios.slice(0, SOCIAL_VISIBLE_FEED_LIMIT).map((scenario) => scenario.domain);
  if (initialDomains.join("|") !== requiredInitialDomains.join("|")) {
    errors.push(`Initial Social feed must be sports|crypto|mentions|culture; received ${initialDomains.join("|")}`);
  }
  if (scenarios.length <= SOCIAL_VISIBLE_FEED_LIMIT) errors.push("Social registry needs replacement inventory beyond the visible four-card feed");

  return errors;
}
