import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const packageJson = JSON.parse(readFileSync(join(repoRoot, "package.json"), "utf8"));

function read(relativePath) {
  return readFileSync(join(repoRoot, relativePath), "utf8");
}

function collectMarkdownFiles(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const absolutePath = join(directory, entry.name);
    if (entry.isDirectory()) return collectMarkdownFiles(absolutePath);
    return entry.name.endsWith(".md") ? [absolutePath] : [];
  });
}

const docs = {
  accessibility: read("docs/handoff/accessibility-verification.md"),
  acceptance: read("docs/handoff/acceptance-and-handoff.md"),
  componentIndex: read("docs/handoff/component-index.md"),
  coverage: read("docs/handoff/phase-coverage-matrix.md"),
  css: read("app/globals.css"),
  cryptoTokens: read("app/crypto/full/styles/tokens.css"),
  designNotes: read("DESIGN_SYSTEM_NOTES.md"),
  designTokens: read("app/design-tokens.css"),
  entries: read("docs/handoff/entries-scenarios.md"),
  features: read("docs/handoff/feature-requirements.md"),
  transactionHistory: read("docs/handoff/transaction-history.md"),
  githubHandoff: read("docs/handoff/github-handoff-2026-08-11.md"),
  githubHandoffWednesday: read("docs/handoff/github-handoff-2026-08-12.md"),
  githubHandoffThursday: read("docs/handoff/github-handoff-2026-08-13.md"),
  githubHandoffFriday: read("docs/handoff/github-handoff-2026-08-14.md"),
  githubHandoffSunday: read("docs/handoff/github-handoff-2026-08-16.md"),
  githubHandoffMarketContext: read("docs/handoff/github-handoff-2026-08-23.md"),
  githubHandoffCurrent: read("docs/handoff/github-handoff-2026-08-24.md"),
  githubHandoffAug27: read("docs/handoff/github-handoff-2026-08-27.md"),
  githubHandoffAug28: read("docs/handoff/github-handoff-2026-08-28.md"),
  manifest: read("docs/component-state-manifest.md"),
  marketContext: read("docs/handoff/market-context.md"),
  releaseCandidateHistory: read("docs/handoff/my-entries-release-candidate-2026-08-12.md"),
  portfolio: read("docs/handoff/portfolio-scenarios.md"),
  page: read("app/page.tsx"),
  readme: read("docs/handoff/README.md"),
  recentWinners: read("docs/handoff/recent-winners-market-lobby.md"),
  routes: read("docs/handoff/route-state-matrix.md"),
  rootReadme: read("README.md"),
  scoreboards: read("docs/handoff/scoreboard-scenarios.md"),
  search: read("docs/handoff/search-coverage.md"),
  topicChips: read("docs/handoff/topic-chip-icons.md"),
  sharedComponents: read("docs/handoff/shared-components.md"),
  social: read("docs/handoff/social-scenarios.md"),
  scope: read("docs/handoff/scope-and-sequencing.md"),
  slips: read("docs/handoff/slip-scenarios.md"),
  visualRegression: read("docs/handoff/visual-regression-matrix.md"),
};

test("wide desktop shell stays aligned across implementation and handoff docs", () => {
  assert.match(docs.designTokens, /--page-max:\s*1760px;/);
  assert.match(docs.cryptoTokens, /--page-max:\s*1760px;/);
  assert.match(docs.designNotes, /1760px `--page-max`/);
  assert.match(docs.features, /shared product shell expands through a 1760px maximum/i);
  assert.match(docs.manifest, /targeted 1962px wide-desktop shared-shell baseline/i);
  assert.match(docs.visualRegression, /^\| Wide desktop \| 1962px \|/m);
  assert.match(docs.visualRegression, /1560px usable/);
});

