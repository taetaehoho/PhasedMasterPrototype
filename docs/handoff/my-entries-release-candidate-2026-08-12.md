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
