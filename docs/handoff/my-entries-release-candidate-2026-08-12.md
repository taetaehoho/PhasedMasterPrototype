# Superseded GitHub-handoff draft — 2026-08-12

> **Historical drafting record.** This file is no longer the current GitHub handoff. Use [Wednesday GitHub handoff — 2026-08-12](./github-handoff-2026-08-12.md) for the deployment-aware release boundary and preflight. The draft below and its preserved earlier candidate record remain intentionally unchanged as evidence of how the cumulative candidate evolved; neither overrides the current handoff.

## Status at a glance

The cumulative Wednesday master prototype is implemented, locally committed, verified, and deployed to the existing owner-only Sites project. The validated implementation anchor is `521e800` (`Finalize Culture and Mentions portfolio handoff`), published as private Sites version **306** at <https://longshot-sports-markets.kia1400.chatgpt.site/>.

**Nothing in this candidate has been pushed to GitHub.** The Sites source repository is a separate private deployment remote and is not the GitHub `origin`.

The local `main` branch is based on the recorded `origin/main` snapshot `11021cd` and contains the cumulative Wednesday commit sequence above it. An authenticated `git fetch origin --prune` could not be completed in the preparation environment because GitHub credentials are unavailable, so remote freshness is the one mandatory pre-push check. Do not force-push or assume the recorded remote-tracking ref is current.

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
- Preserves exactly **75 live scenarios**: the immutable original 68 plus seven documented additions. No protected scenario, URL, fixture, or semantic mapping was retired.
- Marks only **Mentions** and **Culture / general** as **Ready for handoff**. Sports, Crypto, Contests, and Streaks remain visibly **WIP** without losing their scenarios.
- Prevents contradictory Mentions controls: Single is exactly one pick; Multiple exposes only 2–9 picks; the documented partial-void and one-pick canonicalization rules remain intact.
- Covers Culture/general standalone, binary, and multi-outcome Active/Won/Lost/Void states with paired shipping cards and details. Culture Void refunds the full stake and omits payout.
- Omits a **Returned** metric when its value is exactly `$0` across every Portfolio card and matching detail, while preserving positive returns and refunds.
- Reverse-closes the shipping detail-template inventory so unregistered implementations are classified as count variants, phase-gated examples, shared partials, or decision-required gaps instead of disappearing from review.

## Conservation and unresolved decisions

- No registered state or normative requirement was approved for retirement, merging, or remapping.
- Category-specific evidence, terminology, assets, and financial meaning remain explicit rather than being normalized for visual symmetry.
- Culture Void (`PORT-D003`) is approved and implemented. Contest Void (`PORT-D004`), protected Crypto key taxonomy (`PORT-D005`), and mechanic-specific Contest Portfolio coverage (`PORT-D006`) remain open product decisions.
- A Streak voided pick remains an Active entry condition; it is not an entry-level Void.
- The previous 18 Portfolio screenshots remain historical/superseded. They are useful layout references, but they do not certify the current default stack or every current scenario.

## Verification record

The following gates were run against implementation commit `521e800` and the same production artifact saved as Sites version 306:

| Gate | Result | Evidence |
| --- | --- | --- |
| Production build | Pass | Vinext completed all five build environments. The existing large-chunk advisory remains non-blocking. |
| Focused Portfolio/rendered checks | Pass | `232` tests passed with `0` failures, including registry conservation, reverse closure, Mentions control invariants, Culture results, card/detail pairing, viewport behavior, and zero-Returned omission. |
| Complete repository release suite | Pass | The official seven-file command passed `281` tests with `0` failures. |
| Typography scale | Pass | `120` active source files passed the established type-scale check. |
| ESLint | Pass with existing warnings | `0` errors and `152` warnings. No new lint error blocks the handoff. |
| Whitespace integrity | Pass | `git diff --check` reported no malformed patch whitespace. |
| Mentions default-stack review | Pass · focused current-tree review | At the 1280×720 host viewport, Single showed no count selector; Multiple showed only 2–9 and canonicalized to Scheduled at two picks. Full-width desktop evidence rendered above the 390px mobile pair with no page-level horizontal overflow. |
| Culture default-stack review | Pass · focused current-tree review | Binary Lost rendered matching desktop/mobile shipping cards and details, explicit factual loss evidence, no page-level horizontal overflow, and no Returned metric in any of the four frames. |
| Mentions lost-state review | Pass · focused current-tree review | Multiple/Lost rendered matching desktop/mobile shipping cards and details, values 2–9 only, no page-level horizontal overflow, and no Returned metric in any of the four frames. |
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

