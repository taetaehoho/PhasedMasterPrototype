# GitHub preparation — Phase 13 review consolidation — August 29, 2026

This record prepares the current Phase 13 Culture/Mention activity, Resolution rules, and Comment pick chip updates for GitHub review. The candidate is not pushed, merged, or opened as a pull request.

## Candidate scope

- **Reviewer navigation:** component 0 combines Handoff readiness with the Aug 27 releases 267–270 log. Component 1 is the per-market Rules specimen. Component 2 combines Culture and Mention Activity behind a reviewer-only switch. Component 3 is Comment pick chip. Analytics follows at component 4.
- **Culture and Mention activity:** the combined specimen still mounts the canonical `MarketSocialPanel`; the switch changes only the reviewed fixture. Culture and Mention retain their distinct data, lifecycle, entry, and copy behavior.
- **Responsive specimen width:** the desktop Activity / Chat / Resolution rules specimen uses the real up-to-848px main-column width instead of the former 360px trade-rail width. Responsive uses its available 736px measure and mobile uses its available 358px measure without horizontal overflow.
- **Resolution rules:** one sentence-case Phase 0 accordion renders per selectable Culture question or Mention term. Accordions use raised surface colors, no strokes or dividers, `font-weight: 400`, a two-line visible clamp, complete accessible names and expanded content, flat right-aligned Longshot source attribution, no common bottom source row, and wrapper-free mobile Info composition.
- **Comment pick chip examples:** the dedicated specimen visibly includes fit-at-rest, `+2` combo, measured overflow, and long-combo cases.
- **Ticker response:** pointer hover or keyboard focus starts measured-overflow motion immediately instead of waiting through a percentage-based lead-in. Duration is recalculated for the full 0%–88% movement window so travel remains 24px per second with a 3.5-second minimum leg. The 12% far-end hold, fixed Yes/No prefix, complete accessible name, feathering, reset, and reduced-motion fallback remain.

## Explicitly unchanged

- The product does not gain a Culture/Mention toggle; that control exists only in Components review.
- Activity, Chat, Resolution rules / mobile Info, profile destinations, entry privacy, composer behavior, and lifecycle rules remain owned by their shipping renderers.
- Outcome rows, derivative cards, Slip, Portfolio, Community Picks, and related-market rows do not gain Rules accordions.
- Historical release 279 and version 286 links remain evidence for their own boundaries only.

## Review routes

- Handoff readiness + latest updates: `?phase=13&section=components&component=0&viewport=desktop`
- Per-market Rules accordions: `?phase=13&section=components&component=1&viewport=desktop`
- Culture + Mention activity: `?phase=13&section=components&component=2&viewport=desktop`
- Comment pick chip: `?phase=13&section=components&component=3&viewport=desktop`
- Mobile Comment pick chip: `?phase=13&section=components&component=3&viewport=mobile`

## Verification boundary

The candidate passes the focused Phase 13 source tests, documentation tests, WIP contract consistency checks, production build, and the rendered Phase 13 browser gate across all 12 canonical scenarios at 1512px, 901px, 900px, 768px, 721px, 720px, and 390px. Manual review also covers the consolidated navigation, Culture/Mention switch, visible combo/overflow specimens, immediate ticker start, and horizontal-overflow boundary at 1512px, 768px, and 390px.

The exact candidate is published privately as [Sites version 295](https://longshot-sports-phase-20-appendix.kia1400.chatgpt.site/?phase=13&section=components&component=2&viewport=desktop&release=295). Component 3 is the dedicated [Comment pick chip review](https://longshot-sports-phase-20-appendix.kia1400.chatgpt.site/?phase=13&section=components&component=3&viewport=desktop&release=295).

## GitHub boundary

- Target branch: `main` through the repository owner's reviewed push or pull-request workflow.
- Refresh the authenticated remote immediately before push and stop if it contains work not represented by the local remote-tracking state.
- This preparation creates a local commit and private Sites publication only; it does not push, merge, or open a pull request.
