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
- Required responsive QA uses the three canonical review modes—390px mobile, 768px responsive, and 1512px desktop—without collision or horizontal page overflow. Additional widths remain exploratory checks rather than unrecorded release gates.
- Mobile product content uses 16px left/right margins and all interactive tap targets are at least 44×44px.
- Copy, icons, surfaces, typography, spacing, and terminology use shared tokens/contracts rather than page-local approximations.
- Customer-facing wall-clock copy uses lowercase compact meridiem with no preceding space and omits `:00` on whole hours (`7pm`, `7:20pm`, `11:59pm`). Ranges use one suffix (`10–10:05am`). Date/time metadata generally uses ` • ` (`Mar 8 • 7pm`), but Portfolio cards and details use a comma between the date and time (`Mar 8, 7pm`) and reserve bullets for state or other metadata. Required zones follow the compact time (`7pm CT`). Game clocks, countdowns, durations, and machine timestamps are exempt.
- Analytics and logging contain no sensitive account, wallet, or personally identifiable payloads.
- Demo controls reproduce the required states without becoming production navigation or altering customer analytics.
- Components review supports a direct, shareable URL for every card and inspectable state. The URL encodes the phase, Components section, card index, `desktop`, `responsive`, or `mobile` viewport, and the active framed-review state. QA uses real 768px and 390px renderings rather than scaled desktop previews. State controls that would otherwise be hidden inside a frame are mirrored in the outer review toolbar.

## Phase-specific release gates

### Foundations and shared UI — Phase 0

- The main foundation specimen covers inventory, token roles, responsive shell rules, and universal interaction primitives only; dedicated Slip, My entries, and Portfolio audit sections sit beside it without becoming customer routes.
- The specimen is private, complete, and mapped to production names.
- `SectionHeader` is the universal title/support/action-or-status row for customer sections at desktop, responsive 768px, and mobile 390px. A single More/View all action or trailing live status remains right-aligned and vertically centered against the title block on the same row at every width; it never stacks beneath the title or drops to its lower edge. Phase 0 renders the production component in its previews. Customer pages must consume this renderer directly: parallel page-local shells, including the retired `recentWins__head` pattern, fail acceptance. Domain CSS may set surrounding section rhythm but may not override the component's internal alignment, title/support gap, action position, or breakpoint behavior.
- At mobile widths, every standard customer page shell (`page`, Home, Contests, and lobby routes) keeps exactly 32px between its final content item and the top edge of the footer. Routes must not restore the former 24px/120px split; footer-internal top padding begins after this shared canvas gap.
- Default, hover, focus, pressed, selected, disabled, locked, error, loading, and reduced-motion states are demonstrated.
- Product navigation, Home, Search, future routes, Deposit Match, Search-result rows, matchup selectors, L5, contest cards, Mention cards, and social components remain absent from the foundation-primitives inventory. Later-domain fixtures may appear only inside their named cross-vertical audit section.
- `?phase=0&section=slips#slip-composition` selects the consolidated workspace's Conflicts tab and renders one canonical Sports + Mentions cross-market conflict inside the shipping slip shell. The panel does not repeat equivalent vertical pairings or expose a pairing selector. Both incompatible picks remain visible and removable, the warning names both incompatible product verticals, and the footer reads **Remove picks to continue** until the conflict is cleared. The shared warning begins 8px below the final pick across embedded, drawer, and mobile-sheet presentations; a detached 12px or 20px gap fails acceptance. **One game per combo** is reserved for Sports picks spanning fixtures; **These picks can’t be combined** remains the within-vertical conflict fallback. An attempted-selection card, a **Start [market] slip** CTA, or any separate-slip facsimile fails acceptance.
- `?phase=0&section=entries` opens the shared My entries audit and renders the shipping Sports, Mentions, integrated Crypto, and Culture entry implementations. Its default comparison shows the desktop embedded rail beside the domain's mobile My entries tab. The mobile half is not a Portfolio bottom sheet.

### Contest lobby UI refresh (denser UI) — Phase 1

- The existing lobby route, contest destinations, and Open/Live/Settled behavior still work.
- Dense Streaks, featured cards, 24px headings, 24px card padding, 12px chips, free treatment, and whole-card activation match the requirements. Featured-card titles remain directly adjacent to their medallions at the standard 12px gap, while their metadata chips sit beneath and align with the same title block at every desktop width.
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
broadcasts move to Phase 4.

- Earnings discovery, detail routes, multi-term outcomes, settlement rules, compatible slip behavior, Portfolio entries, and winner content launch together.
- The surface is labelled **Mentions** from Phase 3, even while its first inventory is earnings calls only. The wider mention category arrives in Phase 4.
- Discovery carries no earnings-call schedule block. Superseded 2026-08-06; the schedule and its busy-day / Nebius Q2 2026 / no-calls demo control were cut.
- Earnings calls use concrete company, quarter, timing, and word/phrase copy, and resolve to the company's investor relations.
- Phase 3 catalogues only the multi-term earnings-call shape. Standalone single-term cards are excluded until the wider Mention taxonomy launches in Phase 4; count-threshold Mention markets are unsupported.
- Phase 3 Components includes the shipping embedded live audio panel. It starts muted with no waveform visible, labels the state **Live**, centers the label and elapsed time within one 20px metadata row, and exposes one mute/unmute action. While audible, the waveform uses the dedicated neutral audio token; the live dot uses calm opacity-only motion and is static under reduced motion. The panel replaces the pre-live odds chart for a live call.
- Phase 3 Components includes the shipping Portfolio entry card and detail presentation in Scheduled, Live, Closed/settlement-pending, Won, Lost, and Void states. The detail is a desktop sidepanel and a mobile bottom sheet, both rendered by the Portfolio implementation rather than a documentation replica.
- Earnings markets remain absent from filters, footer, Portfolio, winners, and detail routing before Phase 3; the remaining mention markets stay absent before Phase 4.
- The isolated earnings-header specimen exposes three visual moments: **Pre-call**, **Live**, and **Post-call**. Closed and Resolved share the same completed-header anatomy, while the in-context page and outcome row retain the full Scheduled → Live → Closed → Resolved product lifecycle. `Suspended` is not an earnings-call lifecycle; feed or pricing failures appear as temporary unavailability in outcome and slip coverage. The actionable draft slip exists only while the call is Scheduled. Switching to Live, Closed, or Resolved clears any stale draft, closes an open mobile slip sheet, locks outcome controls, and replaces the desktop slip rail with submitted entries and call-specific chat. Live-confirmed phrase facts carry into Closed and can settle an entry early when they fully decide it; final unresolved facts still use declared fixtures rather than displayed odds. A drafted, unsubmitted selection never appears as an entry.
- The Phase 3 outcome-row specimen covers Scheduled selection, both live variants (`Not mentioned yet`, `Mentioned`), and both resolved results (`Not mentioned`, `Mentioned`). Scheduled mobile rows omit the standalone percentage and keep the term beside two 44px Yes/No buttons. Unresolved desktop live rows keep the supporting sparkline to a 160px column; once a term becomes `Mentioned`, both the sparkline and redundant 100% label are removed and the factual chip moves to the right-aligned result position. Closed and Resolved variants use plain right-aligned result text instead of chips; an unresolved Closed phrase reads `Under review` in warning yellow. Resolved variants use the declared fixture to select the actual phrase result. Phrase rows and entry legs never say `Won` / `Lost`; those labels are reserved for the entry-level settlement and payout summary.
- Phase 3 Mention entry cards keep the phrase primary and the submitted **• Yes/No** side secondary in tone. Scheduled preserves a real entry submitted from the open slip; in Live, Closed, and Resolved review states, the Entry control owns the rail so No entry, Placed, and two-card Multiple fixtures remain deterministic after any earlier submission.
- Mobile Mention detail uses the 24px title role, has no extra right inset, and keeps the odds chart free of an added background or inset padding.
- Mobile Mention detail uses the shared event-section tabs: **Mentions** (or **Results** after the call), optional **My entries**, **Info**, and **Chat**. The header and scheduled probability/live-audio surface remain above the tabs; the selected section alone renders beneath them. Mention outcome rows sit directly on the page surface with no enclosing card, rounded shell, or horizontal row inset; dividers and 44px controls retain their structure. Selecting Chat pins the tab rail beneath the global navigation. The Chat surface owns the remaining viewport, keeps its safe-area-aware composer fixed to the bottom edge, and scrolls only the message feed above it. My entries tab content starts directly with the entry cards and does not repeat the tab name as a visible heading. Omitting an empty entries panel also removes its tab.

### Novel and culture markets — Phase 4

