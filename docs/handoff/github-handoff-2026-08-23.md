# Phase 14 Market context published handoff — 2026-08-23

This record captures the reviewed Phase 14 Market context boundary published to the existing Longshot Sites prototype. It is deployment and implementation evidence, not a claim that the branch was pushed to GitHub or that a pull request exists.

## Published boundary

- **Sites version:** 111
- **Feature source commit:** `c91027633398c868912febd459b555e8909b1990`
- **Open market:** [Phase 14 open Market context](https://longshot-sports-phase-20-appendix.kia1400.chatgpt.site/?phase=14&marketState=scheduled&release=111)
- **Single-question resolved market:** [Claude Sonnet 5 result](https://longshot-sports-phase-20-appendix.kia1400.chatgpt.site/?phase=14&marketState=resolved&release=111)
- **Multi-question resolved market:** [Mixed Anthropic results](https://longshot-sports-phase-20-appendix.kia1400.chatgpt.site/?phase=14&marketState=resolved-multi&release=111)
- **Multi-question resolved component:** [Phase 14 component at 390px](https://longshot-sports-phase-20-appendix.kia1400.chatgpt.site/?phase=14&section=components&component=4&viewport=mobile&release=111)

## Implemented contract

- Eligible open market details render **What people are saying** directly after outcomes. Two opposing market-specific X posts are the default; one sourced post is an explicitly labelled **Current evidence** exception and zero publishable posts suppresses the section.
- X content uses Longshot’s dark surfaces and tweet anatomy without live embeds, white third-party chrome, card outlines, colored side rails, or visible turquoise/orange all-caps stance headers. Direct **View on X ↗** links retain 44px targets and keyboard focus.
- Optional text-only, image, video-poster, and captioned inline-video paths share `MarketContextMedia`. The resolved fixtures pair Anthropic’s official announcement artwork and Claude’s launch post with a text-only Anthropic availability update.
- Resolved markets replace the open heading with **What happened**. The neutral result comes only from an explicit `settledSide`; current probability never certifies settlement.
- Resolution evidence must be an available direct X post from the matching source identity, map to a known explicitly settled outcome, agree with that result, contain valid publication/review metadata, avoid duplication with pre-resolution takes and other evidence, and provide captions for inline video. Every settled question requires evidence coverage; invalid or incomplete evidence fails closed.
- Assistive technology receives **Resolution evidence from {author} on X** for the official post. Earlier commentary retains Case for Yes/No semantics and remains inside a collapsed, keyboard-operable **Before resolution** disclosure.
- `marketState=scheduled|resolved|resolved-multi` makes all three complete in-context states shareable. Components separately covers binary, multi-outcome, one-source fallback, single-question resolved, multi-question resolved, image, and video presentation states.

## Responsive and visual review

- The implementation contract and automated selectors cover desktop, responsive 768px, and mobile 390px targets. Manual browser and assistive-technology review remains recorded below as pending rather than claimed complete.
- The multi-question evidence grid uses two columns above 720px and stacks below it; result rows wrap long labels, media stays inside each borderless card, and **Before resolution** remains collapsed by default.

## Automated verification

- Production `vinext build`: pass. The existing bundle-size advisory remains informational.
- Clean exact-commit automated suite: 397 / 397 pass.
- Clean exact-commit Portfolio documentation conservation suite: 12 / 12 pass.
- The main working directory also contained unrelated, unstaged QA documents during verification; they were excluded from the commit and deployment. Their presence changed the broad Markdown-inventory count only, so the complete suite was repeated against the exact clean release commit.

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
