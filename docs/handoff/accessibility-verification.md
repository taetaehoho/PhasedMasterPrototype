# Accessibility verification

This is the manual and automated accessibility contract for the phased prototype. It applies to every Components and In Context route, with additional requirements for live scoreboards, Mentions transcripts, changing prices, slips, Portfolio details, and recovery states.

## Current verification status

The requirements in this document are the release contract; they are not, by themselves, evidence that every behavior is complete. Implementation inspection confirms the following remediations; the dated evidence ledger records the remaining manual retest:

- Mobile slip sheets implement initial focus, modal focus trapping, Escape dismissal, and focus return to their launcher.
- Shipping Portfolio detail panels expose modal dialog semantics, retain a keyboard Details trigger when compact cards hide their inline CTA, focus the explicit Close action on open, trap Tab/Shift+Tab, close with Escape, and return focus to the exact invoking control. The mobile sheet keeps the Close action visible at 44 × 44px, applies bottom safe-area padding, and gives multi-entry Contest switches a 44px target.
- Source inspection shows Portfolio result and dependent-shape controls with explicit group names and pressed state. Mentions exposes a distinct **Selection composition** group in which Single is exactly one pick and Multiple is 2–9; the valid **Picks in entry** choices and live-count source stay consistent with that pressed state after canonicalization. Contest exposes **Entry shape** separately from Scheduled, Live, Won, and Lost; **Out of money** remains the Lost result. Culture/general exposes Active, Won, Lost, and applicable Void/refunded controls. Contest Void remains a documented decision rather than a selectable control. Streak `Voided pick` remains a pick fact while the enclosing entry remains Active, never an entry-level Void. These are source-implementation findings, not claims that pointer, keyboard, focus continuity, or screen-reader announcements passed; those checks remain Pending until the named review below is recorded.
- Compact Mention outcome and “more” controls use a minimum 44 × 44px touch target.
- Phase 3 header, outcome, slip, and Earnings Portfolio outer-toolbar reachability remains an open verification exception. Do not mark those 768px/390px lifecycle states complete until their controls and copied links are confirmed in the evidence ledger.
- Keyboard and screen-reader rows remain explicitly pending until a named reviewer records browser/assistive-technology results; pending evidence is not an accepted alternate behavior.

## Verification viewports and inputs

Run the applicable checks at desktop, responsive 768px, and mobile 390px. Each reachable interactive specimen is verified with keyboard, pointer, and touch-equivalent input. Mobile bottom sheets and horizontally scrolling controls must remain usable at 200% browser zoom and with enlarged platform text.

## Live information and announcements

| Surface | Visible behavior | Assistive-technology contract |
| --- | --- | --- |
| Live scoreboard | Score, clock, period, possession, and provider state update independently. | Announce meaningful scoring, period, delay, suspension, and final changes through one polite, debounced live region. Do not announce every clock tick. |
| Win-probability chart | Lines and endpoint labels show the current values; motion is decorative. | Provide a text summary containing both teams and current probabilities. The canvas/SVG path is hidden from the accessibility tree when the summary is present. |
| Mentions live audio/outcomes | Audio starts muted, the waveform is absent while muted, and confirmed phrase facts appear without moving the reader's position. | The Mute/Unmute button exposes pressed state and a stable name. Announce confirmed mentions and important feed status politely; decorative waveform bars stay outside the accessibility tree. Transcript text is deferred. |
| Odds and price changes | Previous/new value or a clear changed-state label remains visible. | Passive changes are polite and debounced. A price change that blocks submission uses an alert and identifies the affected pick plus repair action. |
| Submission status | Submitting, checking status, submitted, and known failure are visibly distinct. | Announce each transition once. An unknown result says status is being checked and keeps the submit action unavailable. |

## Slip and sheet focus

- **Focus trap and focus return:** expanded modal sheets keep focus within the sheet and return it to the exact invoking control on dismissal.
- The mobile slip and Portfolio detail use dialog semantics when expanded as bottom sheets.
- Opening a sheet moves focus to its heading or first meaningful control; focus remains inside while modal.
- Escape, backdrop, close action, or the supported gesture dismisses only when dismissal is allowed.
- Dismissal returns focus to the launcher, Details action, or exact invoking control.
- Phase 10 applies this contract to both the Community Picks `+N more` full-entry dialog and the Followers/Following Social connections dialog. See [Social scenarios](./social-scenarios.md); `aria-modal="true"` is invalid for these surfaces without focus entry, containment, return, and background-scroll locking.
- Submitting and unknown-result states cannot be dismissed into an ambiguous duplicate-submit path.
- Mobile pick removal is two-step and never gesture-only. A mobile sheet renders no inline X; tapping the focusable row, swiping it left, or pressing Enter/Space while the row is focused reveals the same accessible **Remove [selection]** Trash action without deleting. Activating that named action confirms removal; Escape closes the reveal; only one row opens; vertical scrolling remains available. Reduced motion suppresses the educational peek and transitions without withholding the revealed or removed state. Desktop pointer presentations retain the inline X on hover/control focus.
- Validation notices are adjacent to their cause in reading order and point to a concrete repair action.

