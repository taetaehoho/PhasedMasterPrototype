# Foundations, Community Picks, and Activity GitHub preparation — 2026-08-25

> Historical snapshot: counts and verification results in this file describe the repository state reviewed on August 25. For current Phase 13 requirements and status, use the normative [Phase 13 activity contract](./phase-13-activity-contract.md), `app/phase-13-audit-manifest.json`, and `app/wip-phase-evidence.json`.

This record packages the August 25 prototype, documentation, and prevention-gate work for GitHub review. It describes the prepared local branch, the latest private Sites publication, and the remaining product-wide gate failures that must be triaged before a clean handoff claim. It does not claim that a GitHub push or pull request has been created.

## Published boundary

- **Latest private Sites version:** 203
- **Published source commit:** `850ba79c239eaa81196434d412755d12262e310e`
- **Phase 0 review route:** [Universal foundations](https://longshot-sports-phase-20-appendix.kia1400.chatgpt.site/?phase=0&release=203)
- **Phase 12 review route:** [Community Picks](https://longshot-sports-phase-20-appendix.kia1400.chatgpt.site/?phase=12&release=203)
- **Phase 13 review route:** [Culture and Mentions Activity](https://longshot-sports-phase-20-appendix.kia1400.chatgpt.site/?phase=13&release=203)
- Publication is cumulative. The routes above select the review phase; they do not represent separate builds.

## What changed

### Phase 0 foundations and product-wide prevention

- Universal foundations now document the shared Tab, Chip, Avatar, Link, and Footer contracts as reusable product rules rather than isolated specimen styling.
- The former “Selected filter” example was removed from the Chip family because it is a selected control state, not a chip variant.
- Identity and navigation links use the neutral secondary-text hover/focus treatment. They no longer drift to the positive green accent.
- Directional links retain their existing right-arrow movement on hover and keyboard focus.
- Mobile Footer spacing is compacted and documented as one responsive ownership rule instead of a page-specific override.
- The rendered audit now supports product URLs and product semantics. It checks real anchors, buttons, tablists, and lobby footers rather than passing only against Phase 0 specimen wrappers.
- Color checks are fail-closed, include SVG `fill` and `stroke`, do not silently truncate findings, and surface stylesheet-access failures. Browser selection no longer assumes one local macOS executable.
- Tab checks cover every visible set at the required widths, including equal-height segments, one selected indicator, keyboard behavior, and selected-tab visibility.
- Timing waits follow rendered document, font, and transition state rather than a fixed 120ms delay or global network-idle condition, and the copyright check no longer hardcodes 2026.

### Phase 12 Community Picks

- The August 25 decision note is present in Components and the canonical handoff. It links to the product-decision thread without naming individual decision-makers in the UI.
- Copy-to-slip and tail actions now add the selections and immediately open the correct slip surface: the desktop drawer or mobile bottom sheet. Discovery-first slip burial remains deferred.
- V1 Community Picks includes Sports, Mentions, and Culture. Crypto Community Pick entries remain visible only as clearly disabled, deferred-V2 documentation and cannot enter the V1 feed.
- Profile bios and statuses are not recorded as the V2 deferral; the deferral is Crypto Community Pick entries.
- Followed profiles rank before unfollowed discovery while the V1 domain mix remains available.
- **Updated Aug 26:** Day 1 Home shows no more than two Community Picks at any breakpoint. Feed refresh remains atomic: retiring an unavailable entry replaces it with eligible V1 inventory and preserves two visible cards whenever at least two eligible entries exist; it cannot leave an empty grid cell.
- V1 sharing continues to open the selected Portfolio entry sidepanel. Bespoke Community Picks share cards remain uncommitted.
- Community position chips use one direction token across the complete label: turquoise throughout for Yes and orange throughout for No.

### Phase 13 Culture and Mentions Activity

- [Phase 13 activity contract](./phase-13-activity-contract.md) is the normative implementation and QA source for Components and In context. Both surfaces use the shipping `MarketSocialPanel`; there is no documentation-only renderer.
- Activity appears before Chat only when public entries exist. Zero activity removes the Activity tab and panel completely and leaves Chat usable.
- Activity and Chat share a stable outer height at each breakpoint. Only the active feed scrolls, so tab changes do not resize the rail.
- Single-pick identity headers vertically center the avatar, one-line display name, and timestamp. Combo identity headers remain top-aligned because the pick-count/multiplier summary creates a multi-line reading stack.
- Activity questions stay on one line. A persistent trailing feather signals clipped copy. Questions that overflow by more than 1px become measured tickers when any part of the selection row is hovered or the question receives keyboard focus, while the Yes/No chip remains fixed. During travel, both edges feather. Fitting questions remain static and outside the tab order.
- Tickers travel the measured overflow plus 2px at 24px per second, retain only a 3% start hold before moving, pause at the far end, expose the complete accessible label, omit browser tooltips, and disable animation for reduced motion.
- In-context open Culture market questions use 14px / 20px at 720px and below so long labels remain scannable beside fixed Yes/No controls. Desktop retains the shared 16px size, and Mention rows are unchanged.
- Mobile no longer nests an Activity/Chat tablist inside the selected Chat section. Activity and Chat are peer destinations in the market-level section row; Activity disappears when there are no qualifying public entries, while Chat remains available.
- Mobile Culture and Mention Chat reuse the universal `EventChat` and `ChatComposer`. Automated checks lock the 16px edge gutter and canonical filled `PaperPlaneRightFill` glyph.
- Mobile event details, including long Activity, Chat, and expanded-slip states, retain touch, wheel, and keyboard scrolling while suppressing the native document scrollbar chrome at 900px and below.
- From Phase 6, the mobile drawer replaces its always-expanded market list with a collapsed-by-default Markets accordion. The resting drawer no longer scrolls; expanding exposes compact, keyboard-reachable market destinations and closing resets the group.
- Home and the following Markets group share one 1px divider; the group suppresses its leading border at that boundary so the seam never doubles to 2px.
- Mobile navigation and Account are mutually exclusive overlays. Avatar and notification entry dismiss navigation before opening Account; opening the menu dismisses Account first.
- Activity identity hover/focus inherits the neutral Phase 0 link treatment. Yes/No chips preserve their semantic direction tokens.
- Public Activity contains identity, relative time, authored selection, side, and derived combo anatomy only. Stake, payout, balance, and other private entry data remain excluded.
- Phase 13 remains WIP until the named desktop, responsive, mobile, keyboard, reduced-motion, and assistive-technology evidence is attached. Publication does not promote it to Ready for handoff.

### Responsive shell and supporting refinements

- Home desktop ordering places the narrow Featured Markets rail on the left and the chart on the right; responsive and mobile preserve the intended narrow-first hierarchy.
- Once the responsive account action reaches the compact gift-icon variant, narrower widths retain that icon-only treatment and do not regress to the larger Add funds label.
- Mobile Chat removes the visible scrollbar treatment, prevents clipped identity copy, and uses consistent direction color across complete position-chip text.
- The mobile Community combo indicator reports additional placed picks with `+N` semantics.
- Sign-out behavior was reconnected to the account action so the control is operable in the prototype.

## Documentation reconciliation

The following sources were updated together and should be reviewed as one contract set:

- [Universal components](./universal-components.md) — shared foundations, variants, states, responsive behavior, and product-wide audit ownership.
- [Social scenarios](./social-scenarios.md) — August 25 decisions, V1/V2 boundary, feed inventory, ranking, refresh, sharing, and slip behavior.
- [Phase 13 activity contract](./phase-13-activity-contract.md) — states, single/combo alignment, ticker behavior, responsive rules, destinations, privacy, accessibility, and done-means checks.
- [Feature requirements](./feature-requirements.md), [Scope and sequencing](./scope-and-sequencing.md), and [Route/state matrix](./route-state-matrix.md) — cumulative phase ownership and exclusions.
- [Acceptance and handoff](./acceptance-and-handoff.md), [Phase coverage matrix](./phase-coverage-matrix.md), [Visual regression matrix](./visual-regression-matrix.md), and [Component index](./component-index.md) — release gates, review widths, component ownership, and evidence expectations.
- [WIP phase readiness](./wip-phase-readiness.md), `app/wip-phase-contracts.json`, `app/wip-phase-evidence.json`, and `app/phase-13-audit-manifest.json` — machine-readable readiness and evidence boundaries.

The readable documents and executable contracts are intentionally redundant at the boundary: a behavior change is incomplete if the shipping renderer, readable handoff, manifest, prevention script, and affected regression assertion disagree.

## Verification

- Production Vinext build: pass at the published source.
- Phase 0 WIP and appendix-frame contract checks: pass as part of the production build.
- Focused Community Picks registry and handoff suite: 45 / 45 pass.
- Focused handoff, Community Picks, and Phase 13 manifest suite after the dated documentation update: 47 / 47 pass.
- The Community refresh check fails if a retired card shrinks the completed feed below four while four eligible V1 entries exist.
- Local-production browser audit: Phase 0 rendered contract passes at 1512px, 768px, and 390px; Phase 13 rendered contract passes all three canonical scenarios at 1512px, 901px, 900px, 768px, and 390px.
- The product-wide browser gate is **not passing**. It now detects debt that the old specimen-scoped audit missed:
  - ArrowRight does not change selection in the Foundation sports-market tablists or the Home Leaderboard contest tablist.
  - Mobile targets below 44×44 remain in the chat composer, Demo launcher, account trigger, several Home/Crypto/Leaderboard controls, and some footer links.
  - The real Phase 12 mobile footer still contains social/Docs targets narrower than 44px even though their height reaches 44px.
  - Computed colors outside the approved token set remain on navigation, avatars, team marks, featured cards, the minimized Demo control, and third-party Crypto surfaces. The gate includes SVG `fill` and `stroke`, so these exceptions must be tokenized or explicitly governed rather than silently ignored.
- These product-wide findings are release-review blockers or must receive narrow documented exceptions. This record does not convert them into passes.
- A focused legacy rendered-HTML run still reports two pre-existing assertions unrelated to the August 25 alignment/ticker change: an older Activity selection-row display-mode expectation and an older resolved-feed filtering expectation. They are not represented as passing gates here.
- The build does not perform the repository's separate TypeScript typecheck. Type diagnostics remain review work under the existing verification boundary.
- Unrelated local QA drafts and reports were not staged into the implementation or this handoff commit.

## Reviewer checklist

1. Open Phase 0 and verify neutral link hover/focus, directional-arrow motion, compact mobile Footer spacing, and the revised Chip taxonomy.
2. Open Phase 12, wait for the deterministic Community refresh, and confirm four cards remain with no Crypto entry. Copy a card and confirm the slip opens immediately.
3. In Phase 12 Components, confirm Crypto is visibly marked deferred to V2 and cannot be selected as V1 evidence.
4. Open Phase 13 loaded-single and loaded-combo specimens. Confirm single identity is vertically centered, combo identity is top-aligned, and neither alignment drifts across 1512px, 768px, or 390px.
5. Hover and keyboard-focus a long Activity question. Confirm the question stays one line, the ticker reveals the final glyph, the Yes/No chip does not move, and reduced motion disables the animation.
6. Confirm Activity/Chat height remains stable and zero activity removes Activity instead of rendering a placeholder.
7. Treat Phase 13 and the later WIP phases according to the coverage matrix; do not infer readiness from publication alone.

## GitHub handoff status

- The implementation through `850ba79c` is committed locally and published privately as Sites version 203.
- This dated handoff and README update form the final local documentation-preparation commit after that published source.
- No GitHub push or pull request is claimed by this record.
- The branch contains a cumulative day of reviewed commits. Reviewers should use this record and the normative links above rather than treating only the final commit message as the scope.
- Documentation preparation is complete, but a clean **Ready to merge** claim is blocked by the product-wide browser findings listed under Verification. They should be fixed or accepted through narrow, reviewed contract exceptions before merge.
- Unrelated modified and untracked QA files remain outside the staged handoff set.

August 26 Phase 13 QA remediation is recorded separately in [github-handoff-2026-08-26.md](./github-handoff-2026-08-26.md).
