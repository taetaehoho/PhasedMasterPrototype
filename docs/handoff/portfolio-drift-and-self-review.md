# Portfolio drift and self-review

This is the source-and-evidence status audit for the shared Portfolio contract and its six-view registry-domain workspace. It distinguishes implemented contracts, historical results, and Pending current-tree verification. Read it with the [Portfolio scenario contract](./portfolio-scenarios.md), [state conservation ledger](./portfolio-state-conservation.md), and [documentation conservation ledger](./portfolio-documentation-conservation.md).

## Outcome

- **86 live scenarios** are discoverable from one workspace across Sports, Mentions, Crypto, Culture/general, Contests, and Streaks: the immutable original 68 protected records plus 18 documented additions. No protected record is retired, renamed, remapped, or repurposed.
- The workspace exposes only the six category evidence tabs, with Sports first/default. It adds no synthetic reference domain, Browse-all record, coverage row, provenance class, or baseline entry, and does not resolve PORT-D002.
- `portfolioViewport=both` is presentation-only and first/default across category tabs. It stacks the fluid full-width desktop evidence first, with the mobile evidence below; focused desktop, responsive, and mobile routes remain unchanged.
- Every live state is recorded in `portfolio-scenario-baseline.json` with its mapping and normalized semantic contract. A separate protected 68-state snapshot, fixed digest, and approval ledger fail closed if an original state is retired, remapped, changes provenance, or changes lifecycle/composition/ranges/anatomy/financial meaning without an exact approved decision—even if the registry and live baseline are edited together. Additions remain independently documented and auditable.
- The 18 additions include the previously documented lifecycle/result gaps plus the approved Culture void fixtures: `general-binary-no-void`, `culture-binary-void`, `culture-awards-partial-void`, and `culture-awards-void`. The partial Culture void preserves the remaining settled selections; the full-entry void refunds the complete stake. Each addition is traced to its missing matrix cell, registered card/detail hooks, and source-derived semantic observation in the canonical contract. Fresh browser artifacts remain Pending until the current tree is published and reviewed.
- Streaks contributes all six shipping states: Ready, Voided pick, Pending pick, Completed 25/25, Time expired, and Incorrect pick. Completed maps to Won, Incorrect pick maps to Lost, and Time expired maps to the distinct Expired result and may still award its approved bonus.
- No state, URL parameter, fixture, or documentation source was retired.
- The Streaks review renders the same shipping cards and detail panels used by `public/portfolio/index.html`; the in-context components received stable `data-panel` hooks rather than documentation-only copies.
- Mentions derives **Selection composition** from its canonical count: one pick is Single and 2–9 are Multiple, without changing the protected fixture identities or ranges. Crypto groups by its protected review shape while disclosing the actual shipping asset/window shape, and Contests uses **Entry shape**—**1 entry** or **Multiple entries**—before lifecycle/result. Changing between equivalent groups preserves the selected lifecycle, with the documented Mention canonicalization exceptions preventing impossible combinations.
- Shipping and local-audit provenance is visible on the active card/detail pair. The page-level readiness status is explicitly scoped: **Mentions** and **Culture / general** are the only Portfolio domains marked **Ready for handoff**; Sports, Crypto, Contests, and Streaks remain **WIP** while preserving their existing scenarios.
- Source inspection finds a shared compact-card Details control with Enter/Space handling, shipping-detail modal-dialog semantics and focus-return logic, plus the same in-context mobile component owning the 44 × 44px Close/entry-tab targets and safe-area-aware footer. Named current-tree keyboard and assistive-technology verification remains Pending.
- Desktop, 768px responsive, and 390px mobile presentations remain required by every registry record and automated coverage safeguards. The saved Portfolio screenshots predate the current tree and are historical, so fresh visual evidence remains Pending.

## Inventory reconciliation

