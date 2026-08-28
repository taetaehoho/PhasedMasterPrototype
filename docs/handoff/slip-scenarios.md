# Master slip scenarios

This is the canonical product contract for Longshot slips across Sports, Mentions, Culture, and Crypto. Use it with the rendered review surface under Universal foundations at `?phase=0&section=slips`. Domain pages may supply different selections and settlement data, but they must not invent a different slip structure, vocabulary, responsive model, or submission flow.

The rendered review page is demo-first. One URL-backed **Slip workspace** at `#slip-workspace` consolidates five review groups: **Core**, **Conflicts**, **Recovery**, **Eligibility**, and **Funding**. The Core panel at `#slip-scenarios` presents the Sports, Mentions, Culture, and Crypto shipping specimens through a nested domain tablist; it does not render those domains as four separate documentation sections. Conflicts, recovery, eligibility, and funding stay independently reviewable without becoming separate numbered sections. Messaging follows as section 02, and the interactive Coverage matrix closes the page as section 03.

Every rendered slip on this page is a shipping component. Sports uses `Slip`; Mentions and Culture use `MarketSlip`; Crypto uses `BetSlip`, `MobileSlipBar`, and `ParlaySheet`. Documentation controls may configure those components, and shared recovery or eligibility content may enter through their supported notice/action inputs, but the documentation must never recreate the header, selections, multiplier, stake controls, bonus row, submit action, receipt, launcher, or sheet as a lookalike card.

The structured scenario contract in [`slip-scenarios/scenarios.json`](./slip-scenarios/scenarios.json) is the content source for the in-context audit page. Its stable IDs, labels, categories, summaries, expected behavior, domain coverage, variants, fixture references, and approved differences drive the focused workspace, breadcrumb, expectation panel, and Coverage matrix. Updating those documented fields therefore updates the affected page components during normal development and build.

Shipping behavior is not generated from prose. Domain adapters translate the stable documented scenario ID into props for the real shipping renderer. When the documented target and the observed renderer disagree, the page retains the documented target and marks the implementation out of compliance; it does not silently rewrite the contract to match the implementation.

Cross-cutting requirements that are not useful as standalone matrix rows live in [`slip-scenarios/invariants.json`](./slip-scenarios/invariants.json). Legacy state conservation and retirement authority live in [`slip-scenarios/legacy-map.json`](./slip-scenarios/legacy-map.json). Only the product owner may approve a retirement or a new domain-specific exception. No retirements are approved at this baseline.

## Rendered documentation workspace

The outer **Slip workspace groups** tablist contains exactly five tabs and retains every panel in the document while only the selected panel is visible:

| Tab | Panel anchor | Purpose |
| --- | --- | --- |
| Core | `#slip-scenarios` | Domain specimens and focused scenario controls |
| Conflicts | `#slip-composition` | Cross-market remove-one conflict resolution |
| Recovery | `#slip-recovery` | Connection and submission certainty |
| Eligibility | `#slip-eligibility` | Balance, amount, and bonus checks |
| Funding | `#slip-funding` | Wallet funding and bonus-credit parity |

Selecting a group replaces the hash with its panel anchor without leaving the workspace. Directly opening any panel anchor selects the matching group, and subsequent hash changes or browser Back/Forward navigation resynchronize the selected panel. The legacy `#slip-states` hash remains an alias for **Conflicts**, so existing links are not retired. All five panels remain mounted behind native `hidden` states; switching groups and returning therefore preserves each panel's in-session controls instead of rebuilding its specimen.

Inside Core, the `slipDomain` query parameter selects the visible specimen:

| Query value | Tab | Specimen |
| --- | --- | --- |
| `slipDomain=sports` | Sports | `SportsSlipVariantsSpecimen` |
| `slipDomain=mentions` | Mentions | `MentionsSlipScenarioSpecimen` |
| `slipDomain=culture` | Culture | `CultureSlipScenarioSpecimen` |
| `slipDomain=crypto` | Crypto | `CryptoSlipScenarioSpecimen` |

