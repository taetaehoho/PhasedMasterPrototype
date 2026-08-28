# Visual regression matrix

This matrix defines screenshot coverage for the phased prototype. Rendered-page tests protect markup and product contracts; screenshot baselines protect layout, typography, clipping, responsive composition, stacking, and motion end states.

## Canonical viewports

| Name | Width | Purpose |
| --- | ---: | --- |
| Wide desktop | 1962px | Supplemental shared-shell baseline: 1760px cap, aligned 100px nav/page gutters, expanded dense rails and directories, and independently bounded readable text. |
| Desktop | 1512px | Full navigation, rails, embedded slips, sidepanels, multi-column discovery, and desktop component specimens. |
| Responsive | 768px | Intermediate composition, wrapped controls, reduced columns, and breakpoint behavior that is neither desktop nor phone. |
| Mobile | 390px | Drawer navigation, horizontal rails, compact cards, My entries tab content, launchers, bottom sheets where specified, safe-area treatment, and touch-only affordances. |

## Current baseline status

- The canonical evidence set and dated results live in [Verification evidence](./evidence/verification-ledger.md); baseline files use the route/state/viewport naming convention documented there.
- The master Slip scenarios behavior matrix is contained in an intentional local scroller at 768px and does not create page-level horizontal overflow.
- The 18 saved Portfolio domain × focused-viewport images and four focused supplements committed in `64539bb` are historical/superseded. Current Portfolio focused, default Desktop + mobile, additive-state, Returned-visibility, interaction, and accessibility evidence remains Pending until fresh artifacts name the exact revision and reviewer.
- Missing manual or visual evidence stays marked Pending in the ledger rather than being described as an accepted breakpoint exception.

Use a stable viewport height, deterministic fixture time, reduced motion, loaded local fonts, and disabled caret/cursor capture. Dynamic clock, transcript, price, and chart fixtures must be frozen at the named scenario frame.

## Route coverage

Phase 0 captures its shared foundations and dedicated Slip, My entries, and Portfolio audit surfaces. Phases 1–21 capture both `section=components` and `section=context` at the Desktop, Responsive, and Mobile viewports. Phase 22 captures `section=components`, whose release-readiness audit is validation evidence rather than new customer-facing inventory. Wide desktop is targeted shell coverage rather than a fourth full phase matrix: capture the latest cumulative Home and Contests routes plus one representative dense Markets/detail route.

At minimum, every phase includes:

- default logged-in context;
- logged-out state when the phase changes authentication treatment;
- primary empty/loading/error state owned by that phase;
- live and resolved state when applicable;
- the first and last component specimen, plus every specimen with a unique responsive shell; and
- open overlay/sheet/panel states where the component owns one.

## Shared scenario baselines

### Product header

- At 1962px, capture the signed-in latest cumulative shell on Home and Contests. The nav and page content share the 1760px cap and 100px gutter, putting the content edge 201px from either viewport edge and leaving 1560px usable. The wider canvas must not stretch readable prose, introduce page-level horizontal overflow, or leave dense grids pinned to their former 1240px content width.
- At 1512px, capture signed-in product context in Phases 1, 3, 4, and 5. Phase 1 omits Mentions; Phase 3 uses **Contests / Crypto / Mentions / Portfolio / Leaderboard** when inventory is open; Phase 4 inserts Culture after Mentions when Culture inventory is open; Phase 5 prepends Home. The early flat header brackets the available market group with hairlines: Crypto starts it, Mentions ends it when Culture is unavailable, and Culture ends it when available. The footer exposes only launched, stocked category links and no **All markets** link. No capture has a Markets parent, NFL/Sports item, second tier, wrapping, collision, or horizontal overflow.
- Phase 1 proves Home, Mentions, and Culture are absent. Phase 3 captures both Mention inventory states: at one or more open markets, Mentions is enabled while Home and Culture remain absent; at zero, Mentions is removed from desktop and mobile navigation and the closing hairline moves to Crypto. Phase 4 captures Culture at one or more markets and at zero: the zero state removes Culture from the early desktop row, responsive inline categories, mobile drawer, and footer, then routes an active Culture lobby to Mentions when available or Crypto otherwise. Phase 5 proves Home appears first and active by default in both desktop navigation and the mobile drawer, and no NFL content leaks into the product.
- At Phase 6 and every later cumulative Home capture, compare the Home NFL matchup rail with the Phase 6 **Compact matchup card** specimen. Both surfaces must use `CompactMatchupCard` and retain the same horizontal mobile team/time/team header, quick-pick controls, spacing, selection state, and card width; a Home-only stacked or taller renderer is drift.
- Capture the Phase 1 logged-out shell with Portfolio omitted and the remaining item order unchanged. Phase 0 component-catalogue captures must not contain the product header.
- Phase 6 is the transition baseline: the direct Crypto/Mentions/Culture labels leave the primary row and the Markets parent returns with NFL and its inline category group. In both that inline desktop group and the footer Markets column, launched leagues remain first and Culture is prioritized ahead of Crypto and Mentions. Phase 11 proves Markets precedes Contests. Phase 15 captures the full one-row header at constrained desktop widths and proves Search shrinks without wrapping or displacing a market category.

