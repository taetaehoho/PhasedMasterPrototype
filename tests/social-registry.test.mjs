import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import {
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
  rankSocialFeedForFollowing,
  selectVisibleSocialFeed,
  socialConnectionsFor,
  socialDomainForSelection,
  socialFollowerCount,
  validateSocialRegistry,
} from "../app/social/registry.ts";

const contract = await readFile(new URL("../docs/handoff/social-scenarios.md", import.meta.url), "utf8");
const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");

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
  assert.equal(SOCIAL_MAX_UNIQUE_REACTIONS, 3);
  assert.match(contract, /exactly 🔥, 💀, 💯, 😂, 🚀, and 👍/);
  assert.match(contract, /no more than three active unique reactions/);
  assert.match(contract, /reaction cluster, add control, and copy action remain on one line/);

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
