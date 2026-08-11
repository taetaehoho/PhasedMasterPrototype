# Longshot FE handoff

This folder is the implementation source of truth for the UI expansion represented by the `marketspage-sports` prototype.

## Documents

- [Phase coverage and parity matrix](./phase-coverage-matrix.md): the all-phase completeness ledger connecting Components, In Context, shared scenarios, states, and viewports.
- [Scope and sequencing](./scope-and-sequencing.md): launch order, dependencies, exclusions, and cumulative demo behavior.
- [Route and state matrix](./route-state-matrix.md): route availability, authentication, lifecycle, and feature gating by phase.
- [Feature requirements](./feature-requirements.md): acceptance criteria organized by product surface.
- [Shared components](./shared-components.md): reusable component contracts, variants, states, and ownership.
- [Master slip scenarios](./slip-scenarios.md): canonical Sports, Mentions, Culture, and Crypto composition, validation, responsive, submission, and settlement behavior.
- [My entries sidepanel scenarios](./entries-scenarios.md): canonical Sports, Mentions, Crypto, and Culture market types, entry/pick outcomes, desktop rails, mobile tabs/activity, counts, and empty/omitted behavior.
- [NHL and NBA scoreboard scenarios](./scoreboard-scenarios.md): league-specific states, responsive hierarchy, probability motion, and downstream market/slip/Portfolio behavior.
- [Component specimen index](./component-index.md): Components-tab card → specimen wrapper → product renderer → data source → states.
- [Portfolio scenario contract](./portfolio-scenarios.md): sports, Mentions, Crypto, Culture, and contest card/detail scenarios at desktop, responsive 768px, and mobile 390px widths, with sidepanel-to-bottom-sheet behavior.
- [Accessibility verification](./accessibility-verification.md): live announcements, transcript and price updates, sheet focus, reduced motion, and recovery-state checks.
- [Visual regression matrix](./visual-regression-matrix.md): required desktop, responsive, and mobile screenshot baselines across phase and shared-scenario routes.
- [Verification evidence](./evidence/verification-ledger.md): dated automated, visual, keyboard, and assistive-technology results.
- [Acceptance and handoff checklist](./acceptance-and-handoff.md): definition of ready/done, phase release gates, and required QA evidence.

## Current handoff status

The phase ownership, Mentions lifecycle, completion terminology, Slip behavior, My entries behavior, Portfolio behavior, Recent Winners behavior, and desktop/responsive/mobile contracts are reconciled across the handoff set. Recent Winners uses Sports/Mentions/Crypto/Culture as component subfilters, preserves Crypto direction-plus-window selections, and opens one shared detail modal whose multiplier and payout lead the content and whose Sports legs reuse the settled My Entries/Portfolio row. Verification status is recorded explicitly in the dated evidence ledger; pending rows must not be interpreted as accepted alternate behavior.

**Tuesday morning reconciliation — 2026-08-11.** The current contract includes the Culture collection-card normalization, shared outcome-selector geometry, redundant Open/Upcoming-label removal, settled Mention probability removal, league-aware entry evidence, 24px desktop detail-breadcrumb spacing, a viewport-capped independently scrollable desktop rail, and a finite event-chat panel whose composer remains visible while its feed scrolls. It also records the refined Mention presentation: Live audio uses the concise **Live** label, a dedicated neutral waveform token, calm opacity-only status motion, centered 20px metadata, and no waveform while muted; single-entry Yes/No sides remain supporting information beneath the phrase hierarchy; and the non-scheduled Phase 3 review control can replace an earlier in-session submission with the selected Placed/Multiple fixture. Mention inventory review now exposes exact 0, 1, 2, and 3-card stops: a single card fills the collection width, while two cards use two equal full-width columns rather than leaving empty tracks. The implementation and automated assertions are current; manual keyboard, screen-reader, and responsive lifecycle evidence remains governed by the ledger.

Open verification exception: Phase 3 Components lifecycle controls are not yet fully shareable. The earnings header, outcome-row, and slip controls are local to the desktop specimen and hidden inside framed 768px and 390px reviews. Earnings Portfolio state is URL-backed through `earningsPortfolioCard` and `earningsPortfolioPanel`, but its selector is also hidden in those framed reviews. Do not treat responsive lifecycle captures as complete until the applicable state is restored from the copied URL and reachable from the outer review toolbar.

