# Acceptance and handoff checklist

Apply this checklist to every phase and feature. The feature-specific requirements remain in [Feature requirements](./feature-requirements.md); this document defines the evidence required to call that work ready.

## Required handoff packet per feature

- **Owner and phase:** engineering owner, design owner, phase flag, dependencies, and upstream project ownership.
- **Change classification:** net new, extension, visual refresh, or upstream integration.
- **Route and entry points:** direct route, navigation source, deep-link behavior, default-route effect, and gated destinations.
- **Data contract:** source, required fields, optional fields, enum values, normalization rules, stale-data behavior, and fallback copy.
- **State inventory:** loading, ready, empty, partial, error, disabled/locked, logged in/out, responsive, and lifecycle states that apply.
- **Interaction contract:** pointer, keyboard, touch, focus, hover, selection, dismissal, animation duration/easing, and reduced-motion fallback.
- **Copy and terminology:** approved labels, formatting rules, date/time rules, number/multiplier formats, and forbidden terms.
- **Analytics:** exposure, activation, success, failure, recovery, and dismissal events; exclude demo-only controls.
- **Accessibility:** semantic role, accessible name, focus order/restoration, announcements, contrast, target size, zoom/reflow, and reduced motion.
- **QA evidence:** screenshots or recordings at target breakpoints, automated checks, manual state coverage, and named regression routes.
- **Rollout:** flag behavior, safe fallback, monitoring, rollback owner, and criteria for enabling the next cumulative phase.

## Universal acceptance criteria

- A phase does not expose routes, links, filters, search entities, portfolio types, or Home modules from a later phase.
- Existing capabilities named as refreshes or extensions retain their current data and functional behavior unless a requirement explicitly changes it.
- Every interactive control is operable with pointer, keyboard, and touch where applicable, and has a visible focus state.
- Loading, empty, partial, error, disabled/locked, and retry states do not cause layout collapse or dead ends.
- Motion has a reduced-motion equivalent and does not block task completion.
- Responsive QA covers narrow mobile, wide mobile, tablet, standard desktop, and wide desktop without collision or horizontal page overflow.
- Mobile product content uses 16px left/right margins and all interactive tap targets are at least 44×44px.
- Copy, icons, surfaces, typography, spacing, and terminology use shared tokens/contracts rather than page-local approximations.
- Analytics and logging contain no sensitive account, wallet, or personally identifiable payloads.
- Demo controls reproduce the required states without becoming production navigation or altering customer analytics.
- Components review supports a direct, shareable URL for every card and state. The URL encodes the phase, Components section, card index, and `desktop`, `responsive`, or `mobile` viewport. QA uses real 768px and 390px renderings rather than scaled desktop previews.

## Phase-specific release gates

### Foundations and shared UI — Phase 0

- The main foundation specimen covers inventory, token roles, responsive shell rules, and universal interaction primitives only; dedicated Slip, My entries, and Portfolio audit sections sit beside it without becoming customer routes.
- The specimen is private, complete, and mapped to production names.
- Default, hover, focus, pressed, selected, disabled, locked, error, loading, and reduced-motion states are demonstrated.
- Product navigation, Home, Search, future routes, Deposit Match, Search-result rows, matchup selectors, L5, contest cards, Mention cards, and social components remain absent from the foundation-primitives inventory. Later-domain fixtures may appear only inside their named cross-vertical audit section.
- `?phase=0&section=entries` opens the shared My entries audit and renders the shipping Sports, Mentions, and integrated Crypto entry implementations. Its default comparison shows the desktop embedded rail beside the domain's mobile presentation: Sports/Crypto My entries tabs or the Mention activity flow. The mobile half is not a Portfolio bottom sheet.

### Contest lobby UI refresh (denser UI) — Phase 1