### Slip scenarios

- At 1512px desktop, 768px responsive, and 390px mobile, capture the consolidated `#slip-workspace` with Core, Conflicts, Recovery, Eligibility, and Funding selected in turn. Every capture shows the same five group tabs, one selected tab, one visible outer panel, and no page-level horizontal overflow; the tab track may reflow or scroll only within its own responsive contract.
- In the Core panel at `#slip-scenarios`, select Sports, Mentions, Culture, and Crypto in turn. Each capture shows four nested domain tabs, one selected tab, one visible `slip-scenarios-panel`, and the same configured specimen state after switching away and back.
- Exercise pointer and Arrow/Home/End focus at both tab levels. Verify copied `slipDomain=sports|mentions|culture|crypto` restoration; direct restoration of `#slip-scenarios`, `#slip-composition`, `#slip-recovery`, `#slip-eligibility`, and `#slip-funding`; legacy `#slip-states` selection of Conflicts; Back/Forward synchronization after a hash change; mobile tab overflow; and no page-scroll jump on an ordinary group or domain change.
- Prove mounted-state preservation with round trips: change a Core domain state and count, select another group, and return; select a Recovery condition and return after visiting Eligibility; select a Funding fixture and return after visiting Core. The prior controls and shipping state must remain intact rather than resetting.
- Sports, Mentions, and Culture Ready states starting with one selection; Crypto Ready restoring its source two-window, six-leg, $50 fixture; Culture includes the baby-gender market.
- Canonical Sports + Mentions cross-market conflict in the real slip shell, with no redundant pairing selector, both legs highlighted, 8px separation before the warning, and **Remove picks to continue** in the footer.
- Cannot combine, partial Crypto window, price changed, repricing, temporarily unavailable, and no-stake states.
- Stale, disconnected, reconnecting, session expired, and submission-result-unknown recovery.
- Insufficient balance, minimum amount, maximum amount, and bonus ineligible.
- All sixteen Funding fixtures, including empty/hidden-credit states, credit-only and mixed allocation, expiry, shortfall, quote recovery, limits, submitting, and submitted receipt persistence.
- Desktop embedded/floating, responsive, mobile launcher, and expanded bottom sheet; switching outer panels must not introduce an unexpected vertical jump or alter the shipping component's responsive anatomy.
- At desktop, verify the inline Remove X is absent at rest, appears on full-row hover and keyboard focus, and removes only the targeted pick. At 768px and 390px, open the mobile sheet under both ordinary browser review and touch emulation: no inline X may render; tap and a left swipe each reveal Trash without deleting; the named Remove action confirms; opening another row closes the first; vertical drag scrolls without revealing; Enter/Space reveals and Escape closes; locked editing exposes no active removal; reduced motion suppresses the hint/transition but preserves both steps; removing the final pick closes the sheet/launcher payload. Crypto repeats the same checks at timed-window-card scope.

### My entries scenarios

The canonical state inventory and responsive rules are in [My entries sidepanel scenario contract](./entries-scenarios.md).

