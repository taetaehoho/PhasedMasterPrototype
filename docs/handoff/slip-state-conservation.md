# Slip state conservation

## Preservation rule

Preserve every state by default. A matrix row, domain control state, funding fixture, recovery condition, eligibility condition, settlement state, URL, invariant, or documentation requirement may not disappear merely because the audit surface is reorganized.

The baseline consists of 40 Coverage scenarios, 16 wallet-funding fixtures, five recovery conditions, four eligibility conditions, all exposed domain specimen states, and the cross-cutting requirements in [`slip-scenarios/invariants.json`](./slip-scenarios/invariants.json).

Every legacy item must be canonical, a named variant, an invariant, an alias, or an explicitly approved retirement. [`slip-scenarios/legacy-map.json`](./slip-scenarios/legacy-map.json) records the disposition policy. No removals are approved at this baseline.

## Authority

Retiring a scenario or approving a new domain-specific exception is a decision for the product owner. Validation recognizes the stable owner key `product-owner` and fails closed for an unapproved difference or retirement.

## Cutover gate

Legacy inventories remain in place as characterization snapshots until the documentation-backed registry reports:

- 40/40 scenarios mapped.
- 16/16 baseline funding fixtures retained, plus the Aug 21 first-deposit match fixture exposed in both Eligibility and Funding.
- Explicit coverage for all four domains.
- No missing fixtures or documentation anchors.
- No unexplained domain differences.

Existing tests may be removed only in the same change that introduces equal or stronger conservation or behavioral coverage.
