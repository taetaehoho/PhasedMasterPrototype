# Portfolio state conservation ledger

This ledger prevents a documented or implemented Portfolio state from disappearing or silently changing meaning during the shared-renderer migration. The canonical scenario behavior lives in `app/portfolio/registry.ts`; each live record in [portfolio-scenario-baseline.json](./portfolio-scenario-baseline.json) stores both its ID/domain/archetype/fixture/provenance mapping and its normalized semantic contract. The semantic contract covers axes, composition, lifecycle, pick/entry ranges, parity groups, required/prohibited anatomy, financial meaning, viewports, legacy IDs, and local-renderer selectors. The independent [portfolio-state-change-approvals.json](./portfolio-state-change-approvals.json) file preserves the immutable original 68 records and records any product-owner-approved destructive or semantic change. A second anchored digest protects the original 68 reviewer-facing `label`, `groupLabel`, `choiceLabel`, and explicit `result` values, so result-copy drift cannot bypass the normalized structural snapshot. The live inventory is **75 scenarios: those protected 68 plus seven documented additions**. The test suite compares the runtime registry to the live baseline and every protected record to that separate snapshot.

## Decision policy

- Preserve every state by default.
- A documentation/prototype conflict is a decision for the product owner. Keep both sides until that decision is recorded.
- A proposed cross-category normalization is a decision for the product owner when it changes existing behavior.
- A state may be merged or retired only after explicit product-owner approval.
- Streaks is required Portfolio scope.

## Fail-closed baseline governance

The protection snapshot is intentionally separate from the live baseline and has a digest anchored in `tests/portfolio-registry.test.mjs`. Do not edit or regenerate `protectedScenarios`. The same test independently anchors the original reviewer-facing labels/results, including the explicitly requested Won/Lost normalization below. If either a mapping, structural semantic contract, or protected review label/result changes, tests fail even when the live baseline and registry are edited to match.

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
| Sports combo | Pregame, Live, Won, Lost, one pick voided/recalculated, fully voided/refunded; 2–9 picks | Preserve the original records and add Pregame without remapping them |
| Mentions | Single Active; multi Scheduled, Live, Closed/pending, Won, Lost, partial void, full void; 1–9 picks where supported | Preserve and register |
| Crypto | Single- and multi-window Active, Settling, Won, Lost, Voided | Preserve and register; retain explicit local-audit provenance where shipping fixtures do not exist |
| Culture/general | Standalone No Active/Won/Lost; binary Active/Won/Lost; multi-outcome Active/Won/Lost. Underlying pick facts remain Open/Resolved Yes/No. | Preserve the original generic Resolved IDs and fixtures; per the product-owner instruction in this task, expose their already-evidenced entry result as Won and add missing Won/Lost records. Void is Decision required. |
| Contests | Scheduled, Live, Won, and Lost with one or multiple entries | Preserve the original generic Resolved IDs and fixtures; per the product-owner instruction in this task, expose the one-entry result as Won and the existing multiple-entry no-prize result as Out of money, then add the missing result × entry-count records. Void is Decision required. |
| Streaks active | Ready, Voided pick, Pending pick | Preserve and expose through stable review URLs; a voided pick leaves the streak Active, so entry-level Void is N/A |
| Streaks resolved | Completed 25/25, Time expired, Incorrect/ended | Preserve, add to the canonical matrix, and expose through stable review URLs |

## Documented additions to the protected 68

These seven records are additive only. Their full card/detail evidence is defined in [Portfolio scenario contract](./portfolio-scenarios.md); none authorizes a protected-record edit.

| Scenario ID | Missing matrix cell now covered |
| --- | --- |
| `nfl-combo-pregame` | Sports Combo · Pregame |
| `general-binary-no-won` | Culture/general standalone No · Won |
| `general-binary-no-lost` | Culture/general standalone No · Lost |
| `culture-binary-lost` | Culture binary · Lost |
| `culture-awards-lost` | Culture multi-outcome · Lost |
| `contest-lost-one` | Contest one-entry · Lost |
| `contest-won-multi` | Contest multiple-entry · Won |