Sports is the default when `slipDomain` is absent or invalid. Selecting a domain tab updates only `slipDomain` with history replacement; it does not scroll the page or change the selected workspace-panel hash. A copied URL therefore restores the selected domain at `#slip-scenarios` without discarding unrelated review parameters.

The focused review workspace adds a complete shareable configuration without changing the legacy core-workspace behavior. The Coverage matrix is the single complete scenario index; each row expands its applicable domain examples, while the focused workspace provides a compact scenario selector for targeted desktop/mobile review:

| Parameter | Meaning |
| --- | --- |
| `slipScenario` | Stable scenario ID from the structured contract |
| `slipVariant` | Optional documented variant or retained legacy fixture |
| `slipDomain` | Sports, Mentions, Culture, or Crypto |
| `slipCount` | Selection count, or timed-window count for Crypto |

Selecting a scenario creates a browser-history entry. Adjusting its domain, count, or variant updates the current review entry. Back and Forward restore the documented scenario configuration. Unsupported domain/scenario combinations normalize to the first applicable domain, and count zero is reserved for the Empty scenario. Every focused review renders the desktop shipping surface and mobile launcher plus sheet together; no surface or comparison control is required. Legacy `slipSurface` and `slipCompare` parameters are ignored and removed the next time the review URL is updated.

The Core domain selector uses the same accessible documentation-tab primitive as the outer workspace, My entries, and Portfolio audits:

- One tablist named **Slip scenario domains** contains exactly four tabs: **Sports**, **Mentions**, **Culture**, and **Crypto**.
- The selected tab has `aria-selected="true"` and is the only tab in the ordinary keyboard sequence. Left and Right Arrow wrap between tabs; Home and End select the first and last tab. Keyboard selection moves focus without scrolling the page.
- Every tab controls the same `slip-scenarios-panel` tabpanel, whose accessible label follows the selected tab.
- Documentation tablists and segmented state controls size to their labels instead of stretching across their grid cells. Each track is content-width up to the available viewport; options retain natural widths and wrap only when the viewport cannot contain the complete set.
- The single tabpanel contains all four domain specimens. The inactive specimen wrappers use the native `hidden` state, so only the selected domain is exposed visually or to assistive technology.
- Inactive specimens stay mounted inside the core workspace. Returning to a tab therefore preserves their in-session state, including Sports, Mentions, and Culture state and pick count, plus Crypto state, timed-window edits, stake, and expanded/collapsed sheet state. The focused review configuration is URL-backed separately; direct manipulation inside a core specimen remains session state.
- **Ready** starts with one selection in Sports, Mentions, and Culture. Crypto restores its source default: two complete future windows, six legs, a $50 amount, and bonus credits enabled. Changing tabs never substitutes a generic cross-domain default; each mounted specimen retains its own in-session edits after a round trip.

The visible numbered-section order is fixed so demos and controls remain ahead of reference material:

| Number | Anchor | Section |
| --- | --- | --- |
| 01 | `#slip-workspace` | Core, Conflicts, Recovery, Eligibility, and Funding tabs |
| 02 | `#slip-messaging` | Warnings and domain language |
| 03 | `#slip-coverage` | Coverage matrix |

The Core, Conflicts, Recovery, Eligibility, and Funding panel anchors remain valid deep links inside section 01. Opening one selects its matching outer tab; `#slip-states` selects Conflicts as a compatibility alias. The sticky navigation follows the three numbered sections, and `#slip-coverage` is the final numbered section immediately before the page footer.

The Funding tab reuses one interactive wallet specimen across Sports, Mentions, Culture, and Crypto. It carries forward every runnable slip state from the earlier `wallet_betslip` review, including hidden and available credits, credit-only and mixed allocation, expiry, shortfall, quote recovery, submission, and funding-source persistence in the receipt.

