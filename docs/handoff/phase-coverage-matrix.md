# Phase coverage and parity matrix

This is the completeness ledger for the phased prototype. It connects each cumulative phase to its owning Components specimens, its customer-facing In Context proof, the shared scenario documentation it must reuse, and the states and viewports that must be reviewable before handoff.

Use this matrix with the [component specimen index](./component-index.md) for renderer-level ownership and the [route and state matrix](./route-state-matrix.md) for route gating. A phase is documentation-complete only when all three agree.

## Engineering status · Aug 11, 2026

- **Complete:** Phase 1 · Contest lobby UI refresh; Phase 2 · Referral invite count sidepanel card; Phase 8 · Settings UI refresh.
- **Ready for handoff:** Phase 3 · Earnings mentions; Phase 4 · Novel and culture markets; Phase 5 · Home Lobby.
- **WIP:** Phase 0 · Universal foundations; Phase 6 · NFL market launch; Phase 7 · Market lobby + Recent winners section; Phases 9–16.
- Every phase now carries an explicit status in the prototype control. No unmarked phase should be interpreted as complete or ready.

## Evidence standard

- **Components** proves the reusable component, its meaningful variants, and the product renderer behind it.
- **In Context** proves the component in the cumulative product at that phase, without future-phase leakage.
- **Shared scenarios** prove behavior that spans more than one phase or product vertical. They use shipping renderers and fixtures where those integrations exist and explicitly label any remaining local lifecycle audit, such as Crypto Portfolio coverage, rather than presenting it as shipping UI.
- Every Components review supports **Desktop**, **Responsive · 768px**, and **Mobile · 390px**. Phone-only overlays render as bottom sheets at 390px; 768px demonstrates the intermediate responsive composition.
- State controls, viewport controls, and copied review links must reproduce the same specimen. Phase 3 meets this reviewability standard: the outer toolbar mirrors header, outcome, slip, and Earnings Portfolio state while `componentState` restores the selected fixture at 768px/390px. Customer-facing lifecycles and operational/provider failures remain distinct.

## Shared master coverage

- **Master Slip** covers Sports, Mentions, Culture, and Crypto as four first-class tabs without pretending they are composition-compatible. Sports, Mentions, and Culture Ready examples start with one selection; Crypto restores the source two-window, six-leg, $50 fixture. Culture includes the baby-gender binary market and an awards multi-outcome event. Incompatible cross-market picks render together in the real slip, show **These picks can’t be combined**, and block submission until one is removed; recovery covers stale/disconnected data, reconnecting, session expiry, unknown submission results with idempotent resolution, and all documented eligibility blocks. Wallet-funding and recovery fixtures configure the shipping domain slips rather than documentation facsimiles.
- **Master My entries** covers submitted Sports, Mentions, Crypto, and Culture entries inside the current event/market context. One `entriesDomain`-backed workspace presents four accessible tabs and one visible panel while retaining each family's controls. It proves every documented market/composition, entry-level and pick-level outcome, a separate No entries state and unbounded positive entry counts, omitted/empty behavior, desktop rails, and each domain's mobile My entries tab. Mentions exposes five result choices—Upcoming, Live, Pending, Won, and Lost—so the submitted pre-call state is independently reviewable while the shipping card omits the redundant Upcoming badge. It is not the Portfolio detail overlay. See [My entries sidepanel scenario contract](./entries-scenarios.md).
- **Master Portfolio** covers Sports, Mentions, Crypto, Culture, and Contest entries. Crypto proves single-window and multi-window Active, Settling, Won, Lost, and Voided states; supported Active/terminal examples use shipping BTC/multi-window fixtures with live and settled graphs, while the remaining lifecycle gaps are labelled local audits. Culture uses shipping binary Open/Resolved and multi-outcome Open/Resolved fixtures with optional unknown timing and factual Yes/No outcomes. Its shared viewport control renders true 1200px desktop, 768px responsive, and 390px mobile product widths; Desktop and Responsive retain the sidepanel, while Mobile alone uses the bottom sheet.
- **Accessibility verification** covers live announcements, transcript changes, odds changes, focus entry/trapping/return, and reduced-motion alternatives. See [Accessibility verification](./accessibility-verification.md).
- **Visual regression** uses the same stateful review URLs at desktop, responsive 768px, and mobile 390px. See [Visual regression matrix](./visual-regression-matrix.md).

