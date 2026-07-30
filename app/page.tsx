"use client";

import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import CryptoModule from "./crypto/components/CryptoModule.jsx";
import CryptoMarketExperience from "./crypto/full/App.jsx";

type LeagueId = "NFL" | "NBA" | "NHL";
const LEAGUES: LeagueId[] = ["NFL", "NBA", "NHL"];
type ViewId = "games" | "props";
type MarketSection = "all" | "crypto" | "sports" | "mentions" | "more";
type AppPage = "Home" | "Markets";
type DetailCategory = "Crypto" | "Mention" | "More";
type TradeSide = "yes" | "no";
type SportsDemoGameState = "pregame" | "live" | "final";
type SportsDemoEntryState = "none" | "placed";

function SharePageMenu({ title, className = "" }: { title: string; className?: string }) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const closeOnOutsidePress = (event: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) setOpen(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", closeOnOutsidePress);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsidePress);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [open]);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      window.setTimeout(() => {
        setCopied(false);
        setOpen(false);
      }, 900);
    } catch {
      setOpen(false);
    }
  };

  const shareOnX = () => {
    const text = encodeURIComponent(`${title} on Longshot`);
    const url = encodeURIComponent(window.location.href);
    window.open(`https://x.com/intent/tweet?text=${text}&url=${url}`, "_blank", "noopener,noreferrer");
    setOpen(false);
  };

  return (
    <div className={`sharePageMenu ${className}`.trim()} ref={rootRef}>
      <button className="sharePageTrigger" type="button" aria-label="Share this market" aria-expanded={open} aria-haspopup="menu" onClick={() => setOpen((value) => !value)}>
        <img src="/assets/icons/ShareFat.svg" alt="" />
      </button>
      {open && (
        <div className="sharePagePopover" role="menu" aria-label="Share page">
          <button type="button" role="menuitem" onClick={copyLink}>
            <img src="/assets/icons/Link.svg" alt="" />
            <span>{copied ? "Copied" : "Copy link"}</span>
          </button>
          <span className="sharePageDivider" aria-hidden="true" />
          <button type="button" role="menuitem" onClick={shareOnX}>
            <img src="/assets/icons/XLogo.svg" alt="" />
            <span>Share on X</span>
          </button>
          <span className="srOnly" aria-live="polite">{copied ? "Link copied" : ""}</span>
        </div>
      )}
    </div>
  );
}

type Team = {
  abbr: string;
  city: string;
  name: string;
  record: string;
  color: string;
  chartColor: string;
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
  coverage: string;
  away: Team;
  home: Team;
  selections: Selection[];
  props: Selection[];
};

function CoverageMeta({ coverage }: { coverage: string }) {
  const parts = coverage.split(" · ");
  const weather = parts.at(-1);
  const weatherIcon = weather === "Clear"
    ? "/assets/icons/CloudSun.svg"
    : weather === "Light wind"
      ? "/assets/icons/Wind.svg"
      : null;
  const visibleParts = weatherIcon ? parts.slice(0, -1) : parts;

  return (
    <span className="coverageMeta" aria-label={coverage}>
      {visibleParts.map((part, index) => (
        <Fragment key={`${coverage}-${part}`}>
          {index > 0 && <span className="coverageMeta__separator" aria-hidden="true">·</span>}
          <span>{part}</span>
        </Fragment>
      ))}
      {weatherIcon && (
        <>
          <span className="coverageMeta__separator" aria-hidden="true">·</span>
          <img className="coverageMeta__icon" src={weatherIcon} alt="" aria-hidden="true" />
        </>
      )}
    </span>
  );
}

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
  tag?: string;
  title: string;
  description: string;
  closes: string;
  volume: string;
  identity?: { symbol: string; name: string; color: string };
  image?: { src: string; alt: string };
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

type SearchResult = {
  id: string;
  kind: "Profile" | "Market" | "Contest" | "Topic";
  title: string;
  meta: string;
  keywords: string;
  destination?: string;
};

type MixedMarket = {
  id: string;
  category: "Sports" | "Crypto" | "Mention" | "More" | "Culture" | "Weather";
  topic: string;
  title: string;
  meta: string;
  left: { label: string; odds: string };
  right: { label: string; odds: string };
  image: string;
  imageAlt: string;
  selectionChips?: string[];
  remainingSelections?: number;
};

const GLOBAL_SEARCH_RESULTS: SearchResult[] = [
  { id: "search-buf-kc", kind: "Market", title: "Buffalo at Kansas City", meta: "NFL · Sunday night football", keywords: "bills chiefs buffalo kansas city nfl", destination: "sports-kc-buf" },
  { id: "search-btc", kind: "Market", title: "What price will Bitcoin hit in June?", meta: "Crypto · Five price targets", keywords: "bitcoin btc crypto price june", destination: "crypto-btc-targets" },
  { id: "search-inflation", kind: "Market", title: "Will “inflation” be said 10 or more times?", meta: "Mentions · Fed press conference", keywords: "inflation fed mention press conference", destination: "mention-fed-inflation" },
  { id: "search-fourth", kind: "Profile", title: "fourthandlong", meta: "12 wins this month", keywords: "profile user fourthandlong" },
  { id: "search-linewatcher", kind: "Profile", title: "linewatcher", meta: "Sports and crypto", keywords: "profile user linewatcher" },
  { id: "search-streaks", kind: "Contest", title: "Streaks", meta: "Make a pick. Keep it going.", keywords: "contest streaks picks" },
  { id: "search-daily-btc", kind: "Contest", title: "Daily BTC", meta: "Bitcoin price contest", keywords: "contest daily bitcoin btc" },
  { id: "search-nfl", kind: "Topic", title: "NFL", meta: "Sports markets", keywords: "topic football nfl sports", destination: "topic-nfl" },
  { id: "search-nba", kind: "Topic", title: "NBA", meta: "Sports markets", keywords: "topic basketball nba sports", destination: "topic-nba" },
  { id: "search-crypto", kind: "Topic", title: "Crypto", meta: "Bitcoin, Ethereum, and Solana", keywords: "topic bitcoin ethereum solana crypto", destination: "topic-crypto" },
];

const QUICK_SEARCH_RESULTS = ["search-nfl", "search-crypto", "search-streaks", "search-buf-kc", "search-fourth"]
  .map((id) => GLOBAL_SEARCH_RESULTS.find((result) => result.id === id))
  .filter((result): result is SearchResult => Boolean(result));

const CRYPTO_ASSETS = [
  { id: "btc", symbol: "BTC", name: "Bitcoin", color: "#ffac00", price: "$68,420", change: "+2.4%", up: 1.76, down: 2.08 },
  { id: "eth", symbol: "ETH", name: "Ethereum", color: "#00c5ff", price: "$3,842", change: "+1.7%", up: 1.82, down: 1.99 },
  { id: "sol", symbol: "SOL", name: "Solana", color: "#c248ff", price: "$184.20", change: "−0.6%", up: 2.04, down: 1.78 },
];

const MIXED_MARKETS: MixedMarket[] = [
  { id: "sports-kc-buf", category: "Sports", topic: "NFL", title: "Buffalo at Kansas City", meta: "Sunday · 7:20 PM CT", left: { label: "Chiefs", odds: "1.67x" }, right: { label: "Bills", odds: "2.16x" }, image: "/assets/markets/football-stadium-unsplash.jpg", imageAlt: "Football stadium under the lights" },
  { id: "mention-fed-inflation", category: "Mention", topic: "Politics", title: "Will “inflation” be said 10 or more times?", meta: "Fed press conference", left: { label: "Yes", odds: "1.86x" }, right: { label: "No", odds: "1.92x" }, image: "/assets/markets/mention-fed-unsplash.jpg", imageAlt: "Microphone ready for a press conference", selectionChips: ["10 or more mentions"] },
  { id: "crypto-btc-targets", category: "Crypto", topic: "Bitcoin", title: "What price will Bitcoin hit in June?", meta: "Five price targets", left: { label: "Above $70K", odds: "2.04x" }, right: { label: "Above $80K", odds: "5.56x" }, image: "/assets/markets/bitcoin-unsplash.jpg", imageAlt: "Gold Bitcoin coin on a dark surface" },
  { id: "more-bieber-baby", category: "More", topic: "Culture", title: "Will Justin Bieber’s next child be a boy?", meta: "Resolves Dec 31", left: { label: "Yes", odds: "1.74x" }, right: { label: "No", odds: "2.06x" }, image: "/assets/markets/baby-clothes-unsplash.jpg", imageAlt: "Baby clothes and shoes arranged on a blanket" },
  { id: "mention-earnings-words", category: "Mention", topic: "Technology", title: "Which topics will be mentioned?", meta: "Technology earnings call", left: { label: "AI", odds: "1.28x" }, right: { label: "China", odds: "2.17x" }, image: "/assets/markets/mention-tech-unsplash.jpg", imageAlt: "Team joining a business video conference", selectionChips: ["Artificial intelligence", "China", "Jobs or hiring"], remainingSelections: 1 },
  { id: "more-awards-winners", category: "Culture", topic: "Film", title: "Which films will win an award?", meta: "Eight films in the running", left: { label: "North Star", odds: "1.72x" }, right: { label: "Afterlight", odds: "1.90x" }, image: "/assets/markets/cinema-unsplash.jpg", imageAlt: "Empty cinema with rows of red seats" },
];

const DETAIL_MARKETS: DetailMarket[] = [
  {
    id: "crypto-btc-targets",
    category: "Crypto",
    topic: "Bitcoin",
    title: "What price will Bitcoin hit in June?",
    description: "Five price targets. Which ones will Bitcoin reach before June ends?",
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
    context: "Bitcoin is already trading near the middle targets, putting several milestones in play before month-end.",
    resolutionSource: "Polymarket",
  },
  {
    id: "crypto-eth-price",
    category: "Crypto",
    topic: "Ethereum",
    title: "Will Ethereum close above $4,000 on Friday?",
    description: "Friday’s closing price decides it.",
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
    description: "One month for Solana to clear $200.",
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
    tag: "Politics",
    title: "Will “inflation” be mentioned 10 or more times?",
    description: "Every qualifying mention in the official press conference counts.",
    closes: "Sep 17 · 1:00 PM CT",
    volume: "$420K volume",
    image: { src: "/assets/markets/mention-fed-unsplash.jpg", alt: "Microphone ready for a press conference" },
    contracts: [{ id: "fed-inflation-10", label: "10 or more mentions", chance: 54, yes: 1.86, no: 1.92, volume: "$420K" }],
    rules: ["Count spoken uses of “inflation” by the Fed chair during the official press conference.", "Prepared remarks and the question-and-answer period both qualify.", "Third-party introductions and rebroadcast commentary do not qualify."],
    context: "The word was used 12 times in the previous scheduled press conference.",
    resolutionSource: "Longshot",
  },
  {
    id: "mention-earnings-words",
    category: "Mention",
    topic: "Technology earnings call",
    tag: "Technology",
    title: "Which topics will be mentioned?",
    description: "AI, China, hiring, and tariffs are all in play.",
    closes: "Aug 6 · 4:30 PM CT",
    volume: "$610K volume",
    image: { src: "/assets/markets/mention-tech-unsplash.jpg", alt: "Team joining a business video conference" },
    contracts: [
      { id: "earn-ai", label: "Artificial intelligence", chance: 78, yes: 1.28, no: 4.55, volume: "$280K" },
      { id: "earn-china", label: "China", chance: 46, yes: 2.17, no: 1.85, volume: "$120K" },
      { id: "earn-jobs", label: "Jobs or hiring", chance: 39, yes: 2.56, no: 1.64, volume: "$98K" },
      { id: "earn-tariff", label: "Tariffs", chance: 24, yes: 4.17, no: 1.32, volume: "$112K" },
    ],
    rules: ["Each topic resolves independently from the official earnings-call transcript.", "Plural, possessive, and commonly accepted abbreviations qualify where specified."],
    context: "AI led the previous call, while tariffs and hiring were mentioned less often.",
    resolutionSource: "Longshot",
  },
  {
    id: "mention-mayor-transit",
    category: "Mention",
    topic: "City policy address",
    tag: "Politics",
    title: "Will the mayor mention public transit?",
    description: "Public transit is one of the address’s announced themes.",
    closes: "Aug 12 · 10:00 AM CT",
    volume: "$86K volume",
    image: { src: "/assets/markets/mention-transit-unsplash.jpg", alt: "City bus traveling through downtown" },
    contracts: [{ id: "mayor-transit", label: "Public transit mentioned", chance: 47, yes: 2.12, no: 1.71, volume: "$86K" }],
    rules: ["Resolves Yes if “public transit,” “mass transit,” or a named city transit agency is spoken during the address."],
    context: "Transportation is one of the announced policy themes.",
    resolutionSource: "Longshot",
  },
  {
    id: "more-bieber-baby",
    category: "More",
    topic: "Culture",
    tag: "Culture",
    title: "Will Justin Bieber’s next child be a boy?",
    description: "A year-end call on the couple’s next birth announcement.",
    closes: "Dec 31 · 11:59 PM CT",
    volume: "$730K volume",
    image: { src: "/assets/markets/baby-clothes-unsplash.jpg", alt: "Baby clothes and shoes arranged on a blanket" },
    contracts: [{ id: "bieber-boy", label: "Next child is a boy", chance: 57, yes: 1.74, no: 2.06, volume: "$730K" }],
    rules: ["Resolves Yes if Justin and Hailey Bieber publicly confirm the birth of a boy before the deadline.", "Pregnancy announcements alone do not qualify.", "Credible reporting must be confirmed by the family or a representative."],
    context: "The market closes at year-end unless a qualifying birth is confirmed sooner.",
    resolutionSource: "Polymarket",
  },
  {
    id: "more-awards-winners",
    category: "More",
    topic: "Culture",
    tag: "Film",
    title: "Which films will win an award?",
    description: "Eight films are chasing at least one win on ceremony night.",
    closes: "Mar 8 · 7:00 PM CT",
    volume: "$2.2M volume",
    image: { src: "/assets/markets/cinema-unsplash.jpg", alt: "Empty cinema with rows of red seats" },
    contracts: ["North Star", "Afterlight", "Second City", "High Water", "Summer House", "The Crossing", "Red Clay", "Open Road"].map((label, index) => ({ id: `award-${index + 1}`, label, chance: 58 - index * 5, yes: 1.72 + index * .18, no: 2.12 - index * .08, volume: `$${420 - index * 32}K` })),
    rules: ["Each film resolves Yes if it wins at least one competitive award during the official ceremony.", "Honorary awards do not qualify."],
    context: "More than one film can win on ceremony night.",
    resolutionSource: "Longshot",
  },
  {
    id: "more-city-record",
    category: "More",
    topic: "Weather",
    tag: "Weather",
    title: "Will Chicago set a new September heat record?",
    description: "Chicago’s September record is 101°F. Will this year beat it?",
    closes: "Sep 30 · 11:59 PM CT",
    volume: "$164K volume",
    image: { src: "/assets/markets/chicago-sun-unsplash.jpg", alt: "Chicago skyline in warm morning light" },
    contracts: [{ id: "chi-heat", label: "New September heat record", chance: 34, yes: 2.94, no: 1.52, volume: "$164K" }],
    rules: ["Resolves from the official climate report for Chicago O’Hare International Airport.", "Ties do not count as a new record."],
    context: "The current record is 101°F.",
    resolutionSource: "Longshot",
  },
];