Sports and Mentions use the same review control labeled **Leg count**, with every value from 0 through 9 available. Culture exposes the available outcomes for the selected real-world event: the baby-gender example supports one binary selection, while the awards example demonstrates multiple independent outcomes. The documented Mentions fixture includes nine compatible phrases so the review surface can exercise the full shared range without changing the production market catalog.

## One system, four composition models

| Contract | Sports | Mentions | Culture | Crypto |
| --- | --- | --- | --- | --- |
| Selection | Team, total, spread, player prop, or milestone | Whether a phrase or term is mentioned during one earnings call | A Yes/No outcome tied to a real-world culture event | Whether BTC, ETH, or SOL is Up or Down when a timed window closes |
| Primary grouping | Matchup | Earnings call | Real-world event | Timed prediction window |
| Valid composition | One or more compatible picks; up to nine in the documented prototype | One Yes or No side per phrase; multiple phrases from the same call may combine | One side per outcome; independent outcomes from the same event may combine when the market allows it | A window contains either one asset or the complete BTC + ETH + SOL set; partial two-of-three windows are invalid |
| Expanded count | Picks | Picks | Picks | Legs, grouped beneath window headers |
| Collapsed mobile count | Picks | Picks | Picks | Windows, with the leg count and multiplier in supporting copy |
| Direction language | Market-specific labels such as Over/Under or team name | Yes/No | Yes/No | Up/Down |
| Price behavior | Market price can change, suspend, or reprice | Mention side can change, close, or become temporarily unavailable | Outcome price can change, close, or become temporarily unavailable | Each leg is 1.5x in this prototype; combined multiplier is `1.5 ^ legs` |
| Settlement | Event and stat-provider result | Transcript/resolution-provider result | Confirmed real-world result from the named resolution source | Price-window close, followed by a short settling interval |

## Universal anatomy

Every non-empty slip uses the same hierarchy:

1. Pick count and clear action.
2. Group header when selections share an event, call, or timed window.
3. Removable selection rows with label, supporting context, and multiplier.
4. Inline validation or provider status immediately after the affected selections.
5. Combined multiplier and estimated payout.
6. Quick-add stake controls and editable stake.
7. Bonus-credit control when eligible.
8. One primary submission action.

The submitted state replaces editing controls with a receipt summary. It must show wager, multiplier, and potential return without redundant `.00` decimals.

## Shared state contract

| State | Required behavior |
| --- | --- |
| Empty | No fabricated count. Explain how to add the first selection. Do not render stake or submission controls. |
| Ready | Valid selections and a positive stake. Show multiplier, estimated payout, and enabled submit action. |
| Logged out | Preserve selections. Replace submit with a concise sign-up/sign-in action; do not add explanatory duplicate copy. |
| No stake | Preserve selections and multiplier. Disable submit until the stake is positive. |
| Cannot combine | Identify the conflicting selections and tell the user what to remove. Do not silently remove a pick. |
| Correlated picks (Sports) | Preserve the configured entry and show **These picks can’t be quoted together**. Block submission, offer no retry, and re-quote automatically after removal. Highlight provider-returned selection IDs only; without IDs, do not guess. |
| Price unavailable | Preserve the affected row and show that its price is temporarily unavailable. Disable submission. |
| Price changed | Animate and identify the changed value in both expanded and collapsed mobile states. Require acknowledgement only when product rules require it. |
| Repricing | Preserve selection identity, show progress in both expanded and collapsed mobile states, and prevent submission until complete. |
| Suspended / temporarily unavailable | Preserve selections and stake. Use domain-appropriate language; Mentions uses “Temporarily unavailable,” not sports lifecycle language. |
| Submitting | Mobile must be expanded. Disable dismissal and duplicate submission while the request is pending. |
| Submitted | Replace the editable slip with confirmation and share actions. |
| Settling | Preserve the entry and show that the outcome is being calculated. Never present it as lost merely because settlement is incomplete. |
| Won / lost / voided | Show the final result, return or refund, and any provider explanation required by the domain. |

## Sports rules

