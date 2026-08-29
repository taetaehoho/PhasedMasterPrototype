# Component state manifest

## Phase 0 ownership rule

All standard customer section title rows are owned by the Phase 0 `SectionHeader` renderer. Its title/support rhythm, centered title-to-action alignment, right-side destination action or live-status slot, and responsive one-row behavior are universal. Product pages may compose content below it, but must not introduce a parallel title/action shell or page-specific alignment override. Distinct header models must first be documented and demonstrated as named Phase 0 components.

This manifest is the parity contract for the prototype’s component pages. The in-context product screen is the source of truth. A component specimen must call the same renderer, use the same data shape, and display at the same width as its in-context instance.

## Rules

- Component pages show components and molecules, not recreated destination pages.
- The Components-tab implementation panel identifies the production renderer, fixture/data source, and state owner. It must never display an illustrative substitute for a child component; the rendered product component is the sole visual source of truth.
- Specimen wrappers may own prototype-only state tabs, but the visible product UI must delegate to the same renderer used in context. Shared fixture factories must build any derived renderer data; cards must not hand-roll parallel data shapes or empty-state markup.
- HARD RULE: a phase catalogs a component only if that phase introduces it or materially changes it. Reuse of an unchanged component on a new surface — including its placement on Home — is demonstrated in context, never re-cataloged. (Enforced 2026-08-04: unchanged reuse entries were removed from the NFL and Recent Winners phases, now Phases 6 and 7.)
- NBA and NHL pages catalog differences from the NFL foundation rather than duplicating it.
- Meaningful visual states belong inside the component tab as state controls.
- Analytics & metrics tabs begin with Phase 2. They name the recommended events and triggers, required properties, primary success metrics, and guardrails for each later feature phase.
- Every component card is addressable through its review URL (`phase`, `section=components`, `component`, and `viewport` query values). The Components page offers an explicit desktop canvas, a 768px intermediate-responsive iframe, and a 390px mobile iframe. Each shared link therefore opens the same card at the intended viewport instead of relying on browser zoom or a scaled desktop canvas.
- Phase 0 exposes `section=slips`, the canonical shared audit page for Sports, Mentions, Culture, and Crypto slip parity. Numbered section 01 is one URL-backed `#slip-workspace` with five outer tabs—Core, Conflicts, Recovery, Eligibility, and Funding—and exactly one visible outer panel. All five panels remain mounted behind native `hidden` states. Their stable anchors are `#slip-scenarios`, `#slip-composition`, `#slip-recovery`, `#slip-eligibility`, and `#slip-funding`; legacy `#slip-states` selects Conflicts. Inside Core, `slipDomain` exposes four accessible domain tabs and exactly one visible `slip-scenarios-panel`; all four domain specimens also remain mounted and retain their in-session controls. Sports, Mentions, and Culture Ready specimens start with one selection, while Crypto restores its source two-window, six-leg, $50 fixture. Each coverage row expands rendered examples for every applicable domain and omits `N/A` domains. It must call the same product renderers as Components and In Context and cover cross-market conflicts in the real slip shell, composition rules, account, stake and eligibility, all sixteen wallet fixtures, provider and data recovery, unknown-result submission certainty, removal, accessibility, desktop, and mobile scenarios. Warnings and domain language are section 02; Coverage is the final section 03.
- Phase 0 exposes `section=entries`, the canonical shared audit page for submitted Sports, Mentions, Crypto, and Culture entries in event context. One URL-backed `#entries-scenarios` workspace uses `entriesDomain` to expose four accessible tabs and exactly one visible tabpanel, preserving every domain's existing type/result/count query settings as it swaps renderers. It must render `SportsEntriesPanel`, `MentionEntriesPanel`, the integrated Crypto `EntriesList` / `LiveEntryCard`, and Culture's generic `MarketEntriesPanel` / `MarketEntryCard`; distinguish entry result from pick result; cover every documented market/composition, a separate No entries state, any positive submitted-entry count, and omitted/empty behavior; and pair the desktop rail with each domain's mobile My entries tab rather than a Portfolio bottom sheet. See [My entries sidepanel scenario contract](./handoff/entries-scenarios.md).
- Phase 0 exposes `section=portfolio`, the canonical shared Portfolio audit. One URL-backed `#portfolio-scenarios` workspace uses `portfolioDomain` to expose exactly six accessible evidence tabs—Sports, Mentions, Crypto, Culture, Contests, and Streaks—and one visible panel while preserving the shared viewport, every family’s scenario query, and the Sports/Mentions composition values. The actual registry contains exactly 92 live scenarios across those six families: 67 retained originals after approved retirement `PORT-D007` plus 25 documented additions. Mentions derives reviewer composition from `portfolioMentionsPicks`: one pick is Single and 2–9 are Multiple, while `portfolioMentions` remains the protected lifecycle-fixture selector; invalid and dependent combinations canonicalize before the card/detail pair renders. Crypto keeps protected review keys separate from the actual one-asset/eight-window and three-asset/two-window shipping shapes. Contest uses **1 entry** and **Multiple entries** as complete Entry shapes, not an arbitrary count. Its labelled `portfolioViewport=both|desktop|responsive|mobile` control defaults to **Desktop + mobile**, stacking the full-width desktop card/sidepanel evidence first and the true 390px mobile card/bottom-sheet evidence below; focused desktop, 768px, and 390px modes remain. Category tabs are the proof for shipping terminology, evidence, actions, and provenance. Culture and Contest use explicit Won/Lost entry controls while underlying factual lifecycle may still say Resolved; Culture Void/refund is implemented and Contest Void remains Decision required. A Streak voided pick remains Active and is not an entry-level Void. Coverage is last.
- Accessibility evidence is maintained in `docs/handoff/accessibility-verification.md`; current acceptance baselines use 1512px desktop, 768px responsive, and 390px mobile, with a targeted 1962px wide-desktop shared-shell baseline, according to `docs/handoff/visual-regression-matrix.md`. Older 1400px and 1440px captures are historical evidence only.
- Framed responsive and mobile previews show product only: review chrome — state controls and the card title — stays on the surrounding page, since the selected tab already names the component. Analytics & metrics keeps its heading, because that card documents the phase instead of previewing a component. Phone-only bottom-sheet treatment is reserved for the 390px mode; the 768px mode exposes tablet and narrow-desktop reflow.
- Shared event names are reused across league launches; the `league` property distinguishes NFL, NHL, and NBA so adoption can be compared without fragmenting the taxonomy.
- Analytics must not collect entered settings values, private profile or entry data, raw search queries, names, handles, or other PII.
- Zero or unavailable referral counts remain behavior-only states; they do not need duplicate blank specimens.
- Portfolio items unlock in the phase that introduces their market.
- The implementation lookup for every card is maintained in [Component specimen index](./handoff/component-index.md).

