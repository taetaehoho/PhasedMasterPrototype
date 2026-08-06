import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile, readdir } from "node:fs/promises";
import test from "node:test";

async function render() {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);

  return worker.fetch(
    new Request("http://localhost/", {
      headers: { accept: "text/html" },
    }),
    {
      ASSETS: {
        fetch: async () => new Response("Not found", { status: 404 }),
      },
    },
    {
      waitUntil() {},
      passThroughOnException() {},
    },
  );
}

function sliceBetween(source, start, end) {
  const startIndex = source.indexOf(start);
  const endIndex = source.indexOf(end, startIndex + start.length);
  assert.ok(startIndex >= 0, `Missing start marker: ${start}`);
  assert.ok(endIndex > startIndex, `Missing end marker after: ${start}`);
  return source.slice(startIndex, endIndex);
}

test("server-renders the Longshot prototype", async () => {
  const response = await render();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);

  const html = await response.text();
  assert.match(html, /<title>Markets • Longshot<\/title>/i);
  assert.match(html, /Primary navigation/);
  assert.match(html, />Home<\/button>/);
  assert.match(html, /Claim deposit match/);
  assert.match(html, /Search leagues, matchups, stats, markets, contests, profiles, and topics/);
  assert.doesNotMatch(html, /Your site is taking shape|Building your site/);
});

test("canonical icon exports exclude Figma canvas scaffolding", async () => {
  const iconDirectory = new URL("../public/assets/icons/", import.meta.url);
  const iconFiles = (await readdir(iconDirectory)).filter((name) => name.startsWith("longshot-icon-") && name.endsWith(".svg"));
  assert.ok(iconFiles.length > 0, "Expected canonical Icon Library exports");

  for (const file of iconFiles) {
    const svg = await readFile(new URL(file, iconDirectory), "utf8");
    assert.doesNotMatch(svg, /<rect width="32" height="32" fill="#1E1E1E"/, `${file} must not include the Figma canvas background`);
    assert.doesNotMatch(svg, /<path d="M-\d+ -\d+C-\d+/, `${file} must not include the Figma page-boundary path`);
  }
});

test("renders Streaks symbols from canonical exported assets", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const portfolio = await readFile(new URL("../public/portfolio/index.html", import.meta.url), "utf8");
  const wordmark = await readFile(new URL("../public/assets/home/streaks-logo.svg", import.meta.url));
  const banner = sliceBetween(page, "function HomeStreaksBanner", "function MatchupOddsSparkline");
  const iconRenderer = sliceBetween(page, "const STREAKS_ICON_ASSETS", "function HomeStreaksBanner");

  assert.match(page, /function StreaksIcon/);
  assert.match(banner, /<img className="homeStreaks__wordmark" src="\/assets\/home\/streaks-logo\.svg" alt="Streaks" \/>/);
  assert.doesNotMatch(banner, />STREAKS</, "The Streaks wordmark must never be recreated as styled text");
  assert.doesNotMatch(portfolio, /assets\/figma\/streaks-logo\.svg/, "Portfolio must use the same canonical wordmark as Home");
  assert.match(portfolio, /\/assets\/home\/streaks-logo\.svg/);
  assert.equal(createHash("sha256").update(wordmark).digest("hex"), "9047fe4967eea691604317aba8376718c95c2609e48b6b7e2938c2a947d217b9", "The canonical supplied Streaks SVG must remain byte-for-byte intact");
  for (const icon of ["arrow", "check", "gift"]) {
    assert.match(banner, new RegExp(`<StreaksIcon name=[{\"]${icon}`), `Streaks banner must render its ${icon} source symbol`);
  }
  assert.match(iconRenderer, /streaks-arrow-right\.svg/);
  assert.match(iconRenderer, /streaks-check\.svg/);
  assert.match(iconRenderer, /streaks-gift\.svg/);
  assert.match(iconRenderer, /streaks-trophy\.svg/);
  assert.match(iconRenderer, /<img\b/);
  assert.doesNotMatch(iconRenderer, /<svg\b|<path\b|const paths/);

  for (const asset of ["streaks-arrow-right.svg", "streaks-check.svg", "streaks-gift.svg", "streaks-trophy.svg"]) {
    await readFile(new URL(`../public/assets/home/${asset}`, import.meta.url));
  }
  await readFile(new URL("../public/assets/home/featured-contests/checks.svg", import.meta.url));
});

test("Streaks restores the source hover interactions", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const styles = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  const banner = sliceBetween(page, "function HomeStreaksBanner", "function MatchupOddsSparkline");

  assert.match(banner, /homeStreaks__slotNumber/);
  assert.match(banner, /homeStreaks__pickTooltip/);
  assert.match(banner, /homeStreaks__rewardTooltip/);
  assert.match(banner, /homeStreaks__halo/);
  for (const reward of ["$5 in bonus cash", "$50 in bonus cash", "$500 in bonus cash", "$25K"]) assert.match(page, new RegExp(reward.replace("$", "\\$")));
  assert.match(styles, /homeStreaks__railPill:not\([\s\S]*?:hover[\s\S]*?homeStreaks__slotNumber/);
  assert.match(styles, /homeStreaks__railMilestone:hover \.homeStreaks__halo[\s\S]*?animation-play-state: running/);
  assert.match(styles, /homeStreaks__railPill--complete:hover \.homeStreaks__pickTooltip/);
});

test("perfect-slate chips use the approved exported double-check icon", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");

  assert.equal((page.match(/<StreaksIcon name="double-check" \/>\$500 perfect slate/g) ?? []).length, 2, "Both featured and directory perfect-slate chips need the double-check icon");
  assert.match(page, /"double-check": "\/assets\/home\/featured-contests\/checks\.svg"/);
  assert.match(css, /\.contestFlag--bonus \.homeStreaks__icon/);
  assert.match(css, /\.homeContestCard__bonus \.homeStreaks__icon/);
});

