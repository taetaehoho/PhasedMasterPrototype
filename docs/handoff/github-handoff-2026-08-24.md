# Phase 9 Transaction history GitHub preparation — 2026-08-24

This record packages the Transaction history date-group correction for GitHub review. It documents a GitHub-ready local commit; it does not claim that a GitHub branch or pull request has been created.

## Correction boundary

- **Sites version:** 112
- **Published implementation commit:** `21249095f123696d432e29e67ab65e0459de7881`
- **Review route:** [Phase 9 Transaction history](https://longshot-sports-phase-20-appendix.kia1400.chatgpt.site/?phase=9&release=112)
- **Documentation follow-up:** commit containing this handoff

## Design clarification

- Transaction date groups use the raised surface without an outer stroke.
- The perimeter stroke visible in the earlier prototype was unintentional. It was never an approved design-system treatment and should not be reproduced in implementation or design files.
- The internal divider between adjacent ledger rows remains intentional. It preserves scanability without outlining the whole date group.
- Rounded group corners and clipping remain unchanged.

## Verification

- Production Vinext build: pass.
- Clean exact-commit automated suite: 397 / 397 pass.
- Rendered UI coverage fails if the date-group outer border returns.
- Handoff coverage fails if the no-outer-stroke contract is removed.
- Unrelated local QA drafts were excluded from the implementation commit, build snapshot, and deployment.

## GitHub handoff status

- The implementation and documentation are committed locally and ready to push to the configured GitHub branch.
- No GitHub push or pull request is claimed by this record.
- Reviewers should compare the Phase 9 route above against the earlier captured state: the only intended visual change is removal of the date-group perimeter stroke; row separators remain.

## Normative sources

- [Transaction history contract](./transaction-history.md)
- [Component specimen index](./component-index.md)
- [Acceptance and handoff](./acceptance-and-handoff.md)
- [Verification ledger](./evidence/verification-ledger.md)
