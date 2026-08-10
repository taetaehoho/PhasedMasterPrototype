# Accessibility verification

This is the manual and automated accessibility contract for the phased prototype. It applies to every Components and In Context route, with additional requirements for live scoreboards, Mentions transcripts, changing prices, slips, Portfolio details, and recovery states.

## Current verification status

The requirements in this document are the release contract; they are not, by themselves, evidence that every behavior is complete. The current prototype audit leaves these Mentions items open for remediation and retest:

- The mobile slip bottom sheet must establish initial focus, trap focus while open, close with Escape, and return focus to its launcher.
- Mention outcome controls, including the compact outcome option and “more” control, must provide a minimum 44 × 44px touch target.
- Phase 3 Components cannot complete responsive keyboard/touch verification until header, outcome, slip, and Earnings Portfolio state controls are reachable outside the 768px and 390px frames. The first three are desktop-local; Portfolio state is URL-backed but its selector is hidden in framed review.
- These are release exceptions, not accepted alternative behaviors. The intended keyboard, screen-reader, touch, and reduced-motion behavior below remains the source of truth.

## Verification viewports and inputs

Run the applicable checks at desktop, responsive 768px, and mobile 390px. Each reachable interactive specimen is verified with keyboard, pointer, and touch-equivalent input; the Phase 3 control-reachability exception above blocks approval rather than silently inheriting the default state. Mobile bottom sheets and horizontally scrolling controls must remain usable at 200% browser zoom and with enlarged platform text.

## Live information and announcements

| Surface | Visible behavior | Assistive-technology contract |
| --- | --- | --- |
| Live scoreboard | Score, clock, period, possession, and provider state update independently. | Announce meaningful scoring, period, delay, suspension, and final changes through one polite, debounced live region. Do not announce every clock tick. |
| Win-probability chart | Lines and endpoint labels show the current values; motion is decorative. | Provide a text summary containing both teams and current probabilities. The canvas/SVG path is hidden from the accessibility tree when the summary is present. |
| Mentions transcript/audio | New transcript rows appear without moving the reader's position. Audio may be muted independently. | Announce confirmed mentions and important feed status politely. Continuous transcript narration is opt-in or pausable and never steals focus. |
| Odds and price changes | Previous/new value or a clear changed-state label remains visible. | Passive changes are polite and debounced. A price change that blocks submission uses an alert and identifies the affected pick plus repair action. |
| Submission status | Submitting, checking status, submitted, and known failure are visibly distinct. | Announce each transition once. An unknown result says status is being checked and keeps the submit action unavailable. |

## Slip and sheet focus

- **Focus trap and focus return:** expanded modal sheets keep focus within the sheet and return it to the exact invoking control on dismissal.
- The mobile slip and Portfolio detail use dialog semantics when expanded as bottom sheets.
- Opening a sheet moves focus to its heading or first meaningful control; focus remains inside while modal.
- Escape, backdrop, close action, or the supported gesture dismisses only when dismissal is allowed.
- Dismissal returns focus to the launcher, Details action, or exact invoking control.
- Submitting and unknown-result states cannot be dismissed into an ambiguous duplicate-submit path.
- Swipe-to-delete has an equivalent operable button and accessible confirmation; the gesture is never the only removal mechanism.
- Validation notices are adjacent to their cause in reading order and point to a concrete repair action.

## My entries status hierarchy

The complete visual and state contract is maintained in [My entries sidepanel scenario contract](./entries-scenarios.md). Accessibility verification must preserve the same hierarchy in the desktop rail and the mobile tab/activity flow:

- The entry summary announces `Pending` once at entry level. Phrase rows announce their own evidence separately as `Mentioned`, `Not mentioned`, or `Under review`; a call-wide evidence outage announces `Pending certification` on the affected phrase rows without turning that phrase label into the entry result.
- The standard Pending Mention fixture contains exactly one `Under review` phrase and keeps known phrase facts in reading order. The entry is not announced as Won or Lost before settlement.
- Live Mention entries do not repeat `Live` or `In play` on every row. Confirmed live phrase evidence remains available in the call outcome stream.
- The Sports, Mentions, Crypto, and Culture domain selector follows the tab pattern with roving focus and one labelled tabpanel. Result choices are pressed-state buttons, not tabs; each exposes its full accessible name and `aria-pressed` state.
- My entries content is ordinary page content. It never inherits the Portfolio sheet's dialog role, focus trap, scrim, handle, dismissal action, or focus-return behavior.

## Reduced motion

With `prefers-reduced-motion: reduce`:

- count rolls, radial pulses, endpoint broadcasts, sheet springs, price flashes, and chart drawing stop;
- the final state remains visible immediately;
- no content is withheld until an animation completes;
- live simulations hold a stable representative frame for review; and
- progress indicators that communicate pending work remain understandable through text.

## Semantics and names

- Tabs use tab semantics only when they control a corresponding panel; segmented buttons otherwise remain buttons with pressed state.
- Pick, outcome, and direction buttons expose selection, side, multiplier, disabled reason, and pressed/selected state.
- Culture collection cards expose one card-open button followed by independently focusable shared outcome buttons and, when needed, a `+N more` button. The controls are siblings rather than nested buttons; keyboard order follows that visual order. Multi-outcome shortcuts include their implicit Yes side in the accessible name, and activation opens detail with the same contract and side selected.
- Team marks, asset marks, and decorative icons do not repeat adjacent visible labels.
- Financial summaries distinguish wager/amount, multiplier, potential payout, won, and refunded.
- Lifecycle labels are domain-correct: Mentions does not announce a suspended earnings call when only a market is temporarily unavailable.

## Verification checklist

1. Traverse the page from the browser chrome through navigation, review controls, specimen, sheet/panel, and back without pointer input.
2. Confirm focus is always visible and is not hidden beneath a sticky launcher, sheet footer, or demo control.
3. Trigger score, transcript, count, odds, reconnecting, and submission updates; confirm each meaningful change is announced once and noisy ticks are suppressed.
4. Open and close every mobile sheet; confirm focus trap, Escape behavior, return target, and background scroll lock.
5. Repeat with reduced motion and verify the complete final state remains understandable.
6. Verify stale/disconnected, session-expired, unknown-result, balance, stake, bonus, location/KYC, and responsible-play notices with a screen reader.
7. Confirm all actions meet the product target-size standard and reflow without horizontal page scrolling at the three review widths.

Release evidence names the route, phase, state, viewport, assistive technology/browser, result, and any accepted exception. A screenshot alone is not evidence for announcements or focus behavior.
