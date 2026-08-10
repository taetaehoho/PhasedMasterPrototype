# Phase coverage and parity matrix

This is the completeness ledger for the phased prototype. It connects each cumulative phase to its owning Components specimens, its customer-facing In Context proof, the shared scenario documentation it must reuse, and the states and viewports that must be reviewable before handoff.

Use this matrix with the [component specimen index](./component-index.md) for renderer-level ownership and the [route and state matrix](./route-state-matrix.md) for route gating. A phase is documentation-complete only when all three agree.

## Evidence standard

- **Components** proves the reusable component, its meaningful variants, and the product renderer behind it.
- **In Context** proves the component in the cumulative product at that phase, without future-phase leakage.
- **Shared scenarios** prove behavior that spans more than one phase or product vertical. These sections are not substitute mockups; they use the same shipping renderers and fixtures.
- Every Components review supports **Desktop**, **Responsive · 768px**, and **Mobile · 390px**. Phone-only overlays render as bottom sheets at 390px; 768px demonstrates the intermediate responsive composition.
- State controls, viewport controls, and copied review links must reproduce the same specimen. Customer-facing lifecycles and operational/provider failures remain distinct.

## Shared master coverage

- **Master Slip** covers Sports, Mentions/Culture, and Crypto without pretending they are composition-compatible. Cross-vertical additions preserve the existing draft and offer a separate slip; recovery covers stale/disconnected data, reconnecting, session expiry, unknown submission results with idempotent resolution, and all documented eligibility blocks.
- **Master My entries** covers submitted Sports, Mentions, and Crypto entries inside the current event/market context. One `entriesDomain`-backed workspace presents three accessible tabs and one visible panel while retaining each family's controls. It proves every documented market/composition, entry-level and pick-level outcomes, none/one/multiple entries, omitted/empty behavior, desktop rails, Sports/Crypto mobile tabs, and the Mention mobile activity flow. It is not the Portfolio detail overlay. See [My entries sidepanel scenario contract](./entries-scenarios.md).
- **Master Portfolio** covers lifecycle-complete-by-applicability Sports single/combo, Mentions, Crypto BTC/Multi, Culture, and Contest entries through the shipping Portfolio renderer. Sports includes pregame/live/pending/results, applicable push/void/correction/operations, and combo repricing/refund; Mentions and Culture include Scheduled/Live/Closed pending/Won/Lost/Invalidated-Refunded with Push `N/A`; Crypto BTC and Multi include Live/Settling/Won/Lost with Scheduled, Push, and entry-level Void `N/A`; Contests include Scheduled/Live/results pending/Won/Out of the money/Canceled-Refunded with Push and Void `N/A`. Every detail is paired with a desktop sidepanel and mobile bottom sheet contract.
- **Accessibility verification** covers live announcements, transcript changes, odds changes, focus entry/trapping/return, and reduced-motion alternatives. See [Accessibility verification](./accessibility-verification.md).
- **Visual regression** uses the same stateful review URLs at desktop, responsive 768px, and mobile 390px. See [Visual regression matrix](./visual-regression-matrix.md).

## All-phase coverage