- Group selections under matchup headers. Every matchup represented in the slip receives its own header.
- Mutually exclusive outcomes from the same market are not combinable.
- Shared warning callouts sit 8px below the final selection across embedded panels, floating drawers, and mobile sheets, so the corrective message remains connected to the pick list without becoming a third pick row.
- A spread does not use a live progress bar because an in-game swing can imply premature settlement.
- Player names use first initial plus last name when horizontal space is constrained.
- Mobile expanded slips are bottom sheets and never show the desktop inline X. Tap the row or swipe left to reveal Trash without deleting; activate the named Remove action to confirm. Enter/Space reveals and Escape closes the same action.

## Mentions rules

- A selection predicts whether a specific word or phrase will be mentioned, not how many times it will be repeated unless the market explicitly says so.
- The row reads `Phrase · Yes` or `Phrase · No` on one line when space allows.
- Selecting the opposite side replaces the existing side for that phrase.
- Repricing is an operational Mentions slip state: preserve picks and stake, replace stale prices with checking feedback, and expose the same progress in the collapsed mobile launcher.
- Show “Add more selections” only as a one-pick nudge when another phrase is available. Hide it as soon as the slip has multiple picks, and whenever every available phrase on the page has been selected.
- A single selected row has no divider beneath it unless more content follows.
- Mobile expanded slips are bottom sheets and never show the desktop inline X. Tap the row or swipe left to reveal Trash without deleting; activate the named Remove action to confirm. Enter/Space reveals and Escape closes the same action.
- Market context is not part of the Mentions slip.

## Culture rules

- Culture uses the production `MarketSlip` and the same Yes/No replacement behavior as other binary markets; it is not a Mentions-specific slip.
- Culture slip selection rows are text-only. Event artwork remains available on discovery cards and event headers, but is not repeated as a thumbnail inside the slip.
- The canonical binary example is **Will Justin Bieber’s next child be a boy?** with **Next child is a boy · Yes** selected. This proves that ordinary Culture markets are supported by the shared slip even when no sports league, earnings call, or timed window exists.
- The awards example proves a multi-outcome Culture event. Each candidate is an independent Yes/No outcome, and compatible candidates may appear together under one event grouping.
- Keep the customer-facing context factual and short. The baby-gender market says Justin and Hailey are expecting a baby later this summer; resolution rules belong on the market detail page, not inside every slip row.
- Do not invent a deadline when the event timing is unknown. The slip preserves the selection and follows the market’s published availability and resolution source.
- Submitted and resolved receipts name the selected outcome and the confirmed result; they do not reuse transcript, phrase, team, or crypto-window vocabulary.
- Mobile expanded slips are bottom sheets and never show the desktop inline X. Tap the row or swipe left to reveal Trash without deleting; activate the named Remove action to confirm. Enter/Space reveals and Escape closes the same action.

## Crypto rules

- Group selections by timed window, and label each group with its close time.
- Each asset has exactly one direction: Up or Down. Selecting the opposite direction replaces the existing direction for that asset and window.
- A timed window may contain one asset or all three documented assets: BTC, ETH, and SOL.
- Two-of-three is invalid. Show an inline “Complete this window” message and disable submission until the user adds the third asset or removes one.
- The prototype supports up to three timed windows in one slip. Hitting the maximum must not obscure removal.
- Expanded totals use the leg count; the mobile launcher leads with the window count so the grouped composition is understandable at a glance.
- Preserve the source Crypto slip vocabulary and controls: expanded headers state the selected window count and expose **Clear all** when populated; the collapsed launcher reads **Windows** or **Add a selection**; the primary action reads **Submit entry**.
- Crypto multipliers and payouts retain their approximation marks (`≈` and `~`). Do not add a permanent payout-currency note beneath the submit action.
- Each leg is 1.5x in the source crypto prototype. The combined multiplier is `1.5 ^ total legs`.
- Desktop windows are borderless editor groups: time label, remove icon, then BTC, ETH, and SOL Up/Down rows. Do not wrap a desktop window in a stroked or raised summary card.
- Mobile window summaries use the source raised surface without a stroke and are swipe-removable in the mobile bottom sheet. Removing a window removes all legs in that window. Preserve the source one-row arrangement at the 390px mobile width: three compact asset chips remain on the left and the complete future-window range remains on the right. Do not stack the range beneath the chips or substitute a live countdown fixture for the source Ready state.
- Documentation and recovery states may pass supported embedded, notice, locking, action, and receipt inputs into the source Crypto components. They must not replace or rename the source header, launcher, payout, submit action, or window summary anatomy.
- After a window closes, show a short settling state before resolution. A combo may become lost as soon as any leg is wrong while the remaining legs continue resolving for the receipt.