## All-phase coverage

| Phase | Product outcome | Components evidence | In Context evidence | Shared scenario evidence | Required state and viewport proof |
|---|---|---|---|---|---|
| 0 | Universal foundations | Tokens, typography, controls, tabs, cards, accordions, navigation, focus and disabled primitives | No customer product route; foundations only | Master Slip, My entries, and Portfolio scenarios, each using the same URL-backed domain-tab primitive and one visible panel with Coverage last | Focus, hover, selected, disabled, open/closed; Arrow/Home/End domain-tab behavior; state preservation across domains; cross-market conflict resolution; desktop rail/mobile tab-or-activity distinction; all three review widths |
| 1 | Denser Contest lobby | Streaks banner, featured contest card, contest directory row | Contest lobby and contest-detail destinations | Contest Portfolio behavior where applicable | Contest lifecycles, logged in/out, entered/not entered, completed/empty streak slots; all widths |
| 2 | Referral invite count in the account panel | Invite row and address-copy row | Existing account sidepanel | None | Positive count, zero/unavailable omission, default/copied address; desktop panel and responsive/mobile account treatment |
| 3 | Earnings-call Mentions vertical slice | Market card, detail header, scheduled odds chart, live audio, outcome row, rules, related market, slip, Portfolio card and detail | Mentions discovery and earnings-call detail | Phase 0 Slip, My entries, and Portfolio contracts apply | Product lifecycle Scheduled → Live → Closed → Resolved; header specimen Pre-call/Live/Post-call; phrase facts separate from Won/Lost; probability history appears only while scheduled, live swaps to audio, and closed/resolved omit prediction charts; mirrored URL-backed controls expose the same states at 768px and 390px |
| 4 | Novel and culture markets | Binary and multi-outcome Culture collection cards only | Wider Mention and Culture discovery/detail, persistent event entries, and shipping Portfolio fixtures; the settled Culture winner fixture is prepared for Phase 7 | Master Slip and Portfolio scenarios | Optional timing; Open/Resolved in every cumulative phase at or after 4; one-or-more independent selections; factual Yes/No settlement; binary/multi Open+Resolved Portfolio; all widths |
| 5 | Home Lobby | Featured contest, Deposit Match, referral, and tabbed PnL/Combo leaderboard contest | New Home route using launched Contest, Crypto, Mentions, and Culture modules; no NFL inventory | Existing product contracts are reused | Logged in/out where personalized, both leaderboard conditions, selector states and cumulative content gating; all widths |
| 6 | NFL market launch | Discovery, matchup, scoreboard, stats, markets, lines, props/L5, lineups, slip/warnings, event entries, Portfolio cards/details, and NFL additions to Home | NFL lobby and event pages plus compact NFL matchup/combo modules on the existing Home | Master Slip, My entries, Portfolio, and scoreboard scenarios | Pregame/live/final plus delayed, suspended, rescheduled, settlement pending, stat correction, no contest, forfeit, postponed and canceled; moneyline/spread/total/game-prop/player-prop/combo entry outcomes; expanded/collapsed and all widths |
| 7 | Recent Winners | Combo and single winner cards; winner modal; Sports, Mentions, Crypto, and Culture subfilters | One shared Recent Winners module on Home and Markets, including the launched Culture winner fixture; the combined lobby reuses Phase 6 matchup discovery in context | Crypto timed-window selection semantics; settled My Entries/Portfolio sports-leg rows | Single/combo across launched market categories; top multiplier/payout; detailed scrollable Sports results; launched-league filtering, browse-only before Social, no contest winners; all widths |
| 8 | Settings refresh | Profile, X connection, notifications, immutable/copyable fields and handle dialog | Existing Settings route and account/profile entry points | Shared form/control contracts | Linked/unlinked/connecting, saved/invalid, notification permission states, copied value; all widths |
| 9 | NHL launch | NHL scoreboard, market, prop/L5, lineups, slip integration and event-entry states | NHL discovery and event pages | Master Slip, Portfolio, and scoreboard scenarios | Even strength, power play, penalties, empty net, intermission, regular/playoff OT, shootout, final and exceptional event states; all widths |
| 10 | Following profiles and Community Picks | Follow control, Community Pick card and empty state | Community feed, public profile and Home social modules | Shared profile and slip-copy behavior | Follow/following, collapsed/expanded/copied, no reactions, empty recovery; logged in/out and all widths |
| 11 | NBA launch | NBA scoreboard, market, prop/L5, lineups, slip integration and event-entry states | NBA discovery and event pages | Master Slip, Portfolio, and scoreboard scenarios | Possession, shot clock, bonus, period breaks, halftime, OT/2OT, final and exceptional event states; all widths |
| 12 | Search foundation | Search field, four-item recent history, complete suggested/league/contest/market/topic inventories, keyboard focus and recovery | Global search overlay and launched-content destinations, including binary Bieber and multi-outcome awards Culture results | Search destination matrix | Default/focused/query, keyboard focus, recent/suggested/results/no results; all widths |
| 13 | Advanced search | Predictive completion, complete profile and aggregate-query inventories, player/team rows and recovery, player identity/injury, next matchup, available props, aggregate header/group/empty | Predictive search, player page and aggregate results | Search destination matrix | Completion, follow/following, scheduled/recommended matchup, available/questionable/out, selected props, aggregate/empty; all widths |
| 14 | Popular players | Popular Player card and On a hot streak card | Both companion rails on Home and Markets | Shared player-prop renderers | Six highest-action lines and 4-of-last-5 streak context, default/selected, open-slate and empty/stale-safe behavior; all widths |
| 15 | Pick Back Up | Contest, crypto position, recently viewed matchup and logged-out alternative cards | Personalized Home section | Existing contest, Crypto and sports route contracts | Contest live/settled, position live/closed/won/lost, sports selected/unselected, logged-out recovery without fabricated activity; all widths |
| 16 | Final validation | Release-readiness audit surface; no new customer-facing inventory | Complete cumulative prototype | All scenario documents | Route, state, analytics, accessibility, responsive, lifecycle, provider-failure and rollback evidence |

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