- The existing lobby route, contest destinations, and Open/Live/Settled behavior still work.
- Dense Streaks, featured cards, 24px headings, 24px card padding, 12px chips, free treatment, and whole-card activation match the requirements.
- Featured examples cover the Roster/Survivor, Crypto, and other Featured contest card variants without flattening their distinct mechanics into one generic card.
- The customer-facing featured section renders no more than two cards; a Demo Controls selector switches among the full card-set family and never appears in customer UI.
- Logged-in Crypto Daily exposes a usable slider/input and updates its prediction CTA; logged-out Crypto Daily removes both non-actionable prediction controls and presents the prize with one full-width **Sign up to enter** action. Outcast shows the crowd/outcast state without an input or slider.
- Crypto Daily uses a flat system surface without a decorative gradient.
- Contests contains no Deposit Match banner.
- The Open, Live, and Settled pill visibly transitions on selection; content transitions respect reduced-motion preference.
- Logged-out states do not imply an entered contest or a Streaks count. Mobile includes Sign up in the top navigation; Crypto Daily uses the condensed no-rail/no-input guest state, while browse-only actions remain view-only.
- On mobile, the featured-card action reduces to its arrow while keeping "View contest" as its accessible name, the prize wraps rather than being clipped mid-phrase, Streaks breaks its description after the first sentence, and reward milestones are wider than ordinary rail pills. On desktop, completed-pick, empty-slot, and reward-milestone hover/focus behavior matches the Streaks source interaction and uses only canonical exported artwork.
- Mobile Open rows keep entry-state chips right-aligned in the identity header. Mobile Live rows place the compact contest header, labeled Prize pool amount, and View action in one row, omit entry count, and do not repeat a Live status label beneath the selected tab.
- Mobile Settled rows use a 16px page gutter without a nested row inset, straight dividers only between rows, secondary-tone trophy icons, compact headers, centered winner/result content, a text-only View results button, and entries/settled-date metadata. The final directory row has no trailing divider.
- Settled Survivor supports a split-winner presentation with correctly layered avatar stack and an explicit per-winner split payout.
- Settled winners appear directly in the directory, with the same canonical contest badge family used by Home, Search, and Portfolio and canonical winner avatars where provided.
- BTC and Outcast fixtures use their designated medallion artwork (mint Bitcoin and yellow Outcast person respectively); neither falls back to a generic coin or Survivor badge.
- The mobile directory-to-footer transition is compact, and both feedback-footer actions are full width.
- Refer & Earn is absent from the account panel in Phase 1 and appears only from Phase 2 onward.

### Referral invite count sidepanel card — Phase 2

- Positive counts render with an understandable accessible name.
- Zero, missing, failed, non-finite, and negative values render no badge and reserve no space.
- Existing panel routing, sign out, session expiration, focus behavior, and responsive presentation are regression tested.
- Refer & Earn routes to the existing referrals page.
- The whole address row copies the address; its “My address” eyebrow stays fixed, its secondary Copy icon becomes Check on success, and “Link copied” is announced.
- On mobile, Notifications and Account share one stable bottom-sheet height; switching tabs never resizes or shifts the sheet.

### Earnings-call Mentions — Phase 3

Revised 2026-08-06: Phase 3 launches earnings calls only; speeches, press conferences and
broadcasts move to Phase 11.

- Earnings discovery, detail routes, multi-term outcomes, settlement rules, compatible slip behavior, Portfolio entries, and winner content launch together.
- The surface is labelled **Mentions** from Phase 3, even while its first inventory is earnings calls only. The wider mention category arrives in Phase 11.
- Discovery carries no earnings-call schedule block. Superseded 2026-08-06; the schedule and its busy-day / Nebius Q2 2026 / no-calls demo control were cut.
- Earnings calls use concrete company, quarter, timing, and word/phrase copy, and resolve to the company's investor relations.
- Phase 3 catalogues only the multi-term earnings-call shape. Standalone single-term and count-threshold cards are excluded until the wider Mention taxonomy launches in Phase 11.
- Phase 3 Components includes the shipping embedded live transcript audio panel. It starts muted, exposes elapsed call time and mute/unmute behavior, animates its waveform only while audible, and replaces the pre-live odds chart for a live call.
- Phase 3 Components includes the shipping Portfolio entry card and detail presentation in Scheduled, Live, Closed/settlement pending, Won, Lost, and Invalidated/Refunded states; Push is `N/A`. The detail is a desktop sidepanel and a mobile bottom sheet, both rendered by the Portfolio implementation rather than a documentation replica.
- Earnings markets remain absent from filters, footer, Portfolio, winners, and detail routing before Phase 3; the remaining mention markets stay absent before Phase 11.
- The earnings header reviews Scheduled, Live, and Closed. Resolved deliberately reuses Closed's factual date-and-duration header and is reviewed instead on outcome and Portfolio components, where verified results actually change the UI. `Suspended` is not an earnings-call lifecycle; feed or pricing failures appear as temporary unavailability in outcome and slip coverage. The actionable draft slip exists only while the call is Scheduled. Switching to Live, Closed, or Resolved clears any stale draft, closes an open mobile slip sheet, locks outcome controls, and replaces the desktop slip rail with submitted entries and call-specific chat. Resolved states settle those entries using declared fixtures rather than displayed odds. A drafted, unsubmitted selection never appears as an entry.
- The Phase 3 outcome-row specimen covers both live variants (`Not mentioned yet`, `Mentioned`) and both resolved results (`Not mentioned`, `Mentioned`). Mentioned live terms resolve their sparkline to 100%; resolved variants use the declared fixture to select the actual phrase result. Phrase rows and entry legs never say `Won` / `Lost`; those labels are reserved for the entry-level settlement and payout summary.
- Mobile Mention detail uses the 24px title role, has no extra right inset, and keeps the odds chart free of an added background or inset padding.