| Phase | Product outcome | Components evidence | In Context evidence | Shared scenario evidence | Required state and viewport proof |
|---|---|---|---|---|---|
| 0 | Universal foundations | Tokens, typography, controls, tabs, cards, accordions, navigation, focus and disabled primitives | No customer product route; foundations only | Master Slip, My entries, and Portfolio scenarios, each using the same URL-backed domain-tab primitive and one visible panel with Coverage last | Focus, hover, selected, disabled, open/closed; Arrow/Home/End domain-tab behavior; state preservation across domains; shared cross-vertical lifecycle contracts; desktop rail/mobile tab-or-activity distinction; all three review widths |
| 1 | Denser Contest lobby | Streaks banner, featured contest card, contest directory row | Contest lobby and contest-detail destinations | Contest Portfolio behavior where applicable | Contest lifecycles, logged in/out, entered/not entered, completed/empty streak slots; all widths |
| 2 | Referral invite count in the account panel | Invite row and address-copy row | Existing account sidepanel | None | Positive count, zero/unavailable omission, default/copied address; desktop panel and responsive/mobile account treatment |
| 3 | Earnings-call Mentions vertical slice | Market card, detail header, scheduled odds chart, live transcript audio, outcome row, rules, related market, slip, Portfolio card and detail | Mentions discovery and earnings-call detail | Phase 0 Slip, My entries, and Portfolio contracts apply | Header specimen: Scheduled → Live → Closed; Resolved reuses the identical Closed header and remains distinct on outcomes and entries. Portfolio: Scheduled → Live → Closed/settlement pending → Won/Lost or Invalidated/Refunded; Push `N/A`. Single Yes/No and combo entries; phrase facts separate from Won/Lost; probability history appears only while scheduled, live swaps to transcript audio, and closed/resolved omit prediction charts; account, stake, price, submission and settlement states; desktop/768/mobile |
| 4 | NFL market launch | Discovery, matchup, scoreboard, stats, markets, lines, props/L5, lineups, slip/warnings, event entries, Portfolio cards/details | NFL lobby and event pages | Master Slip, My entries, Portfolio, and scoreboard scenarios | Pregame/live/final plus delayed, suspended, rescheduled, settlement pending, stat correction, no contest, forfeit, postponed and canceled; moneyline/spread/total/game-prop/player-prop/combo entry outcomes; expanded/collapsed and all widths |
| 5 | Home Lobby | Featured contest, Deposit Match, referral, tabbed PnL/Combo leaderboard contest and matchup discovery | New Home route using launched contest, Crypto, Mentions and NFL modules | Existing product contracts are reused | Logged in/out where personalized, both leaderboard conditions, selector states and cumulative content gating; all widths |
| 6 | Recent Winners | Matchup discovery; combo and single winner cards with Sports, Mentions and Crypto subfilters | One shared Recent Winners module on Home and Markets | Portfolio settlement semantics | Single/combo across Sports, Mentions and Crypto; launched-league filtering, browse-only before Social, no contest winners; all widths |
| 7 | Settings refresh | Profile, X connection, notifications, immutable/copyable fields and handle dialog | Existing Settings route and account/profile entry points | Shared form/control contracts | Linked/unlinked/connecting, saved/invalid, notification permission states, copied value; all widths |
| 8 | NHL launch | NHL scoreboard, market, prop/L5, lineups, slip integration and event-entry states | NHL discovery and event pages | Master Slip, Portfolio, and scoreboard scenarios | Even strength, power play, penalties, empty net, intermission, regular/playoff OT, shootout, final and exceptional event states; all widths |
| 9 | Following profiles and Community Picks | Follow control, Community Pick card and empty state | Community feed, public profile and Home social modules | Shared profile and slip-copy behavior | Follow/following, collapsed/expanded/copied, no reactions, empty recovery; logged in/out and all widths |
| 10 | NBA launch | NBA scoreboard, market, prop/L5, lineups, slip integration and event-entry states | NBA discovery and event pages | Master Slip, Portfolio, and scoreboard scenarios | Possession, shot clock, bonus, period breaks, halftime, OT/2OT, final and exceptional event states; all widths |
| 11 | Novel and culture markets | Binary and multi-outcome culture collection cards only | Culture discovery/detail reusing Phase 3 detail, outcome, rules, related-market, slip and shipping Portfolio renderers | Master Slip and Portfolio scenarios | Binary/multi-outcome selection; Portfolio Scheduled, Live, Closed/settlement pending, Won, Lost, and Invalidated/Refunded with Push `N/A`; compatible settlement and operational unavailability; all widths. Shared Phase 3 specimens are not duplicated |
| 12 | Search foundation | Search field, result types, aggregate entry point and empty recovery | Global search overlay and launched-content destinations | Search destination matrix | Default/focused/typeahead/query, keyboard highlight, recent/suggested/results/no results; all widths |
| 13 | Advanced search | Profile, team, player identity/injury, next matchup, available props, aggregate header/group/empty | Predictive search, player page and aggregate results | Search destination matrix | Follow/following, scheduled/recommended matchup, available/questionable/out, selected props, aggregate/empty; all widths |
| 14 | Popular players | Popular Player card and On a hot streak card | Both companion rails on Home and Markets | Shared player-prop renderers | Six highest-action lines and 4-of-last-5 streak context, default/selected, open-slate and empty/stale-safe behavior; all widths |
| 15 | Pick Back Up | Contest, crypto position, recently viewed matchup and logged-out alternative cards | Personalized Home section | Existing contest, Crypto and sports route contracts | Contest live/settled, position live/closed/won/lost, sports selected/unselected, logged-out recovery without fabricated activity; all widths |
| 16 | Final validation | No new component inventory | Complete cumulative prototype | All scenario documents | Route, state, analytics, accessibility, responsive, lifecycle, provider-failure and rollback evidence |

## Phase ownership notes

### Phase 0 — Universal foundations

- Owns reusable visual and interaction primitives plus the cross-vertical Slip, My entries, and Portfolio audit contracts, not customer-facing product routes.
- Establishes section-header rhythm, tabs, buttons, fields, cards, focus, keyboard, reduced-motion and responsive rules used by every later phase.
- Keeps later product fixtures inside the dedicated Slip, My entries, and Portfolio contract sections rather than the foundation-primitives inventory.

### Phase 1 — Contest lobby

