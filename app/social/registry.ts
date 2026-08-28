import type { SocialConnectionScenario, SocialDomain, SocialFeedScenario } from "./model";

export const SOCIAL_VISIBLE_FEED_LIMIT = 4;
export const SOCIAL_DEMO_REVALIDATION_MS = 10_000;
export const SOCIAL_REFRESH_START_MESSAGE = "Refreshing an unavailable combo…";
export const SOCIAL_REFRESH_COMPLETE_MESSAGE = "Community picks refreshed";
export const SOCIAL_REACTION_EMOJI = ["🔥", "💀", "💯", "😂", "🚀", "👍"] as const;
export const SOCIAL_MAX_UNIQUE_REACTIONS = 3;
export const SOCIAL_SELF_HANDLE = "gambloor";
export const SOCIAL_PROFILE_HANDLES = [SOCIAL_SELF_HANDLE, "bobcombos", "fourthandlong", "linewatcher", "combopapi", "northstar", "pho_guy", "kai_btc"] as const;

export function rankSocialFeedForFollowing(scenarios: SocialFeedScenario[], following: readonly string[], limit = SOCIAL_VISIBLE_FEED_LIMIT) {
  const followedHandles = new Set(following);
  const ranked = scenarios
    .map((entry, sourceOrder) => ({ entry, sourceOrder }))
    .sort((left, right) => Number(followedHandles.has(right.entry.handle)) - Number(followedHandles.has(left.entry.handle)) || left.sourceOrder - right.sourceOrder)
    .map(({ entry }) => entry);
  const selected: SocialFeedScenario[] = [];
  const coveredDomains = new Set<SocialDomain>();
  for (const entry of ranked) {
    if (coveredDomains.has(entry.domain)) continue;
    selected.push(entry);
    coveredDomains.add(entry.domain);
    if (selected.length === limit) return selected;
  }
  for (const entry of ranked) {
    if (!selected.some((selectedEntry) => selectedEntry.id === entry.id)) selected.push(entry);
    if (selected.length === limit) break;
  }
  return selected;
}

export function selectVisibleSocialFeed({
  scenarios,
  following,
  phase,
  retiredEntryIds = new Set<string>(),
  isEligible = () => true,
}: {
  scenarios: SocialFeedScenario[];
  following: readonly string[];
  phase: number;
  retiredEntryIds?: ReadonlySet<string>;
  isEligible?: (entry: SocialFeedScenario) => boolean;
}) {
  return rankSocialFeedForFollowing(
    scenarios.filter((entry) => entry.domain !== "crypto" && entry.introducedInPhase <= phase && !retiredEntryIds.has(entry.id) && isEligible(entry)),
    following,
  );
}

export const SOCIAL_CONNECTIONS_BY_HANDLE: Record<string, SocialConnectionScenario> = {
  gambloor: { followers: ["fourthandlong", "linewatcher", "northstar", "pho_guy", "combopapi"], following: ["fourthandlong", "bobcombos", "linewatcher"] },
  bobcombos: { followers: ["gambloor", "fourthandlong", "linewatcher", "northstar", "kai_btc"], following: ["fourthandlong", "combopapi", "pho_guy"] },
  fourthandlong: { followers: ["gambloor", "bobcombos", "linewatcher", "combopapi", "northstar"], following: ["bobcombos", "linewatcher", "kai_btc"] },
  linewatcher: { followers: ["gambloor", "bobcombos", "fourthandlong", "pho_guy"], following: ["fourthandlong", "northstar"] },
  combopapi: { followers: ["bobcombos", "fourthandlong", "kai_btc", "pho_guy"], following: ["bobcombos", "linewatcher", "northstar"] },
  northstar: { followers: ["gambloor", "bobcombos", "fourthandlong", "pho_guy"], following: ["linewatcher", "kai_btc", "combopapi"] },
  pho_guy: { followers: ["gambloor", "linewatcher", "northstar", "combopapi"], following: ["bobcombos", "fourthandlong", "kai_btc"] },
  kai_btc: { followers: ["gambloor", "bobcombos", "northstar", "pho_guy"], following: ["bobcombos", "combopapi", "linewatcher"] },
};

export const SOCIAL_DEFAULT_FOLLOWING = SOCIAL_CONNECTIONS_BY_HANDLE[SOCIAL_SELF_HANDLE].following;

export function socialDomainForSelection(domain: "crypto" | "mention" | "culture" | undefined): SocialDomain {
  return domain === "mention" ? "mentions" : domain ?? "sports";
}

export function socialFollowerCount(baseCount: number, profileHandle: string, following: readonly string[]) {
  const wasFollowingByDefault = SOCIAL_DEFAULT_FOLLOWING.includes(profileHandle);
  const followsProfile = following.includes(profileHandle);
  return Math.max(0, baseCount + (followsProfile === wasFollowingByDefault ? 0 : followsProfile ? 1 : -1));
}

export function socialConnectionsFor(handle: string): SocialConnectionScenario {
  const registered = SOCIAL_CONNECTIONS_BY_HANDLE[handle];
  if (registered) return registered;
  const pool = SOCIAL_PROFILE_HANDLES.filter((candidate) => candidate !== handle);
  const offset = [...handle].reduce((total, character) => total + character.charCodeAt(0), 0) % pool.length;
  const rotated = [...pool.slice(offset), ...pool.slice(0, offset)];
  return { followers: rotated.slice(0, 3), following: rotated.slice(3, 6) };
}

