// Seed content for the chat + activity panel (Figma node 4003:1729 and the
// chat prototype at /chat/contest-live.html). Emoji appear only in chat message
// and reaction content, per the design-system rules.
import { PER_LEG_ODDS, fmtMult } from "./slipMath.js";

// PRODUCT RULE for any entry (chat chip or activity row): every window holds
// EITHER a single-asset pick OR the full BTC+ETH+SOL combo — never a partial
// 2-of-3. A single-asset entry keeps the same asset across all its windows.

// `entry` = the commenter's active parlay (assetId -> 'up'|'down'), shown as a
// high-level chip so you can see what they're actually backing right now.
export const CHAT_SEED = [
  {
    id: "m1",
    user: "bobby234",
    initial: "B",
    entry: { btc: "up" },
    window: "10:05–10:10am",
    text: "anyone else riding the BTC up window? feeling good about this one",
    reactions: [{ emoji: "🔥", count: 2, mine: false }],
    reply: { user: "brad", initial: "J", text: "lol ok" },
  },
  {
    id: "m2",
    user: "satoshi_jr",
    initial: "S",
    entry: { sol: "up" },
    window: "10:10–10:15am",
    text: "SOL has been leading every slot today 👀",
    reactions: [
      { emoji: "🚀", count: 4, mine: false },
      { emoji: "💯", count: 1, mine: false },
    ],
  },
  {
    id: "m3",
    user: "hodler99",
    initial: "H",
    entry: { eth: "down" },
    window: "10:05–10:10am",
    text: "fading ETH down this window, co-movement is too high rn",
    reactions: [],
  },
];

// `picks` (assetId -> 'up'|'down') renders as compact chips so the feed shows
// WHAT was selected, not just that something happened. `window` = when.
// `parlay.windows` is the user's full slip — tapping the row opens it.
// Activity feed items. The full entry is shown inline (no tap-through): the
// header line carries the action, and each window in `parlay.windows` renders
// as its own row of pick chips + time range.
//
// Each entry is authored from just its windows; the multiplier and the action
// sentence are DERIVED here from the real leg math (1.5 ^ total legs) so the
// feed always agrees with what the product would actually pay — never a
// hand-typed number that drifts. Every window is single-asset or the full
// combo (see the product rule above); a single-window entry reads "predicted",
// multi-window reads "made a N-window Mx entry", and `won` marks a settled win.
const legsOf = (windows) => windows.reduce((n, w) => n + Object.keys(w.picks).length, 0);
const multOf = (windows) => fmtMult(Math.pow(PER_LEG_ODDS, legsOf(windows)));

function activityEntry({ id, user, time, windows, won }) {
  const item = { id, user, time, parlay: { windows } };
  if (won) {
    item.won = won;
    item.mult = multOf(windows);
  } else if (windows.length === 1) {
    item.text = "predicted";
  } else {
    item.text = `made a ${windows.length}-window ${multOf(windows)} entry`;
  }
  return item;
}

export const ACTIVITY_SEED = [
  // multi combo, 2 windows → 6 legs
  activityEntry({
    id: "a1",
    user: "moonboy",
    time: "now",
    windows: [
      { label: "10:05–10:10am", picks: { btc: "up", eth: "down", sol: "up" }, changePct: { btc: 0.42, eth: -0.18, sol: 0.31 } },
      { label: "10:10–10:15am", picks: { btc: "up", eth: "up", sol: "down" }, changePct: { btc: 0.27, eth: 0.36, sol: -0.22 } },
    ],
  }),
  // single-asset BTC, 1 window
  activityEntry({
    id: "a2",
    user: "alice.eth",
    time: "12s",
    windows: [{ label: "10:05–10:10am", picks: { btc: "up" }, changePct: { btc: 0.42 } }],
  }),
  // won: multi combo, 3 windows → 9 legs
  activityEntry({
    id: "a3",
    user: "dave",
    time: "8m",
    won: "$2,910.00",
    windows: [
      { label: "10:05–10:10am", picks: { btc: "up", eth: "down", sol: "up" }, changePct: { btc: 0.42, eth: -0.18, sol: 0.31 } },
      { label: "10:10–10:15am", picks: { btc: "up", eth: "up", sol: "down" }, changePct: { btc: 0.27, eth: 0.36, sol: -0.22 } },
      { label: "10:15–10:20am", picks: { btc: "up", eth: "down", sol: "up" }, changePct: { btc: 0.19, eth: -0.24, sol: 0.28 } },
    ],
  }),
  // single-asset SOL, 1 window
  activityEntry({
    id: "a4",
    user: "vibesonly",
    time: "12m",
    windows: [{ label: "10:05–10:10am", picks: { sol: "down" }, changePct: { sol: -0.31 } }],
  }),
  // single-asset ETH held across 2 windows → 2 legs
  activityEntry({
    id: "a5",
    user: "CryptoKing",
    time: "15m",
    windows: [
      { label: "10:10–10:15am", picks: { eth: "up" }, changePct: { eth: 0.36 } },
      { label: "10:15–10:20am", picks: { eth: "down" }, changePct: { eth: -0.24 } },
    ],
  }),
];

export const QUICK_EMOJI = ["🔥", "🚀", "💯", "😂", "👀", "📈"];