test("settled contests surface winners in the directory instead of hiding them behind Results", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  const lobby = sliceBetween(page, "function ContestsLobby", "function FeaturedMarketCard");
  const row = sliceBetween(page, "function ContestDirectoryRow", "function ContestsLobby");

  assert.match(row, /contestDirectoryRow__winner/);
  assert.match(row, /data-label="Winner"/);
  assert.match(row, /<ContestDirectoryBadge badge=\{contest\.badge\}/, "Settled rows must keep the contest's canonical badge instead of inventing a winner icon");
  assert.match(lobby, /state === "settled" \? <><span>Winner<\/span><span>Prize pool<\/span><\/> :/);
  assert.match(row, /contest\.state !== "settled" && <span data-label="Entries"/);
  assert.match(row, /contest\.state !== "settled" && <span className=/);
  assert.match(css, /\.contestDirectory--settled \.contestDirectory__columns,[\s\S]*?grid-template-columns: minmax\(420px, 1fr\) minmax\(220px, 320px\) 120px;/);
  assert.match(css, /\.contestDirectoryRow__identity > img,[\s\S]*?\.contestDirectoryBadge \{[\s\S]*?width: 48px;[\s\S]*?height: 48px;/);
  assert.match(css, /\.contestDirectoryRow__winnerAvatar \{[\s\S]*?width: 36px;[\s\S]*?height: 36px;/);
  assert.match(css, /\.contestDirectory--settled \.contestDirectory__columns span:last-child \{[\s\S]*?text-align: left;/);
  assert.match(page, /function ContestDirectoryBadge/);
  const badgeRenderer = sliceBetween(page, "function ContestDirectoryBadge", "type FeaturedContestSet");
  assert.match(badgeRenderer, /<img[^>]+src=\{badge\}[^>]+alt=""/);
  assert.match(badgeRenderer, /contestDirectoryBadge--medallion/);
  assert.doesNotMatch(badgeRenderer, /badge\.endsWith|contestDirectoryBadge--icon/);
  assert.match(page, /badge: "\/assets\/contests\/badge-football\.png"/);
  assert.match(page, /badge: "\/assets\/contests\/badge-golf\.png"/);
  assert.doesNotMatch(badgeRenderer, /<svg\b|<path\b|<circle\b/);
  await readFile(new URL("../public/assets/contests/badge-football.png", import.meta.url));
  await readFile(new URL("../public/assets/contests/badge-golf.png", import.meta.url));
});

test("contest identities use canonical badge artwork across Search, Contests, and Portfolio", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const portfolio = await readFile(new URL("../public/portfolio/index.html", import.meta.url), "utf8");
  const searchAssets = sliceBetween(page, "const SEARCH_CONTEST_ASSET", "function searchResultIcon");

  for (const [id, asset] of [
    ["search-streaks", "/assets/home/streaks-trophy.svg"],
    ["search-daily-btc", "/portfolio/assets/figma/topic-btcguess.png"],
    ["search-survivor", "/assets/contests/badge-survivor-holo.png"],
    ["search-roster", "/assets/home/featured-contests/badge-roster-nba.png"],
  ]) {
    assert.match(searchAssets, new RegExp(`"${id}": "${asset.replaceAll("/", "\\/").replace(".", "\\.")}"`), `${id} must use its real contest artwork`);
  }
  assert.match(page, /Contest result \$\{result\.id\} is missing its canonical badge asset/, "Unknown contests must fail loudly instead of receiving a fabricated glyph");

  for (const asset of [
    "/assets/home/featured-contests/badge-roster-nba.png",
    "/assets/contests/badge-x.png",
    "/assets/contests/badge-football.png",
    "/assets/contests/badge-golf.png",
  ]) {
    assert.match(portfolio, new RegExp(asset.replaceAll("/", "\\/").replace(".", "\\.")), `${asset} must be represented in Portfolio`);
    await readFile(new URL(`../public${asset}`, import.meta.url));
  }
  assert.doesNotMatch(portfolio, /pbrandTile|topictile|topic-roster-nba\.png|FootballHelmet\.svg|FlagPennant\.svg/, "Portfolio must not reconstruct contest badges from glyphs or legacy placeholders");
});

test("the Live contest tab does not repeat Live in every row", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  const lobby = sliceBetween(page, "function ContestsLobby", "function FeaturedMarketCard");
  const row = sliceBetween(page, "function ContestDirectoryRow", "function ContestsLobby");

  assert.match(lobby, /state === "open" && <span>Locks in<\/span>/);
  assert.match(row, /contest\.state === "open" && <span data-label="Locks in"/);
  assert.doesNotMatch(row, /contestDirectoryRow__live|state === "live" \? "Status"/);
  assert.doesNotMatch(page, /entered: "Still alive"/, "Survivor progress belongs in supporting copy, not a non-canonical chip");
  assert.match(css, /\.contestDirectory--live \.contestDirectoryRow \{\s*grid-template-columns: minmax\(320px, 1fr\) 90px 110px 90px 94px;/);
});

test("contest directory tabs and columns have no leading hairline", async () => {
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  assert.doesNotMatch(css, /\.contestDirectory__rows\s*\{[^}]*border-top:/, "The directory must begin with content, not a divider below its tabs and column labels");
  assert.match(css, /\.contestDirectoryRow\s*\{[\s\S]*?border-bottom: 1px solid var\(--divider\);/, "Separators between actual contest rows must remain");
});

test("contest entry chips stay grouped with the contest identity", async () => {
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  const flagsStart = css.indexOf(".contestDirectoryRow__flags {");
  assert.notEqual(flagsStart, -1);
  const flags = css.slice(flagsStart, css.indexOf("}", flagsStart) + 1);
  assert.match(flags, /margin-left: var\(--space-8\);/);
  assert.match(flags, /margin-right: auto;/);
  assert.doesNotMatch(flags, /margin-left: auto;/);
});

test("keeps every phase component page wired to in-context renderers", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const specimen = sliceBetween(page, "function PhaseComponentSpecimen", "function RecentSportsWins");

  for (const phase of [1, 2, 4, 5, 6, 7, 9, 11, 12, 13, 14]) {
    assert.match(specimen, new RegExp(`phase === ${phase} \\?`), `Phase ${phase} must own an explicit component branch`);
  }
  assert.match(specimen, /phase === 3 \? nflComponents/);
  assert.match(specimen, /\[8, 10\]\.includes\(phase\) \? leagueDeltaComponents/, "NHL and NBA must use a delta-only component contract");

  const expectedByPhase = new Map([
    [1, ["HomeStreaksBanner", "PhaseContestFeaturedSpecimen", "PhaseContestDirectoryRowSpecimen"]],
    [2, ["PhaseReferralSpecimen"]],
    [4, ["PhaseSportsWinnerCardSpecimen"]],
    [5, ["PhaseContestFeaturedSpecimen", "PhaseHomeComboSpecimen", "PhaseHomeMatchupSpecimen", "PhaseSportsWinnerCardSpecimen", "HomeDepositOffer", "PhaseCryptoChartSpecimen", "PhaseFeaturedMarketCardSpecimen", "HomeReferralBanner", "PhaseHomeLeaderboardRowSpecimen"]],
    [6, ["PhaseSettingsProfileSpecimen", "PhaseSettingsConnectedAccountSpecimen", "PhaseSettingsNotificationSpecimen", "PhaseSettingsAccountFieldSpecimen", "PhaseSettingsHandleDialogSpecimen"]],
    [7, ["PhaseMarketCardSpecimen", "PhaseMarketHeaderSpecimen", "PhaseMarketChartSpecimen", "PhaseMarketContractRowSpecimen", "PhaseMarketInfoSpecimen", "PhaseRelatedMarketSpecimen", "PhaseTradeTicketSpecimen"]],
    [9, ["PhasePortfolioFollowSpecimen", "PhaseCommunityPickCardSpecimen", "PhaseCommunityEmptySpecimen"]],
    [11, ["PhaseMarketCardSpecimen", "PhaseMarketHeaderSpecimen", "PhaseMarketChartSpecimen", "PhaseMarketContractRowSpecimen", "PhaseMarketInfoSpecimen", "PhaseRelatedMarketSpecimen", "PhaseTradeTicketSpecimen"]],
    [12, ["PhaseSearchFieldSpecimen", "PhaseSearchRowsSpecimen", "GlobalSearchEmptyState"]],
    [13, ["PhaseSearchRowsSpecimen", "PhaseTeamSearchSpecimen", "PhasePlayerIdentitySpecimen", "PhasePlayerMatchupSpecimen", "PhasePlayerPropsSpecimen", "PhaseAggregateSearchHeaderSpecimen", "PhaseAggregateSearchGroupSpecimen", "PhaseAggregateSearchEmptySpecimen"]],
    [14, ["PhasePickBackUpContestSpecimen", "PhasePickBackUpPositionSpecimen", "PhasePickBackUpSportsSpecimen"]],
  ]);

  const phaseOrder = [1, 2, 4, 5, 6, 7, 9, 11, 12, 13, 14];
  phaseOrder.forEach((phase, index) => {
    const start = phase === 1 ? "const content = phase === 1 ? <>" : `: phase === ${phase} ? <>`;
    const nextPhase = phaseOrder[index + 1];
    const end = nextPhase ? `: phase === ${nextPhase} ? <>` : ": null;";
    const branch = sliceBetween(specimen, start, end);
    for (const renderer of expectedByPhase.get(phase) ?? []) {
      assert.match(branch, new RegExp(`<${renderer}\\b`), `Phase ${phase} must render ${renderer}`);
    }
  });

  const legacyReplicaClasses = [
    "phaseStreakPreview", "phaseContestPreview", "phaseInviteRow", "phaseWinnerCard",
    "phaseProfileRow", "phaseCommunityStack", "phaseSearchRow", "phaseActivity",
    "phaseSettings", "phaseCollectionCard", "phaseMarketDetail",
  ];
  for (const className of legacyReplicaClasses) {
    assert.doesNotMatch(specimen, new RegExp(className), `Component pages must not retain the parallel .${className} renderer`);
  }

  for (const pageAssembler of ["ContestsLobby", "SportsLeaguePreview", "HomeFeaturedContests", "HomeMarketsFeature", "HomeLeaderboard", "SettingsPage", "MarketCollectionLobby"]) {
    assert.doesNotMatch(specimen, new RegExp(`<${pageAssembler}\\b`), `Component tabs must not render the assembled ${pageAssembler} surface`);
  }
});

test("shared ownership prevents the Phase 2 and Home matchup regressions", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const accountPanel = sliceBetween(page, "function AccountPanel", "function HomeOverview");
  const referralSpecimen = sliceBetween(page, "function PhaseReferralSpecimen", "function PhaseContestDirectoryRowSpecimen");
  assert.match(accountPanel, /<AccountReferralRow inviteCount=\{inviteCount\}/);
  assert.match(referralSpecimen, /<AccountReferralRow inviteCount=\{inviteCount\}/);

  const homeOverview = sliceBetween(page, "function HomeOverview", "function AssetChip");
  const leaguePreview = sliceBetween(page, "function SportsLeaguePreview", "function HomeMatchupCard");
  assert.match(homeOverview, /<SportsLeaguePreview\b/);
  assert.doesNotMatch(homeOverview, /<article className="homeMatchupCard"/, "Home must not maintain a second matchup-card implementation");
  assert.match(leaguePreview, /<HomeMatchupCard\b/);

  const appShell = sliceBetween(page, "export default function Home", "function DemoPhaseSpecimen");
  assert.match(appShell, /<GlobalSearchField\b/);
  assert.match(appShell, /<GlobalSearchEmptyState\b/);
  assert.doesNotMatch(appShell, /<div className="globalSearchField"/, "The app shell must not maintain a second search-field implementation");

  const phaseFour = sliceBetween(page, ": phase === 4 ? <>", ": phase === 5 ? <>");
  const recentSportsWins = sliceBetween(page, "function RecentSportsWins", "function PlayerHotStreaks");
  assert.match(phaseFour, /<PhaseSportsWinnerCardSpecimen variant="combo"/);
  assert.match(phaseFour, /<PhaseSportsWinnerCardSpecimen variant="single"/);
  assert.doesNotMatch(phaseFour, /<RecentSportsWins\b/, "Phase 4 components must show card variants, not the assembled carousel");
  assert.match(recentSportsWins, /<SportsWinnerCard\b/, "The in-context section must assemble the shared winner card");
});