- Default `entriesViewport=both` comparison proving the desktop rail and the active domain's mobile My entries tab use identical entry data.
- Sports moneyline, spread/puck line, total Over, total Under, game prop, player prop, and combo across Live, Won, Lost, Void, and Recalculated as applicable.
- Sports combo all-hit, mixed hit/pending, one-miss, one-void/recalculated, and all-void/refunded evidence; one and multiple entries.
- Mentions single Yes, single No, and combo across Upcoming, Live, Pending, Won, and Lost. Upcoming preserves every submitted side without transcript evidence in both the desktop rail and mobile My entries tab, and the card carries no redundant Upcoming badge. The standard Pending combo shows the same clear Mentioned/Not mentioned facts plus only one Under review phrase in the same order. The exceptional call-wide Pending certification fallback remains contract and automated-regression coverage rather than a Phase 0 visual baseline until it has its own evidence-scope control.
- Crypto single asset/single window, single asset/multiple windows, three assets/single window, and three assets/multiple windows across In play, Settling, Early loss, Data gap, Won, and Lost with mixed Up/Down legs.
- Omitted Sports/Mention/Crypto desktop empty surfaces and the visible Crypto mobile `No entries yet` / `Make an entry` state.
- Consolidated `#entries-scenarios` workspace with Sports, Mentions, Crypto, and Culture selected in turn; each capture shows four tabs, one selected tab, exactly one visible tabpanel, the active domain's controls/specimen, and preserved settings after switching away and back.
- Interactive coverage-index default, keyboard-focus, and current-row states; separate rows for total Over/Under, Mention Yes/No, every Crypto one/multiple-window composition, and Culture binary/multi-outcome; the selected row's `entriesDomain`, exact type, normalized query state, selected tab, and `#entries-scenarios` destination must agree.
- Desktop 1512px, intermediate 768px route reflow, and mobile 390px; separate No entries behavior; exact 1-entry and 9-entry endpoint density/overflow; long player/phrase labels; wide multipliers and returns; reduced motion.
- Mobile baselines show normal My entries tab content for Sports, Mentions, Crypto, and Culture without a Portfolio scrim, grab handle, dialog shell, or clipped safe-area content.

### Portfolio scenarios