---

## Preserved earlier candidate record

The following dated candidate text is preserved verbatim from the repository state before the deployment-aware Wednesday handoff was prepared.

# Cumulative scenario-system release candidate — 2026-08-12

## Status

**Combined candidate selected and committed locally. Nothing in this candidate has been pushed, tagged, or deployed.** The live private site remains on its prior deployment.

The combined implementation was committed locally as `64539bb` (`Add comprehensive scenario coverage and conservation`) from base `11021cd3c6a48b25d278dfc23a3b395b70b836ca`. Handoff-only alignment may follow that implementation commit before publication. The exact local release tip must pass the same gates below; publication still requires a separate, explicit instruction.

## Release decision

Use the current cumulative working tree as one combined release candidate. Do not split My Entries into a file-level release.

My Entries, Portfolio, Search, Slip, and Your Updates now share `app/page.tsx`, `app/globals.css`, central handoff documents, registry tests, and release scripts. Isolating one system by whole file would drop other prepared states; isolating it hunk by hunk would create unnecessary state and documentation risk. Keeping the already integrated tree together best satisfies the no-loss requirement and allows the complete regression suite to validate the same artifact that would eventually be published.

My Entries remains the lead feature in this handoff. The other scenario systems are included because they are already integrated and tested co-travelers, not because their documented product ownership is being merged.

## My Entries lead scope

- Add one typed registry covering every valid semantic combination of category, market shape, lifecycle, outcome, evidence arrangement, entry-count equivalence class, and desktop/mobile surface.
- Preserve entry-level lifecycle separately from pick-level evidence so states such as **Pending**, **Under review**, **Pending certification**, **Void**, and **Recalculated** cannot overwrite one another.
- Preserve every documented Sports, Mentions, Crypto, and Culture state. Invalid and legacy URLs rewrite to compatible canonical values instead of producing undocumented combinations or dropping evidence.
- Add scenario search, shareable category review, named cross-category comparisons, and explicit **Pass**, **Intentional difference**, **Unsupported**, and **Drift** classifications.
- Observe the actual shipping renderers. Sports, Mentions, Crypto, and Culture in-context entry components expose stable audit markers; the registry does not certify its own rendered output.
- Keep empty behavior explicit. Crypto's mobile recovery state remains an intentional category difference; the other categories continue to omit an unavailable entry destination.

The executable inventory contains **230 registered scenarios**. Count behavior is covered through `none`, `1`, `4`, `9`, and `12`, representing no entries, singular, supported multi-entry, maximum combo-leg, and unbounded submitted-entry cases without multiplying identical presentation states.

## Combined candidate contents

The candidate includes the dedicated implementation, conservation, and test sources under:

- `app/entries/`
- `app/portfolio/`
- `app/search/`
- `app/slips/`
- `app/updates/`
- the corresponding My Entries, Portfolio, Search, Slip, and Your Updates handoff documents
- the corresponding executable registry and rendered-page tests
- the prepared Portfolio visual evidence set

It also includes the shared and shipping sources required by those systems:

- `app/page.tsx`
- `app/globals.css`
- `app/crypto/full/components/EntriesList.jsx`
- `app/crypto/full/components/LiveEntryCard.jsx`
- `docs/component-state-manifest.md`
- `docs/handoff/README.md`
- `docs/handoff/acceptance-and-handoff.md`
- `docs/handoff/component-index.md`
- `docs/handoff/route-state-matrix.md`
- `package.json`
- `tests/handoff-docs.test.mjs`
- `tests/rendered-html.test.mjs`