### NFL market launch — Phase 4

- Markets exposes NFL discovery as a nav sub-link, and dense NFL matchup/market cards, in the same phase as the NFL event routes; it does not expose a parent Sports filter while NFL is the only available league. The topic-pill row is suppressed at this phase — a row offering NFL and Crypto is a choice between one league and one topic, not a filter — so mobile reaches NFL through the drawer rather than a pill.
- Every NFL card destination is available and working; the phase contains no orphan event route that cannot be discovered from Markets.
- The NFL phase demonstrates compatible NFL selection context on NFL lobby or event surfaces; it never demonstrates an NFL pick beside the Crypto chart.
- Existing Crypto submissions remain unchanged while NFL singles and combos can add, remove, replace, reprice, and submit through the shared slip.
- Cannot combine, price unavailable, price changed, suspended/locked, and repricing states preserve context and enforce the correct submission gate.
- NFL Portfolio rows/details ship in this phase. Singles cover Pregame, Live, Final/settlement pending, Won, Lost, Push, Void/Refunded, corrected, and applicable event operations; combos cover Pregame, 2–9-pick Live, Final/settlement pending, Won, Lost, pushed/voided-pick repricing, corrected, and full refund.
- The demo can switch between Markets and Portfolio without changing phase.
- Price changes cannot submit until acknowledged; repricing cannot double-submit.
- Pregame, live, final, delayed, suspended, rescheduled, settlement-pending, stat-correction, no-contest, forfeit, postponed, and canceled headers are demonstrated with matching market/slip and Portfolio consequences.
- Live score is inline and the Matchup stats trigger is hidden in the live header.
- Game props are distinct from winner/spread/total, alt lines expand correctly, and no visible filter is empty.
- Player rows use one prop per player, aligned L5 label/bars, sequential animation, hover/focus details, and at least one DNP example.
- Mobile event pages present tabbed sections — Markets, Info, Chat while new picks are available; My entries, Info, Chat when a submitted entry exists after play starts or markets close — with game markets and player props sharing Markets, the scoreboard hero above the tab row, and desktop unchanged as one scroll. An authenticated customer with no entry does not receive an empty My entries tab.
- On mobile the winner pair sits between the probability chart and the tab row, the market table shows spread and total without a horizontal scroll, and the standalone Key player props section is suppressed in favour of the All props Featured category.
- Mobile event pages render no footer hat and no site footer; both return on lobby surfaces.
- Event chat renders its feed, reply and reaction controls, and composer, with a sign-in gate in place of the composer when logged out. On mobile it has no panel container, and the emoji and GIF pickers open fully in view.
- The player-prop list carries a Milestones / O-U surface toggle that switches every row at once, defaulting to Milestones.
- Lineups & injuries opens on real positions and an injury report, and is omitted entirely on matchups where neither club has posted a report. Its closed state is the heading alone; projected-versus-confirmed is stated on the list once opened.
- On mobile the lobby matchup market card shows the winner only, with no sideways scroll, and still carries its kickoff time and broadcaster. Desktop shows all three market columns with their headings.
- Every slip provider message renders through the one shared notice component, so the Components-tab catalogue cannot drift from the shipped treatment. All of them are warnings on the warning fill with the WarningFill mark; a message exists only while submission is blocked, and there is no message once it is not.
- The slip never shows two messages at once: with several conditions true it shows the highest-ranked (composition, then leg, then price) and reveals the next as each is fixed.
- An entry whose every pick has cleared its line reads as won while the game is still running — pill, treatment and payout — without waiting for the whistle. An entry holding a pick that cannot be decided from a stat line, such as a winner or a spread, waits for settlement.
- A busted leg's rail is a spent grey, never the warning yellow: yellow means something to act on, and a lost leg is over.
- The Slip specimen can be built at any valid size from 1 to 9 picks, assembled so no two picks conflict; cannot-combine intentionally starts at 2.
- A leg carrying a state ring takes clearance from the leg above it, so a conflicting pair never reads as one double-struck box.
- Win-probability endpoint rings breathe, with the series held still, no clipping at the canvas edge, and a single static frame under reduced motion.
- Resolved Portfolio detail panels drop a `1 / 1` Picks column and a zero `Returned`, show the settled date as their fourth metric, and carry a box score when the entry took a winner, spread or game total.
- The box score is not settled-only: a live entry on a core market shows it too, scoring the periods already played and dashing the rest, with the totals matching the running score in the header above.
- Every Components-tab card states the surfaces its component ships on — surface, position, viewport, and the phase when that surface arrives later than the one being reviewed.
- On the responsive and mobile review viewports the frame holds the component and nothing else: every specimen's state controls appear in the review bar around it, never inside it. No control is reachable on desktop but not at 768px or 390px.
- The Components tab catalogues an entry as a lifecycle rather than a disconnected state list. Phase 4 Portfolio specimens cover market entries only — single and combo; contest remains in contest-owned documentation. A single runs pregame to settled and splits prop from core market wherever the box score does. A partially voided combo is labelled `1 pick voided`, with the remaining multiplier recalculated; an all-void combo is `Refunded`. The event-page entries panel covers moneyline/winner, spread/puck line, Over and Under totals, game props, player props, and combos minus pregame, because the slip holds that column until kickoff.
- Nothing a customer reads says "leg."
- Slip legs remove inline on pointer and by swipe-to-delete on touch, never both; the minimized desktop launcher shows a count badge and multiplier only.
- The mobile slip launcher always reflects the current selection count and price lifecycle. Empty is `0 picks`; price-changed and repricing states are visible while collapsed; submitting forces the bottom sheet open and cannot collapse.
- The shared `Slip scenarios` section is reviewable under Phase 0 • Universal foundations and covers sports, Mentions, and crypto: empty/one/multiple/all-selected composition; cross-game and mutually exclusive rules; Mention side replacement; crypto single/full-window composition and partial two-of-three validation; separate drafts rather than mixed NFL + Mentions + Crypto entries; logged-out and zero-stake states; balance, stake, bonus, location, KYC, and responsible-play gates; stale/disconnected/reconnecting/session-expired/unknown-result recovery with duplicate-submit prevention; price changed, repricing, unavailable, and temporarily unavailable provider states; submitting/submitted/settling/resolved; pointer and touch removal; desktop embedded/drawer; mobile launcher/bottom sheet; live announcements, focus return, and reduced motion. Its `#slip-scenarios` workspace contains exactly three accessible tabs and one visible panel; `slipDomain=sports|mentions|crypto` restores the selection, Arrow/Home/End follows the shared tab contract, and switching away and back preserves each mounted specimen's in-session controls without scrolling. Three repeated domain sections fail acceptance, and Coverage remains the final section. Mentions never expose `Market suspended` as an earnings-call lifecycle or customer label. [Master slip scenarios](./slip-scenarios.md) is the release checklist.
- Scroll feathers describe real overflow only: the top edge feathers after the pick list has scrolled, the bottom edge feathers only while more content remains, and neither edge stays feathered at its boundary.
- Sports money omits a trailing `.00` for whole-dollar values and keeps grouping separators for large values.
- Adding a selection from a lobby surface leaves the desktop slip minimized; adding from an event page leaves its inline slip in place.
- The NFL slate is the full 16-game week-1 card across all 32 clubs, with kickoffs spread across the real Sunday windows rather than a single time.
- Event-page combos remain hidden for initial launch.
- NFL Markets and league-preview combo cards use the single shared compact combo-card implementation whose approved Home design is the visual source of truth.
- Combo-card hierarchy, typography, spacing, team marks, legs, multiplier, stake-to-payout treatment, compact add action, states, and responsive behavior match across every rendered placement.
- No Markets-specific full-width CTA, proof row, or alternate internal layout is introduced; component QA includes visual regression coverage for each placement.
- Live review fixtures advance on a readable cadence rather than replaying from an origin frame: the base simulation updates every eight seconds with staggered dependent motion, resolved transitions do not pulse, and reduced motion remains static.