- Consolidated `#portfolio-scenarios` workspace with Sports, Mentions, Crypto, Culture, Contests, and Streaks selected in turn; each capture shows six review tabs, one selected tab, one visible `portfolio-scenarios-panel`, and the correct in-context evidence card/detail pair. Sports is first/default and captures include the visible Single/Combo/Operations row plus Moneyline, Spread/Puck line, Full-game total, Game props, and Player props; no scenario dropdown appears. Streaks captures cover representative active and terminal states, with automated smoke coverage for all six. The six-domain × three-focused-viewport matrix remains required and contains 18 focused captures; it does not include the separate default Desktop + mobile or additive-state obligations below.
- Pointer and Arrow/Home/End tab focus, copied `portfolioDomain=sports|mentions|crypto|culture|contests|streaks` restoration, Sports fallback for absent or unsupported values, horizontal tab scrolling at 390px, and preservation of the shared viewport plus every family's selected scenario and Sports/Mentions composition after switching away and back.
- Sports single and combo: active, settlement pending, won, lost, partially voided, and refunded. Capture **Picks in entry** at the 2- and 9-pick Combo endpoints, confirm Single and Operations remain fixed at one without the control, and verify card/detail pick identity and count match.
- Mentions: Active, Scheduled, Live, Closed, Won, Lost, partial void, and full void. Capture **Selection composition** Single at exactly one pick and Multiple at both 2- and 9-pick endpoints, with singular/plural copy and matching card/detail fixtures. Verify lifecycle survives composition changes where valid, Single Active → Multiple selects Scheduled, one-pick Partial void selects Full entry void, invalid/missing counts canonicalize to one, and returning to Multiple restores the remembered 2–9 count or uses two.
- Crypto protected `single-window` and `multi-window` review keys: Active, Settling, Won, Lost, and Voided. Each capture must use the corrected actual-shape reviewer label—one asset/eight windows or three assets/two windows—instead of exposing the protected key as customer taxonomy. Supported shipping Active/terminal captures must include the live and settled graphs; labelled local lifecycle fallbacks remain separate baselines. PORT-D005 remains limited to renaming/remapping the protected keys or fixtures, not the already-corrected visible labels.
- Culture/general standalone, binary, and multi-outcome Active/Won/Lost/Void entry controls; capture an active fixture with unknown timing omitted, Won and Lost fixtures with factual dates where known, settled probability charts where applicable, factual Yes/No outcome rows distinct from entry-level Won/Lost settlement, and the applicable single-selection, partial-entry, and full-entry Void/refund treatments. The settled chart keeps a static endpoint rather than the live/open pulse.
- Contest **1 entry** and **Multiple entries** Entry shapes: Scheduled, Live, Won, and Lost. Capture shape changes preserving the corresponding lifecycle/result, verify no fixture/shape contradiction is displayed, and confirm Out of money is the Lost result. Preserve the protected generic Resolved IDs as their existing Won/Lost evidence and capture `contest-lost-one` plus `contest-won-multi`; Contest Void is **Decision required**.
- Streak captures distinguish pick-level and entry-level state: `streak-voided` remains Active after a voided pick, Completed maps to Won, Incorrect pick maps to Lost, and Time expired maps to the distinct Expired result and may still show its approved bonus. Entry-level Void is N/A.
- Zero-value financial visibility is category-agnostic. For Sports, Mentions, Crypto, Culture/general, Contests, and Streaks, verify the summary card and matching desktop sidepanel/mobile bottom sheet omit payout/return metrics when the normalized value is exactly `$0`, without leaving a blank metric slot. Verify a positive return or refund remains visible under the category's existing approved label. Exercise at least one applicable zero-value pair and one positive-value pair per category across the required default Desktop + mobile and focused captures; when a category has no approved fixture for one side of the comparison, record N/A rather than inventing a state. Culture Void is captureable; Contest Void remains unresolved under PORT-D004.
- Addition review includes `nfl-combo-pregame`, `general-binary-no-won`, `general-binary-no-lost`, `culture-binary-lost`, `culture-awards-lost`, `contest-lost-one`, and `contest-won-multi` at default Desktop + mobile; at least one new Culture result and one new Contest result also receive focused 768px evidence.
- Capture the first/default `portfolioViewport=both` for each representative category, proving the fluid full-width desktop card + sidepanel fills the review width above the true 390px mobile card + bottom sheet. Also capture the focused `portfolioViewport=desktop|responsive|mobile` modes at fluid full-width Desktop, true 768px Responsive, and true 390px Mobile widths. Responsive proves native card/metric/control reflow while retaining the sidepanel and omitting phone-only sheet anatomy.
- Count these as distinct obligations. The optimized current core minimum is **28 captures**: 18 focused category captures + 6 default Desktop + mobile category captures + 7 additive-state default captures − up to 3 overlaps where the Sports, Culture, and Contest representative is itself an addition. The required new Culture and Contest 768px additions may occupy those domains' focused cells. Focused sidepanel/dialog supplements are additional and are not included in 28.
- Restore canonical `portfolioSportsPicks` links at 2 and 9 and `portfolioMentionsPicks` links at 1, 2, and 9; restore one legacy `comboSize` Sports link only with `portfolioSportsPicks` absent. Exercise the two Mention lifecycle exceptions and reject/normalize zero, out-of-range, unsupported scenario, and contradictory dependent values without rendering zero picks or mismatched controls/card/detail.

### Recent Winners — Phase 7

