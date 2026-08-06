# Longshot FE handoff

This folder is the implementation source of truth for the UI expansion represented by the `marketspage-sports` prototype.

## Documents

- [Scope and sequencing](./scope-and-sequencing.md): launch order, dependencies, exclusions, and cumulative demo behavior.
- [Route and state matrix](./route-state-matrix.md): route availability, authentication, lifecycle, and feature gating by phase.
- [Feature requirements](./feature-requirements.md): acceptance criteria organized by product surface.
- [Shared components](./shared-components.md): reusable component contracts, variants, states, and ownership.
- [Component specimen index](./component-index.md): Components-tab card → specimen wrapper → product renderer → data source → states.
- [Acceptance and handoff checklist](./acceptance-and-handoff.md): definition of ready/done, phase release gates, and required QA evidence.

## Baseline assumptions

- Contests is the current default landing page. Home does not exist in the baseline product and launches as Home Lobby in Phase 6.
- The Contest lobby, Crypto markets, Portfolio, Settings, account panel, and crypto slip already exist.
- The Contest lobby and Settings work are visual refreshes, not net-new routes.
- Portfolio already supports Crypto; it must be extended to the new market taxonomy.
- The existing crypto slip must be extended to new market types and correlation/provider errors as part of each compatible market launch, beginning with the NFL event phase rather than as a standalone phase.
- Account-panel routing, sign out, session expiration, focus handling, and responsive behavior already exist.
- Deposit Match is owned by an earlier project and is consumed here as an upstream dependency.
- NFL launches first as a complete Markets vertical slice: visible top-level NFL discovery, NFL event routes, NFL slip support, and NFL Portfolio lifecycle support. The parent Sports filter appears with NHL in Phase 8, when the hierarchy has more than one supported league; NBA follows in Phase 10 using the same complete-slice contract.
- Earnings-call markets launch in Phase 4. The wider mention category, plus novel and culture markets, launch in Phase 11.
- Following profiles and Community Picks are consolidated into one Social phase before NBA. Profile search is added later with Advanced Search.
- Settings is shown at Phase 7 in the cumulative prototype but is intentionally non-blocking and can be picked up whenever after foundations.
- Popular players is the six-line highest-action section introduced in Phase 14 on Home and the Markets lobby. Pick Back Up is the personalized Home section that follows in Phase 15.

## Required feature-spec format

Every implementation ticket or feature section must contain:

1. **Outcome** — the user-facing result.
2. **Change type** — net new, extension, visual refresh, or upstream integration.
3. **Phase and dependencies** — the earliest phase where it may appear.
4. **In scope** — explicit behaviors and surfaces.
5. **Out of scope** — existing behavior that must not be rebuilt.
6. **Data contract** — required fields, empty values, and fallback behavior.
7. **States** — loading, empty, default, hover/focus, selected, disabled/locked, error, live, and resolved where applicable.
8. **Interactions** — click, keyboard, touch, motion, and recovery behavior.
9. **Responsive behavior** — desktop, narrow desktop, tablet, and mobile expectations.
10. **Accessibility** — semantics, labels, focus order, reduced motion, and announcements.
11. **Analytics** — exposure and interaction events when product instrumentation is required.
12. **Acceptance criteria** — observable, testable statements.
13. **Demo control** — how the prototype exposes the feature and its major states.
14. **Regression boundaries** — existing flows that must continue to work.

Use [Acceptance and handoff checklist](./acceptance-and-handoff.md) as the release gate for every phase. A feature is not complete when only its default visual state is implemented.

Do not use future content to fill an earlier cumulative phase. A phase may only show routes, navigation destinations, search entities, portfolio rows, and modules that are available by that phase.

Phase 0 is limited to universal foundations. Product components are documented and demonstrated only in their owning phase as `n.a Components`, followed by `n.b In context`. Phase-gated navigation, footer links, demo fixtures, and controls must follow the same no-future-leakage rule.