## Phase coverage

### 0 • Universal foundations

- Surface, type, spacing, shape, motion, focus, button, tab, directional-action, and accordion primitives.
- Shared Slip, My entries, and Portfolio scenario contracts, selected from the Phase 0 foundation controls.

### 1 • Contest lobby

- Streaks banner with authenticated progress, guest Day 1 treatment, completed-pick detail, empty-slot number, and reward milestone/halo interactions.
- The completed-pick tooltip sizes to its content, carries a notch over its own pill, and sits at the 12/16 type floor. Its tile follows the portfolio topic artwork: rounded square, 135deg diagonal of the two sides' colours, market glyph centred at 58%.
- The featured contest card reduces its action to an arrow on mobile, keeping "View contest" as the accessible name, and wraps its prize rather than clipping it.
- Roster, survivor, crypto, and featured-content contest cards. Crypto prediction explicitly covers the interactive logged-in state and condensed logged-out state without a rail/input.
- Open, live, and settled contest lifecycle tabs and directory rows, including entered-state chips, compact mobile Live rows, settled single/split winners, canonical badges/avatars, and the no-trailing-divider final row.
- The lifecycle-dependent directory column header (Type/Prize/Entries/Locks-in versus Winner/Prize) with its embedded lifecycle tabs, shown with the row specimen.
- Logged-in and logged-out lobby states, exercised per specimen: the Streaks banner and every featured-card variant expose both auth states in the catalog.
- Stacked mobile featured-card layout, right-aligned header chips, compact directory-to-footer spacing, and full-width feedback actions.