const TEAM: Record<string, Team> = {
  // Team palette values are identity imagery, matching the tricode-chip treatment
  // in the Survivor prototypes. They are not reusable Longshot UI state colors.
  KC: { abbr: "KC", city: "Kansas City", name: "Chiefs", record: "11-3", color: "#e31837", chartColor: "#ff536b", ink: "#ffffff" },
  BUF: { abbr: "BUF", city: "Buffalo", name: "Bills", record: "10-4", color: "#00338d", chartColor: "#4d8dff", ink: "#ffffff" },
  SF: { abbr: "SF", city: "San Francisco", name: "49ers", record: "9-5", color: "#aa0000", chartColor: "#ff5b5b", ink: "#ffffff" },
  PHI: { abbr: "PHI", city: "Philadelphia", name: "Eagles", record: "11-3", color: "#004c54", chartColor: "#38b8c2", ink: "#ffffff" },
  GB: { abbr: "GB", city: "Green Bay", name: "Packers", record: "8-6", color: "#203731", chartColor: "#61ad87", ink: "#ffb612" },
  DET: { abbr: "DET", city: "Detroit", name: "Lions", record: "10-4", color: "#0076b6", chartColor: "#36a9e8", ink: "#ffffff" },
  OKC: { abbr: "OKC", city: "Oklahoma City", name: "Thunder", record: "45-11", color: "#007ac1", chartColor: "#43b4f0", ink: "#ffffff" },
  BOS: { abbr: "BOS", city: "Boston", name: "Celtics", record: "42-14", color: "#007a33", chartColor: "#42b86d", ink: "#ffffff" },
  LAL: { abbr: "LAL", city: "Los Angeles", name: "Lakers", record: "34-22", color: "#552583", chartColor: "#b693ef", ink: "#fdb927" },
  NYK: { abbr: "NYK", city: "New York", name: "Knicks", record: "37-19", color: "#f58426", chartColor: "#ff9b4a", ink: "#ffffff" },
  DEN: { abbr: "DEN", city: "Denver", name: "Nuggets", record: "39-17", color: "#0e2240", chartColor: "#6f92d0", ink: "#fec524" },
  MIL: { abbr: "MIL", city: "Milwaukee", name: "Bucks", record: "33-23", color: "#00471b", chartColor: "#4bb474", ink: "#eee1c6" },
  EDM: { abbr: "EDM", city: "Edmonton", name: "Oilers", record: "34-17-5", color: "#041e42", chartColor: "#648fd0", ink: "#ff4c00" },
  COL: { abbr: "COL", city: "Colorado", name: "Avalanche", record: "36-16-4", color: "#6f263d", chartColor: "#c97794", ink: "#ffffff" },
  NYR: { abbr: "NYR", city: "New York", name: "Rangers", record: "30-21-5", color: "#0038a8", chartColor: "#588dff", ink: "#ffffff" },
  TOR: { abbr: "TOR", city: "Toronto", name: "Maple Leafs", record: "35-18-3", color: "#00205b", chartColor: "#6289d0", ink: "#ffffff" },
  VGK: { abbr: "VGK", city: "Vegas", name: "Golden Knights", record: "33-19-4", color: "#b4975a", chartColor: "#ddbf79", ink: "#111215" },
  DAL: { abbr: "DAL", city: "Dallas", name: "Stars", record: "37-15-4", color: "#006847", chartColor: "#3ead82", ink: "#ffffff" },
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
): Selection => ({
  id,
  gameId,
  league,
  group,
  label,
  detail: detail === "Moneyline" ? "Winner" : detail === "Puck line" ? "Spread" : detail,
  multiplier,
  team,
  ...options,
});

