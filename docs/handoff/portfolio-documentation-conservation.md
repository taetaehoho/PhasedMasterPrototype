# Portfolio documentation conservation ledger

This ledger prevents a Portfolio requirement from disappearing because it was documented outside the master contract. Consolidation may shorten secondary documents, but it may not remove behavior from the canonical contract, registered scenario inventory, in-context prototype, or proving evidence.

## Comprehensive source-discovery method

Run this case-insensitive repository-root inventory whenever Portfolio documentation changes:

```sh
rg -l -i '\bportfolio\b' --glob '*.md' --glob '!node_modules/**' . | sort
```

Every returned Markdown file must appear in the inventory below as either **Normative**, **Supporting**, **Evidence**, **Historical**, or **Asset provenance**. A new or renamed result reopens this ledger until its role, canonical destination, and proving evidence are recorded. The current audit returned the 45 files enumerated below; no returned source is intentionally omitted.

## Canonical ownership

| Concern | Canonical owner | Required proof |
| --- | --- | --- |
| Cross-domain anatomy, scenario families, URL controls, parity, and acceptance | `docs/handoff/portfolio-scenarios.md` | Runtime registry validation, shipping-hook checks, semantic regression, and visual review |
| Conserved state IDs and product-decision policy | `docs/handoff/portfolio-state-conservation.md` plus `portfolio-scenario-baseline.json` | Exact runtime-registry-to-baseline comparison and recorded approval before retirement/remap |
| Routes, queries, viewports, and family matrix | `docs/handoff/route-state-matrix.md` | URL restoration and rendered workspace checks |
| Product requirements and release gates | `docs/handoff/feature-requirements.md` and `docs/handoff/acceptance-and-handoff.md` | Production build, regression suite, and required viewport evidence |
| Phase ownership and renderer discovery | `docs/component-state-manifest.md`, `docs/handoff/phase-coverage-matrix.md`, and `docs/handoff/component-index.md` | Phase-coverage and source-map checks |
| Cross-category drift and repeatable self-review | `docs/handoff/portfolio-drift-and-self-review.md` | Re-run checklist and dated verification evidence |

All canonical owners use the same six Portfolio registry families: **Sports, Mentions, Crypto, Culture, Contests, and Streaks**, and distinguish **92 live scenarios** from the **immutable original 68 protected records**. The 25 additions extend coverage without changing an original mapping or semantic contract. The review workspace exposes only those six category evidence views, with Sports first/default; it adds no synthetic family, scenario, fixture, provenance class, Browse-all record, or coverage row. Mentions derives reviewer-visible Single/Multiple composition from the canonical pick count without changing the protected Mention axes or 1–9 ranges. Crypto preserves its protected review keys while using corrected reviewer labels for the actual shipping asset/window shapes; PORT-D005 remains only the unresolved rename/remap decision for those keys or fixtures. Contest treats **1 entry** and **Multiple entries** as complete Entry shapes and keeps Out of money within Lost. Culture/general and Contest use explicit Won/Lost entry controls while preserving factual source lifecycle language. Culture Void is implemented; Contest Void remains Decision required. Streaks includes the shipping Ready, Voided pick, Pending pick, Completed, Expired, and Incorrect/ended states: Completed maps to Won, Incorrect maps to Lost, Time expired remains Expired and may still award its approved bonus, and a voided pick remains Active rather than becoming an entry-level Void.

## Protected normative-content tripwire

The machine-readable `portfolio-documentation-baseline.json` covers every source classified **Normative** below. The canonical Portfolio contract and both conservation ledgers are protected in full; broader cross-feature sources protect their normalized Markdown blocks that mention Portfolio. Each selected source fragment has a SHA-256 digest, and the complete digest map is independently anchored in `tests/portfolio-registry.test.mjs`.

This is an accidental-loss tripwire, not permission to replace semantic review with hash updates. When a normative Portfolio requirement legitimately changes or moves, first review the exact prose diff, update the registry and affected in-context prototype where behavior changes, update proving tests, record any required `PORT-D###` product decision, and only then refresh the selected source digest and anchored map digest. Additions to prose still require this reconciliation because they can conflict with existing behavior.

## Complete Markdown source inventory

