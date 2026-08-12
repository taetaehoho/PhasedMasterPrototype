# Portfolio drift and self-review

This is the final implementation audit for the shared Portfolio contract and its six-view registry-domain evidence workspace. Read it with the [Portfolio scenario contract](./portfolio-scenarios.md), [state conservation ledger](./portfolio-state-conservation.md), and [documentation conservation ledger](./portfolio-documentation-conservation.md).

## Outcome

- **75 live scenarios** are discoverable from one workspace across Sports, Mentions, Crypto, Culture/general, Contests, and Streaks: the immutable original 68 protected records plus seven documented additions. No protected record is retired, renamed, remapped, or repurposed.
- The workspace exposes only the six category evidence tabs, with Sports first/default. It adds no synthetic reference domain, Browse-all record, coverage row, provenance class, or baseline entry, and does not resolve PORT-D002.
- `portfolioViewport=both` is presentation-only and first/default across category tabs. It stacks the fluid full-width desktop evidence first, with the mobile evidence below; focused desktop, responsive, and mobile routes remain unchanged.
- Every live state is recorded in `portfolio-scenario-baseline.json` with its mapping and normalized semantic contract. A separate protected 68-state snapshot, fixed digest, and approval ledger fail closed if an original state is retired, remapped, changes provenance, or changes lifecycle/composition/ranges/anatomy/financial meaning without an exact approved decision—even if the registry and live baseline are edited together. Additions remain independently documented and auditable.
- The seven additive IDs are `nfl-combo-pregame`, `general-binary-no-won`, `general-binary-no-lost`, `culture-binary-lost`, `culture-awards-lost`, `contest-lost-one`, and `contest-won-multi`. Each is traced to its missing matrix cell and actual in-context card/detail evidence in the canonical contract.
- Streaks contributes all six shipping states: Ready, Voided pick, Pending pick, Completed 25/25, Time expired, and Incorrect pick.
- No state, URL parameter, fixture, or documentation source was retired.
- The Streaks review renders the same shipping cards and detail panels used by `public/portfolio/index.html`; the in-context components received stable `data-panel` hooks rather than documentation-only copies.
- Crypto now groups by **Window structure** and Contests by **Entry count** before lifecycle. Changing between equivalent groups preserves the selected lifecycle rather than silently falling back to the first state.
- Shipping and local-audit provenance is visible on the active card/detail pair. The page-level **Portfolio audit complete** status is deliberately scoped; Phase 0 remains WIP while its other shared foundations continue.
- A shared compact-card Details control now supports Enter and Space, the shipping detail exposes modal-dialog semantics and focus return, and the same in-context mobile component owns the 44 × 44px Close/entry-tab targets and safe-area-aware footer.
- Desktop, 768px responsive, and 390px mobile presentations remain part of every registry record and the coverage matrix.

## Inventory reconciliation

| Domain | Protected originals | Additions | Live total | Additive reason |
| --- | ---: | ---: | ---: | --- |
| Sports | 33 | 1 | 34 | Add Combo Pregame without changing the existing combo states |
| Mentions | 8 | 0 | 8 | Already complete for the documented matrix |
| Crypto | 10 | 0 | 10 | Already complete for the documented matrix |
| Culture/general | 5 | 4 | 9 | Add standalone No Won/Lost plus binary and multi-outcome Lost while retaining the protected Won fixtures |
| Contests | 6 | 2 | 8 | Add one-entry Lost and multiple-entry Won while retaining the protected generic terminal fixtures |
| Streaks | 6 | 0 | 6 | Already complete; Voided pick remains Active and entry-level Void is N/A |
| **Total** | **68** | **7** | **75** | No original state is removed, renamed, remapped, or semantically rewritten |

## Cross-category drift check

The registry uses shared structural fields for domain, archetype, lifecycle, composition, pick count, viewport, provenance, parity groups, required/prohibited blocks, and financial meaning. Every parity group resolves to an executable contract; the build fails on unknown groups, archetype drift, financial drift, missing required blocks, block collisions, or incomplete viewport coverage. The protected baseline separately detects destructive inventory changes. The regression suite then derives an observation from each real shipping card subtree and matching detail template, without consuming the registry's expected blocks, and compares observed anatomy and financial meaning with the contract. Rendered visual equivalence remains a browser/visual-regression responsibility rather than being inferred from metadata or source text.

| Contract area | Shared default | Preserved category delta |
| --- | --- | --- |
| Responsive destination | Card plus sidepanel on desktop/768px; card plus bottom sheet on mobile | Evidence blocks remain category-specific |
| Market-entry anatomy | Identity, lifecycle/status, metrics, details, and actions | Sports score evidence, Mention phrase facts, Crypto timed windows, and Culture factual outcomes keep their own semantics |
| Contest anatomy | Identity, Scheduled/Live/Won/Lost status, metrics, details, and actions | Roster, rank, prize, and selected-entry behavior remains a distinct `contest-entry` archetype; Void is Decision required |
| Streak anatomy | Shared Portfolio destination behavior | Progress, history, terminal reason, reward, and next valid action remain a distinct `streak-entry` archetype; a voided pick remains Active and is not an entry-level Void |
| Provenance | Shipping fixture by default | Unsupported Crypto shipping combinations remain explicitly labelled `local-audit` instead of masquerading as shipping UI |