### 2 • Referral count

- Positive-count referral row.
- Count is omitted when zero or unavailable (behavior-only; no blank specimen, per the rules above).
- The preserved full-row address copy target with its copied-confirmation and timed reset.

### 3 • Earnings-call Mentions

- Multi-term earnings-call card, detail header, embedded live audio, multi-series odds chart, outcome row, rules, related row, slip, Portfolio card, and Portfolio detail. Standalone single-term cards and binary historical charts are intentionally deferred until the wider Mention taxonomy in Phase 4. Count-threshold Mention markets are unsupported.
- Scheduled Yes/No outcomes reuse the shared outcome-selector foundation, including stacked label/price anatomy, inverse selection, 44px mobile height, and shared unavailable treatment. The semantics remain Yes/No because the contract asks whether a specific phrase was said.
- The customer lifecycle is exactly Scheduled, Live, Closed, and Resolved in context and outcome review. The isolated header specimen exposes Pre-call, Live, and Post-call because Closed and Resolved have identical completed-header anatomy. Provider or audio-feed failures are operational `Temporarily unavailable` states in outcome/slip recovery coverage, not earnings-call lifecycle tabs.
- The outcome matrix documents scheduled Yes/No offers, live/not mentioned yet, live/mentioned, closed/mixed confirmed-and-under-review results, resolved/not mentioned, and resolved/mentioned variants. Closed and resolved rows are status or fact rows, not disabled offer controls. Closed rows retain `Mentioned` facts confirmed during the live call and show warning-yellow `Under review` only for phrases that still need certification; submitted entries use the same evidence and may already be Won or Lost when those known facts fully decide them.
- The live audio starts muted, exposes elapsed time and mute/unmute behavior, and replaces the odds chart while live. Its visible status label is `Live`.
- Empty, one-pick, multiple-pick, all-selected, logged-out, zero-stake, price-change, repricing, unavailable, temporarily unavailable, submitting, and successful slip states use the shared slip foundation. Mobile is always a visible launcher plus bottom sheet, including component review. One-pick rows omit the trailing hairline and may show Add more selections as a nudge; multiple-pick and all-selected slips omit it.
- The master slip review also covers the existing crypto contract: timed-window grouping, one-asset or complete BTC + ETH + SOL composition, invalid partial windows, Up/Down replacement, one to three windows, mobile swipe removal, and the post-close settling interval. See `docs/handoff/slip-scenarios.md`.
- Portfolio documentation includes the shipping multi-term earnings card and detail in Scheduled, Live, Closed/settlement-pending, Won, Lost, and Void states; the mobile detail is the same bottom sheet used in context. Phrase results use `Mentioned`/`Not mentioned`; entry settlement alone uses `Won`/`Lost`.
- Phase 3 component lifecycle controls are not yet fully shareable: header, outcome, and slip state are desktop-local, while URL-backed Earnings Portfolio controls are hidden inside framed 768px/390px review.
- The shared My entries review demonstrates single Yes, single No, and multi-term combos across Live, Pending, Won, and Lost, with a separate No entries state and any positive submitted-entry count. Pending combos retain clear Mentioned/Not mentioned facts, reserve Under review for ambiguous phrases, and use Pending certification only for a call-wide source failure. Mobile renders Mention entries in the event's My entries tab, never a Portfolio sheet.

### 4 • Novel and culture markets

- Binary and multi-outcome culture collection cards (the `CollectionMarketCard` family this phase introduces). Their interactive rows are compact variants of the existing `OutcomeSelectorButton`, not a Culture-only control family; the specimen demonstrates default and pressed states.
- The detail header, charts, outcome row, rules, related row, and slip reuse the Phase 3 Mention foundations with Phase 4 Culture fixtures — in-context only, per the hard rule. Multi-outcome charts use an authored compact `chartLabel` for the legend and pointer/keyboard inspection; sentence-length market questions remain in the outcome list and accessible chart names rather than being painted across the plot.
- Culture winner data ships with this taxonomy, but the customer-facing winner card first appears when the shared Recent Winners module launches in Phase 7.