| Domain | Protected originals | Additions | Live total | Additive reason |
| --- | ---: | ---: | ---: | --- |
| Sports | 33 | 8 | 41 | Add Combo Pregame and close selection-type lifecycle/result gaps without changing protected states |
| Mentions | 8 | 0 | 8 | Already complete for the documented matrix |
| Crypto | 10 | 0 | 10 | Already complete for the documented matrix |
| Culture/general | 5 | 8 | 13 | Add standalone No Won/Lost/Void, binary Lost/Void, and multi-outcome Lost/partial-Void/full-Void while retaining the protected Won fixtures |
| Contests | 6 | 2 | 8 | Add one-entry Lost and multiple-entry Won while retaining the protected generic terminal fixtures |
| Streaks | 6 | 0 | 6 | Already complete; Voided pick remains Active and entry-level Void is N/A |
| **Total** | **68** | **18** | **86** | No original state is removed, renamed, remapped, or semantically rewritten |

## Cross-category drift check

The registry uses shared structural fields for domain, archetype, lifecycle, composition, pick count, viewport, provenance, parity groups, required/prohibited blocks, and financial meaning. Every parity group resolves to an executable contract; the build fails on unknown groups, archetype drift, financial drift, missing required blocks, block collisions, or incomplete viewport coverage. The protected baseline separately detects destructive inventory changes. The regression suite then derives an observation from each real shipping card subtree and matching detail template, without consuming the registry's expected blocks, and compares observed anatomy and financial meaning with the contract. Rendered visual equivalence remains a browser/visual-regression responsibility rather than being inferred from metadata or source text.

| Contract area | Shared default | Preserved category delta |
| --- | --- | --- |
| Responsive destination | Card plus sidepanel on desktop/768px; card plus bottom sheet on mobile | Evidence blocks remain category-specific |
| Market-entry anatomy | Identity, lifecycle/status, metrics, details, and actions | Sports score evidence, Mention phrase facts, Crypto timed windows, and Culture factual outcomes keep their own semantics |
| Contest anatomy | Identity, Scheduled/Live/Won/Lost status, metrics, details, and actions | Roster, rank, prize, and selected-entry behavior remains a distinct `contest-entry` archetype; Void is Decision required |
| Streak anatomy | Shared Portfolio destination behavior | Progress, history, terminal reason, reward, and next valid action remain a distinct `streak-entry` archetype; a voided pick remains Active and is not an entry-level Void |
| Provenance | Shipping fixture by default | Unsupported Crypto shipping combinations remain explicitly labelled `local-audit` instead of masquerading as shipping UI |

The implementation intent does not normalize category-specific metric order, evidence blocks, or action emphasis; fresh current-tree visual review is still required to confirm that outcome. One shared source-level behavior change is explicit and reviewable: Culture/general and Contest terminal controls use the user-facing entry results Won/Lost instead of making a reviewer infer the result from generic Resolved labels. The protected generic IDs remain stable, underlying factual lifecycle terminology remains intact, and the affected in-context card/detail pairs must change with the documentation. Shared review and accessibility source behavior also changed: domain tabs reveal the selected option without moving document scroll; Mentions exposes a count-derived composition without rewriting protected state, Crypto discloses the mismatch between its stable review keys and actual shipping shapes, and Contest exposes complete Entry shapes; compact mobile cards handle Details from Enter/Space; detail code contains focus containment and return; and mobile sheets retain explicit Close, 44px entry targets, and safe-area padding. These changes apply to the affected in-context shipping Portfolio component and are called out here rather than hidden as documentation cleanup, but their current browser/AT result remains Pending. The independent source observer also exposed two pre-existing implementation/contract mismatches: the forfeit fixture renders a Won settlement, so its expectation records Won, and the recalculated Sports combo keeps “Recalculated” in both its card/detail and pick-count variants. The separate local-audit source review exposed a third: Crypto Settling claimed Potential payout without displaying it. The shared local card/detail builder now includes Amount plus the applicable Potential payout, Return, or Refunded metric, while continuing to omit invented shipping actions. None of these corrections merges or retires a state.

### Shipping-template reverse closure

