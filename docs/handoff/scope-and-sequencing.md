# Scope and sequencing

## Sequencing principles

- Preserve the current Contests-first product until Home Lobby launches in Phase 5; Home then becomes the first and default destination.
- Establish tokens and interaction behavior before product-specific surfaces.
- Refresh existing low-dependency surfaces early. Settings is shown in Phase 8 for the cumulative prototype, but it is non-blocking and can be picked up whenever after foundations.
- Extend the existing slip as part of each first market-type launch, so its new states are always demonstrated on a compatible selection surface.
- Launch every new market taxonomy as a complete vertical slice: lobby discovery, detail/event experience, compatible slip behavior, and Portfolio lifecycle support ship together.
- Launch earnings-call Mentions first, then the wider Mention and Novel/Culture expansion, Home, NFL, the consolidated Social phase, Search foundation, NHL, and NBA.
- Build Home first, then add the shared Recent Winners module to both Markets and Home in Phase 7 so later surfaces reuse one implementation.
- Consolidate public profiles, following, and Community Picks into one Social phase. Keep profile search in Advanced Search.
- Build Search foundation once the initial NFL and non-sports inventory exists, then expand its supported queries cumulatively as NHL and NBA launch before Advanced Search.
- Treat every demo phase as cumulative and feature-gated.
- Give each product phase two review subsections: `n.a Components` isolates only what that phase introduces or materially extends; `n.b In context` assembles those components in the working surface.

## Phase plan

### Phase 0 — Universal foundations