| Source | Role | Portfolio content and canonical destination | Status |
| --- | --- | --- | --- |
| `README.md` | Supporting | Repository-level cumulative phase gating; detailed behavior routes to the handoff index and master contract. | Conserved |
| `DESIGN_SYSTEM_NOTES.md` | Historical | Dated shipping-iframe, URL-state, layout, and Streaks asset decisions; current behavior is governed by `portfolio-scenarios.md` and `component-index.md`. | Conserved; not a second product contract |
| `app/portfolio/README.md` | Supporting | Architecture entry point and atomic registry/component/documentation update rule; canonical behavior is `portfolio-scenarios.md`. | Conserved |
| `docs/component-state-manifest.md` | Normative | Phase 0 six-family evidence ownership and phase-gated Portfolio availability; detailed inventory routes to `portfolio-scenarios.md`. | Conserved |
| `docs/handoff/README.md` | Supporting | Handoff index and concise six-view/six-family workspace summary; card/detail pairability language must match `portfolio-scenarios.md`. | Reconciled |
| `docs/handoff/acceptance-and-handoff.md` | Normative | Release gates, all six families, viewport behavior, provenance, and independently authored card/detail parity obligations. | Conserved |
| `docs/handoff/accessibility-verification.md` | Normative | Portfolio sheet semantics, focus, return, announcements, financial naming, and reduced-motion verification. | Conserved |
| `docs/handoff/component-index.md` | Normative | Review wrapper → shipping renderer → fixture ownership, six-family URL contract, and pairability limitations. | Conserved |
| `docs/handoff/design-system-drift-audit-2026-08-19.md` | Evidence | Dated cross-surface token, typography, focus, motion, and documentation audit that includes Portfolio findings; canonical Portfolio behavior remains in `portfolio-scenarios.md`. | Conserved; findings may drive fixes but do not form a second product contract |
| `docs/handoff/entries-scenarios.md` | Supporting | Boundary between in-context My entries and account-wide Portfolio details; canonical entry behavior remains in this source. | Conserved; no Portfolio family inventory owned here |
| `docs/handoff/evidence/verification-ledger.md` | Evidence | Dated build, test, visual, and accessibility results; it records outcomes but does not redefine Portfolio behavior. | Conserved |
| `docs/handoff/feature-requirements.md` | Normative | Product-level six-family Portfolio requirements, shipping/local provenance, Streaks states, and independent card/detail verification. | Reconciled |
| `docs/handoff/github-handoff-2026-08-11.md` | Historical | Dated release snapshot for shell and breakpoint work; current requirements remain in the canonical handoff documents. | Conserved; not a living scenario inventory |
| `docs/handoff/github-handoff-2026-08-12.md` | Historical | Earlier cumulative release boundary at Sites version 306; canonical Portfolio behavior remains in `portfolio-scenarios.md`. | Conserved; superseded by the August 13 handoff |
| `docs/handoff/github-handoff-2026-08-13.md` | Historical | Earlier Portfolio candidate, finalized Mentions presentation rules, verification record, and GitHub preflight; canonical Portfolio behavior remains in `portfolio-scenarios.md`. | Conserved; superseded by the August 14 published handoff |
| `docs/handoff/github-handoff-2026-08-14.md` | Historical | Private Sites version 462 application/source anchor and its release record; canonical Portfolio behavior remains in `portfolio-scenarios.md`. | Superseded by the August 16 handoff; not a second product contract |
| `docs/handoff/github-handoff-2026-08-16.md` | Evidence | Current private Sites version 469 application/source anchor, cumulative release boundary, verification record, and GitHub status; canonical Portfolio behavior remains in `portfolio-scenarios.md`. | Current published application handoff; not a second product contract |
| `docs/handoff/github-handoff-2026-08-17.md` | Evidence | Current private Sites version 571 application/source anchor, cumulative release boundary, public Portfolio-link note, verification record, and GitHub status; canonical Portfolio behavior remains in `portfolio-scenarios.md`. | Current published application handoff; not a second product contract |
| `docs/handoff/github-handoff-2026-08-18.md` | Evidence | Current local GitHub candidate boundary, including the embedded public-Portfolio startup guard and preflight outcome; canonical Portfolio behavior remains in `portfolio-scenarios.md`. | Current local handoff; not a second product contract |
| `docs/handoff/github-handoff-2026-08-19.md` | Evidence | Current August 19 cumulative handoff boundary and verification record; canonical Portfolio behavior remains in `portfolio-scenarios.md`. | Current local handoff; not a second product contract |
| `docs/handoff/github-handoff-2026-08-23.md` | Evidence | Phase 14 Market context publication boundary and clean exact-commit Portfolio documentation verification; canonical Portfolio behavior remains in `portfolio-scenarios.md`. | Current Market context handoff; not a second product contract |
| `docs/handoff/github-handoff-2026-08-25.md` | Evidence | Phase 13 decision and publication history that references Community Picks and Portfolio behavior; canonical Portfolio behavior remains in `portfolio-scenarios.md`. | Conserved; not a second product contract |
| `docs/handoff/github-handoff-2026-08-27.md` | Evidence | Current Phase 6 NFL publication and reviewer boundary, including the anytime-touchdown Portfolio hierarchy; canonical Portfolio behavior remains in `portfolio-scenarios.md`. | Current release handoff; not a second product contract |
| `docs/handoff/my-entries-release-candidate-2026-08-12.md` | Historical | Superseded drafting chronology and preserved earlier candidate evidence; current release status routes to `github-handoff-2026-08-12.md`. | Conserved; not the current push boundary or a second product contract |
| `docs/handoff/phase-13-activity-contract.md` | Supporting | Phase 13 activity ownership references Portfolio entry destinations without owning Portfolio entry anatomy or lifecycle. | Conserved; canonical Portfolio behavior remains in `portfolio-scenarios.md` |
| `docs/handoff/phase-14-readiness-evidence-2026-08-27.md` | Evidence | Dated Phase 14 handoff evidence references Portfolio only as an unchanged neighbouring surface; canonical Portfolio behavior remains in `portfolio-scenarios.md`. | Conserved; not a Portfolio product contract |
| `docs/handoff/phase-coverage-matrix.md` | Normative | Six-family Portfolio evidence and cumulative phase ownership. | Conserved |
| `docs/handoff/recent-winners-market-lobby.md` | Supporting | Phase 7 Recent Winners contract references settled My Entries/Portfolio sports-leg reuse; canonical Portfolio behavior remains in `portfolio-scenarios.md`. | Conserved; no Portfolio family inventory owned here |
| `docs/handoff/portfolio-documentation-conservation.md` | Normative | Comprehensive Markdown-source discovery, ownership, and no-loss rule. | Current ledger |
| `docs/handoff/portfolio-drift-and-self-review.md` | Evidence | Cross-category drift classification, limitations, unresolved decisions, and re-run checklist. | Conserved |
| `docs/handoff/portfolio-scenarios.md` | Normative | Canonical shared anatomy, six scenario families, URL contract, responsive behavior, parity, and acceptance. | Canonical |
| `docs/handoff/portfolio-state-conservation.md` | Normative | Exact original-68 protection, additive-state governance, and approval policy, including unresolved `PORT-D001` through `PORT-D006`. | Canonical |
| `docs/handoff/route-state-matrix.md` | Normative | Six-view/six-family route/query contract and explicit Streaks coverage row at desktop, 768px, and mobile. | Reconciled |
| `docs/handoff/scope-and-sequencing.md` | Normative | Phase ownership and the Phase 0 category selector while preserving all six families. | Reconciled |
| `docs/handoff/scoreboard-scenarios.md` | Normative | NHL/NBA event-state consequences for Portfolio; registered Sports operations scenarios carry the proof into the master inventory. | Conserved |
| `docs/handoff/shared-components.md` | Normative | Shared structural ownership, category-specific evidence, and independently authored shipping card/detail parity boundary. | Conserved |
| `docs/handoff/slip-scenarios.md` | Supporting | Shared review-tab primitive and the boundary between slip and Portfolio; no Portfolio scenario inventory is owned here. | Conserved |
| `docs/handoff/social-scenarios.md` | Supporting | Phase 12 public Portfolio query contract, parent-owned Social header, selected identity conservation, and follow/list interactions; canonical Portfolio entry behavior remains in `portfolio-scenarios.md`. | Reconciled with the current cumulative phase map |
| `docs/handoff/transaction-history.md` | Supporting | Phase 9 ledger boundary keeps ordinary Credits use in entry and Portfolio activity rather than duplicating it as a wallet transaction. | Conserved; no Portfolio family inventory owned here |
| `docs/handoff/universal-components.md` | Supporting | Phase 0 universal component ownership references Portfolio consumers; category-specific entry behavior remains in `portfolio-scenarios.md`. | Conserved; no Portfolio scenario inventory owned here |
| `docs/handoff/visual-regression-matrix.md` | Normative | Required six-family focused, default Desktop + mobile, additive-state, financial-visibility, and card/detail visual-verification scope. It defines what must be captured; it is not evidence that capture occurred. | Canonical verification plan; protected by the documentation baseline |
| `docs/handoff/your-updates-scenarios.md` | Supporting | Boundary between the personalized digest and Portfolio plus Streaks destinations; no Portfolio scenario inventory is owned here. | Conserved |
| `docs/qa/longshot-qa-tickets.md` | Evidence | Dated visual QA findings that mention Portfolio alongside other product surfaces; canonical Portfolio behavior remains in `portfolio-scenarios.md`. | Conserved; findings may drive fixes but do not form a second product contract |
| `docs/qa/nfl-qa-tickets-2026-08-22.md` | Evidence | Dated NFL visual QA findings that mention Portfolio regressions; canonical Portfolio behavior remains in `portfolio-scenarios.md`. | Conserved; findings may drive fixes but do not form a second product contract |
| `public/portfolio/assets/figma/MANIFEST.md` | Asset provenance | Portfolio/Streaks asset origins and reuse rules; behavioral ownership remains in the master contract. | Conserved |