Forward pairability alone can miss an implemented Portfolio detail that was never registered. `app/portfolio/shipping-template-classification.ts` therefore declares every current `TPL` key outside the shipping registry: two Sports count variants, one Phase 11 fixture, ten category-specific roster partials, and fifteen decision-required contest-mechanic gaps. The executable gate independently parses top-level `TPL` keys, literal `data-panel` hooks, and literal `openPanel(...)` hooks. It fails on a new unclassified template, a hook without a detail, a changed reachability class, or a new unreachable detail. `x-personality-live` is deliberately recorded as the one current template-only/unreachable detail.

This exception manifest is not a second scenario registry and grants no coverage. In particular, Daily Mention contests, BTC closest-price, Tweet wars, and Outcast remain decision-required because their evidence and financial semantics do not safely fit the current generic roster-contest contract. The category-specific X, NFL, and Golf roster fixtures remain shared partial examples; the aggregate eight-cell Contest matrix does not prove lifecycle/result completeness for each roster category. No fixture is registered, removed, remapped, or semantically changed by this guard.

## Product decisions still required

These are deliberately unresolved. They must not be changed as cleanup work without product-owner approval.

1. **PORT-D001 — Compact controls versus the documented visible-button contract.** The existing contract and tests require visible pressed-button groups and prohibit dropdowns. The proposed compact toolbar/combobox treatment conflicts with that rule. This implementation adds a complete **Browse all scenarios** disclosure and reduces discovery risk, but keeps the current controls until the product owner chooses which contract wins.
2. **PORT-D002 — Shipping renderer normalization.** The typed `market-entry`, `contest-entry`, and `streak-entry` boundaries are established, but existing shipping markup has not been visually normalized across categories. Any extraction or copy change that alters metric order, terminology, evidence, actions, assets, or spacing must be proposed with before/after evidence and approved before rollout. The current decision queue is concrete:
   - **Reviewer taxonomy:** Sports uses **Operations**, while Culture exposes **Standalone Yes/No** beside **Binary**. Both may need clearer outsider-facing labels, but their current state meanings remain preserved until replacement copy is approved.
   - **Terminal-status cue:** Contest cards now expose Won or Lost as the user-facing entry result. Product must still choose whether a separate source-contest **Resolved** or **Settled** cue belongs on every terminal card.
   - **Action hierarchy:** Share changes between primary and neutral emphasis across the existing lifecycle fixtures. Product must confirm whether that lifecycle emphasis is intentional before it is standardized.
   - **Category assets:** some Streak weather-history rows intentionally have no category artwork. Product must choose an approved weather asset, a neutral fallback, or an icon-free row before the empty tile treatment changes.

   Dismissal behavior is not part of this open queue: the affected shipping mobile detail now uses the shared visible Close action, keyboard containment, Escape dismissal, and focus return described above.
3. **State retirement or merging.** No candidates are approved. A future proposal must name the exact state IDs, replacement mapping, documentation impact, URL compatibility, and in-context component impact.
4. **PORT-D003 — Culture Void.** Approved and implemented. Standalone, binary, and multi-outcome Culture/general entries expose Void/refunded, return the full stake, and omit payout.
5. **PORT-D004 — Contest Void.** Decision required. Scheduled/Live/Won/Lost are implemented for the **1 entry** and **Multiple entries** Contest shapes; no Void control, copy, or financial behavior may be inferred until approved.
6. **PORT-D005 — Crypto protected-key taxonomy.** Actual-shape reviewer labels are corrected to one asset/eight windows and three assets/two windows. The unresolved decision is limited to whether the protected `single-window` and `multi-window` keys or their fixture mappings should be renamed/remapped; stable keys and URLs remain until product approval.
7. **PORT-D006 — Contest-mechanic Portfolio coverage.** Decision required. Shipping contains unregistered Daily Mention, BTC closest-price, Tweet-wars, and Outcast details plus category-specific partial roster examples, while Survivor and Lineups have no Portfolio detail fixture. Product must define the mechanic/category axis, required lifecycle/result cells, entry-count limits, evidence anatomy, and financial treatment before those implementations can become registered scenarios. The reverse-closure manifest preserves and flags the existing fixtures but must not be interpreted as approval or complete coverage.

## Self-review status

