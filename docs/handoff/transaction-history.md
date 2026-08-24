# Transaction history contract

**Phase status:** Ready for handoff and published privately as Sites version 533 on August 16, 2026. The product owner promoted the phase after reconciling the product slice, shared component specimens, responsive variants, handoff contract, production build, and all 353 automated checks. This does not rewrite the earlier version 517 Ready-for-review evidence.

Phase 9 adds a signed-in **Transaction history** destination between Settings and the NHL launch. The Account panel exposes it between Portfolio and Settings. Logged-out users never receive the entry point or account ledger content.

Phase 9.a documents seven feature-specific building blocks rather than repeating the assembled route: **Type filter**, **Ledger row**, **Date group**, **Transaction details**, **Empty state • guidance**, **Loading state**, and **Error recovery**. The row card has Transfers, Credits, Markets, and Contests subtype controls. These specimens delegate visible behavior to the shared shipping filter, row, detail, and state renderers; they do not maintain parallel copies. The shared dropdown pattern belongs to Phase 0 documentation, and the working time-range dropdown remains visible in Phase 9.b **In context** as part of the complete page composition.

Phase 9 has no Surface demo control. Transaction history is one Account-ledger destination, not a Markets/Portfolio variation. In-context controls are limited to transaction state and signed-in/signed-out experience. Empty, loading, and error states sit directly on the page background without a separate tinted panel; empty and error guidance use no standalone icon, and only the skeleton placeholders retain their loading fill. Skeleton placeholders span the ledger width and use the expected desktop and mobile row heights so loading preserves the final content footprint.

## Customer scope

- **Deposits** and **withdrawals** use thousands separators, omit redundant `.00` for whole-dollar USDC amounts, and retain two decimals for fractional amounts.
- **Credits** is the only customer-facing term. Do not use “bonus credits.” Credits are whole-number units; never display fractional Credits. The stacked-coin icon is the canonical Credits mark and uses the shared neutral transaction-mark surface without a category tint.
- Credits activity includes additions and expirations. Ordinary Credits use is not duplicated as a separate Credits adjustment; when Credits fund a Market or Contest entry, that entry appears once as spending activity and labels the payment method as **Paid with**.
- Credits sources use defined product language only: **Deposit match**, **Welcome offer**, or **Referral reward** in the Phase 9 fixtures. Do not invent seasonal campaign labels without a corresponding product definition.
- Successful positive Credits additions and Won Market or Contest payouts use the design system's accent-green text token (`--color-text-accent`) for their amount in both the ledger row and details summary. The **Won** status label remains secondary text; the amount alone carries the positive emphasis. Deposits remain primary text; Expired Credits remain neutral. Do not substitute an undefined semantic alias, which would cause the amount to inherit white.
- Date-group surfaces have no outer stroke. Ledger rows and transaction-detail facts use the darker design-system divider token (`--divider`) internally so adjacent activity is separated without competing with the surrounding group or modal surface. The final row has no trailing divider.
- Transfers include Completed, Pending, and Failed states. Credits include Completed and Expired states. Detail views omit redundant **Completed** and **Entered** status summaries; they show Status only for **Pending**, **Failed**, **Expired**, and **Won**, where the state changes the meaning of the record. Reversed is intentionally excluded until a real operational requirement and customer-facing explanation are defined.
- Market and Contest spending uses **Entered** when the stake has been accepted. The ledger retains that explicit status for scanability, but entry detail views omit the redundant Status field because the **Market entry** or contest title already communicates the state. Winning outcomes appear as separate positive **Won** payout rows tied to the same entry reference, so the original fee and the later winnings remain independently auditable. Entry-spending rows do not use Pending, Reversed, or Refunded; any future settlement-adjustment model requires a separate product decision.
- Market and Contest entries record the exact stake, date and time, entry reference, and payment method under **Paid with**—including Cash, Credits, or Cash + Credits—in details. Pick and lineup counts are omitted from both ledger rows and details so Transaction history stays focused on auditable spending and settlement activity. Won rows record the positive payout, settlement date and time, and matching entry reference. Both records remain in Transaction history even when Portfolio presents the outcome.
- The Markets filter includes representative entries for every market family in the master prototype: **Sports**, **Mentions**, **Crypto**, and **Culture**. Sports and Mentions each show single and combo forms; Crypto covers BTC, ETH, SOL, and Multi-asset; Culture covers Yes/No and multi-selection. These are fixture examples of one shared Market ledger-row contract, not new transaction subtypes.
- Contest rows use the exact customer-visible event title rather than a prize-pool marketing label. Title patterns include **UFC 330: Makhachev vs Garry**, **Bitcoin Daily · Jun 7, 2026**, and **Head-to-Head: Robinhood Earnings Q2 2026**. Entry and Won rows for the same contest repeat the same title and reference; status and signed amount distinguish the fee from the payout. The Phase 9 Contest fixtures use a realistic **$5** fee per submitted entry.