### Home Lobby — Phase 5

- Home is absent through Phase 4, then becomes both a working navigation destination and the default route.
- Home is the first product-navigation item; the right action group remains anchored regardless of Search visibility.
- Home works logged in and logged out without fabricating personal activity.
- Recent Winners remains absent until Phase 6, when one shared implementation appears on Home and Markets.
- The Home featured-market rail can use Mention fixtures at launch because Mentions ship in Phase 3; Novel/Culture fixtures remain gated until Phase 11.
- Phase 5 Components may use launched Crypto and Mention market fixtures, but must not use Culture fixture data.
- Home combo modules reuse the shared Phase 4 combo card with no route-specific markup or styling fork.
- The Home leaderboard is one tabbed contest surface with two independently reviewable conditions: highest weekly PnL and highest winning-combo multiplier. Switching tabs updates the criteria copy, columns, and rankings; mobile retains descriptive tab labels and prioritizes the active condition's PnL or multiplier metric.
- Deposit Match is integrated from the upstream project and is not locally forked.
- NHL, Social, NBA, Novel/Culture, Search, and Pick Back Up remain absent until their phases.

### Recent winners section — Phase 6

- The crypto chart uses the full Markets width when no live Mention cards exist. One or two cards occupy the adjacent rail; only additional cards continue below as overflow.
- Markets and Home reuse one shared winner-card presentation and show market winners only; contest winners remain excluded.
- The Markets and Home examples include Sports, Mentions, and Crypto winners instead of filling the row with one league; sports-only destinations remain league-scoped.
- Before Phase 9, winner cards have no public-profile or Follow controls. Fixtures are limited to launched leagues, so NBA winners first appear in Phase 10.
- Cards cover single, combo, numerical-prop, Crypto, and other launched market outcomes without exposing a later-phase taxonomy.
- The full-entry winner modal is independently reviewable in Components with Sports, Mentions, and Crypto fixtures; it reuses the shipping modal opened from the cards.
- Cards have no internal hairline dividers, use normalized surface tokens, and preserve readable payout hierarchy at mobile widths.
- Any copy action uses the filled copy icon, exposes an accessible label, and confirms success without shifting the card layout.
- The section and its leaderboard destination remain fully operable by pointer, keyboard, and touch before Search or Community Picks exists.

