# Monday published handoff — 2026-08-17

This record captures the cumulative prototype and documentation boundary published on August 17, 2026. It supplements the August 16 Transaction history handoff. The Phase 7 section below was reopened after a handoff audit found missing production-feed rules and incomplete saved visual/manual accessibility evidence.

## Current application release

- Prototype: <https://longshot-sports-markets.kia1400.chatgpt.site/>
- Current private Sites application version: **578**
- Current published source anchor: `8e1d990145238376133f9bfb4750ff1144c49b9c` (`Remove repeated Mention row logos` in the Sites source repository)
- GitHub candidate: the reconciled local branch head produced from this boundary. The final local SHA is the pull-request anchor; this document does not claim an upstream push.
- Release branch: `codex/transaction-history-review-20260816`
- Hosting identity: the existing private Sites project and URL are preserved.
- GitHub status: this record prepares the branch for GitHub but does not claim that `origin/main` was updated.

## Product and component boundary reconciled today

- Phase 5 and later mobile navigation includes an explicit **Home** destination while the wordmark remains a direct Home shortcut.
- The Phase 0 mobile drawer now standardizes destination labels at 24px with a 32px line height and 70px minimum row. From Phase 5 onward, a hairline after Home separates the top-level destination from the remaining navigation; the separate 30px mobile page-heading token is unchanged.
- Home NFL matchup rails reuse the Phase 6 shared matchup card and render three cards without a Home-specific fork.
- `SectionHeader` is the Phase 0 universal title/action component. Desktop, responsive, and mobile keep the action right-aligned and vertically centered on the same row.
- Standard mobile page shells keep 32px between the final content item and the footer. Larger clearance is reserved for a real persistent slip or action bar.
- Phase 0 documents the shared modal and bottom-sheet shells. Centered modals may use a 44px X; bottom sheets use the shared grab handle and never add a redundant X. Both contain focus, lock background scrolling, dismiss through their documented paths, and restore focus.
- Universal button labels use the shared 14px/20px type role, including modal and bottom-sheet completion actions.
- Transaction history retains its Ready-for-handoff server-pagination, customer-local calendar, and status-freshness contracts; mobile filters use consistent bottom-sheet disclosure and visibly expose the active filter.
- Recent Winners uses 12px compact selection chips, shared title spacing, normalized market-card interaction, and source-correct Crypto artwork.
- The default customer feed prioritizes Combo evidence. The Crypto example is a three-window BTC/ETH/SOL combo rendered window-first in both its card and detail modal.
- Every customer-facing Recent Winners section renders at most three cards. The complete four-market/five-contest inventory remains available only in the Phase 7 Section preview.
- Home and all-Markets prove representative three-card feeds; Sports, Mentions, Crypto, and Culture coverage is cumulative across those customer fixtures and the complete Phase 7 catalogue, never a four-card customer requirement.
- The shared **View leaderboard** action now opens the Leaderboard from Home, all-Markets, and league-scoped Recent Winners sections.
- Recent Winners currency formatting removes redundant `.00` from whole-dollar stakes and payouts while preserving two decimals when cents are meaningful. This August 17 decision supersedes the August 16 fixed-two-decimal instruction wherever the two conflict; the older document remains historical evidence for its publication.
- The nine-leg winner detail remains fully reachable at 768px and 390px, uses contained product-modal scrolling, locks the page behind it, traps focus, and restores focus on dismissal.
- Culture winner coverage remains in the Phase 7 component catalogue even when it falls outside the customer feed's three-card limit.
- Culture Yes/No winner chips lead with the settled outcome, for example **Yes · Next child is a boy**.
- The NBA Survivor catalogue includes a winner eliminated on Day 6 who still outlasted the field, alongside the separate all-seven-days Daily Survivor fixture.
- Multi-selection Culture discovery previews named outcomes plus a `+N more` disclosure rather than implying a binary market.
- Multi-asset Crypto uses the supplied grainy three-line chart artwork and groups BTC/ETH/SOL directions by source time window.
- Mention winner details report the factual **Mentioned** or **Not mentioned** result instead of repeating the entry-level **Won** label.
- Crypto winner details include true BTC, ETH, SOL, and multi-asset examples. Single-asset result rows report the signed two-decimal percentage move; grouped multi-asset chips retain each asset's signed move.
- Culture award details use selection-specific placeholder posters rather than repeating the broad topic artwork.
- Winner identity is one accessible link across avatar, display name, and date and opens the person's public Portfolio route.
- Mobile winner details are true bottom sheets and omit the redundant visible `Winning entry` header while retaining the dialog's accessible name. Long Sports results stack to avoid truncation, while compact Culture, Mention, and single-asset Crypto results remain right-aligned. Sports team marks align with the visible top of selection copy, and Mention rows rely on the section-level company context instead of repeating its logo on every phrase.

