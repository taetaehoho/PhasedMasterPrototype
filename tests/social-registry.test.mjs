import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import {
  COMMUNITY_CREATOR_FEE_EVENTS,
  COMMUNITY_CREATOR_FEE_NOTIFICATIONS,
  COMMUNITY_CREATOR_FEE_RATE,
  COMMUNITY_SINGLE_CREATOR_FEE_NOTIFICATIONS,
  SOCIAL_CONNECTIONS_BY_HANDLE,
  SOCIAL_DEFAULT_FOLLOWING,
  SOCIAL_DEMO_REVALIDATION_MS,
  SOCIAL_FEED_SCENARIOS,
  SOCIAL_MAX_UNIQUE_REACTIONS,
  SOCIAL_PROFILE_HANDLES,
  SOCIAL_REACTION_EMOJI,
  SOCIAL_REFRESH_COMPLETE_MESSAGE,
  SOCIAL_REFRESH_START_MESSAGE,
  SOCIAL_SELF_HANDLE,
  SOCIAL_VISIBLE_FEED_LIMIT,
  aggregateCommunityCreatorFeeNotifications,
  communityCreatorFeeEvents,
  communityCreatorFeeFor,
  communityWinnerNetPayoutFor,
  qualifiesForCommunityCreatorFee,
  rankSocialFeedForFollowing,
  selectVisibleSocialFeed,
  socialConnectionsFor,
  socialDomainForSelection,
  socialFollowerCount,
  validateSocialRegistry,
} from "../app/social/registry.ts";

const contract = await readFile(new URL("../docs/handoff/social-scenarios.md", import.meta.url), "utf8");
const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");

const creatorFeeEntry = (overrides = {}) => ({
  id: "winning-tail-1",
  creatorHandle: "creator_one",
  winnerHandle: "repeat_winner",
  winnerDisplayName: "Repeat Winner",
  sourceEntryIds: ["community-entry-1"],
  sourceEntryLabel: "3-pick entry",
  sourceEntryReference: "?portfolioEntry=community-entry-1",
  sourcePickIds: ["pick-a", "pick-b", "pick-c"],
  submittedPicks: [
    { sourcePickId: "pick-a", relationship: "same" },
    { sourcePickId: "pick-b", relationship: "same" },
    { sourcePickId: "pick-c", relationship: "same" },
  ],
  attributionMode: "tail",
  wager: 7,
  grossPayout: 123.45,
  group: "Markets",
  ageDays: 0,
  timestamp: "2026-08-28T15:00:00.000Z",
  relativeTime: "Just now",
  ...overrides,
});