- Capture component 1 Winner card, component 2 Section preview, component 3 Winner detail modal, and component 4 Analytics & metrics. Winner card capture covers both `winnerCardFamily=market|contest`; Section preview compares all supported market and contest families side by side using the production card renderers. No family, entry type, category, or contest type may appear as another top-level component tab.
- Market captures cover Sports, Mentions, Crypto, and Culture for Single/Combo. Crypto single captures add BTC, ETH, SOL, and Multi-asset; Culture single captures add Yes / No and Multi-selection. Crypto retains asset, Up/Down direction, and time range; reject generic price-target copy or a nested trade-window panel.
- Contest captures cover Roster, NBA/Daily Survivor, Classic lineups, Crypto Twitter, and Crypto Dailies. Reject Outcast, repeated rank, tiers-hit, split-winnings, tiebreaker callouts, and redundant `Closest prediction` copy.
- The Sports modal capture uses the exact **9 pick combo** title, top Multiplier/Payout summary, transparent bare X, and no bottom payout duplication.
- Desktop 1512px, responsive 768px, and mobile 390px captures show the Sports identity/market/selected-line/result anatomy. The nine-leg list scrolls inside the modal, every leg is reachable, and the page behind the scrim does not scroll.
- At responsive 768px and mobile 390px, verify the non-overlay review frame grows to measured content height: Section preview exposes all four market and five contest examples, and Winner detail exposes all nine result rows. Fixed-height frame behavior remains limited to real sheets and overlays.
- Capture payout formatting on both card and modal: grouped thousands, omitted `.00` for whole dollars, and retained meaningful cents (`$34.80`, `$66.66`, `$1,248`). Confirm every winner date is on or before August 14, 2026 and the Survivor identity reads `Pho Guy`, not `pho_guy`.
- Capture Home, all-Markets, and league-lobby Recent Winners sections with no more than three customer cards. The expanded Phase 7 Section preview remains the only place where the complete review inventory appears together.
- Within Section preview, capture the complete three-card row and Loading at 1512px, 768px, and 390px. Loading preserves the three-card footprint.
- Saved Phase 7 artifacts use `phase-07-{components|context}-{desktop|responsive|mobile}-{state}.png`, record the exact candidate revision in the verification ledger, and remain Pending until the files exist. Source inspection or an unsaved browser observation is not a visual baseline.
- Pointer, keyboard, and touch checks cover the separate card-detail and public-Portfolio actions. Desktop modal checks cover its 44×44px X, scrim, and Escape dismissal; the 390px bottom sheet intentionally omits the X and covers drag-handle, scrim, and Escape dismissal. Focus-visible remains discernible and the dialog focus loop excludes CSS-hidden controls.
- All-Markets and Home in-context captures each contain no more than three representative cards. Across those customer fixtures and the complete Phase 7 catalogue, the evidence covers Sports, Mentions, Crypto, and Culture without requiring all four categories in one customer row. A league-specific lobby remains scoped to its launched league.

### Following profiles & Community picks — Phase 12

- Capture Community Picks at 1512px, 768px, and 390px before and after its deterministic refresh. Each state contains one eligible Sports, Crypto, Mentions, and Culture entry; refresh replacement must not duplicate a visible domain.
- At 1512px and 768px, capture both Follow and Following card controls. At 390px confirm the card omits the Follow control, identity opens the public profile, and the profile exposes the same relationship state. At every width capture profile opening, copy-to-slip, reactions, and `+N more` disclosure. At 390px explicitly capture three active unique reactions plus Add reaction and Copy on one line; open the picker and confirm every option that would create a fourth unique reaction is disabled while the three active types remain operable. The footer may not wrap, stack, clip, or horizontally scroll. Visible Community controls expose 44px touch targets at 768px and 390px; reduced-motion refresh remains static.
- Capture a public profile reached from Community Picks at all three widths. Follower and following counts, follow state, and entries match the selected identity; no unlaunched league inventory appears before its phase.

### Market context — Phase 14

- Capture the binary two-sided, Ox Alpha multi-outcome, one-source fallback, single-question resolved, and multi-question resolved **What happened** specimens at 1512px, 768px, and 390px. Also capture the complete `?phase=14&marketState=resolved` and `?phase=14&marketState=resolved-multi` canonical In context pages.
- Cover text-only, image, native-video, and video-poster combinations. At 390px the cards stack Yes then No with a 16px gap, no overlap, and no horizontal overflow; missing media leaves no reserved blank area.
- Confirm the Longshot dark-card treatment, direct **View on X ↗** links, visible keyboard focus, exact outcome mapping, and complete suppression when no sourced take exists. No open-state card may show a turquoise/orange or all-caps stance header, outline, or colored side rail.
- For resolved states, confirm every explicit result has a mapped official evidence post, mixed image/text evidence remains balanced, the evidence grid stacks on mobile, every post has a `Resolution evidence from … on X` accessible name, no **Before resolution** disclosure or prior opinion cards remain, and missing settlement truth, evidence coverage, duplicate evidence, contradiction, unavailable sources, or uncaptioned inline video fail closed.
- Capture loading, zero valid sources, deleted/unavailable source, failed image, missing avatar, long post and outcome copy, signed out, and reduced motion. Verify every Info/Picks tab, View on X link, video poster, inline video control, and outcome mapping chip against the destination table in [Market context scenarios](./market-context.md).

