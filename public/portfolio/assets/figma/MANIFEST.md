# Portfolio Figma Asset Manifest

Exports from Figma file `QvoOHwkiSnkg8nd7d2bW8L` (Portfolio), pulled 2026-07-10 via Figma MCP.
Per design-system rules, topic/contest identity is imagery (exported), never redrawn icons.

| Asset | Source node | Used for | Notes |
| --- | --- | --- | --- |
| `/assets/home/streaks-logo.svg` | User-supplied canonical Streaks wordmark | STREAKS wordmark on every Home, Portfolio, panel, and specimen surface | Single shared asset; never recreate as styled text or use the legacy Portfolio-local export |
| coins.svg | Icon Library `WkfB5rzPWodLK0nZtaqtxg` 1:5550 (Commerce / Coins, Fill=True) | Bonus-credits metric ("🪙 $250") on card + panel | UI icon (not topic imagery), stripped to path, filled `#F5F7FA`, 16px |
| coin-btc.png / coin-eth.png / coin-sol.png | cryptomarket prototype `src/assets/icons/` (standard brand coin marks) | Multi-parlay identity (overlapping coin cluster) on card + panel + resolved row | Brand coin icons. Per-asset line colors (co-movement chart): BTC `#FFAC00`, ETH `#00C5FF`, SOL `#C248FF` — NOT design-system tokens, per-asset identity |
| topic-bitcoin.svg | 4002:1516 (DS Topic Visual / Bitcoin) | BTC card + panel identity | 40px |
| topic-ulta.png | 4002:1568 static image fill | Ulta mentions market identity | 300px JPEG, rendered 40px radius 12 |
| topic-contest-nba.png | 4002:1594 (DS Topic Visual / Contest) | NBA contest badge | flat render of masked composite, 48px |
| topic-outcast.png | 4061:1150 (Prediction Card / Topic Visual) | Outcast contest badge | flat render, 48px |
| topic-xpersonality.png | crop of 4056:1034 | X Personality Showdown badge | 48px crop of card render |
| topic-btcguess.png | crop of 4046:1015 | BTC price-guess badge | 48px crop of card render |
| topic-matchup.png | 4002:1500 (Topic Visual / Matchup icon) | Streaks last-pick matchup icon | flat render 32px |
| arrow-right.svg | Icon / ArrowRight (4002:99), dark #0C0C0E | White (secondary) buttons | |
| arrow-right-light.svg | same geometry, fill #F5F7FA | Tertiary buttons | color variant of exact export |
| clock-counter-clockwise.svg | ClockCounterClockwise (4002:1165) | History button icon | |
| share-fat.svg | Icon Library / ShareNetwork (via 4002:1632) | Share buttons | |
| caret-down.svg | Icon / CaretDown (4002:1202) | Dropdown Filter / Trigger | |
| arrow-fat-up.svg | Icon Library / ArrowFatUp (4002:1553) | BTC leg direction | |
| checkfat-6.svg | CheckFat 6px (4002:1505) | Matchup check dot | inside 12px brand-active dot |
| void.svg | Icon Library `2UNbKSSmp2J1d4LZy6k81g` 1:4363 (`MinusCircle`, Fill=True) | Voided selection state on Portfolio cards and detail rows | Exact exported geometry, rendered 16px; fill uses warning `#FFB516` per review direction |
| footer-logomark.svg | I4002:1633;2768:141 (Union) | Footer logo mark | 36px |
| footer-logotype.svg | I4002:1633;2768:142 (logo) | Footer logotype | 80×21 |
| footer-x-avatar.svg | I4002:1633;2768:153 (Avatar Container) | Footer @longshot chip | 40px |
| btc-progress-dots.svg / streak-progress-dots.svg / btc-sparkline-ref.svg / pnl-chart-ref.svg / live-ring-outer.svg | 4002:1525 / 4002:1492 / 4002:1561 / 4002:1618 / 4002:1549 | measurement references only | dots/charts implemented in CSS/inline SVG per chart-content rules |

NEEDS DECISION: icon-library migration — UI icons outside this list still come from the
inline Phosphor-style path map in index.html (kept per user direction 2026-07-10).
Resolve from Icon Library https://www.figma.com/design/WkfB5rzPWodLK0nZtaqtxg/Icon-Library?node-id=1-6 (file key WkfB5rzPWodLK0nZtaqtxg; supersedes older key 2UNbKSSmp2J1d4LZy6k81g in design-system docs).

## Session additions (panels/rings/arrows)

| Asset | Source | Used for | Notes |
| --- | --- | --- | --- |
| arrow-right-light.svg | color variant of ArrowRight export (#F5F7FA) | tertiary buttons | derived asset — same geometry, light fill |
| arrow-thin-up.svg / arrow-thin-down.svg | 4002:2141 leg direction icons | panel leg rows | down = up flipped in source |
| caret-left.svg / caret-right.svg | Icon Library carets (via 4002:1909) | unused since panel-arrow removal — keep for future | |
| x-20.svg | Icon Library / X 20px (via 4002:3133) | panel close | |
| share-network.svg / share-fat.svg | ShareNetwork / ShareFat (via panel nodes) | panel CTAs | |
| gift.svg | Gift icon (via 4002:1942) | streak bonus note | **modified: fill recolored #BAF500 → #79F373 to match text/accent (user direction)** |
| panel-chart-line.svg | 4096:5843 (Chart Data) | settled BTC price chart in btc-guess/outcast panels | stroke #8F98A4 2px, transparent bg (export's #262626/#111215 backing rects stripped) |
| person-outcast-16.svg | 4096:5740 (Person) | neutral outcast entry marker in outcast panel rows | #F5F5F5 walking-person, bg rects + clip stripped |
| person-9-white.svg | derived from 4096:5740 | interior of the gold chart marker (12px circle) | same path, fill #0C0C0E (inverse) at 9px |
| greater-than.svg | 4096:6417 (GreaterThan, Icon Library) | matchup separator in X Personality rows | 12px, fill baked #AFB5C0 (reads as separator between pick + opponent) |
| scales.svg | 4096:6129 (Scales, Icon Library) | tiebreaker badge in X Personality rows | 12px, fill baked #FFFFFF, sits in a 16px #006D59 circle |
| live-ring.svg | 4002:3520 gradient ring | live-state highlight overlay (24px) | layered over solid 2px divider ring |
| live-ring-16.svg | 4002:2141 Ellipse (18-viewBox) | panel 16px leg states | solid #1A1B20 2px |
| topic-matchup.png / topic-*.png | see rows above; all re-exported at 3x via download_assets | | |
| topic-roster-nba.png | Contests file HTijZp227xX5ElRfOZHJjg node 2233:8980 (4x export, via the rostercontest prototype's badge-nba.png) | NBA Daily Roster card + panel identity | bg flood-filled transparent upstream |
| FootballHelmet.svg / FlagPennant.svg | Icon Library glyphs (via rostercontest prototype) | NFL / Golf roster topic tiles (.topictile) | **placeholder: no medallion export exists for these contests yet (NEEDS DECISION, matches rostercontest lobby)** |
