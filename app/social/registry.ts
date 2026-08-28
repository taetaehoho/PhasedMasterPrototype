import type {
  CommunityAttributedEntry,
  CommunityCreatorFeeEvent,
  CommunityCreatorFeeNotification,
  SocialConnectionScenario,
  SocialDomain,
  SocialFeedScenario,
} from "./model";

export const SOCIAL_VISIBLE_FEED_LIMIT = 4;
export const SOCIAL_DEMO_REVALIDATION_MS = 10_000;
export const SOCIAL_REFRESH_START_MESSAGE = "Refreshing an unavailable combo…";
export const SOCIAL_REFRESH_COMPLETE_MESSAGE = "Community picks refreshed";
export const SOCIAL_REACTION_EMOJI = ["🔥", "💀", "💯", "😂", "🚀", "👍"] as const;
export const SOCIAL_MAX_UNIQUE_REACTIONS = 5;
export const SOCIAL_SELF_HANDLE = "gambloor";
export const COMMUNITY_CREATOR_FEE_RATE = 0.025;
export const SOCIAL_PROFILE_HANDLES = [SOCIAL_SELF_HANDLE, "bobcombos", "fourthandlong", "linewatcher", "combopapi", "northstar", "pho_guy", "kai_btc"] as const;

const roundCurrency = (amount: number) => Math.round(amount * 100) / 100;

export function qualifiesForCommunityCreatorFee(entry: CommunityAttributedEntry) {
  if (!entry.id.trim() || !entry.creatorHandle.trim() || !entry.winnerHandle.trim() || !entry.winnerDisplayName.trim()) return false;
  if (!entry.sourceEntryLabel.trim() || !entry.sourceEntryReference.trim()) return false;
  if (entry.attributionMode !== "tail" && entry.attributionMode !== "fade") return false;
  if (!Number.isFinite(entry.wager) || !Number.isFinite(entry.grossPayout) || entry.wager <= 0) return false;
  if (entry.sourceEntryIds.length !== 1 || entry.grossPayout <= entry.wager) return false;
  if (!entry.sourceEntryIds[0]?.trim()) return false;
  if (entry.sourcePickIds.length === 0 || entry.submittedPicks.length !== entry.sourcePickIds.length) return false;
  if (entry.sourcePickIds.some((sourcePickId) => !sourcePickId.trim())) return false;
  if (entry.submittedPicks.some((pick) => !pick.sourcePickId.trim())) return false;
  if (new Set(entry.sourcePickIds).size !== entry.sourcePickIds.length) return false;
  if (new Set(entry.submittedPicks.map((pick) => pick.sourcePickId)).size !== entry.submittedPicks.length) return false;
  const requiredRelationship = entry.attributionMode === "tail" ? "same" : "opposite";
  return entry.sourcePickIds.every((sourcePickId) => entry.submittedPicks.some((pick) => pick.sourcePickId === sourcePickId && pick.relationship === requiredRelationship));
}

export function communityCreatorFeeFor(entry: CommunityAttributedEntry) {
  return qualifiesForCommunityCreatorFee(entry) ? roundCurrency(entry.grossPayout * COMMUNITY_CREATOR_FEE_RATE) : 0;
}

export function communityWinnerNetPayoutFor(entry: CommunityAttributedEntry) {
  return roundCurrency(entry.grossPayout - communityCreatorFeeFor(entry));
}

export function communityCreatorFeeEvents(entries: readonly CommunityAttributedEntry[], creatorHandle?: string): CommunityCreatorFeeEvent[] {
  const recordedEntryIds = new Set<string>();
  return entries.flatMap((entry) => {
    if (recordedEntryIds.has(entry.id) || (creatorHandle && entry.creatorHandle !== creatorHandle) || !qualifiesForCommunityCreatorFee(entry)) return [];
    recordedEntryIds.add(entry.id);
    return [{ ...entry, creatorFee: communityCreatorFeeFor(entry) }];
  });
}

export function aggregateCommunityCreatorFeeNotifications(events: readonly CommunityCreatorFeeEvent[]): CommunityCreatorFeeNotification[] {
  const groups = new Map<string, CommunityCreatorFeeEvent[]>();
  const recordedEntryIds = new Set<string>();
  for (const event of events) {
    if (recordedEntryIds.has(event.id)) continue;
    recordedEntryIds.add(event.id);
    const key = `${event.creatorHandle}:${event.sourceEntryIds[0]}:${event.attributionMode}`;
    groups.set(key, [...(groups.get(key) ?? []), event]);
  }
  return [...groups.entries()].map(([id, groupedEvents]) => {
    const lead = groupedEvents[0];
    return {
      id,
      creatorHandle: lead.creatorHandle,
      attributionMode: lead.attributionMode,
      sourceEntryId: lead.sourceEntryIds[0],
      sourceEntryLabel: lead.sourceEntryLabel,
      leadWinnerHandle: lead.winnerHandle,
      leadWinnerDisplayName: lead.winnerDisplayName,
      uniqueWinnerCount: new Set(groupedEvents.map((event) => event.winnerHandle)).size,
      winningEntryCount: groupedEvents.length,
      totalCreatorFee: roundCurrency(groupedEvents.reduce((total, event) => total + event.creatorFee, 0)),
      relativeTime: lead.relativeTime,
    };
  });
}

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