## Existing URL state

The migration preserves the existing `portfolioDomain`, `portfolioViewport`, `portfolioSports`, `portfolioSportsPicks`, `portfolioMentions`, `portfolioMentionsPicks`, `portfolioCrypto`, `portfolioCulture`, and `portfolioContests` parameters. It adds `portfolioStreaks` without deleting or repurposing an existing parameter. `portfolioDomain=master` is a documentation destination only: it selects the category-agnostic architecture reference while preserving all six family selectors, but it does not add a domain, state, scenario, fixture, provenance value, or baseline record. `portfolioViewport=both` is likewise presentation-only: it becomes the first/default review value and combines the existing desktop and mobile evidence without changing any scenario's conserved viewport contract. Focused `desktop`, `responsive`, and `mobile` links remain valid. The legacy Sports `comboSize` alias remains accepted when the canonical pick-count parameter is absent.

## Conflicts requiring a product decision

| Decision | Conflict | Current disposition | Approval required before |
| --- | --- | --- | --- |
| PORT-D001 | The proposed compact combobox toolbar conflicts with the current visible pressed-button/no-dropdown contract. | Open; preserve the current buttons and Browse all disclosure. | Changing the control model or its acceptance tests |
| PORT-D002 | A visually normalized shipping master could remove meaningful category-specific metric, evidence, action, or terminology differences. | Open; the Master documentation reference demonstrates shared structure without changing existing category presentation. | Applying a normalization to any category |
| PORT-D003 | Culture/general has no approved entry-level Void result contract. | Decision required; expose only Active/Won/Lost and do not infer refund behavior. | Adding Culture Void controls, copy, state, or financial treatment |
| PORT-D004 | Contests has no approved Void result contract. | Decision required; expose only Scheduled/Live/Won/Lost and do not infer void behavior. | Adding Contest Void controls, copy, state, or financial treatment |
| PORT-D005 | Protected Crypto keys say `single-window` and `multi-window`, while the shipping fixtures are BTC across 8 windows and BTC/ETH/SOL across 2 windows. | Decision required; preserve the stable keys and current controls, and do not treat those labels as reliable customer taxonomy. | Renaming the Crypto composition axis or remapping its fixtures |

New conflicts discovered during implementation must be added here before either documentation or in-context behavior changes.

## Proposed retirements or normalizations requiring approval

None approved. PORT-D002 is a proposal only. Every candidate remains implemented, mapped in the locked baseline, and documented until the product owner records an explicit decision here.

## Approved baseline changes

| Decision | Scenario | Approved change | Approval evidence | Status |
| --- | --- | --- | --- | --- |
| — | — | No retirements, remaps, or provenance changes are approved. | — | None approved |

## Authorized reviewer-label normalization

The product owner explicitly requested that generic **Resolved** controls reveal the actual Won/Lost/void result instead of hiding it. This does not retire, remap, or change provenance for any protected record: the original IDs, fixtures, axes, and factual resolved lifecycle remain intact. The reviewed normalization is now independently digest-anchored in the test suite:

| Protected scenario | Previous review label | Current review label / result | Authorization |
| --- | --- | --- | --- |
| `culture-binary-resolved` | Resolved | Won / `won` | User instruction in this task: “where is win/lost/void” and “make sure there arent missing states per category” |
| `culture-awards-resolved` | Resolved | Won / `won` | Same explicit instruction |
| `contest-resolved-one` | Resolved | Won / `won` | Same explicit instruction |
| `contest-resolved-multi` | Resolved | Out of money / `lost` | Same explicit instruction; the existing fixture already depicts a no-prize result |

Any future change to those labels or result classifications must update the guarded expectation and be called out for product-owner review; editing the live baseline alone cannot authorize it.
