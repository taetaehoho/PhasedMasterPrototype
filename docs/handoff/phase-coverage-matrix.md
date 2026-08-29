# Phase coverage and parity matrix

This is the completeness ledger for the phased prototype. It connects each cumulative phase to its owning Components specimens, its customer-facing In Context proof, the shared scenario documentation it must reuse, and the states and viewports that must be reviewable before handoff.

Use this matrix with the [component specimen index](./component-index.md) for renderer-level ownership and the [route and state matrix](./route-state-matrix.md) for route gating. A phase is documentation-complete only when all three agree.

## Engineering status · Aug 27, 2026

- **Complete:** Phase 1 · Contest lobby UI refresh; Phase 2 · Referral invite count sidepanel card; Phase 3 · Earnings mentions; Phase 4 · Novel and culture markets; Phase 5 · Home Lobby; Phase 8 · Settings UI refresh.
- **Ready for handoff:** Phase 6 · NFL market launch; Phase 9 · Transaction history; Phase 10 · Completed contest nudge; Phase 11 · Your updates MVP; Phase 12 · Following profiles and Community Picks; Phase 13 · Culture and Mentions activity.
- **Ready for handoff:** Phase 7 · Market lobby + Recent winners section. Product scope and implementation contracts are resolved for engineering intake; saved visual and named assistive-technology evidence remain downstream production-release gates and are not claimed complete.
- **WIP:** Phase 0 · Universal foundations; Phases 14–22.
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
| 0 | Universal foundations | Tokens, typography, universal `SectionHeader`, controls, tabs, cards, accordions, navigation, shared header/page rail, focus and disabled primitives | No customer product route; foundations only | Master Slip, My entries, and Portfolio scenarios, each using the same URL-backed domain-tab primitive and one visible panel with Coverage last | Section header title/support/action at desktop, 768px, and 390px with the action pinned right; header/content edge parity at 1512px, 1100/1099px, 901/900px, 768px, and 390px; focus, hover, selected, disabled, open/closed; Arrow/Home/End domain-tab behavior; state preservation across domains; cross-market conflict resolution; desktop rail/mobile tab-or-activity distinction |
| 1 | Denser Contest lobby | Streaks banner, featured contest card, contest directory row | Contest lobby and contest-detail destinations | Contest Portfolio behavior where applicable | Contest lifecycles, logged in/out, entered/not entered, completed/empty streak slots; all widths |
| 2 | Referral invite count in the account panel | Invite row and address-copy row | Existing account sidepanel | None | Positive count, zero/unavailable omission, default/copied address; desktop panel and responsive/mobile account treatment |
| 3 | Earnings-call Mentions vertical slice | Market card, detail header, scheduled odds chart, live audio, outcome row, rules, related market, slip, Portfolio card and detail | Mentions discovery and earnings-call detail | Phase 0 Slip, My entries, and Portfolio contracts apply | Product lifecycle Scheduled → Live → Closed → Resolved; header specimen Pre-call/Live/Post-call; phrase facts separate from Won/Lost; probability history appears only while scheduled, live swaps to audio, and closed/resolved omit prediction charts; mirrored URL-backed controls expose the same states at 768px and 390px |
| 4 | Novel and culture markets | Binary and multi-outcome Culture collection cards only | Wider Mention and Culture discovery/detail, persistent event entries, and shipping Portfolio fixtures; the settled Culture winner fixture is prepared for Phase 7 | Master Slip and Portfolio scenarios | Optional timing; source markets remain Open/Resolved in every cumulative phase at or after 4; one-or-more independent selections; factual Yes/No settlement; Portfolio entry controls are Active/Won/Lost for standalone, binary, and multi-outcome shapes; all widths |
| 5 | Home Lobby | Featured contest, Featured markets, Crypto, Deposit Match, referral, and tabbed PnL/Combo leaderboard contest | New Home route using launched Contest, Crypto, Mentions, and Culture modules; cumulative modules follow the Aug 26 canonical order at every width and no NFL inventory appears before Phase 6 | Existing product contracts are reused | Logged in/out where personalized, both leaderboard conditions, selector states, cumulative content gating, canonical DOM order with no CSS reordering; all widths. Aug 27: Home Crypto keeps five desktop windows in a 520px Home-only card so the following section remains visible; shared desktop Crypto stays 600px and mobile stays unchanged |
| 6 | NFL market launch | Discovery, matchup, scoreboard, stats, markets, lines, props/L5, Touchdowns, lineups, slip/warnings, event entries, Portfolio cards/details, and NFL additions to Home | NFL lobby and event pages plus compact NFL matchup/combo modules on the existing Home | Master Slip, My entries, Portfolio, and scoreboard scenarios | Event headers: pregame/live/final plus delayed, suspended, rescheduled, no contest, postponed, and canceled. Entry/Portfolio only: settlement pending and stat correction. Event-entry lifecycle: live/won/lost/void plus partial combo; no pregame event-entry specimen because the slip owns the event rail and Portfolio owns submitted history. Moneyline/spread/total/game-prop/player-prop/combo outcomes; NFL paired-color resolution; Touchdowns Milestones and O/U with single/multi-price and locked-Under inventory; inline desktop and stacked compact rows; 1100px embedded-slip / 1099px single-column event handoff; expanded/collapsed and all widths |
| 7 | Market lobby + Recent Winners | Winner card, winner modal, and analytics; Market/Contest card families with dependent review controls | One shared Recent Winners presentation on Home and Markets; market lobbies remain market-only, Home may include one contest winner, and the combined lobby reuses Phase 6 matchup discovery in context | Crypto timed-window semantics; settled My Entries/Portfolio sports-leg rows; contest-format contracts | Market Single/Combo across launched categories; Contest Roster/Survivor/Classic lineups/Crypto Twitter/Crypto Dailies; BTC/ETH/SOL/Multi-asset; Culture Yes / No and Multi-selection; top multiplier/payout; detailed scrollable Sports results; launched-league filtering and all widths |
| 8 | Settings refresh | Profile, X connection, notifications, immutable/copyable fields and handle dialog | Existing Settings route and account/profile entry points | Shared form/control contracts | Linked/unlinked/connecting, saved/invalid, notification permission states, copied value; all widths |
| 9 | Transaction history | Seven cards: Type filter; Ledger row with Transfers/Credits/Markets/Contests subtypes; Date group; Transaction details; Empty state • guidance; Loading state; Error recovery | Signed-in Transaction history page opened from the Account panel | [Transaction history contract](./transaction-history.md) | All/Deposits/Withdrawals/Credits/Markets/Contests; Completed/Pending/Failed/Expired/Entered/Won/Earned; separate entry and payout rows; Aug 28 Creator fee Markets rows with source/action/winner/gross/rate detail and model-verified winner deduction; USDC versus Credits unit clarity; all detail variants and states at all widths |
| 10 | Completed contest nudge — Ready for handoff | Post-submission Contest, Streaks, and Crypto Dailies cross-sell reference | Completed-entry confirmation, Streaks submit/share confirmation, and while-you-wait cross-sell | Existing dialog, navigation, card, button, and master demo-control components | Streaks pre-submit confirmation transitions to a locked-pick confirmation with Share your entry; Contest and Crypto Dailies post-submission states; market above contest where specified; all widths |
| 11 | Your updates MVP — Ready for handoff | Shared live-market update card | Top of Home only during eligible owned live Sports, Mentions, or Culture markets | `mvp-live-markets` and `mvp-hidden` feeds | Signed-in live/hidden states; no contests, Crypto, discovery, or filler; hidden for logged out; deterministic ordering and destinations; keyboard, focus, and all review widths |
| 12 | Following profiles and Community Picks — Ready for handoff | Profile follow control, Social connections dialog, Community Pick card, new-follower notification, and Aug 28 Tail/Fade creator-fee notification | Mixed Sports/Crypto/Mentions/Culture community feed and public profiles | Shared profile, connection, Community Pick, transaction, and account-notification components | Follow/list/dialog/reaction/replacement states; exact final-shape Tail/Fade attribution and submitted edit/mix rejection; positive-profit fee settlement; repeat-entry counting; creator/source/action notification aggregation; source-title-free reward copy; notification-to-own-Portfolio source-entry detail navigation; no-event cases; logged in/out, reduced motion, all widths |
| 13 | Culture and Mentions activity — Ready for handoff | Shared Activity / Chat support experience | Culture and Mention detail main column | Public prediction and message fixtures | Activity appears before Chat only when public entries exist; with no activity, desktop and tablet retain Chat plus rules while phone layouts retain Chat and rules in Info; eight core states plus the additional lifecycle scenarios; all required widths |
| 14 | Market context | Binary, multi-outcome, one-source fallback, zero-source suppression, loading/failure/long-content, single-question resolved, and multi-question resolved evidence | Canonical market detail after outcomes; mobile Info only; URL-backed `marketState=resolved|resolved-multi` review | Shared `MarketContextTakes`, `MarketResolutionContext`, `MarketContextTweet`, `MarketContextMedia`, phase-owned take/evidence fixtures | Explicit source destinations and fail-closed validation; complete settled-question coverage; text/image/captioned-video; signed out and reduced motion; 1512px, 768px, and 390px; `market-context.md` is normative |
| 15 | Search foundation | Search input, overlay, recent, result, keyboard and recovery specimens | Global search over launched inventory | Search destination matrix and coverage contract | Default/focused/query, lifecycle, aliases, keyboard, no results; all widths |
| 16 | Trending markets | Shared ranked mixed-domain market rail | Home, Markets, and focused Search | `TRENDING_MARKETS` | Stable eligible top three; no duplicates or unavailable inventory; all widths |
| 17 | Your updates fast follow | Action, Live delta, Boundary, Multi-entry, Result, and Achievement variants | Ranked personalized Home digest | Namespaced Your updates registry and product destinations | Results, reminders, achievements, multi-entry, dedupe/supersession, projected/realized clarity; all widths |
| 18 | NHL launch | NHL scoreboard, markets, props, lineups, slip and entry states | NHL discovery and events | Shared Sports contracts | Complete NHL lifecycle and exceptional states; all widths |
| 19 | NBA launch | NBA scoreboard, markets, props, lineups, slip and entry states | NBA discovery and events | Shared Sports contracts | Complete NBA lifecycle and exceptional states; all widths |
| 20 | Advanced search | Predictive, team/player/profile/concept and aggregate specimens | Advanced search destinations | Search coverage contract | Completion, ambiguity, availability and recovery; all widths |
| 21 | Popular players | Popular Player and On a hot streak cards | Home and Markets companion rails | Shared player-prop renderers | Open-slate, selected and empty/stale-safe behavior; all widths |
| 22 | Final validation | Release-readiness audit; no new inventory | Complete cumulative prototype | All scenario documents | Route, state, analytics, accessibility, responsive, lifecycle and rollback evidence |

