# Thursday GitHub handoff — 2026-08-13

## Candidate status

The latest master prototype is implemented, locally committed, verified, and published to the existing owner-only Sites project. The application/source anchor is `c83d836` (`Hide option chips on mobile portfolio cards`), published as private Sites version **350** at <https://longshot-sports-markets.kia1400.chatgpt.site/>. The documentation-preparation commit containing this file follows that application anchor and is the final local GitHub candidate tip; it changes handoff evidence and conservation coverage only.

This document prepares the current branch for GitHub; it does **not** push it. Before the documentation-preparation commit, local `main` was clean and **44 commits ahead of the recorded `origin/main`** (`2213559`); the final documented candidate is therefore 45 commits ahead. The Sites source repository used for private deployment is separate from the GitHub `origin`.

The August 12 handoff remains a historical record of the earlier version 306 candidate. This file supersedes it as the current GitHub handoff.

## Current handoff scope

The cumulative Slip, My Entries, Search, Pick back up, Portfolio, and handoff documentation remain one release candidate because they share implementation, fixtures, registries, and conservation tests. Do not split the Portfolio refinements away from their in-context components or executable documentation checks.

Portfolio remains a six-category review surface. **Mentions** and **Culture / general** are the only categories marked **Ready for handoff**; Sports, Crypto, Contests, and Streaks remain **WIP**. No protected scenario or documented state was retired as part of the compactness work.

## Portfolio rules finalized after the August 12 handoff

### Documentation layout

- Removed the rendered coverage matrix, entry-state directory, scenario finder, terminology glossary, and helper labels. Registry and conservation checks continue to enforce coverage without duplicating the review UI.
- The category controls are wider and more compact, with selected states visually explicit and incompatible controls prevented.
- Desktop evidence fills the available review width. Mobile documentation pairs the 390px Portfolio card and bottom sheet side by side, and the sheet is fully visible rather than clipped.
- Documentation headers remain visually separated from their in-context specimens.

### Mentions composition and lifecycle

- Single selection is exactly one pick and does not show a count control. Multiple selections expose only counts 2–9.
- The redundant Active/Scheduled distinction was consolidated into the documented pre-call lifecycle.
- Scheduled and live multi-selection details retain the submitted options. Resolved multi-selection states also retain every submitted option and identify the incorrect or voided selection.
- Live examples include both confirmed and incorrect selections where the state requires them.
- A one-selection void is a full refunded entry. A partial void removes the uncertifiable selection, preserves it visibly with the warning-yellow void icon, and evaluates the remaining valid selections.

### Card and detail presentation

- Single-selection identity is carried by the main title/subtitle; it does not repeat the option in a separate chip row.
- Desktop multi-selection cards show submitted option chips. Collapsed mobile cards never show option chips; the mobile bottom sheet remains the source for full selection detail.
- Mobile status chips occupy the top-right corner. Outcome icons are vertically centered with their labels.
- Lost entries show the miss icon on the incorrect selection. Voided selections use the supplied Figma void icon in warning yellow.
- Scheduled dates stay on one line and use compact date/time formatting without a bullet between date and time.
- Customer-facing titles use **Ulta earnings call**, not “terms.”
- Cards avoid redundant state or settlement metrics. A `$0` return is omitted; a full void uses **Refunded**; a partial-void win uses **Won**. Refund or result labels are not repeated in both subtitle and metric.
- Fully voided details omit unnecessary actions and repetitive explanations. Partial-void details do not expose internal “recalculated” language or repeat repricing prose.

## State and financial invariants

- Full void: amount and refund match; profit is zero; customer-facing label is **Refunded**.
- Partial void: the voided selection remains visible, valid selections determine the result, and a winning entry is labelled **Won** rather than Returned or Recalculated.
- Lost: the incorrect selection is visible and carries the miss icon; no `$0 Returned` column is rendered.
- Pending: settlement status is expressed once, not duplicated in both subtitle and a metric column.
- Mobile card: summary only. Submitted option chips belong in the bottom sheet.
- Desktop card: multi-selection options may be shown inline when space allows.

## Verification record

The current candidate was checked at `c83d836`:

| Gate | Result |
| --- | --- |
| Focused rendered Portfolio, registry, and handoff suite at the application anchor | Pass — **259 tests**, 0 failures |
| Focused suite after current handoff and conservation-ledger update | Pass — **260 tests**, 0 failures |
| Production build | Pass — all five Vinext build environments completed |
| Patch whitespace | Pass — `git diff --check` |
| Private Sites deployment | Pass — version **350** from `c83d8362b0b22c82f687a127dbd6e0e172f9febc` |

The production build retains the existing non-blocking large-chunk advisory. The owner-only hosted route may require an authenticated browser session; this does not change the source/version parity above.

## GitHub preflight

Immediately before pushing from an authenticated environment:

1. `git fetch origin --prune`
2. `git log --left-right --graph --oneline origin/main...HEAD`
3. `git merge-base --is-ancestor origin/main HEAD`
4. Confirm the focused 259-test suite, production build, and `git diff --check` still pass if reconciliation changes the tree.
5. Push only as a normal fast-forward: `git push origin main`.

Do not force-push. If `origin/main` moved, reconcile its commits without dropping the Portfolio registries, conservation baselines, handoff documents, or in-context component updates.
