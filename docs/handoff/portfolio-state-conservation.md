# Portfolio state conservation ledger

This ledger prevents a documented or implemented Portfolio state from disappearing or silently changing meaning during the shared-renderer migration. The canonical scenario behavior lives in `app/portfolio/registry.ts`; each live record in [portfolio-scenario-baseline.json](./portfolio-scenario-baseline.json) stores both its ID/domain/archetype/fixture/provenance mapping and its normalized semantic contract. The semantic contract covers axes, composition, lifecycle, pick/entry ranges, parity groups, required/prohibited anatomy, financial meaning, viewports, legacy IDs, and local-renderer selectors. The independent [portfolio-state-change-approvals.json](./portfolio-state-change-approvals.json) file preserves the immutable original 68 records and records any product-owner-approved destructive or semantic change. A second anchored digest protects the original 68 reviewer-facing `label`, `groupLabel`, `choiceLabel`, and explicit `result` values, so result-copy drift cannot bypass the normalized structural snapshot. The live inventory is **92 scenarios: 67 retained protected originals after the approved `PORT-D007` retirement plus 25 documented additions**. The test suite compares the runtime registry to the live baseline and every protected record to that separate snapshot.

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
| Sports operations | Delayed, Suspended, Rescheduled, Postponed, Canceled, Settlement pending, Stat corrected, No contest | Preserve and register; `nfl-forfeit` retired by `PORT-D007` |
| Sports combo | Pregame, Live, Won, Lost, one pick voided/recalculated, fully voided/refunded; 2–9 picks | Preserve the original records and add Pregame without remapping them |
| Mentions | Protected Single Active at exactly one pick; protected `multiple` Scheduled, Live, Closed/pending, Won, Lost, partial void, and full void records retain their original 1–9 ranges | Preserve every ID, axis, range, fixture, and provenance. Reviewer-visible composition is derived non-destructively: one pick is Single; 2–9 are Multiple. |
| Crypto | Protected `single-window` and `multi-window` keys across Active, Settling, Won, Lost, and Voided; shipping examples are BTC across eight windows and BTC/ETH/SOL across two windows | Preserve the stable keys and retain explicit local-audit provenance where shipping fixtures do not exist; do not treat the keys as reliable customer taxonomy or remap them without PORT-D005 approval. |
| Culture/general | Standalone No Active/Won/Lost/Void; binary Active/Won/Lost/Void; multi-outcome Active/Won/Lost/Void. Underlying pick facts remain Open/Resolved Yes/No. | Preserve the original generic Resolved IDs and fixtures; additive records complete Won/Lost/Void coverage. A Void refunds the full stake and shows no payout. |
| Contests | Scheduled, Live, Won, and Lost for the complete **1 entry** and **Multiple entries** shapes | Preserve the original generic Resolved IDs and fixtures; expose the one-entry result as Won and the existing multiple-entry no-prize result as Out of money/Lost, then use the additive records for the opposite result in each shape. This is an Entry-shape selector, not an arbitrary numeric count. Void is Decision required. |
| Streaks active | Ready, Voided pick, Pending pick | Preserve and expose through stable review URLs; a voided pick leaves the streak Active, so entry-level Void is N/A |
| Streaks terminal | Completed 25/25 → Won; Incorrect/ended → Lost; Time expired → Expired and may still award its approved bonus | Preserve, add to the canonical matrix, and expose through stable review URLs without collapsing Expired into Lost |

## Documented additions to the protected 68

These 25 records are additive only. Their full card/detail evidence is defined in [Portfolio scenario contract](./portfolio-scenarios.md); none authorizes a protected-record edit.

| Scenario ID | Missing matrix cell now covered |
| --- | --- |
| `nfl-combo-pregame` | Sports Combo · Pregame |
| `nfl-spread-won` | Sports Spread / puck line · Won |
| `nfl-spread-lost` | Sports Spread / puck line · Lost |
| `nfl-total-lost` | Sports Full-game total · Lost |
| `nfl-game-prop-live` | Sports Game props · Live |
| `nfl-game-prop-won` | Sports Game props · Won |
| `nfl-game-prop-lost` | Sports Game props · Lost |
| `nfl-prop-won` | Sports Player props · Won |
| `general-binary-no-won` | Culture/general standalone No · Won |
| `general-binary-no-lost` | Culture/general standalone No · Lost |
| `culture-binary-lost` | Culture binary · Lost |
| `culture-awards-lost` | Culture multi-outcome · Lost |
| `contest-lost-one` | Contest one-entry · Lost |
| `contest-won-multi` | Contest multiple-entry · Won |

## Non-destructive reviewer derivation

The Mention controls do not rewrite the protected semantic contract. `portfolioMentions` continues to select one of the existing lifecycle fixtures, including the seven records whose protected family/composition is `multiple` and whose semantic pick range remains `1–9`. `portfolioMentionsPicks` derives the reviewer-facing label: `1` is **Single selection** and `2`–`9` are **Multiple selections**. A one-pick Scheduled, Live, Closed, Won, Lost, or full-void rendering is therefore visible Single evidence backed by the same protected fixture; it is not a remap or a duplicate scenario. The protected `mentions-single-active` fixture remains exactly one pick.

The derivation must never expose a contradictory control combination. Choosing Single writes `1`. Choosing Multiple restores the last valid in-session value from `2`–`9` or uses `2` when none exists. Missing, invalid, zero, and out-of-range count values resolve to `1` on first load. Lifecycle is preserved wherever a destination exists. Explicitly choosing Multiple from `mentions-single-active` switches to `mentions-scheduled`; a direct link that instead supplies the one-pick-only fixture with `2`–`9` preserves that fixture and canonicalizes the count to `1`. One-pick `mentions-partial-void` switches to `mentions-void` because voiding the only pick voids the entry. Card and detail receive the same canonical scenario and count.