The combined scope is now intentional. No overlapping work should be discarded, rewritten, or excluded during commit preparation unless a new regression or an explicit product decision requires it.

## Verification record

The following gates were rerun against the current local tree on 2026-08-12:

| Gate | Result | Evidence |
|---|---|---|
| Production build | Pass | Vinext completed all five build environments. The existing large-chunk advisory remains non-blocking. |
| Complete automated suite | Pass | The official seven-file release command passed `273` tests; expanded discovery passed `275`. Both runs reported `0` failures. |
| Typography scale | Pass | `118` active source files checked. |
| ESLint | Pass with warnings | `0` errors and `152` warnings. My Entries' four new unused type-import warnings were removed. |
| Desktop rendered comparison | Pass | **Lost · cause retained** rendered all four categories on desktop and mobile with `0` drift and no horizontal overflow at the default `1280px` viewport. |
| Mobile rendered comparison | Pass | At `390 × 844`, **No entries · mobile** rendered Sports, Mentions, Crypto, and Culture with `0` drift, no horizontal overflow, and the documented Crypto **Make an entry** recovery action. |
| Canonical URL recovery | Pass | An invalid single-moneyline recalculation URL rewrote from `partial` / `one-void-valid` to `void` / `all-void` without losing the evidence contract. |
| Whitespace integrity | Pass | `git diff --check` reports no malformed patch whitespace. |

The browser inspection layer continues to report its documented attachment-only `MutationObserver` exception without an application source URL or stack. The same issue is already isolated in `docs/handoff/evidence/verification-ledger.md`; the production UI rendered and remained interactive during both release smoke tests.

The prior release handoff recorded `148` lint warnings. This tree currently records `152`. Lint exits successfully with no errors, and My Entries' newly introduced unused imports were removed. The four-warning increase is accepted as non-blocking candidate debt because the complete build, test suite, and rendered smoke checks pass; it should still be recorded in the eventual publication handoff rather than hidden.

## Conserved product decisions

- The documented shared invariant wins when category implementations disagree.
- Any intentional category difference remains visible in comparison mode and in the handoff; it is not normalized away.
- **Mentioned**, **Not mentioned**, **Under review**, and **Pending certification** remain distinct evidence states.
- No registered scenario, legacy URL, market row, evidence arrangement, surface rule, fixture, or handoff requirement may be retired or remapped without the conservation process in `entries-state-conservation.md`.
- A true comparison drift must be corrected in every affected shipping and in-context component in the same release.

## Local implementation commit

**Summary:** `Add comprehensive scenario coverage and conservation`

**Description:**

- Add the typed 230-scenario My Entries registry, canonical URLs, and searchable review workspace.
- Compare shared entry intents across Sports, Mentions, Crypto, and Culture while preserving documented category language.
- Audit actual desktop and mobile shipping components for result, evidence, financial, heading, and empty-state drift.
- Add integrated Portfolio, Search, Slip, and Your Updates registries with their documented conservation and executable regression coverage.
- Preserve the cumulative shared-page, shipping-component, handoff, and visual-evidence updates as one verified artifact.

The combined implementation commit is `64539bb`. Any handoff-only alignment commit must remain local until push and deployment receive separate explicit authorization.

## Publication readiness

- [x] Review the final cumulative diff without splitting the integrated scenario systems.
- [x] Confirm no registered state, legacy URL, visual evidence file, or normative handoff section was lost from the candidate.
- [x] Rebuild the production artifact and rerun the official 273-test release command, the expanded 275-test discovery run, the 118-file typography gate, ESLint, desktop/mobile comparisons, and canonical URL recovery.
- [x] Reconcile the Portfolio documentation inventory after this release handoff became the 26th discovered Portfolio source.
- [x] Commit the implementation and handoff alignment locally; Git records the exact release tip and the handoff records the accepted `152`-warning disposition.
- [ ] Push the exact release tip, save the Sites version, deploy it to the existing private Longshot site, and verify the resulting live URL.

The combined implementation and final handoff alignment comprise the prepared local release tip. Push, Sites versioning, deployment, and live verification remain intentionally unexecuted until publication is explicitly requested.