The prototype exposes a shared **Slip scenarios** review section under Phase 0 • Universal foundations (`?phase=0&section=slips`). One workspace at `#slip-scenarios` uses the same accessible domain-tab primitive as My entries: `slipDomain=sports|mentions|culture|crypto` selects Sports, Mentions, Culture, or Crypto while exactly one tabpanel is visible. All four specimens stay mounted while inactive so configured in-session slip controls survive a round trip between tabs. Sports, Mentions, and Culture Ready specimens start with one selection; Crypto restores its source two-window, six-leg, $50 fixture. Culture includes the baby-gender binary market plus an awards multi-outcome example. The shared section is the canonical cross-market audit surface for composition, account, stake, wallet funding, provider, submission, settlement, removal, desktop, and mobile states; every rendered example uses its shipping slip shell rather than a documentation facsimile. Incompatible cross-market picks stay together in that shell, use the standard remove-one conflict treatment, and never offer a separate-slip CTA. The coverage matrix remains last. Phase-specific Components cards remain the detailed product specimens. The complete written contract is in [Master slip scenarios](./slip-scenarios.md).

Phase 0 also exposes a shared **Portfolio scenarios** review section (`?phase=0&section=portfolio`). One workspace at `#portfolio-scenarios` uses `portfolioDomain=sports|mentions|crypto|culture|contests` to select five accessible domain tabs and one visible tabpanel. The shared `portfolioViewport=desktop|responsive|mobile` setting remains fixed across tabs, and each family's existing scenario query value is retained while another family is active. Visible pressed-button groups replace the former scenario dropdown; Sports separates Single/Combo/Operations and exposes Moneyline, Spread/Puck line, Full-game total, Game props, and Player props with contextual examples. A separate **Picks in entry** control varies Sports combos from 2–9 through `portfolioSportsPicks` and Mentions from 1–9 through `portfolioMentionsPicks`; Sports singles and Operations remain fixed at one, and Portfolio never offers zero picks. The selected count updates the shared shipping fixture so card and detail remain identical. It also audits earnings-call Mentions, Crypto single- and multi-window lifecycles, four shipping Culture fixtures (binary and multi-outcome, each Open and Resolved), contests with one or multiple entries, operational event exceptions, and resolved outcomes. Sports, Mentions, Culture, and Contests use their shipping Portfolio card/detail implementations at true 1200px desktop, 768px responsive, and 390px mobile product widths. Crypto uses shipping live and settled card/detail fixtures where they exist—including live and settled graphs—and explicitly labelled local lifecycle fixtures for remaining Settling, Voided, and unsupported multi-window terminal cases. Responsive retains the sidepanel, while mobile alone uses the bottom sheet. The coverage matrix remains last. The complete contract is in [Portfolio scenario contract](./portfolio-scenarios.md).

The shared **My entries scenarios** section (`?phase=0&section=entries`) audits the submitted-entry panel within Sports, Mentions, Crypto, and Culture context. It covers sports moneyline/winner, spread/puck line, totals, game props, player props and combos; all four single-/multi-asset and single-/multi-window Crypto shapes, including early-loss and missing-data recovery; single Yes, single No and multi-term Mention entries up to nine legs; binary and independently resolving multi-outcome Culture entries; entry- and pick-level outcomes; a separate No entries state; and any positive submitted-entry count. Mentions exposes five entry-result choices: `Upcoming`, `Live`, `Pending`, `Won`, and `Lost`. Upcoming preserves every submitted Yes/No side before call evidence exists without adding a redundant Upcoming badge to the card; Pending retains clear `Mentioned`/`Not mentioned` facts, marks only an ambiguous phrase `Under review`, and reserves `Pending certification` for a call-wide source failure. The rendered page consolidates those families into one **Entry scenarios** workspace at `#entries-scenarios`: four accessible domain tabs control exactly one visible tabpanel, and `entriesDomain=sports|mentions|crypto|culture` makes the active family shareable. Its Market-type coverage matrix is an interactive index: every distinct Over/Under, Yes/No, one/multiple-window, and Culture binary/multi-outcome row selects that domain and exact type, preserves its current valid result/count and every other domain's settings unless normalization is required, updates the URL, scrolls to the shared workspace, and focuses its selected domain tab. Ordinary tab changes swap the panel in place without scrolling. The visible panel pairs the desktop rail with the active domain's mobile My entries tab by default. None of these mobile entry surfaces is a Portfolio bottom sheet. The complete contract is in [My entries sidepanel scenario contract](./entries-scenarios.md).

