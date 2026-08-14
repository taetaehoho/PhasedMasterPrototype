# Wednesday GitHub handoff — 2026-08-12

## Status at a glance

The cumulative Wednesday master prototype is implemented, locally committed, verified, and deployed to the existing owner-only Sites project. The validated application/source anchor is `521e800` (`Finalize Culture and Mentions portfolio handoff`), published as private Sites version **306** at <https://longshot-sports-markets.kia1400.chatgpt.site/>.

**Nothing in this candidate has been pushed to GitHub.** The Sites source repository is a separate private deployment remote and is not the GitHub `origin`.

The local `main` branch is based on the recorded `origin/main` snapshot `11021cd` and contains the cumulative Wednesday commit sequence above it. An authenticated `git fetch origin --prune` could not be completed in the preparation environment because GitHub credentials are unavailable, so remote freshness is the one mandatory pre-push check. Do not force-push or assume the recorded remote-tracking ref is current.

The documentation-preparation commit containing this file follows `521e800` and is the final local GitHub candidate tip. It changes handoff evidence and conservation coverage only; `521e800` remains the exact reviewed runtime and Sites version 306 source.

## Release decision

Prepare the current cumulative branch as one GitHub handoff. Do not split Slip, My Entries, Search, Pick back up, Portfolio, or their handoff documents by file: they share `app/page.tsx`, `app/globals.css`, shipping fixtures, registries, conservation ledgers, and regression tests. A file-level split would risk dropping a documented state or publishing documentation that no longer matches its in-context component.

The final candidate intentionally keeps product behavior, canonical documentation, in-context examples, and executable conservation checks together. It does not merge category-specific semantics into one mega-component.

## Wednesday scope

### Slip documentation

- Consolidates the long Slip review into one five-group workspace: Core, Conflicts, Recovery, Eligibility, and Funding.
- Keeps Warnings/domain language and the final Coverage matrix without the redundant scenario finder or contract-status strip.
- Shows desktop and mobile shipping components together by default.
- Preserves all 40 scenario records, all 16 funding fixtures, legacy mappings, and category-specific differences.
- Keeps documentation-driven fixture data connected to the affected in-context slip components; unexplained shared-behavior drift remains a flagged change.

### My Entries

- Preserves the typed 230-scenario registry across Sports, Mentions, Crypto, and Culture.
- Keeps entry lifecycle separate from pick evidence, including Pending, Under review, Pending certification, Void, and Recalculated.
- Canonicalizes invalid and legacy URLs without losing fixtures, evidence arrangements, entry counts, or desktop/mobile destinations.
- Observes shipping renderers instead of allowing registry metadata to certify itself.

### Search, Pick back up, and Your updates

- Keeps the canonical Search entity/alias/lifecycle registry and phase-safe destinations in the same cumulative tree.
- Preserves the Pick back up and Your updates in-context compositions, ranking rules, empty/guest behavior, and shared components already covered by the release tests.
- Does not expose later-phase routes or content before their documented phase.

### Portfolio documentation and in-context components

- Removes the temporary synthetic Master view and the redundant Find a scenario block; the six real category tabs remain the source of review context.
- Defaults every category to **Desktop + mobile**, with the full-width desktop card/sidepanel first and the 390px mobile card/bottom sheet below.
- Preserves exactly **92 live scenarios**: 67 retained originals after approved retirement `PORT-D007` plus 25 documented additions. The immutable original-68 protection snapshot remains intact.
- Marks only **Mentions** and **Culture / general** as **Ready for handoff**. Sports, Crypto, Contests, and Streaks remain visibly **WIP** without losing their scenarios.
- Prevents contradictory Mentions controls: Single is exactly one pick; Multiple exposes only 2–9 picks; the documented partial-void and one-pick canonicalization rules remain intact.
- Covers Culture/general standalone, binary, and multi-outcome Active/Won/Lost/Void states with paired shipping cards and details. Culture Void refunds the full stake and omits payout.
- Omits a **Returned** metric when its value is exactly `$0` across every Portfolio card and matching detail, while preserving positive returns and refunds.
- Reverse-closes the shipping detail-template inventory so unregistered implementations are classified as count variants, phase-gated examples, shared partials, or decision-required gaps instead of disappearing from review.

## Conservation and unresolved decisions

