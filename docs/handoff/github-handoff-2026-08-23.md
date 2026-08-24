# Phase 14 Market context published handoff — 2026-08-23

This record captures the reviewed Phase 14 Market context boundary published to the existing Longshot Sites prototype. It is deployment and implementation evidence, not a claim that the branch was pushed to GitHub or that a pull request exists.

## Published boundary

- **Sites version:** 109
- **Feature source commit:** `dd17215f874f150eceb82941f5ce4d49cd629564`
- **Open market:** [Phase 14 open Market context](https://longshot-sports-phase-20-appendix.kia1400.chatgpt.site/?phase=14&marketState=scheduled&release=109)
- **Resolved market:** [Phase 14 resolved Market context](https://longshot-sports-phase-20-appendix.kia1400.chatgpt.site/?phase=14&marketState=resolved&release=109)
- **Resolved component:** [Phase 14 resolved component at 390px](https://longshot-sports-phase-20-appendix.kia1400.chatgpt.site/?phase=14&section=components&component=3&viewport=mobile&release=109)

## Implemented contract

- Eligible open market details render **What people are saying** directly after outcomes. Two opposing market-specific X posts are the default; one sourced post is an explicitly labelled **Current evidence** exception and zero publishable posts suppresses the section.
- X content uses Longshot’s dark surfaces and tweet anatomy without live embeds, white third-party chrome, card outlines, colored side rails, or visible turquoise/orange all-caps stance headers. Direct **View on X ↗** links retain 44px targets and keyboard focus.
- Optional text-only, image, video-poster, and captioned inline-video paths share `MarketContextMedia`. The resolved 2026 Claude Sonnet 5 evidence uses Anthropic’s official announcement artwork and Claude’s verified launch post.
- Resolved markets replace the open heading with **What happened**. The neutral result comes only from an explicit `settledSide`; current probability never certifies settlement.
- Resolution evidence must be an available direct X post from the matching source identity, map to a known explicitly settled outcome, agree with that result, contain valid publication/review metadata, avoid duplication with pre-resolution takes, and provide captions for inline video. Invalid evidence fails closed.
- Assistive technology receives **Resolution evidence from {author} on X** for the official post. Earlier commentary retains Case for Yes/No semantics and remains inside a collapsed, keyboard-operable **Before resolution** disclosure.
- `marketState=scheduled|resolved` makes both complete in-context states shareable. Components separately covers binary, multi-outcome, one-source fallback, resolved, image, and video presentation states.

## Responsive and visual review

- Reviewed the open and resolved layouts at the component system’s desktop, responsive 768px, and mobile 390px targets.
- Confirmed cards stack without horizontal overflow, long copy wraps, the result date remains readable, media stays inside the card, source links remain reachable, and **Before resolution** starts collapsed and expands.
- Confirmed the published resolved page shows official artwork, a borderless evidence card, no visible stance headings, and the evidence-specific accessible name.

## Automated verification

- Production `vinext build`: pass. The existing bundle-size advisory remains informational.
- Phase renderer and handoff suite: 344 / 344 pass.
- Clean exact-commit Portfolio documentation conservation suite: 12 / 12 pass.
- The main working directory also contained unrelated, unstaged QA documents during verification; they were excluded from the commit and deployment. Their presence changed the broad Markdown-inventory count only, so the protected suite was repeated against the exact clean release commit.

## Remaining evidence and integration work

- Manual screen-reader verification remains pending and must name the reviewer, browser, assistive technology, viewport, and result before the verification ledger can record Pass.
- Production must hydrate and refresh X identity/media through an approved integration and continue to honor X display requirements; reviewed prototype snapshots and official remote artwork are handoff evidence, not a permanent synchronization strategy.
- The repository’s existing TypeScript diagnostics remain separate release-review work. The production bundle and Phase 14 release checks above are passing; this handoff does not relabel the broader type baseline as green.

## Normative sources

- [Market context scenarios](./market-context.md)
- [Feature requirements](./feature-requirements.md)
- [Acceptance and handoff](./acceptance-and-handoff.md)
- [Phase coverage matrix](./phase-coverage-matrix.md)
- [Route and state matrix](./route-state-matrix.md)
- [Component specimen index](./component-index.md)
- [Visual regression matrix](./visual-regression-matrix.md)
- [Component state manifest](../component-state-manifest.md)
