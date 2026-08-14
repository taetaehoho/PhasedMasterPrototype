# Verification ledger

Last updated: 2026-08-14

## Automated evidence

| Scope | Command | Result | Notes |
| --- | --- | --- | --- |
| Friday cumulative published release | Production build; complete seven-file release suite | Pass at `fed3a654` · private Sites version 461 | Vinext production build completed. The release suite passed **346 tests with 0 failures**, covering NFL/Portfolio conservation, Recent Winners, Community Picks, Search/Advanced Search, shared slips, My Entries, and documentation contracts. The existing Sites project identity was preserved. No new browser visual or assistive-technology review was performed, so pending manual rows remain pending. |
| Production artifact | `pnpm run build` | Historical pass | Vinext production build completed on a prior audited working tree, but the row did not record an exact revision and therefore does not certify the current tree. The existing large-chunk advisory was non-blocking in that run. |
| Rendered contracts and handoff docs · protected baseline | Complete seven-file repository regression command plus expanded all-test discovery | Historical pass | The official seven-file command passed 273 tests; the expanded `tests/*.test.mjs` run passed 275. Both reported 0 failures for the original protected 68-state mapping + semantic baseline, independent shipping and local-audit observation, contest switcher enforcement, exact 26-source inventory, and protected Normative-content snapshot. This result does not certify the seven later additions. |
| Portfolio additive source contract | Complete repository regression plus targeted 86-live/68-protected conservation, shipping pairability, user-facing result controls, and viewport metadata | Historical source-level pass | A prior complete seven-file command passed 278 tests with 0 failures. It established registry conservation, paired shipping hooks, and source-derived card/detail semantics for the then-current additions; it did not save browser artifacts and does not certify the current tree. Culture Void is now implemented; Contest Void remains Decision required; Streak entry-level Void remained N/A. |
| Typography contract | `node scripts/check-typography.mjs` | Historical pass | A prior run reported 119 active source files on the established even-numbered type scale. The file count and result are not current-tree evidence. |
| Lint | `node scripts/check-typography.mjs && eslint . --ignore-pattern dist --ignore-pattern .next` | Historical pass with warnings | A prior run reported 0 errors and 152 warnings. The command exited successfully for that earlier tree; the count is not current-tree evidence. |
| Reviewed Wednesday application/source tip | `npm run build`; official seven-file `node --test` command; `npm run check:typography`; `npm run lint` | Pass at `521e800` | Production build completed; focused Portfolio/rendered checks passed 232 tests; the complete release suite passed 281 tests with 0 failures; typography passed 120 active source files; lint completed with 0 errors and 152 existing warnings. This is the exact runtime uploaded as private Sites version 306. The later GitHub-handoff alignment changes documentation and documentation gates only. |
| GitHub-handoff documentation alignment | Production build; the same seven release test files invoked directly; typography; ESLint | Pass · commit containing this row | The production build completed; 282 tests passed with 0 failures; the 27-source Portfolio inventory, `PORT-D006`, and refreshed protected-documentation digests passed; typography covered 120 active source files; ESLint completed with 0 errors and 152 existing warnings. The bundled validation runtime had no `npm` executable, so the documented test files and build entry point were invoked directly with its Node runtime; scope was unchanged. |

## Remediation visual evidence