test("styles every phase-specific specimen class", async () => {
  const [page, css] = await Promise.all([
    readFile(new URL("../app/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/globals.css", import.meta.url), "utf8"),
  ]);
  const specimen = sliceBetween(page, "function PhaseComponentSpecimen", "function RecentSportsWins");
  const classNames = [...specimen.matchAll(/className="([^"]+)"/g)]
    .flatMap((match) => match[1].split(/\s+/))
    .filter((className) => className.startsWith("phase"));

  for (const className of new Set(classNames)) {
    assert.ok(css.includes(`.${className}`), `Missing specimen styles for .${className}`);
  }
});

test("component specimens use a single-card tab browser", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const specimen = sliceBetween(page, "function PhaseComponentSpecimen", "function RecentSportsWins");

  assert.match(specimen, /role="tablist"/);
  assert.match(specimen, /role="tab"/);
  assert.match(specimen, /role="tabpanel"/);
  assert.match(specimen, /flattenPhaseComponentNodes\(content\)/);
  assert.match(specimen, /componentCards\[selectedComponentIndex\]/);
  assert.match(specimen, /Previous component/);
  assert.match(specimen, /Next component/);
  assert.doesNotMatch(specimen, /phaseSpecimen__grid phaseSpecimen__grid--components">\{content\}/);
});

