import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import ts from "typescript";

const read = (path) => readFile(new URL(`../${path}`, import.meta.url), "utf8");

async function loadRegistry() {
  const source = await read("app/search/registry.ts");
  const output = ts.transpileModule(source, {
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext },
  }).outputText;
  return import(`data:text/javascript;base64,${Buffer.from(output).toString("base64")}`);
}

const destination = { type: "detail-market", marketId: "btc-june" };
const candidate = (overrides = {}) => ({
  id: "market-btc-june",
  kind: "Market",
  category: "Crypto",
  title: "What price will Bitcoin hit in June?",
  meta: "Crypto · Bitcoin",
  aliases: [
    { value: "BTC", role: "symbol" },
    { value: "BTC 70k", role: "contract", display: "Matched outcome: Above $70,000" },
  ],
  introducedInPhase: 11,
  lifecycle: "open",
  actionable: true,
  destination,
  source: "DETAIL_MARKETS",
  sourceId: "btc-june",
  coverageStatus: "indexed",
  ...overrides,
});

test("canonical search registry validates IDs, destinations, exclusions, and historical actionability", async () => {
  const registry = await loadRegistry();
  const candidates = [
    candidate(),
    candidate({ id: "contest-settled", kind: "Contest", category: "Contests", title: "BTC Daily Price", aliases: [], lifecycle: "settled", actionable: false, destination: { type: "contest", contestId: "btc-daily-settled", state: "settled" }, source: "CONTEST_LOBBY_ITEMS", sourceId: "btc-daily-settled" }),
    candidate({ id: "player-unmapped", kind: "Player", category: "Sports", title: "Unmapped Player", aliases: [], introducedInPhase: 15, lifecycle: undefined, actionable: false, destination: undefined, source: "PLAYER_PROFILES", sourceId: "Unmapped Player", coverageStatus: "excluded", exclusionReason: "Missing team mapping and a valid player destination" }),
  ];
  assert.deepEqual(registry.validateSearchRegistry(candidates), { valid: true, errors: [] });
  assert.equal(registry.summarizeSearchCoverage(candidates, 11).historical, 1);
  assert.equal(registry.summarizeSearchCoverage(candidates, 15).excluded, 1);
});

test("aliases resolve to one parent and exact historical matches remain findable", async () => {
  const registry = await loadRegistry();
  const historical = candidate({ id: "market-btc-resolved", title: "Bitcoin June final", meta: "Resolved · Final result available", lifecycle: "resolved", actionable: false });
  const rows = [candidate(), historical];
  const aliasResults = registry.findSearchResults(rows, "BTC 70k", 11);
  assert.equal(aliasResults.length, 2);
  assert.equal(aliasResults[0].id, "market-btc-june");
  assert.equal(aliasResults[0].matchedAlias.display, "Matched outcome: Above $70,000");
  assert.equal(new Set(aliasResults.map((result) => result.id)).size, aliasResults.length, "aliases must not create standalone rows");

  const exactHistorical = registry.findSearchResults(rows, "Bitcoin June final", 11);
  assert.equal(exactHistorical[0].id, "market-btc-resolved");
  assert.equal(exactHistorical[0].actionable, false);
});

test("open and live results win lifecycle tie-breaks while advanced kinds stay in Phase 15", async () => {
  const registry = await loadRegistry();
  const rows = [
    candidate({ id: "open", title: "Bitcoin", aliases: [] }),
    candidate({ id: "settled", title: "Bitcoin", aliases: [], lifecycle: "resolved", actionable: false }),
    candidate({ id: "team-dallas", kind: "Team", category: "Sports", title: "Dallas Cowboys", aliases: [{ value: "Dallas", role: "team" }], introducedInPhase: 15, destination: { type: "team", teamKey: "DALF", league: "NFL" }, source: "TEAM", sourceId: "DALF" }),
  ];
  assert.equal(registry.findSearchResults(rows, "Bitcoin", 11)[0].id, "open");
  assert.equal(registry.indexedSearchEntities(rows, 11).some((row) => row.kind === "Team"), false);
  assert.equal(registry.indexedSearchEntities(rows, 14).some((row) => row.kind === "Team"), false);
  assert.equal(registry.indexedSearchEntities(rows, 15).some((row) => row.kind === "Team"), true);
});

test("actionable players lead broad matches without displacing an exact player search", async () => {
  const registry = await loadRegistry();
  const player = (overrides) => candidate({
    kind: "Player",
    category: "Sports",
    introducedInPhase: 15,
    destination: { type: "player", name: overrides.title, teamKey: "DALF" },
    source: "TEAM_AVAILABILITY",
    ...overrides,
  });
  const rows = [
    player({ id: "dallas-goedert", title: "Dallas Goedert", aliases: [{ value: "Philadelphia Eagles", role: "team" }], actionable: false }),
    player({ id: "ceedee-lamb", title: "CeeDee Lamb", aliases: [{ value: "Dallas Cowboys", role: "team" }], actionable: true }),
    player({ id: "dak-prescott", title: "Dak Prescott", aliases: [{ value: "Dallas Cowboys", role: "team" }], actionable: true }),
  ];

  assert.deepEqual(registry.findSearchResults(rows, "Dallas", 15).map((result) => result.id), ["ceedee-lamb", "dak-prescott", "dallas-goedert"]);
  assert.equal(registry.findSearchResults(rows, "Dallas Goedert", 15)[0].id, "dallas-goedert");
});