## Documentation boundary

- Phase 0 owns universal section headers, mobile-drawer typography and row geometry, modal shells, bottom-sheet shells, button label typography, and the 32px mobile content-to-footer gap.
- Phase 7 owns winner-card content, Section preview coverage, detail anatomy, category fixtures, and customer-feed composition while reusing Phase 0 overlay behavior.
- Phase 7 is **Ready for engineering handoff**. Its component catalogue, production selection/eligibility contract, customer three-card contract, responsive detail behavior, and cross-category fixtures are reconciled. Saved Phase 7 visual artifacts and a named browser/assistive-technology pass remain downstream release gates; their pending status must not be represented as completed verification.
- Phase 9 Transaction history remains **Ready for handoff**.

## Phase 10–13 sequencing update

- Phase 10 is now **Following profiles and community picks (social)**.
- Phase 11 is now **Search foundation**.
- Phase 12 is now **NHL market launch • Sep 29**.
- Phase 13 is now **NBA market launch • Oct 20 projected**.
- Phase 14 Advanced Search and every later phase retain their existing numbers.
- The selected phase now opens the matching product surface: Social opens Home, foundational Search opens its overlay, and the NHL/NBA phases open their respective league slices.
- Foundational Search follows cumulative availability rather than indexing future inventory: Phase 11 supports launched NFL, market, contest, topic, and alias queries; Phase 12 adds NHL league and event queries; Phase 13 adds NBA league and event queries. Profiles, teams, players, and aggregate concepts remain Phase 14 Advanced Search scope.
- Keyboard navigation now exposes a visible full-row active treatment in addition to correct `aria-activedescendant` and `aria-selected` semantics. The Phase 11 keyboard specimen uses the multi-result `NFL` query so Arrow Up/Down traversal is observable.
- Resolved and Unavailable rows that are absent from current shipping inventory are explicitly labelled **Illustrative, non-shipping** and omit invented factual dates; the generated registry audit remains authoritative for shipping lifecycle coverage.
- Phase 11 no longer returns the generic Sports topic for `hockey`. Exact-title League groups are promoted above broader matches, and broad same-title Contest families collapse to the highest-ranked current lifecycle unless the query expresses lifecycle intent.
- Canonical phase, route, component, acceptance, search-coverage, visual-regression, and conservation documents were reconciled to the new sequence. Dated earlier handoffs remain historical and were not rewritten.

## Verification

- Focused product, handoff, and conservation suites: **332 passed, 0 failed** after the 24px drawer and Home-divider update at source `f22042d4`.
- Production build: **Pass** at source `f22042d4`.
- Complete release suite after reconciliation: **360 passed, 0 failed**, including documentation and protected conservation checks.
- Phase 10–13 resequencing release: production build passed and **361 tests passed, 0 failed**, including the new cumulative league-query sequencing guard.
- Version 571 release verification: production build passed and the complete nine-file release suite passed **366 tests with 0 failures** at published source `219eb784ca82f3bd524edc581004547623388a2d`. The protected Portfolio baseline was refreshed only for the three reviewed normative documents, with explicit product-owner approval.
- Version 578 GitHub-candidate verification: production build passed and the complete nine-file release suite passed **366 tests with 0 failures** at published source `8e1d990145238376133f9bfb4750ff1144c49b9c`. This cumulative candidate includes the final mobile winner-detail typography, spacing, result-column, team-mark, and Mention-logo refinements through private Sites version 578.
- Earlier unsaved browser review observed the Desktop, Responsive · 768px, and Mobile · 390px behavior, but it is not a saved visual baseline. The complete Section preview, nine-result Sports detail, customer three-card limit, Culture outcome-first fixture, and NBA Survivor Day-6 variant therefore remain Pending in the formal visual ledger until revision-bound artifacts are committed.
- Automated source coverage verifies dialog semantics, focus trapping/return, and scroll-lock implementation. Formal keyboard/screen-reader evidence remains Pending until a named reviewer records the exact browser and assistive technology.

## Handoff decision

Phase 7 is **Ready for engineering handoff**. Product and documentation agree on production winner selection, consent and eligibility, refresh behavior, partial-grid and Loading/Empty/Error states, ownership, customer inventory limits, detail disclosure, and fixture semantics. Saved visual evidence and a named manual accessibility result remain required before production acceptance, but do not block engineering intake. The ledger must continue to show those checks as Pending until they are actually recorded against one canonical candidate revision. The intended integration destination is `main` through a reviewed pull request from `codex/transaction-history-review-20260816`; this document does not claim that merge or push occurred.