test("analytics and metrics tabs begin with phase 2", async () => {
  const [page, css, manifest] = await Promise.all([
    readFile(new URL("../app/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/globals.css", import.meta.url), "utf8"),
    readFile(new URL("../docs/component-state-manifest.md", import.meta.url), "utf8"),
  ]);
  const analytics = sliceBetween(page, "const PHASE_ANALYTICS", "const FINAL_DEMO_PHASE");
  const analyticsCard = sliceBetween(page, "function PhaseAnalyticsCard", "function PhaseComponentSpecimen");
  const specimen = sliceBetween(page, "function PhaseComponentSpecimen", "function RecentSportsWins");

  for (let phase = 2; phase <= 14; phase += 1) {
    assert.match(analytics, new RegExp(`\\n  ${phase}: \\{`), `Phase ${phase} must define analytics recommendations`);
  }
  assert.doesNotMatch(analytics, /\n  1: \{/, "Phase 1 does not need an analytics review card");
  for (const section of ["Recommended events", "Success metrics", "Guardrails"]) {
    assert.match(analyticsCard, new RegExp(section));
  }
  assert.doesNotMatch(analyticsCard, /Required properties|phaseAnalyticsChips/, "Analytics guidance should not prescribe an implementation property schema");
  assert.match(specimen, /PHASE_ANALYTICS\[phase\]/);
  assert.match(specimen, /<PhaseAnalyticsCard\b/);
  assert.match(specimen, /card\.type === PhaseAnalyticsCard/);
  assert.match(analytics, /sports_matchup_impression/);
  assert.match(analytics, /referral_signup_completed/);
  assert.match(analytics, /community_pick_copied/);
  assert.match(analytics, /search_zero_results_viewed/);
  assert.match(analytics, /pickup_submission_completed/);
  assert.match(analytics, /Do not send raw query text or PII/);
  assert.match(analytics, /Do not send raw query text, names, handles, or PII/);
  assert.match(css, /\.phaseAnalyticsEvent code \{[^}]*font-size: 12px;/s);
  assert.match(css, /\.phaseAnalyticsLayout \{[^}]*grid-template-columns:/s);
  assert.match(manifest, /Analytics & metrics tabs begin with Phase 2/);
});

test("component specimen hosts preserve their in-context widths", async () => {
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  assert.match(css, /\.phaseSpecimen__grid--components > article\.phaseComponentCard--actual \{[^}]*padding: 0;[^}]*border: 0;[^}]*background: transparent;/s, "Component specimens must sit directly on the page canvas instead of inside a second card surface");
  assert.match(css, /\.phaseActualComponent--combo \{[^}]*max-width: 477px/s);
  assert.match(css, /\.phaseActualComponent--slip \{[^}]*max-width: 360px/s);
  assert.match(css, /\.phaseActualComponent--entry \{[^}]*max-width: 360px/s);
  assert.match(css, /\.phaseActualComponent--account \{[^}]*max-width: 388px/s);
  assert.match(css, /\.phaseActualComponent--search \{[^}]*max-width: 720px/s);
  assert.match(css, /\.phaseActualComponent--advanced-search \{[^}]*max-width: 848px/s);
  assert.match(css, /\.phaseActualComponent--winner-card \{[^}]*max-width: 403px/s);
  assert.match(css, /\.phaseActualComponent--crypto-chart \{[^}]*max-width: 862px/s);
  assert.match(css, /\.phaseActualComponent--featured-market-card \{[^}]*max-width: 354px;[^}]*height: 292px/s);
  assert.match(css, /\.phaseActualComponent--settings \{[^}]*max-width: 760px/s);
  assert.match(css, /\.phaseActualComponent--settings-dialog \{[^}]*max-width: 440px/s);
  assert.match(css, /\.phaseActualComponent--market-card \{[^}]*max-width: 403px/s);
  assert.match(css, /\.phaseActualComponent--pickup-card \{[^}]*max-width: 403px/s);
  assert.match(css, /\.phaseActualComponent--community-card \{[^}]*max-width: 610px/s);
  assert.match(css, /\.phaseActualComponent--market-main \{[^}]*max-width: 848px/s);
  assert.match(css, /\.phaseActualComponent--trade-ticket \{[^}]*max-width: 360px/s);
  assert.match(css, /\.phaseActualComponent--portfolio-follow \{[^}]*max-width: 1240px/s);
  assert.match(css, /\.phaseScoreboardSpecimen \{[^}]*max-width: 848px/s);
  assert.doesNotMatch(css, /\.phaseActualComponent--page > \.settingsContent,[\s\S]*?max-width: none/);
});

test("Home sports component tabs isolate the same combo and matchup molecules used by the in-context section", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const preview = sliceBetween(page, "function SportsLeaguePreview", "function HomeMatchupCard");
  const specimen = sliceBetween(page, "function PhaseHomeComboSpecimen", "function PhaseCommunityPickCardSpecimen");

  assert.match(preview, /featuredPrebuilt === undefined \? PREBUILTS\[league\]\?\.\[0\] : featuredPrebuilt/);
  assert.match(preview, /homeSportsGrid--no-parlay/);
  assert.match(preview, /homeSportsGrid--single-matchup/);
  assert.match(preview, /homeMatchupRail--single/);
  assert.match(specimen, /<HomeComboCard\b/);
  assert.match(specimen, /<HomeMatchupCard\b/);
  assert.doesNotMatch(specimen, /<SportsLeaguePreview\b/, "Components must not recreate the assembled league section");
});

test("Home market components separate the chart and individual card variants", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const phaseFive = sliceBetween(page, ": phase === 5 ? <>", ": phase === 6 ? <>");
  const rail = sliceBetween(page, "function FeaturedMarketRail", "// ─── Social layer");

  assert.match(phaseFive, /<PhaseCryptoChartSpecimen\b/);
  assert.match(phaseFive, /<PhaseFeaturedMarketCardSpecimen variant="multi"/);
  assert.match(phaseFive, /<PhaseFeaturedMarketCardSpecimen variant="binary"/);
  assert.doesNotMatch(phaseFive, /<HomeMarketsFeature\b/, "The component page must not show the assembled Home markets section");
  assert.match(rail, /<FeaturedMarketCard\b/, "The in-context rail must assemble the shared market card renderer");
});

test("Settings components are catalogued individually and assembled by the page", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const settingsPage = sliceBetween(page, "function SettingsPage", "// Account side panel");
  const phaseSix = sliceBetween(page, ": phase === 6 ? <>", ": phase === 7 ? <>");
  const sharedSettingsComponents = ["SettingsProfileCard", "SettingsConnectedAccountRow", "SettingsNotificationRow", "SettingsAccountField", "SettingsHandleDialog"];

  for (const component of sharedSettingsComponents) {
    assert.match(settingsPage, new RegExp(`<${component}\\b`), `SettingsPage must assemble ${component}`);
  }
  assert.doesNotMatch(phaseSix, /<SettingsPage\b/, "The Settings component page must not recreate the full destination");
  for (const label of ["Profile editor", "Connected account row", "Notification preference row", "Read-only account field", "Copyable account field", "Change-handle dialog"]) {
    assert.match(phaseSix, new RegExp(label));
  }

  const profileSpecimen = sliceBetween(page, "function PhaseSettingsProfileSpecimen", "function PhaseSettingsConnectedAccountSpecimen");
  const connectedSpecimen = sliceBetween(page, "function PhaseSettingsConnectedAccountSpecimen", "function PhaseSettingsNotificationSpecimen");
  const dialogSpecimen = sliceBetween(page, "function PhaseSettingsHandleDialogSpecimen", "function PhaseCommunityPickCardSpecimen");
  for (const state of ["default", "edited", "invalid", "saved"]) assert.match(profileSpecimen, new RegExp(`"${state}"`));
  for (const state of ["disconnected", "connecting", "connected"]) assert.match(connectedSpecimen, new RegExp(`"${state}"`));
  for (const state of ["default", "invalid", "valid"]) assert.match(dialogSpecimen, new RegExp(`"${state}"`));
});