### Settings UI refresh (Can pick up whenever) — Phase 7

- Existing profile, account, notification, immutable-field, and linked-account behavior is preserved.
- X linking sits in the Profile card and explains the benefit: claim the X handle and use the custom X profile picture across Longshot. Linked state updates the Settings and account avatars; unlinking is intentionally unavailable.
- The Portfolio profile identity opens Settings. The account avatar is not an inline photo editor, so no `Edit` overlay or unsupported profile-picture action appears on it.
- Invite count is not duplicated into Settings.
- The work may be picked up at any time after Phase 0; Phase 7 is its cumulative-demo position, not a dependency gate.

### NHL market launch — Phase 8

- NHL adds its league control, lobby content, event routes, shared-slip support, and Portfolio lifecycle coverage together.
- NHL reuses the NFL event and shared-slip contract with sport-appropriate data and language.
- Pregame, even-strength live, power play, multiple penalties, empty net, intermission, regular-season overtime, playoff overtime, shootout, Final/Final OT/Final SO, and exceptional-event headers reuse the shared sports contract; logged-in/out, entry/no-entry, loading/error, and suspended markets are demonstrated.
- NHL never shows football possession, down-and-distance, field position, or timeout bars. Manpower, power-play team and countdown, independent penalty clocks, empty-net status, overtime mode, and shootout own one dedicated context row. Shots on goal are expanded-only.
- Desktop and 390px mobile demonstrate expanded and collapsed scoreboards. The compact state preserves score, clock, lifecycle, and NHL context but removes the probability plot and supporting statistics.
- NHL probability motion is event-driven and asynchronous, pauses during intermission, preserves its complete history at final, and never pulses in final or settled states.
- Live score is inline and the Matchup stats trigger is hidden in the live header.
- Game props are distinct from winner/spread/total, alt lines expand correctly, and no visible filter is empty.
- Player rows use one prop per player, aligned L5 label/bars, sequential animation, hover/focus details, and at least one DNP example.
- NHL omits obvious indoor-weather language; outdoor weather formatting has no bullet before its icon.
- Event-page combos remain hidden for initial launch.
- NHL Portfolio coverage ships with the league launch and uses the shared lifecycle-aware presentation plus the applicable Sports single/combo contract.

### Following profiles and community picks (social) — Phase 9

