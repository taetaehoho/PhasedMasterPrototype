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
10. Completed contest nudge (Ready for handoff)
11. Home: Your Updates
12. Following profiles and community picks (social)
13. Culture and mentions activity feed
14. Market context
15. Search foundation
16. Trending markets
17. Your updates • Fast follow
18. NHL market launch • Sep 29
19. NBA market launch • Oct 20 projected
20. Advanced search
21. Popular players
22. Final

The phases are cumulative. A selected phase may show only routes, fixtures, Search results, Portfolio types, and Home sections available by that point. The one intentional shell exception is the signed-in desktop header in product context for Phases 1–2, where Mentions remains visible but disabled until its Phase 3 launch. Culture is absent before Phase 4 and Home is absent through Phase 4; Phase 5 prepends Home to produce the fixed one-line order `Home / Contests / Crypto / Mentions / Culture / Portfolio / Leaderboard`. Phase 6 replaces the direct market labels with the Markets parent and inline market hierarchy as NFL launches. Phase 0 remains a private component catalogue with no product header.

Phase 10 is the handoff-ready completed-contest nudge: it connects the current Contest lobby, Streaks, and Crypto Dailies references; confirms a submitted Streaks pick with **Share your entry**; and reuses the newer Market and Contest cards for inline **While you wait** cross-sells. See [the Phase 10 handoff contract](./docs/handoff/completed-contest-nudge.md). Phase 11 is the deliberately small Your updates MVP: it appears at the top of Home only for eligible live Sports, Mentions, or Culture markets and is otherwise hidden. Phase 17 is the Your updates fast follow; it covers ranked results, reminders, achievements, multi-entry summaries, and broader return-state coverage.

The current cumulative sequence is Phase 12 **Following profiles and community picks**, Phase 13 **Culture and mentions activity feed**, Phase 14 **Market context**, Phase 15 **Search foundation**, Phase 16 **Trending markets**, Phase 17 **Your updates fast follow**, Phase 18 **NHL market launch**, Phase 19 **NBA market launch**, Phase 20 **Advanced search**, Phase 21 **Popular players**, and Phase 22 **Final release-readiness audit**.

## Documentation

The implementation handoff is the source of truth:

- Published references are recorded in the dated handoffs below. Confirm the live Sites version and deployed commit at release time; this repository does not treat a private deployment version as a durable source of truth.
- [GitHub preparation handoff — 2026-08-24](./docs/handoff/github-handoff-2026-08-24.md) — cumulative Phase 9 and Phase 14 correction boundary, latest published as Sites version 126 with customer-facing rules and context across component specimens, the wallet amount beside the mobile avatar, an edge-anchored mobile share sheet, a neutral square share trigger, stable-height Activity/Chat content with a sliding underline, settled winners inside Activity, a single final-result summary, and evidence-only context without pre-resolution opinion history; no GitHub push or pull request is implied
- [Published handoff — 2026-08-23](./docs/handoff/github-handoff-2026-08-23.md) — historical Phase 14 open, single-question resolved, and multi-question resolved Market context boundary published as Sites version 111
- [GitHub handoff — 2026-08-19](./docs/handoff/github-handoff-2026-08-19.md) — historical verified private Sites version 694 boundary and GitHub preflight; no GitHub push or pull request is implied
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