## Cross-market conflicts

Sports, Mentions, Culture, and Crypto use one slip system, but incompatible market types cannot coexist in one submitted entry. A cross-market conflict follows the same resolution pattern as contradictory Sports picks.

The documentation renders one canonical **Sports + Mentions** conflict. Because every incompatible vertical pairing uses the same warning, highlighted-leg treatment, removal controls, and blocked footer, repeating the equivalent Mentions + Crypto, Culture + Sports, and Crypto + Sports fixtures adds no behavioral coverage.

- Insert the attempted selection into the shipping slip beside the existing selection so the customer can see the exact conflict.
- Highlight both affected legs and keep their own remove controls available.
- Keep the shared warning callout 8px below the final affected leg in embedded panels, floating drawers, and mobile sheets. The warning is a compact corrective continuation of the pick list, not a detached content block.
- Cross-game Sports parlays are valid. When Sports picks span fixtures, keep each fixture header and its legs visible, continue pricing and submission normally, and do not render a same-game-only notice. Keep cross-vertical conflict copy concise: **Picks can’t be combined** with **Create separate entries by market type.** Keep **These picks can’t be combined** with **Keep one and remove the rest.** for genuinely conflicting picks inside one vertical.
- Do not show a **Start [market] slip** action. The slip footer remains the only primary action and reads **Remove picks to continue** while the conflict remains. This is instructional blocked-state copy; removal still happens on the affected pick rows.
- Block submission until the customer removes either incompatible pick. Removing one returns the remaining selection, multiplier, payout, wager controls, bonus control, and submit action to the normal state.
- Render this state through the real shipping slip shell, never as an attempted-selection card or a documentation facsimile.

This is a composition rule, not a new slip flow. It reuses the same conflict marker, warning, removal behavior, and disabled submission contract already used by contradictory Sports combo picks.

## Recovery and submission certainty

Recovery states render inside the shipping slip, not in a separate summary card. The configured legs, multiplier and payout, quick wager buttons, stake field, bonus control, and primary action stay in place; only the inline recovery notice, edit availability, and primary action state change. Reconnecting and unknown-result states lock editing while validation is in flight. Other recovery states keep the controls available wherever the customer can safely adjust the draft.

| Condition | Customer treatment | Submission rule |
| --- | --- | --- |
| Stale live data | Keep the draft visible, mark the affected data as delayed, and show the last successful update time. | Block only selections whose current price or availability cannot be verified. |
| Disconnected | Preserve the complete draft, scroll position, and expanded/collapsed state. Show **You’re offline** with **Your picks are saved. Reconnect to submit.** and a retry action. | Disable submit until the connection and prices are confirmed. |
| Reconnecting | Keep the same draft and show **Your picks are saved while we reconnect.** Do not repeatedly announce every retry. | Keep submit disabled while validation is incomplete. |
| Session expired with a populated slip | Preserve the draft and show **Your picks are saved. Sign in to submit.** Return to the same slip and focus the prior action after authentication. | Never require the customer to reconstruct the entry. |
| Submission result unknown | Keep the sheet expanded and show **Checking submission status**. Do not show Submitted or invite another submission until the server resolves the original request. | Reuse the original idempotency key when checking or safely retrying. Duplicate taps and reconnects must not create a second entry. |