- Public profiles, public activity, profile statistics, follow/unfollow behavior, and Community Picks launch as one testable increment.
- Community cards omit Following chips, use share instead of location, and progressively disclose entries with more than three picks.
- The supplied mixed avatar fixture set is used without repeating one synthetic-character style.
- Profile search remains absent until Advanced Search in Phase 13.

### NBA market launch — Phase 10

- NBA adds its league control, lobby content, event routes, shared-slip support, and Portfolio lifecycle coverage together.
- NBA reuses the shared sports event and slip contracts with sport-appropriate data and language.
- Pregame, live, low-shot-clock, bonus, both-in-bonus, end-of-quarter, end-of-third, halftime, OT, 2OT, Final/Final OT/Final 2OT, and exceptional-event headers reuse the shared sports contract; logged-in/out, entry/no-entry, loading/error, and suspended markets are demonstrated.
- NBA uses basketball possession and numeric timeouts, never football possession art or timeout bars. Shot clock, bonus, period-break, halftime, and overtime copy own a dedicated context row. Team fouls are expanded-only and overtime fixtures demonstrate the reset.
- Desktop and 390px mobile demonstrate expanded and collapsed scoreboards. The compact state preserves score, clock, lifecycle, and NBA context but removes the probability plot and supporting statistics.
- NBA probability motion uses asynchronous frequent small changes with larger late swings, pauses at quarter breaks and halftime, preserves its complete history at final, and never pulses in final or settled states.
- Player rows preserve the shared one-prop-per-player and aligned L5 behavior.
- NBA omits obvious indoor-weather language.
- NBA Portfolio coverage ships with the league launch.
- The full NHL and NBA acceptance matrix, including market, slip, and Portfolio consequences, is [scoreboard-scenarios.md](./scoreboard-scenarios.md).

### Novel and culture markets — Phase 11

- Topic discovery, detail routes, yes/no and multi-outcome selections, settlement rules, compatible slip behavior, Portfolio entries, and winner content launch together.
- Event, person, location, topic, and timing copy is concrete rather than generic.
- Culture Portfolio fixtures cover Scheduled, Live, Closed/settlement pending, Won, Lost, and Invalidated/Refunded through the shipping Portfolio renderer; Push is `N/A` and no custom documentation renderer is accepted.
- Novel/Culture remains absent from filters, footer, Portfolio, winners, and detail routing before Phase 11.

### Markets and topics — Phases 3, 4, 8, 10, and 11

- Phase 3 contains existing Crypto plus a visible top-level Mentions entry point and working earnings-call destinations.
- Recent Winners appears before Search/Community and contains only market winners, using one shared implementation on Markets and Home.
- NHL and NBA sections appear only with their event routes.
- NFL launches in Phase 4, after Mentions in Phase 3. Novel/Culture follows in Phase 11; each remains absent from filters, discovery, Portfolio, and winners until its own launch.
- Topic icons and copy are specific, recognizable, and consistent across lobby/detail surfaces.
- Each new topic type extends the shared slip in its own launch phase, on a compatible detail surface.
- Each new topic type also extends Portfolio data and presentation in its own launch phase; no taxonomy waits for a later Portfolio catch-up phase.

### Search foundation — Phase 12

- Search is completely absent before Phase 12.
- Foundation covers the overlay, recent and suggested searches, results for launched leagues, markets, contests, and topics, semantic icons, keyboard navigation, and useful no-result recovery.
- Foundation results open concrete destinations: filtered league markets, a specific market or matchup, the contest lobby, or a filtered topic list.
- Default, focused, typeahead, completed-query, keyboard-highlighted, aggregate-entry and no-result states are independently reviewable at desktop, 768px and 390px.
- Search indexes only content that has launched by the selected cumulative phase.

### Advanced search — Phase 13

- Advanced predictive text works while typing and Enter opens the expected destination or aggregated result view.
- Winner, Moneyline, Passing yards, player, team, and profile queries return only available content.
- Player results open a player page with all open props and thresholds, the next matchup, team/position context, and current injury or availability status.
- Out players and teams without games explain the condition and recommend a relevant alternative rather than ending the flow.
- Profile follow/following, team scheduled/recommended-alternative, player available/questionable/out, selected-prop, aggregate-group and aggregate-empty states are independently reviewable at all three widths.

### Portfolio inclusion — Phases 3, 4, 8, 10, and 11

