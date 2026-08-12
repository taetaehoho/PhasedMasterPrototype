# Portfolio drift and self-review

This is the final implementation audit for the category-agnostic Portfolio contract and its seven-view review workspace: one non-registry Master architecture reference plus six registry-domain evidence views. Read it with the [Portfolio scenario contract](./portfolio-scenarios.md), [state conservation ledger](./portfolio-state-conservation.md), and [documentation conservation ledger](./portfolio-documentation-conservation.md).

## Outcome

- **68 registered scenarios** are discoverable from one workspace across Sports, Mentions, Crypto, Culture/general, Contests, and Streaks.
- The Master tab is architecture/reference only. It composes separate neutral card and detail shells from one model, does not enter the registry, Browse all, coverage, provenance, or baseline, and does not resolve PORT-D002.
- `portfolioViewport=both` is presentation-only and first/default across Master and category tabs. It combines the already-conserved desktop and mobile evidence; focused desktop, responsive, and mobile routes remain unchanged.
- Every conserved state is recorded in `portfolio-scenario-baseline.json` with its mapping and normalized semantic contract. A separate protected 68-state snapshot, fixed digest, and approval ledger fail closed if a state is retired, remapped, changes provenance, or changes lifecycle/composition/ranges/anatomy/financial meaning without an exact approved decision—even if the registry and live baseline are edited together.
- Streaks contributes all six shipping states: Ready, Voided pick, Pending pick, Completed 25/25, Time expired, and Incorrect pick.
- No state, URL parameter, fixture, or documentation source was retired.
- The Streaks review renders the same shipping cards and detail panels used by `public/portfolio/index.html`; the in-context components received stable `data-panel` hooks rather than documentation-only copies.
- Crypto now groups by **Window structure** and Contests by **Entry count** before lifecycle. Changing between equivalent groups preserves the selected lifecycle rather than silently falling back to the first state.
- Shipping and local-audit provenance is visible on the active card/detail pair. The page-level **Portfolio audit complete** status is deliberately scoped; Phase 0 remains WIP while its other shared foundations continue.
- A shared compact-card Details control now supports Enter and Space, the shipping detail exposes modal-dialog semantics and focus return, and the same in-context mobile component owns the 44 × 44px Close/entry-tab targets and safe-area-aware footer.
- Desktop, 768px responsive, and 390px mobile presentations remain part of every registry record and the coverage matrix.

## Cross-category drift check

The registry uses shared structural fields for domain, archetype, lifecycle, composition, pick count, viewport, provenance, parity groups, required/prohibited blocks, and financial meaning. Every parity group resolves to an executable contract; the build fails on unknown groups, archetype drift, financial drift, missing required blocks, block collisions, or incomplete viewport coverage. The protected baseline separately detects destructive inventory changes. The regression suite then derives an observation from each real shipping card subtree and matching detail template, without consuming the registry's expected blocks, and compares observed anatomy and financial meaning with the contract. Rendered visual equivalence remains a browser/visual-regression responsibility rather than being inferred from metadata or source text.

| Contract area | Shared default | Preserved category delta |
| --- | --- | --- |
| Responsive destination | Card plus sidepanel on desktop/768px; card plus bottom sheet on mobile | Evidence blocks remain category-specific |
| Market-entry anatomy | Identity, lifecycle/status, metrics, details, and actions | Sports score evidence, Mention phrase facts, Crypto timed windows, and Culture factual outcomes keep their own semantics |
| Contest anatomy | Identity, lifecycle/status, metrics, details, and actions | Roster, rank, prize, and selected-entry behavior remains a distinct `contest-entry` archetype |
| Streak anatomy | Shared Portfolio destination behavior | Progress, history, terminal reason, reward, and next valid action remain a distinct `streak-entry` archetype |
| Provenance | Shipping fixture by default | Unsupported Crypto shipping combinations remain explicitly labelled `local-audit` instead of masquerading as shipping UI |

No category-specific metric order, vocabulary, evidence block, or action emphasis was visually normalized in this change. Shared review and accessibility behavior did change: domain tabs reveal the selected option without moving document scroll; Crypto and Contest selectors expose their actual composition axes; compact mobile cards open Details from Enter/Space; detail focus is contained and returned; and mobile sheets retain explicit Close, 44px entry targets, and safe-area padding. These changes apply to the affected in-context shipping Portfolio component and are called out here rather than hidden as documentation cleanup. The independent observer also exposed two pre-existing implementation/contract mismatches: the forfeit fixture already renders a Won settlement, so its expectation now records Won, and the recalculated Sports combo now keeps “Recalculated” visible in both its card/detail and pick-count variants. The separate local-audit review exposed a third: Crypto Settling claimed Potential payout without displaying it. The shared local card/detail builder now renders Amount plus the applicable Potential payout, Return, or Refunded metric, while continuing to omit invented shipping actions. None of these corrections merges or retires a state.