### Search

- Capture Phase 15 representative Open, Live, Resolved, Unavailable, alias-matched market rows and Open/Settled contest rows at 1512px, 768px, and 390px. Resolved/Settled labels and factual non-actionable copy remain visible without odds, fees, or countdowns.
- Confirm ordinary rows have no trailing entity-kind labels. Capture Basketball Daily Roster with the basketball glyph and concise `Open • Tonight’s five-player slate` metadata.
- Capture the Phase 15 keyboard specimen with the active descendant moved to the second row. Input focus remains in the combobox while Arrow Up/Down changes the visible active row; Tab exits normally.
- Capture Phase 20 scheduled, ambiguous, and no-game team states, including both Dallas team matches, plus player availability, profile follow state, market concept, and dynamic recent-history specimens. Include a zero-market player reading **No open options** without **Available**, and exercise at least one clickable example query from Demo Controls.
- Capture both generated coverage audits with their summary, filters, complete ledger, explicit exclusion treatment, and horizontal table containment at 768px and 390px.

### Scoreboards and live surfaces

- NFL, NHL, and NBA pregame/live/final plus league-specific operational states.
- Collapsed and expanded mobile scoreboard treatments.
- Possession/power-play/bonus/timeout/overtime distinctions.
- Probability charts at frozen live and final frames with reduced motion.
- Mentions header visual moments Pre-call/Live/Post-call; full scheduled/live/closed/resolved outcome lifecycle; and embedded live audio. The audio baseline uses **Live** plus a timer centered in one 20px metadata row, no waveform while muted, the dedicated neutral waveform tone while unmuted, calm opacity-only dot motion, and a static reduced-motion frame. Listening outcomes retain sparklines and percentages only while unresolved; a newly Mentioned row briefly highlights and then settles to the default neutral gray chip while removing both probability signals, and Closed/Resolved rows have no prediction sparkline.
- Phase 3 Components lifecycle baselines at 768px and 390px use the mirrored outer state controls for header, outcome, slip, and Earnings Portfolio. Every capture must include the matching `componentState` in its copied URL rather than inheriting an implicit default.
- At 390px, capture NHL Live, Power play, Intermission, OT, Playoff 2OT, Shootout, Canceled, and No contest. Eligible states retain the Markets tab beside My entries; paused/closed states use their documented availability. Canceled and No contest with Multiple entries show only Void cards, returned stakes, and voided picks.
- At 390px, capture an NHL `1+ point` entry through its initial frozen frame and one deterministic update. The value stays on a hockey scale, advances by one, and does not inherit the NBA `21 points` fixture. Pregame alternate lines show Puck line/goals terminology throughout.
- At 390px, capture NBA Live, Both in bonus, End 1st, End 3rd, Halftime, OT, 2OT, Final OT, and Final 2OT. Period-break and overtime screenshots use distinct, state-coherent scores and clocks; eligible live states retain Markets.
- Capture the Chat section for one NFL, NHL, and NBA event at 390px. Each feed names only its own league or matchup context; NHL and NBA baselines reject NFL-only player, kickoff, spread, and total copy.
- Capture the actual Mention detail flow—not the Phase 0 component documentation—at 390px for Scheduled/Placed, Live/Placed, Closed/Multiple, Resolved/Multiple, and Live/No entry. Verify the shared **Mentions/Results · My entries · Info · Chat** tab row, that My entries disappears when empty, that selected My entries content starts directly with cards without a repeated heading, that each tab reveals only its own section, and that inactive desktop/mobile duplicates are absent from the accessibility tree. Repeat the open **Picks** and resolved **Results** tab treatment for one Culture market: resolved Results begins directly with its factual outcome rows without a repeated `Final result` heading block, while the region retains that accessible name. Verify the same no-duplicate-heading rule for Sports and Crypto mobile entry tabs.
- Capture a desktop Mention detail with My entries above a message feed long enough to overflow. The chat panel remains finite, the feed scrolls internally, and the composer is visible at the panel bottom without scrolling the whole event page. Closed/Multiple and Resolved/Multiple each show two distinct entry cards even after a Scheduled entry was previously submitted.
- Capture Mention inventory at exact 0, 1, 2, and 3-card stops. The two-card standalone collection fills two equal columns with no empty third track; the three-card state returns to three columns. In the combined Markets layout, zero expands the crypto chart, one/two fill the adjacent rail, and only the third card moves to More mention markets.
- Capture Phase 4 binary and multi-outcome Culture collection cards at 1512px, 768px, and 390px in default, keyboard-focus, and selected specimen states. Verify the compact 8px title-to-subtitle gap, shared 44px selector height, and compact 14px card labels at every size; verify aligned outcome rows for dated and intentionally undated peers at 1512px and 768px, and verify that a binary pair aligns with the final row of a multi-outcome card beside it. At 390px, cards retain their natural one-column flow without an added timing or bottom-alignment gap. Also verify separate whole-card/open and outcome targets, binary Yes/No pairing, three visible multi-outcome Yes shortcuts, plain `+N more` overflow text with no pill or focus stop, label truncation, and no nested-button or page-overflow regression. In context, each shortcut must open the matching detail with the same contract and side visibly selected.

