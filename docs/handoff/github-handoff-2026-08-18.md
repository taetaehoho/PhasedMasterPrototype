# GitHub handoff — 2026-08-18

This record is the current local handoff boundary for the `codex/transaction-history-review-20260816` branch. It supersedes the August 17 record for GitHub preparation only; prior dated handoffs remain immutable evidence of their own published Sites revisions.

## Candidate boundary

- Release branch: `codex/transaction-history-review-20260816`
- Tracked remote branch: `origin/codex/transaction-history-review-20260816`
- Current committed local anchor: `b996cb31` (`fix phase 10 launch gating and feed coverage`)
- Committed divergence at review: 11 local commits ahead of the tracked remote branch.
- Candidate worktree: 23 modified tracked files plus this new handoff record, including the product implementation, the public Portfolio embed, release tests, and the handoff contracts. No files are staged and this record does not claim a commit, push, merge, pull request, or `origin/main` update.
- Remote: `https://github.com/kia-xyz/PhasedMasterPrototype.git`

## Reconciled product and documentation changes

- The shared focus token is now defined as `--color-border-focus: #f5f7fa` in both token sources. The design note records the resolved decision, so keyboard focus is a documented shared contract rather than a component fallback.
- `npm run typecheck` is an explicit handoff check. The production build remains separate and must not be described as a TypeScript verification gate.
- The canonical `DEMO_PHASES` registry is checked against both the phase-coverage and route-state matrices, preventing a phase from being added to the prototype without a matching handoff row.
- Trending Markets removes ordinal labels, ranks only phase- and lifecycle-eligible records, treats an unresolved Search destination as a source error, and suppresses the rail when no eligible records remain.
- Search documents its keyboard and overlay contract at 1440px, 768px, and 390px: focus entry/return, scroll lock, focus containment, normal Tab behavior, active-descendant navigation, and recoverable empty states.
- Phase 10 Community Picks has documented three-viewport visual coverage for refresh behavior, identity/follow state, copy/reaction controls, and public-profile consistency.
- The embedded public Portfolio startup guard calls `portfolioPruneHiddenZeroOutcomeMetrics(document)` and protects against the retired helper that could prevent mobile profile startup.
- The mobile Portfolio detail contract omits previous/next controls and the X. It uses the supported drag-down gesture, backdrop, or Escape, and restores focus to the invoking control.
- External-provenance references in the design-system notes are no longer presented as repository-local files. Local docs retain only resolvable repository links.

## GitHub preflight checklist

- [x] Working tree inspected and scoped to the candidate release set.
- [x] Branch, tracking branch, remote URL, committed anchor, and ahead count recorded above.
- [x] `git diff --check` completed without whitespace errors.
- [x] Ignored-file check completed; local transfer archives are ignored through `/_to_delete/`.
- [x] Repository-local Markdown links and the 34-check handoff documentation suite pass.
- [x] Production build passed against this worktree (with the existing large-chunk warning).
- [ ] Full release suite is clean: the final 373-test run has **372 passed, 1 failed**. The reconciled Portfolio inventory now passes; the remaining server-render assertion receives the route-resolving client shell instead of the expected server-rendered navigation.
- [ ] `npm run typecheck` completed with 18 diagnostics in `app/page.tsx`, `db/index.ts`, and `worker/index.ts`; triage remains required before a release claim.
- [ ] Review the staged diff, commit the candidate, then push this branch and open a reviewed pull request to `main`.

## Handoff decision

The branch is documented and structurally prepared for a GitHub review. The production build passed, but it is **not yet ready to claim a release push**: a clean complete release suite, typecheck review, staging review, commit, and pull request remain required. Do not update this document to say those steps passed until they were run against the exact commit being submitted.