test("shared keyboard focus uses a defined canonical token", () => {
  assert.match(docs.designTokens, /--color-border-focus:\s*#f5f7fa;/i);
  assert.match(docs.cryptoTokens, /--color-border-focus:\s*#f5f7fa;/i);
  assert.match(docs.designNotes, /RESOLVED: --color-border-focus/);
});

test("type checking remains an explicit, non-bundle verification step", () => {
  assert.match(packageJson.scripts.typecheck, /tsc --noEmit --incremental false/);
  assert.match(docs.readme, /build.*does not.*typecheck/i);
});

test("August 28 handoff records the current private Community review boundary", () => {
  assert.match(docs.githubHandoffAug28, /Sites version \*\*286\*\*/);
  assert.match(docs.githubHandoffAug28, /phase=12&section=components&component=4/);
  assert.match(docs.githubHandoffAug28, /componentState=reaction-limit/);
  assert.match(docs.githubHandoffAug28, /phase=12&section=components&component=5/);
  assert.match(docs.githubHandoffAug28, /transactionRow=markets/);
  assert.match(docs.githubHandoffAug28, /transactionDetail=creator-fee/);
  assert.match(docs.githubHandoffAug28, /no perimeter stroke/i);
  assert.match(docs.githubHandoffAug28, /use \*\*Earned\*\*, never \*\*Completed\*\*/);
  assert.match(docs.githubHandoffAug28, /figma\.com\/design\/2UNbKSSmp2J1d4LZy6k81g\/Icon-Library\?node-id=1-6893/);
  assert.match(docs.githubHandoffAug28, /longshotlabsworkspace\.slack\.com\/archives\/C0AQJ5NGU1G\/p1787949153488299/);
  assert.match(docs.githubHandoffAug28, /not.*pushed to GitHub/i);
  assert.match(docs.readme, /Sites version \*\*286\*\*/);
  assert.match(docs.readme, /longshotlabsworkspace\.slack\.com\/archives\/C0AQJ5NGU1G\/p1787949153488299/);
});

test("Phase 0 composer accessory scale is canonical across current handoff docs", () => {
  for (const [name, content] of [
    ["shared components", docs.sharedComponents],
    ["feature requirements", docs.features],
    ["acceptance", docs.acceptance],
    ["component index", docs.componentIndex],
  ]) {
    assert.match(content, /32px(?: GIF\/emoji)? targets?/i, `${name} should preserve the accessory target size`);
    assert.match(content, /8px gap/i, `${name} should preserve the accessory relationship`);
    assert.match(content, /22×13px/i, `${name} should state the visible GIF wordmark size`);
    assert.match(content, /18×18px/i, `${name} should state the visible smiley size`);
  }
  assert.match(docs.readme, /Phase 0 composer accessory refinement — 2026-08-27/);
  assert.match(docs.readme, /Sports, Mentions, Culture, Crypto, signed-out, and appendix composer states all adopt the same perceived scale/);
  assert.match(docs.sharedComponents, /Crypto and appendix surfaces are reference implementations rather than consumers of that renderer/);
  assert.match(docs.features, /Crypto and appendix currently remain reference implementations and must mirror the Phase 0 visual contract until consolidation/);
});

test("phase registry is the source-backed contract for the handoff matrices", () => {
  const registry = docs.page.match(/const DEMO_PHASES: DemoPhase\[\] = \[([\s\S]*?)\n\];/);
  assert.ok(registry, "app/page.tsx must expose the DEMO_PHASES registry");

  const registryIds = [...registry[1].matchAll(/\{ id: (\d+), name:/g)].map((match) => Number(match[1]));
  assert.deepEqual(registryIds, Array.from({ length: 23 }, (_, id) => id), "DEMO_PHASES must remain a unique ordered 0–22 registry");

  for (const id of registryIds) {
    assert.match(docs.coverage, new RegExp(`^\\| ${id} \\|`, "m"), `Phase ${id} in DEMO_PHASES must have a coverage row`);
    assert.match(docs.routes, new RegExp(`^\\| ${id} \\|`, "m"), `Phase ${id} in DEMO_PHASES must have a route-state row`);
  }
});

test("Tuesday GitHub handoff records the reviewed responsive release", () => {
  assert.match(docs.githubHandoff, /1760px/);
  assert.match(docs.githubHandoff, /1560px/);
  assert.match(docs.githubHandoff, /1962px/);
  assert.match(docs.githubHandoff, /12px/);
  assert.match(docs.githubHandoff, /112px/);
  assert.match(docs.githubHandoff, /1099px/);
  assert.match(docs.githubHandoff, /Leaderboard/);
  assert.match(docs.githubHandoff, /243/);
  assert.match(docs.githubHandoff, /prototypeVersion=275/);
  assert.match(docs.githubHandoff, /August 11 private deployment superseded it/i);
  assert.match(docs.githubHandoff, /does not describe the later August 12 candidate/i);
  assert.match(docs.githubHandoff, /resolved Culture/i);
  assert.match(docs.githubHandoff, /Culture navigation is inventory-backed/i);
  assert.match(docs.githubHandoff, /one-market Culture lobby expands/i);
  assert.match(docs.githubHandoff, /chat composer/i);
  assert.match(docs.githubHandoff, /short slips hug their content/i);
  for (const commit of ["9e96d2a", "6935451", "631c447", "8a81f56", "a8ef9f4", "4691785", "4f1663f", "43b2416", "84d2d6d", "ec84915", "d5a7d32", "998ce13", "e3b4309", "c2de6d5", "9ce401c", "07979cd"]) {
    assert.match(docs.githubHandoff, new RegExp(commit));
  }
  assert.match(docs.rootReadme, /github-handoff-2026-08-11\.md/);
  assert.match(docs.readme, /github-handoff-2026-08-11\.md/);
});

test("Wednesday GitHub handoff records the cumulative candidate without rewriting historical evidence", () => {
  assert.match(docs.githubHandoffWednesday, /private Sites version \*\*306\*\*/i);
  assert.match(docs.githubHandoffWednesday, /521e800/);
  assert.match(docs.githubHandoffWednesday, /Nothing in this candidate has been pushed to GitHub/i);
  assert.match(docs.githubHandoffWednesday, /92 live scenarios[\s\S]+original.?68/i);
  assert.match(docs.githubHandoffWednesday, /Mentions[\s\S]+Culture \/ general[\s\S]+Ready for handoff/i);
  assert.match(docs.githubHandoffWednesday, /Sports, Crypto, Contests, and Streaks remain visibly \*\*WIP\*\*/i);
  assert.match(docs.githubHandoffWednesday, /PORT-D006/);
  assert.match(docs.githubHandoffWednesday, /full six-domain × three-viewport visual-regression plan[\s\S]+remain explicitly pending/i);
  assert.match(docs.githubHandoffWednesday, /git fetch origin --prune/);
  assert.match(docs.githubHandoffWednesday, /git push origin main/);
  assert.match(docs.releaseCandidateHistory, /Historical drafting record/i);
  assert.match(docs.releaseCandidateHistory, /github-handoff-2026-08-12\.md/);
  assert.match(docs.releaseCandidateHistory, /Preserved earlier candidate record/i);
  assert.match(docs.rootReadme, /github-handoff-2026-08-12\.md/);
  assert.match(docs.readme, /github-handoff-2026-08-12\.md/);
});

test("Thursday GitHub handoff records the current Portfolio candidate and keeps the prior handoff historical", () => {
  assert.match(docs.githubHandoffThursday, /owner-only Sites project/i);
  assert.match(docs.githubHandoffThursday, /3320e08/);
  assert.match(docs.githubHandoffThursday, /2a4ebb7/);
  assert.match(docs.githubHandoffThursday, /96 commits ahead of the recorded `origin\/main`/i);
  assert.match(docs.githubHandoffThursday, /could not read Username/i);
  assert.match(docs.githubHandoffThursday, /does \*\*not\*\* push it/i);
  assert.match(docs.githubHandoffThursday, /Mentions[\s\S]+Culture \/ general[\s\S]+Ready for handoff/i);
  assert.match(docs.githubHandoffThursday, /collapsed mobile cards never show option chips/i);
  assert.match(docs.githubHandoffThursday, /warning-yellow void icon/i);
  assert.match(docs.githubHandoffThursday, /Full void:[\s\S]+profit is zero/i);
  assert.match(docs.githubHandoffThursday, /291 tests/);
  assert.match(docs.githubHandoffThursday, /319 tests/);
  assert.match(docs.githubHandoffThursday, /git fetch origin --prune/);
  assert.match(docs.githubHandoffThursday, /git push origin main/);
  assert.match(docs.rootReadme, /github-handoff-2026-08-13\.md/);
  assert.match(docs.readme, /github-handoff-2026-08-13\.md/);
});

test("Friday published handoff records the cumulative live release without overstating readiness", () => {
  assert.match(docs.githubHandoffFriday, /private Sites version: \*\*462\*\*/i);
  assert.match(docs.githubHandoffFriday, /c97ec317/);
  assert.match(docs.githubHandoffFriday, /590b23a0/);
  assert.match(docs.githubHandoffFriday, /c11e2807/);
  assert.match(docs.githubHandoffFriday, /71852142/);
  assert.match(docs.githubHandoffFriday, /347 tests passed, 0 failed/i);
  assert.match(docs.githubHandoffFriday, /Phase 6 remains \*\*Ready for handoff\*\*[^\n]+latest source of truth/i);
  assert.match(docs.githubHandoffFriday, /does not silently promote Phases 7, 10, or 13/i);
  assert.match(docs.githubHandoffFriday, /does not perform or claim that push/i);
  assert.match(docs.rootReadme, /github-handoff-2026-08-14\.md/);
  assert.match(docs.readme, /github-handoff-2026-08-14\.md/);
});

test("Sunday published handoff records the August 16 application boundary without overstating readiness", () => {
  assert.match(docs.githubHandoffSunday, /private Sites application and documentation version: \*\*517\*\*/i);
  assert.match(docs.githubHandoffSunday, /no Surface control/i);
  assert.match(docs.githubHandoffSunday, /unsupported Reversed scenario is removed/i);
  assert.match(docs.githubHandoffSunday, /amount alone is accent green/i);
  assert.match(docs.githubHandoffSunday, /3a1c4522/);
  assert.match(docs.githubHandoffSunday, /68fe513d/);
  assert.match(docs.githubHandoffSunday, /30444464/);
  assert.match(docs.githubHandoffSunday, /5d085c1f/);
  assert.match(docs.githubHandoffSunday, /daa0074f/);
  assert.match(docs.githubHandoffSunday, /48e8295e/);
  assert.match(docs.githubHandoffSunday, /94f750f7/);
  assert.match(docs.githubHandoffSunday, /db40094c/);
  assert.match(docs.githubHandoffSunday, /33c78495/);
  assert.match(docs.githubHandoffSunday, /d0e24147/);
  assert.match(docs.githubHandoffSunday, /ebe188cf/);
  assert.match(docs.githubHandoffSunday, /56810280/);
  assert.match(docs.githubHandoffSunday, /67c8f365/);
  assert.match(docs.githubHandoffSunday, /127d0888/);
  assert.match(docs.githubHandoffSunday, /79af7365/);
  assert.match(docs.githubHandoffSunday, /4932c820/);
  assert.match(docs.githubHandoffSunday, /1f6ab237/);
  assert.match(docs.githubHandoffSunday, /a9206bdb/);
  assert.match(docs.githubHandoffSunday, /ca507017/);
  assert.match(docs.githubHandoffSunday, /1d2d9832/);
  assert.match(docs.githubHandoffSunday, /All time[\s\S]+Last 7 days[\s\S]+Last 30 days[\s\S]+Last 90 days/i);
  assert.match(docs.githubHandoffSunday, /354 tests passed, 0 failed/i);
  assert.match(docs.githubHandoffSunday, /Phase 6 remains[^\n]+authoritative NFL source of truth/i);
  assert.match(docs.githubHandoffSunday, /Transaction history/i);
  assert.match(docs.githubHandoffSunday, /A multi-asset window can’t be combined with a single-asset window/i);
  assert.match(docs.githubHandoffSunday, /Line Watcher[\s\S]+“Cash” mentioned[\s\S]+“Gigawatt” mentioned/i);
  assert.match(docs.githubHandoffSunday, /does \*\*not\*\* claim that GitHub `origin\/main` was updated/i);
  assert.match(docs.rootReadme, /github-handoff-2026-08-16\.md/);
  assert.match(docs.readme, /github-handoff-2026-08-16\.md/);
});

test("all handoff links resolve to files that exist", () => {
  const markdownFiles = [
    join(repoRoot, "DESIGN_SYSTEM_NOTES.md"),
    ...collectMarkdownFiles(join(repoRoot, "docs")),
  ];
  const missing = [];

  for (const filePath of markdownFiles) {
    const markdown = readFileSync(filePath, "utf8");
    for (const match of markdown.matchAll(/\[[^\]]+\]\(([^)]+)\)/g)) {
      let target = match[1].trim().replace(/^<|>$/g, "");
      if (/^(?:https?:|mailto:|#)/.test(target)) continue;
      target = decodeURI(target.split("#")[0].split("?")[0]);
      if (!target) continue;
      const resolvedTarget = resolve(dirname(filePath), target);
      if (!existsSync(resolvedTarget)) {
        missing.push(`${filePath.replace(`${repoRoot}/`, "")}: ${match[1]}`);
      }
    }
  }

  assert.deepEqual(missing, [], `Missing local documentation links:\n${missing.join("\n")}`);
});

test("Market context handoff requires two design-system X cards and a truthful fallback", () => {
  assert.match(docs.marketContext, /no visible \*\*Case for Yes\/No\*\* header/);
  assert.match(docs.marketContext, /without card outlines/);
  assert.match(docs.marketContext, /Longshot renders the post anatomy itself/);
  assert.match(docs.marketContext, /live X embeds.*not used/i);
  assert.match(docs.marketContext, /exact outcome IDs/);
  assert.match(docs.marketContext, /Current evidence/);
  assert.match(docs.marketContext, /Zero sourced takes suppresses/);
  assert.match(docs.marketContext, /must not rewrite, sanitize, or strengthen/);
  assert.match(docs.marketContext, /required caption track/);
  assert.match(docs.marketContext, /malformed or duplicate source URL/);
  assert.match(docs.marketContext, /Selected public commentary; not comprehensive/);
  assert.match(docs.marketContext, /source link has no persistent underline[\s\S]*subdued-to-primary color change on hover[\s\S]*visible keyboard focus ring/i);
  assert.match(docs.marketContext, /current authored pilot inventory is `more-ai-model-release`/);
  assert.match(docs.marketContext, /Resolved markets replace \*\*What people are saying\*\* with \*\*What happened\*\*/);
  assert.match(docs.marketContext, /removed from the customer-facing page after settlement/i);
  assert.match(docs.marketContext, /do not render a \*\*Before resolution\*\* disclosure or historical commentary cards/i);
  assert.match(docs.marketContext, /plain text, not a chip or pill, and uses no turquoise\/orange text, outlines, all-caps type, or side-colored rails/);
  assert.match(docs.marketContext, /resolution evidence fails closed/i);
  assert.match(docs.marketContext, /explicit `settledSide`/);
  assert.match(docs.marketContext, /headline first[\s\S]*static subdued[\s\S]*plain text, not a chip or pill/i);
  assert.match(docs.marketContext, /duplicates a pre-resolution take/);
  assert.match(docs.marketContext, /accessible name identifies it as \*\*Resolution evidence\*\*/);
  assert.match(docs.marketContext, /`marketState=resolved`/);
  assert.match(docs.marketContext, /1512px, 768px, and 390px/i);
});

test("current handoff records the reviewed Phase 14 open and resolved boundary", () => {
  assert.match(docs.rootReadme, /github-handoff-2026-08-23\.md/);
  assert.match(docs.readme, /github-handoff-2026-08-23\.md/);
  assert.match(docs.githubHandoffMarketContext, /Sites version:\*\* 111/);
  assert.match(docs.githubHandoffMarketContext, /c91027633398c868912febd459b555e8909b1990/);
  assert.match(docs.githubHandoffMarketContext, /marketState=scheduled/);
  assert.match(docs.githubHandoffMarketContext, /marketState=resolved/);
  assert.match(docs.githubHandoffMarketContext, /marketState=resolved-multi/);
  assert.match(docs.githubHandoffMarketContext, /without live embeds, white third-party chrome, card outlines, colored side rails, or visible turquoise\/orange all-caps stance headers/);
  assert.match(docs.githubHandoffMarketContext, /explicit `settledSide`/);
  assert.match(docs.githubHandoffMarketContext, /Resolution evidence from \{author\} on X/);
  assert.match(docs.githubHandoffMarketContext, /collapsed, keyboard-operable \*\*Before resolution\*\*/);
  assert.match(docs.githubHandoffMarketContext, /397 \/ 397/);
  assert.match(docs.githubHandoffMarketContext, /12 \/ 12/);
  assert.match(docs.githubHandoffMarketContext, /manual screen-reader verification remains pending/i);
});

test("August 24 GitHub preparation records the cumulative correction boundary", () => {
  assert.match(docs.rootReadme, /github-handoff-2026-08-24\.md/);
  assert.match(docs.readme, /github-handoff-2026-08-24\.md/);
  assert.match(docs.githubHandoffCurrent, /Latest Sites version:\*\* 128/);
  assert.match(docs.githubHandoffCurrent, /internal fixture labels are prohibited from rendered review surfaces/i);
  assert.match(docs.githubHandoffCurrent, /Phase 0 shared warnings and Phase 6 Sports documentation now include the Sports-only correlation notice/);
  assert.match(docs.githubHandoffCurrent, /Culture lobby navigation now clears the Phase 14-only `marketState` review override/);
  assert.match(docs.githubHandoffCurrent, /recorded by the Sites version source after publication/);
  assert.match(docs.githubHandoffCurrent, /earlier prototype was unintentional/);
  assert.match(docs.githubHandoffCurrent, /result pills were removed/);
  assert.match(docs.githubHandoffCurrent, /without a persistent solid underline/);
  assert.match(docs.githubHandoffCurrent, /remove the pre-resolution opinion takes after settlement/);
  assert.match(docs.githubHandoffCurrent, /Resolved Culture markets retain the \*\*Activity\*\* tab label/);
  assert.match(docs.githubHandoffCurrent, /\*\*Final result\*\* is the sole settlement summary/);
  assert.match(docs.githubHandoffCurrent, /standard borderless Market context surface/);
  assert.match(docs.githubHandoffCurrent, /customer-facing, question-specific settlement criteria/);
  assert.match(docs.githubHandoffCurrent, /content switches immediately without sliding or fading/);
  assert.match(docs.githubHandoffCurrent, /Only the shared 2px active-tab underline glides between tabs/);
  assert.match(docs.githubHandoffCurrent, /stable viewport-relative rail height/);
  assert.match(docs.githubHandoffCurrent, /edge-anchored bottom sheet/);
  assert.match(docs.githubHandoffCurrent, /square 44px target/);
  assert.match(docs.githubHandoffCurrent, /wallet amount visible directly beside the profile avatar/);
  assert.match(docs.githubHandoffCurrent, /400 \/ 400/);
  assert.match(docs.githubHandoffCurrent, /does not claim that a GitHub push or pull request has been created/);
});

test("canonical documents explicitly cover every phase", () => {
  const coverageTable = docs.coverage.split("## Detailed phase notes")[0];
  const routeManifest = docs.routes.split("## Cumulative demo manifest")[1] ?? "";

  for (let phase = 0; phase <= 22; phase += 1) {
    assert.match(docs.scope, new RegExp(`^### Phase ${phase}(?!\\d)`, "m"));
    assert.match(docs.manifest, new RegExp(`^### ${phase} •`, "m"));
    assert.match(docs.acceptance, new RegExp(`^### .*Phase ${phase}(?!\\d)`, "m"));
    assert.match(routeManifest, new RegExp(`^\\| ${phase} \\|`, "m"));
    assert.match(coverageTable, new RegExp(`^\\| ${phase} \\|`, "m"));
  }
});

test("component inventory is ordered by phase", () => {
  const phases = [...docs.componentIndex.matchAll(/^\|\s*(\d+)\s*\|/gm)].map((match) => Number(match[1]));
  assert.ok(phases.length > 0, "No phase rows were found in the component inventory");
  assert.deepEqual(phases, [...phases].sort((a, b) => a - b));
});

test("phase ownership and notable parity requirements remain explicit", () => {
  assert.match(docs.scope, /^### Phase 5 — Home Lobby$/m);
  assert.match(docs.scope, /^### Phase 7 — Market lobby \+ Recent winners section$/m);
  assert.match(docs.componentIndex, /^\| 6 \| Home matchup discovery card \|/m);
  assert.doesNotMatch(docs.componentIndex, /^\| 7 \| Matchup discovery card \|/m);
  assert.match(docs.componentIndex, /^\| 7 \| Winner card \|.*Single\/Combo across Sports, Mentions, Crypto, and Culture/m);
  assert.match(docs.componentIndex, /^\| 7 \| Section preview \|.*four market examples and five supported contest examples/m);
  assert.match(docs.componentIndex, /^\| 7 \| Winner detail modal \|.*Market entries only/m);
  assert.match(docs.componentIndex, /^\| 9 \| Type filter \|/m);
  assert.match(docs.componentIndex, /^\| 9 \| Ledger row \|/m);
  assert.match(docs.componentIndex, /^\| 9 \| Date group \|/m);
  assert.match(docs.componentIndex, /^\| 9 \| Transaction details \|/m);
  assert.match(docs.componentIndex, /^\| 13 \| Culture \+ Mention prediction activity \|/m);
  assert.match(docs.componentIndex, /^\| 21 \| Popular player card \|/m);
  assert.match(docs.componentIndex, /^\| 21 \| Hot streak card \|/m);
  assert.match(docs.componentIndex, /^\| 17 \| Logged-out alternative \|/m);
  assert.match(docs.routes, /On a hot streak companion rail/);
  assert.match(docs.coverage, /Phase 4 — Novel and culture[\s\S]*In Context deliberately reuses the shared detail/);
  assert.match(docs.coverage, /Scheduled → Live → Closed → Resolved/);
  assert.match(docs.readme, /phase-coverage-matrix\.md/);
});

test("phase coverage gives every phase an explicit engineering status", () => {
  assert.match(docs.coverage, /\*\*Complete:\*\* Phase 1 · Contest lobby UI refresh; Phase 2 · Referral invite count sidepanel card; Phase 3 · Earnings mentions; Phase 4 · Novel and culture markets; Phase 5 · Home Lobby; Phase 8 · Settings UI refresh\./);
  assert.match(docs.coverage, /\*\*Ready for handoff:\*\* Phase 6 · NFL market launch; Phase 9 · Transaction history; Phase 10 · Completed contest nudge; Phase 11 · Your updates MVP; Phase 12 · Following profiles and Community Picks; Phase 13 · Culture and Mentions activity\./);
  assert.match(docs.coverage, /\*\*Ready for handoff:\*\* Phase 7 · Market lobby \+ Recent winners section/);
  assert.match(docs.coverage, /\*\*WIP:\*\* Phase 0 · Universal foundations; Phases 14–22\./);
  assert.match(docs.coverage, /authoritative for NFL Portfolio[^\n]{0,120}Phase 0 mirrors/i);
  assert.match(docs.coverage, /Every phase now carries an explicit status/);
  assert.doesNotMatch(docs.coverage, /remain unmarked/);
});

test("Phase 6 event, entry, lineup, component, and publication contracts do not drift", () => {
  const eventHeaderStates = /Pregame, live, final, delayed, suspended, rescheduled, no-contest, postponed, and canceled event headers/i;
  assert.match(docs.acceptance, eventHeaderStates);
  assert.match(docs.features, /Settlement pending and stat correction are entry-owned and do not replace `Final` on an event page/);
  assert.match(docs.sharedComponents, /Settlement pending and stat correction attach only to affected entries and Portfolio; they never create a separate event-scoreboard state/);
  assert.match(docs.coverage, /Entry\/Portfolio only: settlement pending and stat correction/);

  for (const [name, content] of [
    ["feature requirements", docs.features],
    ["acceptance", docs.acceptance],
    ["component index", docs.componentIndex],
  ]) {
    assert.match(content, /suspended, rescheduled, postponed, canceled, (?:(?:and|or) )?no-contest/i, `${name} must preserve all lineup-suppression states`);
  }

  assert.match(docs.entries, /no pregame documentation variant on desktop or mobile/i);
  assert.match(docs.acceptance, /Pregame never exposes My entries on the event page/i);
  assert.match(docs.componentIndex, /Event page entry panel[^\n]+game prop[^\n]+No pregame variant/i);
  assert.match(docs.componentIndex, /^\| 6 \| Event scoreboard header \|/m);
  assert.match(docs.componentIndex, /^\| 6 \| Player prop row and L5 \|/m);
  assert.match(docs.componentIndex, /^\| 6 \| Aug 27 Anytime touchdown updates \|/m);
  for (const requirementId of Array.from({ length: 12 }, (_, index) => `ATD-${String(index + 1).padStart(2, "0")}`)) {
    assert.match(docs.features, new RegExp(`\\b${requirementId}\\b`), `feature requirements must define ${requirementId}`);
    assert.match(docs.acceptance, new RegExp(`\\b${requirementId}\\b`), `acceptance must cover ${requirementId}`);
    assert.match(docs.page, new RegExp(`\\b${requirementId}\\b`), `rendered update tab must cover ${requirementId}`);
  }
  for (const content of [docs.features, docs.acceptance, docs.page]) {
    assert.match(content, /A\.J\. Brown/i);
    assert.match(content, /Christian McCaffrey/i);
    assert.match(content, /Derrick Henry/i);
    assert.match(content, /one (?:player|row|surface|state|viewport)[^\n]+not sufficient|not validate[^\n]+one row or one viewport|Do not approve from one player/i);
  }
  assert.match(docs.componentIndex, /ATD-01–12/);
  assert.match(docs.coverage, /ATD-01–12/);
  assert.match(docs.readme, /ATD-01–12/);
  for (const [name, content] of [
    ["feature requirements", docs.features],
    ["acceptance", docs.acceptance],
    ["rendered tab", docs.page],
    ["coverage matrix", docs.coverage],
    ["Aug 27 GitHub handoff", docs.githubHandoffAug27],
  ]) {
    assert.match(content, /(?:placement|position)[^.\n]+analytics|analytics[^.\n]+(?:placement|position)/i, `${name} must preserve analytics-flexible category placement`);
    assert.doesNotMatch(content, /after \*\*Receiving\*\* and before \*\*Game props\*\*|between \*\*Receiving\*\* and \*\*Game props\*\*|Touchdowns follows \*\*Receiving\*\*/i, `${name} must not freeze a neighbouring category sequence`);
  }
  for (const [name, content] of [
    ["feature requirements", docs.features],
    ["acceptance", docs.acceptance],
    ["rendered tab", docs.page],
    ["component index", docs.componentIndex],
    ["coverage matrix", docs.coverage],
    ["shared components", docs.sharedComponents],
    ["Portfolio scenarios", docs.portfolio],
    ["Aug 27 GitHub handoff", docs.githubHandoffAug27],
  ]) {
    assert.match(content, /live (?:single-)?player[- ]prop[^.\n]+(?:retain|keep)[^.\n]+(?:game )?clock[^.\n]+(?:omit|without)[^.\n]+game score|live (?:single-)?player[- ]prop[^.\n]+(?:omit|without)[^.\n]+game score[^.\n]+(?:retain|keep)[^.\n]+(?:game )?clock/i, `${name} must preserve the live player-prop clock-without-score decision`);
  }
  const touchdownSourceStart = docs.page.indexOf("function NflAnytimeTouchdownUpdates");
  const touchdownSourceEnd = docs.page.indexOf("function SportsScoreboardSpecimen", touchdownSourceStart);
  assert.notEqual(touchdownSourceStart, -1, "dedicated touchdown documentation renderer must exist");
  assert.notEqual(touchdownSourceEnd, -1, "touchdown documentation renderer must have a stable source boundary");
  const touchdownSource = docs.page.slice(touchdownSourceStart, touchdownSourceEnd);
  assert.match(touchdownSource, /<SportsMatchupDetail\b[^>]+game=\{sfBaseGame\}[\s\S]{0,1200}reviewFocus="all-props"/, "event evidence must reuse the exact All props subtree with the raw game so the shipping owner augments touchdown inventory exactly once");
  for (const [fixtureVariable, fixtureId, categoryVariable, visibleLabel] of [
    ["passingRegressionGame", "gb-det", "passingRegressionCategory", "Packers–Lions"],
    ["nbaRegressionGame", "okc-bos", "nbaRegressionCategory", "OKC–Boston"],
    ["nhlRegressionGame", "nyr-tor", "nhlRegressionCategory", "Rangers–Maple Leafs"],
  ]) {
    assert.match(touchdownSource, new RegExp(`const ${fixtureVariable} = GAMES\\.find\\(\\(game\\) => game\\.id === "${fixtureId}"\\)`), `${visibleLabel} must resolve from the canonical game inventory`);
    assert.match(touchdownSource, new RegExp(`<SportsMatchupDetail\\b[^>]+game=\\{${fixtureVariable}\\}[\\s\\S]{0,1200}category=\\{${categoryVariable}\\}[\\s\\S]{0,1200}reviewFocus="all-props"`), `${visibleLabel} regression evidence must use the exact shipping All props subtree`);
    assert.match(touchdownSource, new RegExp(visibleLabel), `${visibleLabel} must be named in the visible evidence copy`);
  }
  assert.match(touchdownSource, /Jared Goff's QB <strong>Passing touchdowns<\/strong> row in the selected Passing category/, "the visible NFL regression proof must identify the passing-TD boundary");
  assert.match(touchdownSource, /OKC–Boston visibly retains[\s\S]{0,200}without a Touchdowns category/, "the visible NBA proof must state the unchanged taxonomy boundary");
  assert.match(touchdownSource, /Rangers–Maple Leafs visibly retains[\s\S]{0,200}Goals rather than Touchdowns/, "the visible NHL proof must state the unchanged taxonomy boundary");
  assert.match(touchdownSource, /<PropMilestoneRow\b/, "O\/U evidence must reuse the shipping player-prop row");
  assert.match(touchdownSource, /Under stays present and disabled with only the standard lock icon[\s\S]{0,200}no visible reason copy or hover tooltip/, "the O/U evidence must describe the quiet icon-only locked state");
  assert.doesNotMatch(touchdownSource, /Market temporarily unavailable/, "the dedicated touchdown tab must not prescribe the retired verbose lock reason");
  assert.match(docs.page, /title=\{showLock && quietLock \? undefined/, "quiet locked outcomes must omit the browser tooltip");
  assert.match(docs.page, /quietLock=\{locked\}[\s\S]{0,300}ariaLabel=\{locked \? `\$\{selection\.detail\}, \$\{milestone\.label\}, locked`/, "the locked Under must render only the icon while retaining a concise accessible name");
  assert.match(touchdownSource, /<SportsSlipVariantsSpecimen\b[^>]+fixtureSelections=\{touchdownSlipFixture\}[^>]+showControls=\{false\}/, "desktop and floating Slip evidence must use the shipping variant owner with the touchdown fixture");
  assert.match(touchdownSource, /<SportsSlipVariantsSpecimen\b[^>]+fixtureSelections=\{touchdownSlipFixture\}[^>]+focused mobilePreview\s*\/>/, "mobile Slip evidence must be a separate focused shipping launcher that opens the exact modal sheet");
  assert.doesNotMatch(touchdownSource, /nflTouchdownUpdates__taxonomy|All props placement/, "the removed placement summary must not compete with the production All props rail");
  for (const sharedPresentation of ["SportsDesktopSlipPresentation", "SportsMobileSlipLauncher", "SportsMobileSlipSheet"]) {
    assert.match(touchdownSource, new RegExp(`\\b${sharedPresentation}\\b`), `production source map must name ${sharedPresentation}`);
  }
  for (const specimen of [
    "phi-atd-pre",
    "panel:phi-atd-pre",
    "kelce-atd-single",
    "panel:kelce-atd-single",
    "brown-atd-won",
    "panel:brown-atd-won",
    "sgp-phi-sf-pre",
  ]) {
    assert.match(touchdownSource, new RegExp(`specimen="${specimen}"`), `touchdown documentation must render shipping Portfolio fixture ${specimen}`);
  }
  assert.doesNotMatch(touchdownSource, /<Slip\b/, "the dedicated tab must not instantiate a one-off Slip outside the shared variant owner");
  for (const [name, content] of [
    ["component index", docs.componentIndex],
    ["coverage matrix", docs.coverage],
    ["feature requirements", docs.features],
    ["acceptance", docs.acceptance],
  ]) {
    assert.match(content, /Packers–Lions[\s\S]{0,500}OKC–Boston[\s\S]{0,500}Rangers–Maple Leafs/, `${name} must name the three visible regression fixtures`);
  }
  const slipSpecimenStart = docs.page.indexOf("function SportsSlipVariantsSpecimen");
  const slipSpecimenEnd = docs.page.indexOf("function SportsEntryStateSpecimen", slipSpecimenStart);
  const slipSpecimenSource = docs.page.slice(slipSpecimenStart, slipSpecimenEnd);
  for (const sharedPresentation of ["SportsDesktopSlipPresentation", "SportsMobileSlipLauncher", "SportsMobileSlipSheet"]) {
    assert.match(slipSpecimenSource, new RegExp(`<${sharedPresentation}\\b`), `Sports Slip documentation must call shared ${sharedPresentation}`);
  }
  for (const duplicatedChrome of [
    /className="desktopEntryDrawer"/,
    /className="slipLauncher(?:\s|\")/,
    /className=\{?`?mobileSlipBar/,
    /className="mobileSheet(?:\s|\")/,
    /className="sheetScrim"/,
  ]) {
    assert.doesNotMatch(slipSpecimenSource, duplicatedChrome, "Sports Slip documentation must not duplicate production presentation chrome");
  }
  const sharedSlipChromeStart = docs.page.indexOf("type SportsDesktopSlipPresentationProps");
  const sharedSlipChromeEnd = docs.page.indexOf("// Two-step mobile removal for slip legs", sharedSlipChromeStart);
  const sharedSlipChromeSource = docs.page.slice(sharedSlipChromeStart, sharedSlipChromeEnd);
  assert.match(sharedSlipChromeSource, /SportsDesktopSlipPresentation[\s\S]+desktopEntryDrawer[\s\S]+slipLauncher/);
  assert.match(sharedSlipChromeSource, /SportsMobileSlipLauncher[\s\S]+aria-busy[\s\S]+aria-live="polite"/);
  assert.match(sharedSlipChromeSource, /SportsMobileSlipSheet[\s\S]+useBottomSheetFocus[\s\S]+sheetScrim[\s\S]+aria-describedby[\s\S]+MobileSheetHandle/);
  assert.match(docs.page, /<SportsDesktopSlipPresentation[\s\S]{0,500}expanded=\{desktopSlipOpen\}/, "shipping Sports app must use the shared desktop presentation owner");
  assert.match(docs.page, /<SportsMobileSlipLauncher[\s\S]{0,500}expanded=\{mobileSlipOpen\}/, "shipping Sports app must use the shared mobile launcher owner");
  assert.match(docs.page, /<SportsMobileSlipSheet open=\{mobileSlipOpen\}[\s\S]{0,300}descriptionId="sports-slip-dialog-description"/, "shipping Sports app must use the shared modal sheet owner");
  assert.doesNotMatch(docs.css, /\.nflTouchdownUpdates__actualGrid article\s*>/, "documentation selectors must not cascade into nested product renderers");
  for (const fakeClass of [
    "nflTouchdownUpdates__identity",
    "nflTouchdownUpdates__entry",
    "nflTouchdownUpdates__selector",
    "nflTouchdownUpdates__selectorPair",
    "nflTouchdownUpdates__portfolio",
    "nflTouchdownUpdates__combo",
    "nflTouchdownUpdates__exampleGrid",
  ]) {
    assert.doesNotMatch(docs.page, new RegExp(`${fakeClass}\\b`), `rendered tab must not recreate product UI with ${fakeClass}`);
    assert.doesNotMatch(docs.css, new RegExp(`\\.${fakeClass}\\b`), `CSS must not preserve the retired facsimile ${fakeClass}`);
  }
  assert.doesNotMatch(docs.componentIndex, /^\| 6 \| (?:Event scoreboard header|Player prop row and L5) ·/m);
  assert.match(docs.componentIndex, /three URL-backed primary-to-resolved real-team color examples/i);
  assert.match(docs.componentIndex, /home-secondary escalation remains automated/i);
  assert.match(docs.readme, /Current published prototype:[^\n]+release=279/i);
  assert.match(docs.readme, /synthetic HME\/AWY identities are excluded/i);
  for (const [name, content] of [
    ["feature requirements", docs.features],
    ["acceptance", docs.acceptance],
    ["component index", docs.componentIndex],
    ["coverage matrix", docs.coverage],
    ["shared components", docs.sharedComponents],
    ["Aug 27 GitHub handoff", docs.githubHandoffAug27],
    ["rendered component note", docs.page],
  ]) {
    assert.match(content, /viewport is wider than 900px[^\n]+(?:prop list|prop-list) is wider than 840px/i, `${name} must require both inline-layout conditions`);
    assert.match(content, /viewport(?: width)?(?: is| of) (?:900px or below|900px or less)[^\n]+(?:prop list|prop-list)(?: width)?(?: is| of) (?:840px or narrower|840px or less|840px or below)/i, `${name} must document both stacking triggers`);
  }
  assert.match(docs.sharedComponents, /`ATD-03–05` — row labels:[^\n]+single-priced anytime-touchdown fixture/i);
  assert.match(docs.sharedComponents, /`ATD-05, ATD-11` — availability:[^\n]+shared lock treatment/i);
  for (const [name, content] of [
    ["feature requirements", docs.features],
    ["acceptance", docs.acceptance],
    ["shared components", docs.sharedComponents],
    ["Aug 27 GitHub handoff", docs.githubHandoffAug27],
  ]) {
    assert.match(content, /no visible reason copy or hover tooltip/i, `${name} must preserve the quiet locked-Under treatment`);
  }
  assert.match(docs.githubHandoffAug27, /Release 258 corrects the missed single-choice class trigger[\s\S]{0,500}does not misstate either later boundary as independently visually signed off/i);
  assert.match(docs.componentIndex, /1100px desktop-rail \/ 1099px single-column handoff/i);
  assert.match(docs.coverage, /1099px single-column event handoff/i);
  assert.match(docs.sharedComponents, /At 1100px and above[\s\S]{0,500}At 1099px and below/i);
  assert.match(docs.features, /compact event-slip wager allocation[\s\S]{0,500}minimum 48px width[\s\S]{0,500}96px/i);
  assert.match(docs.acceptance, /compact event-slip wager allocation[\s\S]{0,500}1100px` through `1180px[\s\S]{0,500}48px wide and 48px high/i);
  assert.match(docs.sharedComponents, /Compact embedded wager allocation:[\s\S]{0,500}96px[\s\S]{0,500}48px minimum width and height/i);
  assert.match(docs.componentIndex, /Slip[^\n]+compact 1100–1180px event rail[^\n]+48px quick-wager targets[^\n]+96px/i);
  assert.match(docs.coverage, /compact 1100–1180px embedded-slip band[\s\S]{0,300}96px/i);
});

test("canonical Phase 9–22 sequence stays aligned across current contracts", () => {
  const sequence = [
    [9, "Transaction history"],
    [10, "Completed contest nudge"],
    [11, "Your updates MVP"],
    [12, "Following profiles and community picks"],
    [13, "Culture and mentions activity feed"],
    [14, "Market context"],
    [15, "Search foundation"],
    [16, "Trending markets"],
    [17, "Your updates fast follow"],
    [18, "NHL market launch"],
    [19, "NBA market launch"],
    [20, "Advanced search"],
    [21, "Popular players"],
    [22, "Final"],
  ];

  for (const [phase, label] of sequence) {
    const pattern = new RegExp(`${phase}[\\s\\S]{0,80}${label}`, "i");
    assert.match(docs.rootReadme, pattern);
    assert.match(docs.scope, pattern);
  }

  assert.match(docs.routes, /\| Search foundation \|[^\n]*\| 15 \|/m);
  assert.match(docs.routes, /\| Player\/team\/aggregate search \|[^\n]*\| 20 \|/m);
  assert.match(docs.routes, /\| Culture\/Mentions activity and Chat \|[^\n]*\| 13 \|/m);
});

test("Transaction history handoff defines production volume, calendar, and freshness behavior", () => {
  assert.match(docs.transactionHistory, /Date-group surfaces have no outer stroke[\s\S]*earlier prototype was unintentional[\s\S]*never an approved design-system treatment[\s\S]*divider token.*internally/i);
  assert.match(docs.transactionHistory, /server-side and cursor-based[\s\S]*limit: 50[\s\S]*opaque cursor/i);
  assert.match(docs.transactionHistory, /explicit \*\*Load more\*\*/i);
  assert.match(docs.transactionHistory, /later-page failure preserves already loaded rows/i);
  assert.match(docs.transactionHistory, /server-authored `occurredAt` ISO 8601 UTC instant[\s\S]*account's saved IANA timezone/i);
  assert.match(docs.transactionHistory, /local midnight[\s\S]*DST boundaries[\s\S]*Dec 31, 2025/i);
  assert.match(docs.transactionHistory, /polls every 30 seconds[\s\S]*Returning focus[\s\S]*\*\*Updates delayed\*\*/i);
  assert.match(docs.transactionHistory, /Status-staleness rate[\s\S]*`statusUpdatedAt`/i);
});

test("Search handoff keeps representative specimens and exhaustive generated coverage aligned", () => {
  assert.match(docs.readme, /\[Search coverage and drift contract\]\(\.\/search-coverage\.md\)/);
  assert.match(docs.readme, /\[Topic chip and icon contract\]\(\.\/topic-chip-icons\.md\)/);
  assert.match(docs.topicChips, /Longshot Figma Icon Library/);
  assert.match(docs.topicChips, /Health and science \| `Atom` \| `Microscope`/);
  assert.match(docs.topicChips, /Reserve `Star` for an unknown or temporary taxonomy value/);
  assert.match(docs.componentIndex, /PhaseTopicChipIconSpecimen/);
  assert.match(docs.search, /source registries → candidate inventory → indexed or explicitly excluded/);
  assert.match(docs.search, /open`, `live`, `closed`, `resolved`, `settled`, and `unavailable`/);
  assert.match(docs.search, /Resolved|Settled/);
  assert.match(docs.search, /non-actionable/i);
  assert.match(docs.search, /Aliases never create a standalone Contract, Outcome, Asset, Organization, or Subject result/);
  assert.match(docs.search, /exact historical title or alias match remains findable/i);
  assert.match(docs.search, /specific contest instance/i);
  assert.match(docs.search, /zero unexplained missing entities/i);
  assert.match(docs.search, /PhaseSearchCoverageSpecimen phase=\{15\|20\}/);
  assert.match(docs.search, /do not append their entity kind/);
  assert.match(docs.search, /No open options/);
  assert.match(docs.search, /Basketball Daily Roster uses the shared basketball glyph/);
  assert.match(docs.search, /runnable example queries/);

  for (const [name, source] of [
    ["feature requirements", docs.features],
    ["scope and sequencing", docs.scope],
    ["phase coverage", docs.coverage],
    ["component index", docs.componentIndex],
    ["acceptance", docs.acceptance],
    ["visual regression", docs.visualRegression],
    ["component manifest", docs.manifest],
  ]) {
    assert.match(source, /representative/i, `${name} must preserve the representative-specimen policy`);
    assert.match(source, /search (?:coverage|audit)|coverage audit|generated (?:coverage|audit)/i, `${name} must point to generated completeness evidence`);
  }

  assert.match(docs.componentIndex, /PhaseSearchCoverageSpecimen phase=\{15\}/);
  assert.match(docs.componentIndex, /PhaseSearchCoverageSpecimen phase=\{20\}/);
  assert.match(docs.routes, /Contract\/outcome\/asset\/subject alias[^\n]+Canonical neutral parent market/i);
  assert.match(docs.acceptance, /exact resolved or settled title\/alias queries remain findable/i);
});

test("canonical handoff documents enforce compact wall-clock formatting", () => {
  for (const document of [docs.features, docs.acceptance]) {
    assert.match(document, /lowercase compact meridiem/);
    assert.match(document, /`7pm`/);
    assert.match(document, /`11:59pm`/);
    assert.match(document, /`10–10:05am`/);
    assert.match(document, /`7pm CT`/);
    assert.match(document, /Game clocks, countdowns, durations, and machine timestamps are exempt/);
  }
  assert.match(docs.scope, /Aug 12 at\s+8am ET/);
  assert.match(docs.scope, /Sunday 12pm, 3:05pm, 3:25pm, and 7:20pm/);
  assert.doesNotMatch(docs.scope, /\b(?:1[0-2]|[1-9])(?::[0-5]\d)?\s+(?:AM|PM)\b/);
});

test("Culture discovery reuses the universal outcome selector contract", () => {
  assert.match(docs.sharedComponents, /Culture collection\/detail outcomes render through the same `OutcomeSelectorButton` foundation/);
  assert.match(docs.features, /direct Yes quick pick/);
  assert.match(docs.features, /exactly that side selected/);
  assert.match(docs.features, /never nested buttons/);
  assert.match(docs.acceptance, /exactly one matching contract\/side prefilled/);
  assert.match(docs.acceptance, /labelled group/);
  assert.match(docs.acceptance, /never nested buttons/);
});

test("the early flat desktop navigation contract is explicit and phase-safe", () => {
  const exactOrder = /Home(?:[, /`]|\s)+Contests(?:[, /`]|\s)+Crypto(?:[, /`]|\s)+Mentions(?:[, /`]|\s)+Culture(?:[, /`]|\s)+Portfolio(?:[, /`]|\s)+Leaderboard/;
  assert.match(docs.routes, exactOrder);
  assert.match(docs.features, exactOrder);
  assert.match(docs.scope, exactOrder);
  assert.match(docs.acceptance, exactOrder);
  assert.match(docs.routes, /Mentions is absent before Phase 3 and whenever zero Mention markets are open; Culture is absent before Phase 4/);
  assert.match(docs.features, /Phase 0 remains a private component catalogue with no product header/);
  assert.match(docs.features, /global product slip drawer, collapsed Picks launcher, mobile slip bar, and mobile sheet remain suppressed/);
  assert.match(docs.features, /clamp\(20px, 1\.8vw, 32px\)/);
  assert.match(docs.designNotes, /hairlines sit at half that same gap/);
  assert.match(docs.scope, /Phase 6 replaces the early flat market labels with the Markets parent/);
  assert.match(docs.visualRegression, /Phase 6 is the transition baseline/);
  assert.match(docs.routes, /inline market categories, which remain in the single desktop header row through every later league launch/);
  assert.match(docs.routes, /full Search field becomes the canonical 44px search-icon trigger before its label would truncate/i);
});

test("Social handoff preserves the mixed-domain Community Picks contract", () => {
  assert.match(docs.features, /Mix Sports, Crypto, Mentions, and Culture entries in the feed/);
  assert.match(docs.scope, /every supported entry domain—Sports, Crypto, Mentions, and Culture/);
  assert.match(docs.coverage, /Mixed Sports\/Crypto\/Mentions\/Culture community feed/);
  assert.match(docs.acceptance, /supported Sports, Crypto, Mentions, and Culture entries/);
  assert.match(docs.componentIndex, /CommunityPickCard`, `communityPickCopy`/);
  assert.match(docs.features, /Crypto windows of 15 minutes or longer/);
  assert.match(docs.acceptance, /Five-minute windows never enter the featured feed/);
  assert.match(docs.acceptance, /next eligible entry replaces it/);
  assert.match(docs.social, /New · Aug 25 decisions/);
  assert.match(docs.social, /slip auto-opens after any selection, including Copy to slip and tail actions/i);
  assert.match(docs.features, /discovery-first slip burial as a later-stage optimization/i);
  assert.match(docs.acceptance, /copied picks are visible without a second reveal action/i);
  assert.match(docs.scope, /Bespoke Community Picks share cards remain open rather than committed/i);
  assert.match(docs.social, /Crypto Community Pick entries are excluded from V1 and deferred to V2/i);
  assert.match(docs.social, /C0AJ3J716TB\/p1787349781536489/);
});

test("Recent Winners handoff matches the reviewed cards and modal", () => {
  assert.match(docs.rootReadme, /3\. Earnings-call Mentions[\s\S]*4\. Novel and culture markets[\s\S]*5\. Home Lobby[\s\S]*6\. NFL market launch[\s\S]*7\. Market lobby \+ Recent winners section/);
  assert.match(docs.features, /four top-level tabs only:[\s\S]*Winner card[\s\S]*Section preview[\s\S]*Winner detail modal[\s\S]*Analytics & metrics/i);
  assert.match(docs.manifest, /exactly four top-level tabs:[\s\S]*Winner card[\s\S]*Section preview[\s\S]*Winner detail modal[\s\S]*Analytics & metrics/i);
  assert.match(docs.manifest, /Section preview renders the complete review-only inventory of all four market examples and five supported contest examples/i);
  assert.match(docs.features, /family, entry type, market type, contest type, and dependent variant controls/i);
  assert.match(docs.features, /9 pick combo/);
  assert.match(docs.features, /Multiplier.*Payout.*before the winner identity/is);
  assert.match(docs.features, /bare X.*transparent background/is);
  assert.match(docs.features, /44×44px/);
  assert.match(docs.features, /selectionIds[\s\S]*settled My Entries\/Portfolio pick row/i);
  assert.match(docs.features, /asset, direction, and time range/i);
  assert.match(docs.features, /one Recent Winners currency formatter[\s\S]*no redundant `?\.00`?[\s\S]*two decimal places when cents are meaningful/i);
  assert.match(docs.features, /customer-facing Recent Winners section renders at most three cards/i);
  assert.match(docs.features, /evidence dates cannot be later than the prototype snapshot/i);
  assert.match(docs.features, /all four market and five contest examples[\s\S]*all nine Sports result rows/i);
  assert.match(docs.features, /Predict what companies will say on upcoming earnings calls\./);
  assert.match(docs.componentIndex, /Winner detail modal.*SportsSettledPickRow.*top Multiplier\/Payout summary.*bare 44px X/is);
  assert.match(docs.visualRegression, /Recent Winners — Phase 7[\s\S]*Market captures cover Sports, Mentions, Crypto, and Culture[\s\S]*nine-leg list[\s\S]*every leg is reachable/is);
  assert.match(docs.visualRegression, /frame grows to measured content height[\s\S]*all four market and five contest examples/is);
  assert.match(docs.visualRegression, /Within Section preview, capture the complete three-card row and Loading/i);
  assert.match(docs.acceptance, /\$1,248[\s\S]*\$34\.80[\s\S]*\$66\.66/);
  assert.match(docs.acceptance, /Pho Guy[\s\S]*pho_guy/);
  assert.match(docs.sharedComponents, /WinnerEntryModal[\s\S]*SportsSettledPickRow[\s\S]*9 pick combo/);
  assert.match(docs.recentWinners, /Production feed contract[\s\S]*trailing seven complete 24-hour periods[\s\S]*explicitly opted in to public win sharing/i);
  assert.match(docs.recentWinners, /sort by settlement instant descending[\s\S]*Combo before Single[\s\S]*higher payout[\s\S]*stable entry ID/i);
  assert.match(docs.recentWinners, /refresh on window focus[\s\S]*poll every five minutes[\s\S]*15s, 30s, 60s/i);
  assert.match(docs.recentWinners, /Loaded:[\s\S]*one complete three-card example only[\s\S]*Loading:[\s\S]*Customer-facing empty and error handling/i);
});

test("shared scenario documents cover their full domain and responsive contracts", () => {
  for (const term of ["Sports", "Mentions", "Crypto", "cross-market conflicts", "Remove picks to continue", "idempotency", "session expired", "desktop", "mobile"]) {
    assert.match(docs.slips, new RegExp(term, "i"));
  }

  assert.match(docs.acceptance, /both incompatible picks remain visible and removable/i);
  assert.match(docs.routes, /canonical Sports \+ Mentions pairing/i);
  assert.match(docs.routes, /both incompatible picks render in the shipping slip/i);
  assert.doesNotMatch(docs.acceptance, /separate drafts rather than mixed-vertical entries/i);

  for (const term of ["Sports", "Mentions", "Crypto", "Culture", "Contest", "Settling", "Voided", "desktop", "mobile", "bottom sheet", "sidepanel"]) {
    assert.match(docs.portfolio, new RegExp(term, "i"));
  }

  for (const term of ["Sports", "Mentions", "Crypto", "Moneyline", "Spread", "Player prop", "single asset", "multiple windows", "Mentioned", "Not mentioned", "Won", "Lost", "desktop", "mobile tab"]) {
    assert.match(docs.entries, new RegExp(term, "i"));
  }

  for (const term of ["NHL", "NBA", "desktop", "mobile", "expanded", "collapsed"]) {
    assert.match(docs.scoreboards, new RegExp(term, "i"));
  }

  for (const term of ["live region", "transcript", "odds", "focus trap", "focus return", "reduced motion"]) {
    assert.match(docs.accessibility, new RegExp(term, "i"));
  }

  for (const term of ["desktop", "768", "390", "slip", "Portfolio", "Crypto", "Culture"]) {
    assert.match(docs.visualRegression, new RegExp(term, "i"));
  }
});

test("documentation source files are regular readable files", () => {
  for (const relativePath of [
    "docs/handoff/phase-coverage-matrix.md",
    "docs/handoff/slip-scenarios.md",
    "docs/handoff/portfolio-scenarios.md",
    "docs/handoff/entries-scenarios.md",
    "docs/handoff/scoreboard-scenarios.md",
    "docs/handoff/accessibility-verification.md",
    "docs/handoff/visual-regression-matrix.md",
  ]) {
    const filePath = join(repoRoot, relativePath);
    assert.ok(statSync(filePath).isFile(), `${relativePath} must remain a file`);
    assert.ok(readFileSync(filePath, "utf8").trim().length > 0, `${relativePath} must not be empty`);
  }
});

test("local transfer archives cannot enter a handoff commit", () => {
  assert.match(read(".gitignore"), /^\/_to_delete\/$/m);
});

test("My entries handoff distinguishes market shape, entry result, and pick result", () => {
  for (const term of ["Moneyline", "Winner", "Spread", "Puck line", "Game total", "Game prop", "Player prop", "Combo"]) {
    assert.match(docs.entries, new RegExp(term, "i"), `missing Sports market type: ${term}`);
  }

  for (const pattern of [
    /single asset[\s\S]{0,100}single window/i,
    /single asset[\s\S]{0,100}multiple windows/i,
    /(?:all 3|all three|three) assets?[\s\S]{0,100}single window/i,
    /(?:all 3|all three|three) assets?[\s\S]{0,100}multiple windows/i,
    /single[\s\S]{0,60}Yes/i,
    /single[\s\S]{0,60}No/i,
    /multi-term combo/i,
  ]) assert.match(docs.entries, pattern);

  for (const term of ["In play", "Pending", "Settling", "Won", "Lost", "Voided", "Recalculated"]) {
    assert.match(docs.entries, new RegExp(term, "i"), `missing entry result: ${term}`);
  }

  assert.match(docs.entries, /Upcoming[\s\S]{0,180}(?:omits|without)[\s\S]{0,80}(?:badge|chip)/i, "Upcoming remains a review state without becoming a redundant entry-card tag");

  for (const term of ["Hit", "Miss", "Void", "Correct", "Wrong", "Upcoming", "Mentioned", "Not mentioned", "Under review"]) {
    assert.match(docs.entries, new RegExp(term, "i"), `missing pick result: ${term}`);
  }

  for (const [scenario, pattern] of [
    ["all picks hit", /all (?:picks )?hit/i],
    ["mixed hit/miss", /(?:mixed[\s\S]{0,60}hit[\s\S]{0,60}miss|miss[\s\S]{0,80}(?:remaining|other)[\s\S]{0,40}hit)/i],
    ["early loss", /(?:early loss|miss[\s\S]{0,120}(?:pending|unresolved)|wrong leg[\s\S]{0,120}(?:upcoming|live|settling|unresolved))/i],
    ["one pick voided", /(?:one|1) pick voided/i],
    ["fully voided", /fully voided/i],
    ["unresolved picks", /(?:unresolved picks|every pick unresolved)/i],
  ]) assert.match(docs.entries, pattern, `missing combo explanation: ${scenario}`);

  assert.match(docs.entries, /(?:leg count: 1–9|any positive submitted-entry count|no maximum)/i);
  assert.match(docs.entries, /No entries/i);
  assert.match(docs.entries, /(?:overall )?entry result/i);
  assert.match(docs.entries, /(?:individual )?pick result/i);
  assert.match(docs.entries, /segmented pressed-button (?:control|group)/i);
  assert.match(docs.entries, /aria-pressed="true"/i);
  assert.match(docs.entries, /standard Sports[\s\S]{0,120}four visible selections/i);
  assert.match(docs.entries, /Sports Combo[\s\S]{0,80}Recalculated/i);
  assert.match(docs.entries, /Crypto multiple-window compositions show six/i);
});

test("My entries handoff distinguishes phrase ambiguity from call-wide certification", () => {
  assert.match(docs.entries, /clear phrases retain[^\n]*`Mentioned` or `Not mentioned`/i);
  assert.match(docs.entries, /only entries that still depend on an ambiguous phrase remain Pending/i);
  assert.match(docs.entries, /known mismatch can make the entry Lost immediately/i);
  assert.match(docs.entries, /every phrase says `Pending certification`/i);
  assert.match(docs.entries, /Do not label every phrase `Under review`/i);
  assert.match(docs.entries, /exactly one phrase `Under review`/i);
  assert.match(docs.entries, /2–9 legs · multi-term combo/i);

  for (const parameter of ["entriesSportsCount", "entriesMentionsCount", "entriesCryptoCount", "entriesCultureCount"]) {
    assert.match(docs.entries, new RegExp(`${parameter}=none\\|<positive integer>`));
    assert.doesNotMatch(docs.entries, new RegExp(`${parameter}=none\\|1\\|2\\|3\\|4\\|5\\|6\\|7\\|8\\|9`));
  }

  for (const [name, source] of [
    ["README", docs.readme],
    ["component index", docs.componentIndex],
    ["component manifest", docs.manifest],
    ["feature requirements", docs.features],
    ["shared-components contract", docs.sharedComponents],
    ["route matrix", docs.routes],
    ["acceptance checklist", docs.acceptance],
    ["accessibility verification", docs.accessibility],
    ["visual-regression matrix", docs.visualRegression],
  ]) {
    assert.match(source, /Mentioned/i, `${name} must retain known Mention facts`);
    assert.match(source, /Not mentioned/i, `${name} must retain known non-Mention facts`);
    assert.match(source, /Under review/i, `${name} must distinguish phrase ambiguity`);
    assert.match(source, /Pending certification/i, `${name} must distinguish call-wide unavailable evidence`);
  }
});

test("My entries handoff defines the responsive product contract and canonical review route", () => {
  assert.match(docs.entries, /\?phase=0&section=entries/);
  assert.match(docs.entries, /desktop[\s\S]{0,100}(?:rail|sidepanel)/i);
  assert.match(docs.entries, /mobile[\s\S]{0,100}tab/i);
  assert.match(docs.entries, /1440(?:px)?/i);
  assert.match(docs.entries, /768(?:px)?/i);
  assert.match(docs.entries, /390(?:px)?/i);
  assert.match(docs.entries, /Portfolio/i);
  assert.match(docs.entries, /(?:never|not) a Portfolio bottom sheet/i);
  assert.match(docs.entries, /two-of-three|2-of-3/i);

  for (const [name, source] of [
    ["README", docs.readme],
    ["component index", docs.componentIndex],
    ["route matrix", docs.routes],
    ["shared-components contract", docs.sharedComponents],
    ["Phase 0 coverage", docs.coverage],
    ["acceptance checklist", docs.acceptance],
    ["accessibility verification", docs.accessibility],
    ["scope and sequencing", docs.scope],
    ["component state manifest", docs.manifest],
    ["visual-regression matrix", docs.visualRegression],
  ]) {
    assert.match(source, /entries-scenarios\.md/, `${name} must link the canonical My entries handoff`);
  }
});

test("My entries handoff defines the coverage matrix as an accessible scenario index", () => {
  assert.match(docs.entries, /Market-type coverage[\s\S]{0,200}interactive index/i);
  assert.match(docs.entries, /Every row is a direct route/i);
  assert.match(docs.entries, /entriesDomain=sports\|mentions\|crypto\|culture/);
  assert.match(docs.entries, /Change only (?:the selected|that) domain's (?:type\/composition control|composition controls)/i);
  assert.match(docs.entries, /Write `entriesDomain`[\s\S]{0,200}#entries-scenarios[\s\S]{0,80}URL/i);
  assert.match(docs.entries, /scroll[\s\S]{0,120}#entries-scenarios[\s\S]{0,160}(?:selected|matching) domain tab/i);
  assert.match(docs.entries, /Over(?: and |\/)Under[\s\S]{0,160}separate rows/i);
  assert.match(docs.entries, /Yes(?: and |\/)No[\s\S]{0,160}separate rows/i);
  assert.match(docs.entries, /(?:single-window and multiple-window|one\/multiple-window)[\s\S]{0,160}separate rows/i);
  assert.match(docs.entries, /Culture[\s\S]{0,120}binary[\s\S]{0,120}multi-outcome/i);
  assert.match(docs.entries, /partial[\s\S]{0,100}(?:normalizes to|becomes) `void`/i);
  assert.match(docs.entries, /early-loss[\s\S]{0,160}(?:normalizes to|becomes) `lost`/i);
});

test("My entries handoff defines one accessible tabbed scenario workspace", () => {
  assert.match(docs.entries, /one URL-backed \*\*Entry scenarios\*\* section at `#entries-scenarios`/i);
  assert.match(docs.entries, /does not render four long Sports, Mentions, Crypto, and Culture specimen sections/i);
  assert.match(docs.entries, /tablist contains exactly four tabs:[\s\S]{0,100}\*\*Sports\*\*[\s\S]{0,60}\*\*Mentions\*\*[\s\S]{0,60}\*\*Crypto\*\*[\s\S]{0,60}\*\*Culture\*\*/i);
  assert.match(docs.entries, /Exactly one tabpanel is visible and mounted/i);
  assert.match(docs.entries, /retains? its existing `entriesSports\*`, `entriesMentions\*`, `entriesCrypto\*`, or `entriesCulture\*` settings while inactive/i);
  assert.match(docs.entries, /Arrow keys move between tabs/i);
  assert.match(docs.entries, /roving keyboard focus/i);

  for (const [name, source] of [
    ["canonical entries contract", docs.entries],
    ["README", docs.readme],
    ["component index", docs.componentIndex],
    ["route matrix", docs.routes],
    ["shared-components contract", docs.sharedComponents],
    ["acceptance checklist", docs.acceptance],
  ]) {
    assert.doesNotMatch(source, /#entries-(?:sports|mentions|crypto|culture)\b/, `${name} must point to the consolidated #entries-scenarios workspace`);
  }
});

test("My entries handoff documents Culture with general-market semantics", () => {
  const culture = docs.entries.split("## Culture scenario family")[1]?.split("## Crypto scenario family")[0] ?? "";

  assert.match(culture, /MarketEntriesPanel/);
  assert.match(culture, /MarketEntryCard/);
  assert.match(culture, /binary/i);
  assert.match(culture, /multi-outcome/i);
  assert.match(culture, /Active/);
  assert.match(culture, /Won/);
  assert.match(culture, /Lost/);
  assert.match(culture, /Open/);
  assert.match(culture, /Resolved Yes/);
  assert.match(culture, /Resolved No/);
  assert.doesNotMatch(culture, /\b(?:Mentioned|Not mentioned|listening|transcript)\b/i);
});

test("Slip handoff defines one five-group workspace with a nested four-domain Core", () => {
  assert.match(docs.slips, /one URL-backed \*\*Slip workspace\*\* at `#slip-workspace` consolidates five review groups/i);
  assert.match(docs.slips, /\*\*Core\*\*[\s\S]{0,80}\*\*Conflicts\*\*[\s\S]{0,80}\*\*Recovery\*\*[\s\S]{0,80}\*\*Eligibility\*\*[\s\S]{0,80}\*\*Funding\*\*/i);
  assert.match(docs.slips, /\*\*Slip workspace groups\*\* tablist contains exactly five tabs/i);
  for (const anchor of ["slip-scenarios", "slip-composition", "slip-recovery", "slip-eligibility", "slip-funding"]) {
    assert.ok(docs.slips.includes(`\`#${anchor}\``), `${anchor} must remain a documented deep link`);
  }
  assert.match(docs.slips, /legacy `#slip-states` hash remains an alias for \*\*Conflicts\*\*/i);
  assert.match(docs.slips, /subsequent hash changes or browser Back\/Forward navigation resynchronize the selected panel/i);
  assert.match(docs.slips, /All five panels remain mounted behind native `hidden` states/i);
  assert.match(docs.slips, /switching groups and returning therefore preserves each panel's in-session controls/i);
  assert.match(docs.slips, /01 \| `#slip-workspace`[\s\S]{0,180}02 \| `#slip-messaging`[\s\S]{0,180}03 \| `#slip-coverage`/i);
  assert.match(docs.slips, /Coverage matrix closes the page as section 03/i);
  assert.match(docs.slips, /Inside Core, the `slipDomain` query parameter selects the visible specimen/i);
  assert.match(docs.slips, /does not render those domains as four separate documentation sections/i);
  assert.match(docs.slips, /slipDomain=sports/);
  assert.match(docs.slips, /slipDomain=mentions/);
  assert.match(docs.slips, /slipDomain=culture/);
  assert.match(docs.slips, /slipDomain=crypto/);
  assert.match(docs.slips, /tablist named \*\*Slip scenario domains\*\* contains exactly four tabs/i);
  assert.match(docs.slips, /\*\*Sports\*\*[\s\S]{0,80}\*\*Mentions\*\*[\s\S]{0,80}\*\*Culture\*\*[\s\S]{0,80}\*\*Crypto\*\*/i);
  assert.match(docs.slips, /Crypto restores its source default: two complete future windows, six legs, a \$50 amount/i);
  assert.match(docs.slips, /same `slip-scenarios-panel` tabpanel/i);
  assert.match(docs.slips, /inactive specimen wrappers use the native `hidden` state/i);
  assert.match(docs.slips, /Inactive specimens stay mounted/i);
  assert.match(docs.slips, /Left and Right Arrow wrap between tabs/i);
  assert.match(docs.slips, /Home and End select/i);
  assert.match(docs.slips, /does not scroll the page/i);
  assert.match(docs.slips, /Coverage matrix is the only complete scenario directory/i);

  for (const [name, source] of [
    ["canonical Slip contract", docs.slips],
    ["README", docs.readme],
    ["component index", docs.componentIndex],
    ["route matrix", docs.routes],
    ["shared-components contract", docs.sharedComponents],
    ["acceptance checklist", docs.acceptance],
  ]) {
    assert.doesNotMatch(source, /#(?:sports-slips|mentions-slips|crypto-slips)\b/, `${name} must point to the consolidated #slip-scenarios workspace`);
  }
});

test("Portfolio handoff defines one shared tabbed scenario workspace", () => {
  assert.match(docs.portfolio, /one URL-backed \*\*Portfolio scenarios\*\* workspace at `#portfolio-scenarios`/i);
  assert.match(docs.portfolio, /does not render six long Sports, Mentions, Crypto, Culture, Contest, and Streaks specimen sections/i);
  assert.match(docs.portfolio, /\*\*Portfolio scenario views\*\* tablist contains exactly six review tabs/i);
  assert.match(docs.portfolio, /\*\*Sports\*\*[\s\S]{0,120}\*\*Mentions\*\*[\s\S]{0,120}\*\*Crypto\*\*[\s\S]{0,120}\*\*Culture \/ general\*\*[\s\S]{0,120}\*\*Contests\*\*[\s\S]{0,120}\*\*Streaks\*\*/i);
  assert.match(docs.portfolio, /Exactly one tabpanel is visible and mounted/i);
  assert.match(docs.portfolio, /stable panel ID is `portfolio-scenarios-panel`/i);
  assert.match(docs.portfolio, /portfolioDomain=sports\|mentions\|crypto\|culture\|contests\|streaks/);
  assert.doesNotMatch(docs.portfolio, /\bMaster\b|portfolioDomain=master|portfolioMaster/i, "the retired Master reference must not remain in the canonical handoff");
  assert.match(docs.portfolio, /exactly \*\*92 live scenarios\*\* across six domains/i);
  assert.match(docs.portfolio, /67 retained originals[\s\S]+25 additive records/i);
  assert.match(docs.portfolio, /there is no synthetic reference view/i);
  for (const id of ["nfl-combo-pregame", "nfl-spread-won", "nfl-spread-lost", "nfl-total-lost", "nfl-game-prop-live", "nfl-game-prop-won", "nfl-game-prop-lost", "nfl-prop-won", "general-binary-no-won", "general-binary-no-lost", "culture-binary-lost", "culture-awards-lost", "contest-lost-one", "contest-won-multi"]) {
    assert.match(docs.portfolio, new RegExp(`\\b${id}\\b`), `${id} must remain documented as an additive state`);
  }
  assert.match(docs.portfolio, /Culture Void\/refunded is explicitly covered for every applicable Culture entry shape/i);
  assert.match(docs.portfolio, /Contest Void is \*\*Decision required\*\*/i);
  assert.match(docs.portfolio, /Entry-level Void is therefore N\/A for Streaks/i);
  assert.match(docs.portfolio, /Editing this file alone does not update the prototype/i);
  assert.match(docs.portfolio, /changes only `portfolioDomain`/i);
  assert.match(docs.portfolio, /does not reset the shared viewport or any family's selected scenario/i);
  assert.match(docs.portfolio, /scenario workspace begins directly with its review tabs and active evidence controls/i);
  assert.match(docs.portfolio, /does not repeat the page title or add a second explanatory intro/i);
  assert.match(docs.portfolio, /visible labelled pressed-button groups, not native dropdowns/i);
  assert.match(docs.portfolio, /Crypto groups by `composition`[\s\S]{0,180}Contests groups by `entryCount`/i);
  assert.match(docs.portfolio, /Switching between equivalent groups preserves the current lifecycle/i);
  assert.match(docs.portfolio, /\*\*Scenario family\*\* group first separates \*\*Single\*\*, \*\*Combo\*\*, and \*\*Operations\*\*/i);
  assert.match(docs.portfolio, /\*\*Scenario family\*\*/i);
  for (const market of ["Moneyline", "Spread / puck line", "Full-game total", "Game props", "Player props"]) {
    assert.match(docs.portfolio, new RegExp(market.replace(/[.*+?^${}()|[\\]\\]/g, "\\$&"), "i"), `Portfolio handoff is missing the grouped Sports market: ${market}`);
  }
  assert.match(docs.portfolio, /portfolioSports=<scenario-key>[^\n]*source of truth/i);
  assert.match(docs.portfolio, /preserves the current lifecycle/i);
  assert.match(docs.portfolio, /Phase 6 Live Sports Combo exposes \*\*Picks in entry\*\* values 2–9/i);
  assert.match(docs.portfolio, /Single selection[\s\S]{0,120}exactly one pick[\s\S]{0,160}Multiple selections[\s\S]{0,120}2–9/i);
  assert.match(docs.portfolio, /page can never show Single with 2–9 picks or Multiple with one pick/i);
  assert.match(docs.portfolio, /portfolioSportsPicks=2\|3\|4\|5\|6\|7\|8\|9/);
  assert.match(docs.portfolio, /portfolioMentionsPicks=1\|2\|3\|4\|5\|6\|7\|8\|9/);
  assert.match(docs.portfolio, /zero picks is never a valid state/i);
  assert.match(docs.portfolio, /legacy `comboSize=2\.\.9` parameter remains accepted/i);
  assert.match(docs.routes, /`portfolioSportsPicks=2\.\.9` controls the Phase 6 live Sports Combo and the supplemental operational-Combo audit/i);
  assert.match(docs.routes, /portfolioMentionsPicks[\s\S]{0,160}`1` is Single and `2\.\.9` are Multiple/i);
  assert.match(docs.portfolio, /coverage remains enforced by the registry and automated safeguards without rendering a second matrix/i);
  assert.match(docs.portfolio, /portfolioViewport=both\|desktop\|responsive\|mobile/);
  assert.match(docs.portfolio, /Desktop \+ mobile[^\n]{0,120}(?:first|default)|(?:first|default)[^\n]{0,120}Desktop \+ mobile/i);
  assert.match(docs.portfolio, /Desktop \+ mobile[\s\S]{0,80}default review mode for every category tab[\s\S]{0,180}full-width desktop card\/sidepanel renders first[\s\S]{0,120}mobile card\/bottom-sheet follows below/i);
  assert.match(docs.portfolio, /Focused Desktop, Responsive · 768px, and Mobile · 390px modes remain available and URL-addressable/i);
  assert.match(docs.portfolio, /actual isolated 768px CSS viewport/i);
  assert.match(docs.portfolio, /768px state must not receive the phone-only grab handle/i);
  assert.match(docs.portfolio, /Desktop and responsive details are sidepanels; mobile details are bottom sheets/i);
  assert.match(docs.portfolio, /Local lifecycle audit · non-shipping[\s\S]{0,160}active card\/detail pair/i);
  assert.match(docs.portfolio, /Previous\/next entry controls and the X are omitted on mobile/i);
  assert.match(docs.portfolio, /Dismissal uses the supported drag-down gesture, backdrop, or Escape/i);
  assert.match(docs.portfolio, /env\(safe-area-inset-bottom\)/i);
  assert.match(docs.accessibility, /Portfolio detail panels expose modal dialog semantics[\s\S]{0,260}return focus to the exact invoking control/i);
  assert.match(docs.routes, /portfolioViewport=both\|desktop\|responsive\|mobile/);
  assert.match(docs.routes, /768px state uses responsive card reflow and a right sidepanel/i);
  assert.match(docs.acceptance, /fluid full-width Desktop, true 768px Responsive, and true 390px Mobile presentations/i);
  assert.match(docs.visualRegression, /portfolioViewport=both/);
  assert.match(docs.visualRegression, /portfolioViewport=desktop\|responsive\|mobile/);
  assert.match(docs.portfolio, /portfolioStreaks=streak-ready\|streak-voided\|streak-pending\|streak-completed\|streak-expired\|streak-ended/);
  for (const state of ["Ready", "Voided", "Pending", "Completed", "Time expired", "Incorrect"]) assert.match(docs.portfolio, new RegExp(state, "i"));

  for (const [name, source] of [
    ["canonical Portfolio contract", docs.portfolio],
    ["README", docs.readme],
    ["component index", docs.componentIndex],
    ["route matrix", docs.routes],
    ["shared-components contract", docs.sharedComponents],
    ["acceptance checklist", docs.acceptance],
  ]) {
    assert.doesNotMatch(source, /#portfolio-(?:sports|mentions|crypto|culture|contests)\b/, `${name} must point to the consolidated #portfolio-scenarios workspace`);
  }
});

test("Portfolio handoff documents shipping Culture fixtures with general-market semantics", () => {
  const culture = docs.portfolio.split("### Culture entries")[1]?.split("### Contest entries")[0] ?? "";

  assert.match(docs.portfolio, /shipping Portfolio (?:document|renderer)/i);
  assert.match(culture, /binary/i);
  assert.match(culture, /multi-outcome/i);
  assert.match(culture, /open/i);
  assert.match(culture, /resolved/i);
  assert.match(culture, /Yes\/No/i);
  assert.match(culture, /official (?:result|outcome)|market-specific fact/i);
  assert.doesNotMatch(culture, /Mention-derived|Culture (?:entries|details)[^\n]*(?:use|show)[^\n]*(?:listening|mentioned|transcript|phrases?)/i);
  assert.match(docs.portfolio, /timing[^\n]{0,80}(?:unknown|no reliable)|no reliable (?:future )?event date|unknowable date/i);
  assert.match(docs.acceptance, /Culture[\s\S]{0,240}binary[\s\S]{0,120}multi-outcome/i);
  assert.match(docs.componentIndex, /PortfolioSpecimenFrame[^\n]+fixtures[^\n]+Culture/i);
  assert.match(docs.componentIndex, /shipping `public\/portfolio\/index\.html`/i);
  assert.match(docs.portfolio, /standalone Yes\/No[\s\S]{0,180}Active, Won, and Lost/i);
  assert.match(docs.portfolio, /Binary and independently resolving multi-outcome entries each expose Active, Won, and Lost/i);
});