- Topic discovery, detail routes, yes/no and multi-outcome selections, settlement rules, compatible slip behavior, and Portfolio entries launch together. The settled Culture winner fixture is also prepared here for its first customer-visible placement when Recent Winners launches in Phase 7.
- Event, person, location, topic, and known timing copy is concrete rather than generic. An unknowable Culture event date is omitted everywhere instead of being replaced by a proxy deadline; a resolved surface may add the factual date after confirmation.
- The Bieber binary card/detail has no future date and resolves from confirmed birth information. The awards market says **Select Yes or No for any film. You can make multiple picks.** because its film outcomes resolve independently.
- Phase 4 review exposes **Selection artwork: With images / Without images** on Culture detail. With images renders compact 1:1 artwork only for outcomes with distinct supplied images, such as the individual film posters; outcomes that only have event-level art remain text-only, so the Moderna logo appears in the event identity rather than repeating on every row. Without images preserves the text-only baseline. Artwork is decorative identity support and never changes the outcome’s accessible name, selection behavior, settlement, or mobile 44px controls.
- Culture discovery reuses `OutcomeSelectorButton`: binary cards expose shared Yes and No quick picks, and each visible awards row is a direct Yes quick pick. Pointer, touch, Enter, and Space open detail with exactly one matching contract/side prefilled. The outcome wrapper is a labelled group; every accessible name contains the contract, side, and spoken multiplier. Card View remains the navigation action; `+N more` is plain supporting text whose area routes through that card target rather than becoming another button. Interactive controls are siblings—never nested buttons.
- The category is labelled **Culture** consistently in navigation, collection headings, event breadcrumbs, footer links, and accessibility names; no customer-facing surface calls the category `More`.
- Open detail pages omit a redundant `Open` header chip, including when timing is unknown and omitted; selectable outcomes and the active slip already communicate availability. The Open lifecycle remains applied in every cumulative phase at or after Phase 4, not only while Phase 4 is selected. Resolved pages retain factual resolved metadata after the slip leaves.
- Submitting either binary or multi-outcome Culture selections creates a persistent event entry. The detail rail shows that same entry beside chat after submission and keeps it through the resolved review; factual outcome rows use `Resolved Yes` / `Resolved No`, while `Won` / `Lost` is reserved for the entry summary.
- Mobile Culture detail uses the same event-section tabs as sports and Mentions: **Picks** (or **Results** once resolved), optional **My entries**, **Info**, and **Chat**. Picks/Results outcome rows sit directly on the page surface with no enclosing card, rounded shell, or horizontal row inset; dividers and 44px controls retain their structure. Selecting Chat pins the tab rail beneath the global navigation. The Chat surface owns the remaining viewport, keeps its safe-area-aware composer fixed to the bottom edge, and scrolls only the message feed above it. Once pinned, the navigation and section rail use one shared translucent slab; neither child retains a second fill, blur pass, or divider that would create horizontal banding. My entries content does not repeat a visible heading beneath the selected tab. The mobile slip remains a separate sheet owned by the Picks tab.
- Recent Winners first shows settled Culture entries in Phase 7, covering the Bieber binary fixture and the awards multi-selection fixture. Markets and Home reuse the same card presentation.
- Novel/Culture remains absent from filters, footer, Portfolio, and detail routing before Phase 4; its winner data remains hidden until the Phase 7 Recent Winners surface launches.

### Home Lobby — Phase 5

- Home is absent from the Phase 1–4 flat desktop header and exposes no route or content. Phase 5 introduces it as both the first working destination and the default route.
- With open inventory, the signed-in Phase 3 header uses `Contests / Crypto / Mentions / Portfolio / Leaderboard`; Phase 4 inserts Culture after Mentions; Phase 5 uses exactly `Home / Contests / Crypto / Mentions / Culture / Portfolio / Leaderboard`; logged-out omits Portfolio. At zero open Mention or Culture markets, the affected destination is absent from desktop, mobile, inline-category, and footer navigation, and an active unavailable category returns to the next valid market destination. From Phase 6, launched leagues lead the expanded desktop Markets category row, followed by `Culture / Crypto / Mentions`; the footer Markets column mirrors that category priority after its optional **All markets** and Sports/NFL links. The footer does not expose **All markets** until the combined Markets lobby arrives in Phase 6. The right action group remains anchored regardless of Search visibility.
- Leaderboard is no longer a placeholder label: desktop navigation, the mobile drawer, Recent Winners, and the Home **Full leaderboard** action all open the embedded supplied destination. The shared header remains the only navigation inside that route, Weekly is the default state, and PnL/Combo plus Daily/Weekly/Monthly controls remain functional.
- At 1512px and below the supplied Leaderboard geometry and breakpoints remain unchanged. On wider monitors its independent document reaches the same 1760px outer cap and 1560px maximum content width as the application shell, with a 100px internal gutter.
- Home works logged in and logged out without fabricating personal activity.
- **Updated Aug 26 — Home ordering acceptance:** desktop and mobile use the same semantic DOM order: **Latest updates, Featured markets, Deposit Match, NFL, Featured contests, Recent winners, Crypto, Community picks, Leaderboard**. Do not use breakpoint-specific CSS ordering. Keep Trending after Featured markets, Deposit Match immediately before NFL, Popular players after NFL, NBA after Crypto, Hot streaks and referral after Community picks, and NHL before Leaderboard. Apply the existing phase, authentication, eligibility, and inventory gates without reserving blank slots.
- On mobile, Phase 5 adds Home as the first drawer destination and the wordmark also returns to Home from every route. Before Phase 5, the Home drawer row is absent and the wordmark remains a non-interactive label.
- Recent Winners remains absent until Phase 7, when one shared implementation appears on Home and Markets.
- The Home featured-market rail can use Mention fixtures at launch because Mentions ship in Phase 3 and Culture fixtures because Culture ships in Phase 4. It obeys the same open-inventory gate as navigation: a featured Mention or Culture market is present only while that category has open markets, and the rail is absent from Home when neither category does. Home never renders a card whose category has been removed from navigation.
- **Updated Aug 26 — Featured markets carousel:** with both categories available, Home presents three ranked Featured market cards in one horizontal carousel on desktop and mobile. The section must use the Phase 0 shared `SectionHeader` for its 20px title role, supporting-copy rhythm, content gap, vertically centered right action, and directional-link behavior; bespoke Featured-market header CSS fails acceptance. Desktop exposes three cards across at the standard content width; narrower widths retain a visible next-card cue and swipe/trackpad scrolling. Selection previews never exceed two visual rows: compact topics may wrap within two rows, while sentence-length multi-selection markets show one selection plus the shared Mentions-style transparent tertiary `+N more` count. A filled summary selector, Featured-only overflow pattern, or full multi-selection list in the Home card fails acceptance. The overflow behavior keys off the rail's available width, not browser width alone: at 900px and below—including the 768px documentation review frame—the viewport reaches the trailing 16px page gutter and every card stretches to one shared row height. The trailing feather is present when more content follows; the leading feather remains absent on the first card and appears only after horizontal scrolling hides content to the left. Both use a restrained 76% overlay opacity so they signal overflow without obscuring the adjacent card. This scroll-aware boundary rule also applies to Recent Winners and Community Picks. Within 8px of the endpoint, the trailing feather disappears and the rail stops at the standard 16px inset without exposing an empty tail. Cards snap to the leading edge, preserve the More markets destination, and continue to respect the category inventory gate.
- **Updated Aug 26 — Featured card metadata:** the category appears once in the topic chip and is absent from the subtitle. The subtitle retains only non-duplicative event/timing metadata. Preserve a bullet between an event period and its date (`Q2 2026 • Aug 11`), then use a comma between the date and time (`Aug 11, 8am`). Mention selection chips are label-only and never append odds. Culture multi-selection previews retain the representative selection's multiplier on the same row; omitting that Culture price fails acceptance.
- **Updated Aug 26 — Home Crypto capacity:** the standalone full-width Home Crypto row exposes five simultaneous desktop windows—two past, the live window, and two upcoming windows. The shared Crypto route remains at its default desktop capacity, and mobile retains its existing compact treatment.
- **Updated Aug 26 — Day 1 Community Picks:** Home renders a maximum of two ranked Community Pick cards on desktop and mobile. Expiry replacement preserves the two-card cap and fills a vacated position whenever another eligible V1 entry exists.
- Phase 5 Components may use launched Contest, Crypto, Mention, and Culture fixtures only. NFL fixtures and sports-dependent modules remain absent.
- NFL matchup and combo modules join Home in Phase 6 and reuse the shared NFL renderers with no route-specific markup or styling fork. Home matchup rails render three `CompactMatchupCard` instances beside the featured combo on desktop, then preserve all three in the horizontal mobile rail. They retain the horizontal mobile team/time/team anatomy and selection behavior documented by the NFL component specimen.
- The Home leaderboard is one tabbed contest surface with two independently reviewable conditions: highest weekly PnL and highest winning-combo multiplier. Switching tabs updates the criteria copy, columns, and rankings; mobile retains descriptive tab labels and prioritizes the active condition's PnL or multiplier metric.
- Deposit Match is integrated from the upstream project and is not locally forked.
- NFL, NHL, Social, NBA, Search, and Your updates remain absent until their phases.

### NFL market launch — Phase 6

