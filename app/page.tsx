"use client";

import { useMemo, useState } from "react";

type LeagueId = "NFL" | "NBA" | "NHL";
type ViewId = "games" | "props";
type MarketSection = "all" | "crypto" | "sports";

type Team = {
  abbr: string;
  city: string;
  name: string;
  record: string;
  color: string;
  ink: string;
};

type Selection = {
  id: string;
  gameId: string;
  league: LeagueId;
  group: string;
  label: string;
  detail: string;
  multiplier: number;
  team?: string;
  suspended?: boolean;
  blockedWith?: string[];
};

type Game = {
  id: string;
  league: LeagueId;
  day: string;
  time: string;
  broadcast: string;
  away: Team;
  home: Team;
  selections: Selection[];
  props: Selection[];
};

type Prebuilt = {
  id: string;
  title: string;
  reason: string;
  evidence: string[];
  gameId: string;
  legIds: string[];
  popular: string;
};

const CRYPTO_ASSETS = [
  { id: "btc", symbol: "BTC", name: "Bitcoin", color: "#ffac00", price: "$68,420", change: "+2.4%", up: 1.76, down: 2.08 },
  { id: "eth", symbol: "ETH", name: "Ethereum", color: "#00c5ff", price: "$3,842", change: "+1.7%", up: 1.82, down: 1.99 },
  { id: "sol", symbol: "SOL", name: "Solana", color: "#c248ff", price: "$184.20", change: "−0.6%", up: 2.04, down: 1.78 },
];

const MENTION_MARKETS = [
  { id: "fed-inflation", speaker: "Fed press conference", question: "Will “inflation” be mentioned 10 or more times?", yes: 1.86, no: 1.92 },
  { id: "earnings-ai", speaker: "Technology earnings call", question: "Will “artificial intelligence” be mentioned?", yes: 1.54, no: 2.42 },
  { id: "mayor-transit", speaker: "City policy address", question: "Will the mayor mention public transit?", yes: 2.12, no: 1.71 },
];

const MIXED_MARKETS = [
  { id: "mix-btc", category: "Crypto", title: "Bitcoin above $70,000 at Friday’s close", meta: "Locks Friday · 3:00 PM CT", left: "Yes 2.24x", right: "No 1.68x" },
  { id: "mix-nfl", category: "Sports", title: "Buffalo at Kansas City", meta: "Sunday · 7:20 PM CT", left: "Chiefs 1.67x", right: "Bills 2.16x" },
  { id: "mix-mention", category: "Mention", title: "Will “inflation” be said 10 or more times?", meta: "Fed press conference", left: "Yes 1.86x", right: "No 1.92x" },
  { id: "mix-eth", category: "Crypto", title: "Ethereum price up in the next 15 minutes", meta: "Rolling window", left: "Up 1.82x", right: "Down 1.99x" },
];

const TEAM: Record<string, Team> = {
  // Team palette values are identity imagery, matching the tricode-chip treatment
  // in the Survivor prototypes. They are not reusable Longshot UI state colors.
  KC: { abbr: "KC", city: "Kansas City", name: "Chiefs", record: "11-3", color: "#e31837", ink: "#ffffff" },
  BUF: { abbr: "BUF", city: "Buffalo", name: "Bills", record: "10-4", color: "#00338d", ink: "#ffffff" },
  SF: { abbr: "SF", city: "San Francisco", name: "49ers", record: "9-5", color: "#aa0000", ink: "#ffffff" },
  PHI: { abbr: "PHI", city: "Philadelphia", name: "Eagles", record: "11-3", color: "#004c54", ink: "#ffffff" },
  GB: { abbr: "GB", city: "Green Bay", name: "Packers", record: "8-6", color: "#203731", ink: "#ffb612" },
  DET: { abbr: "DET", city: "Detroit", name: "Lions", record: "10-4", color: "#0076b6", ink: "#ffffff" },
  OKC: { abbr: "OKC", city: "Oklahoma City", name: "Thunder", record: "45-11", color: "#007ac1", ink: "#ffffff" },
  BOS: { abbr: "BOS", city: "Boston", name: "Celtics", record: "42-14", color: "#007a33", ink: "#ffffff" },
  LAL: { abbr: "LAL", city: "Los Angeles", name: "Lakers", record: "34-22", color: "#552583", ink: "#fdb927" },
  NYK: { abbr: "NYK", city: "New York", name: "Knicks", record: "37-19", color: "#f58426", ink: "#ffffff" },
  DEN: { abbr: "DEN", city: "Denver", name: "Nuggets", record: "39-17", color: "#0e2240", ink: "#fec524" },
  MIL: { abbr: "MIL", city: "Milwaukee", name: "Bucks", record: "33-23", color: "#00471b", ink: "#eee1c6" },
  EDM: { abbr: "EDM", city: "Edmonton", name: "Oilers", record: "34-17-5", color: "#041e42", ink: "#ff4c00" },
  COL: { abbr: "COL", city: "Colorado", name: "Avalanche", record: "36-16-4", color: "#6f263d", ink: "#ffffff" },
  NYR: { abbr: "NYR", city: "New York", name: "Rangers", record: "30-21-5", color: "#0038a8", ink: "#ffffff" },
  TOR: { abbr: "TOR", city: "Toronto", name: "Maple Leafs", record: "35-18-3", color: "#00205b", ink: "#ffffff" },
  VGK: { abbr: "VGK", city: "Vegas", name: "Golden Knights", record: "33-19-4", color: "#b4975a", ink: "#111215" },
  DAL: { abbr: "DAL", city: "Dallas", name: "Stars", record: "37-15-4", color: "#006847", ink: "#ffffff" },
};

const s = (
  id: string,
  gameId: string,
  league: LeagueId,
  group: string,
  label: string,
  detail: string,
  multiplier: number,
  team?: string,
  options: Partial<Selection> = {},
): Selection => ({ id, gameId, league, group, label, detail, multiplier, team, ...options });