### Trending markets — Phase 16

- Capture Home, Markets, and focused empty-query Search at 1512px, 768px, and 390px.
- Verify identical rank, domain mix, assets, copy, and destination identity across all three surfaces; only the Search row layout may adapt.
- Verify Sports, Crypto, Mentions, and Culture coverage; exclude stale, settled, unavailable, and duplicate destinations.

### Culture and Mentions activity — Phase 13

- Capture one Culture and one Mention detail at 1512px, 768px, and 390px. Components and In context at 721px and above use the shipping `MarketSocialPanel`; In context at 720px and below reuses its Activity, Chat, and rules renderers as flat market-level sections. Capture Activity as the initial panel view when public entries exist, Chat after switching tabs, and the phone-level Activity and Chat destinations without a nested panel.
- In Resolution rules at 1512px and 768px, and Info at 390px, verify the exact order **shared event policy → Market rules group → common Resolution source**. Moderna must show five collapsed Phase 0 accordions with the complete five question labels; every outcome/result row must show zero accordions. Open at least two siblings and confirm both remain open, distinct criteria and labelled regions remain associated, long summaries wrap, focus is visible, and no horizontal overflow appears. Open all disclosures at 1512px/768px and verify the fixed panel height is unchanged, the rules body scrolls internally, and the final source remains reachable; at 390px verify natural page flow without a nested fixed-height scroller. Repeat Culture Live to confirm the full rules group remains when outcome rows are absent, and inspect a derivative card/slip/Portfolio surface to confirm the group is excluded.
- Verify each feed contains a single and a combo. Singles show one exact outcome/side; combos show the derived pick count/multiplier and every outcome/side inline. Long questions remain on one line and use measured-overflow behavior. Neither shape exposes stake, payout, or other private entry data.
- Capture loading, Activity error with working Chat, zero activity/new account with Activity omitted, signed out, a short Activity question with its chip immediately adjacent, a long one-line Activity question using the measured ticker before a fixed chip, short and overflowing comment chips, and reduced motion. For zero activity, verify desktop and tablet retain Chat plus Resolution rules while phone layouts retain Chat and rules in Info. Do not accept a blank Activity placeholder, a short-question chip pushed to the far edge, unhandled clipping, or a fabricated seeded row.
- Verify every action against the destination table in [Phase 13 activity contract](./phase-13-activity-contract.md), including public-profile navigation, display-only position chips, Activity-only Retry, and the reused Chat send flow.
- Confirm phases before 13 do not render Activity. Verify Left/Right/Home/End keyboard movement, one selected tab, one visible tabpanel, 44px touch targets, full accessible chip names, and no duplicated Activity or Chat heading.
- At widths above 900px, inspect Activity question copy at 14px / 20px. At exactly 900px and below, inspect it at 12px / 16px; include the 768px and 390px captures and reject interpolation or a page-local override.
- Inspect the 721px/720px boundary directly. At 721px the fixed-height main-column panel remains and a submitted entry stacks in the main flow; at 720px the panel shell disappears, Chat and eligible Activity become peer market-level sections, rules stay in Info, and a submitted entry remains reachable through My entries.
- For the overflowing comment chip, record rest, hover, keyboard focus, reset, and reduced-motion evidence. Confirm rendered overflow is >1px, travel exposes the final glyph, speed is 24px per second with a 3.5-second minimum leg and 12% pauses at both ends, and Yes/No, identity, timestamp, and row never move. Confirm short chips remain still and no browser tooltip appears.
- Open every Phase 13 **View example** link from both the Behavior list and New / Reuse existing / Unchanged lists. The linked viewport must visibly prove the named rule using the canonical renderer; broken, generic, or parallel-markup examples fail the regression pass.