- NFL discovery and dense NFL matchup/market cards launch with the event routes as Phase 6 replaces the Phase 1–5 flat header with the Markets parent and inline market hierarchy. NFL is available in that hierarchy, but a parent Sports label remains absent until NHL creates a true multi-league group in Phase 18.
- Every NFL card destination is available and working; the phase contains no orphan event route that cannot be discovered from Markets.
- The NFL phase demonstrates compatible NFL selection context on NFL lobby or event surfaces; it never demonstrates an NFL pick beside the Crypto chart.
- Existing Crypto submissions remain unchanged while NFL singles and combos can add, remove, replace, reprice, and submit through the shared slip.
- Cannot combine, price unavailable, price changed, suspended/locked, and repricing states preserve context and enforce the correct submission gate.
- NFL Portfolio rows/details ship in this phase and cover active, live, resolved-win, resolved-loss, void/refund, suspended, rescheduled, settlement-pending, stat-correction, and partial/error states as applicable.
- Phase 6 is the latest source of truth for NFL Portfolio documentation. Phase 0 must mirror every Phase 6 fixture, customer label, Single market assignment, card/detail mapping, operational outcome, and the live-Combo-only 2–9-pick control. Any Phase 0-only NFL regression fixture must be named as supplemental, remain outside the Phase 6 catalogue, and must not redefine the Phase 6 readiness claim.
- The demo can switch between Markets and Portfolio without changing phase.
- Price changes cannot submit until acknowledged; repricing cannot double-submit.
- Pregame, live, final, delayed, suspended, rescheduled, settlement-pending, stat-correction, no-contest, postponed, and canceled headers are demonstrated with matching market/slip and Portfolio consequences.
- Live score is inline and the Matchup stats trigger is hidden in the live header.
- Game props are distinct from winner/spread/total, alt lines expand correctly, and no visible filter is empty.
- Player rows use one prop per player, aligned L5 label/bars, sequential animation, hover/focus details, and at least one DNP example.
- Mobile event pages present tabbed sections with Markets and My entries controlled independently. Eligible live inventory keeps Markets available, while a submitted entry adds My entries, so live NHL/NBA states may expose Markets, My entries, Info, and Chat together. Game markets and player props share Markets, the scoreboard hero stays above the tab row, and desktop remains one scroll. An authenticated customer with no entry does not receive an empty My entries tab.
- On mobile the winner pair sits between the probability chart and the tab row, the market table shows spread and total without a horizontal scroll, and the standalone Key player props section is suppressed in favour of the All props Featured category.
- Mobile event pages render no footer hat and no site footer; both return on lobby surfaces.
- Event chat renders its feed, reply and reaction controls, and the Phase 0 `ChatComposer`, with the composer's sign-in gate in place when logged out. Sports, Mentions, Culture, and Crypto use that one component rather than local composer markup. The Phase 0 Components page exposes signed-in reply-ready and signed-out gated states. A sendable draft shows a solid primary 36px send disc with the exact filled `PaperPlaneRight` glyph from Icon Library node `1:541`; an empty draft shows the same glyph with its disabled fill. On desktop, a finite panel scrolls the feed while keeping the composer pinned at its bottom, including below a My entries panel. On mobile it has no panel container, and the emoji and GIF pickers open fully in view.
- The player-prop list carries a Milestones / O-U surface toggle that switches every row at once, defaulting to Milestones.
- Lineups & injuries opens on real positions and an injury report, and is omitted entirely on matchups where neither club has posted a report. Its closed state is the heading alone; projected-versus-confirmed is stated on the list once opened.
- On mobile the lobby matchup market card shows the winner only, with no sideways scroll, and still carries its kickoff time and broadcaster. Desktop shows all three market columns with their headings.
- Every slip provider message renders through the one shared notice component, so the Components-tab catalogue cannot drift from the shipped treatment. All of them are warnings on the warning fill with the WarningFill mark; a message exists only while submission is blocked, and there is no message once it is not.
- The slip never shows two messages at once: with several conditions true it shows the highest-ranked (composition, then leg, then price) and reveals the next as each is fixed.
- An entry whose every pick has cleared its line reads as won while the game is still running — pill, treatment and payout — without waiting for the whistle. An entry holding a pick that cannot be decided from a stat line, such as a winner or a spread, waits for settlement.
- A busted leg's rail is a spent grey, never the warning yellow: yellow means something to act on, and a lost leg is over.
- The Slip specimen can be built at any valid size from 1 to 9 picks, assembled so no two picks conflict; cannot-combine intentionally starts at 2.
- A leg carrying a state ring takes clearance from the leg above it, so a conflicting pair never reads as one double-struck box.
- Open sports and market probability charts reveal their series left-to-right over the shared 700ms timing, then fade in endpoint dots and begin the endpoint-ring signal. The settled series remains still, nothing clips at the canvas edge, and reduced motion or a resolved chart renders one final static frame immediately.
- Compact single-series market charts do not show the persistent `30 days ago` / `Today` scale row or leave blank space for it; time remains available through chart inspection.
- Resolved Portfolio detail panels drop a `1 / 1` Picks column and a zero `Returned`, show the settled date as their fourth metric, and carry a box score when the entry took a winner, spread or game total.
- The box score is not settled-only: a live entry on a core market shows it too, scoring the periods already played and dashing the rest, with the totals matching the running score in the header above.
- Every Components-tab card states the surfaces its component ships on — surface, position, viewport, and the phase when that surface arrives later than the one being reviewed.
- On responsive and mobile review viewports the frame holds the component and nothing else; applicable state controls belong in the outer review bar. Phase 3 meets this gate for header, outcome, slip, and Earnings Portfolio selectors: each selected state is mirrored through `componentState` and restored by copied 768px/390px review links.
- The Components tab catalogues an entry as a lifecycle rather than a disconnected state list. Phase 6 Portfolio specimens cover market entries only — single and combo; contest remains in contest-owned documentation. A single runs pregame to settled and splits prop from core market wherever the box score does. A partially voided combo is labelled `1 pick voided`, with the remaining multiplier recalculated; an all-void combo is `Refunded`. The event-page entries panel covers moneyline/winner, spread/puck line, Over and Under totals, game props, player props, and combos minus pregame, because the slip holds that column until kickoff.
- Nothing a customer reads says "leg."
- Slip legs remove inline on pointer and by swipe-to-delete on touch, never both; the minimized desktop launcher shows a count badge and multiplier only.
- With zero picks, the shipping mobile slip launcher is absent. The first pick reveals it; price-changed and repricing states are visible while collapsed, and submitting forces the bottom sheet open and cannot collapse. Documentation may separately render an empty slip specimen.
- The shared `Slip scenarios` section is reviewable under Phase 0 • Universal foundations and covers Sports, Mentions, Culture, and Crypto: empty/one/multiple/all-selected composition; source-specific Ready defaults (one selection for Sports, Mentions, and Culture; two complete future windows, six legs, and a $50 amount for Crypto); cross-game and mutually exclusive rules; Mention and Culture side replacement; the baby-gender binary Culture market and a multi-outcome awards event; Crypto single/full-window composition and partial two-of-three validation; cross-market conflicts with both picks visible in the real slip until one is removed; logged-out and zero-stake states; insufficient balance, minimum amount, maximum amount, and bonus eligibility checks; wallet-funding fixtures; stale/disconnected/reconnecting/session-expired/unknown-result recovery with duplicate-submit prevention; price changed, repricing, unavailable, and temporarily unavailable provider states; submitting/submitted/settling/resolved; pointer and touch removal; desktop embedded/drawer; mobile launcher/bottom sheet; live announcements, focus return, and reduced motion. Every rendered scenario, including wallet funding, configures the shipping domain slip rather than a documentation facsimile. Numbered section 01 is one `#slip-workspace` with exactly five accessible outer tabs—Core, Conflicts, Recovery, Eligibility, and Funding—and one visible outer panel; all five panels stay mounted behind native `hidden` states so their in-session controls survive a round trip. Stable panel links are `#slip-scenarios`, `#slip-composition`, `#slip-recovery`, `#slip-eligibility`, and `#slip-funding`, with legacy `#slip-states` selecting Conflicts. Inside Core, `slipDomain=sports|mentions|culture|crypto` backs exactly four domain tabs and one visible `slip-scenarios-panel`; all four specimens remain mounted. Both tab levels follow the shared Arrow/Home/End contract without scrolling. Four repeated domain sections fail acceptance; Warnings and domain language are section 02, and Coverage remains the final section 03. Mentions never expose `Market suspended` as an earnings-call lifecycle or customer label. [Master slip scenarios](./slip-scenarios.md) is the release checklist.
- Scroll feathers describe real overflow only: the top edge feathers after the pick list has scrolled, the bottom edge feathers only while more content remains, and neither edge stays feathered at its boundary.
- Sports money omits a trailing `.00` for whole-dollar values and keeps grouping separators for large values.
- Adding a selection from a lobby surface leaves the desktop slip minimized; adding from an event page leaves its inline slip in place.
- The NFL slate is the full 16-game week-1 card across all 32 clubs, with kickoffs spread across the real Sunday windows rather than a single time.
- Event-page combos remain hidden for initial launch.
- NFL Markets and league-preview combo cards use the single shared compact combo-card implementation whose approved Home design is the visual source of truth.
- Combo-card hierarchy, typography, spacing, team marks, legs, multiplier, stake-to-payout treatment, compact add action, states, and responsive behavior match across every rendered placement.
- No Markets-specific full-width CTA, proof row, or alternate internal layout is introduced; component QA includes visual regression coverage for each placement.
- Live review fixtures advance on a readable cadence rather than replaying from an origin frame: the base simulation updates every eight seconds with staggered dependent motion, resolved transitions do not pulse, and reduced motion remains static.

