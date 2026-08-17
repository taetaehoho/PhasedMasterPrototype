# Sunday published handoff — 2026-08-16

This record reconciles the product and implementation changes published on August 16, 2026. It supersedes the August 14 handoff as the current release-facing summary without rewriting that historical evidence.

## Current application release

- Prototype: <https://longshot-sports-markets.kia1400.chatgpt.site/>
- Private Sites application and documentation version: **517**
- Phase 9 readiness audit: commit containing this handoff (Transaction history is Ready for review; this is not design approval or Ready for handoff)
- Current Phase 9 state-surface cleanup: commit containing this handoff (empty, loading, and error states use the page background without tinted wrapper panels)
- Current Phase 9 control cleanup: commit containing this handoff (the irrelevant Markets/Portfolio Surface control is removed)
- Current reversal-scenario removal: commit containing this handoff (Reversed is excluded until an operational requirement is defined)
- Current winning-status emphasis correction: commit containing this handoff (the amount alone is accent green; **Won** remains secondary text)
- Prior application product anchor: `3a1c4522` (transaction icon geometry and modal lifecycle hardening)
- Granular Phase 9 component-documentation anchor: `68fe513d`
- Defined Credits-source language anchor: `30444464`
- Accent winnings and Credits additions anchor: `5d085c1f`
- Winning Market and Contest settlement anchor: `daa0074f`
- Realistic Contest entry fee anchor: `48e8295e`
- Historical reversed-status experiment anchor: `94f750f7` (superseded; the unsupported state is no longer exposed)
- Transaction history review reconciliation anchor: `db40094c`
- Transaction identity optical-balance anchor: `33c78495`
- Account menu optical-balance anchor: `d0e24147`
- Transaction row disclosure anchor: `ebe188cf`
- Transaction history decision anchor: `56810280`
- Prior review reconciliation anchor: `67c8f365`
- Transaction ID copy anchor: `127d0888` (compact inline Transaction ID copy action)
- Transaction filter motion anchor: `69ec883d` (animated Transaction type filter transitions)
- Failed transaction icon anchor: `c54d48ab` (canonical exclamation mark)
- Contest row simplification anchor: `15bd1e6f` (one concise ledger row per Contest entry)
- Welcome offer terminology anchor: `5234dd4d` (expired introductory Credits)
- Market entry icon anchor: `ba901ab3` (canonical filled Stack icon for Market entry transactions)
- Transaction direction icon anchor: `79af7365` (simplified Fill=False ArrowUp and ArrowDown transaction marks)
- Entry-spending ledger anchor: `4932c820` (auditable Market and Contest entry spending)
- Transaction details modal anchor: `1f6ab237` (normalized modal and copy-hash action)
- Transaction date-header anchor: `a9206bdb` (title-case Transaction date headers)
- Transaction Credits icon anchor: `ca507017` (neutral Transaction Credits icon treatment)
- Transaction filtering anchor: `1d2d9832` (Transaction type + time-range filtering)
- Prior Transaction selected-state correction: `c752aa89`
- Latest published product source anchor: `3a1c45229837b4712cab6450046752d70b4ce621` (`3a1c4522`)
- Release branch: `codex/community-picks-validation-refresh`
- Hosting identity: the existing private Sites project and URL were preserved.
- GitHub status: this handoff does **not** claim that GitHub `origin/main` was updated. The exact application source was published to the private Sites source repository; a GitHub push remains a separate operation.

## Product boundary reconciled today

### Transaction history and phase sequence