const TAIL_SOURCE_PICK_IDS = ["kc-ml", "kc-over", "mahomes-275"];
const FADE_SOURCE_PICK_IDS = ["mkt-nebius-cash", "mkt-nebius-gigawatt"];
const SINGLE_TAIL_SOURCE_PICK_IDS = ["allen-265pass"];
const SINGLE_FADE_SOURCE_PICK_IDS = ["mkt-bieber-boy"];

export const COMMUNITY_ATTRIBUTED_ENTRY_FIXTURES: CommunityAttributedEntry[] = [
  {
    id: "community-tail-win-01",
    creatorHandle: SOCIAL_SELF_HANDLE,
    winnerHandle: "bobcombos",
    winnerDisplayName: "Bob Combos",
    sourceEntryIds: ["community-gambloor-kc-buf"],
    sourceEntryLabel: "KC @ BUF · 3 pick combo",
    sourceEntryReference: "MKT-8421",
    sourcePickIds: TAIL_SOURCE_PICK_IDS,
    submittedPicks: TAIL_SOURCE_PICK_IDS.map((sourcePickId) => ({ sourcePickId, relationship: "same" })),
    attributionMode: "tail",
    wager: 10,
    grossPayout: 68.5,
    group: "Today",
    ageDays: 0,
    timestamp: "2:18pm",
    relativeTime: "now",
  },
  {
    id: "community-tail-win-02",
    creatorHandle: SOCIAL_SELF_HANDLE,
    winnerHandle: "fourthandlong",
    winnerDisplayName: "Fourth and Long",
    sourceEntryIds: ["community-gambloor-kc-buf"],
    sourceEntryLabel: "KC @ BUF · 3 pick combo",
    sourceEntryReference: "MKT-8421",
    sourcePickIds: TAIL_SOURCE_PICK_IDS,
    submittedPicks: TAIL_SOURCE_PICK_IDS.map((sourcePickId) => ({ sourcePickId, relationship: "same" })),
    attributionMode: "tail",
    wager: 15,
    grossPayout: 82,
    group: "Today",
    ageDays: 0,
    timestamp: "2:12pm",
    relativeTime: "now",
  },
  {
    id: "community-tail-win-03",
    creatorHandle: SOCIAL_SELF_HANDLE,
    winnerHandle: "combopapi",
    winnerDisplayName: "Combo Papi",
    sourceEntryIds: ["community-gambloor-kc-buf"],
    sourceEntryLabel: "KC @ BUF · 3 pick combo",
    sourceEntryReference: "MKT-8421",
    sourcePickIds: TAIL_SOURCE_PICK_IDS,
    submittedPicks: TAIL_SOURCE_PICK_IDS.map((sourcePickId) => ({ sourcePickId, relationship: "same" })),
    attributionMode: "tail",
    wager: 5,
    grossPayout: 31,
    group: "Today",
    ageDays: 0,
    timestamp: "2:07pm",
    relativeTime: "now",
  },
  {
    id: "community-tail-win-04",
    creatorHandle: SOCIAL_SELF_HANDLE,
    winnerHandle: "northstar",
    winnerDisplayName: "North Star",
    sourceEntryIds: ["community-gambloor-kc-buf"],
    sourceEntryLabel: "KC @ BUF · 3 pick combo",
    sourceEntryReference: "MKT-8421",
    sourcePickIds: TAIL_SOURCE_PICK_IDS,
    submittedPicks: TAIL_SOURCE_PICK_IDS.map((sourcePickId) => ({ sourcePickId, relationship: "same" })),
    attributionMode: "tail",
    wager: 20,
    grossPayout: 100,
    group: "Today",
    ageDays: 0,
    timestamp: "1:58pm",
    relativeTime: "now",
  },
  {
    id: "community-fade-win-01",
    creatorHandle: SOCIAL_SELF_HANDLE,
    winnerHandle: "linewatcher",
    winnerDisplayName: "Line Watcher",
    sourceEntryIds: ["community-gambloor-nebius"],
    sourceEntryLabel: "Nebius Q2 call · 2 pick combo",
    sourceEntryReference: "MKT-8246",
    sourcePickIds: FADE_SOURCE_PICK_IDS,
    submittedPicks: FADE_SOURCE_PICK_IDS.map((sourcePickId) => ({ sourcePickId, relationship: "opposite" })),
    attributionMode: "fade",
    wager: 10,
    grossPayout: 46,
    group: "Today",
    ageDays: 0,
    timestamp: "1:44pm",
    relativeTime: "12m",
  },
  {
    id: "community-fade-win-02",
    creatorHandle: SOCIAL_SELF_HANDLE,
    winnerHandle: "combopapi",
    winnerDisplayName: "Combo Papi",
    sourceEntryIds: ["community-gambloor-nebius"],
    sourceEntryLabel: "Nebius Q2 call · 2 pick combo",
    sourceEntryReference: "MKT-8246",
    sourcePickIds: FADE_SOURCE_PICK_IDS,
    submittedPicks: FADE_SOURCE_PICK_IDS.map((sourcePickId) => ({ sourcePickId, relationship: "opposite" })),
    attributionMode: "fade",
    wager: 18,
    grossPayout: 72,
    group: "Today",
    ageDays: 0,
    timestamp: "1:38pm",
    relativeTime: "12m",
  },
  {
    id: "community-fade-win-03",
    creatorHandle: SOCIAL_SELF_HANDLE,
    winnerHandle: "pho_guy",
    winnerDisplayName: "Pho Guy",
    sourceEntryIds: ["community-gambloor-nebius"],
    sourceEntryLabel: "Nebius Q2 call · 2 pick combo",
    sourceEntryReference: "MKT-8246",
    sourcePickIds: FADE_SOURCE_PICK_IDS,
    submittedPicks: FADE_SOURCE_PICK_IDS.map((sourcePickId) => ({ sourcePickId, relationship: "opposite" })),
    attributionMode: "fade",
    wager: 12,
    grossPayout: 56.4,
    group: "Today",
    ageDays: 0,
    timestamp: "1:33pm",
    relativeTime: "12m",
  },
];

