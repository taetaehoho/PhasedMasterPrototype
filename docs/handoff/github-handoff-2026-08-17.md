# Monday published handoff — 2026-08-17

This record captures the cumulative prototype and documentation boundary published on August 17, 2026. It supplements the August 16 Transaction history handoff without changing the readiness of any WIP phase.

## Current application release

- Prototype: <https://longshot-sports-markets.kia1400.chatgpt.site/>
- Private Sites application version before this documentation reconciliation: **555**
- Product source anchor: `c25dcbc2317e3f7a9fb7c59c7d129c8642a9ee76` (`c25dcbc2`)
- Release branch: `codex/transaction-history-review-20260816`
- Hosting identity: the existing private Sites project and URL are preserved.
- GitHub status: this record prepares the branch for GitHub but does not claim that `origin/main` was updated.

## Product and component boundary reconciled today

- Phase 5 and later mobile navigation includes an explicit **Home** destination while the wordmark remains a direct Home shortcut.
- Home NFL matchup rails reuse the Phase 6 shared matchup card and render three cards without a Home-specific fork.
- `SectionHeader` is the Phase 0 universal title/action component. Desktop, responsive, and mobile keep the action right-aligned and vertically centered on the same row.
- Standard mobile page shells keep 32px between the final content item and the footer. Larger clearance is reserved for a real persistent slip or action bar.
- Phase 0 documents the shared modal and bottom-sheet shells. Centered modals may use a 44px X; bottom sheets use the shared grab handle and never add a redundant X. Both contain focus, lock background scrolling, dismiss through their documented paths, and restore focus.
- Universal button labels use the shared 14px/20px type role, including modal and bottom-sheet completion actions.
- Transaction history retains its Ready-for-handoff server-pagination, customer-local calendar, and status-freshness contracts; mobile filters use consistent bottom-sheet disclosure and visibly expose the active filter.
- Recent Winners uses 12px compact selection chips, shared title spacing, normalized market-card interaction, and source-correct Crypto artwork.
- The default customer feed prioritizes Combo evidence. The Crypto example is a three-window BTC/ETH/SOL combo rendered window-first in both its card and detail modal.
- Every customer-facing Recent Winners section renders at most three cards. The complete four-market/five-contest inventory remains available only in the Phase 7 Section preview.
- Recent Winners currency formatting removes redundant `.00` from whole-dollar stakes and payouts while preserving two decimals when cents are meaningful.
- The nine-leg winner detail remains fully reachable at 768px and 390px, uses contained product-modal scrolling, locks the page behind it, traps focus, and restores focus on dismissal.
- Culture winner coverage remains in the Phase 7 component catalogue even when it falls outside the customer feed's three-card limit.
- Multi-selection Culture discovery previews named outcomes plus a `+N more` disclosure rather than implying a binary market.
- Multi-asset Crypto uses the supplied grainy three-line chart artwork and groups BTC/ETH/SOL directions by source time window.

## Documentation boundary

- Phase 0 owns universal section headers, modal shells, bottom-sheet shells, button label typography, and the 32px mobile content-to-footer gap.
- Phase 7 owns winner-card content, Section preview coverage, detail anatomy, category fixtures, and customer-feed composition while reusing Phase 0 overlay behavior.
- Phase 7 remains **WIP**. Publishing and reconciling these contracts does not promote it to Ready for handoff.
- Phase 9 Transaction history remains **Ready for handoff**.

## Verification

- Rendered product regression suite: **291 passed, 0 failed** at product source `c25dcbc2`.
- Production build: **Pass** at product source `c25dcbc2`.
- Complete release suite after reconciliation: **360 passed, 0 failed**, including documentation and protected conservation checks.
- Formal assistive-technology and saved visual-matrix rows remain governed by the evidence ledger and are not silently promoted by source checks.