## Information architecture

- The page header contains only the **Transaction history** title; do not add a descriptive subheader.
- Account panel order: Portfolio, Transaction history, Settings, Log out.
- All four Account panel destination icons use their canonical Figma `Fill=False` variants: TrendUp, ArrowsDownUp, Gear, and SignOut. They share a fixed 24px layout slot and a safe proportional `contain` fallback. Per-glyph optical sizing may reduce the denser marks, but it never assigns mismatched width and height values that distort the source artwork.
- Type filters: All, Deposits, Withdrawals, Credits, Markets, Contests.
- Time-range filter: All time, Last 7 days, Last 30 days, Last 90 days. Use the shared dark pill trigger and overlay listbox pattern rather than a browser-native select. The dropdown has no visible label but retains the accessible name “Time range,” shows a check beside the selected option, supports Arrow Up/Down, Home, End, Escape, and outside-click dismissal, and combines with the selected type rather than replacing it.
- Rows are newest-first and grouped by customer-readable, title-case date headers such as Today, Yesterday, and Aug 12. Do not force these headers to all caps.
- Each row contains a type mark, title, origin or destination context, timestamp, formatted amount, and status. The whole row is the detail target; do not add a repeated disclosure arrow. Deposits use the canonical Fill=False **ArrowUp** icon and withdrawals use Fill=False **ArrowDown** from the shared Figma icon library. Failed transfers use the canonical warning mark instead of a directional arrow. Keep the shared neutral circular mark surface, and do not rotate one glyph to create the other direction.
- Transaction marks use one 44px circular container but are sized by optical mass rather than one raw bounding box: the long-stemmed directional arrows use 20px boxes, the filled warning uses 22px, Credits and the visually lighter trophy use 24px boxes, and the dense layered Market stack is baked into a 27px construction with about 23.5px of vertical ink. Do not apply a runtime transform to the layered stack; its final coordinates avoid fractional transformed seams. This keeps all six transaction identities perceptually aligned without distorting their source artwork.
- Failed transfers show the attempted amount without a positive or negative sign because the balance did not change.

## Details

Selecting a row opens the established shared detail overlay: a centered dialog on desktop and responsive tablet widths, and a bottom sheet on mobile. Both presentations share the standard header, summary, detail rows, footer actions, close control, surface, and spacing. Transaction history must not introduce a separate receipt-card hero. Opening and closing details preserve the page scroll position in both axes so the component-review canvas never shifts or clips. The BaseScan footer action keeps button styling without a link underline in default or hover states.

Phase 9.a keeps Transaction details as one documentation tab with URL-backed review variants for Deposit, Withdrawal, failed Deposit, Credits added and expired, Market entry and winnings, and Contest entry and winnings. The review control changes the actual transaction rendered in the shared modal or mobile sheet so every materially different fact set can be inspected without duplicating the component documentation.

- Onchain transfers may show network, destination or recipient, and a shortened **Transaction ID**. Every available transaction ID or market/contest entry reference has an adjacent 44px copy target with a compact 16px glyph that copies its full value and announces confirmation; a completed transaction may also offer a working explorer destination as the only footer action.
- Credits additions show the source and expiration date when one exists.
- Expired Credits explain why the balance changed.
- Row and detail status, amount, unit, and timestamp must match exactly.

## Production data, volume, and pagination

The in-repository `TRANSACTION_HISTORY` array is deterministic review data only. Its client-side `.filter()` and `ageDays` fields must not become the production data path.