const GAMES: Game[] = [
  {
    id: "kc-buf",
    league: "NFL",
    day: "Sunday, Sep 13",
    time: "7:20 PM CT",
    coverage: "NBC · 72°F · Clear",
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
    coverage: "FOX · 68°F · Light wind",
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
    coverage: "ESPN · Indoors",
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
    coverage: "ESPN · Indoors",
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
    coverage: "TNT · Indoors",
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
    coverage: "ESPN · Indoors",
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
    coverage: "ESPN+ · Indoors",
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
    coverage: "NHL Network · Indoors",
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
    coverage: "ESPN+ · Indoors",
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

function formatMultiplier(value: number, maxFractionDigits = 2) {
  const factor = 10 ** maxFractionDigits;
  const rounded = Math.round((value + Number.EPSILON) * factor) / factor;
  return `${rounded.toFixed(maxFractionDigits).replace(/\.?0+$/, "")}x`;
}

function parlayLegCopy(selection: Selection) {
  if (selection.group === "moneyline") return `${selection.label} to win`;
  return `${selection.detail}: ${selection.label}`;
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
      <TeamChip team={game.home} size="sm" />
      <TeamChip team={game.away} size="sm" />
    </span>
  );
}

function homeFirstMoneylines(game: Game) {
  const moneylines = game.selections.filter((selection) => selection.group === "moneyline");
  return [game.home, game.away]
    .map((team) => moneylines.find((selection) => selection.team === team.abbr))
    .filter((selection): selection is Selection => Boolean(selection));
}

function CommunityProof({ label }: { label: string }) {
  const count = label.match(/[\d,]+/)?.[0] ?? label;
  return (
    <span className="communityProof">
      <span className="communityProof__avatars" aria-hidden="true">
        <span>F</span>
        <span>N</span>
        <span>L</span>
      </span>
      <span>{count} picked this</span>
    </span>
  );
}

export default function Home() {
  const [activePage, setActivePage] = useState<AppPage>("Home");
  const [marketSection, setMarketSection] = useState<MarketSection>("all");
  const [selectedLeagues, setSelectedLeagues] = useState<LeagueId[]>(LEAGUES);
  const [view, setView] = useState<ViewId>("games");
  const [detailMarketId, setDetailMarketId] = useState<string | null>(null);
  const [sportsDetailGameId, setSportsDetailGameId] = useState<string | null>(null);
  const [tradeSelection, setTradeSelection] = useState<TradeSelection | null>(null);
  const [tradeStake, setTradeStake] = useState(10);
  const [mobileTradeOpen, setMobileTradeOpen] = useState(false);
  const [detailTab, setDetailTab] = useState<"rules" | "context">("rules");
  const [propCategory, setPropCategory] = useState("Popular");
  const [slip, setSlip] = useState<Selection[]>([]);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [mobileSlipOpen, setMobileSlipOpen] = useState(false);
  const [desktopSlipOpen, setDesktopSlipOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const searchInputRef = useRef<HTMLInputElement>(null);
  const [stake, setStake] = useState(10);
  const [pendingSelection, setPendingSelection] = useState<Selection | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [sportsDemoGameState, setSportsDemoGameState] = useState<SportsDemoGameState>("pregame");
  const [sportsDemoEntryState, setSportsDemoEntryState] = useState<SportsDemoEntryState>("none");
  const [demoControlsVisible, setDemoControlsVisible] = useState(true);
  const [demoControlsMinimized, setDemoControlsMinimized] = useState(false);

  const games = useMemo(() => GAMES.filter((game) => selectedLeagues.includes(game.league)), [selectedLeagues]);
  const prebuilts = useMemo(() => selectedLeagues.flatMap((item) => PREBUILTS[item]), [selectedLeagues]);
  const detailMarket = DETAIL_MARKETS.find((market) => market.id === detailMarketId);
  const sportsDetailGame = GAMES.find((game) => game.id === sportsDetailGameId);
  const tradeContract = detailMarket?.contracts.find((contract) => contract.id === tradeSelection?.contractId);
  const tradeMultiplier = tradeContract && tradeSelection ? tradeContract[tradeSelection.side] : 0;
  const slipGame = GAMES.find((game) => game.id === slip[0]?.gameId);
  const slipMultiplier = multiplierFor(slip);
  const payout = Math.round(stake * slipMultiplier * 100) / 100;
  const normalizedSearchQuery = searchQuery.trim().toLowerCase();
  const searchResults = GLOBAL_SEARCH_RESULTS.filter((item) => `${item.title} ${item.meta} ${item.keywords}`.toLowerCase().includes(normalizedSearchQuery)).slice(0, 8);
  const suggestedSearchResults = normalizedSearchQuery
    ? (searchResults.length > 0 ? searchResults : QUICK_SEARCH_RESULTS.slice(0, 3))
    : QUICK_SEARCH_RESULTS;

  useEffect(() => {
    if (!searchOpen) return;
    const frame = window.requestAnimationFrame(() => searchInputRef.current?.focus());
    return () => window.cancelAnimationFrame(frame);
  }, [searchOpen]);

  const openEntry = () => {
    if (typeof window !== "undefined" && window.innerWidth <= 900) setMobileSlipOpen(true);
    else if (sportsDetailGameId) return;
    else setDesktopSlipOpen(true);
  };

  const clearEntry = () => {
    setSlip([]);
    setSubmitted(false);
    setSportsDemoEntryState("none");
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
    if (slip[0].gameId !== selection.gameId) return `Your slip is for ${slipGame?.home.abbr} @ ${slipGame?.away.abbr}`;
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
    setActivePage("Markets");
    if (section !== "sports") clearEntry();
    if (section === "sports" && marketSection !== "sports") {
      setSelectedLeagues(LEAGUES);
      setExpanded(GAMES[0]?.id || null);
    }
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
    setActivePage("Markets");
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
    setActivePage("Markets");
    setMarketSection("sports");
    setSelectedLeagues([game.league]);
    setDetailMarketId(null);
    setSportsDetailGameId(game.id);
    setTradeSelection(null);
    setPropCategory("Popular");
    setSportsDemoGameState("pregame");
    setSportsDemoEntryState("none");
    setSubmitted(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const demoEntrySelections = (game: Game) => {
    const prebuilt = PREBUILTS[game.league].find((item) => item.gameId === game.id);
    if (prebuilt) return prebuilt.legIds.map((id) => BY_ID.get(id)).filter(Boolean) as Selection[];
    return [...game.selections.slice(0, 1), ...game.props.slice(0, 1)];
  };

  const selectSportsDemoEntryState = (state: SportsDemoEntryState) => {
    setSportsDemoEntryState(state);
    if (state === "placed" && sportsDetailGame) {
      setSlip(demoEntrySelections(sportsDetailGame));
      setSubmitted(true);
      setMobileSlipOpen(false);
      return;
    }
    setSlip([]);
    setSubmitted(false);
    setMobileSlipOpen(false);
  };

  const selectSportsDemoGameState = (state: SportsDemoGameState) => {
    setSportsDemoGameState(state);
    if (state === "final" && sportsDetailGame && sportsDemoEntryState === "none") {
      setSportsDemoEntryState("placed");
      setSlip(demoEntrySelections(sportsDetailGame));
      setSubmitted(true);
      setMobileSlipOpen(false);
    }
  };

  const submitSportsEntry = () => {
    setSubmitted(true);
    setSportsDemoEntryState("placed");
  };

  const toggleLeague = (item: LeagueId) => {
    const next = selectedLeagues.includes(item)
      ? selectedLeagues.length === 1 ? selectedLeagues : selectedLeagues.filter((league) => league !== item)
      : LEAGUES.filter((league) => selectedLeagues.includes(league) || league === item);
    setSelectedLeagues(next);
    setExpanded(GAMES.find((game) => next.includes(game.league))?.id || null);
  };

  const chooseTrade = (marketId: string, contractId: string, side: TradeSide) => {
    clearEntry();
    setTradeSelection({ marketId, contractId, side });
    if (window.innerWidth <= 900) setMobileTradeOpen(true);
  };

  const chooseSearchResult = (result: SearchResult) => {
    setSearchOpen(false);
    setSearchQuery("");
    if (result.destination === "sports-kc-buf") {
      const game = GAMES.find((item) => item.id === "kc-buf");
      if (game) openSportsDetail(game);
    } else if (result.destination === "crypto-btc-targets" || result.destination === "mention-fed-inflation") {
      openDetailMarket(result.destination);
    } else if (result.destination === "topic-nfl" || result.destination === "topic-nba") {
      const league = result.destination === "topic-nfl" ? "NFL" : "NBA";
      selectMarketSection("sports");
      setSelectedLeagues([league]);
    } else if (result.destination === "topic-crypto") {
      selectMarketSection("crypto");
    }
  };

  const navigatePrimary = (item: string) => {
    if (item === "Home") {
      clearEntry();
      setActivePage("Home");
      setDetailMarketId(null);
      setSportsDetailGameId(null);
      setTradeSelection(null);
      setDrawerOpen(false);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    if (item === "Markets") {
      setActivePage("Markets");
      setMarketSection("all");
      setDetailMarketId(null);
      setSportsDetailGameId(null);
      setTradeSelection(null);
      setDrawerOpen(false);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <div className="appShell">
      <header className={searchOpen ? "topNav topNav--searchOpen" : activePage === "Markets" ? "topNav topNav--markets" : "topNav"}>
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
                <button key={item} className={item === activePage ? "navLink navLink--active" : "navLink"} onClick={() => navigatePrimary(item)}>{item}</button>
              ))}
            </nav>
          </div>
          <div
            className={searchOpen ? "globalSearch globalSearch--open" : "globalSearch"}
            onBlur={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget)) setSearchOpen(false);
            }}
            onKeyDown={(event) => {
              if (event.key === "Escape") {
                setSearchOpen(false);
                setSearchQuery("");
              }
            }}
          >
            <button className="globalSearchMobileTrigger" aria-label="Search Longshot" onClick={() => setSearchOpen(true)}><img className="searchGlyph" src="/assets/icons/MagnifyingGlass.svg" alt="" /></button>
            <div className="globalSearchField">
              <img className="searchGlyph" src="/assets/icons/MagnifyingGlass.svg" alt="" />
              <input
                ref={searchInputRef}
                type="search"
                value={searchQuery}
                placeholder="Search Longshot"
                aria-label="Search profiles, markets, contests, and topics"
                onFocus={() => setSearchOpen(true)}
                onChange={(event) => {
                  setSearchQuery(event.target.value);
                  setSearchOpen(true);
                }}
              />
              {searchOpen && <button type="button" className="globalSearchClose" aria-label="Close search" onClick={() => { setSearchOpen(false); setSearchQuery(""); }}><img src="/assets/icons/X.svg" alt="" /></button>}
            </div>
            {searchOpen && (
              <div className={normalizedSearchQuery ? "globalSearchMenu globalSearchMenu--results" : "globalSearchMenu globalSearchMenu--quick"} role="listbox" aria-label="Search results">
                {normalizedSearchQuery && searchResults.length === 0 && (
                  <div className="globalSearchNoResults" role="status">
                    <strong>No matches found</strong>
                    <span>Try another search or use one of these suggestions.</span>
                  </div>
                )}
                <p className="globalSearchMenu__label">Suggested searches</p>
                {suggestedSearchResults.map((result) => (
                  <button key={result.id} role="option" aria-selected="false" onMouseDown={(event) => event.preventDefault()} onClick={() => chooseSearchResult(result)}>
                    <img className="searchResultGlyph" src="/assets/icons/MagnifyingGlass.svg" alt="" />
                    <span><strong>{result.title}</strong>{normalizedSearchQuery && <small>{result.meta}</small>}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
          <div className="topNav__right">
            <span className="balance">$71.08</span>
            <button className="depositMatchNav" aria-label="Claim deposit match">
              <img src="/assets/icons/Gift.svg" alt="" aria-hidden="true" />
              <span>Claim deposit match</span>
            </button>
            <button className="avatar" aria-label="Account">A<span /></button>
          </div>
        </div>
        {drawerOpen && (
          <div className="mobileDrawer mobileDrawer--open">
            {['Home', 'Contests', 'Markets', 'Portfolio', 'Vault', 'Leaderboard', 'Refer & Earn', 'Docs'].map((item) => (
              <button key={item} className={item === activePage ? "drawerLink drawerLink--active" : "drawerLink"} onClick={() => navigatePrimary(item)}>{item}</button>
            ))}
          </div>
        )}
      </header>

      <main className={activePage === "Home" ? "page homePage" : "page lobbyPage"}>
        {activePage === "Home" ? (
          <HomeOverview
            onOpenMarkets={() => navigatePrimary("Markets")}
            onOpenCrypto={() => selectMarketSection("crypto")}
            onOpenSports={() => selectMarketSection("sports")}
            onOpenMarket={openDetailMarket}
            onOpenSportsGame={(id) => { const game = GAMES.find((item) => item.id === id); if (game) openSportsDetail(game); }}
            onAddPrebuilt={addPrebuilt}
            onSelect={addSelection}
            selected={slip}
          />
        ) : <>
        <h1 className="srOnly">{marketSection === "all" ? "Markets" : `${marketSection.slice(0, 1).toUpperCase()}${marketSection.slice(1)} markets`}</h1>
        <div className="marketNavigation" data-ds-node="2307:443">
          <div className="marketPrimaryRow">
            <div className="marketSectionTabs" role="tablist" aria-label="Market categories">
              <div className={marketSection === "all" ? "marketTopicBubble marketTopicBubble--active" : "marketTopicBubble"}>
                <button role="tab" aria-selected={marketSection === "all"} className="marketTopicButton" onClick={() => selectMarketSection("all")}>All topics</button>
              </div>
              <div className={marketSection === "sports" ? "marketSportsTopic marketSportsTopic--active" : "marketSportsTopic"}>
                <button role="tab" aria-selected={marketSection === "sports"} className="marketSportsTab" onClick={() => selectMarketSection("sports")}>Sports</button>
                <div className={marketSection === "sports" ? "marketLeagueExpand" : "marketLeagueExpand marketLeagueExpand--closed"} role="group" aria-label="Sports leagues" aria-hidden={marketSection !== "sports"}>
                  {LEAGUES.map((item) => (
                    <button key={item} tabIndex={marketSection === "sports" ? 0 : -1} aria-pressed={selectedLeagues.includes(item)} className={selectedLeagues.includes(item) ? "marketLeagueButton marketLeagueButton--active" : "marketLeagueButton"} onClick={() => toggleLeague(item)}>{item}</button>
                  ))}
                </div>
              </div>
              {([
                ["crypto", "Crypto"],
                ["mentions", "Mentions"],
                ["more", "More"],
              ] as [MarketSection, string][]).map(([id, label]) => (
                <div key={id} className={marketSection === id ? "marketTopicBubble marketTopicBubble--active" : "marketTopicBubble"}>
                  <button role="tab" aria-selected={marketSection === id} className="marketTopicButton" onClick={() => selectMarketSection(id)}>{label}</button>
                </div>
              ))}
            </div>
          </div>
        </div>

        {detailMarket ? (
          <GenericMarketDetail market={detailMarket} selection={tradeSelection} stake={tradeStake} setStake={setTradeStake} detailTab={detailTab} setDetailTab={setDetailTab} onTrade={chooseTrade} onBack={() => { setDetailMarketId(null); setTradeSelection(null); setMobileTradeOpen(false); }} onOpenRelated={openDetailMarket} />
        ) : sportsDetailGame ? (
          <div className="sportsDetailLayout">
            <SportsMatchupDetail game={sportsDetailGame} category={propCategory} setCategory={setPropCategory} slip={slip} onSelect={addSelection} lockedReason={isLocked} onAddPrebuilt={addPrebuilt} onBack={() => setSportsDetailGameId(null)} gameState={sportsDemoGameState} showEntry={sportsDemoEntryState === "placed"} stake={stake} multiplier={slipMultiplier} payout={payout} />
            <aside className="sportsDetailSlip desktopSlip" aria-label="Slip">
              {sportsDemoGameState === "final" && sportsDemoEntryState === "placed" ? <SportsSettledEntry game={sportsDetailGame} selections={slip} stake={stake} multiplier={slipMultiplier} payout={payout} /> : sportsDemoGameState === "live" && sportsDemoEntryState === "placed" ? <SportsLiveEntry game={sportsDetailGame} selections={slip} stake={stake} multiplier={slipMultiplier} payout={payout} /> : <Slip selections={slip} game={sportsDetailGame} stake={stake} setStake={setStake} onRemove={removeSelection} onClear={clearEntry} multiplier={slipMultiplier} payout={payout} submitted={submitted} onSubmit={submitSportsEntry} />}
            </aside>
          </div>
        ) : marketSection === "all" ? (
          <AllMarketsLobby onOpenCrypto={() => selectMarketSection("crypto")} onOpenSports={() => selectMarketSection("sports")} onOpenMarket={openDetailMarket} onOpenSportsGame={(id) => { const game = GAMES.find((item) => item.id === id); if (game) openSportsDetail(game); }} />
        ) : marketSection === "crypto" ? (
          <CryptoMarketExperience />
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
                </div>
              </div>
              <div className="prebuiltRail">
                {prebuilts.map((prebuilt) => {
                  const game = GAMES.find((item) => item.id === prebuilt.gameId)!;
                  const legs = prebuilt.legIds.map((id) => BY_ID.get(id)).filter(Boolean) as Selection[];
                  const mult = multiplierFor(legs);
                  return (
                    <article key={prebuilt.id} className="prebuiltCard" data-token-inspector-label="Prebuilt SGP card" data-token-inspector="Surface: --color-surface-raised; Radius: --radius-24; Padding: --space-24; Border/shadow: none">
                      <div className="prebuiltCard__top">
                        <MatchupVisual game={game} />
                      </div>
                      <div>
                        <p className="prebuiltMatchupRecord">{game.home.abbr} {game.home.record} @ {game.away.abbr} {game.away.record}</p>
                        <h3>{prebuilt.title}</h3>
                        <p className="prebuiltReason">{prebuilt.reason}</p>
                      </div>
                      <div className="evidenceList">
                        {prebuilt.evidence.map((evidence) => <span key={evidence}>{evidence}</span>)}
                      </div>
                      <div className="legPreview">
                        {legs.map((leg) => <span key={leg.id}>{parlayLegCopy(leg)}</span>)}
                      </div>
                      <div className="prebuiltCard__foot">
                        <CommunityProof label={prebuilt.popular} />
                        <strong>{formatMultiplier(mult, 1)} <small>$10 pays ${(10 * mult).toFixed(0)}</small></strong>
                      </div>
                      <button className="primaryButton prebuiltAddButton" onClick={() => addPrebuilt(prebuilt)} aria-label={`Add ${prebuilt.title} to slip`}>Add to slip</button>
                    </article>
                  );
                })}
              </div>
            </section>
          </div>

          <aside className="upcomingRail" aria-labelledby="upcoming-title">
            <div className="lobbySectionHeader">
              <div>
                <h2 id="upcoming-title">Featured matchups</h2>
              </div>
            </div>
            <div className="compactGameList">
              {games.slice(0, 2).map((game) => {
                const quickPicks = homeFirstMoneylines(game);
                return (
                  <article className="compactGame" key={game.id}>
                    <div className="compactGame__head">
                      <MatchupVisual game={game} />
                      <span>{game.time}<small>{game.day}</small></span>
                    </div>
                    <div className="compactGame__title"><strong>{game.home.city} ({game.home.record}) @ {game.away.city} ({game.away.record})</strong><CoverageMeta coverage={game.coverage} /></div>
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

        <RecentSportsWins games={games} />

        <section className="sportsMarketList marketsBlock" aria-labelledby="games-title" data-ds-node="4240:40941">
              <div className="marketListHead">
                <div>
                  <h2 id="games-title">{selectedLeagues.length === LEAGUES.length ? "Find your game" : `${selectedLeagues.join(" and ")} games`}</h2>
                  <p>Browse NFL, NBA, and NHL matchups.</p>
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
                        <div><MatchupVisual game={game} /><strong>{game.home.abbr} {game.home.record} @ {game.away.abbr} {game.away.record}</strong></div>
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
        </>}
      </main>

      <FooterHat />
      <LobbyFooter />

      {slip.length > 0 && desktopSlipOpen && !sportsDetailGame && (
        <aside className="desktopEntryDrawer" aria-label="Slip">
          <button className="desktopEntryClose" aria-label="Close slip" onClick={() => setDesktopSlipOpen(false)}><img src="/assets/icons/X.svg" alt="" /></button>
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

      {slip.length > 0 && !desktopSlipOpen && !sportsDetailGame && (
        <button className="desktopEntryPill" onClick={() => setDesktopSlipOpen(true)}>
          <span>{slip.length}</span><strong>Slip</strong><small>{formatMultiplier(slipMultiplier, 1)}</small>
        </button>
      )}

      {slip.length > 0 && !(sportsDetailGame && sportsDemoGameState !== "pregame" && sportsDemoEntryState === "placed") && <button className="mobileSlipBar mobileSlipBar--ready" onClick={() => setMobileSlipOpen(true)} aria-label="Open slip">
        <span className="mobileSlipCount">{slip.length}</span>
        <span><strong>{`${formatMultiplier(slipMultiplier, 1)} combo`}</strong><small>{`$${stake} pays $${payout.toFixed(2)}`}</small></span>
        <img className="mobileSlipArrow" src="/assets/icons/CaretDown.svg" alt="" />
      </button>}

      {mobileSlipOpen && (
        <div className="sheetLayer" role="presentation">
          <button className="sheetScrim" aria-label="Close slip" onClick={() => setMobileSlipOpen(false)} />
          <div className="mobileSheet" role="dialog" aria-modal="true" aria-label="Slip">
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
            <h2 id="new-game-title">Switch matchups?</h2>
            <p>Your slip contains picks from {slipGame?.home.abbr} @ {slipGame?.away.abbr}. Switching matchups will clear them.</p>
            <div className="dialogActions">
              <button className="secondaryButton" onClick={() => setPendingSelection(null)}>Keep slip</button>
              <button className="primaryButton" onClick={confirmNewGame}>Clear and switch</button>
            </div>
          </div>
        </div>
      )}

      {sportsDetailGame && (
        <SportsDemoControls gameState={sportsDemoGameState} entryState={sportsDemoEntryState} visible={demoControlsVisible} minimized={demoControlsMinimized} onGameState={selectSportsDemoGameState} onEntryState={selectSportsDemoEntryState} onMinimize={() => setDemoControlsMinimized((value) => !value)} onClose={() => setDemoControlsVisible(false)} onOpen={() => setDemoControlsVisible(true)} />
      )}

      {detailMarket && tradeSelection && tradeContract && (
        <button className="mobileTradeBar" onClick={() => setMobileTradeOpen(true)} aria-label="Open trade ticket">
          <span className={`tradeSideBadge tradeSideBadge--${tradeSelection.side}`}>{tradeSelection.side === "yes" ? "Yes" : "No"}</span>
          <span><strong>{tradeContract.label}</strong><small>{formatMultiplier(tradeMultiplier)} · ${tradeStake} pays ${(tradeStake * tradeMultiplier).toFixed(2)}</small></span>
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
  const rows = [game.home, game.away];
  return (
    <article className="gameCard" data-token-inspector-label="Sports matchup card" data-token-inspector="Surface: --color-surface-base; Radius: --radius-24; Exterior border/shadow: none">
      <div className="marketTableWrap">
        <div className="marketTable">
          <div className="marketTable__labels"><span className="matchupColumnLabel"><span>Matchup</span><small>Starts {game.time}</small></span><span>Winner</span><span>Spread</span><span>Total</span></div>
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
        <span>{expanded ? "Hide player props" : "Show player props"}</span>
        <img src="/assets/icons/CaretDown.svg" alt="" className={expanded ? "caret caret--open" : "caret"} />
      </button>
      {expanded && (
        <div className="inlineProps">
          <div className="inlineProps__head"><strong>Popular player props</strong><span>Top 2</span></div>
          <div className="propGrid">
            {game.props.slice(0, 2).map((selection) => (
              <PropButton key={selection.id} selection={selection} selected={slip.some((item) => item.id === selection.id)} reason={lockedReason(selection)} onSelect={onSelect} />
            ))}
          </div>
          {slip.length > 0 && slip[0].gameId === game.id && game.props.some((selection) => lockedReason(selection)) && (
            <p className="correlationNote"><img src="/assets/icons/LockSimple.svg" alt="" /> Some selections conflict with picks in your slip or are suspended.</p>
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
      aria-label={`${selection.label}, ${formatMultiplier(selection.multiplier).replace("x", " times")}${reason ? `, ${reason}` : ""}`}
      data-token-inspector-label="Sports market selector"
      data-token-inspector="Default: --color-surface-subtle; Hover: --color-surface-inset; Selected: --color-action-primary-bg; Disabled: --color-action-disabled-bg"
    >
      {locked ? <img src="/assets/icons/LockSimple.svg" alt="" /> : <><span>{selection.label}</span><strong>{formatMultiplier(selection.multiplier)}</strong></>}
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
      title={selection.suspended ? selection.detail : reason || selection.detail}
      aria-label={`${selection.detail}, ${selection.label}${selection.suspended ? ", unavailable" : reason ? `, ${reason}` : `, ${formatMultiplier(selection.multiplier).replace("x", " times")}`}`}
      aria-pressed={selected}
      data-token-inspector-label="Player prop selector"
      data-token-inspector="Default: --color-surface-subtle; Hover: --color-surface-inset; Selected: --color-action-primary-bg; Disabled: --color-action-disabled-bg"
    >
      <span className="propIdentity">{team && <TeamChip team={team} size="sm" />}<span><strong>{selection.detail}</strong><small>{selection.label}</small></span></span>
      {locked ? <span className="lockedValue"><img src="/assets/icons/LockSimple.svg" alt="" />{selection.suspended || reason === "Market settled" || reason === "Pregame market closed" ? <span className="srOnly">{reason || "Unavailable"}</span> : <small>Can’t combine</small>}</span> : <strong className="propMultiplier">{formatMultiplier(selection.multiplier)}</strong>}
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
      <div className="slip slip--success" data-token-inspector-label="Slip success state" data-token-inspector="Surface: --color-surface-raised; Radius: --radius-24; CTA: --color-action-primary-bg">
        <h2>Entry placed</h2>
        <p>Your {selections.length}-leg {game?.home.abbr} @ {game?.away.abbr} parlay is in.</p>
        <div className="successPayout"><span>Potential payout</span><strong>${payout.toFixed(2)}</strong></div>
        <button className="primaryButton" onClick={onClear}>Place another</button>
      </div>
    );
  }
  return (
    <div className="slip" data-token-inspector-label="Slip" data-token-inspector="Surface: --color-surface-raised; Radius: --radius-24; Padding: --space-24; Border/shadow: none">
      <header className="slip__head">
        <div><h2>Slip</h2></div>
        {selections.length > 0 && <button className="clearButton" onClick={onClear}>Clear all</button>}
      </header>
      {selections.length === 0 ? (
        <div className="emptySlip">
          <div className="emptyMatchup">{game ? <><TeamChip team={game.home} size="md" /><TeamChip team={game.away} size="md" /></> : <><span>KC</span><span>BUF</span></>}</div>
          <h3>No picks yet</h3>
          <p>Choose markets from one matchup.</p>
        </div>
      ) : (
        <>
          {game && (
            <div className="slipGame">
              <MatchupVisual game={game} />
              <span><strong>{game.home.abbr} {game.home.record} @ {game.away.abbr} {game.away.record}</strong><small>{game.day} · {game.time}</small></span>
            </div>
          )}
          <div className="slipLegs">
            {selections.map((selection) => (
              <div className="slipLeg" key={selection.id}>
                {selection.team ? <TeamChip team={TEAM[selection.team]} size="sm" /> : <span className="slipTeamPlaceholder" aria-hidden="true" />}
                <span><strong>{selection.detail}</strong><small>{selection.label}</small></span>
                <strong>{formatMultiplier(selection.multiplier)}</strong>
                <button onClick={() => onRemove(selection.id)} aria-label={`Remove ${selection.label}`}><img src="/assets/icons/X.svg" alt="" /></button>
              </div>
            ))}
          </div>
          <p className="slipRule"><img src="/assets/icons/LockSimple.svg" alt="" />Some picks can’t be combined when they conflict or are closely related.</p>
        </>
      )}
      <div className="slipFooter">
        <div className="payoutRow"><strong>{selections.length ? formatMultiplier(multiplier, 1) : "–"}</strong><span>${stake} pays <strong>${payout.toFixed(2)}</strong></span></div>
        <div className="stakeRow">
          <div className="quickAdds">{[5, 10, 15].map((amount) => <button key={amount} onClick={() => setStake(stake + amount)}>+${amount}</button>)}</div>
          <label className="stakeInput"><span>$</span><input aria-label="Stake amount" inputMode="numeric" value={stake} onChange={(event) => setStake(Math.max(0, Number(event.target.value.replace(/\D/g, "")) || 0))} /></label>
        </div>
        <button className="primaryButton" disabled={!selections.length || stake <= 0} onClick={onSubmit}>Place entry</button>
      </div>
    </div>
  );
}

const HOME_STREAK_COUNT = 3;

function HomeStreaksBanner() {
  const railItems = Array.from({ length: 25 }, (_, index) => {
    const slot = index + 1;
    if (slot === 5 || slot === 10 || slot === 15) return { slot, kind: "gift" as const };
    if (slot === 25) return { slot, kind: "trophy" as const };
    return { slot, kind: "pick" as const };
  });

  return (
    <section className="homeStreaks" aria-label="Streaks">
      <div className="homeStreaks__header">
        <img src="/assets/home/streaks-logo.svg" alt="Streaks" />
        <p>Get 25 picks correct in a row to win $25K. Pick from today&apos;s slate to keep your streak alive.</p>
      </div>

      <div className="homeStreaks__rail homeStreaks__rail--desktop" aria-label="Three correct picks in a row">
        {railItems.map((item, index) => {
          if (item.slot === HOME_STREAK_COUNT + 1) {
            return (
              <button type="button" className="homeStreaks__railCta homeStreaks__railSweep" style={{ animationDelay: `${index * 19}ms` }} key={item.slot}>
                Make your 4th streaks pick
                <img src="/assets/home/streaks-arrow-right.svg" alt="" />
              </button>
            );
          }

          if (item.kind !== "pick") {
            return (
              <span className="homeStreaks__railMilestone homeStreaks__railSweep" style={{ animationDelay: `${index * 19}ms` }} key={item.slot}>
                <img src={`/assets/home/streaks-${item.kind}.svg`} alt="" />
              </span>
            );
          }

          return (
            <span className={`homeStreaks__railPill homeStreaks__railSweep${item.slot <= HOME_STREAK_COUNT ? " homeStreaks__railPill--complete" : ""}`} style={{ animationDelay: `${index * 19}ms` }} key={item.slot}>
              {item.slot <= HOME_STREAK_COUNT && <img src="/assets/home/streaks-check.svg" alt="" />}
            </span>
          );
        })}
      </div>

      <div className="homeStreaks__mobileRail" aria-hidden="true">
        <button type="button" className="homeStreaks__mobileCta">
          Make your 4th pick
          <img src="/assets/home/streaks-arrow-right.svg" alt="" />
        </button>
        {Array.from({ length: 3 }, (_, index) => (
          <span className="homeStreaks__mobilePill homeStreaks__mobilePill--complete" key={index}><img src="/assets/home/streaks-check.svg" alt="" /></span>
        ))}
        <span className="homeStreaks__mobileMilestone"><img src="/assets/home/streaks-gift.svg" alt="" /></span>
        {Array.from({ length: 3 }, (_, index) => <span className="homeStreaks__mobilePill" key={index} />)}
      </div>
    </section>
  );
}

function HomeOverview({
  onOpenMarkets,
  onOpenCrypto,
  onOpenSports,
  onOpenMarket,
  onOpenSportsGame,
  onAddPrebuilt,
  onSelect,
  selected,
}: {
  onOpenMarkets: () => void;
  onOpenCrypto: () => void;
  onOpenSports: () => void;
  onOpenMarket: (id: string) => void;
  onOpenSportsGame: (id: string) => void;
  onAddPrebuilt: (prebuilt: Prebuilt) => void;
  onSelect: (selection: Selection) => void;
  selected: Selection[];
}) {
  const [referralCopied, setReferralCopied] = useState(false);
  const featuredParlay = PREBUILTS.NFL[0];
  const parlayGame = GAMES.find((game) => game.id === featuredParlay.gameId)!;
  const parlayLegs = featuredParlay.legIds.map((id) => BY_ID.get(id)).filter(Boolean) as Selection[];
  const parlayMultiplier = multiplierFor(parlayLegs);
  const featuredGames = [GAMES.find((game) => game.id === "kc-buf"), GAMES.find((game) => game.id === "okc-bos")].filter(Boolean) as Game[];
  const compactMarkets = ["mention-fed-inflation", "more-bieber-baby", "mention-earnings-words"]
    .map((id) => DETAIL_MARKETS.find((market) => market.id === id))
    .filter(Boolean) as DetailMarket[];
  const leaderboardRows = [
    { rank: "01", name: "Username_123", initial: "A", entryCount: "44", pnl: "+$4,823", payout: "$2,500" },
    { rank: "02", name: "Username_123", initial: "A", entryCount: "41", pnl: "+$4,102", payout: "$1,500" },
    { rank: "03", name: "Username_123", initial: "A", entryCount: "44", pnl: "+$3,847", payout: "$500" },
    { rank: "04", name: "Username_123", initial: "A", entryCount: "38", pnl: "+$3,290", payout: "$100" },
    { rank: "05", name: "Username_123", initial: "A", entryCount: "36", pnl: "+$2,976", payout: "$100" },
  ];

  return (
    <div className="homeOverview">
      <HomeStreaksBanner />

      <section className="homeSection" aria-labelledby="home-contests-title">
        <div className="homeSection__head">
          <h2 id="home-contests-title">Featured contests</h2>
          <button type="button" className="sectionArrowLink">View contests <span aria-hidden="true">→</span></button>
        </div>
        <div className="homeContestGrid">
          <article className="homeContestCard">
            <div className="homeContestCard__header">
              <img className="homeContestCard__badge" src="/assets/home/featured-contests/badge-roster-nba.png" alt="" />
              <div className="homeContestCard__titles">
                <div>
                  <h3>Basketball Daily Roster</h3>
                  <p>Build your best 5 player squad</p>
                </div>
                <div className="homeContestCard__chips">
                  <span>
                    <img src="/assets/home/featured-contests/clock-countdown.svg" alt="" aria-hidden="true" />
                    15m 59s • $5 entry
                  </span>
                  <span>
                    <img src="/assets/home/featured-contests/users-three.svg" alt="" aria-hidden="true" />
                    44
                  </span>
                  <span className="homeContestCard__bonus">
                    <img src="/assets/home/featured-contests/checks.svg" alt="" aria-hidden="true" />
                    $500 perfect slate
                  </span>
                </div>
              </div>
            </div>
            <div className="homeContestCard__prize">
              <span>Prize pool</span>
              <strong>$100 to win</strong>
            </div>
            <button type="button" className="homeContestCard__cta">Make your entry</button>
          </article>
          <article className="homeContestCard">
            <div className="homeContestCard__header">
              <img className="homeContestCard__badge" src="/assets/home/featured-contests/badge-survivor-nba.png" alt="" />
              <div className="homeContestCard__titles">
                <div>
                  <h3>NBA 7-Day Survivor</h3>
                  <p>Pick a different NBA team to win each day</p>
                </div>
                <div className="homeContestCard__chips">
                  <span>
                    <img src="/assets/home/featured-contests/clock-countdown.svg" alt="" aria-hidden="true" />
                    15m 59s • $2 entry
                  </span>
                  <span>
                    <img src="/assets/home/featured-contests/users-three.svg" alt="" aria-hidden="true" />
                    18
                  </span>
                </div>
              </div>
            </div>
            <div className="homeContestCard__prize">
              <span>Prize pool</span>
              <strong>$200</strong>
            </div>
            <button type="button" className="homeContestCard__cta">View contest</button>
          </article>
        </div>
      </section>

      <section className="deposit-offer" aria-label="Deposit match">
        <div className="deposit-offer__copy">
          <h2>Get a 100% deposit match</h2>
          <p>Get up to 10 bonus credits with your next deposit.</p>
        </div>
        <div className="deposit-offer__actions">
          <button className="deposit-offer__primary" type="button">Get my deposit match</button>
        </div>
      </section>

      <section className="homeSection homeSports" aria-labelledby="home-sports-title">
        <div className="homeSection__head">
          <h2 id="home-sports-title">Sports</h2>
          <button type="button" className="sectionArrowLink" onClick={onOpenSports}>View sports <span aria-hidden="true">→</span></button>
        </div>
        <div className="homeSportsGrid">
          <article className="homeParlayCard">
            <div className="homeParlayCard__matchup"><MatchupVisual game={parlayGame} /><span>{parlayGame.home.abbr} {parlayGame.home.record} @ {parlayGame.away.abbr} {parlayGame.away.record}</span></div>
            <h3>{featuredParlay.title}</h3>
            <p>{featuredParlay.reason}</p>
            <div className="homeParlayEvidence" aria-label="Why these picks">
              {featuredParlay.evidence.map((item) => <span key={item}>{item}</span>)}
            </div>
            <div className="homeParlayLegs">
              {parlayLegs.map((leg) => <span key={leg.id}>{parlayLegCopy(leg)}</span>)}
            </div>
            <div className="homeParlayCard__foot">
              <CommunityProof label={featuredParlay.popular} />
              <span><strong>{formatMultiplier(parlayMultiplier, 1)}</strong><small>$10 pays ${(10 * parlayMultiplier).toFixed(0)}</small></span>
            </div>
            <button type="button" className="primaryButton" onClick={() => onAddPrebuilt(featuredParlay)}>Add to slip</button>
          </article>

          <div className="homeMatchupRail" aria-label="Featured matchups">
            {featuredGames.map((game) => {
              const winners = homeFirstMoneylines(game);
              return (
                <article className="homeMatchupCard" key={game.id}>
                  <div className="homeMatchupCard__teams">
                    <div><TeamChip team={game.home} size="md" /><span><strong>{game.home.city}</strong><small>{game.home.record} home</small></span></div>
                    <div className="homeMatchupCard__time"><strong>{game.time.replace(" CT", "")}</strong><small>{game.day}</small></div>
                    <div><span><strong>{game.away.city}</strong><small>{game.away.record} away</small></span><TeamChip team={game.away} size="md" /></div>
                  </div>
                  <div className="homeMatchupCard__actions">
                    {winners.map((selection) => {
                      const team = selection.team ? TEAM[selection.team] : game.home;
                      return <button key={selection.id} type="button" aria-pressed={selected.some((item) => item.id === selection.id)} onClick={() => onSelect(selection)} style={{ backgroundColor: team.color, color: team.ink }}><span>{selection.label}</span><strong>{formatMultiplier(selection.multiplier)}</strong></button>;
                    })}
                  </div>
                  <button type="button" className="sectionArrowLink homeMatchupCard__link" onClick={() => onOpenSportsGame(game.id)}>View matchup <span aria-hidden="true">→</span></button>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="homeSection homeCrypto" aria-label="Crypto">
        <CryptoModule onExplore={onOpenCrypto} onPick={onOpenCrypto} />
      </section>

      <section className="homeSection" aria-labelledby="home-more-title">
        <div className="homeSection__head">
          <h2 id="home-more-title">Mentions and more</h2>
          <button type="button" className="sectionArrowLink" onClick={onOpenMarkets}>View markets <span aria-hidden="true">→</span></button>
        </div>
        <div className="homeMarketRail">
          {compactMarkets.map((market) => {
            const contract = market.contracts[0];
            return (
              <article className="homeMarketCard" key={market.id} onClick={() => onOpenMarket(market.id)}>
                {market.image && <img src={market.image.src} alt={market.image.alt} />}
                <div className="homeMarketCard__body">
                  <div className="homeMarketCard__meta"><span>{market.category === "Mention" ? "Mention" : market.category}</span><span className="marketTopicTag">{market.tag ?? market.topic}</span></div>
                  <h3>{market.title}</h3>
                  <p>{market.closes}</p>
                  {market.category === "Mention" ? (
                    <div className="homeMarketCard__chips">
                      {market.contracts.slice(0, 3).map((item) => <button type="button" key={item.id} onClick={(event) => { event.stopPropagation(); onOpenMarket(market.id); }}>{item.label}</button>)}
                      {market.contracts.length > 3 ? <span>+{market.contracts.length - 3} more</span> : null}
                    </div>
                  ) : (
                    <div className="homeMarketCard__actions">
                      <button type="button" onClick={(event) => { event.stopPropagation(); onOpenMarket(market.id); }}><span>Yes</span><strong>{formatMultiplier(contract.yes)}</strong></button>
                      <button type="button" onClick={(event) => { event.stopPropagation(); onOpenMarket(market.id); }}><span>No</span><strong>{formatMultiplier(contract.no)}</strong></button>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section className="refer-banner" aria-label="Refer and Earn">
        <h2 className="refer-banner__title">Refer &amp;<span> Earn</span></h2>
        <div className="refer-banner__content">
          <div className="refer-banner__stats">
            <div className="refer-banner__stat">
              <p className="refer-banner__figure">10%</p>
              <p className="refer-banner__body">
                <span className="refer-banner__desktop-copy">Earn net fees generated by your referrals</span>
                <span className="refer-banner__mobile-copy">Earn fees generated by your referrals</span>
              </p>
            </div>
            <span className="refer-banner__plus" aria-hidden="true" />
            <div className="refer-banner__stat">
              <p className="refer-banner__figure">2.5%</p>
              <p className="refer-banner__body">from the people they refer</p>
            </div>
          </div>
          <button
            className="refer-banner__cta"
            type="button"
            onClick={async () => {
              await navigator.clipboard.writeText("longshot.xyz/r/abcdefg");
              setReferralCopied(true);
              window.setTimeout(() => setReferralCopied(false), 1600);
            }}
          >
            <span>{referralCopied ? "Copied" : "longshot.xyz/r/abcdefg"}</span>
            <span className="refer-banner__copy" aria-hidden="true" />
          </button>
        </div>
      </section>

      <button type="button" className="home-lb" aria-label="Open weekly leaderboard">
        <div className="home-lb__head">
          <div className="home-lb__titles">
            <p className="home-lb__title">
              <span className="home-lb__title-desktop">Weekly leaderboard contest</span>
              <span className="home-lb__title-mobile">Leaderboard contest</span>
            </p>
            <p className="home-lb__subtitle">
              <span className="home-lb__subtitle-desktop">Top 10 prediction market PnL split an additional $5,000</span>
              <span className="home-lb__subtitle-mobile">Top 10 weekly PnLs split an extra $5,000</span>
            </p>
          </div>
          <span className="home-lb__link">
            <span>Full leaderboard</span>
            <span className="link-arrow" aria-hidden="true">→</span>
          </span>
        </div>

        <div className="home-lb__table">
          <div className="lb-toolbar lb-toolbar--preview">
            <span className="lb-cols__cell lb-cols__cell--rank">Rank</span>
            <div className="lb-toolbar__spacer" />
            <div className="lb-cols">
              <span className="lb-cols__cell">Entry count</span>
              <span className="lb-cols__cell">Weekly PnL</span>
              <span className="lb-cols__cell">Projected winnings</span>
            </div>
          </div>
          <div className="lb-rows">
            {leaderboardRows.map((leader, index) => (
              <Fragment key={`${leader.rank}-${index}`}>
                <div className="lb-row">
                  <div className="lb-row__left">
                    <span className="lb-row__rank">{leader.rank}</span>
                    <div className="lb-row__identity">
                      <span className="leaderboardAvatar"><span className="avatar__initial">{leader.initial}</span></span>
                      <span className="lb-row__name">{leader.name}</span>
                    </div>
                  </div>
                  <div className="lb-row__right">
                    <span className="lb-row__cell">{leader.entryCount}</span>
                    <span className="lb-row__cell">{leader.pnl}</span>
                    <span className="lb-row__cell">{leader.payout}</span>
                  </div>
                </div>
                {index < leaderboardRows.length - 1 && <hr className="lb-divider" />}
              </Fragment>
            ))}
          </div>
        </div>
      </button>
    </div>
  );
}

function AssetChip({ asset, size = "md" }: { asset: (typeof CRYPTO_ASSETS)[number]; size?: "sm" | "md" }) {
  return <span className={`assetChip assetChip--${size}`} style={{ backgroundColor: asset.color }} aria-label={asset.name}>{asset.symbol}</span>;
}

function AllMarketsLobby({ onOpenCrypto, onOpenSports, onOpenMarket, onOpenSportsGame }: { onOpenCrypto: () => void; onOpenSports: () => void; onOpenMarket: (id: string) => void; onOpenSportsGame: (id: string) => void }) {
  const featuredGames = GAMES.filter((game) => game.league === "NFL").slice(0, 2);
  return (
    <>
      <section className="sportsBreadthSection" aria-labelledby="featured-sports-title">
        <div className="breadthFeature__head">
          <h2 id="featured-sports-title">Featured matchups</h2>
          <button className="sectionArrowLink" onClick={onOpenSports}>View sports <span aria-hidden="true">→</span></button>
        </div>
        <div className="sportsPreviewList">
          {featuredGames.map((game) => {
            const moneylines = game.selections.filter((selection) => selection.group === "moneyline");
            const homeMoneyline = moneylines.find((selection) => selection.team === game.home.abbr)!;
            const awayMoneyline = moneylines.find((selection) => selection.team === game.away.abbr)!;
            return (
              <button className="sportsPreviewRow" key={game.id} onClick={() => onOpenSportsGame(game.id)}>
                <span className="sportsPreviewScoreboard">
                  <span className="sportsPreviewTeam sportsPreviewTeam--away"><TeamChip team={game.home} size="md" /><span><strong>{game.home.city}</strong><small>{game.home.record} home</small></span></span>
                  <span className="sportsPreviewCenter"><strong>{game.time.replace(" CT", "")}</strong><small>{game.day}</small><em><CoverageMeta coverage={game.coverage} /></em></span>
                  <span className="sportsPreviewTeam sportsPreviewTeam--home"><TeamChip team={game.away} size="md" /><span><strong>{game.away.city}</strong><small>{game.away.record} away</small></span></span>
                </span>
                <span className="sportsPreviewPrices">
                  <span className="sportsPreviewPrice" style={{ backgroundColor: game.home.color, color: game.home.ink }}>
                    <strong>{game.home.name}</strong>
                    <small>{formatMultiplier(homeMoneyline.multiplier)}</small>
                  </span>
                  <span className="sportsPreviewPrice" style={{ backgroundColor: game.away.color, color: game.away.ink }}>
                    <strong>{game.away.name}</strong>
                    <small>{formatMultiplier(awayMoneyline.multiplier)}</small>
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <section className="breadthHero" aria-label="Featured crypto markets">
        <CryptoModule onExplore={onOpenCrypto} onPick={onOpenCrypto} />
      </section>

      <RecentSportsWins games={GAMES} />

      <section className="mixedMarketSection" aria-labelledby="browse-markets-title">
        <div className="marketListHead"><div><h2 id="browse-markets-title">Browse markets</h2></div></div>
        <div className="mixedMarketRows">
          {MIXED_MARKETS.map((market) => (
            <button className="mixedMarketRow" key={market.id} onClick={() => market.id === "sports-kc-buf" ? onOpenSportsGame("kc-buf") : onOpenMarket(market.id)}>
              <span className="mixedMarketImage"><img src={market.image} alt={market.imageAlt} loading="lazy" /></span>
              <span className="marketTopicTag mixedMarketTopicTag">{market.topic}</span>
              <span className="mixedMarketBody">
                <span className="marketCategoryLabel">{market.category}</span>
                <span className="mixedMarketCopy"><strong>{market.title}</strong><small>{market.meta}</small></span>
                {market.selectionChips ? (
                  <span className="mixedMarketSelectionChips">
                    {market.selectionChips.map((label) => <span key={label}>{label}</span>)}
                    {market.remainingSelections ? <small>+{market.remainingSelections} more</small> : null}
                  </span>
                ) : (
                  <span className="mixedMarketOptions"><span><strong>{market.left.label}</strong><small>{market.left.odds}</small></span><span><strong>{market.right.label}</strong><small>{market.right.odds}</small></span></span>
                )}
              </span>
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
        <h2 id="crypto-markets-title">Crypto markets</h2>
        <p>Choose a coin, then pick up or down.</p>
      </section>
      <CryptoModule onExplore={() => onOpenMarket("crypto-btc-targets")} onPick={({ assetId, direction }: { assetId: string; direction: "up" | "down" }) => onSelect(`${assetId}-${direction}`)} />
      <div className="marketListHead"><div><h2>Markets by asset</h2><p>Short-term and price-target markets.</p></div></div>
      <section className="cryptoMarketGrid" aria-label="Crypto market cards">
        {CRYPTO_ASSETS.map((asset) => (
          <article className="cryptoMarketCard" key={asset.id}>
            <header>
              <div><AssetChip asset={asset} /><span><strong>{asset.name}</strong><small>{asset.symbol}</small></span></div>
              <span className="cryptoMarketPrice"><strong>{asset.price}</strong><small>{asset.change} today</small></span>
            </header>
            <div className="cryptoWindow"><span>Current window</span><strong>Next 5 minutes</strong><small>Locks in 3:42</small></div>
            <div className="cryptoDirectionGrid">
              <button className={`cryptoDirectionButton cryptoDirectionButton--up ${selected === `${asset.id}-up` ? "cryptoDirectionButton--selected" : ""}`} aria-pressed={selected === `${asset.id}-up`} onClick={() => onSelect(`${asset.id}-up`)}><span>Price up</span><strong>{formatMultiplier(asset.up)}</strong></button>
              <button className={`cryptoDirectionButton cryptoDirectionButton--down ${selected === `${asset.id}-down` ? "cryptoDirectionButton--selected" : ""}`} aria-pressed={selected === `${asset.id}-down`} onClick={() => onSelect(`${asset.id}-down`)}><span>Price down</span><strong>{formatMultiplier(asset.down)}</strong></button>
            </div>
            <div className="cryptoWindows"><span>5 min</span><span>10 min</span><span>15 min</span><span>30 min</span></div>
            <button className="cryptoMarketOpen" onClick={() => onOpenMarket(asset.id === "btc" ? "crypto-btc-targets" : asset.id === "eth" ? "crypto-eth-price" : "crypto-sol-price")}>View market <span aria-hidden="true">→</span></button>
          </article>
        ))}
      </section>
      <section className="mixedMarketSection" aria-labelledby="more-crypto-title">
        <div className="marketListHead"><div><h2 id="more-crypto-title">More crypto markets</h2><p>Price targets beyond the next few minutes.</p></div></div>
        <div className="mixedMarketRows">
          {MIXED_MARKETS.filter((market) => market.category === "Crypto").map((market) => (
            <button className="mixedMarketRow" key={market.id} onClick={() => onOpenMarket(market.id)}>
              <span className="mixedMarketImage"><img src={market.image} alt={market.imageAlt} loading="lazy" /></span>
              <span className="mixedMarketBody">
                <span className="marketCategoryLabel">Crypto</span>
                <span className="mixedMarketCopy"><strong>{market.title}</strong><small>{market.meta}</small></span>
                <span className="mixedMarketOptions"><span><strong>{market.left.label}</strong><small>{market.left.odds}</small></span><span><strong>{market.right.label}</strong><small>{market.right.odds}</small></span></span>
              </span>
            </button>
          ))}
        </div>
      </section>
    </>
  );
}

function DetailIdentity({ market }: { market: DetailMarket }) {
  if (market.image) {
    return <img className="detailIdentity detailIdentity--image" src={market.image.src} alt={market.image.alt} loading="lazy" />;
  }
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
        <h2 id={`${section}-markets-title`}>{isMentions ? "Mention markets" : "More markets"}</h2>
        <p>{isMentions ? "Words and topics from scheduled events." : "Culture, weather, awards, and more."}</p>
      </section>
      <section className="collectionGrid" aria-label={`${isMentions ? "Mention" : "More"} market collection`}>
        {markets.map((market) => (
          <button className="collectionCard" key={market.id} onClick={() => onOpenMarket(market.id)}>
            <div className="collectionCard__head"><DetailIdentity market={market} /><span className="marketTopicTag">{market.tag ?? market.topic}</span></div>
            <h3>{market.title}</h3>
            <p>{market.description}</p>
            <small className="collectionCard__date">{market.closes}</small>
            <div className="collectionContractPreview">
              {isMentions ? market.contracts.slice(0, 3).map((contract) => <span className="collectionSelectionChip" key={contract.id}><small>{contract.label}</small></span>) : market.contracts.length === 1 ? (
                <>
                  <span><small>Yes</small><strong>{formatMultiplier(market.contracts[0].yes)}</strong></span>
                  <span><small>No</small><strong>{formatMultiplier(market.contracts[0].no)}</strong></span>
                </>
              ) : market.contracts.slice(0, 3).map((contract) => <span key={contract.id}><small>{contract.label}</small><strong>{formatMultiplier(contract.yes)}</strong></span>)}
            </div>
            {market.contracts.length > 3 ? <div className="collectionCard__foot"><span>+{market.contracts.length - 3} more</span></div> : null}
          </button>
        ))}
      </section>
    </>
  );
}

function buildOddsHistory(marketId: string, currentChance: number) {
  let seed = marketId.split("").reduce((total, character) => total + character.charCodeAt(0), 0) || 1;
  const points = 42;
  let value = Math.max(8, Math.min(92, currentChance + (seed % 19) - 9));
  const history: number[] = [];
  for (let index = 0; index < points - 1; index += 1) {
    seed = (seed * 9301 + 49297) % 233280;
    const noise = (seed / 233280 - 0.5) * 7;
    const remaining = points - index;
    value += (currentChance - value) / remaining + noise;
    history.push(Math.max(5, Math.min(95, value)));
  }
  history.push(currentChance);
  return history;
}

function buildSportsProbabilityHistory(gameId: string, currentAwayChance: number) {
  let seed = gameId.split("").reduce((total, character) => total + character.charCodeAt(0), 0) || 1;
  const points = 42;
  let value = Math.max(10, Math.min(90, currentAwayChance + (seed % 17) - 8));
  const awayHistory: number[] = [];
  for (let index = 0; index < points - 1; index += 1) {
    seed = (seed * 9301 + 49297) % 233280;
    const noise = (seed / 233280 - 0.5) * 4.5;
    const remaining = points - index;
    value += (currentAwayChance - value) / remaining + noise;
    awayHistory.push(Math.max(8, Math.min(92, value)));
  }
  awayHistory.push(currentAwayChance);
  return awayHistory;
}

function buildSportsFinalProbabilityHistory(gameId: string, pregameAwayChance: number, finalAwayChance: number) {
  const history = buildSportsProbabilityHistory(`${gameId}-final`, pregameAwayChance);
  const closingPoints = 12;
  return history.map((point, index) => {
    if (index < history.length - closingPoints) return point;
    const progress = (index - (history.length - closingPoints)) / (closingPoints - 1);
    const eased = 1 - (1 - progress) ** 2;
    return point + (finalAwayChance - point) * eased;
  });
}

function SportsProbabilityChart({ game, gameState = "pregame" }: { game: Game; gameState?: SportsDemoGameState }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);
  const isLive = gameState === "live";
  const isFinal = gameState === "final";
  const moneyline = game.selections.filter((selection) => selection.group === "moneyline");
  const awayPrice = moneyline.find((selection) => selection.team === game.away.abbr)?.multiplier ?? 2;
  const homePrice = moneyline.find((selection) => selection.team === game.home.abbr)?.multiplier ?? 2;
  const awayRaw = 1 / awayPrice;
  const homeRaw = 1 / homePrice;
  const pregameAwayChance = Math.round((awayRaw / (awayRaw + homeRaw)) * 100);
  const final = finalGameState(game);
  const finalAwayChance = final.awayScore > final.homeScore ? 100 : 0;
  const awayChance = isFinal ? finalAwayChance : isLive ? (game.league === "NBA" ? 43 : game.league === "NHL" ? 31 : 36) : pregameAwayChance;
  const homeChance = 100 - awayChance;
  const awayHistory = useMemo(
    () => isFinal ? buildSportsFinalProbabilityHistory(game.id, pregameAwayChance, finalAwayChance) : buildSportsProbabilityHistory(game.id, awayChance),
    [game.id, pregameAwayChance, finalAwayChance, awayChance, isFinal],
  );
  const series = useMemo(() => [
    { team: game.home, chance: homeChance, history: awayHistory.map((point) => 100 - point) },
    { team: game.away, chance: awayChance, history: awayHistory },
  ], [game.away, game.home, awayChance, homeChance, awayHistory]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const draw = () => {
      const bounds = canvas.getBoundingClientRect();
      const density = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(bounds.width * density));
      canvas.height = Math.max(1, Math.round(bounds.height * density));
      const context = canvas.getContext("2d");
      if (!context) return;
      context.setTransform(density, 0, 0, density, 0, 0);
      context.clearRect(0, 0, bounds.width, bounds.height);
      const tokens = getComputedStyle(canvas);
      const divider = tokens.getPropertyValue("--color-divider-default").trim() || "#24262d";
      const border = tokens.getPropertyValue("--color-border-default").trim() || "#3a3d41";
      const surface = tokens.getPropertyValue("--color-surface-base").trim() || "#111215";
      const secondaryText = tokens.getPropertyValue("--color-text-secondary").trim() || "#a8b0bc";
      const left = 6;
      const right = 78;
      const top = 8;
      const bottom = 8;
      const width = Math.max(1, bounds.width - left - right);
      const height = Math.max(1, bounds.height - top - bottom);

      context.strokeStyle = divider;
      context.lineWidth = 1;
      [25, 50, 75].forEach((level) => {
        const y = top + height * (1 - level / 100);
        context.beginPath();
        context.moveTo(left, y);
        context.lineTo(left + width, y);
        context.stroke();
      });

      series.forEach(({ team, history }) => {
        context.strokeStyle = team.chartColor;
        context.lineWidth = 2.5;
        context.lineCap = "round";
        context.lineJoin = "round";
        context.beginPath();
        history.forEach((point, pointIndex) => {
          const x = left + (pointIndex / (history.length - 1)) * width;
          const y = top + height * (1 - point / 100);
          if (pointIndex === 0) context.moveTo(x, y);
          else context.lineTo(x, y);
        });
        context.stroke();
      });

      const finalRows = series.map(({ team, chance }) => ({
        team,
        chance,
        pointY: top + height * (1 - chance / 100),
        displayY: top + height * (1 - chance / 100),
      })).sort((leftRow, rightRow) => leftRow.displayY - rightRow.displayY);
      if (finalRows[1].displayY - finalRows[0].displayY < 24) {
        finalRows[0].displayY -= 12;
        finalRows[1].displayY += 12;
      }
      finalRows.forEach(({ team, chance, pointY, displayY }) => {
        const endX = left + width;
        context.fillStyle = team.chartColor;
        context.beginPath();
        context.arc(endX, pointY, 5, 0, Math.PI * 2);
        context.fill();
        context.globalAlpha = 0.14;
        context.beginPath();
        context.arc(endX, pointY, 12, 0, Math.PI * 2);
        context.fill();
        context.globalAlpha = 1;
        context.font = "600 12px Inter, sans-serif";
        context.fillText(`${team.abbr} ${chance}%`, endX + 12, Math.max(14, Math.min(bounds.height - 5, displayY + 4)));
      });

      if (hoverIndex !== null) {
        const pointIndex = Math.max(0, Math.min(series[0].history.length - 1, hoverIndex));
        const hoverX = left + (pointIndex / (series[0].history.length - 1)) * width;
        context.strokeStyle = border;
        context.lineWidth = 1;
        context.beginPath();
        context.moveTo(hoverX, top);
        context.lineTo(hoverX, top + height);
        context.stroke();

        const daysAgo = Math.round(30 * (1 - pointIndex / (series[0].history.length - 1)));
        const dateLabel = daysAgo === 0 ? "TODAY" : `${daysAgo} DAYS AGO`;
        context.font = "600 11px Inter, sans-serif";
        const dateWidth = context.measureText(dateLabel).width;
        const dateX = hoverX + dateWidth + 14 > bounds.width ? hoverX - dateWidth - 8 : hoverX + 8;
        context.fillStyle = surface;
        context.fillRect(dateX - 4, 0, dateWidth + 8, 20);
        context.fillStyle = secondaryText;
        context.fillText(dateLabel, dateX, 14);

        const hoverRows = series.map(({ team, history }) => ({
          team,
          label: `${team.abbr} ${history[pointIndex].toFixed(1)}%`,
          pointY: top + height * (1 - history[pointIndex] / 100),
          displayY: top + height * (1 - history[pointIndex] / 100),
        })).sort((leftRow, rightRow) => leftRow.displayY - rightRow.displayY);
        if (hoverRows[1].displayY - hoverRows[0].displayY < 20) {
          hoverRows[0].displayY -= 10;
          hoverRows[1].displayY += 10;
        }
        hoverRows.forEach((row) => {
          const labelWidth = context.measureText(row.label).width;
          const labelX = hoverX + labelWidth + 24 > bounds.width ? hoverX - labelWidth - 16 : hoverX + 16;
          const labelY = Math.max(30, Math.min(bounds.height - 8, row.displayY));
          context.fillStyle = surface;
          context.fillRect(labelX - 5, labelY - 11, labelWidth + 10, 19);
          context.fillStyle = row.team.chartColor;
          context.beginPath();
          context.arc(hoverX, row.pointY, 4.5, 0, Math.PI * 2);
          context.fill();
          context.strokeStyle = surface;
          context.lineWidth = 2;
          context.stroke();
          context.fillStyle = row.team.chartColor;
          context.fillText(row.label, labelX, labelY + 4);
        });
      }
    };
    draw();
    const observer = new ResizeObserver(draw);
    observer.observe(canvas);
    return () => observer.disconnect();
  }, [series, hoverIndex]);

  return (
    <section className="sportsProbabilityChart" aria-labelledby={`${game.id}-probability-title`}>
      <div className="sportsProbabilityChart__head">
        <div><h2 id={`${game.id}-probability-title`}>Win probability</h2><p>{isFinal ? "Pregame through final" : isLive ? "Pregame through now" : "Last 30 days"}</p></div>
        <div className="sportsProbabilityLegend" aria-label="Current win probabilities">
          {series.map(({ team, chance }) => <span key={team.abbr}><i style={{ backgroundColor: team.chartColor }} /><strong>{team.abbr}</strong><em>{chance}%</em></span>)}
        </div>
      </div>
      <div className="sportsProbabilityPlot">
        <div className="oddsYAxis" aria-hidden="true">{[75, 50, 25].map((level) => <span key={level} style={{ top: `${100 - level}%` }}>{level}%</span>)}</div>
        <canvas
          ref={canvasRef}
          className="sportsProbabilityCanvas"
          role="img"
          tabIndex={0}
          aria-label={`${game.home.abbr} has a ${homeChance} percent win probability and ${game.away.abbr} has a ${awayChance} percent win probability`}
          onPointerMove={(event) => {
            const bounds = event.currentTarget.getBoundingClientRect();
            const ratio = Math.max(0, Math.min(1, (event.clientX - bounds.left - 6) / Math.max(1, bounds.width - 84)));
            setHoverIndex(Math.round(ratio * (series[0].history.length - 1)));
          }}
          onPointerDown={(event) => {
            const bounds = event.currentTarget.getBoundingClientRect();
            const ratio = Math.max(0, Math.min(1, (event.clientX - bounds.left - 6) / Math.max(1, bounds.width - 84)));
            setHoverIndex(Math.round(ratio * (series[0].history.length - 1)));
          }}
          onPointerLeave={() => setHoverIndex(null)}
          onFocus={() => setHoverIndex(series[0].history.length - 1)}
          onBlur={() => setHoverIndex(null)}
          onKeyDown={(event) => {
            if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
            event.preventDefault();
            setHoverIndex((current) => Math.max(0, Math.min(series[0].history.length - 1, (current ?? series[0].history.length - 1) + (event.key === "ArrowRight" ? 1 : -1))));
          }}
        />
      </div>
      <div className="sportsProbabilityScale"><span>{isFinal || isLive ? "Pregame" : "30 days ago"}</span><span>{isFinal ? "Final" : isLive ? "Now" : "Today"}</span></div>
    </section>
  );
}

function OddsLineChart({ marketId, chance, label }: { marketId: string; chance: number; label: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const history = useMemo(() => buildOddsHistory(marketId, chance), [marketId, chance]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const draw = () => {
      const bounds = canvas.getBoundingClientRect();
      const density = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(bounds.width * density));
      canvas.height = Math.max(1, Math.round(bounds.height * density));
      const context = canvas.getContext("2d");
      if (!context) return;
      context.setTransform(density, 0, 0, density, 0, 0);
      context.clearRect(0, 0, bounds.width, bounds.height);
      const tokens = getComputedStyle(canvas);
      const divider = tokens.getPropertyValue("--color-divider-default").trim() || "#24262d";
      const line = tokens.getPropertyValue("--color-text-accent").trim() || "#79f373";
      const padding = 6;
      const width = Math.max(1, bounds.width - padding * 2);
      const height = Math.max(1, bounds.height - padding * 2);

      context.strokeStyle = divider;
      context.lineWidth = 1;
      [25, 50, 75].forEach((level) => {
        const y = padding + height * (1 - level / 100);
        context.beginPath();
        context.moveTo(padding, y);
        context.lineTo(padding + width, y);
        context.stroke();
      });

      context.strokeStyle = line;
      context.lineWidth = 2.5;
      context.lineCap = "round";
      context.lineJoin = "round";
      context.beginPath();
      history.forEach((point, index) => {
        const x = padding + (index / (history.length - 1)) * width;
        const y = padding + height * (1 - point / 100);
        if (index === 0) context.moveTo(x, y);
        else context.lineTo(x, y);
      });
      context.stroke();

      const endY = padding + height * (1 - chance / 100);
      context.fillStyle = line;
      context.beginPath();
      context.arc(padding + width, endY, 4.5, 0, Math.PI * 2);
      context.fill();
    };
    draw();
    const observer = new ResizeObserver(draw);
    observer.observe(canvas);
    return () => observer.disconnect();
  }, [history, chance]);

  return (
    <section className="oddsLineChart" aria-label={`${label} odds history`}>
      <div className="oddsChartHeader">
        <span><strong>{label}</strong><small>Odds, last 30 days</small></span>
        <span><strong>{chance}%</strong><small>Current chance</small></span>
      </div>
      <div className="oddsPlot">
        <div className="oddsYAxis" aria-hidden="true">{[75, 50, 25].map((level) => <span key={level} style={{ top: `${100 - level}%` }}>{level}%</span>)}</div>
        <canvas ref={canvasRef} className="oddsCanvas" role="img" aria-label={`${label} moved over the last 30 days and is now ${chance} percent`} />
      </div>
      <div className="oddsChartScale"><span>30 days ago</span><span>Today</span></div>
    </section>
  );
}

const MULTI_LINE_TOKENS = [
  "--color-text-accent",
  "--color-warning-content",
  "--color-market-up-content",
  "--color-market-down-content",
  "--color-error-content",
  "--color-text-primary",
  "--color-icon-brand",
  "--color-text-secondary",
];

function MultiOddsLineChart({ marketId, contracts }: { marketId: string; contracts: BinaryContract[] }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);
  const series = useMemo(() => contracts.map((contract) => ({
    contract,
    history: buildOddsHistory(`${marketId}-${contract.id}`, contract.chance),
  })), [marketId, contracts]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const draw = () => {
      const bounds = canvas.getBoundingClientRect();
      const density = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(bounds.width * density));
      canvas.height = Math.max(1, Math.round(bounds.height * density));
      const context = canvas.getContext("2d");
      if (!context) return;
      context.setTransform(density, 0, 0, density, 0, 0);
      context.clearRect(0, 0, bounds.width, bounds.height);
      const tokens = getComputedStyle(canvas);
      const divider = tokens.getPropertyValue("--color-divider-default").trim() || "#2a2d32";
      const border = tokens.getPropertyValue("--color-border-default").trim() || "#3a3d41";
      const surface = tokens.getPropertyValue("--color-surface-base").trim() || "#111215";
      const text = tokens.getPropertyValue("--color-text-secondary").trim() || "#a8b0bc";
      const colors = MULTI_LINE_TOKENS.map((token) => tokens.getPropertyValue(token).trim()).filter(Boolean);
      const padding = 6;
      const width = Math.max(1, bounds.width - padding * 2);
      const height = Math.max(1, bounds.height - padding * 2);

      context.strokeStyle = divider;
      context.lineWidth = 1;
      [25, 50, 75].forEach((level) => {
        const y = padding + height * (1 - level / 100);
        context.beginPath();
        context.moveTo(padding, y);
        context.lineTo(padding + width, y);
        context.stroke();
      });

      series.forEach(({ contract, history }, seriesIndex) => {
        const color = colors[seriesIndex % colors.length] || "#79f373";
        context.strokeStyle = color;
        context.lineWidth = 2.25;
        context.lineCap = "round";
        context.lineJoin = "round";
        context.beginPath();
        history.forEach((point, pointIndex) => {
          const x = padding + (pointIndex / (history.length - 1)) * width;
          const y = padding + height * (1 - point / 100);
          if (pointIndex === 0) context.moveTo(x, y);
          else context.lineTo(x, y);
        });
        context.stroke();
        const endY = padding + height * (1 - contract.chance / 100);
        context.fillStyle = color;
        context.beginPath();
        context.arc(padding + width, endY, 4, 0, Math.PI * 2);
        context.fill();
      });

      if (hoverIndex !== null) {
        const pointIndex = Math.max(0, Math.min(series[0].history.length - 1, hoverIndex));
        const hoverX = padding + (pointIndex / (series[0].history.length - 1)) * width;
        context.strokeStyle = border;
        context.lineWidth = 1;
        context.beginPath();
        context.moveTo(hoverX, padding);
        context.lineTo(hoverX, padding + height);
        context.stroke();

        const start = Date.UTC(2026, 5, 28, 2);
        const timestamp = new Date(start + (pointIndex / (series[0].history.length - 1)) * 30 * 24 * 60 * 60 * 1000);
        const dateLabel = timestamp.toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" }).toUpperCase() + ", 2 AM";
        context.font = "600 11px Inter, sans-serif";
        const dateWidth = context.measureText(dateLabel).width;
        const dateX = hoverX + dateWidth + 14 > bounds.width ? hoverX - dateWidth - 8 : hoverX + 8;
        context.fillStyle = surface;
        context.fillRect(dateX - 4, 0, dateWidth + 8, 20);
        context.fillStyle = text;
        context.fillText(dateLabel, dateX, 14);

        const rows = series.map(({ contract, history }, seriesIndex) => ({
          color: colors[seriesIndex % colors.length] || "#79f373",
          label: `${contract.label} ${history[pointIndex].toFixed(1)}%`,
          pointY: padding + height * (1 - history[pointIndex] / 100),
          displayY: padding + height * (1 - history[pointIndex] / 100),
        })).sort((left, right) => left.displayY - right.displayY);
        const rowGap = 18;
        rows.forEach((row, index) => {
          if (index > 0) row.displayY = Math.max(row.displayY, rows[index - 1].displayY + rowGap);
        });
        const lowerBound = padding + height - 8;
        if (rows[rows.length - 1].displayY > lowerBound) {
          const shift = rows[rows.length - 1].displayY - lowerBound;
          rows.forEach((row) => { row.displayY -= shift; });
        }
        if (rows[0].displayY < 28) {
          const shift = 28 - rows[0].displayY;
          rows.forEach((row) => { row.displayY += shift; });
        }

        context.font = "600 11px Inter, sans-serif";
        rows.forEach((row) => {
          const labelWidth = context.measureText(row.label).width;
          const labelX = hoverX + labelWidth + 24 > bounds.width ? hoverX - labelWidth - 16 : hoverX + 16;
          context.globalAlpha = 0.94;
          context.fillStyle = surface;
          context.fillRect(labelX - 5, row.displayY - 10, labelWidth + 10, 18);
          context.globalAlpha = 1;
          context.fillStyle = row.color;
          context.beginPath();
          context.arc(hoverX, row.pointY, 4.5, 0, Math.PI * 2);
          context.fill();
          context.strokeStyle = surface;
          context.lineWidth = 2;
          context.stroke();
          context.fillStyle = row.color;
          context.fillText(row.label, labelX, row.displayY + 4);
        });
      }
    };
    draw();
    const observer = new ResizeObserver(draw);
    observer.observe(canvas);
    return () => observer.disconnect();
  }, [series, hoverIndex]);

  return (
    <section className="oddsLineChart oddsLineChart--multi" aria-label="Outcome odds history">
      <div className="multiOddsLegend">
        {contracts.map((contract, index) => (
          <span key={contract.id}>
            <i style={{ background: `var(${MULTI_LINE_TOKENS[index % MULTI_LINE_TOKENS.length]})` }} />
            <span>{contract.label}</span>
            <strong>{contract.chance}%</strong>
          </span>
        ))}
      </div>
      <div className="oddsPlot">
        <div className="oddsYAxis" aria-hidden="true">{[75, 50, 25].map((level) => <span key={level} style={{ top: `${100 - level}%` }}>{level}%</span>)}</div>
        <canvas
          ref={canvasRef}
          className="oddsCanvas oddsCanvas--interactive"
          role="img"
          tabIndex={0}
          aria-label={`Interactive odds history for ${contracts.map((contract) => contract.label).join(", ")}`}
          onPointerMove={(event) => {
            const bounds = event.currentTarget.getBoundingClientRect();
            const ratio = Math.max(0, Math.min(1, (event.clientX - bounds.left - 6) / Math.max(1, bounds.width - 12)));
            setHoverIndex(Math.round(ratio * (series[0].history.length - 1)));
          }}
          onPointerDown={(event) => {
            const bounds = event.currentTarget.getBoundingClientRect();
            const ratio = Math.max(0, Math.min(1, (event.clientX - bounds.left - 6) / Math.max(1, bounds.width - 12)));
            setHoverIndex(Math.round(ratio * (series[0].history.length - 1)));
          }}
          onPointerLeave={() => setHoverIndex(null)}
          onFocus={() => setHoverIndex(series[0].history.length - 1)}
          onBlur={() => setHoverIndex(null)}
          onKeyDown={(event) => {
            if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
            event.preventDefault();
            setHoverIndex((current) => Math.max(0, Math.min(series[0].history.length - 1, (current ?? series[0].history.length - 1) + (event.key === "ArrowRight" ? 1 : -1))));
          }}
        />
      </div>
      <div className="oddsChartScale"><span>30 days ago</span><span>Today</span></div>
    </section>
  );
}

function GenericMarketDetail({ market, selection, stake, setStake, detailTab, setDetailTab, onTrade, onBack, onOpenRelated }: { market: DetailMarket; selection: TradeSelection | null; stake: number; setStake: (stake: number) => void; detailTab: "rules" | "context"; setDetailTab: (tab: "rules" | "context") => void; onTrade: (marketId: string, contractId: string, side: TradeSide) => void; onBack: () => void; onOpenRelated: (id: string) => void }) {
  const firstContract = market.contracts[0];
  const chartContract = market.contracts.find((contract) => contract.id === selection?.contractId) ?? firstContract;
  const related = DETAIL_MARKETS.filter((item) => item.category === market.category && item.id !== market.id).slice(0, 3);
  return (
    <div className="detailLayout">
      <div className="detailMain">
        <button className="backButton" onClick={onBack}>← Back to {market.category === "Mention" ? "mentions" : market.category.toLowerCase()} markets</button>
        <header className="detailHeader">
          <DetailIdentity market={market} />
          <div><span>{market.category} · {market.topic}</span><h2>{market.title}</h2><p>{market.description}</p></div>
          <SharePageMenu title={market.title} />
        </header>
        <div className="detailMeta"><span>{market.closes}</span><span>{market.volume}</span><span>{market.contracts.length === 1 ? "Yes or No" : `${market.contracts.length} choices`}</span></div>

        {market.contracts.length > 2 ? <MultiOddsLineChart marketId={market.id} contracts={market.contracts} /> : <OddsLineChart marketId={`${market.id}-${chartContract.id}`} chance={chartContract.chance} label={chartContract.label} />}

        <section className="contractSection" aria-labelledby="contracts-title">
          <div className="marketListHead"><div><h2 id="contracts-title">{market.contracts.length === 1 ? "Outcome" : "Outcomes"}</h2><p>{market.contracts.length === 1 ? "Choose Yes or No." : "Choose one."}</p></div></div>
          <div className="contractRows">
            {market.contracts.map((contract) => (
              <article className="contractRow" key={contract.id}>
                <span className="contractCopy"><strong>{contract.label}</strong><small>{contract.volume} volume</small></span>
                <strong className="contractChance">{contract.chance}%</strong>
                <div className="contractActions">
                  <button className={`contractAction contractAction--yes ${selection?.contractId === contract.id && selection.side === "yes" ? "contractAction--selected" : ""}`} aria-pressed={selection?.contractId === contract.id && selection.side === "yes"} onClick={() => onTrade(market.id, contract.id, "yes")}>Yes <strong>{formatMultiplier(contract.yes)}</strong></button>
                  <button className={`contractAction contractAction--no ${selection?.contractId === contract.id && selection.side === "no" ? "contractAction--selected" : ""}`} aria-pressed={selection?.contractId === contract.id && selection.side === "no"} onClick={() => onTrade(market.id, contract.id, "no")}>No <strong>{formatMultiplier(contract.no)}</strong></button>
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
          {detailTab === "rules" ? <div className="rulesContent"><h2 id="rules-title">How this market resolves</h2>{market.rules.map((rule) => <p key={rule}>{rule}</p>)}<div className="resolutionSource"><span>Resolution source</span><strong>{market.resolutionSource}</strong></div></div> : <div className="rulesContent"><h2 id="rules-title">Market context</h2><p>{market.context}</p></div>}
        </section>

        {related.length > 0 && <section className="relatedMarkets" aria-labelledby="related-title"><div className="marketListHead"><div><h2 id="related-title">Related markets</h2><p>More {market.topic} markets.</p></div></div><div>{related.map((item) => <button key={item.id} onClick={() => onOpenRelated(item.id)}><DetailIdentity market={item} /><span><strong>{item.title}</strong><small>{item.closes}</small></span><span aria-hidden="true">→</span></button>)}</div></section>}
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
      <header><h2>{market.title}</h2></header>
      {!contract || !selection ? <div className="tradeTicketEmpty"><DetailIdentity market={market} /><h3>Choose an outcome</h3><p>Select Yes or No.</p></div> : <>
        <div className="activeContract"><span>{contract.label}</span><strong className={`tradeSideBadge tradeSideBadge--${selection.side}`}>{selection.side === "yes" ? "Yes" : "No"}</strong></div>
        <div className="tradeSideTabs"><button className={selection.side === "yes" ? "tradeSideTab tradeSideTab--yes tradeSideTab--active" : "tradeSideTab tradeSideTab--yes"} onClick={() => onTrade(market.id, contract.id, "yes")}>Yes {formatMultiplier(contract.yes)}</button><button className={selection.side === "no" ? "tradeSideTab tradeSideTab--no tradeSideTab--active" : "tradeSideTab tradeSideTab--no"} onClick={() => onTrade(market.id, contract.id, "no")}>No {formatMultiplier(contract.no)}</button></div>
        <label className="tradeStake"><span>Amount</span><span><small>$</small><input aria-label="Trade amount" inputMode="numeric" value={stake} onChange={(event) => setStake(Math.max(0, Number(event.target.value.replace(/\D/g, "")) || 0))} /></span></label>
        <div className="tradeQuickAdds">{[5, 10, 25, 100].map((amount) => <button key={amount} onClick={() => setStake(stake + amount)}>+${amount}</button>)}</div>
        <div className="tradePayout"><span>Potential payout</span><strong>${(stake * multiplier).toFixed(2)}</strong><small>{formatMultiplier(multiplier)} multiplier</small></div>
        <button className="primaryButton" disabled={stake <= 0}>Place trade</button>
        <p className="tradeRule"><img src="/assets/icons/LockSimple.svg" alt="" />Choosing another answer replaces this one.</p>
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

function liveGameState(game: Game) {
  if (game.league === "NBA") return { awayScore: 91, homeScore: 94, period: "4th quarter", clock: "6:18", situation: `${game.home.abbr} ball` };
  if (game.league === "NHL") return { awayScore: 2, homeScore: 3, period: "3rd period", clock: "11:04", situation: `${game.away.abbr} power play` };
  return { awayScore: 17, homeScore: 20, period: "3rd quarter", clock: "8:42", situation: `${game.home.abbr} ball · 2nd & 7` };
}

function finalGameState(game: Game) {
  const finals: Record<string, { awayScore: number; homeScore: number }> = {
    "kc-buf": { awayScore: 24, homeScore: 27 },
    "sf-phi": { awayScore: 20, homeScore: 24 },
    "okc-bos": { awayScore: 112, homeScore: 118 },
    "den-mil": { awayScore: 121, homeScore: 116 },
    "edm-col": { awayScore: 3, homeScore: 4 },
    "nyr-tor": { awayScore: 3, homeScore: 5 },
    "vgk-dal": { awayScore: 2, homeScore: 4 },
  };
  return finals[game.id] ?? { awayScore: 21, homeScore: 24 };
}

function SportsMatchupDetail({ game, category, setCategory, slip, onSelect, lockedReason, onAddPrebuilt, onBack, gameState, showEntry, stake, multiplier, payout }: { game: Game; category: string; setCategory: (category: string) => void; slip: Selection[]; onSelect: (selection: Selection) => void; lockedReason: (selection: Selection) => string; onAddPrebuilt: (prebuilt: Prebuilt) => void; onBack: () => void; gameState: SportsDemoGameState; showEntry: boolean; stake: number; multiplier: number; payout: number }) {
  const isLive = gameState === "live";
  const isFinal = gameState === "final";
  const categories = game.league === "NFL" ? ["Popular", "Passing", "Rushing", "Receiving", "Touchdowns", "Game props"] : game.league === "NBA" ? ["Popular", "Points", "Rebounds", "Assists", "Threes", "Game props"] : ["Popular", "Shots", "Goals", "Points", "Goalie", "Game props"];
  const filteredProps = category === "Popular" ? game.props : game.props.filter((selection) => propCategoryFor(selection, game.league) === category);
  const prebuilts = PREBUILTS[game.league].filter((prebuilt) => prebuilt.gameId === game.id);
  const cells = (group: string) => game.selections.filter((selection) => selection.group === group);
  const groups = ["moneyline", "spread", "total"];
  const rows = [game.home, game.away];
  const favorite = cells("moneyline").reduce<Selection | null>((best, selection) => !best || selection.multiplier < best.multiplier ? selection : best, null);
  const live = liveGameState(game);
  const final = finalGameState(game);
  const finalWinner = final.awayScore > final.homeScore ? game.away : game.home;
  const closingAway = cells("moneyline").find((selection) => selection.team === game.away.abbr);
  const closingHome = cells("moneyline").find((selection) => selection.team === game.home.abbr);
  const reasonFor = (selection: Selection) => isFinal ? "Market settled" : isLive ? "Pregame market closed" : lockedReason(selection);
  const selectedFor = (selection: Selection) => gameState === "pregame" && slip.some((item) => item.id === selection.id);
  return (
    <div className="matchupDetail">
      <button className="backButton" onClick={onBack}>← Back to {game.league} markets</button>
      <header className="matchupDetailHero">
        <SharePageMenu className="matchupShare" title={`${game.home.city} ${game.home.name} @ ${game.away.city} ${game.away.name}`} />
        <div className={isLive || isFinal ? "matchupScoreboard matchupScoreboard--active" : "matchupScoreboard"}>
          <h2 className="srOnly">{game.home.city} {game.home.name} @ {game.away.city} {game.away.name}</h2>
          <div className="scoreboardTeam scoreboardTeam--away">
            <TeamChip team={game.home} size="lg" />
            <span className="scoreboardTeam__copy"><small>Home</small><strong>{game.home.city} {game.home.name}</strong>{!isLive && !isFinal && <em>{game.home.record}</em>}</span>
          </div>
          <div className={isLive || isFinal ? "scoreboardCenter scoreboardCenter--active" : "scoreboardCenter"}>
            {!isLive && !isFinal && <strong>{game.time.replace(" CT", "")}</strong>}
            <span>{game.day}</span>
            <small><CoverageMeta coverage={game.coverage} /></small>
            <div className="scoreboardCenter__meta">
              {isFinal ? <>{closingAway && closingHome && <span>Closing odds {game.home.abbr} {formatMultiplier(closingHome.multiplier)} · {game.away.abbr} {formatMultiplier(closingAway.multiplier)}</span>}<span>{finalWinner.abbr} won</span></> : isLive ? <span>{live.situation}</span> : <>{favorite && <span>{favorite.label} {formatMultiplier(favorite.multiplier)}</span>}<span>SGP available</span></>}
            </div>
          </div>
          <div className="scoreboardTeam scoreboardTeam--home">
            <TeamChip team={game.away} size="lg" />
            <span className="scoreboardTeam__copy"><small>Away</small><strong>{game.away.city} {game.away.name}</strong>{!isLive && !isFinal && <em>{game.away.record}</em>}</span>
          </div>
          {(isLive || isFinal) && <div className="scoreboardScoreline" aria-label={isFinal ? `Final score, ${game.home.name} ${final.homeScore}, ${game.away.name} ${final.awayScore}` : `Live score, ${game.home.name} ${live.homeScore}, ${game.away.name} ${live.awayScore}`}>
            <b>{isFinal ? final.homeScore : live.homeScore}</b>
            <span className="scoreboardScoreline__state"><strong>{isFinal ? "Final" : live.clock}</strong>{isLive && <small><i className="liveStatusDot" />{live.period}</small>}</span>
            <b>{isFinal ? final.awayScore : live.awayScore}</b>
          </div>}
        </div>
      </header>

      <SportsProbabilityChart game={game} gameState={gameState} />

      {showEntry && gameState !== "pregame" && <div className="sportsLiveEntryMobile">{isFinal ? <SportsSettledEntry game={game} selections={slip} stake={stake} multiplier={multiplier} payout={payout} /> : <SportsLiveEntry game={game} selections={slip} stake={stake} multiplier={multiplier} payout={payout} />}</div>}

      {gameState === "pregame" && <section className="majorMarkets" aria-label="Major markets"><div className="marketTableWrap"><div className="marketTable"><div className="marketTable__labels"><span>Matchup</span><span>Winner</span><span>Spread</span><span>Total</span></div>{rows.map((team, rowIndex) => <div className="marketRow" key={team.abbr}><div className="teamRow"><TeamChip team={team} size="md" /><span><strong>{team.city}</strong><small>{team.name} · {team.record}</small></span></div>{groups.map((group) => { const groupSelections = cells(group); const selection = group === "total" ? groupSelections[rowIndex] : groupSelections.find((item) => item.team === team.abbr)!; return <MarketButton key={selection.id} selection={selection} selected={selectedFor(selection)} reason={reasonFor(selection)} onSelect={onSelect} />; })}</div>)}</div></div></section>}

      {gameState === "pregame" && prebuilts.length > 0 && <section className="matchupPrebuilts" aria-labelledby="matchup-prebuilts-title"><div className="lobbySectionHeader"><div><h2 id="matchup-prebuilts-title">Ready-made parlays</h2></div></div><div className="matchupPrebuiltGrid">{prebuilts.map((prebuilt) => { const legs = prebuilt.legIds.map((id) => BY_ID.get(id)).filter(Boolean) as Selection[]; return <article key={prebuilt.id} className="matchupPrebuiltCard"><div><strong>{formatMultiplier(multiplierFor(legs), 1)}</strong></div><h3>{prebuilt.title}</h3><p>{prebuilt.reason}</p><div className="evidenceList">{prebuilt.evidence.map((item) => <span key={item}>{item}</span>)}</div><div className="legPreview">{legs.map((leg) => <span key={leg.id}>{parlayLegCopy(leg)}</span>)}</div><div className="matchupPrebuiltActions"><CommunityProof label={prebuilt.popular} /><button className="primaryButton matchupPrebuiltAddButton" onClick={() => onAddPrebuilt(prebuilt)} aria-label={`Add ${prebuilt.title} to slip`}>Add to slip</button></div></article>; })}</div></section>}

      {gameState === "pregame" && <section className="keyProps" aria-labelledby="key-props-title"><div className="lobbySectionHeader"><div><h2 id="key-props-title">Key player props</h2><p>Popular props for this matchup.</p></div></div><div className="featuredPropGrid">{game.props.slice(0, 6).map((selection) => { const reason = reasonFor(selection); const selected = selectedFor(selection); return <article className="featuredPropCard" key={selection.id}><div><span className="featuredPlayerIdentity">{selection.team && <TeamChip team={TEAM[selection.team]} size="md" />}<span><strong>{selection.detail}</strong></span></span></div><button className={selected ? "featuredPropAction featuredPropAction--selected" : "featuredPropAction"} aria-label={reason ? `${selection.detail}, ${reason}` : `${selection.label}, ${formatMultiplier(selection.multiplier).replace("x", " times")}`} disabled={Boolean(reason)} onClick={() => onSelect(selection)}>{reason ? <><img src="/assets/icons/LockSimple.svg" alt="" /><span className="srOnly">{reason}</span></> : <><span>{selection.label}</span><strong>{formatMultiplier(selection.multiplier)}</strong></>}</button></article>; })}</div></section>}

      {gameState === "pregame" && <section className="allPropsSection" aria-labelledby="all-props-title"><div className="marketListHead"><div><h2 id="all-props-title">All props</h2><p>Browse by category.</p></div></div><div className="propCategoryRail" role="tablist" aria-label="Prop categories">{categories.map((item) => <button key={item} role="tab" aria-selected={category === item} className={category === item ? "propCategoryTab propCategoryTab--active" : "propCategoryTab"} onClick={() => setCategory(item)}>{item}</button>)}</div>{filteredProps.length > 0 ? <div className="propGrid matchupPropGrid">{filteredProps.map((selection) => <PropButton key={selection.id} selection={selection} selected={selectedFor(selection)} reason={reasonFor(selection)} onSelect={onSelect} />)}</div> : <div className="emptyPropCategory"><h3>No {category.toLowerCase()} props yet</h3><p>Check back closer to game time.</p></div>}</section>}

      <section className="sportsRules" aria-labelledby="sports-rules-title">
        <div className="marketListHead"><div><h2 id="sports-rules-title">Rules</h2><p>How picks are settled.</p></div></div>
        <div className="sportsRulesList">
          <details className="sportsRuleDisclosure" open>
            <summary><span>Game markets</span><img src="/assets/icons/CaretDown.svg" alt="" /></summary>
            <div className="sportsRuleBody">
              <p>Winner markets settle using the official final score, including overtime.</p>
              <p>Spread and total markets also use the official final score unless the market says otherwise.</p>
            </div>
          </details>
          <details className="sportsRuleDisclosure">
            <summary><span>Player props</span><img src="/assets/icons/CaretDown.svg" alt="" /></summary>
            <div className="sportsRuleBody">
              <p>Player props require the player to participate. Any exception will be listed on the market.</p>
              <p>Official league statistics are used, including stat corrections made before settlement is final.</p>
            </div>
          </details>
          <details className="sportsRuleDisclosure">
            <summary><span>Same-game parlays</span><img src="/assets/icons/CaretDown.svg" alt="" /></summary>
            <div className="sportsRuleBody">
              <p>Every pick must come from this matchup. Picks that conflict or cannot be combined will be unavailable.</p>
              <p>If a pick is voided, the multiplier is recalculated using the remaining valid picks. If every pick is voided, the entry is returned.</p>
            </div>
          </details>
          <details className="sportsRuleDisclosure">
            <summary><span>Postponed and suspended markets</span><img src="/assets/icons/CaretDown.svg" alt="" /></summary>
            <div className="sportsRuleBody">
              <p>Suspended markets cannot be selected. A postponed or canceled game follows the settlement window listed for that market.</p>
            </div>
          </details>
        </div>
        <div className="sportsRulesSource"><span>Data and settlement</span><strong>OddsBlaze, Tank01, and official league statistics</strong></div>
      </section>
    </div>
  );
}

function liveSelectionProgress(selection: Selection, game: Game) {
  const text = `${selection.detail} ${selection.label}`.toLowerCase();
  const live = liveGameState(game);
  if (selection.group === "moneyline") {
    const selectedHome = selection.team === game.home.abbr;
    const selectedScore = selectedHome ? live.homeScore : live.awayScore;
    const opponentScore = selectedHome ? live.awayScore : live.homeScore;
    return selectedScore > opponentScore ? `Leading ${selectedScore}–${opponentScore}` : `Trailing ${selectedScore}–${opponentScore}`;
  }
  if (selection.group === "spread") return `${live.homeScore}–${live.awayScore} live score`;
  if (selection.group === "total") return `${live.awayScore + live.homeScore} points so far`;
  if (text.includes("passing yard")) return "214 yards";
  if (text.includes("rushing yard")) return "38 yards";
  if (text.includes("receiving yard")) return "47 yards";
  if (text.includes("reception")) return "5 receptions";
  if (text.includes("touchdown")) return "1 touchdown";
  if (text.includes("point")) return "21 points";
  if (text.includes("rebound")) return "8 rebounds";
  if (text.includes("assist")) return "6 assists";
  if (text.includes("shot")) return "3 shots";
  if (text.includes("save")) return "22 saves";
  return "In play";
}

function SportsLiveEntry({ game, selections, stake, multiplier, payout }: { game: Game; selections: Selection[]; stake: number; multiplier: number; payout: number }) {
  const live = liveGameState(game);
  return (
    <section className="sportsLiveEntry" aria-label="Your live entry">
      <header className="sportsLiveEntry__head">
        <div>
          <span className="sportsLiveEntry__status"><i className="liveStatusDot" />Live</span>
          <h2>Your entry</h2>
          <p>Placed before kickoff</p>
        </div>
        <div className="sportsLiveEntry__value"><strong>{formatMultiplier(multiplier, 1)}</strong><span>${stake} → ${payout.toFixed(2)}</span></div>
      </header>
      <div className="sportsLiveEntry__game"><MatchupVisual game={game} /><span><strong>{game.home.abbr} {live.homeScore} · {game.away.abbr} {live.awayScore}</strong><small>{live.period} · {live.clock}</small></span></div>
      <div className="sportsLiveEntry__picks">
        {selections.map((selection) => (
          <div className="sportsLivePick" key={selection.id}>
            {selection.team ? <TeamChip team={TEAM[selection.team]} size="sm" /> : <span className="slipTeamPlaceholder" aria-hidden="true" />}
            <span><strong>{selection.detail}</strong><small>{selection.label}</small></span>
            <span className="sportsLivePick__progress"><i className="liveStatusDot" />{liveSelectionProgress(selection, game)}</span>
          </div>
        ))}
      </div>
      <p className="sportsLiveEntry__note">Pregame picks update as the game changes.</p>
    </section>
  );
}

const SETTLED_PICK_VALUES: Record<string, string> = {
  "kc-ml": "Kansas City won 27–24",
  "kc-over": "51 total points",
  "mahomes-275": "286 passing yards",
  "kelce-6rec": "7 receptions",
  "phi-ml": "Philadelphia won 24–20",
  "hurts-rush": "52 rushing yards",
  "brown-75": "82 receiving yards",
  "nba-over": "230 total points",
  "sga-30": "31 points",
  "tatum-25": "27 points",
  "den-ml": "Denver won 121–116",
  "den-over": "237 total points",
  "jokic-10ast": "11 assists",
  "nhl-over": "7 total goals",
  "mcdavid-point": "2 points",
  "mack-4shot": "5 shots",
  "tor-over": "8 total goals",
  "matthews-4shot": "5 shots",
  "panarin-point": "1 point",
};

function settledPickValue(selection: Selection, game: Game) {
  if (SETTLED_PICK_VALUES[selection.id]) return SETTLED_PICK_VALUES[selection.id];
  const final = finalGameState(game);
  if (selection.group === "moneyline") {
    const winner = final.awayScore > final.homeScore ? game.away : game.home;
    const winnerScore = winner.abbr === game.away.abbr ? final.awayScore : final.homeScore;
    const loserScore = winner.abbr === game.away.abbr ? final.homeScore : final.awayScore;
    return `${winner.city} won ${winnerScore}–${loserScore}`;
  }
  if (selection.group === "total") return `${final.awayScore + final.homeScore} final total`;
  return "Pick settled correctly";
}

function SportsSettledEntry({ game, selections, stake, multiplier, payout }: { game: Game; selections: Selection[]; stake: number; multiplier: number; payout: number }) {
  const final = finalGameState(game);
  const profit = Math.max(0, payout - stake);
  return (
    <section className="sportsLiveEntry sportsSettledEntry" aria-label="Your settled entry">
      <header className="sportsLiveEntry__head">
        <div>
          <span className="sportsLiveEntry__status sportsSettledEntry__status"><i aria-hidden="true">✓</i>Settled</span>
          <h2>Your entry</h2>
          <p>{selections.length} of {selections.length} picks correct</p>
        </div>
        <div className="sportsLiveEntry__value sportsSettledEntry__value"><strong>+${profit.toFixed(2)}</strong><span>${payout.toFixed(2)} paid</span></div>
      </header>
      <div className="sportsLiveEntry__game"><MatchupVisual game={game} /><span><strong>{game.home.abbr} {final.homeScore} · {game.away.abbr} {final.awayScore}</strong><small>Final · Official result</small></span></div>
      <div className="sportsLiveEntry__picks">
        {selections.map((selection) => (
          <div className="sportsLivePick sportsSettledPick" key={selection.id}>
            {selection.team ? <TeamChip team={TEAM[selection.team]} size="sm" /> : <span className="slipTeamPlaceholder" aria-hidden="true" />}
            <span><strong>{selection.detail}</strong><small>{selection.label}</small></span>
            <span className="sportsLivePick__progress sportsSettledPick__result"><i aria-hidden="true">✓</i>{settledPickValue(selection, game)}</span>
          </div>
        ))}
      </div>
      <div className="sportsSettledEntry__summary"><span>Stake</span><strong>${stake.toFixed(2)}</strong><span>Multiplier</span><strong>{formatMultiplier(multiplier, 1)}</strong></div>
    </section>
  );
}

function SportsDemoControls({ gameState, entryState, visible, minimized, onGameState, onEntryState, onMinimize, onClose, onOpen }: { gameState: SportsDemoGameState; entryState: SportsDemoEntryState; visible: boolean; minimized: boolean; onGameState: (state: SportsDemoGameState) => void; onEntryState: (state: SportsDemoEntryState) => void; onMinimize: () => void; onClose: () => void; onOpen: () => void }) {
  if (!visible) return <button className="sportsDemoFab" onClick={onOpen}>Demo</button>;
  return (
    <aside className={minimized ? "sportsDemoControls sportsDemoControls--minimized" : "sportsDemoControls"} aria-label="Demo controls">
      <div className="sportsDemoControls__head">
        <button className="sportsDemoControls__title" onClick={onMinimize} aria-expanded={!minimized}>Demo controls</button>
        <span />
        <button className="sportsDemoControls__icon" onClick={onMinimize} aria-label={minimized ? "Expand demo controls" : "Minimize demo controls"}><img src="/assets/icons/CaretDown.svg" alt="" /></button>
        <button className="sportsDemoControls__icon" onClick={onClose} aria-label="Close demo controls"><img src="/assets/icons/X.svg" alt="" /></button>
      </div>
      <div className="sportsDemoControls__body">
        <div className="sportsDemoControls__row"><span>Game</span><div>{(["pregame", "live", "final"] as SportsDemoGameState[]).map((state) => <button key={state} aria-pressed={gameState === state} onClick={() => onGameState(state)}>{state === "pregame" ? "Pregame" : state === "live" ? "Live" : "Final"}</button>)}</div></div>
        <div className="sportsDemoControls__row"><span>Entry</span><div>{(["none", "placed"] as SportsDemoEntryState[]).map((state) => <button key={state} aria-pressed={entryState === state} onClick={() => onEntryState(state)}>{state === "none" ? "No entry" : "Placed"}</button>)}</div></div>
      </div>
    </aside>
  );
}

function RecentSportsWins({ games }: { games: Game[] }) {
  const activity = [
    { user: "fourthandlong", stake: 10, payout: 96, result: "3 selections correct" },
    { user: "northstar", stake: 5, payout: 41, result: "Same-game parlay" },
    { user: "linewatcher", stake: 10, payout: 74, result: "4 selections correct" },
  ];
  return (
    <section className="recentWins" aria-labelledby="recent-wins-title">
      <div className="recentWins__head">
        <h2 id="recent-wins-title">Recent winners</h2>
        <button className="sectionArrowLink">View leaderboard <span aria-hidden="true">→</span></button>
      </div>
      <div className="recentWins__grid">
        {activity.map((item, index) => {
          const game = games[index % games.length];
          return (
            <article className="winCard" key={item.user}>
              <div className="winAvatar">{item.user.slice(0, 1).toUpperCase()}</div>
              <div className="winWho"><strong>{item.user}</strong><span>{game.home.abbr} @ {game.away.abbr} · {game.league}</span><small>{index === 1 ? "Jun 4" : "Yesterday"}</small></div>
              <div className="winAmount"><strong><span>${item.stake} → </span>${item.payout}</strong><small>{item.result}</small></div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

function FooterHat() {
  const prompts = [
    {
      title: "We want to hear from you",
      copy: "Longshot is new and building out in the open. If you have strong opinions, let’s talk.",
      action: "Book a call with the founders",
    },
    {
      title: "What’s on your mind?",
      copy: "Tell us what’s working, what’s broken, or what you wish existed.",
      action: "Take a 2 minute survey",
    },
  ];

  return (
    <section className="footerHat" aria-label="Contact and feedback">
      <div className="footerHat__inner">
        {prompts.map((prompt) => (
          <article className="footerHat__prompt" key={prompt.title}>
            <div className="footerHat__copy"><h2>{prompt.title}</h2><p>{prompt.copy}</p></div>
            <button>{prompt.action}<span aria-hidden="true">→</span></button>
          </article>
        ))}
      </div>
    </section>
  );
}

function LobbyFooter() {
  const columns = [
    { title: "Contests", links: ["Streaks"] },
    { title: "Markets", links: ["Sports", "Crypto", "Mentions", "More"] },
    { title: "Platform", links: ["Portfolio", "Leaderboard", "Vault", "Refer & Earn", "Docs"] },
  ];
  return (
    <footer className="lobbyFooter">
      <div className="lobbyFooter__inner">
        <div className="lobbyFooter__top">
          <div className="lobbyFooter__brand">
            <div className="lobbyFooter__brandIntro"><img src="/assets/longshot-logo.svg" alt="Longshot" /><p>Some shots are worth taking.</p></div>
            <a className="lobbyFooter__social" href="https://x.com/longshot" target="_blank" rel="noreferrer" aria-label="Longshot on X"><img src="/assets/icons/x-longshot.svg" alt="" /><span>@longshot</span></a>
          </div>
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