### 5 • Home Lobby

- Featured contests without destination CTAs (the action-free variant is the Phase 5 change).
- Deposit Match offer, Refer & Earn banner, and the tabbed leaderboard contest — the modules Home introduces. The leaderboard preserves both weekly conditions in one shared surface: highest PnL and highest winning-combo multiplier, each with its own criteria, columns, rankings, and responsive tab labels.
- Reused unchanged on Home and therefore in-context only, per the hard rule: earnings-call fixtures (Phase 3), wider Mention and Culture fixtures (Phase 4), and the baseline crypto chart/featured-market cards. NFL matchup and combo modules remain absent until the Phase 6 NFL launch. Recent Winners is absent until Phase 7.

### 6 • NFL markets

- Featured-combo cards.
- Compact matchup card (Featured matchups rail) with bottom-pinned moneyline selectors.
- The composed Featured combos + Featured matchups hero block: one featured combo beside a rail of up to three matchup cards under a shared-height contract. Variants: combo-plus-matchups, no-combo (matchups expand full-width), and one-game (the rail needs two-plus games, so the parlay is featured alone at full block width).
- Pregame, live, final, delayed, suspended, rescheduled, final/settlement-pending, stat-correction, no-contest, postponed, and canceled scoreboards. The same controls drive market availability and matching Portfolio specimens: delayed/suspended entries remain Active, rescheduled picks retain the revised schedule, settlement-pending remains Active, corrections show the official result, and no-contest/canceled entries refund the stake.
- The Matchup stats overlay: trigger, team switcher tabs, L5 and head-to-head records, and the dated game log.
- Default, selected, and suspended market selectors and player props, across both prop surfaces — the Milestones / O-U toggle sets the treatment for every row at once and defaults to Milestones. Locked is not a selector state: slip conflicts surface in the slip's cannot-combine flow, not on the buttons.
- The slip demos all eleven submission states, including `submitting`, at valid counts from one to nine picks; cannot-combine starts at two. Desktop presentations are the event-page panel and lobby floating drawer. Mobile uses the shared bottom sheet, opened from a launcher whose count and lifecycle feedback stay in sync. Desktop pointer rows reveal the inline X on hover/focus. Every mobile sheet suppresses that X regardless of host pointer: tap or left-swipe reveals Trash without deleting, named Remove confirms, one row opens, vertical scrolling remains available, Enter/Space reveals, and Escape closes. Submitting forces the sheet expanded.
- A suspended selector shows the Icon Library `LockSimple` mark in place of its label and multiplier; the reason travels in `title`, `aria-label`, and hidden text rather than on the face of the button.
- Alternate spread and total line editors with two-sided repricing and standard-market blocking.
- Prop spotlight card with its six-prop cap and desktop expanded/collapsed accordion states.
- Lineups & injuries: closed and open, per-team tabs, positional lineup and injury report. The section is omitted entirely when neither club has a report. The hot-streak rail renders in context but has no Components card.
- The mobile event page uses Markets, Info, Chat while new picks are available and adds My entries when a submitted entry exists after markets close. An authenticated no-entry state omits that tab. Each mobile entry is its own card; desktop renders the entry panel and surrounding event content in one scroll.
- Event-entry coverage includes moneyline/winner, spread/puck line, Over and Under game totals, game props, player props, and combos. Entry-level live/won/lost/void/recalculated states remain distinct from pick-level hit/miss/void/pending evidence; mixed and all-hit combos are independently reviewable.
- Universal Chat composer (Phase 0 Components): signed-in reply-ready, draft-empty disabled send, emoji/GIF picker, sent reset, and signed-out gate. Every Sports, Mentions, Culture, and Crypto Chat surface mounts this component; the enabled send action is a solid primary disc with a filled paper-plane glyph.
- Event chat: feed, reply, reactions, the universal composer, and the logged-out sign-in gate.
- Market-entry Portfolio states only: single and combo across live, won, lost, void, `1 pick voided` and refunded outcomes. Contest remains in the contest-owned documentation.
- Phase 6 is the authoritative NFL Portfolio catalogue and is ready for handoff. Phase 0 must mirror its fixtures, customer labels, market assignments, card/detail mappings, operational outcomes, and live-Combo-only 2–9-pick control. Four Phase 0-only Sports regression fixtures remain explicitly supplemental and do not redefine the Phase 6 contract.
- The compact matchup and combo modules join the already-launched Home in context in this phase; their shipping renderers remain the same ones used by NFL Markets rather than Home-specific forks.