const GAMES: Game[] = [
  {
    id: "kc-buf",
    league: "NFL",
    day: "Sunday, Sep 13",
    time: "7:20 PM CT",
    broadcast: "Sunday Night Football",
    away: TEAM.BUF,
    home: TEAM.KC,
    selections: [
      s("kc-ml", "kc-buf", "NFL", "moneyline", "Chiefs", "Moneyline", 1.67, "KC", { blockedWith: ["buf-ml", "buf-spread"] }),
      s("buf-ml", "kc-buf", "NFL", "moneyline", "Bills", "Moneyline", 2.16, "BUF", { blockedWith: ["kc-ml", "kc-spread"] }),
      s("kc-spread", "kc-buf", "NFL", "spread", "Chiefs -3.5", "Spread", 1.91, "KC", { blockedWith: ["buf-spread", "buf-ml"] }),
      s("buf-spread", "kc-buf", "NFL", "spread", "Bills +3.5", "Spread", 1.91, "BUF", { blockedWith: ["kc-spread", "kc-ml"] }),
      s("kc-over", "kc-buf", "NFL", "total", "Over 47.5", "Game total", 1.88),
      s("kc-under", "kc-buf", "NFL", "total", "Under 47.5", "Game total", 1.94),
    ],
    props: [
      s("mahomes-275", "kc-buf", "NFL", "Mahomes pass yards", "Over 275.5", "Patrick Mahomes passing yards", 1.83, "KC"),
      s("mahomes-2td", "kc-buf", "NFL", "Mahomes pass TDs", "2+ touchdowns", "Patrick Mahomes passing TDs", 1.62, "KC"),
      s("allen-50rush", "kc-buf", "NFL", "Allen rush yards", "Over 49.5", "Josh Allen rushing yards", 1.86, "BUF"),
      s("cook-65rush", "kc-buf", "NFL", "Cook rush yards", "Over 64.5", "James Cook rushing yards", 1.92, "BUF", { suspended: true }),
      s("kelce-6rec", "kc-buf", "NFL", "Kelce receptions", "6+ receptions", "Travis Kelce receptions", 1.74, "KC"),
      s("shakir-50rec", "kc-buf", "NFL", "Shakir receiving", "50+ yards", "Khalil Shakir receiving yards", 1.81, "BUF"),
    ],
  },
  {
    id: "sf-phi",
    league: "NFL",
    day: "Sunday, Sep 13",
    time: "3:25 PM CT",
    broadcast: "Game of the week",
    away: TEAM.SF,
    home: TEAM.PHI,
    selections: [
      s("phi-ml", "sf-phi", "NFL", "moneyline", "Eagles", "Moneyline", 1.74, "PHI"),
      s("sf-ml", "sf-phi", "NFL", "moneyline", "49ers", "Moneyline", 2.04, "SF"),
      s("phi-spread", "sf-phi", "NFL", "spread", "Eagles -2.5", "Spread", 1.9, "PHI"),
      s("sf-spread", "sf-phi", "NFL", "spread", "49ers +2.5", "Spread", 1.92, "SF"),
      s("sf-over", "sf-phi", "NFL", "total", "Over 45.5", "Game total", 1.89),
      s("sf-under", "sf-phi", "NFL", "total", "Under 45.5", "Game total", 1.93),
    ],
    props: [
      s("hurts-rush", "sf-phi", "NFL", "Hurts rush yards", "Over 39.5", "Jalen Hurts rushing yards", 1.78, "PHI"),
      s("brown-75", "sf-phi", "NFL", "Brown receiving", "75+ yards", "A.J. Brown receiving yards", 1.88, "PHI"),
      s("cmc-td", "sf-phi", "NFL", "McCaffrey TD", "Anytime TD", "Christian McCaffrey to score", 1.65, "SF"),
      s("purdy-250", "sf-phi", "NFL", "Purdy pass yards", "250+ yards", "Brock Purdy passing yards", 1.73, "SF"),
    ],
  },
  {
    id: "gb-det",
    league: "NFL",
    day: "Monday, Sep 14",
    time: "7:15 PM CT",
    broadcast: "Monday Night Football",
    away: TEAM.GB,
    home: TEAM.DET,
    selections: [
      s("det-ml", "gb-det", "NFL", "moneyline", "Lions", "Moneyline", 1.58, "DET"),
      s("gb-ml", "gb-det", "NFL", "moneyline", "Packers", "Moneyline", 2.34, "GB"),
      s("det-spread", "gb-det", "NFL", "spread", "Lions -4.5", "Spread", 1.91, "DET"),
      s("gb-spread", "gb-det", "NFL", "spread", "Packers +4.5", "Spread", 1.91, "GB"),
      s("gb-over", "gb-det", "NFL", "total", "Over 49.5", "Game total", 1.87),
      s("gb-under", "gb-det", "NFL", "total", "Under 49.5", "Game total", 1.95),
    ],
    props: [
      s("goff-2td", "gb-det", "NFL", "Goff pass TDs", "2+ touchdowns", "Jared Goff passing TDs", 1.55, "DET"),
      s("gibbs-85", "gb-det", "NFL", "Gibbs scrimmage", "85+ yards", "Jahmyr Gibbs scrimmage yards", 1.68, "DET"),
      s("love-250", "gb-det", "NFL", "Love pass yards", "250+ yards", "Jordan Love passing yards", 1.82, "GB"),
      s("reed-50", "gb-det", "NFL", "Reed receiving", "50+ yards", "Jayden Reed receiving yards", 1.76, "GB"),
    ],
  },
  {
    id: "okc-bos",
    league: "NBA",
    day: "Wednesday, Oct 21",
    time: "6:30 PM CT",
    broadcast: "National TV",
    away: TEAM.OKC,
    home: TEAM.BOS,
    selections: [
      s("bos-ml", "okc-bos", "NBA", "moneyline", "Celtics", "Moneyline", 1.8, "BOS", { blockedWith: ["okc-ml", "okc-spread"] }),
      s("okc-ml", "okc-bos", "NBA", "moneyline", "Thunder", "Moneyline", 1.98, "OKC", { blockedWith: ["bos-ml", "bos-spread"] }),
      s("bos-spread", "okc-bos", "NBA", "spread", "Celtics -1.5", "Spread", 1.91, "BOS", { blockedWith: ["okc-spread", "okc-ml"] }),
      s("okc-spread", "okc-bos", "NBA", "spread", "Thunder +1.5", "Spread", 1.91, "OKC", { blockedWith: ["bos-spread", "bos-ml"] }),
      s("nba-over", "okc-bos", "NBA", "total", "Over 228.5", "Game total", 1.9),
      s("nba-under", "okc-bos", "NBA", "total", "Under 228.5", "Game total", 1.92),
    ],
    props: [
      s("sga-30", "okc-bos", "NBA", "Gilgeous-Alexander points", "30+ points", "Shai Gilgeous-Alexander points", 1.72, "OKC"),
      s("sga-6ast", "okc-bos", "NBA", "Gilgeous-Alexander assists", "6+ assists", "Shai Gilgeous-Alexander assists", 1.78, "OKC"),
      s("tatum-25", "okc-bos", "NBA", "Tatum points", "25+ points", "Jayson Tatum points", 1.57, "BOS"),
      s("tatum-3three", "okc-bos", "NBA", "Tatum threes", "3+ threes", "Jayson Tatum made threes", 1.74, "BOS"),
      s("chet-2blk", "okc-bos", "NBA", "Holmgren blocks", "2+ blocks", "Chet Holmgren blocks", 1.84, "OKC"),
    ],
  },
  {
    id: "lal-nyk",
    league: "NBA",
    day: "Wednesday, Oct 21",
    time: "9:00 PM CT",
    broadcast: "Late game",
    away: TEAM.NYK,
    home: TEAM.LAL,
    selections: [
      s("lal-ml", "lal-nyk", "NBA", "moneyline", "Lakers", "Moneyline", 1.86, "LAL"),
      s("nyk-ml", "lal-nyk", "NBA", "moneyline", "Knicks", "Moneyline", 1.94, "NYK"),
      s("lal-spread", "lal-nyk", "NBA", "spread", "Lakers -1.5", "Spread", 1.91, "LAL"),
      s("nyk-spread", "lal-nyk", "NBA", "spread", "Knicks +1.5", "Spread", 1.91, "NYK"),
      s("lal-over", "lal-nyk", "NBA", "total", "Over 224.5", "Game total", 1.89),
      s("lal-under", "lal-nyk", "NBA", "total", "Under 224.5", "Game total", 1.93),
    ],
    props: [
      s("brunson-25", "lal-nyk", "NBA", "Brunson points", "25+ points", "Jalen Brunson points", 1.62, "NYK"),
      s("bridges-2three", "lal-nyk", "NBA", "Bridges threes", "2+ threes", "Mikal Bridges made threes", 1.55, "NYK"),
      s("luka-8ast", "lal-nyk", "NBA", "Doncic assists", "8+ assists", "Luka Doncic assists", 1.8, "LAL"),
      s("reaves-20", "lal-nyk", "NBA", "Reaves points", "20+ points", "Austin Reaves points", 1.88, "LAL", { suspended: true }),
    ],
  },
  {
    id: "den-mil",
    league: "NBA",
    day: "Thursday, Oct 22",
    time: "7:00 PM CT",
    broadcast: "Prime time",
    away: TEAM.DEN,
    home: TEAM.MIL,
    selections: [
      s("mil-ml", "den-mil", "NBA", "moneyline", "Bucks", "Moneyline", 2.02, "MIL"),
      s("den-ml", "den-mil", "NBA", "moneyline", "Nuggets", "Moneyline", 1.78, "DEN"),
      s("mil-spread", "den-mil", "NBA", "spread", "Bucks +2.5", "Spread", 1.9, "MIL"),
      s("den-spread", "den-mil", "NBA", "spread", "Nuggets -2.5", "Spread", 1.92, "DEN"),
      s("den-over", "den-mil", "NBA", "total", "Over 232.5", "Game total", 1.88),
      s("den-under", "den-mil", "NBA", "total", "Under 232.5", "Game total", 1.94),
    ],
    props: [
      s("jokic-triple", "den-mil", "NBA", "Jokic triple-double", "Triple-double", "Nikola Jokic triple-double", 3.8, "DEN"),
      s("giannis-30", "den-mil", "NBA", "Antetokounmpo points", "30+ points", "Giannis Antetokounmpo points", 1.66, "MIL"),
      s("jokic-10ast", "den-mil", "NBA", "Jokic assists", "10+ assists", "Nikola Jokic assists", 1.95, "DEN"),
      s("giannis-10reb", "den-mil", "NBA", "Antetokounmpo rebounds", "10+ rebounds", "Giannis Antetokounmpo rebounds", 1.58, "MIL"),
    ],
  },
  {
    id: "edm-col",
    league: "NHL",
    day: "Friday, Oct 9",
    time: "8:00 PM CT",
    broadcast: "Western spotlight",
    away: TEAM.EDM,
    home: TEAM.COL,
    selections: [
      s("col-ml", "edm-col", "NHL", "moneyline", "Avalanche", "Moneyline", 1.84, "COL", { blockedWith: ["edm-ml", "edm-puck"] }),
      s("edm-ml", "edm-col", "NHL", "moneyline", "Oilers", "Moneyline", 1.96, "EDM", { blockedWith: ["col-ml", "col-puck"] }),
      s("col-puck", "edm-col", "NHL", "spread", "Avalanche -1.5", "Puck line", 2.38, "COL", { blockedWith: ["edm-puck", "edm-ml"] }),
      s("edm-puck", "edm-col", "NHL", "spread", "Oilers +1.5", "Puck line", 1.58, "EDM", { blockedWith: ["col-puck", "col-ml"] }),
      s("nhl-over", "edm-col", "NHL", "total", "Over 6.5", "Game total", 1.82),
      s("nhl-under", "edm-col", "NHL", "total", "Under 6.5", "Game total", 2.0),
    ],
    props: [
      s("mcdavid-point", "edm-col", "NHL", "McDavid points", "2+ points", "Connor McDavid points", 1.88, "EDM"),
      s("mack-4shot", "edm-col", "NHL", "MacKinnon shots", "4+ shots", "Nathan MacKinnon shots", 1.72, "COL"),
      s("drai-goal", "edm-col", "NHL", "Draisaitl goal", "Anytime goal", "Leon Draisaitl to score", 2.12, "EDM"),
      s("makar-point", "edm-col", "NHL", "Makar point", "1+ point", "Cale Makar points", 1.59, "COL"),
      s("skinner-28save", "edm-col", "NHL", "Skinner saves", "28+ saves", "Stuart Skinner saves", 1.86, "EDM", { suspended: true }),
    ],
  },
  {
    id: "nyr-tor",
    league: "NHL",
    day: "Friday, Oct 9",
    time: "6:00 PM CT",
    broadcast: "Original Six",
    away: TEAM.NYR,
    home: TEAM.TOR,
    selections: [
      s("tor-ml", "nyr-tor", "NHL", "moneyline", "Maple Leafs", "Moneyline", 1.78, "TOR"),
      s("nyr-ml", "nyr-tor", "NHL", "moneyline", "Rangers", "Moneyline", 2.04, "NYR"),
      s("tor-puck", "nyr-tor", "NHL", "spread", "Maple Leafs -1.5", "Puck line", 2.45, "TOR"),
      s("nyr-puck", "nyr-tor", "NHL", "spread", "Rangers +1.5", "Puck line", 1.54, "NYR"),
      s("tor-over", "nyr-tor", "NHL", "total", "Over 6.5", "Game total", 1.91),
      s("tor-under", "nyr-tor", "NHL", "total", "Under 6.5", "Game total", 1.91),
    ],
    props: [
      s("matthews-4shot", "nyr-tor", "NHL", "Matthews shots", "4+ shots", "Auston Matthews shots", 1.67, "TOR"),
      s("panarin-point", "nyr-tor", "NHL", "Panarin point", "1+ point", "Artemi Panarin points", 1.61, "NYR"),
      s("nylander-goal", "nyr-tor", "NHL", "Nylander goal", "Anytime goal", "William Nylander to score", 2.25, "TOR"),
      s("shesty-30save", "nyr-tor", "NHL", "Shesterkin saves", "30+ saves", "Igor Shesterkin saves", 1.94, "NYR"),
    ],
  },
  {
    id: "vgk-dal",
    league: "NHL",
    day: "Saturday, Oct 10",
    time: "7:30 PM CT",
    broadcast: "Saturday slate",
    away: TEAM.VGK,
    home: TEAM.DAL,
    selections: [
      s("dal-ml", "vgk-dal", "NHL", "moneyline", "Stars", "Moneyline", 1.82, "DAL"),
      s("vgk-ml", "vgk-dal", "NHL", "moneyline", "Golden Knights", "Moneyline", 1.99, "VGK"),
      s("dal-puck", "vgk-dal", "NHL", "spread", "Stars -1.5", "Puck line", 2.4, "DAL"),
      s("vgk-puck", "vgk-dal", "NHL", "spread", "Golden Knights +1.5", "Puck line", 1.57, "VGK"),
      s("dal-over", "vgk-dal", "NHL", "total", "Over 5.5", "Game total", 1.76),
      s("dal-under", "vgk-dal", "NHL", "total", "Under 5.5", "Game total", 2.08),
    ],
    props: [
      s("robo-3shot", "vgk-dal", "NHL", "Robertson shots", "3+ shots", "Jason Robertson shots", 1.56, "DAL"),
      s("eichel-point", "vgk-dal", "NHL", "Eichel point", "1+ point", "Jack Eichel points", 1.65, "VGK"),
      s("hintz-goal", "vgk-dal", "NHL", "Hintz goal", "Anytime goal", "Roope Hintz to score", 2.42, "DAL"),
      s("stone-2point", "vgk-dal", "NHL", "Stone points", "2+ points", "Mark Stone points", 2.55, "VGK"),
    ],
  },
];

