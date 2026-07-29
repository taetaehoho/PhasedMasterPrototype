// Deterministic fixture for the on-chart player markers. Each entry is one
// player's parlay: their Up/Down picks for BTC/ETH/SOL across one or more time
// windows. The dot is anchored to a line (anchorAssetId) at a time offset before
// the live window, and hovering it reveals the full entry (Figma Chart Hover,
// node 1651:11681 — extended to show the whole parlay + multiplier).

export const CHART_ENTRIES = [
  {
    id: "e1",
    user: "satoshi_jr",
    initial: "S",
    anchorAssetId: "btc",
    secsBeforeLive: 45,
    windows: [
      { label: "10:05", picks: { btc: "up", eth: "down", sol: "up" } },
      { label: "10:10", picks: { btc: "up", eth: "up", sol: "up" } },
    ],
  },
  {
    id: "e2",
    user: "moonboy",
    initial: "M",
    anchorAssetId: "eth",
    secsBeforeLive: 95,
    windows: [{ label: "10:05", picks: { btc: "down", eth: "up", sol: "up" } }],
  },
  {
    id: "e3",
    user: "hodler99",
    initial: "H",
    anchorAssetId: "sol",
    secsBeforeLive: 150,
    windows: [
      { label: "10:05", picks: { btc: "up", eth: "up", sol: "down" } },
      { label: "10:10", picks: { btc: "down", eth: "up", sol: "up" } },
      { label: "10:15", picks: { btc: "up", eth: "up", sol: "up" } },
    ],
  },
  {
    id: "e4",
    user: "alice.eth",
    initial: "A",
    anchorAssetId: "btc",
    secsBeforeLive: 205,
    windows: [{ label: "10:05", picks: { btc: "up", eth: "down", sol: "down" } }],
  },
];
