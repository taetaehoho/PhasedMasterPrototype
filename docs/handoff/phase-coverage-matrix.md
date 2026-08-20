# Phase coverage and parity matrix

This is the completeness ledger for the phased prototype. It connects each cumulative phase to its owning Components specimens, its customer-facing In Context proof, the shared scenario documentation it must reuse, and the states and viewports that must be reviewable before handoff.

Use this matrix with the [component specimen index](./component-index.md) for renderer-level ownership and the [route and state matrix](./route-state-matrix.md) for route gating. A phase is documentation-complete only when all three agree.

## Engineering status · Aug 19, 2026

- **Complete:** Phase 1 · Contest lobby UI refresh; Phase 2 · Referral invite count sidepanel card; Phase 3 · Earnings mentions; Phase 4 · Novel and culture markets; Phase 5 · Home Lobby; Phase 8 · Settings UI refresh.
- **Ready for handoff:** Phase 6 · NFL market launch; Phase 9 · Transaction history; Phase 10 · Following profiles and Community Picks.
- **Ready for handoff:** Phase 7 · Market lobby + Recent winners section. Product scope and implementation contracts are resolved for engineering intake; saved visual and named assistive-technology evidence remain downstream production-release gates and are not claimed complete.
- **WIP:** Phase 0 · Universal foundations; Phases 11–19.
- Every phase now carries an explicit status in the prototype control. No unmarked phase should be interpreted as complete or ready.

## Evidence standard

- **Components** proves the reusable component, its meaningful variants, and the product renderer behind it.
- **In Context** proves the component in the cumulative product at that phase, without future-phase leakage.
- **Shared scenarios** prove behavior that spans more than one phase or product vertical. They use shipping renderers and fixtures where those integrations exist and explicitly label any remaining local lifecycle audit, such as Crypto Portfolio coverage, rather than presenting it as shipping UI.
- Every Components review supports **Desktop**, **Responsive · 768px**, and **Mobile · 390px**. Phone-only overlays render as bottom sheets at 390px; 768px demonstrates the intermediate responsive composition.
- State controls, viewport controls, and copied review links must reproduce the same specimen. Phase 3 meets this reviewability standard: the outer toolbar mirrors header, outcome, slip, and Earnings Portfolio state while `componentState` restores the selected fixture at 768px/390px. Customer-facing lifecycles and operational/provider failures remain distinct.

## Shared master coverage