test("Mention and culture phases catalogue molecules instead of recreating destinations", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const phaseSeven = sliceBetween(page, ": phase === 7 ? <>", ": phase === 9 ? <>");
  const phaseEleven = sliceBetween(page, ": phase === 11 ? <>", ": phase === 12 ? <>");
  const collection = sliceBetween(page, "function MarketCollectionLobby", "function buildOddsHistory");
  const detail = sliceBetween(page, "function GenericMarketDetail", "function TradeTicket");

  for (const branch of [phaseSeven, phaseEleven]) {
    assert.doesNotMatch(branch, /<MarketCollectionLobby\b|<GenericMarketDetail\b/, "Component phases must not render full market destinations");
    for (const component of ["PhaseMarketCardSpecimen", "PhaseMarketHeaderSpecimen", "PhaseMarketChartSpecimen", "PhaseMarketContractRowSpecimen", "PhaseMarketInfoSpecimen", "PhaseRelatedMarketSpecimen", "PhaseTradeTicketSpecimen"]) {
      assert.match(branch, new RegExp(`<${component}\\b`));
    }
  }
  assert.match(collection, /<MentionMarketCard\b/);
  assert.match(collection, /<CollectionMarketCard\b/);
  for (const component of ["MarketDetailHeader", "MarketContractRow", "MarketInfoPanel", "RelatedMarketRow"]) {
    assert.match(detail, new RegExp(`<${component}\\b`), `GenericMarketDetail must assemble ${component}`);
  }

  const headerSpecimen = sliceBetween(page, "function PhaseMarketHeaderSpecimen", "function PhaseMarketChartSpecimen");
  const outcomeSpecimen = sliceBetween(page, "function PhaseMarketContractRowSpecimen", "function PhaseMarketInfoSpecimen");
  const ticketSpecimen = sliceBetween(page, "function PhaseTradeTicketSpecimen", "function PhaseSearchRowsSpecimen");
  for (const state of ["scheduled", "live", "suspended", "closed", "resolved"]) {
    assert.match(headerSpecimen, new RegExp(`"${state}"`), `Market headers must expose ${state}`);
    assert.match(outcomeSpecimen, new RegExp(`"${state}"`), `Market outcomes must expose ${state}`);
  }
  for (const state of ["empty", "selected", "logged-out", "zero-stake", "price-changed", "unavailable", "suspended", "submitting", "success"]) {
    assert.match(ticketSpecimen, new RegExp(`"${state}"`), `Trade tickets must expose ${state}`);
  }
});

/* The component index drifted for two days without anything noticing: it listed
   nine Phase 3 cards against fourteen in code and named three specimen symbols
   that do not exist. This asserts the doc against the source it documents. */
test("the component index matches the built specimen lists", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const index = await readFile(new URL("../docs/handoff/component-index.md", import.meta.url), "utf8");

  /* Two shapes in the source: the sports phase writes its cards out longhand
     with a <strong> title, the others go through the actualCard() helper. */
  const cardTitles = (source) =>
    [...source.matchAll(/<strong>([^<]+)<\/strong>|actualCard\("([^"]+)"/g)]
      .map((match) => (match[1] ?? match[2]).replaceAll("&amp;", "&"));

  const codeCards = {
    1: cardTitles(sliceBetween(page, "phase === 1 ? <>", "</>")),
    2: cardTitles(sliceBetween(page, "phase === 2 ? <>", "</>")),
    3: cardTitles(sliceBetween(page, "const nflComponents", "const leagueDeltaComponents")),
  };

  for (const [phase, cards] of Object.entries(codeCards)) {
    const rows = [...index.matchAll(new RegExp(`^\\| ${phase} \\| ([^|]+)\\|`, "gm"))].map((match) => match[1].trim());
    assert.deepEqual(rows, cards, `Phase ${phase} component-index rows must match the cards the Components tab renders`);
  }

  // Every specimen wrapper the index names for phases 0-3 has to be real.
  const cited = [...index.matchAll(/^\| [0-3] \| [^|]+\| `([A-Za-z]+)`/gm)].map((match) => match[1]);
  assert.ok(cited.length > 10, "expected the index to cite specimen symbols for phases 0-3");
  for (const symbol of new Set(cited)) {
    assert.match(page, new RegExp(`function ${symbol}\\b|const ${symbol}\\b`), `${symbol} is cited by component-index.md but does not exist`);
  }
});

test("Phase 4 launches earnings calls only, with no schedule block", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const phaseFour = sliceBetween(page, ": phase === 4 ? <>", ": phase === 9 ? <>");

  // A slate, not a single call: the lobby is a heading above one card without it.
  for (const ticker of ["NBIS", "DDOG", "CEG", "COP", "PH"]) {
    assert.match(page, new RegExp(`identity: \\{ symbol: "${ticker}"`), `${ticker} earnings market missing`);
  }
  assert.match(page, /What will Nebius say during its Q2 2026 earnings call\?/);
  assert.match(page, /closes: "Aug 12 • 8:00 AM ET"/);

  // Both card specimens need a real phase-4 fixture, so the slate carries both shapes.
  assert.match(page, /id: "earnings-conoco-buyback"/);
  assert.match(page, /id: "earnings-datadog-terms"/);

  // The wider mention category is deferred, and the gate is honoured everywhere
  // a market can be reached - related markets was the site filtering on category alone.
  const fedMarket = sliceBetween(page, 'id: "mention-fed-inflation",\n    category: "Mention"', "resolutionSource");
  assert.match(fedMarket, /minPhase: 11/);
  const mayorMarket = sliceBetween(page, 'id: "mention-mayor-transit"', "resolutionSource");
  assert.match(mayorMarket, /minPhase: 11/);
  const detail = sliceBetween(page, "function GenericMarketDetail", "function TradeTicket");
  assert.match(detail, /const related = [\s\S]{0,160}marketAvailable\(item, demoPhase\)/);

  // The surface names what is in it until the category widens.
  assert.match(page, /const mentionSectionLabel = \(phase: number\) => \(phase >= MENTION_SECTION_WIDENS_AT \? "Mentions" : "Earnings"\)/);

  // Cut 2026-08-06: schedule, its fixtures, its demo control and its specimen.
  assert.doesNotMatch(page, /EARNINGS_SCHEDULE/);
  assert.doesNotMatch(page, /demo-earnings-schedule/);
  assert.doesNotMatch(phaseFour, /PhaseEarningsScheduleSpecimen/);
});

test("Phase 5 puts live Mention cards beside the chart before using overflow", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const css = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  const allMarkets = sliceBetween(page, "function AllMarketsLobby", "function CryptoMarketsLobby");
  const controls = sliceBetween(page, "function SportsDemoControls", "function DemoPhaseSpecimen");

  for (const state of ["none", "one", "two", "overflow"]) assert.match(page, new RegExp(`id: "${state}"`));
  assert.match(allMarkets, /const railMentionMarkets = liveMentionMarkets\.slice\(0, 2\);/);
  assert.match(allMarkets, /const overflowMentionMarkets = liveMentionMarkets\.slice\(2\);/);
  assert.match(allMarkets, /breadthHero--withMentions/);
  assert.match(allMarkets, /breadthHero--cryptoOnly/);
  assert.match(allMarkets, /More live Mention markets/);
  assert.match(controls, /demo-phase-five-mentions/);
  assert.match(css, /\.breadthHero--cryptoOnly \{ grid-template-columns: minmax\(0, 1fr\); \}/);
  assert.match(css, /\.liveMentionRail--two \{ grid-template-rows: repeat\(2, minmax\(0, 1fr\)\); \}/);
});

test("portfolio visitor profiles and Phase 9 share the same follow control", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const appShell = sliceBetween(page, "export default function Home", "function DemoPhaseSpecimen");
  const phaseNine = sliceBetween(page, ": phase === 9 ? <>", ": phase === 11 ? <>");
  const profileBar = sliceBetween(page, "function PortfolioProfileFollowBar", "const REACTION_EMOJI");

  assert.match(appShell, /<PortfolioProfileFollowBar\b/);
  assert.match(phaseNine, /<PhasePortfolioFollowSpecimen\b/);
  assert.doesNotMatch(phaseNine, /<RecentWinners\b|<PhaseRecentWinnersSpecimen\b/, "The Social component page must not recreate the Recent winners section");
  assert.match(profileBar, /<FollowButton\b/);
  assert.match(phaseNine, /Portfolio profile follow control/);
});