### Recent winners section — Phase 7

- The crypto chart uses the full Markets width when no live Mention cards exist. One or two cards occupy the adjacent rail; only additional cards continue below as overflow.
- The Mention inventory control has distinct 0, 1, 2, and 3 stops so both density boundaries are directly reviewable. Any standalone market collection containing exactly two cards expands to two equal full-width columns; an empty third column fails acceptance.
- Markets and Home reuse one shared winner-card presentation. The all-Markets and league-lobby feeds remain market-only; Home may include one representative contest winner.
- Later cumulative phases continue to render that shared presentation; Social and discovery additions must not introduce a second Recent Winners card fork.
- Every Recent winners section shows no more than three cards; the full category fixture inventory remains available through Components review controls.
- **Updated Aug 26 — mobile overflow cue:** the loaded Recent winners rail uses the mobile NFL carousel's two-sided 48px edge feathers so partially clipped cards soften at either boundary; Community Picks preserves its shared leading page margin and trailing feather. A trailing feather is visible only while content remains beyond the viewport: once the rail is within 8px of its scroll endpoint, it disappears so the last card is not falsely presented as clipped. Rails stop when the final card reaches the standard 16px end inset—do not add the feather width as scrollable padding or expose an empty tail. Loading and error winner states do not render the overflow feather.
- Recent Winners has no one- or two-card loaded state in Components or customer surfaces: Components shows one complete three-card row and Loading only.
- The Markets and Home fixture pool includes Sports, Mentions, Crypto, and Culture winners instead of filling every position from one league; each section displays the first three relevant cards, while sports-only destinations remain league-scoped.
- Before Phase 12, winner cards have no public-profile or Follow controls. Fixtures are limited to launched leagues, so NBA winners first appear in Phase 19.
- Cards cover single, combo, numerical-prop, Crypto, and other launched market outcomes without exposing a later-phase taxonomy.
- Components exposes four top-level tabs only—Winner card, Section preview, Winner detail modal, and Analytics & metrics. Section preview compares all supported market and contest families side by side using the production card renderers. Winner card owns Market/Contest family selection. Market exposes Single/Combo plus Sports, Mentions, Crypto, and Culture; Contest exposes Roster, Survivor, Classic lineups, Crypto Twitter, and Crypto Dailies. Dependent Crypto asset, Culture format, and Survivor format controls survive copied review links.
- Crypto single-card acceptance covers BTC, ETH, SOL, and Multi-asset; Culture single-card acceptance covers Yes / No and Multi-selection. Contest acceptance rejects Outcast, repeated rank, tiers-hit, split-winnings, and tiebreaker callouts.
- Crypto cards retain the product selection anatomy in compact form: asset, Up/Down direction, and time range from `CRYPTO_ACTIVITY_SEED`; no generic price targets and no nested full trade-window panel.
- The full-entry winner modal is independently reviewable in Components and reuses the shipping modal opened from the cards. Its title is concise (`9 pick combo` for the nine-leg Sports fixture); Multiplier and Payout appear above identity and picks; no duplicate payout footer appears below the list.
- On desktop, the modal close control has a transparent background at rest and hover, keeps a 44×44px target and **Close full entry** label, and closes from the X, scrim, or Escape. At 390px the bottom sheet intentionally omits the X and closes by dragging the shared handle down, tapping the scrim, or pressing Escape.
- Sports modal fixtures resolve canonical `selectionIds` and render all legs through the settled My Entries/Portfolio row. Each visible leg includes identity, full market, selected line, win mark, and recorded result; all nine legs remain available through contained modal scrolling. Mention and Crypto variants preserve their phrase and timed-window details.
- Cards have no internal hairline dividers, use normalized surface tokens, and preserve readable payout hierarchy at mobile widths.
- Every Recent Winners card and winner modal uses one shared US-dollar formatter with grouping separators. Whole-dollar stakes and payouts omit `.00` (`$1,248`); fractional values retain two decimals (`$34.80`, `$66.66`).
- Every customer-facing Recent Winners section caps its rendered inventory at three cards. Four-market and five-contest coverage remains review-only in Section preview.
- Winner evidence dates are on or before the August 14, 2026 prototype snapshot and current fixtures remain within August 4–14. Identity resolves a display name from the people registry; `Pho Guy` appears in the name slot while `pho_guy` remains the handle.
- At Mobile · 390px and Responsive · 768px, the non-overlay Section preview and Winner detail review frames grow to measured content height. All four market plus five contest examples and all nine Sports result rows are reachable; actual sheet and overlay specimens retain fixed-height staging.
- Any copy action uses the filled copy icon, exposes an accessible label, and confirms success without shifting the card layout.
- The section and its leaderboard destination remain fully operable by pointer, keyboard, and touch before Search or Community Picks exists.

### Settings UI refresh (Can pick up whenever) — Phase 8

- Existing profile, account, notification, immutable-field, and linked-account behavior is preserved.
- X linking sits in the Profile card and explains the benefit: claim the X handle and use the custom X profile picture across Longshot. Linked state updates the Settings and account avatars; unlinking is intentionally unavailable.
- The Portfolio profile identity opens Settings. The account avatar is not an inline photo editor, so no `Edit` overlay or unsupported profile-picture action appears on it.
- Invite count is not duplicated into Settings.
- The work may be picked up at any time after Phase 0; Phase 8 is its cumulative-demo position, not a dependency gate.

### Transaction history — Phase 9

- Signed-in users can open Transaction history from the Account panel between Portfolio and Settings; logged-out users cannot see the entry point or ledger.
- All, Deposits, Withdrawals, Credits, Markets, and Contests type filters combine with All time, Last 7 days, Last 30 days, and Last 90 days. Last 7 days means today plus the prior six customer-local calendar dates. Results retain newest-first date grouping; combined-filter empty states name the active range and provide guidance text in the Phase 9 Components demo.
- USDC uses grouping separators, omits redundant `.00` for whole-dollar amounts, and retains two decimals for fractional amounts. Credits are integer-only, use the existing stacked-coin icon, and use the term **Credits**, never “bonus credits.”
- Transfer rows cover Completed, Pending, and Failed. Credits rows cover added and Expired. Reversed is excluded until an operational requirement is defined.
- Failed transactions do not display a balance-changing sign. USDC and Credits are never summed or presented as the same unit.
- Row details preserve amount, unit, status, and timestamp. Transfer details may include network, wallet, and a shortened Transaction ID backed by the full hash; Credits details may include source and expiration. The adjacent copy action retains a 44px target with a compact glyph.
- At 720px and below, both filter controls visibly name their current selection and open matching focus-managed bottom sheets; the desktop inline time-range listbox is not mixed into the mobile bar. Filter sheets omit a redundant X and dismiss through their drag handle, swipe, scrim, or Escape. Transaction detail also switches from the shared centered dialog to the shared bottom sheet. The 768px and 390px views are required QA checkpoints. Focus is contained and restored, background scrolling is locked, detail overscroll is contained, and loading, filtered-empty, and error/retry states remain keyboard and screen-reader perceivable through concise status announcements.
- Market and Contest spending rows repeat an explicit calendar date and exact entry time even beneath Today or Yesterday.
- Contest prize-pool amounts in titles are not entry fees; Phase 9 Contest history fixtures debit a realistic $5 per entry.
- Entry fees and Won payouts are separate rows tied by the same entry reference. At least one four-figure payout fixture protects grouping-separator formatting.
- Phase 9 Components contains exactly seven cards matching the component index. Row/date specimens sort newest-first, shared state/filter renderers prevent specimen drift, detail specimens begin closed, loading has one live announcement, and retry keeps the page and demo control synchronized.
- Production filtering is server-side and cursor-based with 50-row pages and an explicit Load more action. Type/range changes restart at page one; later-page failures preserve loaded rows; announcements distinguish first-page results, appended rows, and authoritative versus unknown totals.
- Production records use server-authored UTC occurrence instants and an account IANA timezone, with a session-stable browser-zone fallback. Today/Yesterday roll at local midnight, range boundaries refetch, DST never assumes 24-hour days, and prior-year headings include the year.
- Pending records poll every 30 seconds while visible and online and refresh on focus after 30 seconds. Polling stops for terminal-only results, backs off on errors, and exposes Updates delayed after two minutes without discarding loaded data.
- Phase 9 Components and In Context match the [Transaction history contract](./transaction-history.md) at desktop, responsive 768px, and mobile 390px.

### Culture and mentions activity feed — Phase 13