- Production queries are server-side and cursor-based. A request supplies transaction type, an inclusive customer-local date range converted to UTC boundaries, `limit: 50`, and an optional opaque cursor. The response returns the ordered records and `nextCursor`; clients never derive a cursor from an amount, timestamp, array index, or customer-visible reference.
- Changing type or time range cancels or ignores the prior request, clears its cursor and loaded pages, and fetches page one for the new query. A zero-row first page produces the documented filtered-empty state. A later-page failure preserves already loaded rows and renders an inline **Try again** beside the pagination control; it must not replace the ledger with the full-page load-error state.
- The ledger uses an explicit **Load more** action rather than automatic infinite scroll. It appends the next 50 rows without moving focus, repeats or omissions, and announces the number newly loaded plus the total currently rendered. The action disappears when `nextCursor` is absent and disables with a concise loading label while its request is active.
- The first-page announcement reports the number currently loaded and the active filters; it must not claim the complete result count unless the service returns an authoritative total. Later pages do not replay the ledger through a live region.
- Implementations must remain responsive with thousands of records. After 200 mounted rows, production may window older rows, but it must retain date-heading semantics, keyboard reachability, focus restoration, and the loaded-count announcement. Windowing is an implementation optimization, not permission to change ordering or cursor behavior.

The Phase 9 prototype intentionally keeps its small fixture set in memory so every review variant is deterministic. It demonstrates filtering, first-page loading/empty/error behavior, and row anatomy; it does not certify a client-side production query layer or an unbounded DOM.

## Time and calendar model

- Every production record carries one server-authored `occurredAt` ISO 8601 UTC instant. Status updates may add `statusUpdatedAt`, but they never rewrite the occurrence instant or reorder the original record. Customer-visible `group`, `ageDays`, and `timestamp` strings are derived presentation values, not API fields.
- Calendar grouping uses the account's saved IANA timezone. When no account timezone exists, the client captures the browser's IANA timezone when the signed-in session starts and uses it consistently for that session. A device timezone change takes effect on the next session or explicit account-setting change, avoiding silent regrouping mid-task.
- **Today** and **Yesterday** are evaluated in that display timezone. At local midnight, an open page recomputes headings and refetches the active date-range query using new UTC boundaries; it preserves the selected filters and scroll anchor. DST boundaries are calculated with an IANA-zone-aware date library or platform API, never by adding fixed 24-hour durations or fixed UTC offsets.
- In the English prototype, current-year group headings use `Aug 12`; headings outside the current calendar year use `Dec 31, 2025`. Details always show the explicit year. The compact lowercase-meridiem time format remains unchanged. Localization may replace these patterns later, but grouping and filtering must use the same timezone and calendar boundaries.
- Last 7/30/90 days are inclusive calendar-date queries in the display timezone. The server receives the corresponding UTC start and exclusive end instants; it does not interpret them as rolling 168/720/2160-hour windows.

The prototype's hardcoded `group`, `ageDays`, and `timestamp` fields are deterministic snapshots of this display model for August 16, 2026. They are fixtures, not the production schema.

## Status freshness

- The ledger fetches on open. While any visible record is non-terminal, it polls every 30 seconds only when the document is visible and the client is online. Polling stops when all loaded records are terminal, the page is hidden, or the user leaves Transaction history. Repeated failures back off to a maximum two-minute interval.
- Returning focus to a visible Transaction history page triggers a refresh when the last successful refresh is more than 30 seconds old. A server push event may invalidate and refresh the affected query sooner, but push is an enhancement rather than the only freshness mechanism.
- Refreshes preserve filters, loaded pages, scroll position, and an open detail. A status change updates the row and detail together without changing the record's occurrence ordering. A newly created payout is inserted according to its own occurrence instant. One concise live message announces meaningful status changes or newly inserted activity; unchanged polls are silent.
- If loaded data cannot be refreshed for two minutes, keep it visible and show **Updates delayed** with a retry action and the last successful refresh time. This recoverable stale-data state is distinct from the first-page load error. Never silently present a Pending record as current indefinitely.
- **Status-staleness rate** measures the elapsed time between `statusUpdatedAt` on the service and the successful client render of that status. Analytics receives only the duration bucket and status category, never transaction IDs, hashes, wallet addresses, or entry references.

## States and accessibility