| Route and state | Viewport | Artifact | Result |
| --- | --- | --- | --- |
| `?phase=3&section=components&component=1&viewport=responsive&componentState=live` | 768px | `visual/phase-03-components-header-live-responsive.png` | Pass · Codex in-app browser |
| `?phase=3&section=components&component=7&viewport=mobile&componentState=repricing&embed=component-review` | 390px | `visual/phase-03-components-slip-repricing-mobile.png` | Pass · Codex in-app browser |
| `?phase=14&section=context` · Popular players and On a hot streak | 1440px | `visual/phase-14-context-home-desktop.png` | Pass · Codex in-app browser |
| `?phase=15&section=context` · Experience: Logged out | 390px | `visual/phase-15-context-logged-out-mobile.png` | Pass · Codex in-app browser |
| `?phase=16&section=components&component=0&viewport=responsive&embed=component-review` | 768px | `visual/phase-16-components-audit-responsive.png` | Pass · Codex in-app browser |
| Phase 3 Mention + Phase 4 Culture mobile event chat | 390 × 844px | Shared implementation contract | Pass · Sports, Mention, and Culture share a bottom-pinned safe-area-aware composer; only the message feed scrolls, and mobile event pages omit the feedback hat and site footer |
| `?phase=4` · Open Culture detail · Chat | 390 × 844px | Runtime geometry + sticky-chrome audit | Pass · 4-message feed ends at 558.89px; composer starts at 578.89px and ends at 622.89px; the 20px content handoff remains visible; section height is 510px; document width is 390px; pinned navigation and tabs share the Sports single-slab backdrop with no child fill, second blur, or divider band |
| `?phase=4` · Open Culture detail | 1440 × 1000px | Runtime geometry audit | Pass · 1240px detail layout and 360px desktop rail remain within the shared shell; mobile tabs remain hidden |
| `?phase=4` · Awards Culture detail · With images | 1280 × 720px / 390 × 844px | Outcome artwork geometry audit | Pass · supplied film artwork uses a 1:1 crop at 56×56px on desktop and 44×44px on mobile; neither viewport introduces horizontal page overflow |
| `?phase=5` · Home · logged in | 1800 × 1000px | Runtime geometry + cumulative-scope audit | Pass · 1760px shell, 100px outer gutters, and 1560px content cap hold without horizontal overflow; only Phase 5-eligible modules render |
| `?phase=5` · Home · logged in | 1280 × 900px | Navigation + cumulative-scope audit | Pass · Home is active; Contest, Crypto, Mention, Culture, Portfolio, and Leaderboard destinations remain available; future NFL, NBA, NHL, community, winner, and resume modules remain absent |
| `?phase=5` · Home · logged out | 390 × 844px | Mobile navigation + inventory audit | Pass · wordmark returns Home; Portfolio, referral, and personal resume content are omitted; auth actions remain available; featured-market rail aligns to the 16px page gutter with no horizontal page overflow |
| `?phase=0&section=portfolio&portfolioDomain=contests&portfolioContests=contest-resolved-multi&portfolioViewport=desktop` | 1200px product stage | Unsaved Codex in-app browser runtime review | Historical observation · no saved artifact or exact tree fingerprint; retain only as context, not current visual proof |
| `?phase=0&section=portfolio&portfolioDomain=sports&portfolioSports=nfl-combo-recalc&portfolioSportsPicks=9&portfolioViewport=desktop` | 1200px product stage | Unsaved Codex in-app browser runtime review | Historical observation · no saved artifact or exact tree fingerprint; retain only as context, not current visual proof |
| `?phase=0&section=portfolio&portfolioDomain=streaks&portfolioStreaks=streak-completed&portfolioViewport=mobile` | 390px product stage | Unsaved Codex in-app browser runtime review | Historical observation · no saved artifact or exact tree fingerprint; retain only as context, not current visual proof |
| `?phase=0&section=portfolio&portfolioDomain=crypto&portfolioCrypto=crypto-multi-window-settling&portfolioViewport=desktop` | 1200px product stage | Unsaved Codex in-app browser runtime review | Superseded observation · the reviewed three-window, $10 Amount, $32 Potential payout fixture is not the current two-window, $50 Amount, $569.53 Potential payout contract; recapture required |
| `?phase=0&section=portfolio&portfolioDomain=crypto&portfolioCrypto=crypto-single-window-voided&portfolioViewport=mobile` | 390px product stage | Unsaved Codex in-app browser runtime review | Historical observation · no saved artifact or exact tree fingerprint; the current Returned/Refunded treatment requires fresh review |
| `?phase=0&section=portfolio&portfolioViewport=both&portfolioDomain=mentions&portfolioMentions=mentions-single-active&portfolioMentionsPicks=1#portfolio-scenarios` | 1280 × 720px host with fluid desktop and embedded 390px mobile | Exact production artifact uploaded as private Sites version 306 · unsaved Codex in-app browser review | Pass · focused Culture/Mentions handoff review at `521e800`; Single exposes no contradictory pick-count control, desktop is full-width above mobile, and the page has no horizontal overflow |
| `?phase=0&section=portfolio&portfolioViewport=both&portfolioDomain=mentions&portfolioMentions=mentions-lost&portfolioMentionsPicks=8#portfolio-scenarios` | 1280 × 720px host with fluid desktop and embedded 390px mobile | Exact production artifact uploaded as private Sites version 306 · unsaved Codex in-app browser review | Pass · focused Culture/Mentions handoff review at `521e800`; Multiple exposes only 2–9, card/detail content agrees, no frame shows exact `$0` Returned, and the page has no horizontal overflow |
| `?phase=0&section=portfolio&portfolioViewport=both&portfolioDomain=culture&portfolioCulture=culture-binary-lost#portfolio-scenarios` | 1280 × 720px host with fluid desktop and embedded 390px mobile | Exact production artifact uploaded as private Sites version 306 · unsaved Codex in-app browser review | Pass · focused Culture/Mentions handoff review at `521e800`; binary Lost shows explicit factual loss evidence in matching card/detail pairs, no frame shows exact `$0` Returned, and the page has no horizontal overflow |
| `?phase=0&section=portfolio&portfolioViewport=both&portfolioDomain=mentions&portfolioMentions=mentions-closed#portfolio-scenarios` | 1280 × 900px host with fluid desktop and embedded 390px mobile | Local `vinext dev` tree · unsaved Claude in-app browser DOM review | Pass · a missing count canonicalizes to `1`/Single as documented; `ulta-closed` card and `panel:ulta-closed` detail both render at 1038px desktop and 390px mobile, and the page has no horizontal overflow |
| `?phase=0&section=portfolio&portfolioViewport=both&portfolioDomain=mentions&portfolioMentions=mentions-won&portfolioMentionsPicks=5#portfolio-scenarios` | 1280 × 900px host with fluid desktop and embedded 390px mobile | Local `vinext dev` tree · unsaved Claude in-app browser DOM review | Pass · Multiple selections and count `5` stay pressed together; `ulta-won` card and `panel:ulta-won` detail both render at 1038px desktop and 390px mobile, and the page has no horizontal overflow |
| `?phase=0&section=portfolio&portfolioViewport=both&portfolioDomain=culture&portfolioCulture=culture-awards-active#portfolio-scenarios` | 1280 × 900px host with fluid desktop and embedded 390px mobile | Local `vinext dev` tree · unsaved Claude in-app browser DOM review | Pass · Multi-outcome and Open stay pressed; `culture-awards-active` card and its matching detail render at 1038px desktop and 390px mobile, and the page has no horizontal overflow |
| `?phase=0&section=portfolio&portfolioViewport=both&portfolioDomain=culture&portfolioCulture=culture-awards-active#portfolio-scenarios` | 375px mobile host | Local `vinext dev` tree · unsaved Claude in-app browser DOM review | Pass · a host narrower than the 390px specimen produces no page-level horizontal overflow; the coverage table and the fixed-width specimen each stay inside their own local scroller |

