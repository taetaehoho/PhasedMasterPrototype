# Sports Markets design-system mapping

Sources used:

- Canonical foundations: `design-system-source/prototype-kit/tokens.css`
- Desktop deposited navigation: Design System Figma node `2768:135`
- Mobile logged-in navigation: Design System Figma node `3455:1832`
- Category filter group and bar: Design System Figma nodes `2307:400` and `2307:443`
- Primary button: Design System Figma node `2162:53`
- Value selector default and selected states: Design System Figma nodes `2169:133` and `2169:139`
- Cards: Design System card rules in `PATTERNS.md` (stroke-free exterior, tokenized surfaces, no decorative shadow)
- Desktop slip and mobile entry sheet: generic sheet/tray rules in `prototype-kit/components/sheet-tray.css`
- Team tricode chips: identity treatment from the Survivor prototypes
- Existing Markets lobby desktop structure: Markets Figma hero node `4207:96`
- Existing Markets lobby market-feed structure: Markets Figma node `4240:40941`

Product-specific behavior:

- The generic category-filter component allows independent subfilter selection. This prototype keeps NFL, NBA, and NHL single-select because one league slate is rendered at a time.
- NFL is the initial league rather than the generic component’s NBA example because the product brief starts with football while supporting all three leagues.
- The sports state preserves the existing Markets hierarchy: category filters, a two-column featured area, recent activity, and a full-width market feed. Sports merchandising replaces the content within those established lobby slots rather than replacing the lobby itself.
- The default Markets state shows the breadth of Crypto, Sports, Mentions, and More. Crypto and Sports are richer first-class drill-downs; Mentions and More use lighter filtered collections that preserve breadth without implying the same inventory depth.
- Sports league filters are contextual second-level controls and appear only after Sports is selected.
- The desktop entry is contextual. It appears only after a user selects a market or ready-made parlay; mobile uses the established bottom-sheet pattern.
- Generic market detail supports a single binary contract or a parent market containing 3, 4, 5, or 8 binary contracts. These contracts remain single-entry only: choosing another contract replaces the active trade rather than building a parlay.
- Sports matchup detail prioritizes team identity and records, followed by major markets, optional ready-made same-game parlays, highlighted player props, and a horizontally scrolling prop-category rail. The page itself scrolls; prop inventory never introduces a nested vertical scrollbar.
- Resolution rules and market context sit below the primary trading content and state whether Polymarket or Longshot resolves the market.

Documented exception:

- Team palette hex values are content/identity colors limited to team tricode chips. They are not used for Longshot controls, statuses, selections, surfaces, or typography.
- BTC, ETH, and SOL identity colors come from the existing Markets prototype asset registry. Crypto direction controls use the existing `market-up` and `market-down` design tokens.
- The live crypto hero is a direct port of the original Markets prototype’s `CryptoModule`, `LivePriceChart`, `MultiLiveEngine`, asset selector, time-window data, and responsive styles. Integration changes are limited to navigation and selection callbacks.
- The original crypto-plus-featured-mentions hero composition is preserved in the broad lobby. Sports merchandising follows it as a separate section so added category breadth does not alter the established crypto module.
- Sports matchup color bars and team chips use team identity colors only. Selection, action, status, and pricing states continue to use the canonical Longshot tokens.

No decorative card shadows, third-party icon packages, inline SVG UI icons, or unapproved UI-state colors are used. The directional gradients are the unchanged Up and Down hover treatments from the original Markets crypto chart.
