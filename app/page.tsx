"use client";

import { useEffect, useMemo, useRef, useState } from "react";

type LeagueId = "NFL" | "NBA" | "NHL";
type ViewId = "games" | "props";
type MarketSection = "all" | "crypto" | "sports" | "mentions" | "more";
type DetailCategory = "Crypto" | "Mention" | "More";
type TradeSide = "yes" | "no";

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

type BinaryContract = {
  id: string;
  label: string;
  chance: number;
  yes: number;
  no: number;
  volume: string;
};

type DetailMarket = {
  id: string;
  category: DetailCategory;
  topic: string;
  title: string;
  description: string;
  closes: string;
  volume: string;
  identity?: { symbol: string; name: string; color: string };
  contracts: BinaryContract[];
  rules: string[];
  context: string;
  resolutionSource: "Polymarket" | "Longshot";
};

type TradeSelection = {
  marketId: string;
  contractId: string;
  side: TradeSide;
};

const CRYPTO_ASSETS = [
  { id: "btc", symbol: "BTC", name: "Bitcoin", color: "#ffac00", price: "$68,420", change: "+2.4%", up: 1.76, down: 2.08 },
  { id: "eth", symbol: "ETH", name: "Ethereum", color: "#00c5ff", price: "$3,842", change: "+1.7%", up: 1.82, down: 1.99 },
  { id: "sol", symbol: "SOL", name: "Solana", color: "#c248ff", price: "$184.20", change: "−0.6%", up: 2.04, down: 1.78 },
];

const CRYPTO_SERIES: Record<string, number[]> = {
  btc: [0.58, 0.52, 0.55, 0.48, 0.51, 0.46, 0.49, 0.43, 0.47, 0.41, 0.45, 0.39, 0.44, 0.48, 0.46, 0.52, 0.49, 0.56, 0.54, 0.59, 0.57, 0.63, 0.61, 0.66, 0.64, 0.69, 0.67, 0.72],
  eth: [0.38, 0.43, 0.40, 0.47, 0.44, 0.50, 0.48, 0.55, 0.52, 0.58, 0.53, 0.61, 0.57, 0.64, 0.60, 0.66, 0.63, 0.70, 0.65, 0.73, 0.69, 0.76, 0.72, 0.79, 0.75, 0.82, 0.78, 0.84],
  sol: [0.72, 0.67, 0.70, 0.63, 0.66, 0.58, 0.61, 0.54, 0.57, 0.49, 0.53, 0.46, 0.50, 0.43, 0.47, 0.40, 0.44, 0.48, 0.45, 0.51, 0.49, 0.55, 0.52, 0.58, 0.56, 0.62, 0.60, 0.65],
};

const MENTION_MARKETS = [
  { id: "mention-fed-inflation", speaker: "Fed press conference", question: "Will “inflation” be mentioned 10 or more times?", yes: 1.86, no: 1.92 },
  { id: "mention-earnings-words", speaker: "Technology earnings call", question: "Which topics will be mentioned?", yes: 1.54, no: 2.42 },
  { id: "mention-mayor-transit", speaker: "City policy address", question: "Will the mayor mention public transit?", yes: 2.12, no: 1.71 },
];

const MIXED_MARKETS = [
  { id: "crypto-btc-targets", category: "Crypto", title: "What price will Bitcoin hit in June?", meta: "Five price targets", left: "Above $70K", right: "Above $80K" },
  { id: "sports-kc-buf", category: "Sports", title: "Buffalo at Kansas City", meta: "Sunday · 7:20 PM CT", left: "Chiefs 1.67x", right: "Bills 2.16x" },
  { id: "mention-fed-inflation", category: "Mention", title: "Will “inflation” be said 10 or more times?", meta: "Fed press conference", left: "Yes 1.86x", right: "No 1.92x" },
  { id: "more-bieber-baby", category: "More", title: "Will Justin Bieber’s next child be a boy?", meta: "Culture · Resolves Dec 31", left: "Yes 1.74x", right: "No 2.06x" },
];