## Phase ownership notes

### Phase 0 — Universal foundations

- Owns reusable visual and interaction primitives plus the cross-vertical Slip, My entries, and Portfolio audit contracts, not customer-facing product routes.
- Establishes section-header rhythm, tabs, buttons, fields, cards, focus, keyboard, reduced-motion and responsive rules used by every later phase.
- Establishes one `--page-max` / `--page-gutter` horizontal rail for the fixed product header and first-level customer content. The gutter stays fluid through 901–1099px and resolves to 16px at 900px and below; route-local shell insets are drift.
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
- **Ready for handoff and authoritative for NFL Portfolio after the Aug 27 reconciliation.** Phase 0 mirrors the Phase 6 Single/Combo catalogue, customer labels, fixture mappings, operational outcomes, and Combo composition rules. Phase 0 may retain explicitly labelled supplemental regression scenarios, but they cannot redefine the Phase 6 NFL contract or inherit its readiness claim.
- Cross-game Sports parlays are supported. Multiple fixtures remain grouped under their own headers inside one slip, do not trigger a composition warning, and do not disable submission by themselves. The retired **One game per combo** state is absent from both the live slip and the seven-case warning catalogue.
- Scoreboard exceptions explicitly drive market availability, slip behavior and Portfolio consequences.
- The Aug 27 NFL paired-color improvement includes an all-team matchup explorer in the Event scoreboard header review. Home and away selectors cover all 32 teams, block duplicate-team matchups, persist through review links, and render the resolved Primary/Secondary swatches and hex values in the contextual scoreboard at desktop, 768px, and 390px. Three real-team quick cases retain the customer-visible boundary coverage; the final home-secondary escalation remains automated and does not render synthetic prototype teams.
- **`ATD-01–12` — Aug 27 Touchdowns:** the complete numbered contract is in `feature-requirements.md`, its pass/fail matrix is in `acceptance-and-handoff.md`, and its visual change map is Phase 6 Components → **Aug 27 Anytime touchdown updates**. Coverage spans category presence, discoverability, analytics-flexible placement, and inventory; single/two-choice Milestones; mixed O/U availability and locked-Under accessibility; embedded/floating/mobile Slip; Portfolio pregame/live/resolved summaries and details; standalone combo context; and Passing/NBA/NHL regression boundaries. Live player-prop Portfolio fixtures retain the game clock and omit game score; game-level markets and combos retain their existing score evidence. The tab proves those claims through production-owned renderers: `SportsMatchupDetail` for the exact SF–PHI Touchdowns surface plus exact Packers–Lions Passing, OKC–Boston NBA, and Rangers–Maple Leafs NHL regression surfaces; `Slip` for embedded content; `SportsDesktopSlipPresentation` for the floating drawer/collapsed launcher; `SportsMobileSlipLauncher` and `SportsMobileSlipSheet` for the mobile launcher, scrim, focus trap, Escape path, accessible description, drag handle, focus return, and explicit mobile removal mode; and direct shipping Portfolio frames for all six lifecycle summary/detail cases plus the combo. The Packers–Lions proof visibly retains Jared Goff's QB passing-touchdown row, larger milestone rail, and L5 evidence in Passing; the NBA and NHL proofs visibly omit Touchdowns while retaining their league-specific category rails and inventory. Mobile proves no inline X, reveal-not-delete, named Trash confirmation, one-open-at-a-time, vertical scrolling, and Enter/Space/Escape parity even when the sheet is reviewed with a desktop pointer. Documentation-only wrappers may not duplicate presentation chrome or cascade styles into those product components. Inline layout is allowed only when the viewport is wider than 900px and the prop list is wider than 840px. At a viewport of 900px or below or a prop list of 840px or narrower, selectors stack. Verify desktop, 768px, and 390px. No subset or approximation of these surfaces is sufficient for handoff.
- The Aug 27 responsive event improvement moves the embedded slip out of layout at 1099px and below, giving Winner, Spread, and Total one full-width event column and replacing the rail with the shared floating launcher and bottom sheet. The 721–1099px band remains a continuous page; sticky section tabs remain exclusive to 720px and below. Boundary QA must cover 1100px and 1099px with populated selections and no clipped Total or Over/Under controls.
- The compact 1100–1180px embedded-slip band protects the three 48px quick-wager controls by narrowing the directly editable amount field to 96px; wider slips restore 124px. Coverage includes all three quick amounts and a multi-digit manual amount without wrapping or clipping.
- Pregame event pages show the actionable slip and never a submitted-entry panel or mobile My entries tab; submitted pregame history belongs in Portfolio. Settlement pending and stat correction remain entry/Portfolio states while the event scoreboard remains Final.
- Lineups are absent without a report and in suspended, rescheduled, postponed, canceled, and no-contest states. Game props remain required direct Event-page entry coverage.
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
- New Aug 28 Creator fee records remain under Markets: one borderless **Earned** row with the exact Figma **Hands Clapping** mark per exact attributed Tail/Fade win, with a matching model-verified 2.5%-of-gross deduction before winner net payout. Ordinary market rows retain the stacked mark. The review shows multiple people tailing one source entry and multiple people fading another; repeat winning entries remain separate, while non-profit and ineligible entries create none.

