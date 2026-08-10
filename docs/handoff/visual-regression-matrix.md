# Visual regression matrix

This matrix defines screenshot coverage for the phased prototype. Rendered-page tests protect markup and product contracts; screenshot baselines protect layout, typography, clipping, responsive composition, stacking, and motion end states.

## Canonical viewports

| Name | Width | Purpose |
| --- | ---: | --- |
| Desktop | 1440px | Full navigation, rails, embedded slips, sidepanels, multi-column discovery, and desktop component specimens. |
| Responsive | 768px | Intermediate composition, wrapped controls, reduced columns, and breakpoint behavior that is neither desktop nor phone. |
| Mobile | 390px | Drawer navigation, horizontal rails, compact cards, launchers, bottom sheets, safe-area treatment, and touch-only affordances. |

## Current baseline status

- Mentions product surfaces have been reviewed at desktop and mobile without unexpected page-level overflow or runtime failures.
- The master Slip scenarios documentation route still needs responsive remediation at 768px: its wide behavior matrix can create page-level horizontal overflow. Do not accept or rebaseline that route until the matrix reflows or is contained within an intentional local scroller.
- This is a documentation-route exception, not an alternate Mentions product breakpoint. The 768px no-overflow requirement remains unchanged.

Use a stable viewport height, deterministic fixture time, reduced motion, loaded local fonts, and disabled caret/cursor capture. Dynamic clock, transcript, price, and chart fixtures must be frozen at the named scenario frame.

## Route coverage

For Phases 0–15, capture both `section=components` and `section=context` at each supported viewport. Phase 16 is validation-only and captures its audit surface rather than inventing a new component inventory.

At minimum, every phase includes:

- default logged-in context;
- logged-out state when the phase changes authentication treatment;
- primary empty/loading/error state owned by that phase;
- live and resolved state when applicable;
- the first and last component specimen, plus every specimen with a unique responsive shell; and
- open overlay/sheet/panel states where the component owns one.

## Shared scenario baselines

### Slip scenarios

- Sports, Mentions, and Crypto ready states.
- Cross-vertical separate-slip decision.
- Cannot combine, partial Crypto window, price changed, repricing, temporarily unavailable, and no-stake states.
- Stale, disconnected, reconnecting, session expired, and submission-result-unknown recovery.
- Insufficient balance, min/max stake, bonus ineligible, location/KYC, and responsible-play limits.
- Desktop embedded/floating, responsive, mobile launcher, and expanded bottom sheet.

### Portfolio scenarios

- Sports single and combo: active, settlement pending, won, lost, partially voided, and refunded.
- Mentions: Scheduled, Live, Closed, and Resolved.
- Crypto single-window and multi-window: Active, Settling, Won, Lost, and Voided.
- Culture live and resolved.
- Contest one-entry and multiple-entry: Scheduled, Live, and Resolved.
- Desktop card plus sidepanel, responsive card/detail, and mobile card plus bottom sheet.

### Scoreboards and live surfaces

- NFL, NHL, and NBA pregame/live/final plus league-specific operational states.
- Collapsed and expanded mobile scoreboard treatments.
- Possession/power-play/bonus/timeout/overtime distinctions.
- Probability charts at frozen live and final frames with reduced motion.
- Mentions scheduled/live/closed/resolved header, embedded transcript audio, and listening/mentioned outcomes.

## Diff policy

- A baseline changes only with an approved product or foundation change and a named reason.
- Text wrapping, clipped controls, missing safe-area padding, desktop panels rendered on mobile, mobile sheets rendered inline, and unexpected overflow are failures.
- Anti-aliasing-only noise may use a narrow threshold; layout and color changes may not be hidden by a broad threshold.
- A changed shared component requires reviewing every consuming phase listed in the component index, not only its owning specimen.
- The pull request or handoff records the changed baseline names and links the associated requirement.

## Release checklist

- Desktop 1440px, responsive 768px, and mobile 390px baselines exist for every applicable phase route.
- Shared Slip and Portfolio scenario matrices cover all blocking, recovery, and terminal states above.
- Motion is captured at a deterministic end frame and again under reduced motion when behavior differs.
- Screenshots run after rendered-page tests and a production build so visual evidence corresponds to a technically healthy artifact.
- Manual review confirms no unexpected diffs before a release candidate is handed off.