## Product decisions still required

These are deliberately unresolved. They must not be changed as cleanup work without product-owner approval.

1. **PORT-D001 — Compact controls versus the documented visible-button contract.** The existing contract and tests require visible pressed-button groups and prohibit dropdowns. The proposed compact toolbar/combobox treatment conflicts with that rule. This implementation adds a complete **Browse all scenarios** disclosure and reduces discovery risk, but keeps the current controls until the product owner chooses which contract wins.
2. **PORT-D002 — Shipping renderer normalization.** The typed `market-entry`, `contest-entry`, and `streak-entry` boundaries are established, but existing shipping markup has not been visually normalized across categories. Any extraction or copy change that alters metric order, terminology, evidence, actions, assets, or spacing must be proposed with before/after evidence and approved before rollout. The current decision queue is concrete:
   - **Reviewer taxonomy:** Sports uses **Operations**, while Culture exposes **Standalone Yes/No** beside **Binary**. Both may need clearer outsider-facing labels, but their current state meanings remain preserved until replacement copy is approved.
   - **Resolved-status cue:** the resolved multiple-entry Contest card communicates its result through the card content and detail, but does not add a separate **Resolved** or **Settled** badge. Product must choose whether that cue belongs on every terminal card.
   - **Action hierarchy:** Share changes between primary and neutral emphasis across the existing lifecycle fixtures. Product must confirm whether that lifecycle emphasis is intentional before it is standardized.
   - **Category assets:** some Streak weather-history rows intentionally have no category artwork. Product must choose an approved weather asset, a neutral fallback, or an icon-free row before the empty tile treatment changes.

   Dismissal behavior is not part of this open queue: the affected shipping mobile detail now uses the shared visible Close action, keyboard containment, Escape dismissal, and focus return described above.
3. **State retirement or merging.** No candidates are approved. A future proposal must name the exact state IDs, replacement mapping, documentation impact, URL compatibility, and in-context component impact.

## Self-review evidence

| Gate | Result |
| --- | --- |
| Registry validation | Pass: the build executes unique-ID, fixture, parity, anatomy, financial, viewport, pick-range, provenance, and non-empty-domain validation |
| State conservation | Pass: the complete 68-record runtime registry matches the live baseline; mapping or semantic differences from the protected digest-anchored snapshot require an exact approved record and ledger decision |
| Shipping pairability | Pass: every shipping scenario, including all six Streaks states and resolved contests, has a card hook and matching detail-template hook |
| Shipping semantic observation | Pass: independently extracted card/detail source satisfies required/prohibited anatomy and financial meaning; multiple-entry contests render their switcher and one-entry contests prohibit it |
| Local-audit semantic observation | Pass: all five non-shipping Crypto states execute the shared presentation builder and independently match anatomy, timed-window evidence, and financial meaning |
| Grouped-control integrity | Pass: Crypto uses composition and Contests uses entry count as the first axis; switching groups preserves a matching lifecycle |
| Active provenance and scoped status | Pass: local Crypto pairs visibly say **Local lifecycle audit · non-shipping**; Portfolio audit completion does not relabel all of Phase 0 complete |
| Documentation conservation | Pass: preservation, conflict, normalization, and retirement policies are explicit; an automated repository scan exactly reconciles all 25 Portfolio Markdown sources, while digest-anchored selected content protects every Normative source from accidental prose loss |
| Production build | Pass |
| Automated regression | Pass: the complete repository test command passed on 2026-08-12; the durable evidence is the command result, not a hardcoded global test count |
| Rendered desktop review | Pass: all six representative domain pairs render at the true 1200px product width with no page-level horizontal overflow; the nine-pick partial-void card and sidepanel both retain Recalculated |
| Rendered responsive review | Pass: all six representative domain pairs render at the true 768px product width with sidepanels and no page-level horizontal overflow |
| Rendered mobile review | Pass: all six representative domain pairs render at the true 390px product width with bottom sheets and no page-level horizontal overflow |
| Mobile interaction review | Pass: the shipping compact-card control opens from Enter and Space; focus enters and remains in the dialog; Escape restores the exact invoking control; Close and multi-entry tabs measure 44 × 44px or taller |
| Visual evidence matrix | Pass: six domains × three viewports are recorded in the dated verification ledger with 18 saved route captures and focused sidepanel/dialog evidence |
| Resolved contest repair | Pass: the resolved two-entry NBA card and sidepanel render from a stable deep link; both entry buttons exist and selecting Entry 2 replaces the roster |
| Coverage | Pass: eight matrix families cover every registered domain and all three review viewports |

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