### Phase 11 — Your updates MVP

**Ready for handoff.** The MVP contract is intentionally narrow: it renders only for a signed-in user with an owned live Sports, Mentions, or Culture market and is otherwise absent. The handoff includes deterministic eligibility and ordering, source-product lifecycle and financial semantics, destination mapping, accessible card/action behavior, and responsive composition. Live contests, Crypto, results, reminders, achievements, recommendations, and empty filler are explicitly excluded from this phase and remain Phase 17 scope.

- Only eligible owned live Sports, Mentions, and Culture markets appear; the section is hidden otherwise and for logged-out users.

### Phase 12 — Social

- Launches Following profiles and Community Picks together.
- Community Picks includes Sports, Crypto, Mentions, and Culture entries with compact one-line descriptions and recognizable team/domain marks.
- Reactions are included on Community Pick cards, including the explicit no-reactions state. No card may expose more than five active unique reactions; while all five slots are occupied, the plus/Add reaction control is absent and the existing chips remain available to join or leave. If the visible unique count falls below five, Add reaction returns. At 720px and below, all five reaction chips and Copy remain on one line without wrapping, stacking, clipping, or horizontal scrolling. Copying a pick uses the shared slip contract and reports incompatibility there.
- New Aug 28 Tail/Fade attribution begins only through the explicit card action and covers exactly one source entry. Stake may change, but added/removed/replaced/duplicated picks, manual reconstruction, independent picks, and mixed Community sources in the submitted entry invalidate it. Tail preserves every source side; Fade uses every canonical opposite side. The current model evaluates the final submitted shape rather than temporary pre-submission edit history.
- Only positive-profit settlement creates a creator event. Every qualifying win deducts 2.5% of gross winner payout, creates its own Creator fee Markets row, and contributes to a notification grouped by source creator, source entry, and action. Repeat entries count independently; copy, submit, loss, break-even, fully void/refunded or otherwise non-profit, and submitted edited/mixed entries create no fee or notification. A partial void does not disqualify an otherwise exact entry when settlement still produces positive profit.
- Your updates is later personalization and is not part of this phase.