const DETAIL_MARKETS: DetailMarket[] = [
  {
    id: "crypto-btc-targets",
    category: "Crypto",
    topic: "Bitcoin",
    title: "What price will Bitcoin hit in June?",
    description: "Trade each price threshold as an independent Yes or No contract.",
    closes: "Jun 30 · 11:59 PM CT",
    volume: "$8.4M volume",
    identity: { symbol: "BTC", name: "Bitcoin", color: "#ffac00" },
    contracts: [
      { id: "btc-60", label: "Above $60,000", chance: 78, yes: 1.28, no: 4.2, volume: "$2.1M" },
      { id: "btc-65", label: "Above $65,000", chance: 64, yes: 1.56, no: 2.78, volume: "$1.9M" },
      { id: "btc-70", label: "Above $70,000", chance: 49, yes: 2.04, no: 1.96, volume: "$2.4M" },
      { id: "btc-75", label: "Above $75,000", chance: 31, yes: 3.22, no: 1.45, volume: "$1.2M" },
      { id: "btc-80", label: "Above $80,000", chance: 18, yes: 5.56, no: 1.22, volume: "$820K" },
    ],
    rules: [
      "Each threshold resolves independently based on the highest published BTC/USD spot price during June.",
      "A contract resolves Yes if the qualifying price equals or exceeds its threshold before the deadline.",
      "Temporary exchange outages do not invalidate prices confirmed by another approved source.",
    ],
    context: "This market groups several Bitcoin price targets under one parent question. Selecting another target switches the active trade; contracts cannot be combined into a parlay.",
    resolutionSource: "Polymarket",
  },
  {
    id: "crypto-eth-price",
    category: "Crypto",
    topic: "Ethereum",
    title: "Will Ethereum close above $4,000 on Friday?",
    description: "A single binary market based on the Friday closing reference price.",
    closes: "Friday · 3:00 PM CT",
    volume: "$1.8M volume",
    identity: { symbol: "ETH", name: "Ethereum", color: "#00c5ff" },
    contracts: [{ id: "eth-4000", label: "Ethereum above $4,000", chance: 57, yes: 1.75, no: 2.33, volume: "$1.8M" }],
    rules: ["Resolves Yes when the approved ETH/USD reference price is above $4,000 at the stated close.", "A price equal to $4,000 resolves No."],
    context: "Ethereum has traded within 5% of the threshold during the current week.",
    resolutionSource: "Longshot",
  },
  {
    id: "crypto-sol-price",
    category: "Crypto",
    topic: "Solana",
    title: "Will Solana trade above $200 this month?",
    description: "A single binary monthly price market.",
    closes: "Jul 31 · 11:59 PM CT",
    volume: "$940K volume",
    identity: { symbol: "SOL", name: "Solana", color: "#c248ff" },
    contracts: [{ id: "sol-200", label: "Solana above $200", chance: 42, yes: 2.38, no: 1.72, volume: "$940K" }],
    rules: ["Resolves Yes if an approved SOL/USD spot source records a trade above $200 before the deadline."],
    context: "The threshold sits above the current monthly high.",
    resolutionSource: "Longshot",
  },
  {
    id: "mention-fed-inflation",
    category: "Mention",
    topic: "Fed press conference",
    title: "Will “inflation” be mentioned 10 or more times?",
    description: "Count qualifying uses during the scheduled press conference.",
    closes: "Sep 17 · 1:00 PM CT",
    volume: "$420K volume",
    contracts: [{ id: "fed-inflation-10", label: "10 or more mentions", chance: 54, yes: 1.86, no: 1.92, volume: "$420K" }],
    rules: ["Count spoken uses of “inflation” by the Fed chair during the official press conference.", "Prepared remarks and the question-and-answer period both qualify.", "Third-party introductions and rebroadcast commentary do not qualify."],
    context: "The word was used 12 times in the previous scheduled press conference.",
    resolutionSource: "Longshot",
  },
  {
    id: "mention-earnings-words",
    category: "Mention",
    topic: "Technology earnings call",
    title: "Which topics will be mentioned?",
    description: "Four independent contracts tied to the same scheduled call.",
    closes: "Aug 6 · 4:30 PM CT",
    volume: "$610K volume",
    contracts: [
      { id: "earn-ai", label: "Artificial intelligence", chance: 78, yes: 1.28, no: 4.55, volume: "$280K" },
      { id: "earn-china", label: "China", chance: 46, yes: 2.17, no: 1.85, volume: "$120K" },
      { id: "earn-jobs", label: "Jobs or hiring", chance: 39, yes: 2.56, no: 1.64, volume: "$98K" },
      { id: "earn-tariff", label: "Tariffs", chance: 24, yes: 4.17, no: 1.32, volume: "$112K" },
    ],
    rules: ["Each topic resolves independently from the official earnings-call transcript.", "Plural, possessive, and commonly accepted abbreviations qualify where specified."],
    context: "Topic markets provide separate positions rather than a combined entry.",
    resolutionSource: "Longshot",
  },
  {
    id: "mention-mayor-transit",
    category: "Mention",
    topic: "City policy address",
    title: "Will the mayor mention public transit?",
    description: "A single mention market for the scheduled address.",
    closes: "Aug 12 · 10:00 AM CT",
    volume: "$86K volume",
    contracts: [{ id: "mayor-transit", label: "Public transit mentioned", chance: 47, yes: 2.12, no: 1.71, volume: "$86K" }],
    rules: ["Resolves Yes if “public transit,” “mass transit,” or a named city transit agency is spoken during the address."],
    context: "Transportation is one of the announced policy themes.",
    resolutionSource: "Longshot",
  },
  {
    id: "more-bieber-baby",
    category: "More",
    topic: "Culture",
    title: "Will Justin Bieber’s next child be a boy?",
    description: "A single Yes or No market based on a confirmed birth announcement.",
    closes: "Dec 31 · 11:59 PM CT",
    volume: "$730K volume",
    contracts: [{ id: "bieber-boy", label: "Next child is a boy", chance: 57, yes: 1.74, no: 2.06, volume: "$730K" }],
    rules: ["Resolves Yes if Justin and Hailey Bieber publicly confirm the birth of a boy before the deadline.", "Pregnancy announcements alone do not qualify.", "Credible reporting must be confirmed by the family or a representative."],
    context: "This is a generic culture market and is not eligible for parlays.",
    resolutionSource: "Polymarket",
  },
  {
    id: "more-awards-winners",
    category: "More",
    topic: "Culture",
    title: "Which films will win an award?",
    description: "Eight independent Yes or No contracts for the ceremony.",
    closes: "Mar 8 · 7:00 PM CT",
    volume: "$2.2M volume",
    contracts: ["North Star", "Afterlight", "Second City", "High Water", "Summer House", "The Crossing", "Red Clay", "Open Road"].map((label, index) => ({ id: `award-${index + 1}`, label, chance: 58 - index * 5, yes: 1.72 + index * .18, no: 2.12 - index * .08, volume: `$${420 - index * 32}K` })),
    rules: ["Each film resolves Yes if it wins at least one competitive award during the official ceremony.", "Honorary awards do not qualify."],
    context: "All eight contracts share the same event but remain standalone trades.",
    resolutionSource: "Longshot",
  },
  {
    id: "more-city-record",
    category: "More",
    topic: "Weather",
    title: "Will Chicago set a new September heat record?",
    description: "A single binary weather market.",
    closes: "Sep 30 · 11:59 PM CT",
    volume: "$164K volume",
    contracts: [{ id: "chi-heat", label: "New September heat record", chance: 34, yes: 2.94, no: 1.52, volume: "$164K" }],
    rules: ["Resolves from the official climate report for Chicago O’Hare International Airport.", "Ties do not count as a new record."],
    context: "The current record is 101°F.",
    resolutionSource: "Longshot",
  },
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
  const [detailMarketId, setDetailMarketId] = useState<string | null>(null);
  const [sportsDetailGameId, setSportsDetailGameId] = useState<string | null>(null);
  const [tradeSelection, setTradeSelection] = useState<TradeSelection | null>(null);
  const [tradeStake, setTradeStake] = useState(10);
  const [mobileTradeOpen, setMobileTradeOpen] = useState(false);
  const [detailTab, setDetailTab] = useState<"rules" | "context">("rules");
  const [propCategory, setPropCategory] = useState("Popular");
  const [slip, setSlip] = useState<Selection[]>([]);
  const [expanded, setExpanded] = useState<string | null>("kc-buf");
  const [mobileSlipOpen, setMobileSlipOpen] = useState(false);
  const [desktopSlipOpen, setDesktopSlipOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [stake, setStake] = useState(10);
  const [pendingSelection, setPendingSelection] = useState<Selection | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const games = useMemo(() => GAMES.filter((game) => game.league === league), [league]);
  const detailMarket = DETAIL_MARKETS.find((market) => market.id === detailMarketId);
  const sportsDetailGame = GAMES.find((game) => game.id === sportsDetailGameId);
  const tradeContract = detailMarket?.contracts.find((contract) => contract.id === tradeSelection?.contractId);
  const tradeMultiplier = tradeContract && tradeSelection ? tradeContract[tradeSelection.side] : 0;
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
    setDetailMarketId(null);
    setSportsDetailGameId(null);
    setTradeSelection(null);
    setMobileTradeOpen(false);
    setMarketSection(section);
  };

  const openDetailMarket = (id: string) => {
    const market = DETAIL_MARKETS.find((item) => item.id === id);
    if (!market) return;
    clearEntry();
    setMarketSection(market.category === "Crypto" ? "crypto" : market.category === "Mention" ? "mentions" : "more");
    setSportsDetailGameId(null);
    setDetailMarketId(id);
    setTradeSelection(null);
    setMobileTradeOpen(false);
    setDetailTab("rules");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const openSportsDetail = (game: Game) => {
    setMarketSection("sports");
    setLeague(game.league);
    setDetailMarketId(null);
    setSportsDetailGameId(game.id);
    setTradeSelection(null);
    setPropCategory("Popular");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const chooseTrade = (marketId: string, contractId: string, side: TradeSide) => {
    clearEntry();
    setTradeSelection({ marketId, contractId, side });
    if (window.innerWidth <= 900) setMobileTradeOpen(true);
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
        <h1 className="srOnly">{marketSection === "all" ? "Markets" : `${marketSection.slice(0, 1).toUpperCase()}${marketSection.slice(1)} markets`}</h1>
        <div className="marketNavigation" data-ds-node="2307:443">
          <div className="marketPrimaryRow">
            <div className="marketSectionTabs" role="tablist" aria-label="Market categories">
              {([
                ["all", "All markets"],
                ["crypto", "Crypto"],
                ["sports", "Sports"],
                ["mentions", "Mentions"],
                ["more", "More"],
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

        {detailMarket ? (
          <GenericMarketDetail market={detailMarket} selection={tradeSelection} stake={tradeStake} setStake={setTradeStake} detailTab={detailTab} setDetailTab={setDetailTab} onTrade={chooseTrade} onBack={() => { setDetailMarketId(null); setTradeSelection(null); setMobileTradeOpen(false); }} onOpenRelated={openDetailMarket} />
        ) : sportsDetailGame ? (
          <SportsMatchupDetail game={sportsDetailGame} category={propCategory} setCategory={setPropCategory} slip={slip} onSelect={addSelection} lockedReason={isLocked} onAddPrebuilt={addPrebuilt} onBack={() => setSportsDetailGameId(null)} />
        ) : marketSection === "all" ? (
          <AllMarketsLobby onOpenCrypto={() => selectMarketSection("crypto")} onOpenSports={() => selectMarketSection("sports")} onOpenMarket={openDetailMarket} onOpenSportsGame={(id) => { const game = GAMES.find((item) => item.id === id); if (game) openSportsDetail(game); }} />
        ) : marketSection === "crypto" ? (
          <CryptoMarketsLobby selected={cryptoPick} onSelect={(id) => setCryptoPick((current) => current === id ? null : id)} onOpenMarket={openDetailMarket} />
        ) : marketSection === "mentions" ? (
          <MarketCollectionLobby section="mentions" markets={DETAIL_MARKETS.filter((market) => market.category === "Mention")} onOpenMarket={openDetailMarket} />
        ) : marketSection === "more" ? (
          <MarketCollectionLobby section="more" markets={DETAIL_MARKETS.filter((market) => market.category === "More")} onOpenMarket={openDetailMarket} />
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
                    <button className="compactGame__more" onClick={() => openSportsDetail(game)}>View matchup</button>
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
                      onOpen={() => openSportsDetail(game)}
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

      {detailMarket && tradeSelection && tradeContract && (
        <button className="mobileTradeBar" onClick={() => setMobileTradeOpen(true)} aria-label="Open trade ticket">
          <span className={`tradeSideBadge tradeSideBadge--${tradeSelection.side}`}>{tradeSelection.side === "yes" ? "Yes" : "No"}</span>
          <span><strong>{tradeContract.label}</strong><small>{tradeMultiplier.toFixed(2)}x · ${tradeStake} pays ~${(tradeStake * tradeMultiplier).toFixed(2)}</small></span>
          <span aria-hidden="true">↑</span>
        </button>
      )}

      {detailMarket && mobileTradeOpen && (
        <div className="sheetLayer" role="presentation">
          <button className="sheetScrim" aria-label="Close trade ticket" onClick={() => setMobileTradeOpen(false)} />
          <div className="mobileSheet mobileTradeSheet" role="dialog" aria-modal="true" aria-label="Trade ticket">
            <div className="sheetHandle" />
            <button className="sheetClose" aria-label="Close" onClick={() => setMobileTradeOpen(false)}><img src="/assets/icons/X.svg" alt="" /></button>
            <TradeTicket market={detailMarket} selection={tradeSelection} stake={tradeStake} setStake={setTradeStake} onTrade={chooseTrade} />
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
  onOpen,
}: {
  game: Game;
  expanded: boolean;
  onExpand: () => void;
  slip: Selection[];
  onSelect: (selection: Selection) => void;
  lockedReason: (selection: Selection) => string;
  onOpen: () => void;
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
        <div className="gameTime"><strong>{game.time}</strong><span>{game.day}</span><button className="gameCard__open" onClick={onOpen}>View matchup</button></div>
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

function CryptoPriceCanvas({ asset, history = false }: { asset: (typeof CRYPTO_ASSETS)[number]; history?: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const draw = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      canvas.width = Math.max(1, Math.round(rect.width * dpr));
      canvas.height = Math.max(1, Math.round(rect.height * dpr));
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, rect.width, rect.height);
      const top = history ? 34 : rect.height * .23;
      const bottom = history ? rect.height - 42 : rect.height * .88;
      const left = 4;
      const right = history ? rect.width - 12 : rect.width * .72;

      ctx.strokeStyle = "rgba(255,255,255,.05)";
      ctx.lineWidth = 1;
      for (let i = 0; i < 5; i += 1) {
        const y = top + ((bottom - top) * i) / 4;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(rect.width, y);
        ctx.stroke();
      }

      const values = CRYPTO_SERIES[asset.id];
      ctx.beginPath();
      values.forEach((value, index) => {
        const x = left + ((right - left) * index) / (values.length - 1);
        const y = bottom - value * (bottom - top);
        if (index === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.lineJoin = "round";
      ctx.lineCap = "round";
      ctx.lineWidth = history ? 2.25 : 1.75;
      ctx.strokeStyle = asset.color;
      ctx.stroke();

      const last = values[values.length - 1];
      const endY = bottom - last * (bottom - top);
      ctx.beginPath();
      ctx.arc(right, endY, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = "#f5f7fa";
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = asset.color;
      ctx.stroke();
    };
    draw();
    const observer = new ResizeObserver(draw);
    observer.observe(canvas);
    return () => observer.disconnect();
  }, [asset, history]);

  return <canvas ref={canvasRef} className="cryptoPriceCanvas" aria-label={`${asset.name} price chart`} />;
}

function LiveCryptoChart({ selected, onSelect, onExplore, title = "Crypto markets" }: { selected: string | null; onSelect: (id: string) => void; onExplore?: () => void; title?: string }) {
  const [assetId, setAssetId] = useState("btc");
  const asset = CRYPTO_ASSETS.find((item) => item.id === assetId) || CRYPTO_ASSETS[0];
  const isUp = selected === `${asset.id}-up`;
  const isDown = selected === `${asset.id}-down`;
  return (
    <section className="liveCryptoModule" aria-label="Live crypto price markets">
      <div className="liveCryptoHeader">
        <div><h2>{title}</h2><p>Stack five-minute price windows to build your entry.</p></div>
        <div className="liveCryptoHeader__actions">
          <div className="cryptoAssetTabs" role="tablist" aria-label="Crypto asset">
            {CRYPTO_ASSETS.map((item) => <button key={item.id} role="tab" aria-selected={item.id === asset.id} className={item.id === asset.id ? "cryptoAssetTab cryptoAssetTab--active" : "cryptoAssetTab"} onClick={() => setAssetId(item.id)}><span style={{ backgroundColor: item.color }} />{item.symbol}</button>)}
          </div>
          {onExplore && <button className="liveCryptoExplore" onClick={onExplore}>Explore crypto <span aria-hidden="true">→</span></button>}
        </div>
      </div>
      <div className="liveCryptoCard">
        <div className="liveCryptoStats"><span><AssetChip asset={asset} size="sm" /><strong>{asset.name}</strong></span><span><strong>{asset.price}</strong><small>{asset.change} today</small></span></div>
        <div className="liveCryptoStage">
          <CryptoPriceCanvas asset={asset} />
          <span className="cryptoPastLabel cryptoPastLabel--first">9:55–10:00</span>
          <span className="cryptoPastLabel cryptoPastLabel--second">10:00–10:05</span>
          <div className="cryptoLiveWindow">
            <span className="cryptoLiveTag"><i />Live 10:05–10:10</span>
            <button className={isUp ? "cryptoChartZone cryptoChartZone--up cryptoChartZone--selected" : "cryptoChartZone cryptoChartZone--up"} aria-pressed={isUp} onClick={() => onSelect(`${asset.id}-up`)}><span>↑</span><strong>{asset.symbol} price up</strong><small>{asset.up.toFixed(2)}x</small></button>
            <button className={isDown ? "cryptoChartZone cryptoChartZone--down cryptoChartZone--selected" : "cryptoChartZone cryptoChartZone--down"} aria-pressed={isDown} onClick={() => onSelect(`${asset.id}-down`)}><strong>{asset.symbol} price down</strong><small>{asset.down.toFixed(2)}x</small><span>↓</span></button>
          </div>
          <div className="cryptoNextWindow"><span>10:10–10:15</span><i>↑</i><i>↓</i></div>
        </div>
        <div className="cryptoWindowRail" aria-label="Price windows"><button className="cryptoWindowChip cryptoWindowChip--active"><i />Live</button><button className="cryptoWindowChip">+5 min</button><button className="cryptoWindowChip">+10 min</button><button className="cryptoWindowChip">+15 min</button><button className="cryptoWindowChip">+30 min</button></div>
      </div>
    </section>
  );
}

function CryptoMarketHistory({ market }: { market: DetailMarket }) {
  const asset = CRYPTO_ASSETS.find((item) => item.symbol === market.identity?.symbol) || CRYPTO_ASSETS[0];
  return (
    <section className="cryptoHistory" aria-label={`${asset.name} price history`}>
      <div className="cryptoHistory__head"><span><AssetChip asset={asset} size="sm" /><strong>{asset.symbol}</strong><small>{asset.price}</small></span><span className="cryptoHistory__change">{asset.change}</span></div>
      <div className="cryptoHistory__stage"><CryptoPriceCanvas asset={asset} history /><span className="cryptoHistory__price" style={{ backgroundColor: asset.color }}>{asset.price}</span><div className="cryptoHistory__dates"><span>May 1</span><span>May 15</span><span>Jun 1</span><span>Jun 15</span><span>Now</span></div></div>
      <div className="cryptoHistory__periods"><button>1H</button><button>6H</button><button>1D</button><button>1W</button><button className="cryptoHistory__period--active">1M</button><button>All</button></div>
    </section>
  );
}

function AllMarketsLobby({ onOpenCrypto, onOpenSports, onOpenMarket, onOpenSportsGame }: { onOpenCrypto: () => void; onOpenSports: () => void; onOpenMarket: (id: string) => void; onOpenSportsGame: (id: string) => void }) {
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
          <LiveCryptoChart selected={null} onSelect={onOpenCrypto} onExplore={onOpenCrypto} />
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
                <button className="sportsPreviewRow" key={game.id} onClick={() => onOpenSportsGame(game.id)}>
                  <MatchupVisual game={game} />
                  <span><strong>{game.away.abbr} {game.away.record} at {game.home.abbr} {game.home.record}</strong><small>{game.day} · {game.time}</small></span>
                  <span className="sportsPreviewPrices">{moneylines.slice(0, 2).map((selection) => <small key={selection.id}>{selection.label} {selection.multiplier.toFixed(2)}x</small>)}</span>
                </button>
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
            <button className="mentionMarketCard" key={market.id} onClick={() => onOpenMarket(market.id)}>
              <span>{market.speaker}</span>
              <h3>{market.question}</h3>
              <div><span>Yes <strong>{market.yes.toFixed(2)}x</strong></span><span>No <strong>{market.no.toFixed(2)}x</strong></span></div>
            </button>
          ))}
        </div>
      </section>

      <section className="mixedMarketSection" aria-labelledby="browse-markets-title">
        <div className="marketListHead"><div><h2 id="browse-markets-title">Browse markets</h2><p>Open markets from across Longshot.</p></div></div>
        <div className="mixedMarketRows">
          {MIXED_MARKETS.map((market) => (
            <button className="mixedMarketRow" key={market.id} onClick={() => market.id === "sports-kc-buf" ? onOpenSportsGame("kc-buf") : onOpenMarket(market.id)}>
              <span className="marketCategoryLabel">{market.category}</span>
              <span className="mixedMarketCopy"><strong>{market.title}</strong><small>{market.meta}</small></span>
              <span className="mixedMarketOptions"><span>{market.left}</span><span>{market.right}</span></span>
            </button>
          ))}
        </div>
      </section>
    </>
  );
}

function CryptoMarketsLobby({ selected, onSelect, onOpenMarket }: { selected: string | null; onSelect: (id: string) => void; onOpenMarket: (id: string) => void }) {
  return (
    <>
      <section className="lobbyIntro" aria-labelledby="crypto-markets-title">
        <p className="eyebrow">Markets</p>
        <h2 id="crypto-markets-title">Crypto markets</h2>
        <p>Choose a price direction and time window for Bitcoin, Ethereum, or Solana.</p>
      </section>
      <LiveCryptoChart selected={selected} onSelect={onSelect} title="Live price windows" />
      <div className="marketListHead"><div><h2>Markets by asset</h2><p>Quick access to current direction markets and longer-duration targets.</p></div></div>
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
            <button className="cryptoMarketOpen" onClick={() => onOpenMarket(asset.id === "btc" ? "crypto-btc-targets" : asset.id === "eth" ? "crypto-eth-price" : "crypto-sol-price")}>View market details <span aria-hidden="true">→</span></button>
          </article>
        ))}
      </section>
      <section className="mixedMarketSection" aria-labelledby="more-crypto-title">
        <div className="marketListHead"><div><h2 id="more-crypto-title">More crypto markets</h2><p>Longer-duration markets across the same supported assets.</p></div></div>
        <div className="mixedMarketRows">
          {MIXED_MARKETS.filter((market) => market.category === "Crypto").map((market) => (
            <button className="mixedMarketRow" key={market.id} onClick={() => onOpenMarket(market.id)}><span className="marketCategoryLabel">Crypto</span><span className="mixedMarketCopy"><strong>{market.title}</strong><small>{market.meta}</small></span><span className="mixedMarketOptions"><span>{market.left}</span><span>{market.right}</span></span></button>
          ))}
        </div>
      </section>
    </>
  );
}

function DetailIdentity({ market }: { market: DetailMarket }) {
  if (market.identity) {
    return <span className="detailIdentity" style={{ backgroundColor: market.identity.color }}>{market.identity.symbol}</span>;
  }
  return <span className={`detailIdentity detailIdentity--${market.category.toLowerCase()}`}>{market.category === "Mention" ? "“”" : "•••"}</span>;
}

function MarketCollectionLobby({ section, markets, onOpenMarket }: { section: "mentions" | "more"; markets: DetailMarket[]; onOpenMarket: (id: string) => void }) {
  const isMentions = section === "mentions";
  return (
    <>
      <section className="lobbyIntro" aria-labelledby={`${section}-markets-title`}>
        <p className="eyebrow">Markets</p>
        <h2 id={`${section}-markets-title`}>{isMentions ? "Mention markets" : "More markets"}</h2>
        <p>{isMentions ? "Scheduled moments and the words people may—or may not—say." : "Culture, weather, awards, and everything beyond the core verticals."}</p>
      </section>
      <section className="collectionGrid" aria-label={`${isMentions ? "Mention" : "More"} market collection`}>
        {markets.map((market) => (
          <button className="collectionCard" key={market.id} onClick={() => onOpenMarket(market.id)}>
            <div className="collectionCard__head"><DetailIdentity market={market} /><span>{market.topic}<small>{market.closes}</small></span></div>
            <h3>{market.title}</h3>
            <p>{market.description}</p>
            <div className="collectionContractPreview">
              {market.contracts.slice(0, 3).map((contract) => <span key={contract.id}><small>{contract.label}</small><strong>{contract.yes.toFixed(2)}x</strong></span>)}
            </div>
            <div className="collectionCard__foot"><span>{market.contracts.length === 1 ? "Single Yes/No market" : `${market.contracts.length} Yes/No contracts`}</span><strong>View details →</strong></div>
          </button>
        ))}
      </section>
    </>
  );
}

function GenericMarketDetail({ market, selection, stake, setStake, detailTab, setDetailTab, onTrade, onBack, onOpenRelated }: { market: DetailMarket; selection: TradeSelection | null; stake: number; setStake: (stake: number) => void; detailTab: "rules" | "context"; setDetailTab: (tab: "rules" | "context") => void; onTrade: (marketId: string, contractId: string, side: TradeSide) => void; onBack: () => void; onOpenRelated: (id: string) => void }) {
  const firstContract = market.contracts[0];
  const related = DETAIL_MARKETS.filter((item) => item.category === market.category && item.id !== market.id).slice(0, 3);
  return (
    <div className="detailLayout">
      <div className="detailMain">
        <button className="backButton" onClick={onBack}>← Back to {market.category === "Mention" ? "mentions" : market.category.toLowerCase()} markets</button>
        <header className="detailHeader">
          <DetailIdentity market={market} />
          <div><span>{market.category} · {market.topic}</span><h2>{market.title}</h2><p>{market.description}</p></div>
        </header>
        <div className="detailMeta"><span>{market.closes}</span><span>{market.volume}</span><span>{market.contracts.length === 1 ? "Single contract" : `${market.contracts.length} independent contracts`}</span></div>

        {market.category === "Crypto" && market.identity ? <CryptoMarketHistory market={market} /> : (
          <section className="marketSnapshot" aria-label="Market snapshot">
            <div><span>Current chance</span><strong>{firstContract.chance}%</strong><small>{firstContract.label}</small></div>
            <div className="chanceTrack"><span style={{ width: `${firstContract.chance}%` }} /></div>
            <div className="snapshotScale"><span>0%</span><span>Market probability</span><span>100%</span></div>
          </section>
        )}

        <section className="contractSection" aria-labelledby="contracts-title">
          <div className="marketListHead"><div><h2 id="contracts-title">{market.contracts.length === 1 ? "Trade this market" : "Choose a contract"}</h2><p>{market.contracts.length === 1 ? "Select one outcome." : "Each contract is traded separately and cannot be parlayed."}</p></div></div>
          <div className="contractRows">
            {market.contracts.map((contract) => (
              <article className="contractRow" key={contract.id}>
                <span className="contractCopy"><strong>{contract.label}</strong><small>{contract.volume} volume</small></span>
                <strong className="contractChance">{contract.chance}%</strong>
                <div className="contractActions">
                  <button className={`contractAction contractAction--yes ${selection?.contractId === contract.id && selection.side === "yes" ? "contractAction--selected" : ""}`} aria-pressed={selection?.contractId === contract.id && selection.side === "yes"} onClick={() => onTrade(market.id, contract.id, "yes")}>Yes <strong>{contract.yes.toFixed(2)}x</strong></button>
                  <button className={`contractAction contractAction--no ${selection?.contractId === contract.id && selection.side === "no" ? "contractAction--selected" : ""}`} aria-pressed={selection?.contractId === contract.id && selection.side === "no"} onClick={() => onTrade(market.id, contract.id, "no")}>No <strong>{contract.no.toFixed(2)}x</strong></button>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="rulesSection" aria-labelledby="rules-title">
          <div className="rulesTabs" role="tablist" aria-label="Market information">
            <button role="tab" aria-selected={detailTab === "rules"} className={detailTab === "rules" ? "rulesTab rulesTab--active" : "rulesTab"} onClick={() => setDetailTab("rules")}>Rules</button>
            <button role="tab" aria-selected={detailTab === "context"} className={detailTab === "context" ? "rulesTab rulesTab--active" : "rulesTab"} onClick={() => setDetailTab("context")}>Market context</button>
          </div>
          {detailTab === "rules" ? <div className="rulesContent"><h2 id="rules-title">How this market resolves</h2>{market.rules.map((rule) => <p key={rule}>{rule}</p>)}<div className="resolutionSource"><span>Resolution source</span><strong>{market.resolutionSource}</strong></div></div> : <div className="rulesContent"><h2 id="rules-title">Market context</h2><p>{market.context}</p><p>Displayed prices and volume are illustrative prototype data.</p></div>}
        </section>

        {related.length > 0 && <section className="relatedMarkets" aria-labelledby="related-title"><div className="marketListHead"><div><h2 id="related-title">Related markets</h2><p>Explore more in {market.topic} and {market.category.toLowerCase()}.</p></div></div><div>{related.map((item) => <button key={item.id} onClick={() => onOpenRelated(item.id)}><DetailIdentity market={item} /><span><strong>{item.title}</strong><small>{item.closes}</small></span><span aria-hidden="true">→</span></button>)}</div></section>}
      </div>
      <aside className="detailTradeRail" aria-label="Trade ticket"><TradeTicket market={market} selection={selection} stake={stake} setStake={setStake} onTrade={onTrade} /></aside>
    </div>
  );
}

function TradeTicket({ market, selection, stake, setStake, onTrade }: { market: DetailMarket; selection: TradeSelection | null; stake: number; setStake: (stake: number) => void; onTrade: (marketId: string, contractId: string, side: TradeSide) => void }) {
  const contract = market.contracts.find((item) => item.id === selection?.contractId);
  const multiplier = contract && selection ? contract[selection.side] : 0;
  return (
    <div className="tradeTicket">
      <header><p className="eyebrow">Trade</p><h2>{market.title}</h2></header>
      {!contract || !selection ? <div className="tradeTicketEmpty"><DetailIdentity market={market} /><h3>Select Yes or No</h3><p>Choose one contract to begin. Generic markets cannot be combined into parlays.</p></div> : <>
        <div className="activeContract"><span>{contract.label}</span><strong className={`tradeSideBadge tradeSideBadge--${selection.side}`}>{selection.side === "yes" ? "Yes" : "No"}</strong></div>
        <div className="tradeSideTabs"><button className={selection.side === "yes" ? "tradeSideTab tradeSideTab--yes tradeSideTab--active" : "tradeSideTab tradeSideTab--yes"} onClick={() => onTrade(market.id, contract.id, "yes")}>Yes {contract.yes.toFixed(2)}x</button><button className={selection.side === "no" ? "tradeSideTab tradeSideTab--no tradeSideTab--active" : "tradeSideTab tradeSideTab--no"} onClick={() => onTrade(market.id, contract.id, "no")}>No {contract.no.toFixed(2)}x</button></div>
        <label className="tradeStake"><span>Amount</span><span><small>$</small><input aria-label="Trade amount" inputMode="numeric" value={stake} onChange={(event) => setStake(Math.max(0, Number(event.target.value.replace(/\D/g, "")) || 0))} /></span></label>
        <div className="tradeQuickAdds">{[5, 10, 25, 100].map((amount) => <button key={amount} onClick={() => setStake(stake + amount)}>+${amount}</button>)}</div>
        <div className="tradePayout"><span>Potential payout</span><strong>${(stake * multiplier).toFixed(2)}</strong><small>{multiplier.toFixed(2)}x multiplier</small></div>
        <button className="primaryButton" disabled={stake <= 0}>Submit trade</button>
        <p className="tradeRule"><img src="/assets/icons/LockSimple.svg" alt="" />Selecting another contract replaces this trade. It will not create a parlay.</p>
      </>}
    </div>
  );
}

function propCategoryFor(selection: Selection, league: LeagueId) {
  const text = `${selection.group} ${selection.detail}`.toLowerCase();
  if (league === "NFL") {
    if (text.includes("pass")) return "Passing";
    if (text.includes("rush")) return "Rushing";
    if (text.includes("receiv") || text.includes("reception")) return "Receiving";
    if (text.includes("touchdown") || text.includes(" td")) return "Touchdowns";
  }
  if (league === "NBA") {
    if (text.includes("rebound")) return "Rebounds";
    if (text.includes("assist")) return "Assists";
    if (text.includes("three")) return "Threes";
    if (text.includes("point")) return "Points";
  }
  if (league === "NHL") {
    if (text.includes("shot")) return "Shots";
    if (text.includes("goalie") || text.includes("save")) return "Goalie";
    if (text.includes("goal")) return "Goals";
    if (text.includes("point") || text.includes("assist")) return "Points";
  }
  return "Game props";
}

function SportsMatchupDetail({ game, category, setCategory, slip, onSelect, lockedReason, onAddPrebuilt, onBack }: { game: Game; category: string; setCategory: (category: string) => void; slip: Selection[]; onSelect: (selection: Selection) => void; lockedReason: (selection: Selection) => string; onAddPrebuilt: (prebuilt: Prebuilt) => void; onBack: () => void }) {
  const categories = game.league === "NFL" ? ["Popular", "Passing", "Rushing", "Receiving", "Touchdowns", "Game props"] : game.league === "NBA" ? ["Popular", "Points", "Rebounds", "Assists", "Threes", "Game props"] : ["Popular", "Shots", "Goals", "Points", "Goalie", "Game props"];
  const filteredProps = category === "Popular" ? game.props : game.props.filter((selection) => propCategoryFor(selection, game.league) === category);
  const prebuilts = PREBUILTS[game.league].filter((prebuilt) => prebuilt.gameId === game.id);
  const cells = (group: string) => game.selections.filter((selection) => selection.group === group);
  const groups = ["moneyline", "spread", "total"];
  const rows = [game.away, game.home];
  return (
    <div className="matchupDetail">
      <button className="backButton" onClick={onBack}>← Back to {game.league} markets</button>
      <header className="matchupDetailHero">
        <div className="matchupColorBar" aria-hidden="true"><span style={{ backgroundColor: game.away.color }} /><span style={{ backgroundColor: game.home.color }} /></div>
        <div className="matchupDetailHero__content"><div><span className="prebuiltBadge">Pregame · SGP available</span><h2>{game.away.city} at {game.home.city}</h2><p>{game.broadcast} · {game.day} · {game.time}</p></div><div className="matchupTeams"><span><TeamChip team={game.away} size="lg" /><strong>{game.away.abbr}</strong><small>{game.away.record}</small></span><em>at</em><span><TeamChip team={game.home} size="lg" /><strong>{game.home.abbr}</strong><small>{game.home.record}</small></span></div></div>
      </header>

      <section className="majorMarkets" aria-labelledby="major-markets-title"><div className="marketListHead"><div><h2 id="major-markets-title">Major markets</h2><p>Moneyline, {game.league === "NHL" ? "puck line" : "spread"}, and total.</p></div></div><div className="marketTableWrap"><div className="marketTable"><div className="marketTable__labels"><span>Matchup</span><span>Moneyline</span><span>{game.league === "NHL" ? "Puck line" : "Spread"}</span><span>Total</span></div>{rows.map((team, rowIndex) => <div className="marketRow" key={team.abbr}><div className="teamRow"><TeamChip team={team} size="md" /><span><strong>{team.city}</strong><small>{team.name} · {team.record}</small></span></div>{groups.map((group) => { const groupSelections = cells(group); const selection = group === "total" ? groupSelections[rowIndex] : groupSelections.find((item) => item.team === team.abbr)!; return <MarketButton key={selection.id} selection={selection} selected={slip.some((item) => item.id === selection.id)} reason={lockedReason(selection)} onSelect={onSelect} />; })}</div>)}</div></div></section>

      {prebuilts.length > 0 && <section className="matchupPrebuilts" aria-labelledby="matchup-prebuilts-title"><div className="lobbySectionHeader"><div><h2 id="matchup-prebuilts-title">Ready-made parlays</h2><p>Research-led combinations that can be edited after selection.</p></div></div><div className="matchupPrebuiltGrid">{prebuilts.map((prebuilt) => { const legs = prebuilt.legIds.map((id) => BY_ID.get(id)).filter(Boolean) as Selection[]; return <button key={prebuilt.id} className="matchupPrebuiltCard" onClick={() => onAddPrebuilt(prebuilt)}><div><span className="prebuiltBadge">Prebuilt SGP</span><strong>{multiplierFor(legs).toFixed(1)}x</strong></div><h3>{prebuilt.title}</h3><p>{prebuilt.reason}</p><div className="evidenceList">{prebuilt.evidence.map((item) => <span key={item}>{item}</span>)}</div><small>{prebuilt.popular} · Tap to add all legs</small></button>; })}</div></section>}

      <section className="keyProps" aria-labelledby="key-props-title"><div className="lobbySectionHeader"><div><h2 id="key-props-title">Key player props</h2><p>A focused set of popular players and matchup-relevant lines.</p></div></div><div className="featuredPropGrid">{game.props.slice(0, 6).map((selection, index) => <article className="featuredPropCard" key={selection.id}><div><span className="featuredPlayerIdentity">{selection.team && <TeamChip team={TEAM[selection.team]} size="md" />}<span><strong>{selection.detail}</strong><small>{index % 2 === 0 ? "Popular in this matchup" : "Trending with recent usage"}</small></span></span><span className="propCategoryTag">{propCategoryFor(selection, game.league)}</span></div><button className={slip.some((item) => item.id === selection.id) ? "featuredPropAction featuredPropAction--selected" : "featuredPropAction"} disabled={Boolean(lockedReason(selection)) && !slip.some((item) => item.id === selection.id)} onClick={() => onSelect(selection)}>{selection.suspended ? <><img src="/assets/icons/LockSimple.svg" alt="" />Suspended</> : <><span>{selection.label}</span><strong>{selection.multiplier.toFixed(2)}x</strong></>}</button></article>)}</div></section>

      <section className="allPropsSection" aria-labelledby="all-props-title"><div className="marketListHead"><div><h2 id="all-props-title">All props</h2><p>Choose a category to explore the available pregame inventory.</p></div></div><div className="propCategoryRail" role="tablist" aria-label="Prop categories">{categories.map((item) => <button key={item} role="tab" aria-selected={category === item} className={category === item ? "propCategoryTab propCategoryTab--active" : "propCategoryTab"} onClick={() => setCategory(item)}>{item}</button>)}</div>{filteredProps.length > 0 ? <div className="propGrid matchupPropGrid">{filteredProps.map((selection) => <PropButton key={selection.id} selection={selection} selected={slip.some((item) => item.id === selection.id)} reason={lockedReason(selection)} onSelect={onSelect} />)}</div> : <div className="emptyPropCategory"><h3>More {category.toLowerCase()} props are coming</h3><p>The layout is ready to expand as provider inventory grows.</p></div>}</section>
    </div>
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
    { title: "Markets", links: ["Crypto", "Sports", "Mentions", "More"] },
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
