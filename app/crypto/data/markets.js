// Mock data for the Markets lobby. All content is illustrative for the
// prototype — no real markets or prices.

// The Figma "Prediction Card / Topic Visual" uses one exported cityscape image
// as the placeholder across every mention card and market row.
import topicCity from "../assets/topics/topic-city.png";
import { assetUrl } from "../lib/assetUrl.js";

const topicCityUrl = assetUrl(topicCity);

// An option is a label plus optional alternate spellings shown as "a or b or c".
const opt = (label, alts) => ({ label, alts: alts || null });

// Featured "mention" markets — the right rail on desktop, a stacked section on mobile.
export const MENTIONS = [
  {
    id: "probst-ep12",
    image: topicCityUrl,
    category: "Television",
    question: "What will Jeff Probst say during Survivor Season 50 Episode 12?",
    time: "8pm",
    options: [
      opt("Strategy", ["Strategize", "Strategic"]),
      opt("Rope"),
      opt("Record", ["Longest"]),
    ],
    extraCount: 8,
  },
  {
    id: "probst-finale",
    image: topicCityUrl,
    category: "Television",
    question: "What will Jeff Probst say during Survivor Season 50 Episode 12?",
    time: "8pm",
    options: [
      opt("Strategy", ["Strategize", "Strategic"]),
      opt("Rope"),
      opt("Record", ["Longest"]),
    ],
    extraCount: 8,
  },
];

// Recent winners strip. Each card shows an avatar with a "bet type" badge
// (topic image / stacked coins for a multi / a single coin), a 3-line identity
// block (name · bet · day), and a payout + result descriptor.
export const WINNERS = [
  {
    id: "w1",
    user: "gambloor",
    detail: "Trump × Xi mentions",
    day: "Yesterday",
    stake: 5,
    payout: 58,
    result: "6 selections correct",
    badge: { kind: "topic", image: topicCityUrl },
  },
  {
    id: "w2",
    user: "ThunderEagle43",
    detail: "Multi combos",
    day: "Jun 4",
    stake: 5,
    payout: 58,
    result: "3 windows",
    badge: { kind: "multi" },
  },
  {
    id: "w3",
    user: "aras123",
    detail: "Bitcoin combo",
    day: "Yesterday",
    stake: 5,
    payout: 58,
    result: "4 selections correct",
    badge: { kind: "coin", coin: "btc" },
  },
];

// State + category filters for the market list.
export const STATE_FILTERS = [
  { id: "open", label: "Entry open" },
  { id: "live", label: "Live", count: 1 },
  { id: "settled", label: "Settled" },
];

export const CATEGORY_FILTERS = [
  { id: "all", label: "All" },
  { id: "sports", label: "Sports" },
  { id: "politics", label: "Politics" },
  { id: "tv", label: "TV & Media" },
];

// Market list rows. `state` drives the row action:
//   open    → static lock time (locksIn)
//   live    → "View" action; mentioned chips show what's happening now
//   settled → "View" action; mentioned chips tease what was actually said
export const MARKETS = [
  {
    id: "survivor-s50",
    image: topicCityUrl,
    name: "Survivor S50: What will Probst say?",
    detail: "Season 50 finale · CBS",
    category: "tv",
    state: "open",
    options: [opt("Strategy"), opt("Rope"), opt("Idol"), opt("Merge")],
    extraCount: 6,
    locksIn: "2h 40m",
  },
  {
    id: "ufc-320",
    image: topicCityUrl,
    name: "UFC 320: What will Rogan say?",
    detail: "Main card · ESPN",
    category: "sports",
    state: "open",
    options: [opt("Knockout"), opt("Slam"), opt("Title"), opt("Hit")],
    extraCount: 5,
    locksIn: "Sat 10pm",
  },
  {
    id: "pmqs",
    image: topicCityUrl,
    name: "Starmer at PMQs: What gets said?",
    detail: "Prime Minister's Questions",
    category: "politics",
    state: "open",
    options: [opt("Iran"), opt("Democracy"), opt("Tariff"), opt("Trade")],
    extraCount: 9,
    locksIn: "Apr 5, 4pm",
  },
  {
    id: "nba-finals",
    image: topicCityUrl,
    name: "NBA Finals: What gets said?",
    detail: "Game 7 · ABC",
    category: "sports",
    state: "live",
    options: [
      { ...opt("Clutch"), mentioned: true },
      { ...opt("Dagger"), mentioned: true },
      opt("Buzzer"),
      opt("History"),
    ],
    extraCount: 6,
    elapsedSec: 843, // 14:03 into the game
  },
  {
    id: "emmys-said",
    image: topicCityUrl,
    name: "Emmys: What did the host say?",
    detail: "76th Emmys · ABC",
    category: "tv",
    state: "settled",
    // Chips tease the words that were actually said.
    options: [
      { ...opt("Streaming"), mentioned: true },
      { ...opt("Strike"), mentioned: true },
      { ...opt("Cameo"), mentioned: true },
    ],
    extraCount: 5,
  },
  {
    id: "debate-said",
    image: topicCityUrl,
    name: "Debate: What got said?",
    detail: "Presidential debate",
    category: "politics",
    state: "settled",
    options: [
      { ...opt("Economy"), mentioned: true },
      { ...opt("Border"), mentioned: true },
      { ...opt("Tariffs"), mentioned: true },
    ],
    extraCount: 8,
  },
];