### Phase 13 — Culture and Mentions activity

**Ready for engineering handoff.** The named pre-handoff review passes for both declared surfaces at 1512px, 768px, and 390px, and the Phase 13 decision audit has no unresolved questions. Engineering-build QA, approved visual evidence, and named accessibility review remain Complete-stage gates.

- Owns the public Activity / Chat support experience on Culture and Mention market pages. Activity is selected first only when public entries exist. Zero public entries remove Activity; desktop and tablet retain Chat and Resolution rules in the shared panel, while phone layouts retain Chat and keep resolution rules in Info.
- **New Aug 28:** every selectable Culture question and Mention term composes one simple Phase 0 `UniversalAccordion` inside the existing Resolution rules / mobile Info destination; a grouped event therefore renders multiple independent accordions together (five for Moderna). The surface begins directly with sentence-case market summaries—no shared "How this event resolves" intro or visible "Market rules" label. Every disclosure uses darker `--color-surface-raised` rather than lighter `--color-surface-subtle`, with no strokes or dividers. Summary text uses `font-weight: 400` and clamps to two visible lines with an ellipsis while preserving the complete accessible question and complete rule content when expanded. Market-specific criteria and source association live inside each disclosure, and no redundant event-level Resolution source row follows the accordions. Outcome rows render no disclosure. Cover Scheduled/Live/Closed/Resolved Culture and Mention, independent and multiple-open state, stable ID association, 44px focusable triggers, internal rules-tab scrolling at 721px and above, wrapper-free mobile Info flow, reduced motion, and no overflow at 1512px, 768px, and 390px. At 720px and below the selected Info tab owns the section surface, so `MarketInfoPanel` removes its outer fill, radius, and content padding and places the raised accordion cards directly in that flow. Live Culture retains the set despite having no outcome rows.
- Items identify the person and time. Singles expose one exact outcome/side; combos preserve every authored outcome/side inline without exposing private entry data.
- Covers eight core states: loaded single, loaded combo, loading, no activity/new account, Activity error, long content, signed out, and reduced motion. Resolved winners and the Open / Live / Resolved entry matrix are additional required lifecycle scenarios. The normative acceptance and destination matrix is [Phase 13 activity contract](./phase-13-activity-contract.md).
- Required evidence covers 1512px, 768px, and 390px. Question copy is 14px / 20px above 900px and 12px / 16px at 900px and below. At 721px and above, an inline Chat position chip caps its resting width at `min(360px, 45% of the identity row)` so the message remains primary; phone layouts retain the wrapped full-row allowance. Comment-chip overflow is measured after layout; >1px activates the documented ticker, while reduced motion uses static expansion.
- **Aug 27 Resolution-source refinement, superseded for per-market Culture/Mention rules on Aug 28:** generic event-level rules may keep a normal-flow source row, but Culture and Mention accordions own their source attribution and render no common bottom row at any width.
- **Aug 27 Culture outcome-row refinement:** open Culture questions remain inline at 1100px and above; from 1099px through 721px, question/probability precede a full-width equal Yes/No row; at 720px and below, probability hides and the established compact phone row remains. Required boundary evidence includes 1100px, 1099px, 1010px, 901px, 768px, and 390px with no clipped or word-by-word question.
- **Aug 27 tablet Chat inset correction:** at 900px, 768px, and 721px, the fixed Culture/Mention panel preserves 18px feed padding and 14px composer margins; at 720px and 390px, page-level Chat retains its one 16px outer gutter. Coverage rejects flush tablet rows, flush tablet composer pills, doubled phone insets, and horizontal overflow.
- **Aug 27 compact header refinement:** Culture and Mention identity images stay inline at 901px and stack above the complete question/copy block at 900px, 768px, 720px, and 390px. Boundary evidence requires the same authored image, unchanged heading semantics/content order, a 14px stack gap, and no horizontal overflow.
- **Aug 29 visible component index:** Phase 13 Components combines **Handoff readiness + latest updates** at component 0. **New Aug 28 · Per-market Rules accordions** is component 1, **Culture + Mention prediction activity** is one switchable reviewer specimen at component 2, **Comment pick chip** is component 3, and Analytics is component 4. The release index still covers releases 267–270 in chronological order. The rules and Activity specimens mount the exact shipping renderers, and the Comment pick chip visibly covers fit, combo, measured overflow, and long combo. These review surfaces point to but never replace the shipping In-context fixtures or `phase-13-activity-contract.md`.
- Every product behavior and New / Reuse existing / Unchanged boundary has a direct visual-example link in the Phase 13 readiness report. Missing visual coverage is contract drift, not optional documentation cleanup.