The private hosted route required an owner sign-in that was unavailable to the automated browser, so the three version 306 rows above reviewed the exact production artifact uploaded for that version without bypassing access control. The four local `vinext dev` rows that follow them were reviewed against the working tree instead, and they add `mentions-closed`, `mentions-won`, and `culture-awards-active` plus the narrow-host containment check. Together they support the **Ready for handoff** labels for Culture/general and Mentions only. All seven are unsaved observations measured from the DOM rather than saved image artifacts, so they do not satisfy the fresh 28-capture core matrix or the pending manual accessibility rows below.

### Historical Portfolio six-domain × three-viewport evidence · superseded

The 18 files below were committed in `64539bb` on 2026-08-12. They are retained as historical route/layout references only. They predate the 25 additions, the default Desktop + mobile view, the current full-width layout, and the current Mentions, Crypto, and Contest controls/data. They do not certify the current implementation or any uncaptured card/detail content below the image viewport.

| Domain and representative scenario | Desktop · 1200px product stage | Responsive · 768px product stage | Mobile · 390px product stage | Result |
| --- | --- | --- | --- | --- |
| Sports · `nfl-combo-recalc` · 9 picks | [capture](visual/portfolio-sports-desktop.png) | [capture](visual/portfolio-sports-responsive.png) | [capture](visual/portfolio-sports-mobile.png) | Historical · superseded for current-tree verification |
| Mentions · `mentions-live` · 9 picks | [capture](visual/portfolio-mentions-desktop.png) | [capture](visual/portfolio-mentions-responsive.png) | [capture](visual/portfolio-mentions-mobile.png) | Historical · superseded for current-tree verification |
| Crypto · `crypto-multi-window-settling` | [capture](visual/portfolio-crypto-desktop.png) | [capture](visual/portfolio-crypto-responsive.png) | [capture](visual/portfolio-crypto-mobile.png) | Historical · depicts the obsolete three-window fixture and is superseded for current-tree verification |
| Culture · `culture-awards-resolved` | [capture](visual/portfolio-culture-desktop.png) | [capture](visual/portfolio-culture-responsive.png) | [capture](visual/portfolio-culture-mobile.png) | Historical · superseded for current-tree verification |
| Contests · `contest-resolved-multi` | [capture](visual/portfolio-contests-desktop.png) | [capture](visual/portfolio-contests-responsive.png) | [capture](visual/portfolio-contests-mobile.png) | Historical · superseded for current-tree verification |
| Streaks · `streak-completed` | [capture](visual/portfolio-streaks-desktop.png) | [capture](visual/portfolio-streaks-responsive.png) | [capture](visual/portfolio-streaks-mobile.png) | Historical · superseded for current-tree verification |