export const SOCIAL_FEED_SCENARIOS: SocialFeedScenario[] = [
  { id: "feed-mahomes", domain: "sports", introducedInPhase: 12, handle: "fourthandlong", when: "8m ago", selectionIds: ["mahomes-275", "kelce-6rec", "kc-over"], stake: 15, reactions: [{ emoji: "🔥", count: 6, mine: false }, { emoji: "💯", count: 2, mine: false }], expiresAfterMs: SOCIAL_DEMO_REVALIDATION_MS },
  { id: "feed-crypto", domain: "crypto", introducedInPhase: 12, handle: "kai_btc", when: "18m ago", selectionIds: ["mkt-crypto-multi"], stake: 50, reactions: [{ emoji: "🚀", count: 5, mine: false }] },
  { id: "feed-mentions", domain: "mentions", introducedInPhase: 12, handle: "linewatcher", when: "32m ago", selectionIds: ["mkt-nebius-cash", "mkt-nebius-gigawatt"], stake: 20, reactions: [{ emoji: "💯", count: 4, mine: false }] },
  { id: "feed-culture", domain: "culture", introducedInPhase: 12, handle: "bobcombos", when: "47m ago", selectionIds: ["mkt-bieber-boy"], stake: 20, reactions: [{ emoji: "🔥", count: 3, mine: false }] },
  { id: "feed-crypto-single", domain: "crypto", introducedInPhase: 12, handle: "kai_btc", when: "18m ago", selectionIds: ["mkt-btc-up"], stake: 20, reactions: [{ emoji: "🚀", count: 5, mine: false }] },
  { id: "feed-hurts", domain: "sports", introducedInPhase: 12, handle: "bobcombos", when: "1h ago", selectionIds: ["kc-ml", "kc-over", "mahomes-275", "kelce-6rec"], stake: 20, reactions: [{ emoji: "🚀", count: 3, mine: false }] },
  { id: "feed-allen", domain: "sports", introducedInPhase: 12, handle: "northstar", when: "1h ago", selectionIds: ["allen-265pass"], stake: 15, reactions: [{ emoji: "🔥", count: 2, mine: false }] },
  { id: "feed-sga", domain: "sports", introducedInPhase: 19, handle: "combopapi", when: "2h ago", selectionIds: ["sga-30"], stake: 10, reactions: [{ emoji: "🔥", count: 9, mine: true }, { emoji: "😂", count: 1, mine: false }] },
  { id: "feed-jokic", domain: "sports", introducedInPhase: 19, handle: "linewatcher", when: "3h ago", selectionIds: ["jokic-10ast"], stake: 30, reactions: [{ emoji: "💯", count: 4, mine: false }] },
  { id: "feed-mcdavid", domain: "sports", introducedInPhase: 18, handle: "northstar", when: "4h ago", selectionIds: ["mcdavid-point"], stake: 12, reactions: [] },
];

export function validateSocialRegistry(scenarios: SocialFeedScenario[] = SOCIAL_FEED_SCENARIOS) {
  const errors: string[] = [];
  const ids = new Set<string>();
  const requiredInitialDomains: SocialDomain[] = ["sports", "crypto", "mentions", "culture"];

  for (const scenario of scenarios) {
    if (ids.has(scenario.id)) errors.push(`Duplicate Social scenario id: ${scenario.id}`);
    ids.add(scenario.id);
    if (!Number.isInteger(scenario.introducedInPhase) || scenario.introducedInPhase < 12) errors.push(`Invalid Social launch phase: ${scenario.id}`);
    if (scenario.selectionIds.length === 0) errors.push(`Social scenario has no selections: ${scenario.id}`);
    if (scenario.reactions.length > SOCIAL_MAX_UNIQUE_REACTIONS) errors.push(`Social scenario exceeds ${SOCIAL_MAX_UNIQUE_REACTIONS} unique reactions: ${scenario.id}`);
    if (new Set(scenario.reactions.map((reaction) => reaction.emoji)).size !== scenario.reactions.length) errors.push(`Duplicate Social reaction emoji: ${scenario.id}`);
  }

  const initialDomains = scenarios.slice(0, SOCIAL_VISIBLE_FEED_LIMIT).map((scenario) => scenario.domain);
  if (initialDomains.join("|") !== requiredInitialDomains.join("|")) {
    errors.push(`Initial Social feed must be sports|crypto|mentions|culture; received ${initialDomains.join("|")}`);
  }
  if (scenarios.length <= SOCIAL_VISIBLE_FEED_LIMIT) errors.push("Social registry needs replacement inventory beyond the visible four-card feed");

  for (const handle of SOCIAL_PROFILE_HANDLES) {
    const connections = SOCIAL_CONNECTIONS_BY_HANDLE[handle];
    if (!connections) { errors.push(`Missing Social connections fixture: ${handle}`); continue; }
    for (const tab of ["followers", "following"] as const) {
      const handles = connections[tab];
      if (new Set(handles).size !== handles.length) errors.push(`Duplicate ${tab} handle for ${handle}`);
      if (handles.includes(handle)) errors.push(`${handle} cannot appear in its own ${tab} list`);
    }
    if (connections.followers.join("|") === connections.following.join("|")) errors.push(`Followers and Following fixtures are identical for ${handle}`);
  }

  return errors;
}