### Phase 14 — Market context

- Owns the source-linked, tweet-shaped context cards and their responsive two-column/stacked layout.
- Requires opposing Yes/No takes by default, an explicit one-source fallback, and exact outcome mapping for multi-outcome markets.
- Resolved markets replace the section with **What happened**, derive the result only from an explicit settled side, label the official post as resolution evidence for assistive technology, reject duplicate/contradictory evidence, and support official image or captioned-video media. Prior opinion takes and the **Before resolution** disclosure are removed after settlement.
- Complete single- and multi-question resolved market pages are directly reviewable with `?phase=14&marketState=resolved` and `?phase=14&marketState=resolved-multi`; component 1 exposes all eleven required states through its URL-backed `componentState` at desktop, 768px, and 390px.
- Covers open both-sides text-only, open both-sides with media, one-source fallback, zero-source suppression, loading, source/media failure, long content or missing avatar, resolved single-question, resolved multi-question, signed out, and reduced motion, with explicit action destinations and acceptance lines.
- Uses [the Market context scenario contract](./market-context.md) as its source of truth.

### Phase 15 — Search foundation

- Search is absent before this phase and indexes only launched content.
- Foundation covers the overlay, typed destinations, semantic result kinds, useful historical results, parent-market aliases, the persisted four-item recent-search limit, keyboard behavior and recovery.
- The generated Phase 15 audit accounts for every indexed or explicitly excluded candidate. Trending joins in Phase 16; NHL and NBA queries remain absent until Phases 18 and 19.

