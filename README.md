# Longshot markets and Home prototype

This repository contains the cumulative Longshot product prototype for the Contest lobby refresh, market launches, Home Lobby, Social, Search, and personalization.

## Current phase order

0. Universal foundations
1. Contest lobby UI refresh (denser UI)
2. Referral invite count sidepanel card
3. Earnings-call Mentions
4. NFL market launch • Sep 9
5. Home Lobby
6. Recent winners section
7. Settings UI refresh (Can pick up whenever)
8. NHL market launch • Sep 29
9. Following profiles and community picks (social)
10. NBA market launch • Oct 20 projected
11. Novel and culture markets
12. Search foundation
13. Advanced search
14. Popular players
15. Pick Back Up (Personalized home section)
16. Final

The phases are cumulative. A selected phase may show only routes, navigation, fixtures, Search results, Portfolio types, and Home sections available by that point.

## Documentation

The implementation handoff is the source of truth:

- [Handoff overview](./docs/handoff/README.md)
- [Scope and sequencing](./docs/handoff/scope-and-sequencing.md)
- [Route and state matrix](./docs/handoff/route-state-matrix.md)
- [Feature requirements](./docs/handoff/feature-requirements.md)
- [Shared component contracts](./docs/handoff/shared-components.md)
- [Acceptance and handoff checklist](./docs/handoff/acceptance-and-handoff.md)
- [Design-system mapping](./DESIGN_SYSTEM_NOTES.md)

## Run locally

Requires Node.js 22.13 or newer.

```bash
npm install
npm run dev
```

Use `npm run build` for the production verification build.