Every Components review has three viewport modes: **Desktop**, **Responsive · 768px**, and **Mobile · 390px**. The responsive and mobile modes re-mount the product specimen inside the selected width so layout and overflow can be tested against the real breakpoint behavior. A state is shareable only when it is URL-backed or mirrored in the outer review toolbar; the Phase 3 exception above remains open. Phone-only overlays remain bottom sheets at 390px; the 768px mode shows the product's intermediate responsive composition rather than pretending to be a phone.

## Baseline assumptions

- Contests is the current default landing page. Home content, routing, and navigation do not exist in the baseline product and launch together with Home Lobby in Phase 5.
- The Contest lobby, Crypto markets, Portfolio, Settings, account panel, and crypto slip already exist.
- The Contest lobby and Settings work are visual refreshes, not net-new routes.
- Portfolio already supports Crypto; it must be extended to the new market taxonomy.
- The existing crypto slip must be extended to new market types and correlation/provider errors as part of each compatible market launch, beginning with the NFL event phase rather than as a standalone phase.
- Account-panel routing, sign out, session expiration, focus handling, and responsive behavior already exist.
- Deposit Match is owned by an earlier project and is consumed here as an upstream dependency.
- Earnings-call Mentions launch first in Phase 3 as a complete vertical slice: discovery, detail, outcome, slip, live audio, and Portfolio lifecycle support.
- The wider Mention category plus Novel/Culture markets launch in Phase 4, immediately after earnings-call Mentions. Home follows in Phase 5 with only already-launched Contest, Crypto, Mention, and Culture inventory. NFL follows in Phase 6 as a complete Markets vertical slice: visible NFL discovery, NFL event routes, NFL slip support, NFL Portfolio lifecycle support, and NFL modules added to the existing Home. The parent Sports filter appears with NHL in Phase 9, when the hierarchy has more than one supported league; NBA follows in Phase 11 using the same complete-slice contract.
- Following profiles and Community Picks are consolidated into one Social phase before NBA. Profile search is added later with Advanced Search.
- Settings is shown at Phase 8 in the cumulative prototype but is intentionally non-blocking and can be picked up whenever after foundations.
- Phase 14 introduces two companion player-prop sections on Home and the Markets lobby: Popular players contains the six highest-action open lines, and On a hot streak contains qualifying 4-of-last-5 form. Pick Back Up is the personalized Home section that follows in Phase 15.

## Required feature-spec format

Every implementation ticket or feature section must contain:

1. **Outcome** — the user-facing result.
2. **Change type** — net new, extension, visual refresh, or upstream integration.
3. **Phase and dependencies** — the earliest phase where it may appear.
4. **In scope** — explicit behaviors and surfaces.
5. **Out of scope** — existing behavior that must not be rebuilt.
6. **Data contract** — required fields, empty values, and fallback behavior.
7. **States** — loading, empty, default, hover/focus, selected, disabled/locked, error, live, and resolved where applicable.
8. **Interactions** — click, keyboard, touch, motion, and recovery behavior.
9. **Responsive behavior** — desktop, narrow desktop, tablet, and mobile expectations.
10. **Accessibility** — semantics, labels, focus order, reduced motion, and announcements.
11. **Analytics** — exposure and interaction events when product instrumentation is required.
12. **Acceptance criteria** — observable, testable statements.
13. **Demo control** — how the prototype exposes the feature and its major states.
14. **Regression boundaries** — existing flows that must continue to work.

Use [Acceptance and handoff checklist](./acceptance-and-handoff.md) as the release gate for every phase. A feature is not complete when only its default visual state is implemented.

Do not use future content to fill an earlier cumulative phase. A phase may only show routes, search entities, portfolio rows, and modules that are available by that phase. Mentions is absent before Phase 3 and whenever zero Mention markets are open; the open-inventory gate covers desktop, mobile, footer, and category navigation. Culture is absent before Phase 4 and Home is absent through Phase 4; with open Mention inventory, Phase 5 prepends Home to form `Home / Contests / Crypto / Mentions / Culture / Portfolio / Leaderboard`. Phase 6 introduces the Markets parent and inline hierarchy with NFL. Phase 0 keeps the product header hidden, and logged-out navigation keeps the existing Portfolio omission.

Phase 0 is limited to universal foundations and its dedicated shared Slip, My entries, and Portfolio audits. Product components are otherwise documented and demonstrated only in their owning phase as `n.a Components`, followed by `n.b In context`. Footer links, demo fixtures, controls, and the enabled state of early-shell destinations must follow the same no-future-leakage rule.
