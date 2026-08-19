# GitHub handoff — 2026-08-19

This is the current GitHub-preparation record for `codex/transaction-history-review-20260816`. Earlier dated handoffs remain historical evidence for their own revisions.

## Candidate boundary

- Verified and published product boundary: `37aee4d5` (`Add culture and mentions prediction activity phase`)
- Tracking branch: `origin/codex/transaction-history-review-20260816`
- Divergence after this handoff commit: 2 local commits ahead of the tracked branch
- Remote: `https://github.com/kia-xyz/PhasedMasterPrototype.git`
- Current private Sites revision: version 695
- Published prototype: https://longshot-sports-markets.kia1400.chatgpt.site/?phase=13

## Included updates

- Mobile Community cards hide Follow actions, compact player-prop names, and retain the shared card anatomy.
- Mobile navigation aligns its menu and brand marks, groups All markets correctly, and includes the complete mobile market hierarchy.
- The mobile holdings view stays within the viewport and exposes Active, Resolved, and Record as three tabs.
- Crypto Community entries use a complete BTC, ETH, and SOL multi-asset window rather than an invalid two-asset combination.
- Component-review navigation no longer collides with the reviewed content.
- Social connections are a dedicated documented scenario with zero-count variants, aligned dialog controls, unclipped scrolling, and complete focus entry, containment, dismissal, and return behavior.
- Every named Social profile owns independent Followers and Following fixtures; generated fallbacks stay deterministic and distinct, visible list counts are truthful, and the reaction set is governed.
- Community Picks stable-ranks eligible entries from followed profiles first while preserving Sports, Crypto, Mentions, and Culture discovery.
- Culture-card category/topic chips stay hidden through Phase 10 and first appear with Search foundation in Phase 11.
- Phase 13 introduces a public, market-specific Culture and Mentions prediction feed immediately above Chat on market detail pages.
- Activity rows identify who predicted which outcome and side while omitting private stake and payout information.
- The new phase opens directly on a Culture market for review; NHL, NBA, Advanced search, Popular players, Your updates, and the final audit move to Phases 14–19 without leaking future inventory backward.
- Search intentionally keeps the same inventory in Phase 13, then adds NHL in Phase 14 and NBA in Phase 15.

## Verification

- [x] Working tree reviewed and scoped before this handoff update.
- [x] `git diff --check` passed.
- [x] Production build passed; the existing large-chunk warning remains informational.
- [x] Full release suite passed: **383 tests passed, 0 failed**.
- [x] The exact verified application commit `37aee4d5` was published privately as Sites version 695.
- [x] GitHub remote and tracking branch are configured.
- [ ] The 2 local commits represented by this final handoff boundary have not been pushed to GitHub.
- [ ] No pull request has been opened.

## Handoff decision

The branch is cleanly committed and prepared for GitHub review. Pushing the branch or opening a pull request remains a separate explicit action.