## Conservation and conflict rules

1. Before deleting or consolidating Portfolio prose, record its exact destination and proof in this ledger.
2. Behavioral documentation moves atomically with the affected registry record, locked baseline when its conserved mapping changes, in-context card/detail implementation, and proving test. Markdown alone does not update the prototype.
3. Shipping card markup and detail-template data are independently authored. Their shared fixture key proves pairability only; semantic and visual agreement must be checked separately.
4. A source conflict is not normalized silently. Record it in `portfolio-state-conservation.md` and preserve existing behavior until the product owner decides.
5. **PORT-D003** (Culture Void) is approved and implemented. **PORT-D001** (compact controls), **PORT-D002** (shipping renderer normalization), **PORT-D004** (Contest Void), **PORT-D005** (Crypto review-key taxonomy), and **PORT-D006** (Contest-mechanic Portfolio coverage) remain unresolved.
6. The normative-content snapshot fails on an accidental deletion or edit inside protected Portfolio prose. Updating its hashes without reviewing the requirement and affected prototype is a policy violation even if tests pass.
7. Every canonical owner must distinguish the 92-record live inventory from the original protected 68; a count update may not be phrased as replacing the protected baseline.
8. Generic source-market or source-contest `Resolved` language may remain factual context, but it may not stand in for Portfolio's user-facing Won/Lost entry controls.
9. An additive state is complete only when its canonical ID is documented, its in-context card and detail are updated together, and the required registry, baseline, tests, and visual evidence are reconciled. Documentation alone cannot create or prove the behavior.
10. A derived reviewer control may narrow or label a valid presentation without changing a protected semantic record only when the canonical contract identifies the unchanged registry identity, the derivation and normalization rules, and the same input delivered to the in-context card and detail. It may not silently rewrite the protected baseline.
11. `visual-regression-matrix.md` is a Normative release plan and is digest-protected with the other Portfolio requirements. `evidence/verification-ledger.md` remains dated Evidence: it records an exact revision, commands, artifacts, reviewer, and result, and it never converts a required or historical capture into a current Pass by assertion.
12. The August 21 Phase 13–22 insertion review reconciled every protected source whose Portfolio paragraphs named shifted phase ownership. It also corrected the canonical Social profile-header owner from Phase 13 to Phase 12 before refreshing the independently anchored hashes. Hash changes outside that recorded set remain prohibited.