### 7 • Market lobby + Recent winners

- Phase 7 has exactly four top-level tabs: Winner card, Section preview, Winner detail modal, and Analytics & metrics. One shared Winner card specimen covers `winnerCardFamily=market|contest`; Section preview renders the complete review-only inventory of all four market examples and five supported contest examples, plus a single three-card loaded state and a three-card Loading footprint. Customer-facing empty suppresses the section and error retains a concise retry state. Market cards use URL-backed Sports, Mentions, Crypto, and Culture subfilters plus Single/Combo entry type. Contest cards cover Roster, Survivor, Classic lineups, Crypto Twitter, and Crypto Dailies; Outcast is excluded. Crypto single-card review includes BTC, ETH, SOL, and Multi-asset, while Culture single-card review includes Yes / No and Multi-selection.
- The all-Markets and league-lobby feeds remain market-only. Home may mix one representative contest winner into the shared presentation.
- The combined Markets lobby reuses the Phase 6 matchup discovery card in context; it is not re-cataloged here.
- The shared in-context feed can now surface the settled Culture winner whose data launched in Phase 4.
- The winner modal puts **Multiplier** and **Payout** at the top, uses a bare 44×44px close target with no circular fill, and does not repeat payout below the picks. Sports wins resolve `selectionIds` through the shipping selection model and reuse `SportsSettledPickRow`, so every leg shows identity, market, selected line, win mark, and recorded result inside the scrollable detail. The nine-leg fixture title is exactly **9 pick combo**.

### 8 • Settings

- Profile default, edited, invalid, and saved states.
- Connected-account disconnected, connecting, and connected states.
- Notification off, on, browser-blocked, installed-app-blocked, and not-installed/install-recovery states.
- Read-only and copyable account fields.
- Handle dialog default, invalid, and valid states.

### 9 • Transaction history

- All, Deposits, Withdrawals, Credits, Markets, and Contests filters.
- Newest-first date groups covering transfer, Credits, Market entry/winnings, and Contest entry/winnings rows.
- Completed, Pending, Failed, Expired, Entered, Won, and creator-fee-only Earned status treatments; Reversed is intentionally excluded.
- Transfer detail facts: network, wallet, and transaction hash.
- Credits detail facts: source and expiration.
- Market and Contest detail facts: exact date/time, entry reference, and Paid with where applicable; entry and payout remain separate auditable rows.
- New Aug 28: Community Pick **Creator fee** is a Markets row subtype, with one separate borderless row per positive-profit Tail/Fade win, the customer-facing **Earned** status, and the exact Figma **Hands Clapping** mark; ordinary market rows retain the stacked mark. The Markets fixture shows multiple people tailing one source entry and multiple people fading another source entry. Detail shows source entry, action, winner, gross payout, 2.5% rate, and fee. Repeated wins remain separate rows; the attribution model verifies the matching winner deduction and net without adding a second-account payout specimen.
- Seven Components cards—Type filter, Ledger row, Date group, Transaction details, Empty state • guidance, Loading state, and Error recovery—delegate to shared shipping renderers.
- At 720px and below, the selected transaction type and time range remain visibly labelled in two equal-width triggers; both disclose through the same focus-managed bottom-sheet model.
- Loaded, loading, filtered-empty, and error/retry states at desktop, responsive, and mobile widths.

### 10 • Completed contest nudge