The client must distinguish a known failure from an unknown result. A known failure may expose **Try again**; an unknown result exposes status recovery first.

## Balance, amount, and bonus checks

These four checks render inside the shipping slip and preserve the configured entry so the customer can repair the issue without rebuilding it. The real selection rows, multiplier and payout, quick wager buttons, amount field, bonus control, and footer action remain visible. Only controls that the active check makes unsafe are locked.

| Gate | Required behavior |
| --- | --- |
| Insufficient balance | Show available balance and the shortfall. Offer the product-approved funding path without changing the stake automatically. Returning depositors see **Add funds**. |
| First-deposit match eligible | Preserve the configured slip, omit the warning banner and bonus-credit control, and use the gift-icon **Get a 100% deposit match** primary action for customers who have not made their first deposit. Show subtle secondary text beneath it: **Make a deposit to place this entry**. The action opens the full deposit-match screen. Do not show this offer-led action after first-deposit eligibility ends. |
| Minimum or maximum stake | Name the allowed value or range next to the stake field and keep focus on the field after correction. |
| Bonus-credit eligibility | Explain which picks or stake portion are ineligible. Turning credits off must restore an otherwise valid cash submission. |

These gates are blocking submission states, not selection-removal states. Their notices sit above the primary action, receive focus only when necessary, and use plain customer language.

## Wallet funding and bonus-credit parity

The rendered **Wallet funding and bonus credits** panel is the parity surface for the earlier wallet slip. It is not a second slip design. The fixture selector sits outside the shipping slip and drives the real Sports, Mentions, Culture, or Crypto shell. There is no documentation-only `WalletFundingSlip` or wallet card facsimile.

The earlier prototype used a `$50` credit cap per entry, a three-pick minimum when credits are enabled, a `$1` minimum wager, and a `$999,999.99` payout cap. Those numbers are review inputs, not hard-coded universal product policy. If policy supplies different values, the same visibility, calculation, blocking, recovery, and disclosure behaviors still apply.

| Earlier wallet state | Required rendered behavior |
| --- | --- |
| No funds | With zero cash and zero credits, hide the bonus row and replace submission with **Add funds to make an entry**. |
| No picks | Show an empty slip and one **Add a selection** path. Funding controls wait until a pick exists. |
| No bonus credits | Keep the cash flow intact and omit the bonus row when the credit balance is zero. |
| Credits available, no stake | Show the credit balance and selected switch. Keep submit disabled until a stake is entered. |
| Bonus credits off | Keep the balance visible, calculate the entry as cash, and restore the ordinary submit language. |
| Credit-funded entry | Apply credits to the full eligible stake, calculate the credit portion as profit-only (`stake × (multiplier − 1)`), and label the funding source in confirmation. |
| Credits + cash | When mixed funding is permitted, apply credits first up to the lower of balance or cap, fund the remainder with cash, and disclose both allocations. The cash portion returns `stake × multiplier`. |
| Not enough picks for credits | State how many picks are missing. The blocked-looking add-selection nudge remains actionable and returns to selection instead of becoming a dead disabled control. |
| Credits expiring | Change the supporting label to **expiring soon**, expose the exact date in credit information, and treat expiry as a warning rather than an automatic block. |
| Cash-funded entry | Use the ordinary multiplier and payout hierarchy and persist **Cash** as the receipt funding source. |
| Below minimum wager | Preserve the entered amount, show **Minimum wager is $1** beside it, and disable submit. |
| Payout exceeds maximum | Preserve stake and picks, show **Exceeds maximum payout of $999,999.99**, and require the customer to reduce the amount. Never silently clamp it. |
| No quote | Preserve picks, stake, and funding while a fresh quote is requested. Do not clear or recreate the slip when the quote recovers. |
| Insufficient cash top-up | Apply eligible credits first, show the exact remaining cash shortfall, and route to the approved deposit flow without changing the stake. |
| Submitting | Lock selection, stake, funding, and clear actions; show in-button progress and prevent duplicate submission. |
| Submitted | Replace editing with an immutable receipt containing wager, multiplier, potential return, and **Funding**, plus the approved share and done actions. |