- Owns the complete earnings-call slice, including live audio and Portfolio lifecycle support.
- Customer lifecycle is **Scheduled → Live → Closed → Resolved**. Audio/feed/provider failure is **Temporarily unavailable**, not a fifth earnings-call lifecycle.
- The isolated header specimen groups that lifecycle into **Pre-call**, **Live**, and **Post-call** because Closed and Resolved have identical header anatomy; outcome and in-context demos keep all four states.
- Desktop exposes the component lifecycle controls in the specimen. Responsive/mobile mirrors framed controls in the outer toolbar and restores the selected state from the copied URL.
- Outcome variants independently cover live mentioned/not mentioned and resolved mentioned/not mentioned.
- Single-term Mention discovery belongs to the wider Phase 4 taxonomy; Phase 3 discovery is multi-term earnings calls. Count-threshold Mention markets are unsupported.

### Phase 4 — Novel and culture

- Components documentation owns only the two net-new collection-card compositions. Their binary Yes/No and multi-outcome quick-pick controls reuse `OutcomeSelectorButton`; the card-open target and each outcome remain separate keyboard controls, and activating an outcome opens detail with that exact side selected.
- In Context deliberately reuses the shared detail, selection, rules, related-market and slip foundations with Culture data; film guidance says **Select Yes or No for any film. You can make multiple picks.** The **Selection artwork** review control compares supplied thumbnails with the text-only baseline without changing behavior.
- Unknown Culture event timing is omitted, while factual resolved dates remain available after confirmation. Submitted Culture selections persist into the event detail's **My entries** rail.
- The Open/Resolved state control applies in Phase 4 and every later cumulative phase. Four shipping Portfolio fixtures cover binary and multi-outcome Open/Resolved.
- The settled Culture winner fixture belongs to the Phase 4 data set but first appears in customer UI when the shared Recent Winners feed launches in Phase 7.
- This reuse model is required parity, not missing Components-page coverage.

### Phase 5 — Home

- Introduces the Home route and changes the default landing destination.
- Reuses launched Contest, Crypto, Mentions, and Culture components; it does not clone them into new Home-only renderers or expose NFL before its launch.
- Recent Winners, NFL, Social, NBA, Search, Popular Players and Pick Back Up remain hidden until their phases.