test("result groups prioritize events over teams", async () => {
  const registry = await loadRegistry();
  const rows = [
    { ...candidate({ id: "team-dallas", kind: "Team", title: "Dallas Cowboys", aliases: [], introducedInPhase: 15, destination: { type: "team", teamKey: "DALF" } }), score: 500 },
    { ...candidate({ id: "event-dallas", kind: "Event", title: "Dallas at Denver", aliases: [], destination: { type: "sports-game", gameId: "nfl-dallas-denver" } }), score: 500 },
  ];
  assert.deepEqual(registry.groupSearchResults(rows).map((group) => group.kind), ["Event", "Team"]);
});

test("grouping promotes exact-title entities and deduplicates broad contest families", async () => {
  const registry = await loadRegistry();
  const rows = registry.findSearchResults([
    candidate({ id: "league-nfl", kind: "League", category: "Sports", title: "NFL", aliases: [], destination: { type: "league", league: "NFL" } }),
    candidate({ id: "event-nfl", kind: "Event", category: "Sports", title: "Buffalo at Kansas City", aliases: [{ value: "NFL", role: "synonym" }], destination: { type: "sports-game", gameId: "kc-buf" } }),
    candidate({ id: "nba-live", kind: "Contest", category: "Contests", title: "NBA 7-Day Survivor", aliases: [{ value: "NBA", role: "subject" }], lifecycle: "live", destination: { type: "contest", contestId: "nba-live", state: "live" } }),
    candidate({ id: "nba-settled", kind: "Contest", category: "Contests", title: "NBA 7-Day Survivor", aliases: [{ value: "NBA", role: "subject" }], lifecycle: "settled", actionable: false, destination: { type: "contest", contestId: "nba-settled", state: "settled" } }),
  ], "NFL", 15);
  assert.equal(registry.groupSearchResults(rows, 4, "NFL")[0].kind, "League");

  const nbaRows = registry.findSearchResults([
    candidate({ id: "nba-live", kind: "Contest", category: "Contests", title: "NBA 7-Day Survivor", aliases: [{ value: "NBA", role: "subject" }], lifecycle: "live", destination: { type: "contest", contestId: "nba-live", state: "live" } }),
    candidate({ id: "nba-settled", kind: "Contest", category: "Contests", title: "NBA 7-Day Survivor", aliases: [{ value: "NBA", role: "subject" }], lifecycle: "settled", actionable: false, destination: { type: "contest", contestId: "nba-settled", state: "settled" } }),
  ], "NBA", 14);
  assert.equal(registry.groupSearchResults(nbaRows, 4, "NBA")[0].results.length, 1);
});

test("product candidate adapters cover every platform source and preserve typed routes", async () => {
  const page = await read("app/page.tsx");
  for (const source of ["LEAGUES", "GAMES", "DETAIL_MARKETS", "CONTEST_LOBBY_ITEMS", "TEAM", "TEAM_AVAILABILITY", "PLAYER_PROFILES", "SOCIAL_USERS", "AGGREGATE_SEARCH_DEFINITIONS"]) {
    assert.match(page, new RegExp(`source: "${source}"|for \\(const .* of ${source}\\)|Object\\.entries\\(${source}\\)|Object\\.values\\(${source}\\)`), `${source} must feed or be audited by the candidate builder`);
  }
  assert.match(page, /const SEARCH_ENTITY_CANDIDATES = buildSearchCandidates\(\)/);
  assert.match(page, /market\.topic !== category \? market\.topic : undefined/, "Search metadata must not repeat a category when the topic has the same label");
  assert.match(page, /coverageStatus: "excluded"[\s\S]*?Missing team mapping and a valid player destination/);
  assert.match(page, /destination: \{ type: "contest", contestId: contest\.id, state: contest\.state \}/);
  assert.match(page, /searchTarget=\{contestSearchTarget\}/);
  assert.match(page, /data-contest-id=\{contest\.id\}/);
  assert.doesNotMatch(page, /Object\.values\(TEAM\)\.find\(/, "ambiguous teams must not collapse to the first match");
});

test("foundational search expands supported league queries in the new cumulative sequence", async () => {
  const page = await read("app/page.tsx");
  assert.match(page, /introducedInPhase: league === "NFL" \? 11 : league === "NHL" \? 13 : 14/);
  assert.match(page, /introducedInPhase: game\.league === "NFL" \? 11 : game\.league === "NHL" \? 13 : 14/);
  assert.match(page, /indexedSearchEntities\(SEARCH_ENTITY_CANDIDATES, 11\)/);
  assert.match(page, /demoPhase >= 11 && <div[\s\S]*?GlobalSearchField/);
});

test("product search and component documentation expose real keyboard and coverage contracts", async () => {
  const [page, docs] = await Promise.all([read("app/page.tsx"), read("docs/handoff/search-coverage.md")]);
  for (const semantic of ["role=\"combobox\"", "aria-activedescendant", "aria-controls", "ArrowDown", "ArrowUp"]) assert.match(page, new RegExp(semantic));
  assert.match(page, /PhaseSearchCoverageSpecimen phase=\{11\}/);
  assert.match(page, /PhaseSearchCoverageSpecimen phase=\{15\}/);
  assert.match(page, /PhaseSearchLifecycleSpecimen/);
  assert.match(page, /PhaseSearchKeyboardSpecimen/);
  assert.match(docs, /source registries → candidate inventory → indexed or explicitly excluded/);
  assert.match(docs, /Aliases never create a standalone Contract/);
  assert.match(docs, /zero unexplained missing entities/i);
});