Bonus credits are markets-only, cannot be withdrawn as stake, and do not return their principal. The explanatory copy is: **If you win, your credit profit pays out as withdrawable USDC.** The documentation inherits the bonus row, iconography, switch, responsive behavior, and information treatment from each shipping slip. It does not restyle or redraw that row locally.

The old source contained contradictory prose saying cash and credits never mix, but its state engine and explicit **Credits + cash** preset implemented mixed funding. This contract follows the implemented behavior and labels it **Policy** in the matrix. If mixed funding is later disallowed, update the rendered fixture, payout math, and this contract together rather than leaving conflicting documentation.

## Responsive behavior

### Desktop

- Event pages may use an embedded rail; other pages may use a floating drawer.
- The selection list scrolls independently when it exceeds the available height.
- Top and bottom feathering reflects actual scroll position: top only after scrolling down, bottom only while more content remains.

### Mobile

- A non-empty slip first appears as a floating launcher with a smooth reveal and count update.
- Opening the launcher presents a bottom sheet with a drag handle and page scrim. It hugs short contents; only longer pick lists reach the viewport cap and scroll internally. The shared mobile slip has no top-right X control; close behavior is owned by the scrim, downward handle gesture, Escape/back behavior, and successful completion.
- Every expanded mobile slip uses the same compact 20px top rhythm: 12px reserved for the drag handle, then an 8px content inset. Sports, Mentions, Culture, and Crypto must not add another family-specific top pad.
- Mobile removal is two-step and never gesture-only: tap the row or swipe it left to reveal Trash, reveal does not delete, and the named Remove action confirms. Only one row may be open; vertical sheet scrolling remains available; row focus plus Enter/Space reveals the same action; Escape closes it; reduced motion suppresses the hint/transition without changing the outcome. Desktop pointer presentations keep the inline X on hover/focus, while mobile sheets never render it.
- Submission, confirmation, and blocking error states remain expanded.
- The sheet respects safe-area insets and keeps the primary action visible without covering content.

## Accessibility and motion

- The launcher announces its count, total, and expanded state through one debounced update rather than separate competing announcements.
- Selection rows expose a concise accessible name containing selection, side/direction, and multiplier.
- Validation notices use `role="alert"` when they appear after an interaction.
- Live score and transcript changes use polite, debounced announcements. Transcript updates never move focus, and the customer can pause or mute their announcements independently of the audio stream.
- Odds, multiplier, and payout changes pair visible previous/new values with a concise announcement. A blocking price acknowledgement receives `role="alert"`; passive movement does not.
- An expanded bottom sheet uses dialog semantics, traps focus, supports Escape/backdrop/supported gesture dismissal, and returns focus to the launcher or invoking selection.
- Price and count motion supplements visible text; it never communicates the state alone.
- Reduced-motion mode removes pulses, slides, and count scaling while preserving the final visual state.
- Unknown submission state announces that status is being checked and keeps the submit control unavailable, preventing accidental double submission.

## Acceptance checklist

