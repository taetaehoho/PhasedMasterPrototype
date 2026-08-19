# GitHub handoff — 2026-08-19

This is the current GitHub-preparation record for `codex/transaction-history-review-20260816`. Earlier dated handoffs remain historical evidence for their own revisions.

## Candidate boundary

- Verified product boundary: `09a8e5e5` (`Gate Culture category chips to Search`)
- Published source-equivalent boundary: `b6834c28` (`Retry Sites package handoff`), an empty retry marker above the verified product commit
- Tracking branch: `origin/codex/transaction-history-review-20260816`
- Divergence after this handoff commit: 21 local commits ahead of the tracked branch
- Remote: `https://github.com/kia-xyz/PhasedMasterPrototype.git`
- Current private Sites revision: version 694
- Published prototype: https://longshot-sports-markets.kia1400.chatgpt.site/?phase=10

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

## Verification

- [x] Working tree reviewed and scoped before this handoff update.
- [x] `git diff --check` passed.
- [x] Production build passed; the existing large-chunk warning remains informational.
- [x] Full release suite passed: **382 tests passed, 0 failed**.
- [x] The exact verified application was published privately as Sites version 694.
- [x] GitHub remote and tracking branch are configured.
- [ ] The 21 local commits have not been pushed to GitHub.
- [ ] No pull request has been opened.

## Handoff decision

The branch is cleanly committed and prepared for GitHub review. Pushing the branch or opening a pull request remains a separate explicit action.