- Loaded, loading, filtered-empty, and load-error/retry states are required. A combined-filter empty state names the active range and provides concise guidance text without adding a reset action. The Phase 9 Components demo exposes each specimen directly, and the In Context demo control switches the live page among Loaded, Empty, Skeleton loader, and Error.
- Filter changes announce one concise result-count or state message rather than replaying the full ledger. On mobile, the desktop controls become two adjacent 44px labelled triggers: the first shows the selected transaction type beside the **Faders horizontal** icon, and the second shows the selected time range. Each opens the same focus-managed bottom-sheet pattern with its options exposed as a radio group. The selected option is checked, selection applies immediately, and the sheet closes. Only one filter sheet may be open at a time. Filter sheets use the shared drag handle, scrim, swipe, and Escape dismissal and do not add a redundant X button. The detail sheet contains overscroll while keeping its drag handle visible as content scrolls.
- Desktop type filters use tab semantics, and the desktop time range uses the custom accessible trigger and listbox described above. Both mobile triggers expose their current selection visibly and in their accessible name, use dialog disclosure semantics, and retain the same minimum target and visible focus.
- Transaction rows are single keyboard and touch targets; nested controls are not permitted.
- Details close from the labelled close action, scrim, or Escape. Opening details locks background scrolling, moves focus into the dialog, traps Tab navigation, and returns focus to the opening row when closed.
- USDC and Credits are never summed or presented as the same unit.

## Analytics

The phase documents history opened, type or time-range filter selected, next page requested, detail opened, explorer opened, refresh delayed/recovered, and retry selected. Analytics may include type, status, asset, network, source category, entry category, filter, time range, loaded-count bucket, status-staleness duration bucket, auth state, and viewport. Wallet addresses, Transaction IDs, full hashes, and entry references must never be sent.

## Acceptance

- Transaction history is absent before Phase 9 and appears at Phase 9 for signed-in users.
- Phase 9 In Context lands on the complete page; Components exposes the seven cards named above. Analytics is a behavioral contract, not a separate Components card.
- Empty states render only their heading and guidance text directly on the page. They do not use a card background, border, or decorative icon.
- Skeleton loading states render only the animated row placeholders. One concise page-level live-region message announces loading to assistive technology; the skeleton does not announce a duplicate status.
- NHL and every later launch remain unavailable until their renumbered phase.
- **Last 7 days** means today plus the six preceding customer-local calendar dates. The same inclusive-calendar rule applies to Last 30 days and Last 90 days; this prototype uses deterministic day ages rather than a rolling 168-hour boundary.
- Production uses server-side filters and opaque 50-row cursors with an explicit Load more action. Filter changes restart at page one; later-page failures preserve loaded rows; status refreshes never masquerade as initial loading or empty states.
- Production timestamps are UTC instants rendered and grouped in the account IANA timezone, falling back to a session-stable browser timezone. Local-midnight rollover, DST, and year-boundary labels follow the Time and calendar model above.
- Pending records refresh every 30 seconds while visible and online, refresh on focus when stale, back off on failure, and expose Updates delayed after two minutes. Terminal-only pages do not poll.
- Desktop keeps type tabs and the inline time-range listbox on one row when space allows. At 720px and below, the page uses 16px horizontal gutters and places two equal-width 44px labelled triggers in one row. The transaction-type and time-range controls both open matching bottom sheets; detail presentation also switches to a bottom sheet. The 768px and 390px views remain the required centered-dialog and bottom-sheet QA checkpoints. All preserve visible filter context, legibility, complete timestamps, detail access, and unit clarity.
- The desktop page shell uses the same `--page-max` cap and outer gutters as the global navigation. Do not add a narrower page-level max width that creates visibly larger side insets than the header; individual ledger content may remain intentionally readable within that shared shell.
- Market and Contest rows retain an explicit calendar date beneath the entry title even when grouped below Today or Yesterday, followed by the exact entry time. The relative group alone is not the transaction record.
- Review-readiness evidence: all documented row families and detail variants are URL-backed; loaded, empty, skeleton, and error states are selectable; desktop, responsive 768px, and mobile 390px specimens are present. Published build and release-suite evidence remains in the dated verification ledger; subsequent changes require fresh verification rather than inheriting that result.