const PREBUILTS: Record<LeagueId, Prebuilt[]> = {
  NFL: [
    {
      id: "arrowhead-air",
      title: "Arrowhead air attack",
      reason: "Kansas City is at home, and this matchup puts two aggressive quarterbacks in a high-total game.",
      evidence: ["KC at home", "47.5 game total", "Mahomes 275+ in 3 of 4"],
      gameId: "kc-buf",
      legIds: ["kc-ml", "kc-over", "mahomes-275", "kelce-6rec"],
      popular: "428 added today",
    },
    {
      id: "birds-ground",
      title: "Philly controls the clock",
      reason: "The Eagles’ home rushing advantage pairs with a short spread and Hurts’ designed-run usage.",
      evidence: ["PHI home favorite", "Hurts 40+ in 4 straight"],
      gameId: "sf-phi",
      legIds: ["phi-ml", "hurts-rush", "brown-75"],
      popular: "264 added today",
    },
  ],
  NBA: [
    {
      id: "two-stars",
      title: "Two stars, one stage",
      reason: "Both primary scorers open on national TV after finishing last season with sustained high-volume usage.",
      evidence: ["SGA 30+ in 5 of 6", "Tatum 25+ at home"],
      gameId: "okc-bos",
      legIds: ["nba-over", "sga-30", "tatum-25"],
      popular: "391 added today",
    },
    {
      id: "mile-high-creation",
      title: "Mile-high creation",
      reason: "Denver’s offense runs through Jokic, while Milwaukee’s pace creates extra scoring and assist chances.",
      evidence: ["Jokic 10+ assists in 4 of 5", "232.5 total"],
      gameId: "den-mil",
      legIds: ["den-ml", "den-over", "jokic-10ast"],
      popular: "203 added today",
    },
  ],
  NHL: [
    {
      id: "western-firepower",
      title: "Western firepower",
      reason: "Elite top lines meet in Colorado, with both teams leaning on their stars for shot volume and power-play creation.",
      evidence: ["MacKinnon 4+ shots in 3 straight", "McDavid multi-point form"],
      gameId: "edm-col",
      legIds: ["nhl-over", "mcdavid-point", "mack-4shot"],
      popular: "187 added today",
    },
    {
      id: "original-six-stars",
      title: "Original Six spotlight",
      reason: "Toronto’s home matchup favors its top shooting unit, while New York continues to create through Panarin.",
      evidence: ["Matthews 4+ shot average", "Panarin point in 6 of 8"],
      gameId: "nyr-tor",
      legIds: ["tor-over", "matthews-4shot", "panarin-point"],
      popular: "155 added today",
    },
  ],
};