- All 40 baseline Coverage rows are generated from the structured documentation contract and remain mapped one-for-one to stable IDs.
- All sixteen baseline wallet funding fixtures, the Aug 21 first-deposit match funding fixture, five recovery conditions, four baseline eligibility conditions plus first deposit, and documented settlement variants retain a canonical scenario or named variant destination.
- Every scenario explicitly classifies Sports, Mentions, Culture, and Crypto; missing coverage is an error rather than an implicit N/A.
- Every policy, conditional, not-applicable, or domain-specific result includes a visible rationale. New exceptions require product-owner approval.
- Aggregate coverage totals remain in the structured contract and automated checks instead of occupying a public status strip. Each focused desktop/mobile pair still reports its implementation-fixture result.
- Focused-review labels, expected behavior, applicability, variants, and Coverage content come from `slip-scenarios/scenarios.json`, not duplicated page constants.
- The Coverage matrix is the only complete scenario directory; the page does not repeat the same inventory in a separate finder.
- Editing structured scenario documentation updates the affected in-context audit components. A changed fixture reference reconfigures the real shipping renderer through its domain adapter.
- The focused expectation card names the selected domain and exposes coverage status, parity, and rationale separately. A shared boolean `Yes` becomes **Matches documented target** rather than appearing alone; exact non-generic values remain visible, and conditional, policy-dependent, intentional, and not-applicable states retain their explicit explanation.
- A documented target that disagrees with its renderer is shown as implementation drift; the contract is never silently changed to match the component.
- `slipScenario`, `slipVariant`, `slipDomain`, and `slipCount` reproduce the focused review and restore through browser history; desktop and mobile always render together.
- Each focused surface places the unchanged shipping component on a clearly contrasting, padded documentation matte, so the component boundary remains obvious without restyling the in-context slip.
- The rendered documentation uses one URL-backed `#slip-workspace` with exactly five outer tabs: Core, Conflicts, Recovery, Eligibility, and Funding. The panels retain `#slip-scenarios`, `#slip-composition`, `#slip-recovery`, `#slip-eligibility`, and `#slip-funding`; legacy `#slip-states` continues to select Conflicts.
- The outer workspace tabs and nested Core domain tabs implement roving focus, Arrow Left/Right, Home, and End, and expose correctly labelled tabpanels.
- Only the selected outer panel is visible, while all five remain mounted so their in-session controls survive group changes. Inside Core, only the selected domain specimen is visible, while all four remain mounted so their controls survive domain-tab changes.
- The Core panel uses `slipDomain=sports|mentions|culture|crypto` and does not duplicate the four domain specimens as separate numbered sections.
- Sections remain ordered 01 through 03, and the Coverage matrix is the final section immediately before the footer.
- Conflicts, recovery, eligibility, and funding remain independently reviewable inside section 01 rather than appearing as separate numbered sections.
- Sports, Mentions, Culture, and Crypto use the shared state names and anatomy above. Sports, Mentions, and Culture Ready specimens start with one selection; Crypto Ready restores its two-window, six-leg, $50 source fixture.
- Picks from incompatible verticals use the real slip conflict state and cannot submit until one is removed.
- Every represented event, call, or timed window has a visible group header.
- Counts match actual selections in empty, ready, error, and submitted states.
- Collapsed mobile reflects price change and repricing; submitting cannot be collapsed.
- Mobile expanded states are bottom sheets with no inline X and two-step tap/left-swipe reveal followed by named Trash confirmation; Enter/Space reveals, Escape closes, and reveal alone never deletes.
- Validation copy identifies the repair action and sits adjacent to the cause.
- Confirmation and settlement language distinguish estimated return, potential return, won amount, refund, and unresolved outcomes.
- Stale, disconnected, reconnecting, expired-session, and unknown-result recovery preserve the populated draft and prevent duplicate submission.
- Balance, minimum amount, maximum amount, and bonus-credit checks are independently reviewable with a repair path.
- All sixteen earlier wallet funding states remain selectable, and Funding also exposes **First-deposit match eligible · New Aug 21**. It renders the same gift-icon **Get a 100% deposit match** action and **Make a deposit to place this entry** helper as Eligibility while preserving ordinary **No funds** as the returning-customer **Add funds** state. All funding changes affect the calculation, primary action, and submitted receipt rather than acting as a visual-only switch.
- A zero credit balance removes the bonus control; toggling available credits off restores cash behavior; mixed funding discloses the credit and cash portions when policy permits it.
- Keyboard, screen-reader, focus-return, live-announcement, and reduced-motion behavior are verified against [Accessibility verification](./accessibility-verification.md).
- The rendered scenario matrix and this written contract are updated together whenever a new slip state is added.
