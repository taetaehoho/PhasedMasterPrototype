# GitHub handoff — 2026-08-19

> Historical snapshot: counts, phase ownership, and verification results in this file describe the repository state reviewed on August 19. Use the current phase contracts, audit manifests, and evidence ledgers for present requirements and status.

This is the GitHub-preparation record for `codex/transaction-history-review-20260816`. Earlier dated handoffs remain historical evidence for their own revisions.

## Candidate boundary

- Verified application boundary: `ae4d2a29` (`Preserve combos in market activity`)
- Tracking branch: `origin/codex/transaction-history-review-20260816`
- Remote: `https://github.com/kia-xyz/PhasedMasterPrototype.git`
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
- The market model's singular `mention` domain is normalized at the Social boundary, so Mentions entries participate in eligibility, ranking, diversity, and replacement instead of silently disappearing.
- Public-profile follower totals use one relationship-aware calculation in both the profile header and Followers dialog.
- Followers and Following use one roving tab stop, Left/Right and Home/End navigation, explicit tab-to-panel relationships, and a truthful visible-versus-total list label.
- The Phase 10 contract now separates resolved product behavior from production integration: authoritative Social APIs, persistence rollback, pagination, stable IDs, and live market-driven revalidation are engineering wiring, not open product decisions.
- Phase 10 profile review now includes URL-backed **Linked X** and **No linked X** states. Linked profiles expose a 32px visible X tile inside the shared 44px target in the identity row; unlinked profiles reserve no space.
- Culture-card category/topic chips stay hidden through Phase 10 and first appear with Search foundation in Phase 11.
- Phase 13 introduces a public, market-specific Culture and Mentions prediction feed immediately above Chat on market detail pages.
- Activity preserves the authored public entry shape: singles show one outcome/side, while combos show their derived pick count and multiplier plus every outcome/side inline, following the existing Crypto activity contract without exposing private stake or payout information.
- The new phase opens directly on a Culture market for review; NHL, NBA, Advanced search, Popular players, Your updates, and the final audit move to Phases 14–19 without leaking future inventory backward.
- Search intentionally keeps the same inventory in Phase 13, then adds NHL in Phase 14 and NBA in Phase 15.
- Culture outcome rows render imagery only when each outcome has distinct supplied artwork, such as the film posters. Event-level identity art remains in discovery and the detail header, so the Moderna logo is not repeated beside every outcome.
- Mobile underline tabs use one compact system across Portfolio and shared market surfaces: 14px/20px labels, equal flexible columns, a 44px interaction target, one baseline, and one 2px selected underline.
- Activity selection rows vertically center every Yes/No chip against its contract label for both singles and combo legs.
- Activity display names stack above action summaries so narrow-panel wrapping does not orphan a final summary word.
- Portfolio All / Contests / Markets now uses the universal sliding selected pill, including the reduced-motion fallback, instead of crossfading independent button fills.
- Mobile Portfolio Record removes the redundant outer analytics card and presents its chart and metric tiles directly in the tabpanel.

## Verification

- [x] Working tree reviewed and scoped before this handoff update.
- [x] `git diff --check` passed.
- [x] Production build passed; the existing large-chunk warning remains informational.
- [x] Full release suite passed: **385 tests passed, 0 failed**.
- [x] Desktop, responsive 768px, and mobile 390px browser review passed for feed diversity/ranking, profile routing, follower totals, tab keyboard behavior, connection-list scroll completion, modal focus entry/trap/return, and horizontal overflow.
- [x] The long-string Moderna Activity feed was reviewed with one 3-pick combo, one single, and one 2-pick combo at desktop and 390px; every selection remained inline and horizontal overflow stayed at zero.
- [x] The verified application boundary is committed at `ae4d2a29`.
- [x] GitHub remote and tracking branch are configured.
- [ ] The local commits represented by this final handoff boundary have not been pushed to GitHub.
- [ ] No pull request has been opened.

## Handoff decision

Phase 10 is **Ready for engineering handoff**. The product behavior, responsive ownership, state coverage, accessibility contract, and integration boundary are resolved. Saved visual-regression artifacts and named assistive-technology runs remain downstream release evidence; production APIs, persistence, pagination, and live-market wiring remain implementation work. Pushing the branch or opening a pull request remains a separate explicit action.