- Owns the Streaks banner, featured contest variants and directory row density/lifecycle treatment.
- Keeps Contest as the default landing route until Home launches in Phase 5.
- Contest Portfolio entries are documented in the shared Portfolio contract; they are not relabelled as sports entries.

### Phase 2 — Referral count

- Extends the existing account panel; it does not create a new route or redesign Settings.
- A missing, zero or unavailable invite count is omitted rather than rendered as misleading status.
- Address-copy feedback must remain keyboard and screen-reader perceivable.

### Phase 3 — Mentions

- Owns the complete earnings-call slice, including live transcript audio and Portfolio lifecycle support.
- Customer lifecycle is **Scheduled → Live → Closed → Resolved**. Audio/feed/provider failure is **Temporarily unavailable**, not a fifth earnings-call lifecycle.
- Outcome variants independently cover live mentioned/not mentioned and resolved mentioned/not mentioned.
- Single-term and count-threshold Mention discovery belong to the wider Phase 11 taxonomy; Phase 3 discovery is multi-term earnings calls.

### Phase 4 — NFL

- Owns the shared sports foundations later specialized by NHL and NBA.
- Scoreboard exceptions explicitly drive market availability, slip behavior and Portfolio consequences.
- Mobile slips, matchup stats and Portfolio details use bottom sheets. Component previews must make those sheets visible without page scrolling.

### Phase 5 — Home

- Introduces the Home route and changes the default landing destination.
- Reuses launched contest, Crypto, Mentions and NFL components; it does not clone them into new Home-only renderers.
- Recent Winners, Social, NBA, Culture, Search, Popular Players and Pick Back Up remain hidden until their phases.

### Phase 6 — Recent Winners

- Owns one shared winner implementation used on both Home and Markets.
- Home and the all-Markets view demonstrate that implementation with Sports, Mentions, and Crypto winners rather than a single-league row.
- Contains settled market winners only. Contest winners remain in Contest surfaces.
- Documents the shared full-entry winner modal alongside the single and combo winner cards.
- Before Phase 9 it is browse-only and has no follow controls or public-profile destination.

### Phase 7 — Settings

- Is an existing-route refresh and may be implemented any time after foundations; Phase 7 is its cumulative-demo position.
- X linkage lives in the Profile card, shows the linked handle and photo, and has no unlink or unsupported inline photo editor in this prototype.

### Phase 8 — NHL

- Reuses the sports renderer while proving hockey-specific periods, power play, penalty, goalie, overtime and shootout semantics.
- NHL launch includes discovery, event, slip and Portfolio support together.

### Phase 9 — Social

- Launches Following profiles and Community Picks together.
- Reactions are intentionally absent. Copying a pick uses the shared slip contract and reports incompatibility there.
- Pick Back Up is later personalization and is not part of this phase.

### Phase 10 — NBA

- Reuses the sports renderer while proving basketball-specific possession, numeric timeouts, shot clock, bonus, fouls, period breaks and overtime.
- NBA launch includes discovery, event, slip and Portfolio support together.

### Phase 11 — Novel and culture

- Components documentation owns only the two net-new collection-card forms.
- In Context deliberately reuses Phase 3 detail, selection, rules, related-market, slip and Portfolio foundations with culture data.
- This reuse model is required parity, not missing Components-page coverage.

### Phase 12 — Search foundation

- Search is absent before this phase and indexes only launched content.
- Foundation covers the overlay, navigation, semantic result kinds, keyboard behavior and recovery.

### Phase 13 — Advanced search

- Adds predictive, profile, team, player and aggregate queries.
- Out/unavailable players and no-upcoming-game conditions explain the constraint and preserve useful recovery.

### Phase 14 — Popular players

- Owns two distinct companion rails: **Popular players** for the six highest-action open lines and **On a hot streak** for qualifying 4-of-last-5 form.
- Both use the same selectable player-prop renderer and destination contract as launched sports surfaces.
- Neither rail may show closed, unavailable or unlaunched-league inventory.

### Phase 15 — Pick Back Up

- Owns personalized recovery cards for contest, Crypto and recently viewed sports activity.
- Logged-out is an independently demonstrated state and never invents personal history.
- Community Picks stays in Phase 9.

### Phase 16 — Final

- Adds no new product components.
- Requires reconciled handoff documents and proof across the cumulative route/state matrix, all three viewport modes, accessibility, analytics, provider failure and rollback behavior.

## Audit rule

When a component or state is added to the prototype, update its owning row here, the renderer inventory in [component-index.md](./component-index.md), the route/state ownership in [route-state-matrix.md](./route-state-matrix.md), and the phase release gate in [acceptance-and-handoff.md](./acceptance-and-handoff.md) in the same change.