- Current Contest lobby and contest-detail references, internal Streaks page, and Crypto Dailies page are connected inside one URL-backed Phase 10 shell.
- Streaks preserves the selected pick through the pre-submit confirmation and the submitted **Your Streaks pick is in** confirmation; the latter exposes **Share your entry** and **Done** and leaves the page locked.
- The inline **While you wait** cross-sell reuses `FeaturedMarketCard` above `ContestFeaturedCards`; its market metadata uses the generic **Market** label, three visible contracts, and `+2 more`.
- The master Demo panel exclusively owns Streaks viewport/state/progress, post-pick cross-sell On/Off, and Crypto Dailies Pre/Post/Won/No win states.
- Desktop dialog, mobile bottom sheet, shared card stacking, keyboard focus, and no-collision review are required. See [Completed contest nudge](./handoff/completed-contest-nudge.md).

### 11 • Your updates MVP — Ready for handoff

- One compact live-market ticker family for eligible owned Sports, Mentions, and Culture markets: one card by default, two maximum, with a visible live dot and no status chip.
- Explicit **MVP · Live markets** and **MVP · Hidden** states. The section is omitted when no eligible live market exists or when logged out.
- Live contests, Crypto, generic discovery, and filler content are excluded.

### 12 • Social

- Portfolio profile Follow/Following control for public and owned accounts, including populated, 0 Followers, and 0 Following review states. Do not add a separate both-zero demo control: when live data has both totals at zero, suppress the empty counter pair, retain Follow on a public profile, and omit the empty social row on the owned profile. Review it in the shipping `portfolioViewer` composition above the embedded entry tabs/cards with the performance rail in its production overlay position; an isolated header fragment is not an accepted specimen.
- Followers/Following dialog with independent registry fixtures, public/owned copy, Follow back, complete tab keyboard behavior, truthful visible/total disclosure, scrolling, dismissal, and focus return. The shipping overlay locks background page scroll; its contained component-stage specimen preserves focus behavior but must not lock the outer documentation page.
- New-follower account notification using the canonical Deposit Match account-notification row. Phase 12 unlocks the Notifications tab, identifies the follower, and routes the flat divided row to that person’s public Portfolio while preserving the shared thumbnail, typography, timestamp, and unread treatments; earlier phases retain the intentionally unavailable Notifications tab.
- Community Pick Sports, Crypto, Mentions, and Culture cards in collapsed, full-entry dialog, copied-to-slip, governed reactions, no-reaction, and deterministic replacement states. Reaction coverage includes the five-active-unique cap, the plus/Add reaction control omitted at that cap, and a one-line 390px footer containing the five active chips plus Copy.
- New Aug 28: Tail/Fade creator-fee states cover explicit-action attribution, changed-stake preservation, exact same/opposite final submitted-pick matching, submitted edited/mixed-entry rejection, and positive-profit settlement. Each qualifying winning entry creates a 2.5%-of-gross-payout deduction, one creator notification event, and one Creator fee Markets row; repeated entries by the same person count independently.
- Creator notification documentation covers grouped Tail, grouped Fade, single Tail, and single Fade wins, plus no event for copy, submit, loss, break-even, fully void/refunded or otherwise non-profit, or submitted edited/mixed-source entries. Aggregation keys on source creator, source entry, and action. Grouped titles say **Display Name + N others tailed/faded your entry and won**; a single win drops the `+ N others` clause. Body copy omits the source-entry title. Tail says only **Here’s $X.XX on top of your original winnings**; Fade says only **Here’s $X.XX for your trouble** because the source entry was on the losing side. The amount remains positive green and no winner is called a leader. The `+ N others` count uses unique people, while every qualifying winning entry—including repeats from one person—still contributes independently to the fee total. Activating a creator-fee row navigates to the creator's own Portfolio and opens the relevant source-entry details as a side panel on larger viewports or a bottom sheet on smaller viewports.
- Community feed zero-eligible suppression, logged-in/out behavior, reduced motion, public-profile routing, and desktop/768px/390px ownership.

### 13 • Culture and Mentions activity