test("Community components use shared cards and expose disclosure, copied, reaction, and empty states", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const feed = sliceBetween(page, "function TailFadeFeed", "function SettingsProfileCard");
  const card = sliceBetween(page, "function CommunityPickCard", "function TailFadeFeed");
  const specimens = sliceBetween(page, "function PhaseCommunityPickCardSpecimen", "function PhasePortfolioFollowSpecimen");
  const phaseNine = sliceBetween(page, ": phase === 9 ? <>", ": phase === 11 ? <>");

  assert.match(feed, /<CommunityPickCard\b/);
  assert.match(feed, /<CommunityFeedEmpty\b/);
  assert.match(card, /<Reactions\b/);
  assert.match(card, /<SharePageMenu\b/);
  for (const state of ["collapsed", "expanded", "copied", "no-reactions"]) {
    assert.match(specimens, new RegExp(`"${state}"`), `Community cards must expose ${state}`);
  }
  assert.match(phaseNine, /<PhaseCommunityEmptySpecimen\b/);
  assert.doesNotMatch(phaseNine, /<PhaseCommunityPicksSpecimen\b|<TailFadeFeed\b/, "The component page must not recreate the full feed");
});

test("phase 1 names content differences as Featured contest card variants", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const phaseOne = sliceBetween(page, "const content = phase === 1 ? <>", ": phase === 2 ? <>");

  for (const variant of ["roster", "survivor", "BTC prediction", "Outcast", "weekly tweets", "announcer mentions"]) {
    assert.match(phaseOne, new RegExp(`Featured contest card • ${variant}`));
  }
  assert.doesNotMatch(phaseOne, /(?:Crypto|Culture|Mention) (?:prediction |roster )?contest card/);
});

test("sports specimens reuse the in-context component renderers and expose lifecycle states", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const specimen = sliceBetween(page, "function PhaseComponentSpecimen", "function RecentSportsWins");
  const sportsInventory = sliceBetween(specimen, "const nflComponents", "const leagueName");
  const leagueDeltas = sliceBetween(specimen, "const leagueDeltaComponents", "const actualCard");

  for (const sharedRenderer of ["HomeMatchupCard", "HomeComboCard", "SportsScoreboardSpecimen", "SportsGameCardSpecimen", "SportsPropSpecimen", "SportsLineupsSpecimen", "SportsSlipSpecimen", "SportsEntryStateSpecimen"]) {
    assert.match(sportsInventory, new RegExp(`<${sharedRenderer}\\b`), `${sharedRenderer} must be rendered by the sports component pages`);
  }
  assert.match(sportsInventory, /<SportsSlipSpecimen game=\{specimenGame\} providerStates/);
  assert.doesNotMatch(sportsInventory, /<strong>Slip provider states<\/strong>/, "Slip errors belong inside the Slip component tab");
  assert.doesNotMatch(sportsInventory, /phaseMatchupCard|phaseComboCard|phaseScoreboard|phaseGameMatrix|phasePropRow|phaseLineupCard/, "Sports specimens must not use parallel mock renderers");

  for (const sharedRenderer of ["HomeMatchupCard", "SportsGameCardSpecimen", "SportsPropSpecimen", "SportsLineupsSpecimen", "SportsScoreboardSpecimen", "SportsSlipSpecimen", "SportsEntryStateSpecimen"]) {
    assert.match(leagueDeltas, new RegExp(`<${sharedRenderer}\\b`), `${sharedRenderer} must render the NHL and NBA difference`);
  }
  assert.match(leagueDeltas, /<SportsSlipSpecimen game=\{specimenGame\} providerStates/);
  assert.match(leagueDeltas, /NHL-compatible picks/);
  assert.match(leagueDeltas, /NBA-compatible picks/);
  assert.match(leagueDeltas, /Portfolio lifecycle outcomes/);
  assert.match(leagueDeltas, /Different from NFL:/);
  assert.match(specimen, /differences from NFL/);
  assert.doesNotMatch(leagueDeltas, /HomeComboCard|SportsProbabilityChart/, "Unchanged NFL discovery components must not be repeated on NHL or NBA pages");

  const scoreboard = sliceBetween(page, "function SportsScoreboardSpecimen", "function SportsGameCardSpecimen");
  assert.match(scoreboard, /\["pregame", "live", "final"\]/);
  assert.match(scoreboard, /<SportsScoreboard game=\{game\} gameState=\{gameState\}/);

  const entry = sliceBetween(page, "function SportsEntryStateSpecimen", "function PhaseReferralSpecimen");
  assert.match(entry, /\["live", "won", "lost", "void", "partial"\]/);
  assert.match(entry, /<SportsLiveEntry/);
  assert.match(entry, /<SportsSettledEntry/);

  const gameCard = sliceBetween(page, "function SportsGameCardSpecimen", "function SportsPropSpecimen");
  const prop = sliceBetween(page, "function SportsPropSpecimen", "function SportsLineupsSpecimen");
  const lineups = sliceBetween(page, "function SportsLineupsSpecimen", "function SportsSlipSpecimen");
  for (const state of ["default", "selected", "locked", "suspended"]) {
    assert.match(gameCard, new RegExp(`"${state}"`), `Game markets must expose ${state}`);
    assert.match(prop, new RegExp(`"${state}"`), `Player props must expose ${state}`);
  }
  assert.match(lineups, /Projected/);
  assert.match(lineups, /Confirmed/);

  const slip = sliceBetween(page, "function SportsSlipSpecimen", "function SportsEntryStateSpecimen");
  const slipStates = sliceBetween(page, "const SLIP_SPECIMEN_STATES", "type DemoPhase");
  for (const state of ["empty", "normal", "logged-out", "zero-stake", "cannot-combine", "price-unavailable", "price-changed", "suspended", "repricing", "success"]) {
    assert.match(slipStates, new RegExp(`"${state}"`), `Slip component page must expose ${state}`);
  }
  assert.match(slip, /submitted=\{specimenState === "success"\}/);
  assert.match(slip, /authState=\{specimenState === "logged-out" \? "logged-out" : "logged-in"\}/);
  assert.match(slip, /setStake\(next === "zero-stake" \? 0 : 10\)/);
});