- Every public Culture and Mention market detail shows the shared support panel from Phase 13 onward. When public activity exists, Activity is selected first and Chat is second. With zero public activity, including a new account, Activity is absent and Chat is the only view.
- Each item names the person and relative time. The display name occupies its own line above the action summary so a wrapped summary remains a complete phrase without an orphaned final word. Singles show their exact contract or term and selected Yes/No side. Combos show their pick count and multiplier plus every exact contract/term and side inline; they are not flattened into unrelated single rows or hidden behind a modal. Every Yes/No chip is vertically centered against its selection label. At desktop, responsive, and mobile widths, a short label content-hugs its chip with a 12px gap instead of pushing it to the card edge; a long label wraps in the remaining width while the chip stays fixed. The feed is ordered newest first and never derives from private entry data.
- Three rows are only the approximate initial viewport, never the feed limit. The Activity tab contains a scrolling loaded history, prepends incoming public entries, keeps older rows reachable, and preserves the scroll anchor when someone is reading below the top. A polite live announcement names each incoming entry without moving keyboard focus.
- Prototype updates arrive every 12 seconds to demonstrate the behavior. Engineering must connect the same contract to the authoritative public-activity stream with cursor pagination or virtualization; it must not ship the demo timer or a three-record cap.
- Desktop and mobile place the same canonical `MarketSocialPanel` in the existing support location. Components renders this exact shipping renderer rather than parallel markup.
- Chat messages with an authored position show a compact Yes/No chip for the exact current-market contract or term, matching Crypto chat's position disclosure. Messages without a position show no placeholder. Common short labels fit at rest; genuinely overflowing statements reveal their full text through the measured hover/focus ticker while Yes/No stays fixed. The accessible name always retains the complete side and label.
- The desktop support rail fits the slip plus social panel inside its available sticky viewport. The social panel flexes into the remaining height; its tabs and Chat composer stay pinned and fully visible while only the selected Activity or message feed scrolls. A clipped card edge or composer below the rail fails acceptance.
- Signed-out viewers can read public activity; authentication remains required only for actions that already require an account.
- The tabs use the standard roving-focus contract: one selected tab, one visible tabpanel, Arrow Left/Right and Home/End navigation, and no duplicated Activity or Chat heading.
- Activity / Chat, mobile event sections, and Rules / Market context render through the same `UnifiedTabs` component. The mobile event tabs are the visual source of truth: compact 44px transparent targets with 14px/20px labels, centered equal `flex: 1 1 0` columns spanning the full panel width, one bottom hairline, and one 2px selected underline. Page-local tab padding, content-width labels, gaps, backgrounds, heights, or indicators fail acceptance.
- Phase 13 Components contains separate Culture and Mention specimens that use the shipping `MarketPredictionActivity` renderer inside `MarketSocialPanel`.
- Loaded single, loaded combo, loading, no activity/new account, Activity error, long content, signed out, and reduced motion must each be reviewable at 1512px, 768px, and 390px. Every control’s destination and one-sentence acceptance check follows the normative [Phase 13 activity contract](./phase-13-activity-contract.md).
- Activity question copy is 14px / 20px above 900px and changes once to 12px / 16px at 900px and below; verify both sides of the breakpoint, including the 768px and 390px fixtures. Comment chips classify overflow from rendered width, not character count. Only overflow greater than 1px activates the 24px-per-second ticker with a 3.5-second minimum leg and 12% pauses at both ends.
- Every Behavior and New / Reuse existing / Unchanged line in the Phase 13 readiness report must retain a working **View example** destination. A text-only checklist item, missing viewport, or example rendered by parallel markup fails handoff.

### NHL market launch — Phase 18

- NHL adds its league control, lobby content, event routes, shared-slip support, and Portfolio lifecycle coverage together.
- NHL reuses the NFL event and shared-slip contract with sport-appropriate data and language.
- Pregame, even-strength live, power play, multiple penalties, empty net, intermission, regular-season overtime, playoff overtime, shootout, Final/Final OT/Final SO, and exceptional-event headers reuse the shared sports contract; logged-in/out, entry/no-entry, loading/error, and suspended markets are demonstrated.
- NHL never shows football possession, down-and-distance, field position, or timeout bars. Manpower, power-play team and countdown, independent penalty clocks, empty-net status, overtime mode, and shootout own one dedicated context row. Shots on goal are expanded-only.
- Desktop and 390px mobile demonstrate expanded and collapsed scoreboards. The compact state preserves score, clock, lifecycle, and NHL context but removes the probability plot and supporting statistics.
- NHL probability motion is event-driven and asynchronous, pauses during intermission, preserves its complete history at final, and never pulses in final or settled states.
- NHL fixtures use **Puck line** and **goals** in customer-facing margin/total copy. Player-points progress uses hockey-scale values and one-point increments; a 1+ point prop never inherits the basketball points fixture.
- Regulation, intermission, OT, playoff OT, shootout, and final variants own distinct coherent score, clock, and shots-on-goal snapshots. NHL event chat uses the selected teams, players, and hockey situations rather than the shared NFL seed.
- Eligible live markets remain reviewable during even strength, power plays, penalty situations, empty-net play, and overtime. Intermission preserves visible inventory in a clearly paused state; closed or ineligible states never silently reuse the pregame action model.
- Live score is inline and the Matchup stats trigger is hidden in the live header.
- Game props are distinct from winner/spread/total, alt lines expand correctly, and no visible filter is empty.
- Player rows use one prop per player, aligned L5 label/bars, sequential animation, hover/focus details, and at least one DNP example.
- NHL omits obvious indoor-weather language; outdoor weather formatting has no bullet before its icon.
- Event-page combos remain hidden for initial launch.
- NHL Portfolio coverage ships with the league launch and uses the shared active/live/resolved presentation established in Phase 3.

### Completed contest nudge — Phase 10

- Streaks submission retains the selected pick through a pre-submit confirmation and a distinct submitted confirmation titled **Your Streaks pick is in**.
- The submitted state exposes **Share your entry** and **Done**, leaves Streaks locked, and never prompts for another daily pick.
- Streaks and Crypto Dailies use inline **While you wait** recommendations after submission. The shared Market card precedes the shared Contest card; the market is labelled **Market**, shows three contracts, and ends with `+2 more`.
- The master Demo panel owns all Phase 10 reference state. Embedded Streaks and Crypto Dailies pages render no competing controls.
- The routes, responsive contract, accessibility behavior, and detailed acceptance checks are canonical in [Completed contest nudge](./completed-contest-nudge.md).

### Following profiles and community picks (social) — Phase 12

- Public profiles, public activity, profile statistics, follow/unfollow behavior, and Community Picks launch as one testable increment.
- A profile renders the 44px **Open @handle on X** action only when the profile payload includes an explicit linked X handle; the absent state leaves no placeholder and Longshot handles are never treated as implicit X identities.
- Community Picks stable-ranks eligible entries from followed profiles ahead of other entries, reranks immediately after Follow/Following changes, and preserves one visible Sports, Crypto, Mentions, and Culture entry before duplicate-domain inventory.
- Any selection, including Copy to slip or tail, opens the slip immediately. QA must verify the copied picks are visible without a second reveal action on desktop, responsive, and mobile layouts.
- V1 Share opens the selected entry in the Portfolio entry sidepanel. No bespoke Community Picks share-card output is required.
- Crypto Community Pick entries are excluded from V1 and deferred to V2.
- Community cards do not show a separate non-interactive Following badge. Above 720px they retain the shared interactive Follow/Following toggle; at 390px identity links to the public profile where Follow remains available. Cards use Share instead of location and progressively disclose entries with more than three picks.
- The Community feed visibly includes supported Sports, Crypto, Mentions, and Culture entries. Each pick uses compact one-line customer copy plus a recognizable team/domain mark and does not duplicate the market label and selected outcome across two columns.
- Popular players remains a two-column grid at 390px. Each card stacks its qualitative avatar proof beneath the player identity so names and selectable prop controls do not collide within the narrow measure.
- The compact **On a hot streak** rail is horizontally scrollable with explicit card widths, snap points, and a complete 16px trailing gutter; the last card must never be clipped by the app shell.
- Community Crypto entries use windows of at least 15 minutes. Five-minute windows never enter the featured feed.
- Visible entries are revalidated against current availability and combination rules. An entry that can no longer be copied exits with a brief refresh transition, the next eligible entry replaces it, the change is announced, and reduced-motion preferences remove the movement.
- Refresh is atomic: when at least four eligible V1 entries exist, the feed remains at four cards throughout the completed state and never leaves a blank grid slot after retiring an entry.
- A complete BTC + ETH + SOL window remains one grouped card but contributes three picks when copied. It cannot coexist in one submitted entry with a single-asset Crypto window for the same interval; the slip names the incompatible window types and tells the customer to remove one.
- Activating a card's multiplier/copy control adds every missing selection from that card atomically. Distinct Mentions phrases remain distinct picks even when they share the same Yes outcome; the Line Watcher fixture therefore adds both “Cash” and “Gigawatt.”
- The supplied mixed avatar fixture set is used without repeating one synthetic-character style.
- Profile search remains absent until Advanced Search in Phase 20.
- The complete fixture, public-Portfolio route, Day 1 two-card Home feed, revalidation, modal-focus, and viewport contract is [Social scenarios](./social-scenarios.md). Its registry and scenario table must match by ID, domain, and order.

### NBA market launch — Phase 19