- Phase 9 adds **Transaction history** between Settings and NHL, reachable from Account between Portfolio and Settings.
- Market and Contest entry details label the payment method **Paid with** (Cash, Credits, or Cash + Credits) so the language is clear to customers.
- Phase 9 In Context has no Surface control because Transaction history is one Account-ledger destination; its useful controls are transaction state and signed-in/signed-out experience.
- The ledger covers deposits, withdrawals, and Credits additions and expiration. It uses **Credits**—not “bonus credits”—with the stacked-coin icon. The unsupported Reversed scenario is removed until a real operational requirement is defined.
- Introductory Credits use the customer-facing source label **Welcome offer**, not “airdrop,” in both ledger rows and transaction details.
- Each Contest entry is its own ledger item. The row leads with the contest title and shows only the entry date and time beneath it; redundant “Contest entry” and “1 lineup” copy are omitted.
- Failed transactions use the canonical exclamation mark icon in the shared neutral transaction-mark surface instead of a deposit or withdrawal direction arrow.
- Market entry rows use the canonical filled **Stack** icon from the shared Figma icon library; the neutral transaction-mark surface remains unchanged.
- Filters, status treatments, and transaction details share the same factual amount, timestamp, network/reference, and state. Desktop and responsive tablet widths use the centered dialog; mobile uses the bottom sheet. Both contain and restore focus and lock background scrolling.
- Entry detail views omit the redundant **Entered** status summary because **Market entry** or the contest title already communicates it. Meaningful transfer, credit, and outcome states remain explicit.
- Onchain transaction details place a compact 16px copy icon inside a 44px target directly beside the **Transaction ID**, with accessible copied-state confirmation. The large copy button is removed; **View on BaseScan** remains the only footer action.
- The selected Transaction type segment uses dark inverse text on its light pill, so **All** remains visible; hover and keyboard focus use the shared control-state treatment.
- The selected Transaction type pill slides between variable-width labels with the shared tab timing, and filtered ledger content fades into place. Both transitions are disabled when reduced motion is requested.
- Signed-out phase switching cannot expose the ledger. Transaction rows retain context and timestamps in their accessible names; mobile timestamps wrap instead of truncating. Details lock background scrolling, contain and restore focus, and link completed transfers to their BaseScan transaction. Ledger rows sort newest-first within each date, empty results provide concise guidance without a reset action, and the expanded fixtures exercise fractional and grouped USDC amounts, mixed funding, Credits without expiration, and multiple Contest entries.
- Transaction type combines with **All time**, **Last 7 days**, **Last 30 days**, or **Last 90 days**. Desktop keeps the segmented type control and time range together. At 720px and below, the page uses 16px side gutters and replaces the type segments with a 44px **Faders horizontal** button beside the flexible time-range control; tapping it opens a focus-managed radio-group bottom sheet for All, Deposits, Withdrawals, Credits, Markets, and Contests. Empty states name the active range.
- Market and Contest entries repeat explicit calendar dates. Filter changes announce concise result counts, the mobile sheet contains overscroll with a persistent handle, and the detail lifecycle preserves copy timers and focus across unrelated renders.
- Account-menu fallbacks retain proportional 24px geometry, the filled Market stack is baked to its intended optical size instead of runtime-scaled, and Credits retains an explicit balanced mark size. Copy-confirmation cleanup is independent from modal focus and scroll-lock lifecycle.
- Reversed is not part of the current Phase 9 contract or fixtures. Adding it later requires a defined operational source, balance behavior, and customer-facing explanation.
- NHL moves to Phase 10, Social to Phase 11, NBA to Phase 12, Search to Phase 13, Advanced Search to Phase 14, Popular players to Phase 15, Trending markets to Phase 16, Your updates to Phase 17, and Final to Phase 18.
- Phase 6 remains the authoritative NFL source of truth and **Ready for handoff**. The insertion does not change that ownership.

### Recent Winners and mobile presentation

- Winner cards and their detail modal use one currency formatter with two decimal places and thousands separators.
- Recent-winner fixtures remain in the August 4–14, 2026 window; future-dated Culture fixtures are excluded. The Survivor fixture uses the display name **Pho Guy**, not its registry handle.
- Non-overlay mobile review frames grow with content so all four market and five contest examples remain reachable. Matchup, Recent Winners, and Community cards no longer inherit the broken narrow stacking seen in the Phase 10 mobile review.
- The supplied multi-asset chart artwork is shared by Recent Winners and Community Picks where that fixture appears.

### Community Picks and slip validation

- Featured Crypto entries use windows of at least 15 minutes. An unavailable card fades/replaces with the next eligible entry, announces the refresh, and honors reduced-motion preferences.
- A grouped BTC + ETH + SOL window remains one visible Community card but copies as **three picks** using the Crypto product's per-asset math.
- A multi-asset Crypto window cannot be combined with a single-asset window for the same interval. The slip uses **Choose one Crypto window type** and **A multi-asset window can’t be combined with a single-asset window. Remove one to continue.**
- A Community card's multiplier/copy control adds all of its missing picks atomically. The Line Watcher Mentions combo adds both **“Cash” mentioned** and **“Gigawatt” mentioned** as distinct picks even though both outcomes are Yes.
- Cross-product conflicts use product-specific language rather than the Sports-only “one game per combo” message. Non-Sports rows preserve outcome-first copy and consistent mobile alignment.

### Documentation and protected contracts

- Phase numbering, acceptance criteria, release indexes, and the verification ledger are reconciled to the same August 16 boundary.
- Phase 9.a is a granular feature inventory: type filters, one Ledger row component with Transfers, Credits, Markets, and Contests subtype filters, date grouping, transfer statuses, transaction details, empty guidance, skeleton loading, and error recovery are independently reviewable. Shared dropdown anatomy is documented in Phase 0; the working time-range filter remains visible only in the full Transaction history page in Phase 9.b In Context.
- The product-owner-approved protected documentation snapshot was refreshed after the documented contract changes.
- Portfolio conservation remains additive: **92 live scenarios** are documented while the immutable original 68-state baseline remains protected. Phase 6 remains authoritative for NFL Portfolio behavior.

## Verification

- Production build: **Pass**
- Published application and documentation release suite: **354 tests passed, 0 failed**
- Documentation reconciliation suite: **354 tests passed, 0 failed**, including the updated August 16 handoff contract
- Protected documentation snapshot: **Pass**, refreshed with explicit product-owner approval
- Formal saved browser visual matrix and assistive-technology review: **not rerun** for this boundary. Existing pending manual rows remain pending and are not promoted by source-level checks.

## Readiness

- **Complete:** Phases 1, 2, 5, and 8
- **Ready for handoff:** Phases 3, 4, and 6
- **Ready for review:** Phase 9
- **WIP:** Phase 0, Phase 7, and Phases 10–18

Phase 9 was deliberately promoted after its product, documentation, responsive-specimen, and automated release-gate audit. Publishing this cumulative prototype does not silently promote any remaining WIP phase.
