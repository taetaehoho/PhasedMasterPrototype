# Component state manifest

This manifest is the parity contract for the prototype’s component pages. The in-context product screen is the source of truth. A component specimen must call the same renderer, use the same data shape, and display at the same width as its in-context instance.

## Rules

- Component pages show components and molecules, not recreated destination pages.
- The Components-tab implementation panel identifies the production renderer, fixture/data source, and state owner. It must never display an illustrative substitute for a child component; the rendered product component is the sole visual source of truth.
- Specimen wrappers may own prototype-only state tabs, but the visible product UI must delegate to the same renderer used in context. Shared fixture factories must build any derived renderer data; cards must not hand-roll parallel data shapes or empty-state markup.
- HARD RULE: a phase catalogs a component only if that phase introduces it or materially changes it. Reuse of an unchanged component on a new surface — including its placement on Home — is demonstrated in context, never re-cataloged. (Enforced 2026-08-04: unchanged reuse entries were removed from Phases 5 and 11.)
- NBA and NHL pages catalog differences from the NFL foundation rather than duplicating it.
- Meaningful visual states belong inside the component tab as state controls.
- Analytics & metrics tabs begin with Phase 2. They name the recommended events and triggers, required properties, primary success metrics, and guardrails for each later feature phase.
- Every component card is addressable through its review URL (`phase`, `section=components`, `component`, and `viewport` query values). The Components page offers an explicit desktop canvas and a 390px mobile iframe, so each shared link opens the same card and renders it at the intended viewport.
- The mobile iframe shows product only: review chrome — state controls and the card title — stays on the surrounding page, since the selected tab already names the component. Analytics & metrics keeps its heading, because that card documents the phase instead of previewing a component.
- Shared event names are reused across league launches; the `league` property distinguishes NFL, NHL, and NBA so adoption can be compared without fragmenting the taxonomy.
- Analytics must not collect entered settings values, private profile or entry data, raw search queries, names, handles, or other PII.
- Zero or unavailable referral counts remain behavior-only states; they do not need duplicate blank specimens.
- Portfolio items unlock in the phase that introduces their market.
- The implementation lookup for every card is maintained in [Component specimen index](./handoff/component-index.md).

## Phase coverage

### 0 • Universal foundations

- Surface, type, spacing, shape, motion, focus, button, tab, directional-action, and accordion primitives.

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

### 3 • NFL markets

- Featured-combo cards.
- Compact matchup card (Featured matchups rail) with bottom-pinned moneyline selectors.
- The composed Featured combos + Featured matchups hero block: one featured combo beside a rail of up to three matchup cards under a shared-height contract. Variants: combo-plus-matchups, no-combo (matchups expand full-width), and one-game (the rail needs two-plus games, so the parlay is featured alone at full block width).
- Pregame, live, final, delayed, suspended, rescheduled, final/settlement-pending, stat-correction, no-contest, forfeit, postponed, and canceled scoreboards. The same controls drive market availability and matching Portfolio specimens: delayed/suspended entries remain Active, rescheduled picks explicitly carry over in the demo, settlement-pending remains Active, corrections explain recalculation, no-contest/canceled return stake, and forfeits use market-specific rules.
- The Matchup stats overlay: trigger, team switcher tabs, L5 and head-to-head records, and the dated game log.
- Default, selected, and suspended market selectors and player props, across both prop surfaces — the Milestones / O-U toggle sets the treatment for every row at once and defaults to Milestones. Locked is not a selector state (decision 2026-08-04): slip conflicts surface in the slip's cannot-combine flow, not on the buttons.
- The slip demos all eleven submission states, including `submitting` (added 2026-08-04). The submit dwell is 1000ms, too short to review on its own, so `Slip` takes a `forceSubmitting` prop that holds it open for the state control. Product callers never pass it.
- A suspended selector shows the Icon Library `LockSimple` mark in place of its label and multiplier (decision 2026-08-04). It replaces the earlier check-circle glyph; suspension reads as a lock, and the reason travels in `title`, `aria-label`, and hidden text rather than on the face of the button.
- Alternate spread and total line editors with two-sided repricing and standard-market blocking.
- Prop spotlight card with its six-prop cap and desktop expanded/collapsed accordion states.
- Lineups & injuries: closed and open, per-team tabs, positional lineup and injury report. The section is omitted entirely when neither club has a report, so most of the slate does not render it. The hot-streak rail renders in context but has no Components card.
- All eleven slip states: empty, ready, logged out, no stake, cannot combine, price unavailable, price changed, suspended, repricing, submitting, and submitted.
- The slip's desktop presentations are the event-page panel and lobby floating drawer. Mobile uses the shared bottom sheet, opened from a launcher whose count and lifecycle feedback stay in sync. Pointer removal is inline; touch removal is swipe-to-delete; submitting forces the sheet expanded.
- The mobile event page's tabbed sections: Markets, Info, Chat while new picks are available and Entry, Info, Chat once live, final, or in an exceptional state that disables new picks. Desktop renders the same sections as one scroll.
- Event chat: feed, reply, reactions, composer, and the logged-out sign-in gate.
- Market-entry Portfolio states only: single and combo across live, won, lost, void, `1 pick voided` and refunded outcomes. Contest remains in the contest-owned documentation.