No category-specific metric order, evidence block, or action emphasis was visually normalized in this change. One shared behavior change is explicit and reviewable: Culture/general and Contest terminal controls use the user-facing entry results Won/Lost instead of making a reviewer infer the result from generic Resolved labels. The protected generic IDs remain stable, underlying factual lifecycle terminology remains intact, and the affected in-context card/detail pairs must change with the documentation. Shared review and accessibility behavior also changed: domain tabs reveal the selected option without moving document scroll; Crypto and Contest selectors expose their actual composition axes; compact mobile cards open Details from Enter/Space; detail focus is contained and returned; and mobile sheets retain explicit Close, 44px entry targets, and safe-area padding. These changes apply to the affected in-context shipping Portfolio component and are called out here rather than hidden as documentation cleanup. The independent observer also exposed two pre-existing implementation/contract mismatches: the forfeit fixture already renders a Won settlement, so its expectation now records Won, and the recalculated Sports combo now keeps “Recalculated” visible in both its card/detail and pick-count variants. The separate local-audit review exposed a third: Crypto Settling claimed Potential payout without displaying it. The shared local card/detail builder now renders Amount plus the applicable Potential payout, Return, or Refunded metric, while continuing to omit invented shipping actions. None of these corrections merges or retires a state.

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
4. **PORT-D003 — Culture Void.** Decision required. Active/Won/Lost are implemented for standalone, binary, and multi-outcome Culture/general entries; no Void control, copy, refund behavior, or state may be inferred until approved.
5. **PORT-D004 — Contest Void.** Decision required. Scheduled/Live/Won/Lost are implemented for one-entry and multiple-entry contests; no Void control, copy, or financial behavior may be inferred until approved.
6. **PORT-D005 — Crypto composition taxonomy.** Decision required. Protected registry keys say `single-window` and `multi-window`, while the shipping examples are BTC across eight windows and BTC/ETH/SOL across two windows. This release preserves the keys and controls; a rename or fixture remap requires product approval.

## Self-review evidence

| Gate | Result |
| --- | --- |
| Registry validation | Pass: the build executes unique-ID, fixture, parity, anatomy, financial, viewport, pick-range, provenance, and non-empty-domain validation |
| State conservation | Pass: the complete 75-record runtime registry matches the live baseline; all original 68 records exactly match the protected digest-anchored snapshot; all seven additions carry documentation metadata |
| Shipping pairability | Pass: all 75 scenarios have the required implementation path; every shipping scenario has a real in-context card and matching detail hook, including the seven additions |
| Shipping semantic observation | Pass: independently extracted card/detail source satisfies required/prohibited anatomy and financial meaning; multiple-entry contests render their switcher and one-entry contests prohibit it |
| Local-audit semantic observation | Pass: all five non-shipping Crypto states execute the shared presentation builder and independently match anatomy, timed-window evidence, and financial meaning |
| Grouped-control integrity | Pass: Crypto uses composition and Contests uses entry count as the first axis; switching groups preserves a matching lifecycle |
| Active provenance and scoped status | Pass: local Crypto pairs visibly say **Local lifecycle audit · non-shipping**; Portfolio audit completion does not relabel all of Phase 0 complete |
| Documentation conservation | Pass: preservation, addition, conflict, normalization, and retirement policies are explicit across all 26 Portfolio Markdown sources; the reconciled digest-anchored snapshot protects every Normative source from accidental prose loss |
| Production build | Pass |
| Automated regression | Pass: the complete repository test command passed all 278 tests on 2026-08-12 against the 75-record live inventory and protected 68-record boundary |
| Rendered desktop review | Pass: all six representative domain pairs render fluidly at the full review width with no page-level horizontal overflow; in the default combined mode the desktop stage fills the review width above mobile, and the nine-pick partial-void card and sidepanel both retain Recalculated |
| Rendered responsive review | Pass: all six representative domain pairs render at the true 768px product width with sidepanels and no page-level horizontal overflow |
| Rendered mobile review | Pass: all six representative domain pairs render at the true 390px product width with bottom sheets and no page-level horizontal overflow |
| Mobile interaction review | Pass: the shipping compact-card control opens from Enter and Space; focus enters and remains in the dialog; Escape restores the exact invoking control; Close and multi-entry tabs measure 44 × 44px or taller |
| Visual evidence matrix | Pass: six domains × three viewports are recorded in the dated verification ledger with 18 saved route captures and focused sidepanel/dialog evidence |
| Contest result coverage | Pass: protected `contest-resolved-one` and `contest-resolved-multi` remain stable as Won and Lost fixtures, while `contest-lost-one` and `contest-won-multi` complete the result × entry-count matrix; multiple-entry detail switches rosters and one-entry detail prohibits the switcher |
| Coverage | Pass: matrix rows cover all 75 live scenarios, the original protected 68, the seven additions, all six domains, and all three focused review viewports plus default Desktop + mobile |

## Re-run checklist

Before merging a future Portfolio change:

1. Add or update the scenario in `app/portfolio/registry.ts` before changing review controls.
2. For an addition, update the live baseline and supply its required documentation metadata. For retirement, remapping, or provenance change, leave the protected snapshot untouched and first record the exact product-owner approval in both approval and state ledgers.
3. Update both conservation ledgers if a state, source document, URL, or fixture changes.
4. Update the shipping in-context card/detail and the canonical review mapping in the same change; Markdown alone does not update the prototype.
5. Record any behavior normalization or documentation/prototype conflict under **Product decisions still required** before implementation.
6. Run the production build and the complete test suite.
7. Open at least one active and one terminal scenario at desktop and mobile widths.
8. Confirm Browse all scenarios and the coverage matrix still expose the changed state.