### Your updates MVP and fast follow — Phases 11 and 17

- For Phase 11, capture `PhaseYourUpdatesMvpTickerSpecimen` in its one-card default and two-card maximum at 1512px, 768px, and 390px. Verify the red live-content dot, repeating value ticker, no status chip, correct destination, reduced-motion fallback, and complete section suppression for `mvp-hidden` and logged-out states.
- For Phase 17, capture `PhaseYourUpdatesContractSpecimen` and `PhaseYourUpdatesScenarioMatrixSpecimen` at all three widths. The fast-follow contract names one shared anatomy and exactly six evidence variants: Action, Live delta, Boundary, Multi-entry, Result, and Achievement. The generated matrix accounts for every ID in `YOUR_UPDATE_SCENARIOS` without a parallel fixture list.
- Capture every In Context feed: Mixed priority, Live changes, Results, Celebrations, Actions & reminders, Multi-entry, and No meaningful change. Freeze dynamic time, rank, price, probability, and countdown evidence at the registry values.
- The default Mixed priority capture shows exactly one visually dominant primary story followed by at most two supporting stories. Verify order by eligible priority—action due before live risk/material delta, then result, achievement, and reminder—and verify no fourth candidate or generic discovery backfill appears.
- Capture object-level dedupe and supersession evidence: multiple owned entries aggregate into one contest story, advancement plus the next open pick combines into one continuation story, and a resolved state replaces obsolete live or reminder copy.
- Capture one projected live scenario and one realized result/achievement side by side. `Projected`, `estimated`, `potential`, or `current` remains visible on unresolved money; only the settled card uses `won`, `earned`, `paid`, `profit`, or realized PnL.
- Capture the logged-out state at all three widths. It contains a sign-in recovery action and no contest, position, streak, PnL, or visit history. Capture the signed-in No meaningful change feed separately; the section shell is absent and the next Home module moves up without a blank rail.
- At 768px and 390px, verify primary/supporting hierarchy survives reflow, card copy and evidence do not clip, every destination remains independently tappable, keyboard order matches visual order, touch targets are at least 44px, and horizontal overflow remains contained.

## Diff policy

- A baseline changes only with an approved product or foundation change and a named reason.
- Text wrapping, clipped controls, missing safe-area padding, desktop panels rendered on mobile, mobile sheets rendered inline where a sheet is required, My entries tabs rendered as sheets, and unexpected overflow are failures.
- Anti-aliasing-only noise may use a narrow threshold; layout and color changes may not be hidden by a broad threshold.
- A changed shared component requires reviewing every consuming phase listed in the component index, not only its owning specimen.
- The pull request or handoff records the changed baseline names and links the associated requirement.

## Release checklist

- Desktop 1512px, responsive 768px, and mobile 390px baselines exist for every applicable phase route.
- Shared Slip, My entries, and Portfolio scenario matrices cover all blocking, recovery, and terminal states above.
- Motion is captured at a deterministic end frame and again under reduced motion when behavior differs.
- Screenshots run after rendered-page tests and a production build so visual evidence corresponds to a technically healthy artifact.
- Manual review confirms no unexpected diffs before a release candidate is handed off.
- The verification ledger links the exact baseline artifact or records a named pending manual check; prose requirements alone are not counted as evidence.