- NBA adds its league control, lobby content, event routes, shared-slip support, and Portfolio lifecycle coverage together.
- NBA reuses the shared sports event and slip contracts with sport-appropriate data and language.
- Pregame, live, bonus, both-in-bonus, end-of-quarter, end-of-third, halftime, OT, 2OT, Final/Final OT/Final 2OT, and exceptional-event headers reuse the shared sports contract; logged-in/out, entry/no-entry, loading/error, and suspended markets are demonstrated.
- NBA uses basketball possession and numeric timeouts, never football possession art or timeout bars. Shot clock, bonus, period-break, halftime, and overtime copy own a dedicated context row. Team fouls are expanded-only and overtime fixtures demonstrate the reset.
- Desktop and 390px mobile demonstrate expanded and collapsed scoreboards. The compact state preserves score, clock, lifecycle, and NBA context but removes the probability plot and supporting statistics.
- NBA probability motion uses asynchronous frequent small changes with larger late swings, pauses at quarter breaks and halftime, preserves its complete history at final, and never pulses in final or settled states.
- Quarter breaks, halftime, OT, 2OT, and their final variants own distinct coherent score, clock, possession, timeout, foul, and shot-clock snapshots. NBA event chat uses the selected teams, players, and basketball situations rather than the shared NFL seed.
- Eligible live markets remain reviewable during regulation, bonus, OT, and 2OT states. Quarter breaks and halftime preserve visible inventory in a clearly paused state; closed states do not expose actionable selections.
- Player rows preserve the shared one-prop-per-player and aligned L5 behavior.
- NBA omits obvious indoor-weather language.
- NBA Portfolio coverage ships with the league launch.
- The full NHL and NBA acceptance matrix, including market, slip, and Portfolio consequences, is [scoreboard-scenarios.md](./scoreboard-scenarios.md).

### Markets and topics — Phases 3, 4, 6, 9, and 11

- Phase 3 contains existing Crypto plus a top-level Mentions entry point and working earnings-call destinations whenever at least one Mention market is open. Setting open Mention inventory to zero removes that entry point instead of leaving a disabled label.
- Through Phase 5, available market categories are direct labels in the flat desktop header. Mentions is absent before its Phase 3 launch and whenever zero Mention markets are open; Culture is absent before its Phase 4 launch and whenever zero Culture markets are open. Phase 6 replaces those direct labels with the Markets parent and its inline category hierarchy, retaining both inventory gates. Hairlines enclose the complete desktop Markets group, while compact layouts expose those destinations in the mobile menu; no breakpoint renders a redundant second topic row. From Phase 11 onward Markets precedes Contests. From Phase 15, Search becomes an icon trigger before its label truncates and Deposit Match becomes a gift-icon action at that same constrained desktop breakpoint, preserving one collision-free row.
- Recent Winners appears before Search/Community and contains only market winners, using one shared implementation on Markets and Home.
- NHL and NBA sections appear only with their event routes.
- Novel/Culture launches in Phase 4 after earnings-call Mentions, Home follows in Phase 5 without NFL inventory, and NFL follows in Phase 6. Each market taxonomy remains absent from filters, discovery, and Portfolio until its own launch. Culture winner data ships with Phase 4 but remains hidden until the shared Recent Winners surface arrives in Phase 7.
- Topic icons and copy are specific, recognizable, and consistent across lobby/detail surfaces.
- Each new topic type extends the shared slip in its own launch phase, on a compatible detail surface.
- Each new topic type also extends Portfolio data and presentation in its own launch phase; no taxonomy waits for a later Portfolio catch-up phase.

### Market context — Phase 14

- Eligible market-detail pages render **What people are saying** directly after the outcome list from Phase 14 onward.
- Two opposing market-specific source cards are the default. Stance remains accessible metadata, but no colored stance header or card outline is rendered. The cards use Longshot’s dark design-system tokens and recognizable X-post anatomy without loading a live embed.
- A resolved Phase 14 specimen and URL-backed in-context state show **What happened**, a neutral title-case resolved result from an explicit settled side, one validated authoritative evidence post with optional media, and collapsed pre-resolution takes. Duplicate or contradictory evidence fails closed, and assistive technology identifies the post as resolution evidence. The resolved state uses no turquoise/orange headers, all-caps labels, card outlines, or colored side rails.
- Multi-outcome markets map each take to the exact outcome rows it informs. The Ox Alpha component fixture is the required review case.
- A single post is allowed only as the explicitly labelled **Current evidence** fallback. No posts suppresses the complete section.
- Open both-sides text-only, open both-sides with media, one-source fallback, zero-source suppression, loading, source/media failure, long content or missing avatar, resolved single-question, resolved multi-question, signed out, and reduced motion are each directly reviewable.
- Desktop 1512px, responsive 768px, and mobile 390px preserve source attribution, authored order, readable wrapping, 44px targets, visible keyboard focus, fail-closed validation, and every destination named in [Market context scenarios](./market-context.md).

### Search foundation — Phase 15

- Culture collection cards reveal their top-right category/topic chips for the first time in Phase 15. Those chips are absent in Phases 4–14 and remain absent in a one-card Culture lobby.
- Search is completely absent before Phase 15.
- Foundation covers the overlay, recent and suggested searches, canonical launched league/event/market/specific-contest/topic results, useful historical content, semantic icons, keyboard navigation, and useful no-result recovery.
- The Phase 15 Components subpage includes the semantic topic-chip mapping and Figma source. Health and science renders `Atom`, not the generic `Star`; every known topic has an approved default or an explicitly documented narrower alternative.
- Foundation results open typed concrete destinations: filtered league markets, a specific market or matchup, the specific contest in its lifecycle tab, or a filtered topic list.
- Default, focused, completed-query, four-item recent history, representative result/lifecycle/alias, functional keyboard, and no-result recovery states are independently reviewable at desktop, 768px and 390px.
- At those three viewports, Search keeps its 44px compact trigger, moves focus into the overlay, locks background scrolling, restores focus after Close or Escape, and contains Tab/Shift+Tab without making Tab a predictive-text shortcut.
- In the empty mobile Search state, Recent searches precedes Trending markets, followed by Suggested searches. Groups use spacing rather than hairline dividers, and the visible Close glyph aligns to the 16px right content gutter while retaining its 44px target.
- Recent history suppresses duplicate suggestions, and empty recovery includes usable suggestions rather than ending at a message.
- Search indexes only content that has launched by the selected cumulative phase.
- Resolved markets and settled contests are visibly non-actionable, retain useful history destinations, and omit current odds, fees, and countdowns.
- Contract/outcome/asset/subject aliases resolve to one canonical parent and do not preselect a side.
- The generated Phase 15 coverage audit includes the binary Bieber Culture result and the multi-outcome awards result, reports every exclusion reason, and has zero unexplained missing entities.

### Advanced search — Phase 20

- Advanced predictive text works while typing and Enter opens the expected destination or aggregated result view.
- Winner, Moneyline, Passing yards, player, team, and profile queries return phase-eligible content; exact resolved or settled title/alias queries remain findable.
- Representative aggregate, profile, player, team, and dynamic-recent rows are independently reviewable while the cumulative Phase 20 audit proves exhaustive coverage.
- Player results open a player page with all open props and thresholds, the next matchup, team/position context, and current injury or availability status.
- Out players and teams without games explain the condition and recommend a relevant alternative rather than ending the flow.
- Predictive completion, profile follow/following, team scheduled/ambiguous/no-game, player-row available/questionable/out, unavailable-player/team recovery, selected-prop, aggregate-query/group and aggregate-empty states are independently reviewable at all three widths.
- Ambiguous terms such as Dallas return every canonical team match; no first-match shortcut is allowed.
- Versioned recent history restores dynamic teams, players, profiles, and concepts and safely migrates supported legacy IDs.
- The cumulative audit proves Phase 15 foundation, Phase 16 Trending ownership, Phase 17 conservation, and valid destinations, unique IDs, explicit exclusions, and zero unexplained missing entities.

### Portfolio inclusion — Phases 3, 4, 6, 9, and 11

