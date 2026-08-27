# Thursday GitHub handoff — 2026-08-13

> Historical snapshot: counts, phase ownership, and verification results in this file describe the repository state reviewed on August 13. Use the current phase contracts, audit manifests, and evidence ledgers for present requirements and status.

## Candidate status

The last published private candidate remains version **371** on the owner-only Sites project at <https://longshot-sports-markets.kia1400.chatgpt.site/>, anchored historically at `3320e08` (`Complete mentions and culture entry coverage`). The current local GitHub candidate is a later cumulative successor based on `2a4ebb7` (`Cap featured topics on markets lobby`) plus the Social/navigation/Search reconciliation documented below. It has not been republished.

This document prepares the current branch for GitHub; it does **not** push it. Before the final preparation commit, local `main` is **96 commits ahead of the recorded `origin/main`**; the final documented candidate will therefore be 97 commits ahead if the remote does not move. A fresh `git fetch origin --prune` was attempted on August 13 but the shell had no GitHub credentials (`could not read Username`), so the recorded remote-tracking state could not be refreshed. Complete the final fetch and fast-forward check in the authenticated GitHub client before pushing. The Sites source repository used for private deployment is separate from the GitHub `origin`.

The August 12 handoff remains a historical record of the earlier version 306 candidate. This file supersedes it as the current GitHub handoff.

## Unpublished working-tree refresh

The working tree after the version 371 candidate contains an additional reviewed UI reconciliation. It is intentionally documented here without changing the published-version claim above:

- Community Picks includes supported Sports, Crypto, Mentions, and Culture entries. Pick rows use compact customer copy, domain-specific marks, one multiplier, and the existing three-pick disclosure boundary.
- The Phase 6–12 desktop Markets parent/category group is surrounded by hairlines. Phase 12 retains the group on the primary row and lets Search shrink at constrained desktop widths instead of wrapping the header.
- Standard Search result rows omit redundant entity-kind tails such as `League`, `Topic`, `Contest`, `Event`, and `Player`; meaningful non-open lifecycle states remain visible.
- Basketball Daily Roster uses a basketball glyph and `Open • Tonight’s five-player slate`, avoiding both the irregular masked badge and repeated `Roster` copy.
- Player result metadata treats injury status and market inventory separately. A healthy player with zero playable markets reads **No open options**; playable rows report their open-option count. Questionable and Out rows show only the warning-color status and expose no active player markets.
- Phase 13 Demo Controls expose runnable example queries for player, team ambiguity, aggregate concept, profile, and contest results. Selecting one opens Search with that query and collapses the controls.

This refresh is not committed, pushed, or published by this documentation update. The version 371 verification record below remains historical evidence for that published candidate.

| Working-tree gate | Result |
| --- | --- |
| Complete source, handoff, Search, Portfolio, Entries, Slip, and wallet parity suite | Pass — **319 tests**, 0 failures |
| Handoff documentation contract alone | Pass — **26 tests**, 0 failures |
| Typography scale | Pass — 120 active source files |
| Patch whitespace | Pass — `git diff --check` |
| Production build | Pass — all five Vinext build environments completed; existing large-chunk advisory remains non-blocking |
| Private deployment | Not republished for this working-tree refresh |

The governed Portfolio documentation digests were refreshed only after reconciling the affected canonical requirements and their implemented/tested behavior. This preserves the conservation tripwire at the new documented boundary.

## Current handoff scope

The cumulative Slip, My Entries, Search, Pick back up, Portfolio, and handoff documentation remain one release candidate because they share implementation, fixtures, registries, and conservation tests. Do not split the Portfolio refinements away from their in-context components or executable documentation checks.

Portfolio remains a six-category review surface. **Mentions** and **Culture / general** are the only categories marked **Ready for handoff**; Sports, Crypto, Contests, and Streaks remain **WIP**. No protected scenario or documented state was retired as part of the compactness work.

Phase 5 · Home Lobby is marked **Complete** in the master prototype and phase coverage documentation.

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
- Combo titles identify the matchup or topic and never embed the selection count; the Picks metric or supporting metadata is the canonical count across Sports, Mentions, and Culture.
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

## My Entries completion after the Portfolio review

- Mentions and Culture now document and render full-entry voids with a stake refund.
- Mentions multi-selection and Culture multi-outcome entries additionally document a one-selection void while preserving all valid selections and recalculating from only those valid selections.
- Single-selection and binary controls cannot enter the partial-void state; legacy or incompatible URLs normalize to full void.
- The documentation specimens use the same `MentionEntryCard` and `MarketEntryCard` implementations as their in-context event pages, preventing a documentation-only fork.
- The executable Entries registry contains **267** valid scenarios and retains canonical routing for the existing states.

## Verification record

The current candidate was checked after the `3320e08` application anchor and this handoff refresh:

| Gate | Result |
| --- | --- |
| Complete repository test suite | Pass — **291 tests**, 0 failures |
| Production build | Pass — all five Vinext build environments completed |
| Patch whitespace | Pass — `git diff --check` |
| Focused Entries and handoff contract suite | Pass — **32 tests**, 0 failures |
| Private Sites deployment | Version **371** published successfully at the owner-only URL above; this documentation-only refresh does not change the rendered prototype |

The production build retains the existing non-blocking large-chunk advisory. The owner-only hosted route may require an authenticated browser session; this does not change the source/version parity above.

## GitHub preflight

Immediately before pushing from an authenticated environment:

1. `git fetch origin --prune`
2. `git log --left-right --graph --oneline origin/main...HEAD`
3. `git merge-base --is-ancestor origin/main HEAD`
4. Confirm the 291-test suite, production build, and `git diff --check` still pass if reconciliation changes the tree.
5. Push only as a normal fast-forward: `git push origin main`.

Do not force-push. If `origin/main` moved, reconcile its commits without dropping the Portfolio registries, conservation baselines, handoff documents, or in-context component updates.