test("sport-specific market copy stays inside the correct league taxonomy", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const games = sliceBetween(page, "const GAMES: Game[]", "type AvailabilityStatus");
  const aggregateDefinitions = sliceBetween(page, "const AGGREGATE_SEARCH_DEFINITIONS", "function aggregateSearchPredictionsFor");
  const metricParser = sliceBetween(page, "function playerMetric", "function onePropPerPlayer");
  const history = sliceBetween(page, "function playerLastFive", "function MatchupFormStats");
  const liveProgress = sliceBetween(page, "function liveSelectionProgress", "function SportsLiveEntry");
  const selectionLines = games.split("\n").filter((line) => line.includes("s(") && /"(NFL|NBA|NHL)"/.test(line));
  const nfl = selectionLines.filter((line) => line.includes('"NFL"'));
  const nba = selectionLines.filter((line) => line.includes('"NBA"'));
  const nhl = selectionLines.filter((line) => line.includes('"NHL"'));

  assert.match(games, /"cmc-td"[^\n]+"Anytime touchdown"[^\n]+"Christian McCaffrey anytime touchdown"/);
  assert.doesNotMatch(nfl.join("\n"), /Anytime goal|Puck line| anytime goal| saves| shots/);
  assert.doesNotMatch(nba.join("\n"), /touchdown|passing yards|rushing yards|receiving yards|receptions|Puck line|Anytime goal| saves/i);
  assert.doesNotMatch(nhl.join("\n"), /touchdown|passing yards|rushing yards|receiving yards|receptions|rebounds|made threes|triple-double/i);
  assert.match(aggregateDefinitions, /id: "anytime-touchdown"[^\n]+metric: "Anytime touchdown"/);
  assert.match(aggregateDefinitions, /id: "anytime-goal"[^\n]+metric: "Anytime goal"/);
  assert.match(metricParser, /\/ anytime touchdown\$\/i, "Anytime touchdown"/);
  assert.match(metricParser, /\/ anytime goal\$\/i, "Anytime goal"/);
  assert.doesNotMatch(metricParser, /\/ to score\$\/i/);
  assert.match(history, /selection\.league === "NFL"[\s\S]+Sep 6[\s\S]+selection\.league === "NBA"[\s\S]+Apr 22[\s\S]+Mar 28/);
  assert.match(liveProgress, /selection\.league === "NHL" \? "goals" : "points"/);
});

test("Portfolio positions unlock in the phase that introduces their market", async () => {
  const portfolio = await readFile(new URL("../public/portfolio/index.html", import.meta.url), "utf8");
  const expectedGates = new Map([
    ["nba-total-single", 10],
    ["nhl-spread-single", 8],
    ["nvidia-ai-mention-single", 7],
    ["ai-launch-no-single", 11],
    ["sgp-bos-okc-won", 10],
  ]);

  for (const [panel, phase] of expectedGates) {
    assert.match(portfolio, new RegExp(`data-panel="${panel}"[^>]*data-min-phase="${phase}"`), `${panel} must unlock in Phase ${phase}`);
  }

  assert.match(portfolio, /data-min-phase="7"[^>]*>[\s\S]{0,800}What will Ulta say during their next earnings call\?/, "The Ulta mention position must unlock with Mention markets");
});

test("every phase component specimen identifies its shared subcomponents", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const specimen = sliceBetween(page, "function PhaseComponentSpecimen", "function RecentSportsWins");
  const anatomy = sliceBetween(page, "function sharedSubcomponentsFor", "function PhaseSharedSubcomponents");
  const sportsInventory = sliceBetween(specimen, "const nflComponents", "const leagueName");
  const leagueDeltas = sliceBetween(specimen, "const leagueDeltaComponents", "const actualCard");
  const styles = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");

  assert.match(page, /function PhaseSharedSubcomponents/);
  assert.match(page, /aria-label="Shared subcomponents"/);
  assert.match(page, /<details className="phaseSharedParts"/);
  assert.match(page, /<summary>[\s\S]*Shared subcomponents[\s\S]*<LibraryIcon name="CaretDown"/);
  assert.match(specimen, /<PhaseSharedSubcomponents title=\{title\}/, "All cards created by actualCard must include the anatomy inventory");
  assert.equal((sportsInventory.match(/<PhaseSharedSubcomponents\b/g) ?? []).length, 8, "Every NFL component tab must include the anatomy inventory");
  assert.equal((leagueDeltas.match(/<PhaseSharedSubcomponents\b/g) ?? []).length, 7, "Every NHL and NBA delta tab must include the anatomy inventory");
  assert.match(styles, /\.phaseSharedParts li \{[\s\S]*?font-size: 12px;/);
  assert.ok(anatomy.indexOf('name.includes("profile editor")') < anatomy.indexOf('name.includes("profile") || name.includes("follow")'), "Profile editor anatomy must win before the generic profile/follow branch");
  assert.match(anatomy, /profile editor"\)\) return \["Avatar image", "Text input", "Character count", "Save action"\]/);
});

test("the handoff index maps every phase card to its renderer and data source", async () => {
  const index = await readFile(new URL("../docs/handoff/component-index.md", import.meta.url), "utf8");
  const readme = await readFile(new URL("../docs/handoff/README.md", import.meta.url), "utf8");

  assert.match(index, /Components-tab card \| Specimen wrapper \| Product renderer\(s\) \| Fixture\/data source \| States exposed in the card \| Fidelity/);
  for (const phase of Array.from({ length: 15 }, (_, value) => value)) {
    assert.match(index, new RegExp(`\\| [^|\\n]*\\b${phase}\\b[^|\\n]*\\|`), `The component index must cover Phase ${phase}`);
  }
  for (const symbol of ["PhaseSettingsProfileSpecimen", "SportsSlipSpecimen", "SportsEntryStateSpecimen", "teamSearchResultForGame", "PlayerNoUpcomingMatchup"]) {
    assert.match(index, new RegExp(`\\b${symbol}\\b`), `The component index must point engineers to ${symbol}`);
  }
  assert.match(index, /Phase…Specimen.*prototype-only controls/);
  assert.match(readme, /\[Component specimen index\]\(\.\/component-index\.md\)/);
});

test("Search foundation separates the global search input states", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const phaseTwelve = sliceBetween(page, ": phase === 12 ? <>", ": phase === 13 ? <>");
  const fieldSpecimen = sliceBetween(page, "function PhaseSearchFieldSpecimen", "function PhasePlayerIdentitySpecimen");

  for (const state of ["default", "focused", "typeahead", "query"]) {
    assert.match(phaseTwelve, new RegExp(`<PhaseSearchFieldSpecimen state="${state}"`), `Search components must expose the ${state} input state`);
  }
  for (const mode of ["league", "contest", "market", "highlighted"]) {
    assert.match(phaseTwelve, new RegExp(`<PhaseSearchRowsSpecimen mode="${mode}"`), `Search components must expose the ${mode} result`);
  }
  assert.match(fieldSpecimen, /typeaheadSuffix=/);
  assert.match(fieldSpecimen, /typeaheadLabel=/);
  assert.match(fieldSpecimen, /inputRef=\{inputRef\}/);
  assert.match(fieldSpecimen, /inputRef\.current\?\.focus\(\)/);
});