- `PORT-D007` now records the approved retirement of the unsupported NFL forfeit scenario; no other state is approved for retirement, merging, or remapping.
- Category-specific evidence, terminology, assets, and financial meaning remain explicit rather than being normalized for visual symmetry.
- Culture Void (`PORT-D003`) is approved and implemented. Contest Void (`PORT-D004`), protected Crypto key taxonomy (`PORT-D005`), and mechanic-specific Contest Portfolio coverage (`PORT-D006`) remain open product decisions.
- A Streak voided pick remains an Active entry condition; it is not an entry-level Void.
- The previous 18 Portfolio screenshots remain historical/superseded. They are useful layout references, but they do not certify the current default stack or every current scenario.

## Verification record

The following gates were run against application/source commit `521e800` and the same production artifact saved as Sites version 306:

| Gate | Result | Evidence |
| --- | --- | --- |
| Production build | Pass | Vinext completed all five build environments. The existing large-chunk advisory remains non-blocking. |
| Focused Portfolio/rendered checks | Pass | `232` tests passed with `0` failures, including registry conservation, reverse closure, Mentions control invariants, Culture results, card/detail pairing, viewport behavior, and zero-Returned omission. |
| Complete repository release suite | Pass | The official seven-file command passed `281` tests with `0` failures. |
| GitHub-handoff documentation alignment | Pass | After adding this current handoff, the 27-source Portfolio inventory, `PORT-D006`, and protected documentation digests, the same production build passed and the seven release test files passed `282` tests with `0` failures. |
| Typography scale | Pass | `120` active source files passed the established type-scale check. |
| ESLint | Pass with existing warnings | `0` errors and `152` warnings. No new lint error blocks the handoff. |
| Whitespace integrity | Pass | `git diff --check` reported no malformed patch whitespace. |
| Mentions default-stack review | Pass · focused application-tip review | At the 1280×720 host viewport, Single showed no count selector; Multiple showed only 2–9 and canonicalized to Scheduled at two picks. Full-width desktop evidence rendered above the 390px mobile pair with no page-level horizontal overflow. |
| Culture default-stack review | Pass · focused application-tip review | Binary Lost rendered matching desktop/mobile shipping cards and details, explicit factual loss evidence, no page-level horizontal overflow, and no Returned metric in any of the four frames. |
| Mentions lost-state review | Pass · focused application-tip review | Multiple/Lost rendered matching desktop/mobile shipping cards and details, values 2–9 only, no page-level horizontal overflow, and no Returned metric in any of the four frames. |
| Private deployment | Pass | Sites version 306 succeeded from commit `521e800`; archive hash `sha256:50195c0929ffd84ab4f82fd705c9e974b48ce1d42d6765015de950b138fb6676`. |

The owner-only hosted route required a sign-in unavailable to the automated browser. Visual review therefore used the exact built artifact that was uploaded for version 306. This proves the shipped code and layout without weakening site access. The documented attachment-only `MutationObserver` message had no application URL or stack and remains isolated to the in-app inspection layer; product code contains no corresponding observer call and must not add a global shim.

The focused Culture/Mentions review supports their scoped handoff-ready label. It does not convert the full six-domain × three-viewport visual-regression plan or manual keyboard/screen-reader rows into Pass; those broader artifacts remain explicitly pending.

## Commit map from the recorded GitHub base

Recorded GitHub base: `11021cd` (`Square Culture outcome artwork`).

| Commit group | Commits | Outcome |
| --- | --- | --- |
| Integrated scenario-system foundation | `8e43982`, `64539bb`, `4774897`, `267030d`, `ea79ed5` | Prepares the cumulative registries, documentation, evidence policy, and hosted-release reconciliation. |
| Slip consolidation | `7b65dd7`, `d41aa5d`, `234abdc`, `2cd9a9b`, `301eb04`, `8de3937` | Removes redundant review UI, clarifies shared/category behavior, and consolidates the preserved Slip contract. |
| Portfolio review evolution | `609106e`, `9b25a62`, `435b96b`, `27e3506`, `521e800` | Adds then retires the temporary Master reference, defaults to the desktop/mobile stack, closes result gaps, simplifies layout, and finalizes Culture/Mentions handoff readiness. |

The final branch state—not any intermediate commit—is the review target. In particular, the shipped result contains no Portfolio Master tab.

## GitHub preflight

Run these checks in an authenticated environment immediately before pushing:

1. `git fetch origin --prune`
2. `git log --left-right --graph --oneline origin/main...HEAD`
3. `git merge-base --is-ancestor origin/main HEAD`
4. Re-run the production build and official seven-file release suite if reconciliation changes the tree.
5. Push with a normal fast-forward command only: `git push origin main`.

If step 3 fails, stop and reconcile the remote commits without force-pushing, dropping the conservation baselines, or rewriting the reviewed scenario mappings. GitHub publication remains a separate explicit action.