test("Social registry and Phase 12 contract match one for one", () => {
  assert.deepEqual(validateSocialRegistry(), []);

  const documented = [...contract.matchAll(/^\| \d{2} \| `([^`]+)` \| (sports|crypto|mentions|culture) \| (\d+) \|/gm)]
    .map((match) => ({ id: match[1], domain: match[2], introducedInPhase: Number(match[3]) }));
  assert.deepEqual(documented, SOCIAL_FEED_SCENARIOS.map(({ id, domain, introducedInPhase }) => ({ id, domain, introducedInPhase })));
  assert.deepEqual(
    SOCIAL_FEED_SCENARIOS.slice(0, SOCIAL_VISIBLE_FEED_LIMIT).map(({ domain }) => domain),
    ["sports", "crypto", "mentions", "culture"],
  );
  assert.ok(SOCIAL_FEED_SCENARIOS.length > SOCIAL_VISIBLE_FEED_LIMIT, "replacement inventory must remain available");
});

test("Social registry rejects a silent visible-domain reorder or insertion", () => {
  const inserted = [SOCIAL_FEED_SCENARIOS[0], SOCIAL_FEED_SCENARIOS[5], ...SOCIAL_FEED_SCENARIOS.slice(1)];
  assert.match(validateSocialRegistry(inserted).join("\n"), /Initial Social feed must be sports\|crypto\|mentions\|culture/);
});

test("followed profiles rank first without collapsing mixed-domain discovery", () => {
  const ranked = rankSocialFeedForFollowing(SOCIAL_FEED_SCENARIOS.slice(0, SOCIAL_VISIBLE_FEED_LIMIT), ["kai_btc"]);
  assert.equal(ranked[0].id, "feed-crypto", "an eligible entry from a followed profile should become immediately visible first");
  assert.deepEqual(ranked.map(({ domain }) => domain).sort(), ["crypto", "culture", "mentions", "sports"]);
  assert.deepEqual(rankSocialFeedForFollowing(SOCIAL_FEED_SCENARIOS, []).map(({ id }) => id), SOCIAL_FEED_SCENARIOS.slice(0, SOCIAL_VISIBLE_FEED_LIMIT).map(({ id }) => id));
});

test("the visible-feed pipeline applies launch phase, eligibility, retirement, ranking, and domain diversity", () => {
  const phaseTwelve = selectVisibleSocialFeed({
    scenarios: SOCIAL_FEED_SCENARIOS,
    following: ["combopapi", "northstar"],
    phase: 12,
  });
  assert.deepEqual(phaseTwelve.map(({ domain }) => domain).sort(), ["culture", "mentions", "sports", "sports"]);
  assert.ok(!phaseTwelve.some(({ domain }) => domain === "crypto"));
  assert.ok(phaseTwelve.every(({ introducedInPhase }) => introducedInPhase <= 12));
  assert.ok(!phaseTwelve.some(({ id }) => ["feed-sga", "feed-jokic", "feed-mcdavid"].includes(id)));

  const afterRefresh = selectVisibleSocialFeed({
    scenarios: SOCIAL_FEED_SCENARIOS,
    following: SOCIAL_DEFAULT_FOLLOWING,
    phase: 12,
    retiredEntryIds: new Set(["feed-mahomes"]),
  });
  assert.equal(afterRefresh.length, SOCIAL_VISIBLE_FEED_LIMIT, "refresh must replace the retired card rather than shrink the V1 feed");
  assert.ok(!afterRefresh.some(({ domain }) => domain === "crypto"));
  assert.ok(afterRefresh.every(({ introducedInPhase }) => introducedInPhase <= 12));

  const phaseNineteen = selectVisibleSocialFeed({
    scenarios: SOCIAL_FEED_SCENARIOS,
    following: ["combopapi"],
    phase: 19,
  });
  assert.equal(phaseNineteen[0].id, "feed-sga");

  const failedEligibility = selectVisibleSocialFeed({
    scenarios: SOCIAL_FEED_SCENARIOS,
    following: [],
    phase: 12,
    isEligible: (entry) => entry.id !== "feed-mentions",
  });
  assert.ok(!failedEligibility.some(({ id }) => id === "feed-mentions"));
});

test("Social normalizes market domains before eligibility and diversity checks", () => {
  assert.equal(socialDomainForSelection(undefined), "sports");
  assert.equal(socialDomainForSelection("crypto"), "crypto");
  assert.equal(socialDomainForSelection("mention"), "mentions");
  assert.equal(socialDomainForSelection("culture"), "culture");
  assert.match(page, /function communityEntryIsEligible[\s\S]*?socialDomainForSelection\(leg\.feed\?\.domain\)/);
  assert.match(page, /function communityEntryDomain[\s\S]*?socialDomainForSelection\(leg\.feed\?\.domain\)/);
  assert.match(contract, /internal domain `mention`[\s\S]*?registry domain `mentions`/);
});

test("Followers and Following remain explicit, distinct, and deterministic", () => {
  assert.deepEqual(Object.keys(SOCIAL_CONNECTIONS_BY_HANDLE).sort(), [...SOCIAL_PROFILE_HANDLES].sort());
  for (const handle of SOCIAL_PROFILE_HANDLES) {
    const connections = socialConnectionsFor(handle);
    assert.notDeepEqual(connections.followers, connections.following, `${handle} must not show the same people in opposite lists`);
  }
  assert.notDeepEqual(socialConnectionsFor("northstar").followers, socialConnectionsFor("northstar").following);
  assert.deepEqual(socialConnectionsFor("generated_person_42"), socialConnectionsFor("generated_person_42"));
  assert.notDeepEqual(socialConnectionsFor("generated_person_42").followers, socialConnectionsFor("generated_person_42").following);
  assert.equal(SOCIAL_SELF_HANDLE, "gambloor");
  assert.deepEqual(SOCIAL_DEFAULT_FOLLOWING, SOCIAL_CONNECTIONS_BY_HANDLE[SOCIAL_SELF_HANDLE].following);
  assert.match(page, /following: SOCIAL_DEFAULT_FOLLOWING\.length/);
  assert.match(page, /const DEFAULT_FOLLOWING = SOCIAL_DEFAULT_FOLLOWING/);
  assert.equal(socialFollowerCount(842, "bobcombos", SOCIAL_DEFAULT_FOLLOWING), 842);
  assert.equal(socialFollowerCount(842, "bobcombos", SOCIAL_DEFAULT_FOLLOWING.filter((handle) => handle !== "bobcombos")), 841);
  assert.equal(socialFollowerCount(1080, "kai_btc", [...SOCIAL_DEFAULT_FOLLOWING, "kai_btc"]), 1081);
  assert.match(page, /const followerTotal = isSelf[\s\S]*?socialFollowerCount/);
  assert.match(page, /Followers <span>\{formatSocialCount\(followerTotal\)\}/);
});

test("Social auth restoration and connection empty states remain truthful", () => {
  assert.match(page, /const signInDemo = \(\) => \{[\s\S]*?if \(sportsDemoAuthState === "logged-out"\) setFollowing\(DEFAULT_FOLLOWING\)/);
  assert.match(page, /if \(state === "logged-in"\) signInDemo\(\)/);
  assert.match(page, /const emptyConnectionsCopy = tab === "followers"/);
  assert.match(page, /You don’t have any followers yet\./);
  assert.match(page, /\$\{profile\.name\} isn’t following anyone yet\./);
  assert.match(contract, /Community card headers above the 720px compact breakpoint/);
  assert.match(contract, /At compact widths the card gives its constrained header to identity and Share; identity opens the public profile, which owns the Follow action/);
  assert.match(contract, /signing back in rehydrates this canonical seed/);
  assert.match(contract, /Relative timestamps are deterministic fixture strings/);
});

test("Phase 12 timing, announcements, profile route, and modal focus are contracted", () => {
  assert.equal(SOCIAL_DEMO_REVALIDATION_MS, 10_000);
  assert.match(contract, new RegExp(SOCIAL_REFRESH_START_MESSAGE.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
  assert.match(contract, new RegExp(SOCIAL_REFRESH_COMPLETE_MESSAGE));
  assert.match(contract, /socialHeader=1/);
  assert.match(contract, /moves focus into the dialog/);
  assert.match(contract, /Forward and reverse Tab remain inside/);
  assert.match(contract, /restores focus to the exact connected invoking control/);
  assert.match(contract, /Showing the first N of total/);
  assert.match(contract, /role="list"/);
  assert.match(contract, /Follow back/);
  assert.deepEqual(SOCIAL_REACTION_EMOJI, ["🔥", "💀", "💯", "😂", "🚀", "👍"]);
  assert.equal(SOCIAL_MAX_UNIQUE_REACTIONS, 5);
  assert.match(contract, /exactly 🔥, 💀, 💯, 😂, 🚀, and 👍/);
  assert.match(contract, /no more than five active unique reactions/);
  assert.match(contract, /plus-style \*\*Add reaction\*\* control and its picker are not rendered/);

  assert.match(page, /SOCIAL_FEED_SCENARIOS/);
  assert.match(page, /function rankedCommunityFeed/);
  assert.match(page, /selectVisibleSocialFeed/);
  assert.match(page, /phase,\s*retiredEntryIds,\s*isEligible: communityEntryIsEligible/);
  assert.match(page, /function rankedCommunityFeed[\s\S]*?following,[\s\S]*?phase,[\s\S]*?retiredEntryIds/);
  assert.match(contract, /stable-ranks followed profiles first/);
  assert.match(contract, /Following or unfollowing updates the card control immediately without removing or reranking cards already visible in the session/);
  assert.match(page, /const entryModalFocus = useBottomSheetFocus<HTMLElement>\(entryModalOpen/);
  assert.match(page, /ref=\{entryModalFocus\.ref\} tabIndex=\{-1\} onKeyDown=\{entryModalFocus\.onKeyDown\} className="winnerEntryModal communityEntryModal"/);
  assert.match(page, /const dialogFocus = useBottomSheetFocus<HTMLElement>\(true, onClose, \{ lockPageScroll \}\)/);
  assert.match(page, /ref=\{dialogFocus\.ref\} tabIndex=\{-1\} onKeyDown=\{dialogFocus\.onKeyDown\} className="socialConnections__dialog"/);
  assert.match(page, /const visibleCountLabel = `\$\{tab === "followers" \? "Followers" : "Following"\}, showing \$\{visiblePeople\.length\} of \$\{count\}`/);
  assert.match(page, /className="socialConnections__list" role="list" aria-label=\{visibleCountLabel\}/);
  assert.match(page, /className="socialConnections__row" role="listitem"/);
  assert.match(page, /className="socialConnections__panel" role="tabpanel" aria-labelledby=\{tabId\}/);
  assert.match(page, /event\.key === "ArrowRight"[\s\S]*?event\.key === "ArrowLeft"[\s\S]*?event\.key === "Home"[\s\S]*?event\.key === "End"/);
  assert.match(contract, /Production Follow\/Unfollow should optimistically update every mounted surface/);
  assert.match(contract, /Phase 12 is \*\*Ready for engineering handoff\*\*/);
});

test("Community creator fees require an exact one-source Tail or Fade with positive profit", () => {
  const exactTail = creatorFeeEntry({ wager: 19 });
  const exactFade = creatorFeeEntry({
    id: "winning-fade-1",
    attributionMode: "fade",
    wager: 83.2,
    submittedPicks: [
      { sourcePickId: "pick-a", relationship: "opposite" },
      { sourcePickId: "pick-b", relationship: "opposite" },
      { sourcePickId: "pick-c", relationship: "opposite" },
    ],
  });

  assert.equal(qualifiesForCommunityCreatorFee(exactTail), true, "an exact Tail remains attributed when its wager changes");
  assert.equal(qualifiesForCommunityCreatorFee(exactFade), true, "an exact Fade remains attributed when its wager changes");
  assert.equal(COMMUNITY_CREATOR_FEE_RATE, 0.025);
  assert.equal(communityCreatorFeeFor(exactTail), 3.09, "2.5% of gross payout must round to currency precision");
  assert.equal(communityWinnerNetPayoutFor(exactTail), 120.36, "the rounded creator fee must be deducted from the winner's gross payout");

  const editedEntry = creatorFeeEntry({ submittedPicks: [...creatorFeeEntry().submittedPicks, { sourcePickId: "pick-d", relationship: "same" }] });
  const restoredExactEntry = { ...editedEntry, submittedPicks: creatorFeeEntry().submittedPicks };
  assert.equal(qualifiesForCommunityCreatorFee(editedEntry), false, "a currently edited composition must not qualify");
  assert.equal(qualifiesForCommunityCreatorFee(restoredExactEntry), true, "eligibility follows the exact submitted composition, so removing the extra pick before submission restores the one-to-one match");

  for (const [label, entry] of [
    ["losing entry", creatorFeeEntry({ grossPayout: 0 })],
    ["break-even entry", creatorFeeEntry({ wager: 123.45, grossPayout: 123.45 })],
    ["non-finite wager", creatorFeeEntry({ wager: Number.NaN })],
    ["non-finite payout", creatorFeeEntry({ grossPayout: Number.POSITIVE_INFINITY })],
    ["zero wager", creatorFeeEntry({ wager: 0 })],
    ["negative wager", creatorFeeEntry({ wager: -1 })],
    ["missing winning entry id", creatorFeeEntry({ id: "" })],
    ["missing creator", creatorFeeEntry({ creatorHandle: "" })],
    ["missing winner", creatorFeeEntry({ winnerHandle: "" })],
    ["missing winner display name", creatorFeeEntry({ winnerDisplayName: "" })],
    ["invalid attribution action", creatorFeeEntry({ attributionMode: "copy" })],
    ["manually reconstructed entry", creatorFeeEntry({ sourceEntryIds: [] })],
    ["empty source entry id", creatorFeeEntry({ sourceEntryIds: [""] })],
    ["missing source entry label", creatorFeeEntry({ sourceEntryLabel: "" })],
    ["missing source entry transaction reference", creatorFeeEntry({ sourceEntryReference: "" })],
    ["multiple source entries", creatorFeeEntry({ sourceEntryIds: ["community-entry-1", "community-entry-2"] })],
    ["added pick", creatorFeeEntry({ submittedPicks: [
      { sourcePickId: "pick-a", relationship: "same" },
      { sourcePickId: "pick-b", relationship: "same" },
      { sourcePickId: "pick-c", relationship: "same" },
      { sourcePickId: "pick-d", relationship: "same" },
    ] })],
    ["missing pick", creatorFeeEntry({ submittedPicks: [
      { sourcePickId: "pick-a", relationship: "same" },
      { sourcePickId: "pick-b", relationship: "same" },
    ] })],
    ["duplicate source pick", creatorFeeEntry({ sourcePickIds: ["pick-a", "pick-a", "pick-c"] })],
    ["duplicate submitted pick", creatorFeeEntry({ submittedPicks: [
      { sourcePickId: "pick-a", relationship: "same" },
      { sourcePickId: "pick-a", relationship: "same" },
      { sourcePickId: "pick-c", relationship: "same" },
    ] })],
    ["Tail with a mixed relationship", creatorFeeEntry({ submittedPicks: [
      { sourcePickId: "pick-a", relationship: "same" },
      { sourcePickId: "pick-b", relationship: "opposite" },
      { sourcePickId: "pick-c", relationship: "same" },
    ] })],
    ["Fade with a mixed relationship", creatorFeeEntry({
      attributionMode: "fade",
      submittedPicks: [
        { sourcePickId: "pick-a", relationship: "opposite" },
        { sourcePickId: "pick-b", relationship: "same" },
        { sourcePickId: "pick-c", relationship: "opposite" },
      ],
    })],
  ]) {
    assert.equal(qualifiesForCommunityCreatorFee(entry), false, `${label} must not earn a creator fee`);
    assert.equal(communityCreatorFeeFor(entry), 0, `${label} must not deduct a creator fee from payout`);
  }
});

test("creator-fee events preserve repeat wins and notifications aggregate only by creator, source entry, and action", () => {
  const entries = [
    creatorFeeEntry({ id: "repeat-tail-1", grossPayout: 100 }),
    creatorFeeEntry({ id: "repeat-tail-2", grossPayout: 200, timestamp: "2026-08-28T15:02:00.000Z" }),
    creatorFeeEntry({
      id: "repeat-fade-1",
      attributionMode: "fade",
      submittedPicks: [
        { sourcePickId: "pick-a", relationship: "opposite" },
        { sourcePickId: "pick-b", relationship: "opposite" },
        { sourcePickId: "pick-c", relationship: "opposite" },
      ],
    }),
    creatorFeeEntry({ id: "other-source-tail", sourceEntryIds: ["community-entry-2"], sourceEntryLabel: "Other 3-pick entry" }),
    creatorFeeEntry({ id: "other-creator-tail", creatorHandle: "creator_two" }),
    creatorFeeEntry({ id: "losing-tail", grossPayout: 0 }),
  ];

  const events = communityCreatorFeeEvents(entries);
  assert.deepEqual(events.map(({ id }) => id), ["repeat-tail-1", "repeat-tail-2", "repeat-fade-1", "other-source-tail", "other-creator-tail"]);
  assert.deepEqual(
    events.filter(({ winnerHandle }) => winnerHandle === "repeat_winner").map(({ id }) => id),
    ["repeat-tail-1", "repeat-tail-2", "repeat-fade-1", "other-source-tail", "other-creator-tail"],
    "every winning entry must remain a separate fee event even when the same person wins repeatedly",
  );

  const notifications = aggregateCommunityCreatorFeeNotifications(events);
  assert.equal(notifications.length, 4);

  const repeatedTail = notifications.find((notification) => notification.creatorHandle === "creator_one"
    && notification.sourceEntryId === "community-entry-1"
    && notification.attributionMode === "tail");
  assert.ok(repeatedTail);
  assert.equal(repeatedTail.winningEntryCount, 2, "notification counts winning entries rather than unique winners");
  assert.equal(repeatedTail.uniqueWinnerCount, 1, "notification copy counts unique people without changing per-entry fee accounting");
  assert.equal(repeatedTail.totalCreatorFee, 7.5);
  assert.equal(repeatedTail.leadWinnerDisplayName, "Repeat Winner");

  assert.equal(notifications.filter((notification) => notification.creatorHandle === "creator_one" && notification.sourceEntryId === "community-entry-1").length, 2, "Tail and Fade must remain separate notification groups");
  assert.equal(notifications.filter((notification) => notification.creatorHandle === "creator_one" && notification.attributionMode === "tail").length, 2, "different source entries must remain separate notification groups");
  assert.equal(notifications.filter((notification) => notification.sourceEntryId === "community-entry-1" && notification.attributionMode === "tail").length, 2, "different creators must remain separate notification groups");
});

test("creator-fee event generation is idempotent by winning entry id", () => {
  const entry = creatorFeeEntry({ id: "settlement-retry" });
  const duplicate = { ...entry };
  const events = communityCreatorFeeEvents([entry, duplicate]);
  assert.equal(events.length, 1, "a settlement retry for the same entry must not create a second fee event");

  const notifications = aggregateCommunityCreatorFeeNotifications([events[0], { ...events[0] }]);
  assert.equal(notifications.length, 1);
  assert.equal(notifications[0].winningEntryCount, 1, "a duplicate event must not inflate an aggregated notification");
});

test("creator-fee fixtures drive creator notifications and one Markets row per winning entry", () => {
  assert.equal(COMMUNITY_CREATOR_FEE_EVENTS.length, 7, "each qualifying win must remain a distinct creator-fee event");
  assert.equal(new Set(COMMUNITY_CREATOR_FEE_EVENTS.map(({ id }) => id)).size, COMMUNITY_CREATOR_FEE_EVENTS.length);
  assert.equal(COMMUNITY_CREATOR_FEE_NOTIFICATIONS.length, 2, "the fixtures aggregate only the shared Tail wins while keeping Fade separate");

  const tailNotification = COMMUNITY_CREATOR_FEE_NOTIFICATIONS.find(({ attributionMode }) => attributionMode === "tail");
  assert.ok(tailNotification);
  assert.equal(tailNotification.leadWinnerDisplayName, "Bob Combos");
  assert.equal(tailNotification.winningEntryCount, 4);
  assert.equal(tailNotification.uniqueWinnerCount, 4);
  assert.equal(tailNotification.totalCreatorFee, 7.04);

  const fadeNotification = COMMUNITY_CREATOR_FEE_NOTIFICATIONS.find(({ attributionMode }) => attributionMode === "fade");
  assert.ok(fadeNotification);
  assert.equal(fadeNotification.leadWinnerDisplayName, "Line Watcher");
  assert.equal(fadeNotification.winningEntryCount, 3, "the published fixtures must show several people fading one source entry");
  assert.equal(fadeNotification.uniqueWinnerCount, 3);
  assert.equal(fadeNotification.totalCreatorFee, 4.36);

  assert.equal(COMMUNITY_SINGLE_CREATOR_FEE_NOTIFICATIONS.length, 2, "notification documentation must include one single Tail and one single Fade win");
  assert.deepEqual(COMMUNITY_SINGLE_CREATOR_FEE_NOTIFICATIONS.map(({ attributionMode, winningEntryCount }) => [attributionMode, winningEntryCount]), [["tail", 1], ["fade", 1]]);

  assert.match(page, /const COMMUNITY_CREATOR_FEE_TRANSACTIONS:[\s\S]*COMMUNITY_CREATOR_FEE_EVENTS\.map\(\(event\) => \(\{[\s\S]*title: "Creator fee"[\s\S]*amount: event\.creatorFee/, "the creator's ledger must derive one Creator fee row from every fee event");
  const creatorNotification = page.match(/function CreatorFeeNotification[\s\S]*?\n}\n\nfunction NotificationCatchUpSummary/)?.[0] ?? "";
  assert.match(creatorNotification, /"tailed" : "faded"/, "the notification must identify the attribution action");
  assert.match(creatorNotification, /leadWinnerDisplayName\}\$\{additionalPeople > 0[\s\S]*\$\{action\} your entry and won/, "Notification titles must use Display Name + N others tailed or faded your entry and won");
  assert.doesNotMatch(creatorNotification, /At least| led /, "Creator notifications must not hedge an exact count or make the lead winner sound like the source creator");
  assert.doesNotMatch(creatorNotification, /sourceEntryLabel/, "Visible notification copy must omit the source-entry title");
  assert.match(creatorNotification, /resultCopy = `Here’s[\s\S]*rewardCopy/, "Supporting copy must use the approved reward-only fee voice");
  assert.match(creatorNotification, /attributionMode === "tail" \? "on top of your original winnings" : "for your trouble"/, "Tail and Fade rewards must use financially truthful supporting copy");
  assert.match(creatorNotification, /accountNotif__amount/, "the notification must accent the fee earned");
  assert.match(creatorNotification, /<button[\s\S]*onOpen\(notification\)[\s\S]*Open your Portfolio entry details/, "creator-fee notifications must be actionable and name their Portfolio detail destination");
  assert.doesNotMatch(creatorNotification, /🔥/, "creator-fee notification copy must not use a flame emoji");
  assert.match(page, /status: "Earned"/, "Creator fee rows must describe the settled credit as Earned");
  assert.match(page, /creator-fee-community-tail-win-01[\s\S]*creator-fee-community-tail-win-02[\s\S]*creator-fee-community-fade-win-01[\s\S]*creator-fee-community-fade-win-02/, "Markets review must show multiple Tail and Fade earners on their respective source entries");
  assert.match(page, /count=\{3 \+ COMMUNITY_CREATOR_FEE_NOTIFICATIONS\.length\}/, "the catch-up count must include each grouped creator notification");
  assert.match(page, /COMMUNITY_CREATOR_FEE_NOTIFICATIONS\.map\(\(notification\) => <CreatorFeeNotification/, "the account notification tray must render the creator-fee groups");
  assert.match(page, /COMMUNITY_SINGLE_CREATOR_FEE_NOTIFICATIONS\.map\(\(notification\) => <CreatorFeeNotification/, "the component documentation must render single Tail and single Fade examples");
  assert.match(page, /portfolioEntryPanel[\s\S]*&panel=\$\{encodeURIComponent\(portfolioEntryPanel\)\}/, "notification routing must open the relevant source entry in the shipping Portfolio detail surface");
  assert.match(page, /setPortfolioEntryPanel\(notification\.sourceEntryId\)[\s\S]*setActivePage\("Portfolio"\)/, "notification activation must navigate to the creator's own Portfolio");
  assert.match(page, /<dt>Gross payout<\/dt>[\s\S]*<dt>Fee rate<\/dt>/, "creator-fee detail must reconcile its gross-payout basis and rate");
});
