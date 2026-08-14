# Friday published handoff — 2026-08-14

## Current release boundary

The cumulative Longshot prototype is merged locally, validated, and published to the existing owner-only Sites project:

- Live prototype: <https://longshot-sports-markets.kia1400.chatgpt.site/>
- Private Sites version: **461**
- Published application/source commit: `fed3a654`
- Advanced Search preparation commit: `590b23a0`
- Community Picks merge commit: `c11e2807`
- NFL + Recent Winners release commit: `71852142`

The published source contains the cumulative NFL, Recent Winners, Following profiles and Community Picks, and Advanced Search work. The existing hosting identity is preserved. GitHub `origin/main` is not updated because this environment has no GitHub authentication; this handoff records the local/published boundary and does not claim a GitHub push.

## Cumulative product contract

### NFL and Portfolio

- Phase 6 remains **Ready for handoff** and is the latest source of truth for NFL Portfolio fixtures, labels, market assignments, operational outcomes, and live-Combo composition.
- Phase 0 mirrors the authoritative Phase 6 NFL catalog. Its named supplemental regression fixtures remain separate and do not redefine Phase 6.
- The protected Portfolio baseline remains **92 live scenarios**: 67 retained protected originals after approved retirement `PORT-D007`, plus 25 documented additions. The immutable original-68 protection snapshot remains intact.

### Recent Winners

- One shared Winner card system covers launched market categories and supported contest formats.
- Markets remains market-only. Home may include one representative contest winner.
- Sports, Mentions, Crypto, and Culture retain their category-specific evidence; the detail modal opens only when hidden picks exist.

### Following profiles and Community Picks

- Public profiles, follower/following dialogs, shared Follow/Following controls, and Community Picks ship as one Phase 10 social increment.
- The Home feed shows the four most recent mixed-domain cards. Entries longer than three picks open the shared winner-style detail modal.
- Crypto demonstrates distinct single-asset and multi-asset entries using the supplied BTC, ETH, and SOL artwork. Mention and Culture cards keep their domain-specific context.
- The corrected reaction-add control sizing is retained.

### Search and Advanced Search

- Search continues to use the canonical registry and generated coverage audit; aliases resolve to one parent result without inventing duplicate entities.
- Unavailable players do not expose active prop inventory. Injury status sits in the player identity subheader, and the dead-end prop state can recommend up to three available players from the next matchup.
- Player recommendations reuse team identity bubbles, show team/position context, and can open the selected player destination.
- Player matchup metadata stays concise, while exact historical market and contest matches remain findable but non-actionable when settled.

## Verification

- Production build: **Pass**
- Complete seven-file release suite: **346 tests passed, 0 failed**
- Hosting identity check: **Pass**
- Documentation links and protected Portfolio documentation checks: rerun with this handoff update before publication
- Browser visual QA: not newly performed for this documentation-only reconciliation; existing pending visual and assistive-technology rows remain pending

## Engineering status

The release status remains intentionally narrower than “published”:

- **Complete:** Phases 1, 2, 5, and 8
- **Ready for handoff:** Phases 3, 4, and 6
- **WIP:** Phase 0, Phase 7, and Phases 9–17

Publishing Recent Winners, Community Picks, and Advanced Search does not silently promote Phases 7, 10, or 13 to Ready for handoff. Their remaining manual visual/accessibility evidence stays governed by the verification ledger and phase coverage matrix.

## GitHub handoff

The local `main` branch contains the published release. A future authenticated handoff should fetch and inspect the remote, then push the exact local `main` only after confirming no new remote work needs reconciliation. This document does not perform or claim that push.