### 4 • Earnings-call markets

- Single-term and multi-term cards, header, binary and multi-series charts, outcome row, rules, related row, and slip. No schedule specimen — the earnings-call schedule was cut from the lobby 2026-08-06.
- Scheduled, live, suspended, closed, and resolved market lifecycle states.
- Empty, selected, logged-out, zero-stake, price-change, unavailable, suspended, submitting, and successful slip states.

### 5 • Recent winners

- Matchup discovery card, first surfaced by the combined Markets lobby's league previews (the Phase 3 lobby shows only the NFL/Crypto views, which do not render it).
- Single-market and multi-pick winner cards.

### 6 • Home Lobby

- Featured contests without destination CTAs (the action-free variant is the Phase 6 change).
- Deposit Match offer, Refer & Earn banner, and leaderboard row — the modules Home introduces.
- Reused unchanged on Home and therefore in-context only, per the hard rule: matchup and combo cards (Phase 3), recent-winner cards (Phase 5), the crypto chart and featured-market cards (baseline). Earnings-call fixtures are available from Phase 4; the remaining mention fixtures (press conference, policy address) and Culture fixtures are gated to Phase 11.

### 7 • Settings

- Profile default, edited, invalid, and saved states.
- Connected-account disconnected, connecting, and connected states.
- Notification off and on states.
- Read-only and copyable account fields.
- Handle dialog default, invalid, and valid states.

### 8 • NHL differences

- Hockey records and coverage, puck lines and totals, hockey player metrics, hockey lineups/injuries, and period/clock scoreboard language.
- NHL-compatible slip states: ready, logged out, no stake, cannot combine, unavailable price, changed price, suspended, repricing, and submitted.
- NHL live-entry and Portfolio lifecycle states: live, won, lost, void, `1 pick voided` (remaining multiplier recalculated), and refunded.
- Reuses the Phase 3 renderers, but Phase 8.a exposes them with NHL data and terminology for acceptance.

### 9 • Social

- Portfolio profile Follow/Following control.
- Community pick collapsed, expanded, copied-to-slip, and no-reaction states.
- Community feed empty state.

### 10 • NBA differences

- Basketball records and coverage, spreads and totals, basketball player metrics, basketball lineups/injuries, and quarter/possession scoreboard language.
- NBA-compatible slip states: ready, logged out, no stake, cannot combine, unavailable price, changed price, suspended, repricing, and submitted.
- NBA live-entry and Portfolio lifecycle states: live, won, lost, void, `1 pick voided` (remaining multiplier recalculated), and refunded.
- Reuses the Phase 3 renderers, but Phase 10.a exposes them with NBA data and terminology for acceptance.

### 11 • Novel and culture markets

- Binary and multi-outcome culture collection cards (the CollectionMarketCard family this phase introduces).
- The detail header, charts, outcome row, rules, related row, and slip are unchanged Phase 4 components running on culture fixtures — in-context only, per the hard rule.

### 12 • Search foundation

- Search field default, focused, typeahead, and completed-query states.
- Recent, suggested-topic, league, contest, market, aggregate, keyboard-highlighted, and empty-result rows.

### 13 • Advanced search

- Profile result and Follow/Following state.
- Team next-matchup and recommended-alternative states.
- Player identity available, questionable, and out states.
- Player next-matchup and no-upcoming-matchup states.
- Player props available, selected, out/no-props, and not-yet-open states.
- Aggregate summary, individual matchup-group, selected, and no-open-market states.
- Team-result data is built by the same `teamSearchResultForGame` factory used by product search, and no-upcoming-matchup recovery uses the shared `PlayerNoUpcomingMatchup` renderer.

### 14 • Popular players

- The popular-player line card, on Home and on the Markets lobby.

### 15 • Pick Back Up

- Contest card live and settled states.
- Crypto position live, closed, won, and lost states.
- Recently viewed matchup card with unselected and selected actions.

### 16 • Final

- No new component inventory. This phase validates responsive behavior, accessibility, motion, lifecycle coverage, and regression checks across the previous phases.