- Existing Crypto visual anatomy and financial behavior pass regression while the declared BTC and Multi lifecycle coverage remains complete.
- Every launched selection taxonomy renders its complete applicable lifecycle before its launch phase is accepted. Unsupported states are visibly documented as `N/A`; acceptance never depends on a fabricated card, status, financial result, or recovery path.
- Numerical props show current progress against target; details use “Combo,” never “SGP.”
- Sports singles cover Pregame, Live, Final/settlement pending, Won, Lost, Push, Void/Refunded, corrected, and applicable event operations. Sports combos cover Pregame, 2–9-pick Live, Final/settlement pending, Won, Lost, pushed/voided-pick repricing, corrected, and full refund.
- Mentions and Culture each cover Scheduled, Live, Closed/settlement pending, Won, Lost, and Invalidated/Refunded; Push is `N/A`. Culture uses the shipping Portfolio renderer with Culture-specific identity and evidence language, not a custom React specimen.
- Crypto BTC and Multi entries each cover Live, Settling, Won, and Lost while preserving their sparklines, direction chips, and live/frozen/completed graph anatomy. Scheduled, Push, and entry-level Void are `N/A` and are not inferred from price or data-recovery conditions.
- Contests cover Scheduled, Live, Final/results pending, Won, Out of the money, and Canceled/Refunded for one or multiple entries. Push and Void are `N/A` as contest placement outcomes.
- The shared `section=portfolio` audit contains exactly five accessible tabs and one visible panel inside `#portfolio-scenarios`; `portfolioDomain=sports|mentions|crypto|culture|contests` restores the active family, and changing tabs preserves the shared viewport plus every family's existing scenario query value without scrolling. Five repeated domain sections fail acceptance, and Coverage remains the final section.
- Each selected scenario is reviewable as a desktop card/right-hand sidepanel and a mobile card/bottom sheet, with identical lifecycle and financial meaning.
- The shared Portfolio scenario audit is reviewable from the Phase 0 foundation controls; product Markets and Portfolio surfaces remain reviewable in their owning launch phases.

### My entries inclusion — baseline Crypto and Phases 3, 4, 8, and 10

- The shared `section=entries` audit uses `SharedEntriesScenarioDocumentation` and delegates the active visible cards to `SportsEntriesPanel`, `MentionEntriesPanel`, or the integrated Crypto `EntriesList` / `LiveEntryCard`. A documentation-only replica fails acceptance.
- One **Entry scenarios** workspace at `#entries-scenarios` exposes exactly three accessible Sports, Mentions, and Crypto tabs in a tablist named **Entry scenario domains** and one visible `entries-scenarios-panel`. `entriesDomain=sports|mentions|crypto` restores the active tab; switching domains swaps the controls and desktop/mobile specimen without discarding any domain's existing query-backed settings or scrolling the page. Three long repeated specimen sections fail acceptance.
- Sports controls cover moneyline/winner, spread/puck line, Over and Under total, game prop, player prop, and combo. Live, Won, Lost, Void, combo-only Recalculated, none, one-entry, and multiple-entry scenarios are directly reviewable.
- Mentions controls cover single Yes, single No, and multi-term combos in Live, Pending/Under review, Won, and Lost states with none, one, and multiple entries. Phrase facts stay `Mentioned` / `Not mentioned`; they do not inherit entry-level Won/Lost labels. Mobile uses the existing activity flow, not a new My entries tab.
- Crypto controls cover single asset/single window, single asset/multiple windows, all three assets/single window, and all three assets/multiple windows with Up and Down examples, In play, Settling, Early loss, Data gap, Won, Lost, none, one entry, and multiple entries. Early loss retains unresolved windows; Data gap preserves the last confirmed facts without inferring Lost.
- Entry-level result and pick-level evidence are both visible. Required compound cases include all-hit, mixed hit/pending, confirmed miss with remaining unresolved picks, one void with recalculation, all void/refund, and domain-specific pending/settling where applicable.
- Sports and Mentions omit authenticated empty entry surfaces; Crypto desktop omits its empty panel. Crypto mobile keeps its persistent My entries tab and shipping empty-state CTA. Omission leaves no blank reserved panel.
- `entriesViewport=both` shows the desktop rail and domain-appropriate mobile surface together by default; `desktop` and `mobile` isolate a shell. Financial values, ordering, grouping, entry status, and pick results are identical across shells. A 768px capture verifies the intermediate reflow.
- Sports/Crypto mobile My entries is inline tab content; Mention entries sit in the mobile activity flow. Both use ordinary page/section scrolling, have no dialog semantics, scrim, drag handle, focus trap, or dismiss action, and are never substituted with the Portfolio detail sheet.
- Entry and pick statuses are text-perceivable, progress rails expose value/target/unit, meaningful transitions are politely announced without announcing every feed tick, and reduced motion preserves the resolved value without animation.
- The Market-type coverage matrix behaves as an accessible index: each distinct Over/Under, Yes/No, and Crypto one/multiple-window row writes `entriesDomain`, changes only that domain's type, preserves viewport/result/count and other-domain controls, promotes `none` to `single`, normalizes Sports `partial` and single-window Crypto `early-loss`, updates the shareable query plus `#entries-scenarios`, scrolls to the consolidated workspace, and focuses the selected `entries-domain-tab-*` control.
- [My entries sidepanel scenario contract](./entries-scenarios.md), the route matrix, rendered-page tests, and visual baselines agree before any market launch is accepted.