### Phase 16 — Trending markets

- Owns one ranked mixed-domain market source shared by Home, Markets, and focused Search.
- Home and Markets retain the same order, content, assets, and destinations; Search adapts only the presentation to its compact result-row pattern.
- The fixture includes Sports, Crypto, Mentions, and Culture and excludes stale, settled, unavailable, or duplicate destinations.

### Phase 17 — Your updates fast follow

- Owns the Home digest of the highest-priority meaningful changes since the user's last visit across contests, positions, combos, Streaks, leaderboard/PnL periods, and strong-intent market revisits.
- Owns the extensible `YOUR_UPDATE_SCENARIOS` fixture registry, six evidence variants, ranking/composition contract, object-level dedupe and supersession, and the generated [scenario review matrix](./your-updates-scenarios.md).
- In context, one primary story leads at most two supporting stories. Action due ranks before live risk/material delta, then result, achievement, and reminder; no generic discovery backfills an empty slot.
- Projected or estimated values remain qualified. Only certified settlement may be labelled won, earned, paid, profit, or realized PnL.
- Logged-out recovery is independently demonstrated and never invents personal history. When a signed-in user has no meaningful change, the section is omitted.
- Community Picks launches in Phase 12 with public profiles and follow state.

### Phase 18 — NHL

- Reuses the sports renderer while proving hockey-specific periods, power play, penalty, goalie, overtime and shootout semantics.
- NHL launch includes discovery, event, slip, Portfolio, and cumulative Search support together.