Historical focused edge checks from the same superseded set:

| Surface | Artifact | Result |
| --- | --- | --- |
| Shipping Mentions sidepanel at 768px | [capture](visual/shipping-mentions-responsive.png) | Historical · superseded for current-tree verification |
| Shipping Culture sidepanel at 768px | [capture](visual/shipping-culture-responsive.png) | Historical · superseded for current-tree verification |
| Shipping mobile Details opened from the compact-card keyboard control | [capture](visual/portfolio-shipping-mobile-keyboard-dialog.png) | Historical visual reference only · keyboard/focus behavior requires a fresh named interaction review |
| Mobile documentation specimen after shared sheet remediation | [capture](visual/portfolio-mentions-mobile-detail.png) | Historical · superseded for current-tree verification |

These historical captures do not satisfy the current requirements in [Visual regression matrix](../visual-regression-matrix.md) and do not silently mark uncaptured routes, states, interactions, or current layouts complete.

### Current Portfolio visual status

| Required scope | Status | Completion rule |
| --- | --- | --- |
| Focused category matrix · six domains × Desktop/768px/Mobile | Pending · 18 fresh captures | Record the exact revision, route, state, viewport, artifact, reviewer, and result for every cell. |
| Default Desktop + mobile · one representative per domain | Pending · 6 captures | Prove the full-width desktop pair stacked above the true 390px mobile pair. A category representative may also satisfy one additive-state capture. |
| Seven additions · default Desktop + mobile | Pending · 7 captures | Capture every additive ID; no saved current artifact exists. With the permitted three domain overlaps above, the optimized core minimum is 28 distinct captures, not 18. |
| Addition-focused responsive evidence | Pending | At least one new Culture result and one new Contest result at 768px; these may occupy their domain's focused matrix cell. |
| Universal Returned visibility | Pending | Across every category and both card/detail surfaces, omit exact `$0` Returned values and retain positive returns/refunds; record N/A rather than inventing an unapproved fixture. |

Browser-inspection note: the Codex in-app inspection layer reports `MutationObserver: parameter 1 is not of type Node` when it attaches to both the hosted preview and the rebuilt local production page. The error has no source URL or application stack, authored application source contains no `MutationObserver` constructor or call site, and the production UI continues to render and respond. That isolates the report to the inspection attachment path; do not add a global `MutationObserver` shim to product code. Re-open only if the same exception reproduces in a normal product browser with an application source URL or stack.

## Manual accessibility evidence

| Surface | Browser / assistive technology | Viewport | Result |
| --- | --- | --- | --- |
| Phase 3 mobile slip focus entry, trap, Escape, and return | Pending named reviewer | 390px | Pending |
| Phase 3 header/outcome/slip/Portfolio outer state controls | Pending keyboard + screen reader pass | 768px / 390px | Pending |
| Phase 14 prop rails and slip update | Pending keyboard + touch-equivalent pass | 1440px / 768px / 390px | Pending |
| Phase 15 logged-out sign-in recovery | Pending keyboard + screen reader pass | 1440px / 768px / 390px | Pending |

Manual rows must name the reviewer and exact browser/AT combination before changing to Pass.