The statuses below distinguish source implementation from execution evidence. The previous 18 Portfolio screenshots and unscoped test counts are historical; none is promoted into a current Pass. A current result requires the exact revision/tree fingerprint and, for visual or accessibility work, the artifact and named reviewer required by the evidence policy.

| Gate | Current disposition |
| --- | --- |
| Registry validation | Source-implemented · Pending fresh current-tree execution of unique-ID, fixture, parity, anatomy, financial, viewport, pick-range, provenance, and non-empty-domain validation |
| State conservation | Source-implemented · Pending fresh current-tree execution against the 75-record live baseline, protected original 68, and seven-addition metadata |
| Shipping pairability | Source-implemented · registered card/detail hooks exist for shipping scenarios, including the additions; Pending fresh execution and browser rendering |
| Shipping reverse closure | Source-implemented · all current TPL-only keys are classified and hook/template reachability is executable; Pending fresh execution. Exceptions remain variants, partials, phase scope, or decision-required gaps—not registered coverage. |
| Shipping semantic observation | Source-implemented · independently derived source checks cover required/prohibited anatomy, financial meaning, and Contest switcher boundaries; Pending fresh execution. These checks do not prove pixels or responsive layout. |
| Local-audit semantic observation | Source-implemented · the non-shipping Crypto presentation builder has semantic assertions; Pending fresh execution and browser review |
| Grouped-control integrity | Source-implemented · Mentions canonicalization, Crypto review-key disclosure, and Contest Entry-shape rules have executable checks; Pending fresh execution and interaction review |
| Active provenance and scoped status | Source-implemented · local Crypto provenance and scoped Phase 0 status have source assertions; Pending fresh browser review |
| Documentation conservation | Source-implemented · the Normative snapshot includes the canonical contracts and required visual plan; Pending fresh current-tree execution after all documentation edits settle |
| Production build | Pending current-tree run with exact revision/tree fingerprint |
| Automated regression | Pending current-tree run. Historical record: the complete repository test command passed 278 tests on an earlier 2026-08-12 tree; that result is not current evidence. |
| Rendered desktop review | Pending fresh captures for all six representative domain pairs, default combined layout, affected states, and full-width behavior |
| Rendered responsive review | Pending fresh 768px captures for all six domains plus required addition-focused Culture and Contest evidence |
| Rendered mobile review | Pending fresh 390px captures for all six domains, affected states, and bottom-sheet behavior |
| Mobile interaction review | Pending named keyboard/touch review for Enter/Space, focus entry/containment/return, Escape, Close, entry tabs, and safe-area behavior |
| Visual evidence matrix | Pending. The 18 saved focused captures and four supplements are historical/superseded; current scope is 18 fresh focused captures plus default-both/addition obligations, with an optimized 28-capture core minimum. |
| Contest result coverage | Source-defined · the protected and additive fixtures complete the documented result × Entry-shape source matrix; Pending fresh execution and visual proof. Contest Void remains Decision required. |
| Coverage | Requirement defined for all 86 live scenarios, 68 protected originals, 18 additions, six domains, focused viewports, and default Desktop + mobile; current execution evidence is Pending. |

## Re-run checklist

Before merging a future Portfolio change:

1. Add or update the scenario in `app/portfolio/registry.ts` before changing review controls.
2. For an addition, update the live baseline and supply its required documentation metadata. For retirement, remapping, or provenance change, leave the protected snapshot untouched and first record the exact product-owner approval in both approval and state ledgers.
3. Update both conservation ledgers if a state, source document, URL, or fixture changes.
4. Update the shipping in-context card/detail and the canonical review mapping in the same change; Markdown alone does not update the prototype.
5. Record any behavior normalization or documentation/prototype conflict under **Product decisions still required** before implementation.
6. Run the production build and complete test suite, recording the exact revision/tree fingerprint with the commands and results.
7. Execute the complete current visual-regression scope rather than sampling only one active and one terminal scenario; save every required artifact with route, state, viewport, reviewer, and result.
8. Confirm the category controls expose the changed state and the registry safeguards still cover its shape, lifecycle, result, and viewport obligations.