## Existing URL state

The migration preserves `portfolioDomain`, `portfolioViewport`, `portfolioSports`, `portfolioSportsPicks`, `portfolioMentions`, `portfolioMentionsPicks`, `portfolioCrypto`, `portfolioCulture`, and `portfolioContests`. It adds `portfolioStreaks` without deleting or repurposing a scenario selector. `portfolioDomain` accepts the six registry families and defaults unsupported or absent values to Sports while preserving every family's scenario and composition values; it does not add a domain, state, scenario, fixture, provenance value, or baseline record. `portfolioViewport=both` is presentation-only: it is the first/default review value and stacks the fluid full-width desktop evidence first, with mobile below, without changing any scenario's conserved viewport contract. Focused `desktop`, `responsive`, and `mobile` links remain valid. The legacy Sports `comboSize` alias remains accepted only when the canonical `portfolioSportsPicks` value is absent; copied links write the canonical key. Unsupported scenario keys and invalid dependent combinations canonicalize to registered combinations before rendering rather than leaving the URL and controls in disagreement.

## Conflicts requiring a product decision

| Decision | Conflict | Current disposition | Approval required before |
| --- | --- | --- | --- |
| PORT-D001 | The proposed compact combobox toolbar conflicts with the current visible pressed-button/no-dropdown contract. | Open; preserve the current visible pressed-button controls. | Changing the control model or its acceptance tests |
| PORT-D002 | A visually normalized shared shell could remove meaningful category-specific metric, evidence, action, or terminology differences. | Open; the six category views preserve existing category presentation while proving shared behavior through their real components. | Applying a normalization to any category |
| PORT-D003 | Culture/general entry-level Void result contract. | Approved 2026-08-13: expose Void/refunded for every Culture entry shape; refund the full stake and omit payout. | Changing Culture Void settlement or financial treatment |
| PORT-D004 | Contests has no approved Void result contract. | Decision required; expose only Scheduled/Live/Won/Lost and do not infer void behavior. | Adding Contest Void controls, copy, state, or financial treatment |
| PORT-D005 | Protected Crypto keys say `single-window` and `multi-window`, while the shipping fixtures are BTC across 8 windows and BTC/ETH/SOL across 2 windows. | Actual-shape reviewer labels are corrected. Decision required only for renaming/remapping the protected keys or fixtures; preserve the stable keys and URLs until then. | Renaming the Crypto composition axis or remapping its fixtures |
| PORT-D006 | Shipping contains unregistered Daily Mention, BTC closest-price, Tweet-wars, and Outcast Contest details plus category-specific partial-roster examples; Survivor and Lineups have no Portfolio detail fixture. | Decision required; preserve and classify the existing implementations through the reverse-closure manifest, but do not claim mechanic-level scenario completeness. | Defining or registering a Contest mechanic/category axis, lifecycle/result cells, entry-count limits, evidence anatomy, or financial treatment |

| PORT-D008 | Phase 0 NFL Portfolio review labels and composition controls had drifted from the later Phase 6 catalog. | Approved 2026-08-14: Phase 6 is authoritative; Phase 0 mirrors it, with four named supplemental regression fixtures kept separate. | Changing the Phase 6 parity set, labels, mappings, operational outcomes, or live-Combo-only count rule |

New conflicts discovered during implementation must be added here before either documentation or in-context behavior changes.

## Proposed retirements or normalizations requiring approval

`PORT-D007` approves retirement of the unsupported NFL forfeit lifecycle. `PORT-D008` approves the Phase 6-to-Phase 0 NFL Portfolio reconciliation. PORT-D002 remains a proposal only.

## Approved baseline changes

| Decision | Scenario | Approved change | Approval evidence | Status |
| --- | --- | --- | --- | --- |
| PORT-D007 | `nfl-forfeit` | Retire the unsupported NFL forfeit lifecycle, fixture, and review route | User instruction: “thought we got rid of Forfeit as a concept” | Approved |
| PORT-D008 | Phase 6 NFL catalog → Phase 0 parity subset | Treat Phase 6 as the source of truth; mirror every fixture, label, market assignment, mapping, operational outcome, and the live-Combo-only 2–9 control; keep four Phase 0-only regression fixtures explicitly supplemental | User instruction: “NO phase 6 is the latest source of truth” | Approved |

## Authorized reviewer-label normalization

The product owner explicitly requested that generic **Resolved** controls reveal the actual Won/Lost/void result instead of hiding it. This does not retire, remap, or change provenance for any protected record: the original IDs, fixtures, axes, and factual resolved lifecycle remain intact. The reviewed normalization is now independently digest-anchored in the test suite:

| Protected scenario | Previous review label | Current review label / result | Authorization |
| --- | --- | --- | --- |
| `culture-binary-resolved` | Resolved | Won / `won` | User instruction in this task: “where is win/lost/void” and “make sure there arent missing states per category” |
| `culture-awards-resolved` | Resolved | Won / `won` | Same explicit instruction |
| `contest-resolved-one` | Resolved | Won / `won` | Same explicit instruction |
| `contest-resolved-multi` | Resolved | Out of money / `lost` | Same explicit instruction; the existing fixture already depicts a no-prize result |

Any future change to those labels or result classifications must update the guarded expectation and be called out for product-owner review; editing the live baseline alone cannot authorize it.