### Phase 19 — NBA

- Reuses the sports renderer while proving basketball-specific possession, numeric timeouts, shot clock, bonus, fouls, period breaks and overtime.
- NBA launch includes discovery, event, slip, Portfolio, and cumulative Search support together.

### Phase 20 — Advanced search

- Adds predictive, profile, first-class team, player and aggregate-concept queries plus ambiguous-team handling and dynamic recent history.
- Out/unavailable players and no-upcoming-game conditions explain the constraint and preserve useful recovery.
- Zero-market players say **No open options** without a contradictory **Available** label; ordinary rows omit redundant trailing entity kinds while preserving meaningful lifecycle status.
- Phase 20 Demo Controls include runnable example-query chips that populate and open Search.
- Component documentation uses representative advanced rows and destination states. The cumulative Phase 20 audit accounts for the complete profile, team, player and concept inventory without leaking those kinds into Phase 15.

### Phase 21 — Popular players

- Owns two distinct companion rails: **Popular players** for the six highest-action open lines and **On a hot streak** for qualifying 4-of-last-5 form.
- Both use the same selectable player-prop renderer and destination contract as launched sports surfaces. Hot streak cards keep one neutral 4-of-5 performance summary and omit duplicate badges, charts, and average rows.
- Neither rail may show closed, unavailable or unlaunched-league inventory.

### Phase 22 — Final

- Adds no new product components.
- `section=components` renders the release-readiness audit used to organize proof across the cumulative route/state matrix, all three viewport modes, accessibility, analytics, provider failure and rollback behavior.

## Phase 10 — Completed contest nudge production reference

Phase 10 is the ready-for-handoff completed-entry and post-submission reference. It records the production contest surfaces and the approved Streaks and Crypto Dailies follow-on states so the full submission-to-next-action journey can be reviewed without leaving the prototype.

- Streaks retains the standard pre-submit confirmation. Successful submission transitions the same dialog into **Your Streaks pick is in**, preserves the selected-pick summary, and exposes **Share your entry** plus **Done**. This confirmation is the authoritative locked state; it must not imply that another Streaks pick can be made.
- **Share your entry** uses the platform share sheet when supported and copies the share text and route as a fallback. The action reuses the existing dialog, selection row, button, and share-icon components at desktop and mobile widths.
- Contest and Crypto Dailies retain their documented inline while-you-wait cross-sell cards and master demo-control states.

- Phase 10 is selected from the normal phase list. Its `appendix` query selects the contest lobby, contest detail, Streaks, or Crypto Dailies reference while preserving the shared Phase 10 shell.
- `AppendixContestDetailSpecimen` remains a prototype-only production record; the Streaks and Crypto Dailies recommendations intentionally reuse the newer shared market and contest card renderers.
- The complete product, interaction, responsive, accessibility, and acceptance contract is [Completed contest nudge](./completed-contest-nudge.md).

| Entry | Captured | Contents | Known gaps |
| --- | --- | --- | --- |
| Contest detail | Aug 20, 2026 | Signed-in open-entry contest: hero, entry-open/fee/pool stats, 12 yes/no selections, tiebreaker, entry control, Market rules, the Prize payout / Leaderboard / Chat rail, and Timeline | Hero image is served per contest from the pool-images API and is substituted with a flat tile. Leaderboard and Chat retain their recorded loading and empty states. |
| Streaks | Aug 20, 2026 | Current lobby entry, internal pick flow, submit confirmation, locked/share confirmation, and inline market/contest cross-sell | Prototype share uses the platform share sheet with clipboard fallback. |
| Crypto Dailies | Aug 20, 2026 | Pre, Post, Won, and No win states plus the updated inline market/contest cross-sell | Reference data is fixed for deterministic review. |

## Audit rule

When a component or state is added to the prototype, update its owning row here, the renderer inventory in [component-index.md](./component-index.md), the route/state ownership in [route-state-matrix.md](./route-state-matrix.md), and the phase release gate in [acceptance-and-handoff.md](./acceptance-and-handoff.md) in the same change.