- Map existing routes, data sources, state models, component ownership, analytics/API dependencies, and upstream projects.
- Confirm baseline behavior for Contests, Crypto, Portfolio, Settings, account panel, and slip.
- Normalize color, typography, spacing, radius, surface, divider, icon, focus, and motion tokens; establish Steradian and Inter roles.
- Establish responsive container, sticky-header, gutter, navigation, and footer contracts while preserving Contests as the default route.
- Implement shared buttons, tabs, segmented controls, pills, directional links, toggles, accordions, focus/locked/error states, and reduced-motion behavior.
- Own modal and bottom-sheet shells as universal Phase 0 overlay components. Later phases provide domain content but must reuse the shared anatomy, focus trap and return, background-scroll lock, Escape/scrim dismissal, overflow rules, and breakpoint behavior. Mobile bottom sheets use the shared grab handle and safe-area padding and do not add a redundant close X. Single-choice sheets use full-width radio rows and one trailing Icon Library `Check` on the current value; action, multi-select, detail, and completion sheets do not.
- Centralize the shared Slip, My entries, and Portfolio scenario contracts as dedicated Phase 0 sections. All three use the same URL-backed accessible tab primitive and one visible panel: Slip selects Sports/Mentions/Culture/Crypto while preserving mounted in-session controls, My entries selects Sports/Mentions/Crypto/Culture while preserving each family's query-backed controls, and Portfolio selects Sports/Mentions/Crypto/Culture/Contests/Streaks evidence while preserving the shared viewport, all six families' scenario queries, and Sports/Mentions composition. Portfolio-dependent controls canonicalize as a unit before rendering: Mentions uses one pick for Single and 2–9 for Multiple without changing protected registry semantics; Contest uses **1 entry**/**Multiple entries** as complete shapes; Crypto keeps its protected review keys distinct from the actual shipping asset/window shapes. Portfolio exposes only those six registry-backed category tabs, with Sports first/default; it adds no synthetic registry, Browse-all, coverage, or provenance record. Streaks is required Portfolio scope and covers the six shipping Ready, Voided pick, Pending pick, Completed, Expired, and Incorrect/ended states; a voided pick remains Active rather than becoming an entry-level Void. Cross-market slip conflicts reuse the shipping slip and its standard remove-one behavior; they do not create a separate-slip flow or CTA. Their coverage matrices remain last. My entries audits market/composition, entry and pick results, a separate No entries state and unbounded positive entry counts, desktop rails, and each domain's mobile My entries tab; it is not a Portfolio bottom sheet. See [My entries sidepanel scenario contract](./entries-scenarios.md).
- Keep the main foundation inventory limited to system-level primitives. Do not preview product components, Home, Search, future routes, Search-result rows, or Deposit Match there.

### Phase 1 — Contest lobby UI refresh (denser UI)

- Refresh the existing route with the denser layout, revised Streaks treatment, featured cards, section headers, filters, tabs, and contest rows.
- Show at most two featured cards in the customer-facing section.
- Keep the featured-card family selector in Demo Controls, not in customer UI.
- Preserve mechanic-specific behavior: authenticated Crypto Daily keeps its prediction slider/input and dual actions, while its logged-out state removes the non-actionable rail/input and condenses to prize plus sign-up; Outcast keeps its crowd/outcast visualization and single entry action; other types use the compact prize-and-action treatment.
- Preserve canonical Streaks and contest artwork. Catalog Streaks progress/reward interactions and directory Open/Live/Settled states, including logged-out, compact mobile, and settled-winner variants.
- On mobile, keep entry chips right-aligned in the contest identity, omit a redundant Live row label, remove the final-row divider, compact the handoff into the footer, and make feedback actions full width.
- Preserve existing contest navigation and product behavior. Do not add Deposit Match to Contests.
- `1.a Components`: Streaks interaction states, featured-card family and auth variants, contest metadata, and directory row states (including embedded lifecycle tabs).
- `1.b In context`: refreshed Contest lobby.

### Phase 2 — Referral invite count sidepanel card

- Add the invite count to the existing invite/referral row.
- Show only when `inviteCount > 0`; hide for zero, missing, invalid, or unavailable values without reserving badge space.
- Preserve existing Settings/Portfolio routing, sign out, session expiration, focus management, and responsive behavior.
- Keep Refer & Earn routed to the existing referrals page and preserve the full-row address copy interaction.
- On mobile, Notifications and Account share the same stable bottom-sheet height; changing tabs must not resize or shift the sheet.
- `2.a Components`: positive-count invite row, hidden zero/unavailable states, and the preserved full-row address copy target.
- `2.b In context`: existing account panel.

### Phase 3 — Earnings-call Mentions

Revised 2026-08-09: Phase 3 launches earnings calls only. The wider mention category — scheduled
speeches, broadcasts, press conferences — moves to Phase 4, and the earnings-call schedule is cut
from the lobby.

- Add multi-term earnings-call cards for scheduled company calls: each term or phrase resolves
  Yes or No for the call. Standalone single-term cards arrive with the wider Mention taxonomy in
  Phase 4. Count-threshold ("said N or more times") markets are not supported.
- Company identity is the ticker chip, not photography: on an earnings surface the company is the
  subject, and a grid of tickers reads as a calendar where a grid of stock photos does not.
- No earnings-call schedule block, and no schedule demo control. Superseded 2026-08-06; the
  original requirement was a three-state fixture for a busy day, Nebius Q2 2026 on Aug 12 at
  8am ET, and a day with no scheduled calls.
- Include subject, event context, terms, timing, related markets, settlement rules, and winner
  content. Earnings markets resolve to the company's investor relations, not Longshot.
- Extend the shared slip and Portfolio with earnings outcomes and active/live/resolved
  states.
- The product lifecycle is `Scheduled → Live → Closed → Resolved`. The isolated header
  specimen uses the three visual moments `Pre-call → Live → Post-call` because Closed and
  Resolved share the same completed-header anatomy. Do not expose `Suspended` as a call state;
  show feed or pricing interruptions as temporary unavailability on the affected outcomes and slip instead.
- Keep call-specific Activity/Chat in the desktop support rail at every Mention lifecycle. In Scheduled, the actionable slip leads; a submitted pre-call entry appears beneath it with every locked Yes/No side intact and no call result yet, followed by Activity/Chat. It does not add a redundant Upcoming badge. At live and settled states, remove the pre-live slip while My entries continues to precede Activity/Chat. A draft does not become an entry until submission, and settled outcomes come from the declared result rather than the odds display.
- Mobile Mention detail uses a 24px title, an edge-to-edge odds chart without a local surface or inset, and no lifecycle chips.
- Expose the surface as **Mentions** in lobby filters, footer, and other launched discovery
  surfaces only now; earnings calls are its only inventory until Phase 4.
- `3.a Components`: multi-term earnings-call card, detail header, embedded live audio,
  scheduled term outcome selector, live observation row, closed result-review row, resolved
  mentioned/not-mentioned fact row, multi-outcome pre-call chart, rules, related market, slip, and
  shipping Portfolio card/detail in scheduled, live, closed/settlement-pending, and resolved states.
  The live audio replaces the pre-call chart while the call is running; closed and resolved remove
  probability history entirely. Mobile Portfolio detail uses the shipping bottom sheet.
- Phase 3 Components state controls are not yet fully shareable: header, outcome, and slip state
  are desktop-local, and the URL-backed Earnings Portfolio selector is hidden in framed review.
  Responsive/mobile lifecycle approval uses the mirrored outer review controls and shareable component-state URL.
- `3.b In context`: earnings discovery, detail, slip, and Portfolio slice.

### Phase 4 — Novel and culture markets

- Add the wider Mention taxonomy and general non-sports topics beyond existing Crypto and earnings-call Mentions.
- Implement topic cards plus Culture fixtures for the shared yes/no and multi-outcome detail, settlement, related-market, slip, and Portfolio foundations launched in Phase 3.
- Treat Culture timing as optional. Omit an unknown event date from discovery, detail, chat, Search, and active entries; retain a factual resolution date once the event is confirmed. Do not turn a proxy market deadline into a claimed event schedule.
- Extend the shared slip and event-entry data with Novel/Culture outcomes without forking their renderers. A submitted Culture selection persists into **My entries** on the same detail page. The source market's Open/Resolved factual lifecycle remains available in every cumulative phase at or after Phase 4; Portfolio entry controls use Active/Won/Lost.
- Multi-outcome Culture markets say **Select Yes or No for any film. You can make multiple picks.** and preserve each selected Yes/No side. Outcome rows resolve to factual `Resolved Yes` / `Resolved No`; only the enclosing entry settles as `Won` / `Lost`.
- Culture in-context review includes text-only and bespoke-outcome-artwork variants. Artwork appears only when each outcome has a distinct supplied image, such as film posters; event-level thumbnails stay in discovery and the detail header instead of repeating in every outcome row. The variant changes only visual identity; behavior, accessible naming, and outcome semantics remain shared.
- Add the original four shipping Portfolio fixtures—binary Open/Resolved and multi-outcome Open/Resolved—plus a settled Culture winner fixture. Preserve those protected IDs and extend the Portfolio review with standalone, binary, and multi-outcome Active/Won/Lost entry controls; Culture Void is implemented. The winner belongs to the Phase 4 Culture data set but first becomes customer-visible when the shared Recent Winners module launches in Phase 7.
- `4.a Components`: only the net-new binary and multi-outcome Novel/Culture collection cards. Outcome selectors, detail, related markets, slip, and Portfolio are unchanged Phase 3 foundations and are therefore demonstrated with Culture fixtures in context rather than re-cataloged.
- `4.b In context`: Novel/Culture discovery, detail, slip, and Portfolio slice.

### Phase 5 — Home Lobby

- Enable the already-visible first-position Home label and switch the default landing route from Contests to Home. Its route and content remain unavailable before this phase.
- Assemble core Contest, market, Crypto, Mentions, Culture, Deposit Match, referral, and the shared tabbed leaderboard contest with PnL and winning-combo conditions. Recent Winners is intentionally absent until Phase 7.
- **Updated Aug 26 — cumulative Home order:** use one DOM sequence at every width: **Latest updates → Featured markets → Deposit Match → NFL → Featured contests → Recent winners → Crypto → Community picks → Leaderboard** as those modules unlock. Preserve the supporting anchors: Trending after Featured markets; Deposit Match immediately before NFL; Popular players after NFL; NBA after Crypto; Hot streaks then referral after Community picks; NHL immediately before Leaderboard. Hidden or not-yet-launched modules leave no reserved space.
- Do not expose NFL fixtures, matchup cards, sports combo modules, sports slip selections, or sports Portfolio entries. Those join the cumulative Home only when NFL launches in Phase 6.
- Keep NFL, Social, Search, NHL, NBA, and Your updates hidden until their phases.
- Support logged-in and logged-out Home without fabricating personal activity.
- `5.a Components`: the individual cards, rows, controls, banners, charts, and actions that Home introduces. It does not recreate any complete Home section or the Home page; unchanged foundations remain visible only in context.
- `5.b In context`: logged-in and logged-out Home Lobby.

### Phase 6 — NFL market launch • September 9, 2026

- Add NFL discovery with working event destinations. Phase 6 replaces the early flat header with the Markets parent and inline market hierarchy. Do not show a parent Sports filter while NFL is the only launched league; that label arrives with NHL in Phase 18.
- Ship the full week-1 slate: 16 matchups across all 32 clubs, dated Sep 10-14, with kickoffs spread across the real windows (Thursday night, Sunday 12pm, 3:05pm, 3:25pm, and 7:20pm, Monday night) rather than a single time.
- Add NFL event headers for pregame, live, final, delayed, suspended, rescheduled, no contest, postponed, and canceled; ship the win-probability chart, core and alternate lines, player/game props with a Milestones / O-U surface toggle, L5, DNP, lineups/injuries, per-matchup chat, rules, and matching entry consequences. Settlement pending and stat correction remain entry/Portfolio statuses.
- Mobile presents the event page as tabbed sections rather than one long scroll; desktop keeps the single scroll.
- Extend the existing Crypto slip to NFL singles and combos, including cannot-combine, price-unavailable, price-changed, suspended/locked, and repricing states.
- Extend Portfolio with NFL singles, combos, game markets, and player/game props in active, live, resolved, void/refund, suspended, rescheduled, settlement-pending, and stat-correction states.
- Introduce the shared compact combo and matchup modules on NFL discovery and the already-launched Home without creating Home-specific forks.
- `6.a Components`: 16 cards — the combos/matchups hero block, compact matchup card, combo card, scoreboard, stats overlay, market card, alt lines, prop row and L5, prop spotlight, lineups & injuries, slip, slip warnings, event-page entry panel, NFL Portfolio cards, NFL Portfolio sidepanel, and the Home matchup discovery card that joins the cumulative Home in this phase.
- Phase 6 Portfolio documentation covers market entries only: single and combo. Contest entries remain in the contest-owned documentation and must not appear as a Phase 6 type or state.
- Mobile slip and entry-detail specimens use their shipping bottom-sheet anatomy. Review controls remain outside the phone frame, and Demo Controls initialize minimized so the reviewed surface is visible on arrival.
- `6.b In context`: NFL Markets, event, slip, Portfolio, and cumulative Home integration.

### Phase 7 — Market lobby + Recent winners section

- Launch the shared Recent Winners section on Markets and the already-launched Home Lobby.
- In the all-Markets view, place up to two live Mention cards in the rail beside the crypto chart. Only third-and-later cards appear below as overflow; with no live Mention cards, the chart uses the full row.
- Market lobbies show market winners only. Home may mix one representative contest winner into the shared Recent Winners presentation.
- Remove card hairlines, normalize surfaces, and support single, combo, and numerical-result disclosure.
- Surface the settled Culture winner fixture that shipped with the Phase 4 Culture data set alongside the already supported Sports, Mentions, and Crypto winner content.
- `7.a Components`: four top-level specimens—Winner card, Section preview, Winner detail modal, and Analytics & metrics. Section preview compares all supported market and contest families side by side using the production card renderers. Winner card owns Market/Contest families; Market adds Single/Combo and Sports/Mentions/Crypto/Culture, while Contest adds Roster/Survivor/Classic lineups/Crypto Twitter/Crypto Dailies. Dependent controls cover Crypto BTC/ETH/SOL/Multi-asset, Culture Yes / No or Multi-selection, and NBA/Daily Survivor. The modal leads with multiplier and payout, uses a bare 44px X, and reuses the settled My Entries/Portfolio row for detailed Sports legs; the nine-leg fixture title is **9 pick combo**. The combined lobby reuses Phase 6 matchup discovery in context rather than re-cataloging it.
- `7.b In context`: Recent Winners on Markets and Home with a representative Sports, Mentions, Crypto, and Culture mix; sports-only destinations remain scoped to their launched leagues.

### Phase 8 — Settings UI refresh (Can pick up whenever)

- Refresh the existing Settings page using current tokens and component patterns.
- Place X account linking in the Profile card, with the benefit of claiming the X handle and using its profile picture across Longshot.
- Linked X state updates the account avatar and has no unlink control in this prototype.
- Preserve existing profile, account, notification, immutable-field, and connection behavior.
- This work can be implemented any time after Phase 0; its numeric position only describes the cumulative demo.
- `8.a Components`: field groups, locked values, linking controls, switches, and save states.
- `8.b In context`: refreshed Settings route.

### Phase 9 — Transaction history

- Add a signed-in account destination between Portfolio and Settings.
- Group newest-first USDC deposits and withdrawals, Credits additions and expirations, and separate Market/Contest entry and Won payout records.
- Exclude Reversed until a real operational requirement and customer-facing explanation are defined.
- Use the customer term **Credits** and the existing stacked-coin icon. Do not use “bonus credits.”
- Keep ordinary Credits use in entry/Portfolio activity rather than duplicating it in the wallet ledger.
- Provide All, Deposits, Withdrawals, Credits, Markets, and Contests type filters plus All time, Last 7 days, Last 30 days, and Last 90 days; responsive transaction details; and loaded, loading, combined-filter-empty, and synchronized error/retry states. Loading has one concise live announcement.
- `9.a Components`: exactly seven shared-renderer cards—Type filter, Ledger row, Date group, Transaction details, Empty state • guidance, Loading state, and Error recovery. Analytics remains a behavioral contract rather than a card.
- `9.b In context`: complete Transaction history page reached from the Account panel.
- See [Transaction history contract](./transaction-history.md).

### Phase 10 — Completed contest nudge

- Reuse the latest Contest lobby, Streaks, and Crypto Dailies reference surfaces rather than introducing a separate appendix-only shell.
- Confirm a Streaks selection before submission, show a 200ms spinner-backed submitting state, then replace the editable state with a locked confirmation and Share your entry / Done actions.
- After a completed Streaks or Crypto Dailies entry, show the shared Market and Contest cards inline under **While you wait**; order Market above Contest where the surface is vertical.
- Consolidate page state in the master Demo controls and reuse the shared navigation, breadcrumb, tabs, buttons, cards, icons, tokens, and responsive overlay behavior.
- `10.a Components`: confirmation dialog, submitting/locked state, shared cross-sell cards, and demo-state controls.
- `10.b In context`: current Contest lobby, internal Streaks route, and Crypto Dailies route.
- See [Completed contest nudge](./completed-contest-nudge.md).

### Phase 11 — Your updates MVP

- Show a compact **Your updates** section at the top of Home only for eligible live Sports, Mentions, or Culture markets owned by the signed-in user.
- Hide the entire section when no eligible live market exists or the user is logged out. Live contests, Crypto, generic discovery, and filler content are out of MVP scope.
- `11.a Components`: the shared live-market update card.
- `11.b In context`: explicit **MVP · Live markets** and **MVP · Hidden** states.

### Phase 12 — Following profiles and community picks (social)

- Launch public profile destinations, public activity, profile statistics, and follow/unfollow state together.
- Add Community Picks cards with identity, time, selections, multiplier, reactions, share, and progressive disclosure beyond three picks.
- Allow up to five active unique reactions per Community Pick; at five, omit the plus/Add reaction control and restore it only after the visible unique count falls below five.
- Rank eligible entries from followed profiles ahead of other Community Picks, rerank immediately on Follow/Following changes, and preserve one visible entry per supported domain before duplicate-domain inventory.
- Populate the Community feed from every supported entry domain—Sports, Crypto, Mentions, and Culture—rather than treating it as a sports-only rail. Use compact one-line pick copy and domain-appropriate identity marks.
- Exclude five-minute Crypto windows, revalidate featured entries against current availability and combination rules, and replace an ineligible card with the next eligible entry using an announced reduced-motion-safe transition.
- Keep a complete BTC + ETH + SOL window grouped visually while counting its three underlying picks. Block a same-interval multi-asset + single-asset Crypto combination with window-specific recovery copy.
- Treat the card multiplier as the copy control for the whole authored entry: add every missing pick atomically and preserve distinct Mentions phrases such as Line Watcher's “Cash” and “Gigawatt” Yes selections.
- Auto-open the slip after every selection, including Copy to slip and tail actions. Measure conversion against this V1 default; discovery-first slip burial is deferred.
- Aug 28: treat explicit Tail/Fade as the only creator-attribution entry point. Stake changes are allowed; exact same-side Tail or all-opposite Fade picks are required, and a submitted entry with any manual reconstruction or added/removed/replaced/duplicated/mixed-source pick is ineligible. The current model evaluates the final submitted shape, not temporary pre-submission edit history.
- After a positive-profit settlement only, deduct 2.5% of gross winner payout, create one Creator fee Markets row per winning entry for the source creator, and notify the creator. Repeat entries from one person count separately; notification aggregation keys on source creator, source entry, and Tail/Fade action. A group says **Display Name + N others tailed/faded your entry and won**; a single drops the `+ N others` clause. The displayed additional-people count is unique while the fee remains per entry. Body copy omits the source-entry title and never calls one winner a leader. Tail says **Here’s $X.XX on top of your original winnings**; Fade says **Here’s $X.XX for your trouble**. Activating the notification navigates to the creator's own Portfolio and opens the relevant source-entry details as a side panel on larger viewports or a bottom sheet on smaller viewports. No celebration emoji appears, and the fee uses positive accent green. Documentation renders grouped and single examples for both actions. Copy, submit, loss, break-even, fully void/refunded or otherwise non-profit, and submitted edited/mixed entries create nothing; partial voids follow the positive-profit gate.
- V1 external sharing links to the selected Portfolio entry sidepanel. Bespoke Community Picks share cards remain open rather than committed.
- Defer Crypto Community Pick entries to V2 and mark the disabled topic accordingly in documentation.
- Do not show a separate non-interactive Following badge on Community Picks cards. Keep the shared interactive Follow/Following toggle in the card header above 720px; at 390px the linked public profile owns the Follow action.
- Use a mixed supplied avatar set rather than repeating one synthetic style.
- Keep profile search out until Advanced Search.
- `12.a Components`: profile identity/activity, follow state, community cards, reactions, and disclosure variants.
- `12.b In context`: Home Community Picks and linked public profiles.
- The normative Phase 12 scenario and interaction source is [Social scenarios](./social-scenarios.md); these sequencing bullets do not replace it.

### Phase 13 — Culture and mentions activity feed

- Promote the shipping rules disclosure to the Phase 0 `UniversalAccordion`, then render one simple contained instance per selectable Culture question and Mention term inside Resolution rules / mobile Info. Grouped events use multiple independent disclosures; Moderna uses five. Begin with sentence-case market summaries—no shared "How this event resolves" intro or visible "Market rules" label. Use darker `--color-surface-raised`, not lighter `--color-surface-subtle`, and separate siblings through spacing/fill rather than strokes or dividers. Summary text uses `font-weight: 400` and clamps to two visible lines with an ellipsis while retaining the complete accessible name and complete rule content on expansion. Contract-specific criteria and source association stay inside each accordion, and no redundant event-level source row follows. At 720px and below, remove the rules renderer's outer fill, radius, and padding so the cards sit directly in the selected Info tab. Outcome rows and derivative cards, slips, or Portfolio do not render disclosures.
- Add one public Activity / Chat support experience on Culture and Mention market pages. When at least one public entry exists, Activity is first and Chat second. With zero public entries, including a new account, omit Activity: desktop and tablet retain Chat and Resolution rules in the shared panel, while phone layouts retain Chat and keep resolution rules in Info.
- Each feed item identifies the person, relative time, and complete public entry. Singles show one exact outcome and side; combos retain every authored outcome and side inline.
- Keep the feed market-specific, newest first, and readable to signed-in and signed-out viewers wherever the market is public.
- `13.a Components`: the authoritative handoff report, dedicated comment-chip specification, and Culture/Mention specimens using the exact shipping renderer.
- `13.b In context`: canonical Culture and Mention detail pages. At 721px and above, the main-column panel starts on Activity when public entries exist and otherwise retains Chat plus Resolution rules. At 720px and below, Chat and eligible Activity are flat market-level sections and resolution rules remain in Info.
- [Phase 13 activity contract](./phase-13-activity-contract.md) is normative for new versus reused work, all non-happy states, actions and destinations, responsive behavior, and “done means” acceptance.
- Required review widths are 1512px, 768px, and 390px. Activity question copy uses 14px / 20px above 900px and 12px / 16px at 900px and below. Comment-chip overflow is based on rendered width; only >1px overflow scrolls, at the documented 24px-per-second speed and endpoint pauses.
- Every behavior and New / Reuse existing / Unchanged item must preserve its Phase 13 **View example** link. This visual map and the normative contract advance together; neither Components nor sequencing prose may introduce a second interpretation.

### Phase 14 — Market context

- Add **What people are saying** directly after the outcome list on eligible desktop and tablet market-detail pages. On phone it is the first section in **Info**, not part of **Picks**.
- Render two opposing, market-specific X posts by default, with no visible **Case for Yes/No** header or card outline; stance remains structured accessible metadata.
- Extend the same phase to single- and multi-question resolved markets with **What happened**, neutral title-case results from explicit settled sides, and complete per-question authoritative non-duplicative resolution evidence. Remove pre-resolution opinion takes after settlement; make both complete states reviewable through the URL-backed in-context control and avoid turquoise/orange labels, all caps, outlines, and colored stance rails.
- Use Longshot’s dark surfaces, tokens, typography, spacing, radii, and focus treatment; do not load live X embeds or white third-party iframe chrome.
- Map takes to exact outcome IDs on independently resolving or multi-outcome markets, including the Ox Alpha review fixture.
- Permit a one-post **Current evidence** fallback only when no credible opposing source is available or launch timing requires it; zero sources suppress the section.
- `14.a Components`: binary, multi-outcome, one-source fallback, single-question resolved, and mixed-outcome multi-question resolved evidence specimens. Binary component 1 is the exhaustive URL-backed harness for all eleven required `componentState` values, including text-only, image, captioned-video, loading, failure, signed-out, and reduced-motion paths.
- `14.b In context`: a Culture market detail using the same shipping renderer below its outcomes, with URL-backed Open / Resolved / Multi-question resolved review states.
- The normative scenario and implementation source is [Market context scenarios](./market-context.md). In context is canonical; Components reuses the shipping renderer. The contract includes new/reused/unchanged boundaries, all non-happy states, action destinations, media and validation fallbacks, and “done means” acceptance.

### Phase 15 — Search foundation

- Reveal Culture collection-card category/topic chips in multi-card lobbies now that Search makes the taxonomy useful for discovery; keep them hidden through Phase 14 and in a one-card Culture lobby.
- Introduce the search bar and overlay, recent and suggested searches, and canonical results for content launched through Phase 15: NFL, games/events, markets, specific contests, topics, and aliases.
- Provide semantic icons, useful no-result states, keyboard navigation, and focus behavior.
- Include useful historical content with explicit Resolved/Settled non-actionable treatment and valid detail/results destinations.
- Treat contracts, outcomes, thresholds, assets, organizations, and subjects as aliases that open their canonical parent without preselecting a side.
- Gate sports queries by launch phase: NFL is searchable when Search launches in Phase 15, NHL joins in Phase 18, and NBA joins in Phase 19.
- Include both launched Culture market shapes in the source-derived candidate inventory without fabricating unknown timing.
- Do not index profiles, teams, players, or aggregate concepts yet; those arrive in Advanced Search.
- Before Phase 15, Search is absent rather than disabled or faded.
- `15.a Components`: representative input, overlay, recent, league/event/topic, lifecycle/alias, keyboard, and recovery specimens, followed by the complete generated Phase 15 coverage audit.
- `15.b In context`: overlay, keyboard flow, and destination opening.

### Phase 16 — Trending markets

- Add one shared mixed-domain Trending markets module to Home and the Markets lobby immediately after Search foundation.
- Add the same ranked destinations to the focused, empty-query Search results.
- `16.a Components`: shared Trending markets rail and focused Search treatment.
- `16.b In context`: Home, Markets, and Search use the same ranked source without destination or content drift.

### Phase 17 — Your updates fast follow

- Add a change digest to Home that summarizes the highest-priority meaningful changes since the user's last visit across contests, positions, combos, Streaks, leaderboard/PnL periods, and strong-intent market revisits.
- Select one primary story and at most two supporting stories. Rank action due before live risk/material delta, then result, achievement, and reminder; never fill a vacancy with generic discovery.
- Assemble one story per stable object, aggregate multiple owned entries, and supersede obsolete intermediate events with the latest useful state.
- `17.a Components`: the shared update-card anatomy; Action, Live delta, Boundary, Multi-entry, Result, and Achievement evidence variants; selection-contract documentation; logged-out recovery; and no-meaningful-change behavior.
- `17.b In context`: **Your updates** on Home using the Mixed priority, Live changes, Results, Celebrations, Actions & reminders, Multi-entry, and No meaningful change fixture feeds.
- Preserve source-product financial and lifecycle semantics, especially projected versus realized values. The full scenario matrix is [Your updates scenarios](./your-updates-scenarios.md).

### Phase 18 — NHL market launch • September 29, 2026

- Introduce the parent Sports filter with NFL and NHL league controls only when NHL destinations work.
- Extend the shared sports event foundation for NHL terminology, markets, props, lifecycle, L5, slip, and Portfolio states without inheriting football-only possession, down-and-distance, field position, or timeout bars.
- Demonstrate period/clock, manpower and independent penalty clocks, empty net, intermission, regular-season versus playoff overtime, shootout, Final/Final OT/Final SO, expanded/collapsed scoreboards, and every downstream market/slip/Portfolio consequence defined in `scoreboard-scenarios.md`.
- Add NHL leagues, events, teams-as-event-aliases, and markets to the foundational Search inventory only from this phase onward.
- Omit obvious indoor-weather copy.
- `18.a Components`: NHL matchup, markets, player L5, complete scoreboard scenario controls, slip, and Portfolio variants.
- `18.b In context`: NHL Markets, event, slip, and Portfolio slice.

### Phase 19 — NBA market launch • October 20, 2026 projected

- Add NBA to the Sports filter and Markets lobby only when its destinations work.
- Add NBA leagues, events, teams-as-event-aliases, and markets to the foundational Search inventory only from this phase onward.
- Extend the shared sports event foundation for NBA terminology, markets, props, lifecycle, L5, slip, and Portfolio states without inheriting football possession art or timeout bars.
- Demonstrate quarter/clock, basketball possession, numeric timeouts, shot-clock urgency, bonus and team fouls, quarter breaks, halftime, OT/2OT, Final/Final OT/Final 2OT, expanded/collapsed scoreboards, and every downstream market/slip/Portfolio consequence defined in `scoreboard-scenarios.md`.
- Omit obvious indoor-weather copy.
- October 20 is a planning projection until the NBA confirms 2026–27 Opening Night.
- `19.a Components`: NBA matchup, markets, player L5, complete scoreboard scenario controls, slip, and Portfolio variants.
- `19.b In context`: NBA Markets, event, slip, and Portfolio slice.

### Phase 20 — Advanced search

- Suggest complete queries as the user types.
- Player searches open a player-specific page with every open prop, all available thresholds, the next matchup, team/position context, and current injury or availability status.
- Team searches are first-class, return every canonical match for ambiguous city/abbreviation queries, and show the next scheduled game or a relevant alternative when no game is available.
- Queries such as Winner, Moneyline, and Passing yards open matching options across every available game.
- Add people search by display name or handle while preserving follow state from Phase 12.
- Avoid dead ends by explaining unavailable results and offering relevant alternatives.
- Dynamic team, player, profile, and concept results participate in versioned recent history.
- Ordinary result rows omit redundant trailing kind labels. Preserve meaningful historical lifecycle states, concise contest metadata, and the basketball glyph for Basketball Daily Roster.
- A healthy player with zero playable markets reads **No open options**; do not pair **Available** with a zero-option count.
- Demo Controls expose clickable example queries that populate/open Search and collapse the controls for immediate review.
- `20.a Components`: representative predictive, team ambiguity, player availability, profile follow, market concept, dynamic recent, recovery, player destination, and aggregate destination specimens, followed by the cumulative generated Phase 20 coverage audit.
- `20.b In context`: player, team, aggregate-market, and people-search flows.

### Phase 21 — Popular players

- Home and the Markets lobby add a Popular players section highlighting six player lines with the most action across the open slate.
- The league lobby's `On a hot streak` rail — players clearing their line in four of their last five games — launches in the same phase. Both are prop-discovery rails driven by aggregate play, so neither ships before the other.
- `21.a Components`: the popular-player line card and the hot-streak card.
- `21.b In context`: both sections on Home and on the Markets lobby.

### Phase 22 — Final

- Complete responsive, accessibility, keyboard, touch, reduced-motion, lifecycle, analytics, error, and regression validation.
- Expose the release-readiness audit at `?phase=22&section=components`; it organizes cumulative evidence and adds no customer-facing inventory.
- Use the Components review modes to verify the same specimen and state at desktop, 768px intermediate-responsive, and 390px mobile widths. Framed states are URL-backed and reachable from the outer toolbar; the intermediate mode is required evidence for tablet/narrow-desktop reflow rather than an optional browser-resize check.
- Confirm phase flags do not expose unavailable routes, filters, search results, portfolio types, or Home modules.

## Shell and cumulative-phase rules

- In signed-in product context for Phases 1–5, the desktop header is one flat row. With open Mention and Culture inventory, Phase 3 uses `Contests / Crypto / Mentions / Portfolio / Leaderboard`; Phase 4 inserts Culture after Mentions; Phase 5 prepends Home to produce `Home / Contests / Crypto / Mentions / Culture / Portfolio / Leaderboard`. With zero open Mention or Culture markets, omit the affected destination from the row and return an active unavailable category to the next available market destination. Logged-out navigation omits Portfolio, and Phase 0 hides the product header. Home is absent through Phase 4, so Contests remains the default; Home launches and becomes the default in Phase 5.
- Mentions is absent before Phase 3 and whenever zero Mention markets are open. Culture is absent before Phase 4 and whenever zero Culture markets are open. Phase 6 replaces the early flat market labels with the Markets parent and inline market categories; both children remain governed by their open-inventory gates. Leading and trailing hairlines enclose that group, and the Phase 15 Search field yields width so the desktop header remains one row.
- From Phase 11 onward, Markets precedes Contests in the desktop navigation and mobile drawer. Search is absent before Phase 15. Without Search, Deposit Match and the profile avatar remain right-aligned as one action group. On signed-in mobile product surfaces, the wallet amount remains visible directly beside the avatar; Deposit Match stays hidden from the compact header.
- Refer & Earn is not a top-navigation item. It remains available from the account panel and footer.
- Footer destinations are capability- and inventory-gated: Crypto is baseline; Mentions can appear from Phase 3 under that name only while open inventory exists; Novel/Culture appears at Phase 4; NFL appears at Phase 6 and becomes Sports at Phase 18.
- Customer-facing phases expose logged-in/logged-out controls whenever authentication changes the experience.
- Demo-only controls are contextual: featured Contest variants live only in Demo Controls; the current sports/league slip state appears only while the slip is visible and expanded; invite count appears only while the account panel is expanded.
- Context phases 3, 4, 6, 8, and 11 provide a Markets/Portfolio switch. Transaction history and Social do not use that market-surface switch.
- Demo fixtures follow phase and inventory gates. Do not inject routes, navigation labels, sports selections, Search results, Portfolio types, footer links, or Home modules before their owning phase, and do not retain a Mentions destination when zero Mention markets are open.
- Mobile product surfaces use 16px left/right margins. Tap targets are at least 44×44px.

## Upstream and existing ownership

| Capability | Status | This project owns |
| --- | --- | --- |
| Deposit Match | Earlier project | Placement and regression only; not implementation or visual redesign |
| Crypto markets | Existing | Integration and cross-surface consistency; not a rebuild |
| Crypto slip | Existing | Extension to new market types and provider/correlation states |
| Contest lobby | Existing | Dense visual/UI refresh |
| Portfolio | Existing with Crypto | Each new market taxonomy and its refreshed active/live/terminal presentation ships with that market launch; terminal entries retain explicit Won/Lost/Void result language where applicable |
| Settings | Existing | UI refresh and hierarchy changes; non-blocking after foundations |
| Account panel | Existing | Referral invite count sidepanel card only |
| Home | Net new | Home Lobby in Phase 5, NFL modules in Phase 6, Recent Winners in Phase 7, Your updates MVP in Phase 11, Social in Phase 12, Trending markets in Phase 16, Your updates fast follow in Phase 17, and Popular players in Phase 21 |