- One simple Phase 0 Rules accordion appears per selectable Culture question and Mention term inside Resolution rules on desktop/tablet and Info on mobile. Grouped events render multiple independent disclosures; Moderna renders five. The rules surface begins directly with sentence-case market summaries—no shared "How this event resolves" introduction or visible "Market rules" label. Every disclosure uses darker `--color-surface-raised` rather than lighter `--color-surface-subtle`, with no strokes or dividers. Summary text uses `font-weight: 400` and visually clamps to two lines with an ellipsis while retaining the complete accessible question and complete expanded rule content. At 720px and below, market summary text is 12px with a 16px line height while the trigger remains at least 44px. Each accordion retains contract-specific criteria and a flat Qualifying source line on the same surface; Longshot sources use the approved logo instead of a text wordmark. The expanded body spans the available card width and the Longshot mark at 74×20px on desktop/tablet and 60×16px at 720px and below pins to the right edge of the source row. No redundant event-level Resolution source row follows the accordions. Outcome rows render no accordion. At 720px and below, Info supplies the section surface and the rules renderer removes its outer fill, radius, and content padding so the cards sit directly in the selected tab. Cover Scheduled/Live/Closed/Resolved Culture and Mention at desktop, 768px, and 390px; Live Culture retains the set despite having no outcome rows.
- Public market-specific prediction activity and Chat share one support experience on Culture and Mention detail pages. When at least one public entry exists, Activity is first and selected by default. With no public entries, Activity is removed: desktop and tablet retain Chat and Resolution rules in the shared panel, while phone layouts retain Chat and keep resolution rules in Info.
- Separate Culture and Mention specimens reuse the shipping `MarketPredictionActivity` renderer.

### 14 • Market context

- `MarketContextTakes` is the shared market-detail section placed immediately after outcomes from Phase 14 onward.
- `MarketContextTweet` renders recognizable X-post anatomy using Longshot dark surfaces, typography, spacing, radii, and focus tokens without card outlines; live X embeds are unsupported.
- The default specimen has two opposing cards with stance retained as accessible metadata and no visible **Case for Yes/No** header. The Ox Alpha specimen proves explicit outcome mapping for a multi-outcome market. The exception specimen proves one-post **Current evidence** fallback behavior.
- `MarketResolutionContext` replaces the open heading with **What happened**, requires an explicit settled side per question, announces each authoritative post as resolution evidence, supports mixed text-only, official image, or captioned-video media, and removes all pre-resolution opinion history. Duplicate, contradictory, or incomplete evidence coverage fails closed.
- At 721px and above, two sources use equal columns; at 720px and below, cards stack without changing authored order. Component 1 exposes every required state through `componentState=open-text|open-media|one-source|zero-source|loading|source-media-failure|long-missing-avatar|resolved-single|resolved-multi|signed-out|reduced-motion`. URL-backed in-context states are `marketState=resolved` and `marketState=resolved-multi`; zero takes suppress the open section and invalid resolution evidence suppresses the resolved evidence block.

### 15 • Search foundation

- Search field default, focused, and completed-query states; complete overlay anatomy; four-item recent history; and deduped suggestions.
- Representative league, game/event, market, contest, and topic rows using the master `SearchOption` renderer.
- `PhaseTopicChipIconSpecimen` documents the semantic topic-to-icon mapping from the Figma Icon Library. Health and science uses `Atom`; `Star` is restricted to unknown or temporary taxonomy.
- Open, live, resolved, settled, unavailable, and alias-matched result states. Historical rows are explicitly non-actionable.
- Functional keyboard navigation and empty-result recovery.
- `PhaseSearchCoverageSpecimen phase={15}` is the complete generated Search coverage audit and candidate ledger; the carousel is intentionally representative. Trending destinations join in Phase 16, NHL queries join in Phase 18, and NBA queries join in Phase 19.

### 16 • Trending markets

- One ranked mixed-domain source feeds Home, the Markets lobby, and focused Search.
- Home and Markets use the shared visual market-card rail; Search uses the same order and destinations in compact result rows.
- Sports, Crypto, Mentions, and Culture are represented without unavailable or duplicate destinations.

### 17 • Your updates fast follow

