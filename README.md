# Longshot markets and Home prototype

This repository contains the cumulative Longshot product prototype for the Contest lobby refresh, market launches, Home Lobby, Social, Search, and personalization.

## Current phase order

0. Universal foundations
1. Contest lobby UI refresh (denser UI)
2. Referral invite count sidepanel card
3. Earnings-call Mentions
4. Novel and culture markets
5. Home Lobby
6. NFL market launch • Sep 9
7. Market lobby + Recent winners section
8. Settings UI refresh (Can pick up whenever)
9. Transaction history
10. Following profiles and community picks (social)
11. Search foundation
12. Trending markets
13. Culture and mentions activity feed
14. NHL market launch • Sep 29
15. NBA market launch • Oct 20 projected
16. Advanced search
17. Popular players
18. Your updates (Personalized home section)
19. Final

Outside the cumulative order:

20. Completed contest nudge (Ready for handoff)

The phases are cumulative. A selected phase may show only routes, fixtures, Search results, Portfolio types, and Home sections available by that point. The one intentional shell exception is the signed-in desktop header in product context for Phases 1–2, where Mentions remains visible but disabled until its Phase 3 launch. Culture is absent before Phase 4 and Home is absent through Phase 4; Phase 5 prepends Home to produce the fixed one-line order `Home / Contests / Crypto / Mentions / Culture / Portfolio / Leaderboard`. Phase 6 replaces the direct market labels with the Markets parent and inline market hierarchy as NFL launches. Phase 0 remains a private component catalogue with no product header.

Phase 20 is an appendix, not a build step. It records screens that already ship in production and have no up-to-date representation in the prototype, reproduced with production's own values so the record stays accurate as the prototype's surfaces move on. Appendix material is never cumulative and never appears inside Phases 0-19; it is excluded from the `FINAL_DEMO_PHASE` boundary that every cumulative gate reads, so `Next phase` still stops at 19 and the appendix is reached from the phase list or `?phase=20`. The first entry is the contest detail page.

## Documentation

The implementation handoff is the source of truth:

- Published references are recorded in the dated handoffs below. Confirm the live Sites version and deployed commit at release time; this repository does not treat a private deployment version as a durable source of truth.
- [Current GitHub handoff — 2026-08-19](./docs/handoff/github-handoff-2026-08-19.md) — verified private Sites version 694 boundary and GitHub preflight; no GitHub push or pull request is implied
- [Tuesday GitHub handoff — 2026-08-18](./docs/handoff/github-handoff-2026-08-18.md) — historical local candidate boundary
- [Monday published handoff — 2026-08-17](./docs/handoff/github-handoff-2026-08-17.md) — historical private Sites version 571 boundary
- [Sunday published handoff — 2026-08-16](./docs/handoff/github-handoff-2026-08-16.md) — historical private Sites version 517
- [Friday published handoff — 2026-08-14](./docs/handoff/github-handoff-2026-08-14.md) — historical private Sites version 462
- [Thursday GitHub handoff — 2026-08-13](./docs/handoff/github-handoff-2026-08-13.md)
- [Wednesday GitHub handoff — 2026-08-12](./docs/handoff/github-handoff-2026-08-12.md) — historical version 306 candidate
- [Historical cumulative candidate record — 2026-08-12](./docs/handoff/my-entries-release-candidate-2026-08-12.md)
- [Handoff overview](./docs/handoff/README.md)
- [Tuesday GitHub handoff — 2026-08-11](./docs/handoff/github-handoff-2026-08-11.md)
- [Scope and sequencing](./docs/handoff/scope-and-sequencing.md)
- [Route and state matrix](./docs/handoff/route-state-matrix.md)
- [Feature requirements](./docs/handoff/feature-requirements.md)
- [Shared component contracts](./docs/handoff/shared-components.md)
- [Transaction history contract](./docs/handoff/transaction-history.md)
- [Recent Winners and market-lobby contract](./docs/handoff/recent-winners-market-lobby.md)
- [Acceptance and handoff checklist](./docs/handoff/acceptance-and-handoff.md)
- [Design-system mapping](./DESIGN_SYSTEM_NOTES.md)

## Run locally

Requires Node.js 22.13 or newer.

```bash
npm install
npm run dev
```

Use `npm run build` for the production verification build. Use `npm run typecheck` for the separate static TypeScript audit; the Vite/Vinext build does not typecheck by itself, so typecheck diagnostics must be reviewed before a release claim.
