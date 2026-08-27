# Phase 9 and Phase 14 GitHub preparation — 2026-08-24

This record packages the Transaction history date-group correction and the latest Market context presentation refinements for GitHub review. It documents a GitHub-ready local branch; it does not claim that a GitHub push or pull request has been created.

## Published boundary

- **Latest Sites version:** 128
- **Latest published implementation commit:** recorded by the Sites version source after publication
- **Phase 6 review route:** [Sports component documentation](https://longshot-sports-phase-20-appendix.kia1400.chatgpt.site/?phase=6&release=128)
- **Phase 9 correction:** Sites version 112 from `21249095f123696d432e29e67ab65e0459de7881`
- **Phase 9 review route:** [Transaction history](https://longshot-sports-phase-20-appendix.kia1400.chatgpt.site/?phase=9&release=112)
- **Documentation follow-up:** commit containing this handoff

## Design clarification

- Transaction date groups use the raised surface without an outer stroke.
- The perimeter stroke visible in the earlier prototype was unintentional. It was never an approved design-system treatment and should not be reproduced in implementation or design files.
- The internal divider between adjacent ledger rows remains intentional. It preserves scanability without outlining the whole date group.
- Rounded group corners and clipping remain unchanged.

## Market context presentation refinements

- Resolved questions lead with the market-question headline. Static subdued `Resolved Yes` or `Resolved No` text and the resolution date sit directly underneath; result pills were removed.
- **View on X ↗** retains its 44px target, accessible name, subdued-to-primary hover treatment, and keyboard focus ring without a persistent solid underline.
- Resolved pages remove the pre-resolution opinion takes after settlement. They do not render a **Before resolution** disclosure or historical commentary cards.
- Resolved Culture markets retain the **Activity** tab label. Its settled feed keeps only completely correct public entries, states who won and the derived payout, preserves every winning Yes/No selection, and stops inserting simulated live predictions after settlement. Open markets continue to use the original live Activity feed.
- The resolved market header owns the settlement date. It is intentionally omitted from every resolved Activity row rather than repeated alongside each winner.
- **Final result** is the sole settlement summary. **What happened** contains only the official resolution evidence, so it does not repeat the same questions, settled sides, or dates.
- Resolution evidence cards use the standard borderless Market context surface. They do not introduce a second raised surface color beneath the result summary.
- The Rules tab contains customer-facing, question-specific settlement criteria. The inherited `Component-review fixture only` placeholder was internal prototype language and has been removed from both resolved examples.
- Phase 14 component specimens likewise use customer-facing rules and market context; internal fixture labels are prohibited from rendered review surfaces.
- Phase 0 shared warnings and Phase 6 Sports documentation now include the Sports-only correlation notice as the eighth warning specimen. This is a documentation contract, not a claim that production provider mapping is complete: structured provider reasons drive it, returned selection IDs control highlighting, missing IDs never trigger guessed highlights, and unknown failures remain `Price unavailable`.
- Culture lobby navigation now clears the Phase 14-only `marketState` review override before opening a market and when returning to inventory. Active cards therefore open as active markets even when the reviewer arrived from a resolved-state URL.
- Activity and Chat content switches immediately without sliding or fading. Only the shared 2px active-tab underline glides between tabs, and it moves immediately when reduced motion is requested. Both tabs occupy one stable viewport-relative rail height; only their internal feed scrolls, so changing tabs never resizes the card.
- On phones, the page-share action opens an edge-anchored bottom sheet with a dimmed dismissible backdrop and safe-area padding. The share trigger remains a square 44px target and uses no filled hover, active, or expanded background state on mobile.
- Signed-in mobile headers keep the wallet amount visible directly beside the profile avatar while the larger Deposit Match action remains hidden.
- These refinements apply to both single-question and multi-question resolved Market context at desktop, responsive 768px, and mobile 390px widths.

## Verification

- Production Vinext build: pass.
- Clean exact-commit automated suite: 400 / 400 pass.
- Rendered UI coverage fails if the date-group outer border returns.
- Handoff coverage fails if the no-outer-stroke contract is removed.
- Rendered UI and handoff coverage fail if resolved result pills, persistent X-link underlines, or pre-resolution opinion history returns.
- Published browser inspection confirmed static result text at desktop and 390px without horizontal overflow, underline-free X links, and no resolved-state opinion-history disclosure on the release routes above.
- Unrelated local QA drafts were excluded from the implementation commit, build snapshot, and deployment.

## GitHub handoff status

- The implementation and documentation are committed locally and ready to push to the configured GitHub branch.
- No GitHub push or pull request is claimed by this record.
- The local branch is currently ahead of its remote tracking branch; pushing it will include the cumulative reviewed commits, not only the final caret change.
- Reviewers should compare the Phase 9 route against the earlier captured state: the only intended Transaction history visual change is removal of the date-group perimeter stroke; row separators remain.
- Reviewers should compare Phase 14 release 125 against release 124 for the mobile wallet amount beside the avatar. Release 124 remains the comparison boundary for corrected tab motion: only the underline slides, while panel content stays still. Release 123 remains the comparison boundary for removal of the resolved-state **Before resolution** disclosure and its historical opinion cards.

## Normative sources

- [Transaction history contract](./transaction-history.md)
- [Market context contract](./market-context.md)
- [Component specimen index](./component-index.md)
- [Acceptance and handoff](./acceptance-and-handoff.md)
- [Verification ledger](./evidence/verification-ledger.md)