### Accessibility and visual verification — all phases

- Live scores, transcripts, odds, slip counts, provider/recovery states, and submission certainty use appropriately scoped and debounced announcements; decorative chart motion is never the only status signal.
- Mobile sheets trap focus, provide an accessible close path, and return focus to the launcher or triggering control. Pointer and touch dismissal paths are verified separately.
- `prefers-reduced-motion` removes nonessential pulse, count-roll, price-flash, and sheet travel while preserving state changes and progress meaning.
- Screenshot regression coverage uses the canonical 1440px desktop, 768px responsive, and 390px mobile viewports across Components and In Context. Bottom sheets are captured open and immediately visible, not below the review fold.
- The release evidence and manual checks are maintained in [Accessibility verification](./accessibility-verification.md) and [Visual regression matrix](./visual-regression-matrix.md).

### Current open verification and remediation

- Mentions mobile slip sheets are not ready to sign off until initial focus, focus trapping, Escape dismissal, and focus return to the launcher are implemented and retested.
- Compact Mention outcome and “more” controls must meet the universal 44 × 44px minimum touch-target requirement.
- The master Slip scenarios documentation route must not create page-level horizontal overflow at the canonical 768px responsive viewport.
- These are current release blockers, not additions to the product model. The documented Mentions lifecycle, completion semantics, mobile bottom-sheet pattern, and accessibility contract remain authoritative.

### Popular players — Phase 14

- Components documentation includes both **Popular players** and **On a hot streak**; neither rail is represented only by Analytics & metrics.
- Popular players contains the six highest-action player lines across the currently open launched-league slate.
- On a hot streak contains only players whose fixture supports the stated 4-of-last-5 form. It does not masquerade as the same ranking as Popular players.
- Both rails reuse the launched player-prop renderer, preserve the same selection and slip behavior, and expose default and selected specimens.
- Closed, suspended, unavailable, stale, or unlaunched-league lines do not appear as playable inventory. Empty data collapses the affected rail without leaving an empty card shell.
- Home and Markets show the same ordered inventory and selection state. Desktop, 768px and 390px prove density, overflow, touch targets and the downstream slip update.

### Pick Back Up (Personalized home section) — Phase 15

- Pick Back Up distinguishes active contests, live market positions, previously visited items, and logged-out alternatives.
- The section does not fabricate personal activity for logged-out users.
- Community Picks remains part of the Phase 9 Social increment and is not duplicated here.
- Contest live/settled, Crypto position live/closed/won/lost, sports selected/unselected, and logged-out recovery are independently reviewable in Components and In Context.
- The logged-out alternative is a first-class specimen, not a contract-only note, and its action enters the existing authentication flow.
- Desktop, 768px and 390px preserve destination, status and financial meaning without turning the personalized rail into a second Portfolio.

### Final — Phase 16

- Route/state matrix, feature flags, analytics, accessibility, supported browsers, responsive layouts, live/resolved lifecycles, and provider failures have release evidence.
- No earlier phase leaks a later phase when selected in the demo control.
- Rollback behavior returns users to the last complete phase without broken links or incompatible persisted slip/portfolio state.

## Demo-control acceptance

- Every customer-facing phase whose content or actions change by authentication exposes logged-in/logged-out states.
- NFL slip-state controls render only while the NFL slip is visible and expanded.
- Invite-count controls render only while the account panel is expanded.
- Demo controls remain above account-panel/modal scrims, remain usable on mobile, and never emit customer analytics.
- Component specimens appear only in the phase that owns them and are paired with an in-context view where useful.
