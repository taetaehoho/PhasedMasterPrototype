# Monday published handoff — 2026-08-17

This record captures the cumulative prototype and documentation boundary published on August 17, 2026. It supplements the August 16 Transaction history handoff and records the evidence-backed Phase 7 handoff promotion.

## Current application release

- Prototype: <https://longshot-sports-markets.kia1400.chatgpt.site/>
- Current private Sites application version: **564**
- Current published product anchor: `360b7a4a` (`Resequence social and search before NHL`)
- Validated Phase 7 product anchor: `bfa83a97` (`Finalize Phase 7 customer navigation and coverage`)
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
- Recent Winners currency formatting removes redundant `.00` from whole-dollar stakes and payouts while preserving two decimals when cents are meaningful.
- The nine-leg winner detail remains fully reachable at 768px and 390px, uses contained product-modal scrolling, locks the page behind it, traps focus, and restores focus on dismissal.
- Culture winner coverage remains in the Phase 7 component catalogue even when it falls outside the customer feed's three-card limit.
- Culture Yes/No winner chips lead with the settled outcome, for example **Yes · Next child is a boy**.
- The NBA Survivor catalogue includes a winner eliminated on Day 6 who still outlasted the field, alongside the separate all-seven-days Daily Survivor fixture.
- Multi-selection Culture discovery previews named outcomes plus a `+N more` disclosure rather than implying a binary market.
- Multi-asset Crypto uses the supplied grainy three-line chart artwork and groups BTC/ETH/SOL directions by source time window.

## Documentation boundary

- Phase 0 owns universal section headers, mobile-drawer typography and row geometry, modal shells, bottom-sheet shells, button label typography, and the 32px mobile content-to-footer gap.
- Phase 7 owns winner-card content, Section preview coverage, detail anatomy, category fixtures, and customer-feed composition while reusing Phase 0 overlay behavior.
- Phase 7 is **Ready for handoff**. Its component catalogue, customer three-card contract, responsive detail behavior, accessibility behavior, and cross-category fixtures passed the release gate documented below.
- Phase 9 Transaction history remains **Ready for handoff**.

## Phase 10–13 sequencing update

- Phase 10 is now **Following profiles and community picks (social)**.
- Phase 11 is now **Search foundation**.
- Phase 12 is now **NHL market launch • Sep 29**.
- Phase 13 is now **NBA market launch • Oct 20 projected**.
- Phase 14 Advanced Search and every later phase retain their existing numbers.
- The selected phase now opens the matching product surface: Social opens Home, foundational Search opens its overlay, and the NHL/NBA phases open their respective league slices.
- Foundational Search follows cumulative availability rather than indexing future inventory: Phase 11 supports launched NFL, market, contest, topic, and alias queries; Phase 12 adds NHL league and event queries; Phase 13 adds NBA league and event queries. Profiles, teams, players, and aggregate concepts remain Phase 14 Advanced Search scope.
- Canonical phase, route, component, acceptance, search-coverage, visual-regression, and conservation documents were reconciled to the new sequence. Dated earlier handoffs remain historical and were not rewritten.

## Verification

- Focused product, handoff, and conservation suites: **332 passed, 0 failed** after the 24px drawer and Home-divider update at source `f22042d4`.
- Production build: **Pass** at source `f22042d4`.
- Complete release suite after reconciliation: **360 passed, 0 failed**, including documentation and protected conservation checks.
- Phase 10–13 resequencing release: production build passed and **361 tests passed, 0 failed**, including the new cumulative league-query sequencing guard.
- Fresh browser review passed at Desktop, Responsive · 768px, and Mobile · 390px. The complete Section preview remains reachable; the Sports detail contains all nine results; the shipping modal enters contained focus, locks background scrolling, and retains automated focus-trap/return coverage; customer Recent Winners renders exactly three cards; Culture outcome-first and NBA Survivor Day-6 variants render correctly.
- Formal assistive-technology and saved visual-matrix rows remain governed by the evidence ledger and are not silently promoted by source checks.

## Handoff decision

Phase 7 is **Ready for handoff**. The reviewed product and documentation agree on ownership, responsive behavior, customer inventory limits, category coverage, detail disclosure, focus containment, and fixture semantics; no open Phase 7 blocker remains.
