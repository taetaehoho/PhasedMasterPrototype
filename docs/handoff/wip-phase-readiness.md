# WIP phase readiness contract

Every WIP phase starts with the structured entry in `app/wip-phase-contracts.json`. The component breakdown renders that entry as its first card, and the build fails if phases 13–22 lose their contract or advance status without a phase-specific executable handoff report.

Viewport and review evidence lives separately in `app/wip-phase-evidence.json`. This prevents the contract from being silently rewritten to match a failed implementation. The WIP readiness report joins the two sources and displays only pre-handoff design evidence: 1512px, 768px, 390px, surface coverage, state coverage, and open questions.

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
- The prototype, readable contract, and executable checks are reconciled in the same change.
- Open questions become a contract decision or a blocking ticket before handoff.

## Change rule

Do not mark a phase Ready for handoff by editing the phase status alone. Add its phase-specific executable report, identify it with `data-handoff-contract-phase`, attach the reviewed evidence, then update the status. The build check treats missing coverage as a failure.

The product workflow is **WIP → Ready for handoff → engineering build → product QA → Complete**.

The build blocks **Ready for handoff** unless all three prototype viewport results are `pass`, the declared surfaces and states exactly match the evidence coverage, and open questions are resolved or ticketed. It does not require staging QA before handoff.

The build blocks **Complete** until the engineering implementation has a dated QA artifact, approved visual evidence, and a named accessibility review. Those post-build fields are intentionally excluded from the WIP report.

## Approved exceptions

Design-system exceptions live in `app/design-contract-exceptions.json`. Each record must include an ID, component, property, approved value, reason, and approver. The readiness check rejects incomplete records. An exception is a deliberate contract value, not permission to leave an unexplained hardcoded value in a component.
