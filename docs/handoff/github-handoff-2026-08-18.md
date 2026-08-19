# GitHub handoff — 2026-08-18

This is the current GitHub-preparation record for `codex/transaction-history-review-20260816`. Earlier dated handoffs remain historical evidence for their own revisions.

## Candidate boundary

- Verified implementation commit: `2f6daf29` (`Reconcile portfolio handoff checks`)
- Tracking branch: `origin/codex/transaction-history-review-20260816`
- Divergence at verification: 36 local commits ahead of the tracked branch
- Remote: `https://github.com/kia-xyz/PhasedMasterPrototype.git`
- Current published Sites revision: version 671 from `adbf2280`
- Published prototype: https://longshot-sports-markets.kia1400.chatgpt.site
- Aug 18 component review: https://longshot-sports-markets.kia1400.chatgpt.site/?phase=4&section=components&component=2&viewport=desktop&componentState=default

## Included final reconciliation

- The Aug 18 long-label selector rule remains additive in the component documentation: strings over 28 characters use one full-width selector per row, and long-label previews show at most two selectors before the remaining-count treatment.
- The WNBA specimen uses the Sports tag and basketball icon.
- Resolved Portfolio rows place real metrics on stable semantic rails: Picks, Multiplier, Amount, and terminal Won/Refunded values align without fake placeholders or em dashes.
- Portfolio card checks now enforce the approved factual subheaders that omit `Lost`.
- The protected Portfolio documentation snapshot is reconciled to the intentional Aug 18 documentation additions.

## Verification

- [x] Working tree reviewed and scoped.
- [x] `git diff --check` passed.
- [x] Production build passed; the existing large-chunk warning remains informational.
- [x] Portfolio conservation and handoff documentation checks pass.
- [x] Full release suite completed: **372 of 373 tests passed**.
- [ ] One known server-render assertion still fails because the build returns the route-resolving client shell instead of server-rendered primary navigation.
- [ ] Typecheck still reports **18 existing diagnostics** in `app/page.tsx`, `db/index.ts`, and `worker/index.ts`.
- [ ] This branch has not been pushed and no pull request has been opened.

## Handoff decision

The branch is cleanly committed and prepared for GitHub review, with the two known verification exceptions recorded above. Pushing the branch or opening a pull request remains a separate explicit action.
