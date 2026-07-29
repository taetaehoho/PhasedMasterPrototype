# Markets prototype — icon/asset manifest

Source-of-truth order: Figma node `4002:307` (file `TBhwUGEjXYyiMgMuw246KV`) for this
page; Figma Icon Library for canonical icons; design-system-source prototype-kit for
approved exports. No hand-drawn app-UI icons.

## Approved Icon Library exports (copied from `chat/prototype-kit/assets/icons`)

| File | Component | Used for |
| --- | --- | --- |
| `Plus.svg` | Plus (Fill=False) | Add funds, reaction add |
| `X.svg` | X (Fill=False) | Remove window/leg, close |
| `Gear.svg` | Gear | (spare) |
| `Gif.svg` | Gif | Chat composer |
| `Smiley.svg` | Smiley | Chat composer |
| `PaperPlaneRight.svg` | PaperPlaneRight | Chat send |
| `CaretLeft.svg` | CaretLeft | (spare) |
| `List.svg` | List | Nav hamburger (responsive) |
| `TrendUp.svg`, `MoneyWavy.svg`, `SignOut.svg`, `PencilSimple.svg`, `BellRinging.svg` | — | Account menu / notifications (spare) |
| `longshot-logo.svg` | Design System logo `3068:1393` | Top nav logo |

## Authentic Figma exports from node `4002:307` (downloaded via Figma MCP asset URLs)

These are the real product-frame exports for this page. Each uses `fill="var(--fill-0, …)"`
so the baked fallback color matches Figma when rendered as `<img>`.

| File | Figma node | Fallback fill | Used for |
| --- | --- | --- | --- |
| `CaretDown.svg` | Icon / CaretDown `4001:1052` | `#8F98A4` | Dropdown triggers |
| `ShareFat.svg` | ShareFat `4003:1877` | `#F5F7FA` | Chart share button |
| `GearSix.svg` | GearSix `4001:1399` | `#AFB5C0` | Slip payout settings |
| `CoinsBonus.svg` | Icon Library / Coins / bonus credits `4001:1408` | `#F5F7FA` | Slip bonus-credits row |
| `ChangeArrow.svg` | Change arrow `4003:1863` | `#46FFDD` | Price ▲ change (up) |
| `TimeArrow.svg` | Time arrow `4003:983` | `#5A5F68` | Chart window direction marks |
| `coin-btc/eth/sol.png` | Filter icons `4003:964-966` | — | "Multi" asset-stack avatars |

## NEEDS DECISION

- `NEEDS DECISION: reconcile downloaded Figma exports (CaretDown, ShareFat, GearSix,
  CoinsBonus, ChangeArrow, TimeArrow, coin avatars) against a clean Icon Library export
  pass.` These are product-frame exports, not yet confirmed against the Icon Library.
- `NEEDS DECISION: asset line color tokens.` BTC/ETH/SOL chart line colors are
  untokenized (sampled from the Figma chart lines); see `src/data/assets.js`.
- Price-change arrow has only an up (green) export; the down state reuses the same
  authentic triangle path rotated 180° + market-down fill (rotation matches the
  source pattern used for chart time arrows).
