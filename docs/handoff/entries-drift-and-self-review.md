# My Entries drift and self-review

## Decision policy

The category comparison distinguishes four outcomes:

- **Pass** — independently observed shipping output satisfies a shared invariant.
- **Intentional difference** — independently observed output satisfies a documented domain-specific contract.
- **Unsupported** — the domain deliberately does not ship the semantic state.
- **Drift** — rendered output disagrees with the declared contract.

Expectations and observations are separate. `app/entries/registry.ts` declares the expected contract. The comparison observer reads stable attributes and visible shipping output from Sports, Mentions, Crypto, and Culture entry components. A registry declaration cannot mark itself Pass.

## Shared invariants

- Entry-level state and pick-level evidence remain separate.
- A result leads the card identity when the domain has a terminal result.
- Lost entries retain the cause and any remaining facts.
- Live and pending entries retain potential financial treatment.
- Won entries expose settled treatment.
- Lost entries expose zero treatment where a return is represented.
- Void returns the stake and omits an unused multiplier.
- Recalculated entries retain the voided pick and revised financial treatment.
- Mobile heading and no-entry behavior match the shipping surface.
- Desktop and mobile consume the same configured fixture.

Terms such as Hit, Mentioned, Correct, and Resolved Yes are deliberate domain language, not drift.

## Shipping-component correction rule

When a documented shared invariant and current in-context behavior disagree:

The conflict is flagged to the product owner; it is never silently reclassified as an intentional difference.

1. record the observed conflict for product-owner review;
2. fix the owning shipping component or shared helper, not a documentation-only copy;
3. enumerate every consumer of the component or helper;
4. verify documentation desktop/mobile and each affected in-context desktop/mobile page; and
5. land the component change, documentation update, and regression coverage together.

No documentation-only override may conceal shipping drift.

## Current implementation notes

The shipping Sports, Mentions, Crypto, and Culture cards expose stable `data-entry-*` observations in their existing in-context renderers. These attributes report the state, financial mode, and evidence actually chosen by the component. The category comparison then evaluates those observations against the independent registry expectation.

The comparison intentionally reports unsupported states instead of rendering blank or normalized substitute cards.