test("Advanced search specimens cover player availability, scheduling, grouping, and empty states", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const player = sliceBetween(page, "function PhasePlayerIdentitySpecimen", "function PhaseAggregateSearchHeaderSpecimen");
  const aggregate = sliceBetween(page, "function PhaseAggregateSearchHeaderSpecimen", "function PhaseTeamSearchSpecimen");
  const team = sliceBetween(page, "function PhaseTeamSearchSpecimen", "function PhasePickBackUpContestSpecimen");
  const playerView = sliceBetween(page, "function PlayerSearchView", "function AggregateMarketSearchView");
  const aggregateView = sliceBetween(page, "function AggregateMarketSearchView", "function Slip");
  const sharedAdvanced = sliceBetween(page, "function playerSearchData", "function PlayerSearchView");
  const phaseThirteen = sliceBetween(page, ": phase === 13 ? <>", ": phase === 14 ? <>");

  for (const state of ["available", "questionable", "out", "next-matchup", "no-matchup", "selected", "not-open"]) {
    assert.match(player, new RegExp(`"${state}"`), `Player search must expose ${state}`);
  }
  assert.match(player, /Christian McCaffrey/);
  assert.match(player, /Matt Milano/);
  assert.match(player, /Isiah Pacheco/);
  assert.match(playerView, /games = GAMES/);
  for (const component of ["PlayerSearchIdentityHeader", "SearchMatchupHeader", "PlayerPropsPanel"]) {
    assert.match(playerView, new RegExp(`<${component}\\b`), `PlayerSearchView must assemble ${component}`);
    assert.match(phaseThirteen, new RegExp(`<Phase${component.replace("Search", "").replace("Header", "").replace("Panel", "")}Specimen\\b|<PhasePlayer`), `Phase 13 must catalogue the player molecules`);
  }
  for (const component of ["PlayerSearchIdentityHeader", "SearchMatchupHeader", "PlayerPropsPanel", "AggregateSearchHeader", "AggregateSearchGameGroup", "AggregateSearchEmpty"]) {
    assert.match(sharedAdvanced, new RegExp(`function ${component}\\b`), `Advanced search must define shared ${component}`);
  }

  for (const state of ["winner", "player-prop", "empty", "selected"]) {
    assert.match(aggregate, new RegExp(`"${state}"`), `Aggregated search must expose ${state}`);
  }
  assert.match(aggregateView, /<AggregateSearchEmpty\b/);
  assert.match(aggregateView, /<AggregateSearchGameGroup\b/);
  assert.match(aggregateView, /groups\.reduce/);
  assert.doesNotMatch(phaseThirteen, /<PlayerSearchView\b|<AggregateMarketSearchView\b/, "Phase 13 must catalogue molecules rather than recreate destination pages");
  assert.match(team, /"next-matchup"/);
  assert.match(team, /"recommended-alternative"/);
  assert.match(team, /teamSearchResultForGame\(/, "The team specimen must use the product search-result fixture factory");
  assert.match(page, /matchedTeamGames\.map\(\(game\) => teamSearchResultForGame\(game, "scheduled"/, "Product team search must use the same fixture factory");
  assert.match(page, /alternateGame \? \[teamSearchResultForGame\(alternateGame, "recommended"\)\]/, "Product recovery search must use the same fixture factory");
  assert.match(playerView, /<PlayerNoUpcomingMatchup\b/, "The product player view must use the shared no-matchup renderer");
  assert.match(player, /<PlayerNoUpcomingMatchup\b/, "The Phase 13 specimen must use the shared no-matchup renderer");
  assert.doesNotMatch(player, /<section className="playerSearchEmpty"><strong>No upcoming matchup listed/, "The specimen must not hand-roll the no-matchup state");
});

test("Pick Back Up components are granular shared cards with lifecycle variants", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const section = sliceBetween(page, "function PickBackUpSection", "type ContestLobbyState");
  const phaseFourteen = sliceBetween(page, ": phase === 14 ? <>", ": null;");
  const specimens = sliceBetween(page, "function PhasePickBackUpContestSpecimen", "function PhaseSportsWinnerCardSpecimen");

  for (const component of ["PickBackUpContestCard", "PickBackUpPositionCard", "PickBackUpSportsCard"]) {
    assert.match(section, new RegExp(`<${component}\\b`), `The in-context section must assemble ${component}`);
    assert.match(specimens, new RegExp(`<${component}\\b`), `Phase 14 must render ${component} directly`);
  }
  assert.doesNotMatch(phaseFourteen, /<PhasePickBackUpSpecimen\b|<PickBackUpSection\b/, "Phase 14 must not recreate the full personalized section");
  for (const state of ["live", "settled", "closed", "won", "lost"]) {
    assert.match(specimens, new RegExp(`"${state}"`), `Phase 14 must expose ${state}`);
  }
});

test("tab and segmented-control families share the motion contract", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const styles = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  const cryptoTabs = await readFile(new URL("../app/crypto/full/components/TabBar.module.css", import.meta.url), "utf8");
  const cryptoSegments = await readFile(new URL("../app/crypto/full/components/SegmentedControl.module.css", import.meta.url), "utf8");

  for (const selector of [".viewTab", ".leagueTab", ".cryptoAssetTab", ".rulesTab", ".tradeSideTab", ".phaseComponentTabs button", ".phaseStateTabs button", ".contestStateTab", ".propCategoryTab"]) {
    const start = styles.indexOf(`${selector} {`);
    assert.notEqual(start, -1, `${selector} must exist`);
    assert.match(styles.slice(start, start + 900), /transition:[\s\S]{0,500}var\(--motion-tab\)/, `${selector} must use the tab motion token`);
  }

  assert.match(styles, /@keyframes tabPanelIn/);
  assert.match(page, /contestDirectory__rows tabPanelMotion/);
  assert.match(page, /rulesContent tabPanelMotion/);
  assert.match(page, /gameList tabPanelMotion/);
  assert.match(page, /phaseComponentPanel/);
  assert.match(cryptoTabs, /slider[\s\S]*transition: transform/);
  assert.match(cryptoSegments, /slider[\s\S]*transition: transform[\s\S]*width/);
  assert.match(styles, /@media \(prefers-reduced-motion: reduce\)[\s\S]*transition-duration: \.01ms !important/);
});

test("account panel waits for its dismissal animation before unmounting", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const styles = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");

  assert.match(page, /const \[accountClosing, setAccountClosing\] = useState\(false\)/);
  assert.match(page, /closing=\{accountClosing\}/);
  assert.match(page, /onAnimationEnd=\{\(event\) => \{/);
  assert.match(page, /if \(closing && event\.currentTarget === event\.target\) onDismissed\(\)/);
  assert.match(styles, /\.accountScrim--closing \{ animation-name: accountScrimOut; \}/);
  assert.match(styles, /@keyframes accountPanelOut/);
  assert.match(styles, /@keyframes accountSheetOut/);
  assert.match(styles, /\.accountPanel--closing \{ animation-name: accountSheetOut; \}/);
});

test("BTC prediction knob preserves the Cryptodailies hover and focus expansion", async () => {
  const styles = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  const range = sliceBetween(styles, ".homeContestCard__range {", ".homeContestCard__predictionInput {");

  assert.match(range, /::-webkit-slider-thumb \{[\s\S]*?width: 32px;[\s\S]*?height: 32px;/);
  assert.match(range, /:hover::-webkit-slider-thumb,[\s\S]*?:focus-visible::-webkit-slider-thumb \{[\s\S]*?transform: scale\(1\.08\)/);
  assert.match(range, /:active::-webkit-slider-thumb \{[\s\S]*?transform: scale\(1\.12\)/);
  assert.match(range, /:hover::-moz-range-thumb,[\s\S]*?:focus-visible::-moz-range-thumb \{[\s\S]*?transform: scale\(1\.08\)/);
});

test("X contest cards share the canonical badge asset", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const featuredCards = sliceBetween(page, "function ContestFeaturedCards", "function ContestDirectoryRow");

  assert.match(featuredCards, /Who will tweet the most\?[\s\S]*?\/assets\/contests\/badge-x\.png|\/assets\/contests\/badge-x\.png[\s\S]*?Who will tweet the most\?/);
  assert.doesNotMatch(featuredCards, /\/assets\/home\/contest-badge-tweet\.png/);
});
