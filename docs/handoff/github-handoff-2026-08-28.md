# GitHub preparation — 2026-08-28

This record prepares the current Community Picks changes for GitHub review. The cumulative candidate is published privately as Sites version **284**. It has **not** been pushed to GitHub, merged, or opened as a pull request.

## Published review links

- [Phase 12 Community Pick · five-reaction cap](https://longshot-sports-phase-20-appendix.kia1400.chatgpt.site/?phase=12&section=components&component=4&viewport=desktop&componentState=reaction-limit&release=284)
- [Phase 12 creator-fee notifications](https://longshot-sports-phase-20-appendix.kia1400.chatgpt.site/?phase=12&section=components&component=5&viewport=desktop&release=284)
- [Phase 9 Creator fee ledger row](https://longshot-sports-phase-20-appendix.kia1400.chatgpt.site/?phase=9&section=components&component=2&viewport=desktop&transactionRow=markets&release=284)
- [Phase 9 Creator fee transaction detail](https://longshot-sports-phase-20-appendix.kia1400.chatgpt.site/?phase=9&section=components&component=4&viewport=desktop&transactionDetail=creator-fee&release=284)

Sites release 279 remains the historical Aug 27 boundary. Version 283 first published the Aug 28 Community creator-fee and five-reaction-cap work; version 284 adds the reviewed notification voice, positive-green earned amount, grouped Tail and Fade examples, borderless Creator fee rows, and Earned status documented below.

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
- Creator notifications aggregate by **source creator + source entry + Tail/Fade action**. They identify whether the winners tailed or faded and name the source entry. Tail copy celebrates the assist; Fade copy uses “Your entry was wrong. At least … got it right.” Supporting copy retains the lead winner and total winning-entry count when grouped, repeated entries still count independently, no celebration emoji is used, and the earned fee renders in positive accent green.
- Creator fee ledger rows have no perimeter stroke and use **Earned**, never **Completed**. The Markets specimen visibly includes multiple people tailing one source entry and multiple people fading another; every qualifying winner remains a separate fee row.

### Community reaction cap

- The governed picker palette remains exactly six emojis: 🔥, 💀, 💯, 😂, 🚀, and 👍.
- A card may expose at most five active unique reaction types.
- When five unique types are visible, the plus-style **Add reaction** control and its picker are not rendered. The five existing chips remain operable.
- If the visible unique count drops below five, **Add reaction** returns.
- At 720px and below, five active chips plus Copy remain on one line without wrapping, clipping, or horizontal scrolling. The required compact review width remains 390px.

## Aug 28 documentation reconciliation

The current [handoff README](./README.md) orders all Aug 28 entries before the Aug 27 history and clearly separates the current version-284 publication from historical release 279; version 283 remains the first Community-fee publication. The Community changes above are normative in [Social scenarios](./social-scenarios.md), [Feature requirements](./feature-requirements.md), [Acceptance and handoff](./acceptance-and-handoff.md), and [Scope and sequencing](./scope-and-sequencing.md). Ledger behavior is normative in [Transaction history](./transaction-history.md), while [Component index](./component-index.md), [Phase coverage](./phase-coverage-matrix.md), the [component-state manifest](../component-state-manifest.md), and [Visual regression matrix](./visual-regression-matrix.md) describe the matching review surfaces.

The separate Aug 28 Phase 0 universal Accordion and Phase 13 per-market Rules update is already present on `main` and remains documented by its own current contracts. This Community candidate does not change that behavior. Historical dated handoffs remain evidence for their own review boundaries and do not override the current normative documents.

The consistency sweep corrected three material ambiguity risks:

- removed language that incorrectly treated temporary edits as a lasting disqualifier despite the implementation checking only the final submitted shape;
- made the notification aggregation key consistently explicit as source creator, source entry, and action; and
- separated the Aug 16 base Transaction-history publication evidence from the Aug 28 Creator fee extension and its current version-284 fixtures.

## Verification boundary

Before GitHub handoff, the candidate must pass:

- the production build;
- the focused Social registry and handoff-document tests;
- the rendered Phase 12 reaction audit at 1512px, 768px, and 390px against the candidate URL;
- documentation link and whitespace checks; and
- a final status review proving no unrelated generated or temporary files entered the candidate.

Passing source or documentation tests alone does not create visual evidence. Version 284 records the current Community states; release 279 remains historical evidence and must not be cited as proof of the Aug 28 creator-fee or reaction-cap behavior.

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
- Confirm notifications separate Tail from Fade and different source entries, aggregate only within one creator/source/action key, identify the action and source entry, and count winning entries rather than unique people.
- Activate five unique reactions and confirm Add reaction is absent while all five chips remain usable; remove the last count from one type and confirm Add reaction returns.
- At 390px, confirm five chips plus Copy stay on one line without clipping, wrapping, or horizontal overflow.

## GitHub boundary

- Target branch: `main` through a reviewed, non-force push or pull-request workflow chosen by the repository owner.
- Refresh the authenticated remote immediately before push and stop if it contains work not represented by the local remote-tracking state.
- The candidate is committed locally and published privately as Sites version 284. This handoff performs no GitHub push, pull request, or merge.
