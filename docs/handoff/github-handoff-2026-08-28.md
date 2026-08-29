# GitHub preparation — 2026-08-28

This record prepares the current Community Picks changes for GitHub review. The cumulative candidate is published privately as Sites version **286**. It has **not** been pushed to GitHub, merged, or opened as a pull request.

## Published review links

- [Phase 12 Community Pick · five-reaction cap](https://longshot-sports-phase-20-appendix.kia1400.chatgpt.site/?phase=12&section=components&component=4&viewport=desktop&componentState=reaction-limit&release=286)
- [Phase 12 creator-fee notifications](https://longshot-sports-phase-20-appendix.kia1400.chatgpt.site/?phase=12&section=components&component=5&viewport=desktop&release=286)
- [Phase 9 Creator fee ledger row](https://longshot-sports-phase-20-appendix.kia1400.chatgpt.site/?phase=9&section=components&component=2&viewport=desktop&transactionRow=markets&release=286)
- [Phase 9 Creator fee transaction detail](https://longshot-sports-phase-20-appendix.kia1400.chatgpt.site/?phase=9&section=components&component=4&viewport=desktop&transactionDetail=creator-fee&release=286)

Sites release 279 remains the historical Aug 27 boundary. Version 283 first published the Aug 28 Community creator-fee and five-reaction-cap work; version 284 added the first reviewed notification voice, positive-green earned amount, grouped Tail and Fade examples, borderless Creator fee rows, and Earned status. Version 285 replaced the generic Creator fee stack with the exact [Hands Clapping mark from the Figma icon library](https://www.figma.com/design/2UNbKSSmp2J1d4LZy6k81g/Icon-Library?node-id=1-6893&t=a0UB6tNTJMphLL0c-1), added single Tail and single Fade documentation examples, and adopted the **Display Name + N others** notification voice. Version 286 preserves that mark without stretching, removes the source-entry title from visible notification copy, and makes each creator-fee notification open the relevant entry details in the creator's own Portfolio.

Product discussion: [Aug 28 Community updates in Slack](https://longshotlabsworkspace.slack.com/archives/C0AQJ5NGU1G/p1787949153488299).

## Candidate scope

### Community Pick creator fees

- Attribution begins only from the explicit **Tail** or **Fade** action on exactly one Community Pick entry. Manually rebuilding the same picks does not create a source reference.
- The wager may change. Attribution belongs to the submitted picks: Tail contains every source pick exactly once on the same side, while Fade contains every source pick exactly once on its canonical opposite side.
- A submitted entry is ineligible when it adds, removes, replaces, or duplicates a source pick; includes an independently selected pick; or combines more than one Community Pick source.
- The current implementation evaluates the final submitted pick/source relationship. It does not persist temporary pre-submission mutation history, so this record intentionally does not treat an earlier edit as a lasting disqualifier after the final submitted shape returns to an exact one-source Tail or Fade.
- Copying and submission do not create a fee or notification. Settlement must produce positive profit. Loss, break-even, full void/refund, or any other non-profit result creates neither; a partial void uses the same positive-profit gate.
- Every qualifying settlement deducts **2.5% of gross winner payout** from that winner's payout. The source creator receives one separate positive **Creator fee** row under the Markets filter in Transaction history.
- Every qualifying derived entry creates its own creator-ledger row, including repeated winning entries from the same person. Settlement side effects are idempotent by derived-entry ID so a retry cannot charge or credit twice.
- Creator notifications aggregate by **source creator + source entry + Tail/Fade action**. Visible copy identifies whether the winners tailed or faded but omits the source-entry title. A group says **Display Name + N others tailed/faded your entry and won**; a single drops the additional-people clause. The displayed additional-people count is unique, while repeated winning entries still count independently toward the fee. Tail body copy says only **Here’s $X.XX on top of your original winnings**; Fade says only **Here’s $X.XX for your trouble**. Activating the notification navigates to the creator's own Portfolio and opens the relevant source-entry details as a side panel on larger viewports or a bottom sheet on smaller viewports. The documentation renders grouped and single Tail/Fade examples, no winner is called a leader, no celebration emoji is used, and the fee renders in positive accent green.
- Creator fee ledger rows have no perimeter stroke, use the exact Figma **Hands Clapping** mark, and use **Earned**, never **Completed**. Ordinary market entry and winnings rows retain the stacked mark. The Markets specimen visibly includes multiple people tailing one source entry and multiple people fading another; every qualifying winner remains a separate fee row.

### Community reaction cap

- The governed picker palette remains exactly six emojis: 🔥, 💀, 💯, 😂, 🚀, and 👍.
- A card may expose at most five active unique reaction types.
- When five unique types are visible, the plus-style **Add reaction** control and its picker are not rendered. The five existing chips remain operable.
- If the visible unique count drops below five, **Add reaction** returns.
- At 720px and below, five active chips plus Copy remain on one line without wrapping, clipping, or horizontal scrolling. The required compact review width remains 390px.

## Aug 28 documentation reconciliation

The current [handoff README](./README.md) orders all Aug 28 entries before the Aug 27 history and clearly separates the current version-286 publication from historical release 279; version 283 remains the first Community-fee publication. The Community changes above are normative in [Social scenarios](./social-scenarios.md), [Feature requirements](./feature-requirements.md), [Acceptance and handoff](./acceptance-and-handoff.md), and [Scope and sequencing](./scope-and-sequencing.md). Ledger behavior is normative in [Transaction history](./transaction-history.md), while [Component index](./component-index.md), [Phase coverage](./phase-coverage-matrix.md), the [component-state manifest](../component-state-manifest.md), and [Visual regression matrix](./visual-regression-matrix.md) describe the matching review surfaces.

The separate Aug 28 Phase 0 universal Accordion and Phase 13 per-market Rules update is already present on `main` and remains documented by its own current contracts. Its current simplified composition begins directly with one sentence-case accordion per market, removes the shared introductory policy section and visible group label, uses the darker raised surface rather than the lighter subtle surface with no strokes/dividers, gives summaries `font-weight: 400`, switches them to 12px / 16px at 720px and below while retaining 44px targets, clamps long visible questions to two lines while preserving complete accessible names and expanded rules, keeps the Qualifying source line flat on the full-width accordion body with a 74×20px Longshot logo on desktop/tablet and a 60×16px version at 720px and below pinned to the right edge instead of a floating or text wordmark, and removes the redundant common Resolution source after the accordions. On phone, Info supplies the section container, so the rules renderer also removes its own outer fill, radius, and padding and places the accordion cards directly in the selected tab. This Community candidate does not otherwise change that behavior. Historical dated handoffs remain evidence for their own review boundaries and do not override the current normative documents.

The consistency sweep corrected three material ambiguity risks:

- removed language that incorrectly treated temporary edits as a lasting disqualifier despite the implementation checking only the final submitted shape;
- made the notification aggregation key consistently explicit as source creator, source entry, and action; and
- separated the Aug 16 base Transaction-history publication evidence from the Aug 28 Creator fee extension and its current version-286 fixtures.

## Verification boundary

Before GitHub handoff, the candidate must pass:

- the production build;
- the focused Social registry and handoff-document tests;
- the rendered Phase 12 reaction audit at 1512px, 768px, and 390px against the candidate URL;
- documentation link and whitespace checks; and
- a final status review proving no unrelated generated or temporary files entered the candidate.

Passing source or documentation tests alone does not create visual evidence. Version 286 records the current Community states; release 279 remains historical evidence and must not be cited as proof of the Aug 28 creator-fee or reaction-cap behavior.

Documentation-only preparation evidence recorded on Aug 28:

- `pnpm test:docs`: **39 passed, 0 failed**;
- `git diff --check -- docs`: **passed**; and
- the repository-wide docs sweep found no remaining three-reaction-cap or mutation-history lockout language in current documentation.

## Reviewer checklist

- Tail one source entry, change only the wager, and confirm exact same-side picks still qualify after positive-profit settlement.
- Fade one source entry and confirm every pick uses its canonical opposite exactly once.
- Confirm an added, removed, replaced, duplicated, independent, or second-source pick in the submitted entry prevents both fee and notification.
- Confirm copy, submit, loss, break-even, full refund/void, and other non-profit settlement create no creator event; confirm a profitable partial-void settlement follows the positive-profit rule.
- Reconcile a qualifying creator fee to exactly 2.5% of gross winner payout and to the matching winner net deduction.
- Confirm every winning derived entry creates its own Creator fee Markets row, including repeat entries from one person.
- Confirm notifications separate Tail from Fade and different source entries, aggregate only within one creator/source/action key, identify the action while omitting the source-entry title from visible copy, use unique people for the displayed `+ N others`, and still count every qualifying winning entry independently for fee accounting. Activate each notification and confirm the creator's own Portfolio opens with the relevant source-entry details expanded as a side panel on larger viewports or a bottom sheet on smaller viewports.
- Activate five unique reactions and confirm Add reaction is absent while all five chips remain usable; remove the last count from one type and confirm Add reaction returns.
- At 390px, confirm five chips plus Copy stay on one line without clipping, wrapping, or horizontal overflow.

## GitHub boundary

- Target branch: `main` through a reviewed, non-force push or pull-request workflow chosen by the repository owner.
- Refresh the authenticated remote immediately before push and stop if it contains work not represented by the local remote-tracking state.
- The candidate is committed locally and published privately as Sites version 286. This handoff performs no GitHub push, pull request, or merge.
