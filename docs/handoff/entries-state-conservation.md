# My Entries state conservation

This ledger prevents the scenario review system from silently deleting a market shape, lifecycle, outcome, evidence arrangement, surface rule, URL, fixture, or handoff requirement.

## Preservation rule

Preserve every state by default. A baseline item may be removed only when the product owner approves the removal and the same change records:

- the retired stable ID;
- its replacement ID, when one exists;
- a backward-compatible URL alias or an explicit migration;
- the affected shipping and in-context components;
- the documentation decision and regression evidence.

No removals are approved at this baseline.

## Executable baseline

The executable inventory lives in `app/entries/registry.ts`. It covers every valid semantic combination of:

- Sports market shape, one or 2–9 picks, state, and evidence preset;
- Mention side, 1–9 phrases, state, and evidence preset;
- Crypto asset/window composition and supported settlement condition;
- Culture binary/multi-outcome composition and supported result;
- desktop and mobile behavior;
- no-entry behavior; and
- entry-count equivalence classes `none`, `1`, `4`, `9`, and `12`.

The count classes prove omission, singular, ordinary density, the documented nine-card review point, and an above-nine value. Submitted-entry count remains otherwise unbounded.

The legacy query keys remain conserved in `ENTRY_LEGACY_QUERY_KEYS`. Existing valid links keep their meaning; invalid or legacy values are rewritten to canonical equivalents.

## Pull-request gate

Every implementation change must pass these checks:

1. Stable scenario IDs remain unique.
2. Every legacy market row and state key still has registry coverage.
3. Every scenario declares desktop and mobile expectations.
4. Every comparison group classifies all four domains as shared, intentional, or unsupported.
5. Every non-unsupported comparison mapping points to a real scenario.
6. Documentation, route contracts, fixture builders, and tests move atomically.
7. A shipping-component correction is verified on the documentation surface and every affected in-context page.

If current in-context behavior conflicts with a documented shared invariant, the invariant wins, but the conflict is flagged to the product owner in the drift report before it is treated as an intentional product change.