- One shared update-card shell with six evidence variants: Action, Live delta, Boundary, Multi-entry, Result, and Achievement.
- The Components subpage documents shared anatomy, eligibility, priority, lifetime, deduplication, supersession, and projected-versus-realized financial language.
- The In Context subpage selects one primary story and at most two supporting stories from the namespaced `YOUR_UPDATE_SCENARIOS` registry.
- Certified results explicitly marked `escalated` move first when delaying an unseen elimination or settlement would mislead; otherwise action due outranks live risk or material delta, followed by result, achievement, and strong-intent reminder. Within a family, priority precedes numeric rank.
- One contest, entry set, position, streak, matchup intent, or reporting period produces at most one visible story; a later state replaces earlier events for the same object.
- Logged-out users receive an explicit sign-in recovery treatment with no fabricated history. When no signed-in candidate clears the meaningful-change threshold, the section is omitted so the rest of Home moves up.
- All canonical triggers, copy, actions, ranking families, and lifetimes are documented in [Your updates scenarios](./handoff/your-updates-scenarios.md) and sourced from `app/updates/registry.ts`.

### 18 • NHL differences

- Hockey records and coverage, puck lines and totals, hockey player metrics, and hockey lineups/injuries.
- The shared scoreboard is demonstrated in expanded and collapsed desktop/mobile presentations across pregame, even-strength live play, power play, multiple penalties, empty net, intermission, regular-season overtime, playoff overtime/2OT+, shootout, Final, Final OT, Final SO, and the shared exceptional-event states.
- The center lane uses period and clock; a separate context row carries manpower, power-play team and countdown, penalty clocks, empty-net status, intermission, overtime, or shootout. NHL never renders football possession or timeout bars. Shots on goal are expanded-only.
- NHL probability history uses asynchronous event-driven jumps, pauses at intermission, preserves the full path at final, and removes endpoint pulse after play or settlement stops.
- NHL-compatible slip states: ready, logged out, no stake, cannot combine, unavailable price, changed price, suspended, repricing, and submitted.
- NHL live-entry and Portfolio lifecycle states: scheduled, active, settlement pending, live, won, lost, void, `1 pick voided` (remaining multiplier recalculated), refunded, rescheduled, and stat-corrected with an explanation.
- Reuses the Phase 6 sports renderers, but Phase 18.a exposes them with NHL data and terminology for acceptance.

### 19 • NBA differences

- Basketball records and coverage, spreads and totals, basketball player metrics, and basketball lineups/injuries.
- The shared scoreboard is demonstrated in expanded and collapsed desktop/mobile presentations across pregame, live, one-team bonus, both teams in bonus, end of quarter, end of third, halftime, OT, 2OT, Final, Final OT, Final 2OT, and the shared exceptional-event states.
- The center lane uses quarter and clock; a separate context row carries basketball possession, shot-clock urgency, bonus, period end, halftime, or overtime. Timeouts are numeric, never NFL bars; team fouls are expanded-only and overtime fixtures demonstrate resets.
- NBA probability history uses asynchronous frequent small changes with larger late swings, pauses at quarter breaks and halftime, preserves the full path at final, and removes endpoint pulse after play or settlement stops.
- NBA-compatible slip states: ready, logged out, no stake, cannot combine, unavailable price, changed price, suspended, repricing, and submitted.
- NBA live-entry and Portfolio lifecycle states: scheduled, active, settlement pending, live, won, lost, void, `1 pick voided` (remaining multiplier recalculated), refunded, rescheduled, and stat-corrected with an explanation.
- Reuses the Phase 6 sports renderers, but Phase 19.a exposes them with NBA data and terminology for acceptance.

### 20 • Advanced search

- Predictive-completion and representative market-concept result states.
- Profile result and Follow/Following state; dynamic player/team/concept recent-history states.
- Team scheduled, ambiguous, and no-game states.
- Player identity available, questionable, and out states.
- Player next-matchup and no-upcoming-matchup states.
- Player props available, selected, out/no-props, and not-yet-open states.
- Aggregate summary, individual matchup-group, selected, and no-open-market states.
- `PhaseSearchCoverageSpecimen phase={20}` is the cumulative generated Search coverage audit and proves that Phase 20 additions do not leak into the Phase 15 foundation.
- No-upcoming-matchup recovery uses the shared `PlayerNoUpcomingMatchup` renderer.

### 21 • Popular players

- The popular-player line card, on Home and on the Markets lobby.
- The hot-streak card, on Home and on the Markets lobby.

### 22 • Final

- No new component inventory. This phase validates responsive behavior, accessibility, motion, lifecycle coverage, and regression checks across the previous phases.