const ALL_SELECTIONS = GAMES.flatMap((game) => [...game.selections, ...game.props]);
const BY_ID = new Map(ALL_SELECTIONS.map((selection) => [selection.id, selection]));

function multiplierFor(selections: Selection[]) {
  if (!selections.length) return 1;
  return Math.round(selections.reduce((total, selection) => total * selection.multiplier, 1) * 10) / 10;
}

function TeamChip({ team, size = "md" }: { team: Team; size?: "sm" | "md" | "lg" }) {
  return (
    <span
      className={`teamChip teamChip--${size}`}
      style={{ backgroundColor: team.color, color: team.ink }}
      aria-label={`${team.city} ${team.name}`}
      data-token-inspector-label="Team identity chip"
      data-token-inspector="Identity: official team palette (content imagery exception); Radius: --radius-control-pill; Typography: Steradian Bold"
    >
      {team.abbr}
    </span>
  );
}

function MatchupVisual({ game }: { game: Game }) {
  return (
    <span className="matchupVisual" aria-hidden="true">
      <TeamChip team={game.away} size="sm" />
      <TeamChip team={game.home} size="sm" />
    </span>
  );
}

export default function Home() {
  const [marketSection, setMarketSection] = useState<MarketSection>("all");
  const [league, setLeague] = useState<LeagueId>("NFL");
  const [view, setView] = useState<ViewId>("games");
  const [cryptoPick, setCryptoPick] = useState<string | null>(null);
  const [slip, setSlip] = useState<Selection[]>([]);
  const [expanded, setExpanded] = useState<string | null>("kc-buf");
  const [mobileSlipOpen, setMobileSlipOpen] = useState(false);
  const [desktopSlipOpen, setDesktopSlipOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [stake, setStake] = useState(10);
  const [pendingSelection, setPendingSelection] = useState<Selection | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const games = useMemo(() => GAMES.filter((game) => game.league === league), [league]);
  const slipGame = GAMES.find((game) => game.id === slip[0]?.gameId);
  const slipMultiplier = multiplierFor(slip);
  const payout = Math.round(stake * slipMultiplier * 100) / 100;

  const openEntry = () => {
    if (typeof window !== "undefined" && window.innerWidth <= 900) setMobileSlipOpen(true);
    else setDesktopSlipOpen(true);
  };

  const clearEntry = () => {
    setSlip([]);
    setSubmitted(false);
    setDesktopSlipOpen(false);
    setMobileSlipOpen(false);
  };

  const removeSelection = (id: string) => {
    setSlip((items) => items.filter((item) => item.id !== id));
    if (slip.length === 1) {
      setDesktopSlipOpen(false);
      setMobileSlipOpen(false);
    }
  };

  const addSelection = (selection: Selection) => {
    if (selection.suspended) return;
    if (slip.some((item) => item.id === selection.id)) {
      setSlip((items) => items.filter((item) => item.id !== selection.id));
      if (slip.length === 1) setDesktopSlipOpen(false);
      return;
    }
    if (slip.length && slip[0].gameId !== selection.gameId) {
      setPendingSelection(selection);
      return;
    }
    const blocked = slip.find(
      (item) => item.group === selection.group || item.blockedWith?.includes(selection.id) || selection.blockedWith?.includes(item.id),
    );
    if (blocked) return;
    setSlip((items) => [...items, selection]);
    setSubmitted(false);
    openEntry();
  };

  const addPrebuilt = (prebuilt: Prebuilt) => {
    const selections = prebuilt.legIds.map((id) => BY_ID.get(id)).filter(Boolean) as Selection[];
    setSlip(selections);
    setSubmitted(false);
    openEntry();
  };

  const isLocked = (selection: Selection) => {
    if (selection.suspended) return "Market temporarily unavailable";
    if (!slip.length || slip.some((item) => item.id === selection.id)) return "";
    if (slip[0].gameId !== selection.gameId) return `Your slip is for ${slipGame?.away.abbr} at ${slipGame?.home.abbr}`;
    const blocker = slip.find(
      (item) => item.group === selection.group || item.blockedWith?.includes(selection.id) || selection.blockedWith?.includes(item.id),
    );
    return blocker ? `Can’t be combined with ${blocker.label}` : "";
  };

  const confirmNewGame = () => {
    if (!pendingSelection) return;
    setSlip([pendingSelection]);
    setPendingSelection(null);
    setSubmitted(false);
    openEntry();
  };

  const selectMarketSection = (section: MarketSection) => {
    if (section !== "sports") clearEntry();
    setPendingSelection(null);
    setMarketSection(section);
  };

  return (
    <div className="appShell">
      <header className="topNav">
        <div className="topNav__inner">
          <div className="mobileNavLeft" data-ds-node="3455:1832">
            <button className="menuButton" aria-label="Menu" aria-expanded={drawerOpen} onClick={() => setDrawerOpen((open) => !open)}>
              <img src={drawerOpen ? "/assets/icons/X.svg" : "/assets/icons/List.svg"} alt="" />
            </button>
            <img className="mobileBrandLogo" src="/assets/longshot-logo.svg" alt="Longshot" />
          </div>
          <div className="topNav__left">
            <img className="brandLogo" src="/assets/longshot-logo.svg" alt="Longshot" />
            <nav className="desktopNav" aria-label="Primary navigation">
              {['Home', 'Contests', 'Markets', 'Portfolio', 'Vault', 'Leaderboard', 'Refer & Earn', 'Docs'].map((item) => (
                <button key={item} className={item === "Markets" ? "navLink navLink--active" : "navLink"}>{item}</button>
              ))}
            </nav>
          </div>
          <div className="topNav__right">
            <span className="balance">$71.08</span>
            <button className="addFunds"><img src="/assets/icons/Plus.svg" alt="" />Add funds</button>
            <button className="avatar" aria-label="Account">A<span /></button>
          </div>
        </div>
        {drawerOpen && (
          <div className="mobileDrawer mobileDrawer--open">
            {['Home', 'Contests', 'Markets', 'Portfolio', 'Vault', 'Leaderboard', 'Refer & Earn', 'Docs'].map((item) => (
              <button key={item} className={item === "Markets" ? "drawerLink drawerLink--active" : "drawerLink"}>{item}</button>
            ))}
          </div>
        )}
      </header>

      <main className="page lobbyPage">
        <h1 className="srOnly">{marketSection === "all" ? "Markets" : marketSection === "crypto" ? "Crypto markets" : "Sports markets"}</h1>
        <div className="marketNavigation" data-ds-node="2307:443">
          <div className="marketPrimaryRow">
            <div className="marketSectionTabs" role="tablist" aria-label="Market categories">
              {([
                ["all", "All markets"],
                ["crypto", "Crypto"],
                ["sports", "Sports"],
              ] as [MarketSection, string][]).map(([id, label]) => (
                <button key={id} role="tab" aria-selected={marketSection === id} className={marketSection === id ? "marketSectionTab marketSectionTab--active" : "marketSectionTab"} onClick={() => selectMarketSection(id)}>{label}</button>
              ))}
            </div>
            {marketSection === "sports" && (
              <div className="slateFilters" aria-label="Slate filters">
                <button className="slateFilter slateFilter--active">Upcoming</button>
                <button className="slateFilter">This week</button>
                <button className="slateFilter">All games</button>
              </div>
            )}
          </div>
          {marketSection === "sports" && (
            <div className="sportsSecondaryRow">
              <span>Leagues</span>
              <div className="leagueTabs" role="tablist" aria-label="Sports leagues">
                {(["NFL", "NBA", "NHL"] as LeagueId[]).map((item) => (
                  <button key={item} role="tab" aria-selected={league === item} className={league === item ? "leagueTab leagueTab--active" : "leagueTab"} onClick={() => { setLeague(item); setExpanded(GAMES.find((game) => game.league === item)?.id || null); }}>{item}</button>
                ))}
              </div>
            </div>
          )}
        </div>

        {marketSection === "all" ? (
          <AllMarketsLobby onOpenCrypto={() => selectMarketSection("crypto")} onOpenSports={() => selectMarketSection("sports")} />
        ) : marketSection === "crypto" ? (
          <CryptoMarketsLobby selected={cryptoPick} onSelect={(id) => setCryptoPick((current) => current === id ? null : id)} />
        ) : <>
        <section className="sportsHero" data-ds-node="4207:96">
          <div className="sportsHeroMain">
            <section aria-labelledby="prebuilt-title">
              <div className="lobbySectionHeader">
                <div>
                  <h2 id="prebuilt-title">Ready-made parlays</h2>
                  <p>Start with a researched single-game entry, then edit any leg.</p>
                </div>
                <span>Tap to add all legs</span>
              </div>
              <div className="prebuiltRail">
                {PREBUILTS[league].map((prebuilt) => {
                  const game = GAMES.find((item) => item.id === prebuilt.gameId)!;
                  const legs = prebuilt.legIds.map((id) => BY_ID.get(id)).filter(Boolean) as Selection[];
                  const mult = multiplierFor(legs);
                  return (
                    <button key={prebuilt.id} className="prebuiltCard" onClick={() => addPrebuilt(prebuilt)} data-token-inspector-label="Prebuilt SGP card" data-token-inspector="Surface: --color-surface-raised; Radius: --radius-24; Padding: --space-24; Border/shadow: none">
                      <div className="prebuiltCard__top">
                        <MatchupVisual game={game} />
                        <span className="prebuiltBadge">Prebuilt SGP</span>
                      </div>
                      <div>
                        <p className="prebuiltMatchupRecord">{game.away.abbr} {game.away.record} at {game.home.abbr} {game.home.record}</p>
                        <h3>{prebuilt.title}</h3>
                        <p className="prebuiltReason">{prebuilt.reason}</p>
                      </div>
                      <div className="evidenceList">
                        {prebuilt.evidence.map((evidence) => <span key={evidence}>{evidence}</span>)}
                      </div>
                      <div className="legPreview">
                        {legs.slice(0, 3).map((leg) => <span key={leg.id}>{leg.label}</span>)}
                        {legs.length > 3 && <span>+{legs.length - 3} more</span>}
                      </div>
                      <div className="prebuiltCard__foot">
                        <span>{prebuilt.popular}</span>
                        <strong>{mult.toFixed(1)}x <small>$10 pays ~${(10 * mult).toFixed(0)}</small></strong>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          </div>

          <aside className="upcomingRail" aria-labelledby="upcoming-title">
            <div className="lobbySectionHeader">
              <div>
                <h2 id="upcoming-title">Upcoming games</h2>
                <p>Popular prices from the next {league} matchups.</p>
              </div>
            </div>
            <div className="compactGameList">
              {games.slice(0, 2).map((game) => {
                const quickPicks = game.selections.filter((selection) => selection.group === "moneyline").slice(0, 2);
                return (
                  <article className="compactGame" key={game.id}>
                    <div className="compactGame__head">
                      <MatchupVisual game={game} />
                      <span>{game.time}<small>{game.day}</small></span>
                    </div>
                    <div className="compactGame__title"><strong>{game.away.city} ({game.away.record}) at {game.home.city} ({game.home.record})</strong><span>{game.broadcast}</span></div>
                    <div className="compactGame__picks">
                      {quickPicks.map((selection) => (
                        <MarketButton key={selection.id} selection={selection} selected={slip.some((item) => item.id === selection.id)} reason={isLocked(selection)} onSelect={addSelection} />
                      ))}
                    </div>
                    <button className="compactGame__more" onClick={() => { setExpanded(game.id); document.getElementById("games-title")?.scrollIntoView({ behavior: "smooth" }); }}>View all markets</button>
                  </article>
                );
              })}
            </div>
          </aside>
        </section>

        <RecentSportsWins league={league} games={games} />

        <section className="sportsMarketList marketsBlock" aria-labelledby="games-title" data-ds-node="4240:40941">
              <div className="marketListHead">
                <div>
                  <h2 id="games-title">{league} markets</h2>
                  <p>Pregame lines and popular player props.</p>
                </div>
                <div className="marketListControls">
                  <div className="viewTabs" role="tablist" aria-label="Sports market view">
                    <button role="tab" aria-selected={view === "games"} className={view === "games" ? "viewTab viewTab--active" : "viewTab"} onClick={() => setView("games")}>Games</button>
                    <button role="tab" aria-selected={view === "props"} className={view === "props" ? "viewTab viewTab--active" : "viewTab"} onClick={() => setView("props")}>Player props</button>
                  </div>
                </div>
              </div>

              {view === "games" ? (
                <div className="gameList">
                  {games.map((game) => (
                    <GameCard
                      key={game.id}
                      game={game}
                      expanded={expanded === game.id}
                      onExpand={() => setExpanded((id) => id === game.id ? null : game.id)}
                      slip={slip}
                      onSelect={addSelection}
                      lockedReason={isLocked}
                    />
                  ))}
                </div>
              ) : (
                <div className="propSpotlights">
                  {games.map((game) => (
                    <section key={game.id} className="propSpotlight">
                      <div className="propSpotlight__head">
                        <div><MatchupVisual game={game} /><strong>{game.away.abbr} {game.away.record} at {game.home.abbr} {game.home.record}</strong></div>
                        <span>{game.day} · {game.time}</span>
                      </div>
                      <div className="propGrid">
                        {game.props.map((selection) => (
                          <PropButton key={selection.id} selection={selection} selected={slip.some((item) => item.id === selection.id)} reason={isLocked(selection)} onSelect={addSelection} />
                        ))}
                      </div>
                    </section>
                  ))}
                </div>
              )}
        </section>
        </>}
      </main>

      <LobbyFooter />

      {slip.length > 0 && desktopSlipOpen && (
        <aside className="desktopEntryDrawer" aria-label="Your sports entry">
          <button className="desktopEntryClose" aria-label="Close entry" onClick={() => setDesktopSlipOpen(false)}><img src="/assets/icons/X.svg" alt="" /></button>
          <Slip
            selections={slip}
            game={slipGame}
            stake={stake}
            setStake={setStake}
            onRemove={removeSelection}
            onClear={clearEntry}
            multiplier={slipMultiplier}
            payout={payout}
            submitted={submitted}
            onSubmit={() => setSubmitted(true)}
          />
        </aside>
      )}

      {slip.length > 0 && !desktopSlipOpen && (
        <button className="desktopEntryPill" onClick={() => setDesktopSlipOpen(true)}>
          <span>{slip.length}</span><strong>Your entry</strong><small>{slipMultiplier.toFixed(1)}x</small>
        </button>
      )}

      {slip.length > 0 && <button className="mobileSlipBar mobileSlipBar--ready" onClick={() => setMobileSlipOpen(true)} aria-label="Open your entry">
        <span className="mobileSlipCount">{slip.length}</span>
        <span><strong>{slip.length ? `${slipMultiplier.toFixed(1)}x combo` : "Build your entry"}</strong><small>{slip.length ? `$${stake} pays ~$${payout.toFixed(2)}` : "Choose picks from one matchup"}</small></span>
        <img className="mobileSlipArrow" src="/assets/icons/CaretDown.svg" alt="" />
      </button>}

      {mobileSlipOpen && (
        <div className="sheetLayer" role="presentation">
          <button className="sheetScrim" aria-label="Close entry" onClick={() => setMobileSlipOpen(false)} />
          <div className="mobileSheet" role="dialog" aria-modal="true" aria-label="Your sports entry">
            <div className="sheetHandle" />
            <button className="sheetClose" aria-label="Close" onClick={() => setMobileSlipOpen(false)}><img src="/assets/icons/X.svg" alt="" /></button>
            <Slip
              selections={slip}
              game={slipGame}
              stake={stake}
              setStake={setStake}
              onRemove={removeSelection}
              onClear={clearEntry}
              multiplier={slipMultiplier}
              payout={payout}
              submitted={submitted}
              onSubmit={() => setSubmitted(true)}
            />
          </div>
        </div>
      )}

      {pendingSelection && (
        <div className="dialogLayer" role="presentation">
          <div className="dialogScrim" />
          <div className="confirmDialog" role="dialog" aria-modal="true" aria-labelledby="new-game-title">
            <h2 id="new-game-title">Start a new game?</h2>
            <p>Your current selections are from {slipGame?.away.abbr} at {slipGame?.home.abbr}. Sports entries can only contain picks from one matchup.</p>
            <div className="dialogActions">
              <button className="secondaryButton" onClick={() => setPendingSelection(null)}>Keep current entry</button>
              <button className="primaryButton" onClick={confirmNewGame}>Clear and start new</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function GameCard({
  game,
  expanded,
  onExpand,
  slip,
  onSelect,
  lockedReason,
}: {
  game: Game;
  expanded: boolean;
  onExpand: () => void;
  slip: Selection[];
  onSelect: (selection: Selection) => void;
  lockedReason: (selection: Selection) => string;
}) {
  const cells = (group: string) => game.selections.filter((selection) => selection.group === group);
  const groups = ["moneyline", "spread", "total"];
  const rows = [game.away, game.home];
  return (
    <article className="gameCard" data-token-inspector-label="Sports matchup card" data-token-inspector="Surface: --color-surface-base; Radius: --radius-24; Exterior border/shadow: none">
      <header className="gameCard__head">
        <div className="gameIdentity">
          <MatchupVisual game={game} />
          <div><strong>{game.away.city} ({game.away.record}) at {game.home.city} ({game.home.record})</strong><span>{game.broadcast}</span></div>
        </div>
        <div className="gameTime"><strong>{game.time}</strong><span>{game.day}</span></div>
      </header>
      <div className="marketTableWrap">
        <div className="marketTable">
          <div className="marketTable__labels"><span>Matchup</span><span>Moneyline</span><span>{game.league === "NHL" ? "Puck line" : "Spread"}</span><span>Total</span></div>
          {rows.map((team, rowIndex) => (
            <div className="marketRow" key={team.abbr}>
              <div className="teamRow"><TeamChip team={team} size="md" /><span><strong>{team.city}</strong><small>{team.name} · {team.record}</small></span></div>
              {groups.map((group) => {
                const groupSelections = cells(group);
                const selection = group === "total"
                  ? groupSelections[rowIndex]
                  : groupSelections.find((item) => item.team === team.abbr)!;
                return <MarketButton key={selection.id} selection={selection} selected={slip.some((item) => item.id === selection.id)} reason={lockedReason(selection)} onSelect={onSelect} />;
              })}
            </div>
          ))}
        </div>
      </div>
      <button className="moreMarkets" onClick={onExpand} aria-expanded={expanded}>
        <span>{expanded ? "Hide player props" : `More ${game.league} markets`}</span>
        <img src="/assets/icons/CaretDown.svg" alt="" className={expanded ? "caret caret--open" : "caret"} />
      </button>
      {expanded && (
        <div className="inlineProps">
          <div className="inlineProps__head"><strong>Popular player props</strong><span>Illustrative pregame lines</span></div>
          <div className="propGrid">
            {game.props.map((selection) => (
              <PropButton key={selection.id} selection={selection} selected={slip.some((item) => item.id === selection.id)} reason={lockedReason(selection)} onSelect={onSelect} />
            ))}
          </div>
          {slip.length > 0 && slip[0].gameId === game.id && game.props.some((selection) => lockedReason(selection)) && (
            <p className="correlationNote"><img src="/assets/icons/LockSimple.svg" alt="" /> Some selections are unavailable because they conflict with your current entry or are temporarily suspended.</p>
          )}
        </div>
      )}
    </article>
  );
}

function MarketButton({ selection, selected, reason, onSelect }: { selection: Selection; selected: boolean; reason: string; onSelect: (selection: Selection) => void }) {
  const locked = Boolean(reason) && !selected;
  return (
    <button
      className={`marketButton ${selected ? "marketButton--selected" : ""} ${locked ? "marketButton--locked" : ""}`}
      onClick={() => onSelect(selection)}
      disabled={locked}
      title={reason || selection.detail}
      aria-pressed={selected}
      aria-label={`${selection.label}, ${selection.multiplier.toFixed(2)} times${reason ? `, ${reason}` : ""}`}
      data-token-inspector-label="Sports market selector"
      data-token-inspector="Default: --color-surface-subtle; Hover: --color-surface-inset; Selected: --color-action-primary-bg; Disabled: --color-action-disabled-bg"
    >
      {locked ? <img src="/assets/icons/LockSimple.svg" alt="" /> : <><span>{selection.label}</span><strong>{selection.multiplier.toFixed(2)}x</strong></>}
    </button>
  );
}

function PropButton({ selection, selected, reason, onSelect }: { selection: Selection; selected: boolean; reason: string; onSelect: (selection: Selection) => void }) {
  const locked = Boolean(reason) && !selected;
  const team = selection.team ? TEAM[selection.team] : undefined;
  return (
    <button
      className={`propButton ${selected ? "propButton--selected" : ""} ${locked ? "propButton--locked" : ""}`}
      onClick={() => onSelect(selection)}
      disabled={locked}
      title={reason || selection.detail}
      aria-pressed={selected}
      data-token-inspector-label="Player prop selector"
      data-token-inspector="Default: --color-surface-subtle; Hover: --color-surface-inset; Selected: --color-action-primary-bg; Disabled: --color-action-disabled-bg"
    >
      <span className="propIdentity">{team && <TeamChip team={team} size="sm" />}<span><strong>{selection.detail}</strong><small>{selection.label}</small></span></span>
      {locked ? <span className="lockedValue"><img src="/assets/icons/LockSimple.svg" alt="" /><small>{selection.suspended ? "Suspended" : "Can’t combine"}</small></span> : <strong className="propMultiplier">{selection.multiplier.toFixed(2)}x</strong>}
    </button>
  );
}

function Slip({
  selections,
  game,
  stake,
  setStake,
  onRemove,
  onClear,
  multiplier,
  payout,
  submitted,
  onSubmit,
}: {
  selections: Selection[];
  game?: Game;
  stake: number;
  setStake: (stake: number) => void;
  onRemove: (id: string) => void;
  onClear: () => void;
  multiplier: number;
  payout: number;
  submitted: boolean;
  onSubmit: () => void;
}) {
  if (submitted) {
    return (
      <div className="slip slip--success" data-token-inspector-label="Sports slip submitted state" data-token-inspector="Surface: --color-surface-raised; Radius: --radius-24; CTA: --color-action-primary-bg">
        <h2>Entry submitted</h2>
        <p>Your {selections.length}-leg {game?.away.abbr} at {game?.home.abbr} parlay is locked in.</p>
        <div className="successPayout"><span>Potential payout</span><strong>${payout.toFixed(2)}</strong></div>
        <button className="primaryButton" onClick={onClear}>Build another entry</button>
      </div>
    );
  }
  return (
    <div className="slip" data-token-inspector-label="Sports entry slip" data-token-inspector="Surface: --color-surface-raised; Radius: --radius-24; Padding: --space-24; Border/shadow: none">
      <header className="slip__head">
        <div><p className="eyebrow">Your entry</p><h2>{selections.length ? `${selections.length}-leg parlay` : "Sports slip"}</h2></div>
        {selections.length > 0 && <button className="clearButton" onClick={onClear}>Clear all</button>}
      </header>
      {selections.length === 0 ? (
        <div className="emptySlip">
          <div className="emptyMatchup"><span>KC</span><span>BUF</span></div>
          <h3>Your picks will show here</h3>
          <p>Add a ready-made parlay or choose markets from one matchup.</p>
        </div>
      ) : (
        <>
          {game && (
            <div className="slipGame">
              <MatchupVisual game={game} />
              <span><strong>{game.away.abbr} {game.away.record} at {game.home.abbr} {game.home.record}</strong><small>{game.day} · {game.time}</small></span>
            </div>
          )}
          <div className="slipLegs">
            {selections.map((selection) => (
              <div className="slipLeg" key={selection.id}>
                {selection.team ? <TeamChip team={TEAM[selection.team]} size="sm" /> : <span className="slipTeamPlaceholder" aria-hidden="true" />}
                <span><strong>{selection.detail}</strong><small>{selection.label}</small></span>
                <strong>{selection.multiplier.toFixed(2)}x</strong>
                <button onClick={() => onRemove(selection.id)} aria-label={`Remove ${selection.label}`}><img src="/assets/icons/X.svg" alt="" /></button>
              </div>
            ))}
          </div>
          <p className="slipRule"><img src="/assets/icons/LockSimple.svg" alt="" />Only compatible selections from this matchup can be combined. Contradictory or correlated markets are locked.</p>
        </>
      )}
      <div className="slipFooter">
        <div className="payoutRow"><strong>{selections.length ? `${multiplier.toFixed(1)}x` : "—"}</strong><span>${stake} pays ~<strong>${payout.toFixed(2)}</strong></span></div>
        <div className="stakeRow">
          <div className="quickAdds">{[5, 10, 15].map((amount) => <button key={amount} onClick={() => setStake(stake + amount)}>+${amount}</button>)}</div>
          <label className="stakeInput"><span>$</span><input aria-label="Stake amount" inputMode="numeric" value={stake} onChange={(event) => setStake(Math.max(0, Number(event.target.value.replace(/\D/g, "")) || 0))} /></label>
        </div>
        <button className="primaryButton" disabled={!selections.length || stake <= 0} onClick={onSubmit}>Submit entry</button>
        <p className="payoutCaption">Profit paid out as withdrawable USDC</p>
      </div>
    </div>
  );
}

function AssetChip({ asset, size = "md" }: { asset: (typeof CRYPTO_ASSETS)[number]; size?: "sm" | "md" }) {
  return <span className={`assetChip assetChip--${size}`} style={{ backgroundColor: asset.color }} aria-label={asset.name}>{asset.symbol}</span>;
}

function AllMarketsLobby({ onOpenCrypto, onOpenSports }: { onOpenCrypto: () => void; onOpenSports: () => void }) {
  const featuredGames = GAMES.filter((game) => game.league === "NFL").slice(0, 2);
  return (
    <>
      <section className="lobbyIntro" aria-labelledby="markets-lobby-title">
        <p className="eyebrow">Markets</p>
        <h2 id="markets-lobby-title">Explore what’s moving</h2>
        <p>Trade across crypto, sports, and the moments people are talking about.</p>
      </section>

      <section className="breadthHero" aria-label="Featured market categories">
        <article className="breadthFeature breadthFeature--crypto">
          <div className="breadthFeature__head">
            <div><h2>Crypto markets</h2><p>Short-duration price markets across leading assets.</p></div>
            <button onClick={onOpenCrypto}>Explore crypto <span aria-hidden="true">→</span></button>
          </div>
          <div className="cryptoPreviewList">
            {CRYPTO_ASSETS.map((asset) => (
              <div className="cryptoPreviewRow" key={asset.id}>
                <AssetChip asset={asset} />
                <span><strong>{asset.name}</strong><small>{asset.symbol} · Next 5 minutes</small></span>
                <span className="cryptoPreviewPrice"><strong>{asset.price}</strong><small>{asset.change}</small></span>
                <span className="directionPreview directionPreview--up">Up {asset.up.toFixed(2)}x</span>
                <span className="directionPreview directionPreview--down">Down {asset.down.toFixed(2)}x</span>
              </div>
            ))}
          </div>
        </article>

        <article className="breadthFeature breadthFeature--sports">
          <div className="breadthFeature__head">
            <div><h2>Sports markets</h2><p>Pregame lines, player props, and editable same-game parlays.</p></div>
            <button onClick={onOpenSports}>Explore sports <span aria-hidden="true">→</span></button>
          </div>
          <div className="sportsPreviewList">
            {featuredGames.map((game) => {
              const moneylines = game.selections.filter((selection) => selection.group === "moneyline");
              return (
                <div className="sportsPreviewRow" key={game.id}>
                  <MatchupVisual game={game} />
                  <span><strong>{game.away.abbr} {game.away.record} at {game.home.abbr} {game.home.record}</strong><small>{game.day} · {game.time}</small></span>
                  <span className="sportsPreviewPrices">{moneylines.slice(0, 2).map((selection) => <small key={selection.id}>{selection.label} {selection.multiplier.toFixed(2)}x</small>)}</span>
                </div>
              );
            })}
          </div>
        </article>
      </section>

      <section className="mentionsSection" aria-labelledby="featured-mentions-title">
        <div className="lobbySectionHeader">
          <div><h2 id="featured-mentions-title">Featured mention markets</h2><p>A focused set of markets tied to scheduled public moments.</p></div>
        </div>
        <div className="mentionCardGrid">
          {MENTION_MARKETS.map((market) => (
            <article className="mentionMarketCard" key={market.id}>
              <span>{market.speaker}</span>
              <h3>{market.question}</h3>
              <div><span>Yes <strong>{market.yes.toFixed(2)}x</strong></span><span>No <strong>{market.no.toFixed(2)}x</strong></span></div>
            </article>
          ))}
        </div>
      </section>

      <section className="mixedMarketSection" aria-labelledby="browse-markets-title">
        <div className="marketListHead"><div><h2 id="browse-markets-title">Browse markets</h2><p>Open markets from across Longshot.</p></div></div>
        <div className="mixedMarketRows">
          {MIXED_MARKETS.map((market) => (
            <article className="mixedMarketRow" key={market.id}>
              <span className="marketCategoryLabel">{market.category}</span>
              <span className="mixedMarketCopy"><strong>{market.title}</strong><small>{market.meta}</small></span>
              <span className="mixedMarketOptions"><span>{market.left}</span><span>{market.right}</span></span>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}

function CryptoMarketsLobby({ selected, onSelect }: { selected: string | null; onSelect: (id: string) => void }) {
  return (
    <>
      <section className="lobbyIntro" aria-labelledby="crypto-markets-title">
        <p className="eyebrow">Markets</p>
        <h2 id="crypto-markets-title">Crypto markets</h2>
        <p>Choose a price direction and time window for Bitcoin, Ethereum, or Solana.</p>
      </section>
      <section className="cryptoMarketGrid" aria-label="Crypto market cards">
        {CRYPTO_ASSETS.map((asset) => (
          <article className="cryptoMarketCard" key={asset.id}>
            <header>
              <div><AssetChip asset={asset} /><span><strong>{asset.name}</strong><small>{asset.symbol}</small></span></div>
              <span className="cryptoMarketPrice"><strong>{asset.price}</strong><small>{asset.change} today</small></span>
            </header>
            <div className="cryptoWindow"><span>Current window</span><strong>Next 5 minutes</strong><small>Locks in 3:42</small></div>
            <div className="cryptoDirectionGrid">
              <button className={`cryptoDirectionButton cryptoDirectionButton--up ${selected === `${asset.id}-up` ? "cryptoDirectionButton--selected" : ""}`} aria-pressed={selected === `${asset.id}-up`} onClick={() => onSelect(`${asset.id}-up`)}><span>Price up</span><strong>{asset.up.toFixed(2)}x</strong></button>
              <button className={`cryptoDirectionButton cryptoDirectionButton--down ${selected === `${asset.id}-down` ? "cryptoDirectionButton--selected" : ""}`} aria-pressed={selected === `${asset.id}-down`} onClick={() => onSelect(`${asset.id}-down`)}><span>Price down</span><strong>{asset.down.toFixed(2)}x</strong></button>
            </div>
            <div className="cryptoWindows"><span>5 min</span><span>10 min</span><span>15 min</span><span>30 min</span></div>
          </article>
        ))}
      </section>
      <section className="mixedMarketSection" aria-labelledby="more-crypto-title">
        <div className="marketListHead"><div><h2 id="more-crypto-title">More crypto markets</h2><p>Longer-duration markets across the same supported assets.</p></div></div>
        <div className="mixedMarketRows">
          {MIXED_MARKETS.filter((market) => market.category === "Crypto").map((market) => (
            <article className="mixedMarketRow" key={market.id}><span className="marketCategoryLabel">Crypto</span><span className="mixedMarketCopy"><strong>{market.title}</strong><small>{market.meta}</small></span><span className="mixedMarketOptions"><span>{market.left}</span><span>{market.right}</span></span></article>
          ))}
        </div>
      </section>
    </>
  );
}

function RecentSportsWins({ league, games }: { league: LeagueId; games: Game[] }) {
  const activity = [
    { user: "fourthandlong", stake: 10, payout: 96, result: "3 selections correct" },
    { user: "northstar", stake: 5, payout: 41, result: "Same-game parlay" },
    { user: "linewatcher", stake: 10, payout: 74, result: "4 selections correct" },
  ];
  return (
    <section className="recentWins" aria-labelledby="recent-wins-title">
      <div className="recentWins__head">
        <h2 id="recent-wins-title">Recent winners</h2>
        <button>View leaderboard <span aria-hidden="true">→</span></button>
      </div>
      <div className="recentWins__grid">
        {activity.map((item, index) => {
          const game = games[index % games.length];
          return (
            <article className="winCard" key={item.user}>
              <div className="winAvatar">{item.user.slice(0, 1).toUpperCase()}<span><TeamChip team={game.home} size="sm" /></span></div>
              <div className="winWho"><strong>{item.user}</strong><span>{game.away.abbr} at {game.home.abbr} · {league}</span><small>{index === 1 ? "Jun 4" : "Yesterday"}</small></div>
              <div className="winAmount"><strong><span>${item.stake} → </span>${item.payout}</strong><small>{item.result}</small></div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

function LobbyFooter() {
  const columns = [
    { title: "Contests", links: ["Streaks", "Daily BTC", "Outcast"] },
    { title: "Markets", links: ["Crypto", "Mentions", "Sports"] },
    { title: "Platform", links: ["Portfolio", "Leaderboard", "Vault", "Refer & Earn"] },
  ];
  return (
    <footer className="lobbyFooter">
      <div className="lobbyFooter__inner">
        <div className="lobbyFooter__top">
          <div className="lobbyFooter__brand"><img src="/assets/longshot-logo.svg" alt="Longshot" /><p>Some shots are worth taking.</p></div>
          <div className="lobbyFooter__columns">
            {columns.map((column) => (
              <div className="lobbyFooter__column" key={column.title}><strong>{column.title}</strong>{column.links.map((link) => <button key={link}>{link}</button>)}</div>
            ))}
          </div>
        </div>
        <div className="lobbyFooter__bottom"><span>© Longshot 2026. All rights reserved.</span><button>Terms of Service</button><button>Privacy Policy</button></div>
      </div>
    </footer>
  );
}