export const COMMUNITY_CREATOR_FEE_EVENTS = communityCreatorFeeEvents(COMMUNITY_ATTRIBUTED_ENTRY_FIXTURES, SOCIAL_SELF_HANDLE);
export const COMMUNITY_CREATOR_FEE_NOTIFICATIONS = aggregateCommunityCreatorFeeNotifications(COMMUNITY_CREATOR_FEE_EVENTS);

const COMMUNITY_SINGLE_CREATOR_FEE_ENTRY_FIXTURES: CommunityAttributedEntry[] = [
  {
    id: "community-tail-single-win-01",
    creatorHandle: SOCIAL_SELF_HANDLE,
    winnerHandle: "fourthandlong",
    winnerDisplayName: "Fourth and Long",
    sourceEntryIds: ["community-gambloor-allen-passing"],
    sourceEntryLabel: "BUF @ NYJ · Allen 265+ passing yards",
    sourceEntryReference: "MKT-8492",
    sourcePickIds: SINGLE_TAIL_SOURCE_PICK_IDS,
    submittedPicks: SINGLE_TAIL_SOURCE_PICK_IDS.map((sourcePickId) => ({ sourcePickId, relationship: "same" })),
    attributionMode: "tail",
    wager: 10,
    grossPayout: 44,
    group: "Today",
    ageDays: 0,
    timestamp: "1:21pm",
    relativeTime: "24m",
  },
  {
    id: "community-fade-single-win-01",
    creatorHandle: SOCIAL_SELF_HANDLE,
    winnerHandle: "pho_guy",
    winnerDisplayName: "Pho Guy",
    sourceEntryIds: ["community-gambloor-bieber"],
    sourceEntryLabel: "Justin Bieber’s next child · Boy",
    sourceEntryReference: "MKT-8310",
    sourcePickIds: SINGLE_FADE_SOURCE_PICK_IDS,
    submittedPicks: SINGLE_FADE_SOURCE_PICK_IDS.map((sourcePickId) => ({ sourcePickId, relationship: "opposite" })),
    attributionMode: "fade",
    wager: 12,
    grossPayout: 38,
    group: "Today",
    ageDays: 0,
    timestamp: "1:09pm",
    relativeTime: "41m",
  },
];

export const COMMUNITY_SINGLE_CREATOR_FEE_NOTIFICATIONS = aggregateCommunityCreatorFeeNotifications(
  communityCreatorFeeEvents(COMMUNITY_SINGLE_CREATOR_FEE_ENTRY_FIXTURES, SOCIAL_SELF_HANDLE),
);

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

  const attributedEntryIds = new Set<string>();
  for (const entry of COMMUNITY_ATTRIBUTED_ENTRY_FIXTURES) {
    if (attributedEntryIds.has(entry.id)) errors.push(`Duplicate Community attributed entry id: ${entry.id}`);
    attributedEntryIds.add(entry.id);
    if (!qualifiesForCommunityCreatorFee(entry)) errors.push(`Community creator-fee fixture is not a qualifying exact win: ${entry.id}`);
    if (!/^MKT-\d+$/.test(entry.sourceEntryReference)) errors.push(`Invalid Community source entry reference: ${entry.id}`);
  }

  return errors;
}