### Phase 6 — NFL

- Owns the shared sports foundations later specialized by NHL and NBA.
- Scoreboard exceptions explicitly drive market availability, slip behavior and Portfolio consequences.
- Mobile slips, matchup stats and Portfolio details use bottom sheets. Component previews must make those sheets visible without page scrolling.
- Adds compact NFL matchup and combo modules to the already-launched Home without creating Home-only sports renderers.

### Phase 7 — Recent Winners

- Owns one shared winner implementation used on both Home and Markets.
- Home and the all-Markets view demonstrate that implementation with Sports, Mentions, Crypto, and the launched Culture winner rather than a single-league row.
- Contains settled market winners only. Contest winners remain in Contest surfaces.
- Keeps Matchup discovery, Combo winner card, Single winner card, and Winner detail modal as the four component tabs. Sports, Mentions, Crypto, and Culture are `winnerCategory` subfilters on the winner specimens.
- Documents the shipping full-entry modal: concise result title, top Multiplier/Payout summary, transparent 44px X target, no duplicate bottom payout, and a scrollable sports-leg list shared with settled My Entries/Portfolio. Every Sports leg retains identity, market, selected line, win mark, and recorded result; Crypto retains direction and time-window copy.
- Before Phase 10 it is browse-only and has no follow controls or public-profile destination.

### Phase 8 — Settings

- Is an existing-route refresh and may be implemented any time after foundations; Phase 8 is its cumulative-demo position.
- X linkage lives in the Profile card, shows the linked handle and photo, and has no unlink or unsupported inline photo editor in this prototype.

### Phase 9 — NHL

- Reuses the sports renderer while proving hockey-specific periods, power play, penalty, goalie, overtime and shootout semantics.
- NHL launch includes discovery, event, slip and Portfolio support together.

### Phase 10 — Social

- Launches Following profiles and Community Picks together.
- Reactions are included on Community Pick cards, including the explicit no-reactions state. Copying a pick uses the shared slip contract and reports incompatibility there.
- Pick Back Up is later personalization and is not part of this phase.

### Phase 11 — NBA

- Reuses the sports renderer while proving basketball-specific possession, numeric timeouts, shot clock, bonus, fouls, period breaks and overtime.
- NBA launch includes discovery, event, slip and Portfolio support together.

### Phase 12 — Search foundation

- Search is absent before this phase and indexes only launched content.
- Foundation covers the overlay, navigation, semantic result kinds, the persisted four-item recent-search limit, keyboard behavior and recovery.
- Component documentation shows every indexed league, contest, market and topic result, including the binary Bieber and multi-outcome awards Culture destinations, plus the full suggested mix and suggestions after recent-item suppression.

### Phase 13 — Advanced search

- Adds predictive, profile, team, player and aggregate queries.
- Out/unavailable players and no-upcoming-game conditions explain the constraint and preserve useful recovery.
- Component documentation shows every indexed profile and every supported aggregate query, plus available/questionable/out player rows and both unavailable-player and no-game recovery.

### Phase 14 — Popular players

- Owns two distinct companion rails: **Popular players** for the six highest-action open lines and **On a hot streak** for qualifying 4-of-last-5 form.
- Both use the same selectable player-prop renderer and destination contract as launched sports surfaces.
- Neither rail may show closed, unavailable or unlaunched-league inventory.

### Phase 15 — Pick Back Up

- Owns personalized recovery cards for contest, Crypto and recently viewed sports activity.
- Logged-out is an independently demonstrated state and never invents personal history.
- Community Picks stays in Phase 10.

### Phase 16 — Final

- Adds no new product components.
- `section=components` renders the release-readiness audit used to organize proof across the cumulative route/state matrix, all three viewport modes, accessibility, analytics, provider failure and rollback behavior.

## Audit rule

When a component or state is added to the prototype, update its owning row here, the renderer inventory in [component-index.md](./component-index.md), the route/state ownership in [route-state-matrix.md](./route-state-matrix.md), and the phase release gate in [acceptance-and-handoff.md](./acceptance-and-handoff.md) in the same change.