## My entries status hierarchy

The complete visual and state contract is maintained in [My entries sidepanel scenario contract](./entries-scenarios.md). Accessibility verification must preserve the same hierarchy in the desktop rail and the mobile My entries tab:

- The entry summary announces `Pending` once at entry level. Phrase rows announce their own evidence separately as `Mentioned`, `Not mentioned`, or `Under review`; a call-wide evidence outage announces `Pending certification` on the affected phrase rows without turning that phrase label into the entry result.
- The standard Pending Mention fixture contains exactly one `Under review` phrase and keeps known phrase facts in reading order. The entry is not announced as Won or Lost before settlement.
- Live Mention entries do not repeat `Live` or `In play` on every row. Confirmed live phrase evidence remains available in the call outcome stream.
- Generic active entries do not repeat `Active` in a summary chip. Their unresolved row facts and potential return remain available to visual and assistive-technology users; exception and terminal summaries retain their explicit text.
- A single Mention entry exposes phrase plus submitted Yes/No side as one coherent name even though the side is visually secondary. Non-scheduled No entry, Placed, and Multiple review states remain programmatically distinct after an in-session Scheduled submission.
- The Sports, Mentions, Crypto, and Culture domain selector follows the tab pattern with roving focus and one labelled tabpanel. Result choices are pressed-state buttons, not tabs; each exposes its full accessible name and `aria-pressed` state.
- My entries content is ordinary page content. It never inherits the Portfolio sheet's dialog role, focus trap, scrim, handle, dismissal action, or focus-return behavior.

## Reduced motion

With `prefers-reduced-motion: reduce`:

- count rolls, radial pulses, live-dot blinking, endpoint broadcasts, sheet springs, price flashes, waveform motion, and chart drawing stop;
- the final state remains visible immediately;
- no content is withheld until an animation completes;
- live simulations hold a stable representative frame for review; and
- progress indicators that communicate pending work remain understandable through text.

## Semantics and names

- Tabs use tab semantics only when they control a corresponding panel; segmented buttons otherwise remain buttons with pressed state.
- Pick, outcome, and direction buttons expose selection, side, multiplier, disabled reason, and pressed/selected state.
- Culture collection cards expose one card-open button followed by independently focusable shared outcome buttons. When needed, `+N more` is readable supporting text rather than another focus stop; pointer input in its area reaches the card-open target. The controls are siblings rather than nested buttons, and keyboard order follows the visible interactive outcomes. Multi-outcome shortcuts include their implicit Yes side in the accessible name, and activation opens detail with the same contract and side selected.
- Team marks, asset marks, and decorative icons do not repeat adjacent visible labels.
- Financial summaries distinguish wager/amount, multiplier, potential payout, won, and refunded.
- Lifecycle labels are domain-correct: Mentions does not announce a suspended earnings call when only a market is temporarily unavailable.

## Verification checklist

1. Traverse the page from the browser chrome through navigation, review controls, specimen, sheet/panel, and back without pointer input.
2. Confirm focus is always visible and is not hidden beneath a sticky launcher, sheet footer, or demo control.
3. Trigger score, transcript, count, odds, reconnecting, and submission updates; confirm each meaningful change is announced once and noisy ticks are suppressed.
4. Open and close every mobile sheet; confirm focus trap, Escape behavior, return target, and background scroll lock.
5. Repeat with reduced motion and verify the complete final state remains understandable.
6. Verify stale/disconnected, session-expired, unknown-result, insufficient-balance, minimum-amount, maximum-amount, and bonus notices with a screen reader.
7. Confirm all actions meet the product target-size standard and reflow without horizontal page scrolling at the three review widths.

Release evidence names the route, phase, state, viewport, assistive technology/browser, result, and any accepted exception. A screenshot alone is not evidence for announcements or focus behavior. Record results in [Verification evidence](./evidence/verification-ledger.md).
