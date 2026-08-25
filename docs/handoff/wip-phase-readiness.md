# WIP phase readiness contract

Every WIP phase starts with the structured entry in `app/wip-phase-contracts.json`. The component breakdown renders that entry as its first card, and the build fails if phases 13–22 lose their contract or advance status without a phase-specific executable handoff report.

## Source precedence

When sources disagree, use this order:

1. The approved structured or executable contract is authoritative.
2. Named design-system tokens implement the contract where the token scale contains the approved value.
3. A deliberate exception must be named in the component contract and checked explicitly. A code comment alone is not a contract.
4. The in-context prototype and component breakdown must render the same shipping component and fixture. Neither silently rewrites the contract to match itself.
5. Screenshots and prose are supporting evidence, not independent specifications.

## Required handoff evidence

A WIP phase cannot become Ready for handoff until all of the following are present and reviewed:

- One shared data source drives feature availability anywhere the same destination appears, including navigation and footer links.
- The in-context surface and component breakdown use the same renderer and data.
- Desktop at 1512px, responsive at 768px, and mobile at 390px are reviewed.
- Mobile review verifies 44px minimum interactive targets and responsive spacing.
- Inspector review verifies font family, font size, font weight, tracking, spacing, radius, fill, and target geometry.
- Every intentional token exception is named in the contract with its approved value.
- The prototype, readable contract, executable checks, and QA evidence are reconciled in the same change.
- Open questions become a contract decision or a blocking ticket before handoff.

## Change rule

Do not mark a phase Ready for handoff by editing the phase status alone. Add its phase-specific executable report, identify it with `data-handoff-contract-phase`, attach the reviewed evidence, then update the status. The build check treats missing coverage as a failure.