- Existing Crypto rows and lifecycle behavior pass regression unchanged.
- Every launched selection taxonomy can render active, live, resolved-win, resolved-loss, void, suspended, and error/partial states as applicable before its launch phase is accepted.
- Numerical props show current progress against target; details use “Combo,” never “SGP.”
- The shared `section=portfolio` audit covers sports singles, combos, and operational variants, Mentions, Culture, Crypto protected review shapes, Contest **1 entry**/**Multiple entries** shapes, and Streaks. Its `#portfolio-scenarios` workspace contains exactly six accessible review tabs and one visible panel; `portfolioDomain=sports|mentions|crypto|culture|contests|streaks` restores the active view, Sports is first/default, and changing tabs preserves the shared viewport, every family's scenario query value, and both applicable composition values without scrolling. The registry contains exactly 92 live scenarios across the six category families—67 retained originals after approved retirement `PORT-D007` plus 25 documented additions—and every tab renders `PortfolioAuditPair` as in-context evidence. No synthetic reference tab or scenario is added. Six repeated category sections fail acceptance. Sports uses visible controls for Single/Combo/Operations, then Moneyline, Spread/Puck line, Full-game total, Game props, and Player props with contextual examples, including the supplemental Combo Pregame regression fixture. Crypto visibly chooses its protected review shape before lifecycle and labels the actual fixture shape; its `single-window` and `multi-window` keys must not be mistaken for the shipping one-asset/eight-window and three-asset/two-window compositions. Contests visibly chooses **Entry shape** before lifecycle/result; **Out of money** is the Lost result, not another lifecycle. Repeated unlabeled lifecycle sets fail acceptance, and switching between equivalent shapes preserves lifecycle/result. Culture/general exposes Single/Multiple selection, standalone/binary/multi-outcome, Active/Won/Lost, and Scheduled date/No fixed date controls where applicable; Contests exposes both entry shapes across Scheduled/Live/Won/Lost. Culture Void is implemented for applicable single, partial, and full-entry outcomes; Contest Void remains Decision required and is not implemented. Matching Phase 6, **Picks in entry** exposes 2–9 only for the live Sports Combo through `portfolioSportsPicks`; other Phase 6 Combo fixtures retain their authored composition. Mentions derives **Selection composition** from `portfolioMentionsPicks`: `1` is Single and `2`–`9` are Multiple; choosing Single writes `1`, choosing Multiple restores the last valid in-session 2–9 value or writes `2`, and invalid/missing values canonicalize to `1` on first load. The selected Mention lifecycle is preserved except that Single Active → Multiple selects Scheduled and one-pick Partial void selects Full entry void. The protected Mention IDs, axes, fixtures, provenance, and 1–9 ranges remain unchanged. Sports Single remains one pick. Supplemental Phase 0 Operations explicitly chooses Single or Combo; operational Combo may expose 2–9 picks for regression coverage without becoming Phase 6 contract. Older Sports links with `comboSize=2..9` remain supported only as a fallback when `portfolioSportsPicks` is absent; canonical links write the current key. Every canonicalized count change supplies the same deterministic composition input to the paired summary and detail. Every shipping registry key has both an in-context card hook and detail-template hook. An independent source observer must confirm the extracted pair's shared anatomy, category evidence, and financial meaning; multiple-entry contest details must render the entry switcher and one-entry details must omit it. Browser visual review remains required. Coverage remains final. Crypto demonstrates Active, Settling, Won, Lost, and Voided. Streaks uses shipping Ready, Voided pick, Pending pick, Completed, Expired, and Incorrect/ended cards and details through `portfolioStreaks`; the voided pick remains Active and is not an entry-level Void. PORT-D002 and PORT-D005 remain open; this workspace does not normalize shipping category output or remap Crypto review keys.
- Portfolio handoff readiness is deliberately narrower than registry availability. **Mentions** and **Culture / general** are labelled **Ready for handoff** only when their complete applicable scenario matrices, paired in-context card/detail views, default desktop/mobile stack, focused viewports, and current automated/browser checks agree. **Sports**, **Crypto**, **Contests**, and **Streaks** remain visibly **WIP** and must not inherit the ready claim. WIP preserves every scenario and URL. Culture Void is implemented and therefore explicitly documented rather than silently fabricated.
- At the compact shared-shell boundary of 1099px and below, the Portfolio analytics rail moves above the tabs and the entry feed takes the full content width. Entry titles, progress, metrics, and actions must not collide in the 1025–1099px interval. The 768px card reflow and mobile-only bottom sheet remain unchanged.
- Active Crypto window ranges remain on one line in the desktop card's 112px time rail; a value such as `11:50–11:55am` wrapping into a vertical stack at wide desktop fails acceptance.
- Each category selection defaults to paired evidence through `portfolioViewport=both|desktop|responsive|mobile`: **Desktop + mobile** stacks the fluid full-width desktop card/right sidepanel first, with the true 390px mobile card/bottom sheet below. The focused modes retain fluid full-width Desktop, true 768px Responsive, and true 390px Mobile presentations and remain reviewable and shareable with identical lifecycle and financial meaning. Responsive retains the right-hand sidepanel; Mobile alone uses the bottom sheet.
- Renderer provenance is explicit: Sports, Mentions, Culture, and Contest scenarios use the shipping Portfolio document. Crypto uses shipping BTC and multi-window fixtures for supported Active and terminal cases, including live and settled graphs; Settling, Voided, and unsupported terminal combinations show **Local lifecycle audit · non-shipping** in the active card/detail pair. Presenting a local fallback as shipping UI fails acceptance.
- At 768px and 390px, compact shipping cards retain a native keyboard Details trigger when the inline CTA is visually omitted. The panel/sheet is a modal dialog with initial focus on a visible Close action, contained Tab/Shift+Tab order, Escape dismissal, and return to the exact invoking control. At 390px the Close and multi-entry Contest controls are at least 44px and the sheet clears the bottom safe area; the decorative grab handle is never the only dismissal affordance.
- The shared Portfolio scenario audit is reviewable from the Phase 0 foundation controls; product Markets and Portfolio surfaces remain reviewable in their owning launch phases.

### My entries inclusion — baseline Crypto and Phases 3, 4, 5, 9, and 11

- The shared `section=entries` audit uses `SharedEntriesScenarioDocumentation` and delegates the active visible cards to `SportsEntriesPanel`, `MentionEntriesPanel`, the integrated Crypto `EntriesList` / `LiveEntryCard`, or Culture's generic `MarketEntriesPanel` / `MarketEntryCard`. A documentation-only replica fails acceptance.
- One **Entry scenarios** workspace at `#entries-scenarios` exposes exactly four accessible Sports, Mentions, Crypto, and Culture tabs in a tablist named **Entry scenario domains** and one visible `entries-scenarios-panel`. `entriesDomain=sports|mentions|crypto|culture` restores the active tab; switching domains swaps the controls and desktop/mobile specimen without discarding any domain's existing query-backed settings or scrolling the page. Four long repeated specimen sections fail acceptance.
- A searchable finder reaches every registered scenario using customer and internal terminology. Entry state and Evidence preset are independent controls, and copied links restore both.
- `entriesMode=compare` renders one exact representative shipping scenario per applicable category for a named intent. Every domain is classified Shared, Intentional, or Unsupported; Pass/Drift comes from independent rendered observation rather than expectation metadata.
- Sports controls cover moneyline/winner, spread/puck line, Over and Under total, game prop, player prop, and combo. Live, Won, Lost, Void, combo-only Recalculated, No entries, and any positive submitted-entry count are directly reviewable.
- Mentions controls separate prediction side from composition: Yes/No is explicit for one leg, while a 1–9 Leg count derives single-term versus multi-term automatically. Upcoming, Live, Pending, Won, Lost, No entries, and any positive submitted-entry count remain reviewable. Upcoming retains submitted sides without transcript facts but adds no redundant Upcoming badge to the entry card. A Pending combo retains clear `Mentioned` / `Not mentioned` facts and marks only ambiguous phrases `Under review`; call-wide unavailable evidence is `Pending certification`. Phrase facts do not inherit entry-level Won/Lost labels. Mobile uses the shared My entries event tab and starts directly with the cards, without repeating the tab label as a heading.
- Culture controls cover binary and independently resolving multi-outcome entries in Active, Won, and Lost states with No entries and any positive submitted-entry count. They reuse `MarketEntriesPanel` / `MarketEntryCard`; pick facts stay `Open`, `Resolved Yes`, or `Resolved No`, unknown event timing remains omitted, and Mention/listening/transcript language is absent. Mobile uses the normal My entries event tab without a repeated visible heading or Portfolio sheet.
- Crypto controls cover single asset/single window, single asset/multiple windows, all three assets/single window, and all three assets/multiple windows with Up and Down examples, In play, Settling, Early loss, Data gap, Won, Lost, No entries, and any positive submitted-entry count. Early loss retains unresolved windows; Data gap preserves the last confirmed facts without inferring Lost.
- Entry-level result and pick-level evidence are both visible. Required compound cases include all-hit, mixed hit/pending, confirmed miss with remaining unresolved picks, one void with recalculation, all void/refund, and domain-specific pending/settling where applicable.
- Canceled and No contest settlement is collection-wide: every current, earlier, and seeded entry for the event is Void, every pick is explicitly void, and every return equals its stake. A sibling card may not retain Win styling or a projected payout after the event-level exception is declared.
- Result selection uses one shared labelled segmented pressed-button control rather than a dropdown. Standard Sports exposes four selections; Mentions exposes five—Upcoming, Live, Pending, Won, and Lost—and Sports Combo and Crypto retain their additional valid results. All documentation segmented tracks and buttons hug their labels, wrapping only when available width is exhausted instead of distributing across the containing column. Programmatic pressed state, Enter/Space activation, visible focus, the associated result note, 44px interaction height, and 390px reflow pass review.
- Every segmented controller uses one filled indicator that slides between selections with the shared tab timing; labels change color without crossfading separate button backgrounds. Reduced-motion mode moves the indicator immediately. This applies equally to product filters such as Portfolio All / Contests / Markets and to documentation controls.
- Mobile Portfolio Record renders its performance chart and metric tiles directly as tabpanel content. A redundant rounded outer summary card fails acceptance; desktop and compacted-tablet analytics may retain the standalone card because they are not inside the mobile Record destination.
- Sports, Mentions, and Culture omit authenticated empty entry surfaces; Crypto desktop omits its empty panel. Crypto mobile keeps its persistent My entries tab and shipping empty-state CTA. Omission leaves no blank reserved panel.
- `entriesViewport=both` shows the desktop rail and the active domain's mobile My entries tab together by default; `desktop` and `mobile` isolate a shell. Financial values, ordering, grouping, entry status, and pick results are identical across shells. A 768px capture verifies the intermediate reflow.
- Sports, Mentions, Crypto, and Culture mobile My entries are inline tab content. All use ordinary page/section scrolling, have no dialog semantics, scrim, drag handle, focus trap, or dismiss action, and are never substituted with the Portfolio detail sheet.
- Entry and pick statuses are text-perceivable, progress rails expose value/target/unit, meaningful transitions are politely announced without announcing every feed tick, and reduced motion preserves the resolved value without animation.
- The Entry count control is a labelled numeric stepper with `min=1`, `step=1`, and no `max`, plus decrease/increase buttons, a linked visible output, and pluralized accessible value text. A separate pressed-state **No entries** control selects omission/empty review and disables the stepper. Every specimen renders exactly the selected positive number of cards.
- The Market-type coverage matrix behaves as an accessible index: each distinct Over/Under, Mention Yes/No, Crypto one/multiple-window, and Culture binary/multi-outcome row writes `entriesDomain`, changes only that domain's type, preserves viewport/result/exact count and other-domain controls, promotes `none` to `1`, normalizes Sports `partial` and single-window Crypto `early-loss`, updates the shareable query plus `#entries-scenarios`, scrolls to the consolidated workspace, and focuses the selected `entries-domain-tab-*` control.
- Registry conservation fails when an existing market, state, evidence preset, URL key, or surface expectation disappears without an explicit stable-ID migration. Invalid hand-authored URLs rewrite to canonical values.
- When comparison exposes a documented shared-invariant conflict, flag it to the product owner and update the owning shipping component plus every affected in-context page in the same change.
- [My entries sidepanel scenario contract](./entries-scenarios.md), the route matrix, rendered-page tests, and visual baselines agree before any market launch is accepted.

### Accessibility and visual verification — all phases

- Live scores, transcripts, odds, slip counts, provider/recovery states, and submission certainty use appropriately scoped and debounced announcements; decorative chart motion is never the only status signal.
- Mobile sheets trap focus, provide an accessible close path, and return focus to the launcher or triggering control. Pointer and touch dismissal paths are verified separately.
- `prefers-reduced-motion` removes nonessential pulse, count-roll, price-flash, and sheet travel while preserving state changes and progress meaning.
- Screenshot regression coverage uses the canonical 1512px desktop, 768px responsive, and 390px mobile viewports across Components and In Context. Bottom sheets are captured open and immediately visible, not below the review fold.
- The release evidence and manual checks are maintained in [Accessibility verification](./accessibility-verification.md) and [Visual regression matrix](./visual-regression-matrix.md).

### Verification status carried into final audit

- Mentions mobile slip focus entry, trapping, Escape dismissal, and launcher focus return are implemented and remain part of the manual keyboard/assistive-technology regression pass.
- Compact Mention outcome and “more” controls use the universal 44 × 44px minimum touch target.
- The master Slip scenarios behavior matrix is contained in an intentional local scroller at 768px and does not create page-level horizontal overflow.
- The dated verification ledger records automated results separately from manual assistive-technology checks; an unchecked manual row is never treated as a product exception.

### Popular players — Phase 21

- Components documentation includes both **Popular players** and **On a hot streak**; neither rail is represented only by Analytics & metrics.
- Popular players contains the six highest-action player lines across the currently open launched-league slate.
- On a hot streak contains only players whose fixture supports the stated 4-of-last-5 form. Each card uses one neutral performance line plus the shared player identity and selection control; it does not repeat that form as a badge, chart, and second average row or consume the winning accent. It does not masquerade as the same ranking as Popular players.
- Both rails reuse the launched player-prop renderer, preserve the same selection and slip behavior, and expose default and selected specimens.
- Closed, suspended, unavailable, stale, or unlaunched-league lines do not appear as playable inventory. Empty data collapses the affected rail without leaving an empty card shell.
- Home and Markets show the same ordered inventory and selection state. Desktop, 768px and 390px prove density, overflow, touch targets and the downstream slip update.

### Trending markets — Phase 16

- Home and the Markets lobby render the same top three entries from the ordered mixed-domain Trending markets source; the complete ranking remains available for future rotation.
- The standalone `Trending markets` title has neither a descriptive subheader nor a `View all markets` link. Cards omit ordinal rank labels; activity counts use neutral, readable 14px metadata and never consume accent green.
- Between 601px and 1180px, the two-card Trending layout borrows 16px from each side of its section and uses a 12px gutter so both cards retain a comfortable content measure. At 600px and below it returns to the standard page inset and becomes the horizontal card rail.
- This title-only header rule holds on Home and Markets at desktop, 768px, and 390px.
- Focused Search with an empty query derives those same phase- and lifecycle-eligible top three Trending markets before recent and suggested searches; a missing searchable destination is surfaced as a source error rather than silently skipped.
- Every item opens its canonical sports event or market destination; no unavailable, settled, stale, or duplicate destination is ranked. If no eligible items remain, the entire rail is absent.
- The ranked source covers Sports, Crypto, Mentions, and Culture without requiring every domain in the three-card snapshot. Desktop, 768px, and 390px preserve readable hierarchy, valid imagery, keyboard order, and touch targets.

### Your updates MVP — Phase 11

- The section appears first on Home only for eligible owned live Sports, Mentions, or Culture markets.
- The section is completely absent when no eligible market exists or the user is logged out.
- The compact ticker defaults to one highest-priority live-market card and renders no more than two. Its design-system red live dot pulses and its current value rolls on a repeating ticker cadence unless reduced motion is requested; no live-status chip or pill is shown. The shared top navigation remains visible on Home.

### Your updates fast follow — Phase 17

- The section contains only meaningful changes since the user's last visit: required action, material live risk/delta, newly certified result, earned achievement, or strong-intent reminder.
- A certified result explicitly marked `escalated` may lead when delaying an unseen elimination or settlement would mislead. Otherwise candidates rank action due → live risk/boundary/material delta → result → achievement → reminder, with priority then numeric rank resolving order within a family.
- Home renders one primary card and no more than two supporting cards. It neither exposes a fourth candidate nor backfills a missing card with discovery or unchanged Portfolio data.
- Every visible card uses the shared `YourUpdateCard` anatomy and exactly one of six evidence variants: Action, Live delta, Boundary, Multi-entry, Result, or Achievement.
- Stable object identity produces at most one visible story. Multi-entry contests aggregate owned entries, related events combine into one narrative, and settlement/action completion/expiration supersedes obsolete cards.
- Every scenario exposes a valid destination and one primary action. Recovered volatile states, inaccessible destinations, acknowledged results, and stale reminders are suppressed before render.
- Projected, estimated, potential, and current amounts are visibly qualified. Won, earned, paid, profit, and realized PnL appear only after certified settlement; projected payouts are excluded from performance celebrations.
- Components independently expose `PhaseYourUpdatesContractSpecimen`, `PhaseYourUpdatesScenarioMatrixSpecimen`, and the six card variants. In Context exposes Mixed priority, Live changes, Results, Celebrations, Actions & reminders, Multi-entry, and No meaningful change feeds.
- Every canonical scenario in [Your updates scenarios](./your-updates-scenarios.md) matches the extensible `app/updates/registry.ts` source by ID, variant, ranking family, trigger, primary action, and lifetime.
- Logged-out recovery is a first-class state that enters the existing authentication flow without fabricated activity. A signed-in user with no meaningful change sees no section shell or filler card.
- Community Picks remains part of Phase 12 and is not duplicated. **Your updates** remains a digest, not a second Portfolio, notification center, Activity feed, or Community feed.
- Desktop, 768px, and 390px preserve primary/supporting hierarchy, evidence, status, destination, financial meaning, keyboard order, independent targets, and 44px touch targets.

### Final — Phase 22

- `?phase=22&section=components` renders the release-readiness audit at desktop, 768px responsive, and 390px mobile. It introduces no customer-facing component inventory.
- Route/state matrix, feature flags, analytics, accessibility, supported browsers, responsive layouts, live/resolved lifecycles, and provider failures have release evidence.
- No earlier phase leaks a later phase when selected in the demo control.
- Rollback behavior returns users to the last complete phase without broken links or incompatible persisted slip/portfolio state.

## Demo-control acceptance

- Every customer-facing phase whose content or actions change by authentication exposes logged-in/logged-out states.
- The current sports/league slip-state controls render only while that slip is visible and expanded.
- Invite-count controls render only while the account panel is expanded.
- Demo controls remain above account-panel/modal scrims, remain usable on mobile, and never emit customer analytics.
- Component specimens appear only in the phase that owns them and are paired with an in-context view where useful.
