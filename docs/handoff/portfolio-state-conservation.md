# Portfolio state conservation ledger

This ledger prevents a documented or implemented Portfolio state from disappearing or silently changing meaning during the shared-renderer migration. The canonical scenario behavior lives in `app/portfolio/registry.ts`; each live record in [portfolio-scenario-baseline.json](./portfolio-scenario-baseline.json) stores both its ID/domain/archetype/fixture/provenance mapping and its normalized semantic contract. The semantic contract covers axes, composition, lifecycle, pick/entry ranges, parity groups, required/prohibited anatomy, financial meaning, viewports, legacy IDs, and local-renderer selectors. The independent [portfolio-state-change-approvals.json](./portfolio-state-change-approvals.json) file preserves the original 68 records and records any product-owner-approved destructive or semantic change. The test suite compares the runtime registry to the live baseline and the complete live records to that protected snapshot.

## Decision policy

- Preserve every state by default.
- A documentation/prototype conflict is a decision for the product owner. Keep both sides until that decision is recorded.
- A proposed cross-category normalization is a decision for the product owner when it changes existing behavior.
- A state may be merged or retired only after explicit product-owner approval.
- Streaks is required Portfolio scope.

## Fail-closed baseline governance

The protection snapshot is intentionally separate from the live baseline and has a digest anchored in `tests/portfolio-registry.test.mjs`. Do not edit or regenerate `protectedScenarios`. If either a mapping or semantic contract changes, tests fail even when the live baseline and registry are edited to match.

Use the following change path:

1. **Addition:** add the scenario to the runtime registry and `portfolio-scenario-baseline.json`. Add an `additionDocumentation` entry with `addedOn`, `documentedIn`, and a meaningful `summary`; the declared handoff document must contain the scenario ID. Update the affected in-context prototype and tests in the same change. Product-owner approval is not required merely to add coverage.
2. **Retirement, remap, provenance change, or semantic change:** leave `protectedScenarios` untouched. A semantic change includes lifecycle, composition, family, pick/entry range, parity, required/prohibited anatomy, financial meaning, viewport, legacy mapping, or local-renderer-selector changes behind an existing ID. Add one entry to `approvedChanges` in `portfolio-state-change-approvals.json` with the complete protected `from` record, the proposed complete `to` record (or `null` for retirement), the correct change type, `status: "approved"`, the product owner's name and approval date, a traceable approval reference, and the rationale. Add the same `PORT-D###` decision to the approved-changes table below. Only then update the live baseline, registry, documentation, and affected in-context prototype together.
3. **Rejected or pending proposal:** record it in “Conflicts requiring a product decision,” not in `approvedChanges`, and preserve the current state.

The automated gate validates the approval record and its exact before/after mapping and semantic contracts, but it cannot authenticate a person's identity. Repository ownership or required review should restrict changes to the approval ledger and this file to the product owner or their delegate. That external review control is the trust boundary; the local test prevents accidental, baseline-only, or same-ID semantic changes.

## Existing review state families

| Family | Existing states | Disposition |
| --- | --- | --- |
| Sports single | Moneyline, spread/puck line, total, game prop, player prop across applicable Pregame, Live, Won, Lost, Push, and Void states | Preserve and register |
| Sports operations | Delayed, Suspended, Rescheduled, Postponed, Canceled, Settlement pending, Stat corrected, No contest, Forfeit | Preserve and register |
| Sports combo | Live, Won, Lost, one pick voided/recalculated, fully voided/refunded; 2–9 picks | Preserve and register |
| Mentions | Single Active; multi Scheduled, Live, Closed/pending, Won, Lost, partial void, full void; 1–9 picks where supported | Preserve and register |
| Crypto | Single- and multi-window Active, Settling, Won, Lost, Voided | Preserve and register; retain explicit local-audit provenance where shipping fixtures do not exist |
| Culture/general | Standalone No Active; binary Open/Resolved; multi-outcome Open/Resolved | Preserve and register |
| Contests | Scheduled, Live, Resolved with one or multiple entries | Preserve and register |
| Streaks active | Ready, Voided, Pending | Preserve, add to the canonical matrix, and expose through stable review URLs |
| Streaks resolved | Completed 25/25, Time expired, Incorrect/ended | Preserve, add to the canonical matrix, and expose through stable review URLs |

## Existing URL state

The migration preserves the existing `portfolioDomain`, `portfolioViewport`, `portfolioSports`, `portfolioSportsPicks`, `portfolioMentions`, `portfolioMentionsPicks`, `portfolioCrypto`, `portfolioCulture`, and `portfolioContests` parameters. It adds `portfolioStreaks` without deleting or repurposing an existing parameter. `portfolioDomain=master` is a documentation destination only: it selects the category-agnostic architecture reference while preserving all six family selectors, but it does not add a domain, state, scenario, fixture, provenance value, or baseline record. `portfolioViewport=both` is likewise presentation-only: it becomes the first/default review value and combines the existing desktop and mobile evidence without changing any scenario's conserved viewport contract. Focused `desktop`, `responsive`, and `mobile` links remain valid. The legacy Sports `comboSize` alias remains accepted when the canonical pick-count parameter is absent.

## Conflicts requiring a product decision

| Decision | Conflict | Current disposition | Approval required before |
| --- | --- | --- | --- |
| PORT-D001 | The proposed compact combobox toolbar conflicts with the current visible pressed-button/no-dropdown contract. | Open; preserve the current buttons and Browse all disclosure. | Changing the control model or its acceptance tests |
| PORT-D002 | A visually normalized shipping master could remove meaningful category-specific metric, evidence, action, or terminology differences. | Open; the Master documentation reference demonstrates shared structure without changing existing category presentation. | Applying a normalization to any category |

New conflicts discovered during implementation must be added here before either documentation or in-context behavior changes.

## Proposed retirements or normalizations requiring approval

None approved. PORT-D002 is a proposal only. Every candidate remains implemented, mapped in the locked baseline, and documented until the product owner records an explicit decision here.

## Approved baseline changes

| Decision | Scenario | Approved change | Approval evidence | Status |
| --- | --- | --- | --- | --- |
| — | — | No retirements, remaps, or provenance changes are approved. | — | None approved |