- **Master Slip** uses one five-tab `#slip-workspace` for Core, Conflicts, Recovery, Eligibility, and Funding. All five outer panels remain mounted behind native `hidden` states; `#slip-states` continues to select Conflicts. Inside Core, Sports, Mentions, Culture, and Crypto remain four first-class domain tabs without pretending they are composition-compatible, and all four specimens stay mounted across domain changes. Sports, Mentions, and Culture Ready examples start with one selection; Crypto restores the source two-window, six-leg, $50 fixture. Culture includes the baby-gender binary market and an awards multi-outcome event. Incompatible cross-market picks render together in the real slip, show **These picks can’t be combined**, and block submission until one is removed; the shared warning begins 8px below the final pick across embedded, drawer, and mobile-sheet presentations. Recovery covers stale/disconnected data, reconnecting, session expiry, unknown submission results with idempotent resolution, and all documented eligibility blocks. Wallet-funding and recovery fixtures configure the shipping domain slips rather than documentation facsimiles. Warnings and domain language are section 02, and Coverage is the final section 03.
- **Master My entries** covers submitted Sports, Mentions, Crypto, and Culture entries inside the current event/market context. One `entriesDomain`-backed workspace presents four accessible tabs and one visible panel while retaining each family's controls. It proves every documented market/composition, entry-level and pick-level outcome, a separate No entries state and unbounded positive entry counts, omitted/empty behavior, desktop rails, and each domain's mobile My entries tab. Mentions exposes five result choices—Upcoming, Live, Pending, Won, and Lost—so the submitted pre-call state is independently reviewable while the shipping card omits the redundant Upcoming badge. It is not the Portfolio detail overlay. See [My entries sidepanel scenario contract](./entries-scenarios.md).
- **Portfolio scenarios** preserves Sports, Mentions, Crypto, Culture, Contest, and Streak evidence in six category tabs, with Sports first/default and no synthetic reference tab. The registry retains exactly 92 live scenarios—67 retained originals after approved retirement `PORT-D007` plus 25 additions—and the workspace does not replace category-owned terminology, evidence, actions, or provenance. Mentions derives reviewer composition from its canonical count: one pick is Single and 2–9 are Multiple, with lifecycle preserved or explicitly canonicalized before rendering while protected registry identities/ranges remain unchanged. Crypto proves Active, Settling, Won, Lost, and Voided under both protected review keys while identifying the actual one-asset/eight-window and three-asset/two-window shipping shapes; unsupported shipping lifecycle gaps are labelled local audits. Culture/general proves standalone, binary, and multi-outcome Active/Won/Lost/Void entry controls while retaining Open/Resolved Yes/No as factual market evidence. Contests prove complete **1 entry**/**Multiple entries** Entry shapes across Scheduled/Live/Won/Lost, with Out of money classified as Lost. Culture Void is implemented; Contest Void remains Decision required; PORT-D005 remains open; a Streak voided pick remains Active. Its shared viewport control defaults to **Desktop + mobile** for every category, stacking the fluid full-width desktop card/sidepanel first and the 390px mobile card/bottom-sheet below; focused full-width Desktop, Responsive · 768px, and Mobile · 390px modes remain.
- **Accessibility verification** covers live announcements, transcript changes, odds changes, focus entry/trapping/return, and reduced-motion alternatives. See [Accessibility verification](./accessibility-verification.md).
- **Visual regression** uses the same stateful review URLs at desktop, responsive 768px, and mobile 390px. See [Visual regression matrix](./visual-regression-matrix.md).

## All-phase coverage

| Phase | Product outcome | Components evidence | In Context evidence | Shared scenario evidence | Required state and viewport proof |
|---|---|---|---|---|---|
| 0 | Universal foundations | Tokens, typography, universal `SectionHeader`, controls, tabs, cards, accordions, navigation, focus and disabled primitives | No customer product route; foundations only | Master Slip, My entries, and Portfolio scenarios, each using the same URL-backed domain-tab primitive and one visible panel with Coverage last | Section header title/support/action at desktop, 768px, and 390px with the action pinned right; focus, hover, selected, disabled, open/closed; Arrow/Home/End domain-tab behavior; state preservation across domains; cross-market conflict resolution; desktop rail/mobile tab-or-activity distinction; all three review widths |
| 1 | Denser Contest lobby | Streaks banner, featured contest card, contest directory row | Contest lobby and contest-detail destinations | Contest Portfolio behavior where applicable | Contest lifecycles, logged in/out, entered/not entered, completed/empty streak slots; all widths |
| 2 | Referral invite count in the account panel | Invite row and address-copy row | Existing account sidepanel | None | Positive count, zero/unavailable omission, default/copied address; desktop panel and responsive/mobile account treatment |
| 3 | Earnings-call Mentions vertical slice | Market card, detail header, scheduled odds chart, live audio, outcome row, rules, related market, slip, Portfolio card and detail | Mentions discovery and earnings-call detail | Phase 0 Slip, My entries, and Portfolio contracts apply | Product lifecycle Scheduled → Live → Closed → Resolved; header specimen Pre-call/Live/Post-call; phrase facts separate from Won/Lost; probability history appears only while scheduled, live swaps to audio, and closed/resolved omit prediction charts; mirrored URL-backed controls expose the same states at 768px and 390px |
| 4 | Novel and culture markets | Binary and multi-outcome Culture collection cards only | Wider Mention and Culture discovery/detail, persistent event entries, and shipping Portfolio fixtures; the settled Culture winner fixture is prepared for Phase 7 | Master Slip and Portfolio scenarios | Optional timing; source markets remain Open/Resolved in every cumulative phase at or after 4; one-or-more independent selections; factual Yes/No settlement; Portfolio entry controls are Active/Won/Lost for standalone, binary, and multi-outcome shapes; all widths |
| 5 | Home Lobby | Featured contest, Deposit Match, referral, and tabbed PnL/Combo leaderboard contest | New Home route using launched Contest, Crypto, Mentions, and Culture modules; no NFL inventory | Existing product contracts are reused | Logged in/out where personalized, both leaderboard conditions, selector states and cumulative content gating; all widths |
| 6 | NFL market launch | Discovery, matchup, scoreboard, stats, markets, lines, props/L5, lineups, slip/warnings, event entries, Portfolio cards/details, and NFL additions to Home | NFL lobby and event pages plus compact NFL matchup/combo modules on the existing Home | Master Slip, My entries, Portfolio, and scoreboard scenarios | Pregame/live/final plus delayed, suspended, rescheduled, settlement pending, stat correction, no contest, postponed and canceled; moneyline/spread/total/game-prop/player-prop/combo entry outcomes; expanded/collapsed and all widths |
| 7 | Market lobby + Recent Winners | Winner card, winner modal, and analytics; Market/Contest card families with dependent review controls | One shared Recent Winners presentation on Home and Markets; market lobbies remain market-only, Home may include one contest winner, and the combined lobby reuses Phase 6 matchup discovery in context | Crypto timed-window semantics; settled My Entries/Portfolio sports-leg rows; contest-format contracts | Market Single/Combo across launched categories; Contest Roster/Survivor/Classic lineups/Crypto Twitter/Crypto Dailies; BTC/ETH/SOL/Multi-asset; Culture Yes / No and Multi-selection; top multiplier/payout; detailed scrollable Sports results; launched-league filtering and all widths |
| 8 | Settings refresh | Profile, X connection, notifications, immutable/copyable fields and handle dialog | Existing Settings route and account/profile entry points | Shared form/control contracts | Linked/unlinked/connecting, saved/invalid, notification permission states, copied value; all widths |
| 9 | Transaction history | Seven cards: Type filter; Ledger row with Transfers/Credits/Markets/Contests subtypes; Date group; Transaction details; Empty state • guidance; Loading state; Error recovery | Signed-in Transaction history page opened from the Account panel | [Transaction history contract](./transaction-history.md) | All/Deposits/Withdrawals/Credits/Markets/Contests; Completed/Pending/Failed/Expired/Entered/Won; separate entry and payout rows; USDC versus Credits unit clarity; all detail variants and states at all widths |
| 10 | Following profiles and Community Picks — Ready for handoff | Profile follow control, Social connections dialog, Community Pick card, and new-follower notification | Mixed Sports/Crypto/Mentions/Culture community feed, public profile, Home social modules, and Phase 10 account Notifications tab | Shared profile, connection, and account-notification components; compact domain-aware pick-copy behavior, 15-minute Crypto minimum, and eligibility-aware replacement transition | Public/own profile × Followers/Following × populated/0 Followers/0 Following; Follow/Following/Follow back, tab keyboard behavior, close/reopen and scroll; new follower row routes to the follower’s Portfolio; collapsed/expanded/copied, no reactions, unavailable replacement; live both-zero totals suppress the empty counter pair without a separate demo control; zero eligible entries suppress the section; logged in/out, reduced motion, and all widths; 390px card Follow moves to the linked profile |
| 11 | Search foundation | Representative input, overlay, recent, league/event/topic, lifecycle/alias, keyboard and recovery specimens plus the complete generated Phase 11 coverage audit | Global search overlay and launched NFL/historical destinations, including specific contest states and Culture parent-market aliases | Search destination matrix and search coverage contract | Default/focused/query; shipping open/live/settled plus explicitly labelled illustrative resolved/unavailable treatments; alias match; visible full-row keyboard active descendant with multi-result traversal; no results; all widths |
| 12 | Trending markets | Shared three-card ranked mixed-domain market rail and focused-search result section | Home, Markets lobby, and empty-query focused Search | `TRENDING_MARKETS`, shared market-card destinations, and canonical Search results | Top three of the phase- and lifecycle-eligible Sports, Crypto, Mentions, and Culture source; stable rank, valid destinations, no duplicates or unavailable inventory; all widths |
| 13 | Culture and Mentions activity | Shared Activity / Chat tab panel | Culture and Mention market-detail support rail; mobile Chat section | Public profile identity, single/combo entry fixtures, market outcomes, and message fixtures | Activity first, Chat second, one visible tabpanel, keyboard tabs; singles show one exact outcome/side; combos show derived pick count/multiplier and every outcome/side inline; relative time, public-only data, signed in/out, all widths |
| 14 | NHL launch | NHL scoreboard, market, prop/L5, lineups, slip integration and event-entry states | NHL discovery, event pages, and cumulative Search inventory | Master Slip, Portfolio, scoreboard, and Search scenarios | Even strength, power play, penalties, empty net, intermission, regular/playoff OT, shootout, final and exceptional event states; all widths |
| 15 | NBA launch | NBA scoreboard, market, prop/L5, lineups, slip integration and event-entry states | NBA discovery, event pages, and cumulative Search inventory | Master Slip, Portfolio, scoreboard, and Search scenarios | Possession, shot clock, bonus, period breaks, halftime, OT/2OT, final and exceptional event states; all widths |
| 16 | Advanced search | Representative predictive, team/player/profile/concept, dynamic recent, recovery, player destination and aggregate destination specimens plus the cumulative generated Phase 16 coverage audit | Predictive search, ambiguity handling, player page and aggregate results | Search destination matrix and search coverage contract | Completion, scheduled/ambiguous/no-game teams, follow/following, available/questionable/out, selected props, aggregate/empty; all widths |
| 17 | Popular players | Popular Player card and On a hot streak card | Both companion rails on Home and Markets | Shared player-prop renderers | Six highest-action lines and 4-of-last-5 streak context, default/selected, open-slate and empty/stale-safe behavior; all widths |
| 18 | Your updates | Shared update card; Action, Live delta, Boundary, Multi-entry, Result, and Achievement variants; contract and scenario-matrix specimens | Personalized Home change digest with one primary and at most two supporting stories | Namespaced Your updates registry plus existing contest, Crypto, sports, Streaks, leaderboard, and Activity destinations | Extensible canonical scenario registry; action due → live risk/delta → result → achievement → reminder, with critical truth escalation; one story per object; dedupe/supersession; projected/realized clarity; logged-out and no-meaningful-change behavior; all widths |
| 19 | Final validation | Release-readiness audit surface; no new customer-facing inventory | Complete cumulative prototype | All scenario documents | Route, state, analytics, accessibility, responsive, lifecycle, provider-failure and rollback evidence |
| 20 | Completed contest nudge | Post-submission Contest and Crypto Dailies cross-sell reference | Review-only appendix outside the cumulative product route order | Existing navigation, card, and demo-control components | Ready for handoff; explicitly non-cumulative and excluded from Final |

## Phase ownership notes

### Phase 0 — Universal foundations

- Owns reusable visual and interaction primitives plus the cross-vertical Slip, My entries, and Portfolio audit contracts, not customer-facing product routes.
- Establishes section-header rhythm, tabs, buttons, fields, cards, focus, keyboard, reduced-motion and responsive rules used by every later phase.
- Establishes a universal 32px mobile content-to-footer gap for every standard customer page shell; route-specific 24px or 120px endings are drift.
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
- In Context deliberately reuses the shared detail, selection, rules, related-market and slip foundations with Culture data; film guidance says **Select Yes or No for any film. You can make multiple picks.** The **Selection artwork** review control compares bespoke per-outcome images with the text-only baseline without changing behavior. Market-level art does not repeat in outcome rows.
- Unknown Culture event timing is omitted, while factual resolved dates remain available after confirmation. Submitted Culture selections persist into the event detail's **My entries** rail.
- The Open/Resolved state control applies to Phase 4 source markets and factual outcome evidence in every later cumulative phase. Portfolio does not reuse that generic result control: standalone, binary, and multi-outcome entries expose Active/Won/Lost, with the two protected generic `*-resolved` IDs retained as Won fixtures. Culture Void is implemented.
- The settled Culture winner fixture belongs to the Phase 4 data set but first appears in customer UI when the shared Recent Winners feed launches in Phase 7.
- This reuse model is required parity, not missing Components-page coverage.

### Phase 5 — Home

- Introduces the Home route and changes the default landing destination.
- Reuses launched Contest, Crypto, Mentions, and Culture components; it does not clone them into new Home-only renderers or expose NFL before its launch.
- Recent Winners, NFL, Social, NBA, Search, Popular Players and Your updates remain hidden until their phases.

### Phase 6 — NFL

- Owns the shared sports foundations later specialized by NHL and NBA.
- **Ready for handoff and authoritative for NFL Portfolio.** Phase 0 mirrors the Phase 6 Single/Combo catalogue, customer labels, fixture mappings, operational outcomes, and Combo composition rules. Phase 0 may retain explicitly labelled supplemental regression scenarios, but they cannot redefine the Phase 6 NFL contract or inherit its readiness claim.
- Scoreboard exceptions explicitly drive market availability, slip behavior and Portfolio consequences.
- Mobile slips, matchup stats and Portfolio details use bottom sheets. Component previews must make those sheets visible without page scrolling.
- Adds compact NFL matchup and combo modules to the already-launched Home without creating Home-only sports renderers.

### Phase 7 — Recent Winners

- Owns one shared winner implementation used on both Home and Markets.
- Home and the all-Markets view demonstrate the shared implementation with representative three-card feeds assembled from Sports, Mentions, Crypto, and launched Culture fixtures. The categories are covered across customer fixtures and the complete Phase 7 catalogue; no customer row must show all four simultaneously.
- Market lobbies contain settled market winners only; Home may include one representative contest winner using the shared presentation.
- Keeps Winner card, Section preview, Winner detail modal, and Analytics & metrics as the four component tabs. Winner card owns Market/Contest family controls; dependent rows cover market entry/type formats and the five supported contest types.
- Customer-facing Home and Markets sections render at most three winners; Section preview alone carries the complete review-only category inventory.
- Documents the shipping full-entry modal: concise result title, top Multiplier/Payout summary, transparent 44px X target, no duplicate bottom payout, and a scrollable sports-leg list shared with settled My Entries/Portfolio. Every Sports leg retains identity, market, selected line, win mark, and recorded result; Crypto retains direction and time-window copy.
- Before Phase 10 it is browse-only and has no follow controls or public-profile destination. Phase 10 enables the winner-identity link to the public Portfolio surface.

### Phase 8 — Settings

- Is an existing-route refresh and may be implemented any time after foundations; Phase 8 is its cumulative-demo position.
- X linkage lives in the Profile card, shows the linked handle and photo, and has no unlink or unsupported inline photo editor in this prototype.

### Phase 9 — Transaction history

- Adds a signed-in account ledger between Settings and the NHL launch without changing the primary navigation.
- Uses **Credits** and the stacked-coin icon; USDC and Credits remain separate units.
- Includes transfer and Credits lifecycle states, responsive row details, filter-specific empty states, loading, and retry recovery.
- Ordinary Credits use remains entry/Portfolio activity. See [Transaction history contract](./transaction-history.md).

### Phase 10 — Social

- Launches Following profiles and Community Picks together.
- Community Picks includes Sports, Crypto, Mentions, and Culture entries with compact one-line descriptions and recognizable team/domain marks.
- Reactions are included on Community Pick cards, including the explicit no-reactions state. Copying a pick uses the shared slip contract and reports incompatibility there.
- Your updates is later personalization and is not part of this phase.

### Phase 11 — Search foundation

- Search is absent before this phase and indexes only launched content.
- Foundation covers the overlay, typed destinations, semantic result kinds, useful historical results, parent-market aliases, the persisted four-item recent-search limit, keyboard behavior and recovery.
- The generated Phase 11 audit accounts for every indexed or explicitly excluded candidate. Trending joins in Phase 12; NHL and NBA queries remain absent until Phases 14 and 15.

### Phase 12 — Trending markets

- Owns one ranked mixed-domain market source shared by Home, Markets, and focused Search.
- Home and Markets retain the same order, content, assets, and destinations; Search adapts only the presentation to its compact result-row pattern.
- The fixture includes Sports, Crypto, Mentions, and Culture and excludes stale, settled, unavailable, or duplicate destinations.

### Phase 13 — Culture and Mentions activity

- Owns the public Activity / Chat tab panel on Culture and Mention market pages, with Activity selected first.
- Items use one shared renderer and identify the person and time. Singles expose one exact outcome/side; combos preserve the authored entry and expose their derived pick count/multiplier plus every outcome/side inline without exposing private entry data.
- The feed seeds more than one viewport of records, scrolls within the panel, and prepends simulated updates newest-first. Incoming rows preserve the reader's scroll anchor away from the top and are announced politely; production substitutes an authoritative paginated activity source for the 12-second prototype timer.

### Phase 14 — NHL

- Reuses the sports renderer while proving hockey-specific periods, power play, penalty, goalie, overtime and shootout semantics.
- NHL launch includes discovery, event, slip, Portfolio, and cumulative Search support together.

### Phase 15 — NBA

- Reuses the sports renderer while proving basketball-specific possession, numeric timeouts, shot clock, bonus, fouls, period breaks and overtime.
- NBA launch includes discovery, event, slip, Portfolio, and cumulative Search support together.

### Phase 16 — Advanced search

- Adds predictive, profile, first-class team, player and aggregate-concept queries plus ambiguous-team handling and dynamic recent history.
- Out/unavailable players and no-upcoming-game conditions explain the constraint and preserve useful recovery.
- Zero-market players say **No open options** without a contradictory **Available** label; ordinary rows omit redundant trailing entity kinds while preserving meaningful lifecycle status.
- Phase 16 Demo Controls include runnable example-query chips that populate and open Search.
- Component documentation uses representative advanced rows and destination states. The cumulative Phase 16 audit accounts for the complete profile, team, player and concept inventory without leaking those kinds into Phase 15.

### Phase 17 — Popular players

- Owns two distinct companion rails: **Popular players** for the six highest-action open lines and **On a hot streak** for qualifying 4-of-last-5 form.
- Both use the same selectable player-prop renderer and destination contract as launched sports surfaces. Hot streak cards keep one neutral 4-of-5 performance summary and omit duplicate badges, charts, and average rows.
- Neither rail may show closed, unavailable or unlaunched-league inventory.

### Phase 18 — Your updates

- Owns the Home digest of the highest-priority meaningful changes since the user's last visit across contests, positions, combos, Streaks, leaderboard/PnL periods, and strong-intent market revisits.
- Owns the extensible `YOUR_UPDATE_SCENARIOS` fixture registry, six evidence variants, ranking/composition contract, object-level dedupe and supersession, and the generated [scenario review matrix](./your-updates-scenarios.md).
- In context, one primary story leads at most two supporting stories. Action due ranks before live risk/material delta, then result, achievement, and reminder; no generic discovery backfills an empty slot.
- Projected or estimated values remain qualified. Only certified settlement may be labelled won, earned, paid, profit, or realized PnL.
- Logged-out recovery is independently demonstrated and never invents personal history. When a signed-in user has no meaningful change, the section is omitted.
- Community Picks launches in Phase 10 with public profiles and follow state.

### Phase 19 — Final

- Adds no new product components.
- `section=components` renders the release-readiness audit used to organize proof across the cumulative route/state matrix, all three viewport modes, accessibility, analytics, provider failure and rollback behavior.

## Appendix (Phase 20) — production reference

The appendix is not a phase and not a proposal. It records screens that already ship in production and have no up-to-date representation in the prototype, so a proposal can be read against the live page without leaving the prototype.

- Adds no route, no product renderer, and no reusable component. `AppendixContestDetailSpecimen` is a prototype-only record and must never be ported; the porting rule in [component-index.md](./component-index.md) applies to it in the negative.
- Excluded from `FINAL_DEMO_PHASE`, so no cumulative gate, route condition, or Search/Portfolio/Home availability check can see it. `Next phase` still stops at 19; the appendix is reached from the phase list or `?phase=20`.
- Reproduces production's own values literally rather than the prototype's contest tokens, so the record does not drift when the shared contest system changes. Every rule is scoped under `.appendix*`.
- Not a release gate. It carries no Components/In Context/viewport evidence obligation, because it proves nothing about what is being built.

| Entry | Captured | Contents | Known gaps |
| --- | --- | --- | --- |
| Contest detail | Aug 20, 2026 | Signed-in open-entry contest: hero, entry-open/fee/pool stats, 12 yes/no selections, tiebreaker, entry control, Market rules, the Prize payout / Leaderboard / Chat rail, and Timeline | Hero image is served per contest from the pool-images API and is substituted with a flat tile. Captured from a restricted region, so the entry control records `Restricted region` and the Leaderboard and Chat tabs record their loading and empty states rather than populated ones |

## Audit rule

When a component or state is added to the prototype, update its owning row here, the renderer inventory in [component-index.md](./component-index.md), the route/state ownership in [route-state-matrix.md](./route-state-matrix.md), and the phase release gate in [acceptance-and-handoff.md](./acceptance-and-handoff.md) in the same change.
