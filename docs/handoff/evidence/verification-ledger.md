# Verification ledger

Last updated: 2026-08-12

## Automated evidence

| Scope | Command | Result | Notes |
| --- | --- | --- | --- |
| Production artifact | `pnpm run build` | Pass | Vinext production build completed on the audited working tree; the existing large-chunk advisory remains non-blocking. |
| Rendered contracts and handoff docs | Complete seven-file repository regression command | Pass | 273 passed; 0 failed. Portfolio coverage includes the protected 68-state mapping + semantic baseline, independent shipping and local-audit observation, contest switcher enforcement, exact 25-source inventory, and protected Normative-content snapshot. |
| Typography contract | `node scripts/check-typography.mjs` | Blocked outside Portfolio scope | The repository-wide scan reports 38 current-working-tree violations in Search, Entries, Slips, and Your Updates styles. It reports no violation in the Portfolio renderer, specimen, or Portfolio-namespaced styles. Those unrelated declarations are preserved rather than silently changed as part of this review. |
| Lint | `eslint . --ignore-pattern dist --ignore-pattern .next` | Pass with warnings | 0 errors; 156 warnings across the current working tree. The command exits successfully; warning cleanup outside the Portfolio implementation is not represented as part of this remediation. The 148-warning count in the dated 2026-08-11 handoff remains a historical snapshot, not the result for this later tree. |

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
| `?phase=0&section=portfolio&portfolioDomain=contests&portfolioContests=contest-resolved-multi&portfolioViewport=desktop` | 1200px product stage | Codex in-app browser runtime review | Pass · resolved two-entry card and sidepanel pair; two entry buttons render and selecting Entry 2 replaces Entry 1's roster |
| `?phase=0&section=portfolio&portfolioDomain=sports&portfolioSports=nfl-forfeit&portfolioViewport=desktop` | 1200px product stage | Codex in-app browser runtime review | Pass · card visibly identifies Final · Forfeit and the settled $43.50 Won result |
| `?phase=0&section=portfolio&portfolioDomain=sports&portfolioSports=nfl-combo-recalc&portfolioSportsPicks=9&portfolioViewport=desktop` | 1200px product stage | Codex in-app browser runtime review | Pass · the parameterized nine-pick card and sidepanel both retain Recalculated after one pick is voided |
| `?phase=0&section=portfolio&portfolioDomain=streaks&portfolioStreaks=streak-completed&portfolioViewport=mobile` | 390px product stage | Codex in-app browser runtime review | Pass · completed 25/25 card and mobile bottom sheet retain progress, settled timing, history, and $25,000 Won |
| `?phase=0&section=portfolio&portfolioDomain=crypto&portfolioCrypto=crypto-multi-window-settling&portfolioViewport=desktop` | 1200px product stage | Codex in-app browser runtime review | Pass · local-audit card and sidepanel agree on three Pending windows, $10 Amount, and $32 Potential payout |
| `?phase=0&section=portfolio&portfolioDomain=crypto&portfolioCrypto=crypto-single-window-voided&portfolioViewport=mobile` | 390px product stage | Codex in-app browser runtime review | Pass · local-audit card and bottom sheet distinguish $10 Amount from $10 Refunded without a duplicate Returned metric |

### Portfolio six-domain × three-viewport evidence

On 2026-08-12 the final implementation was reloaded in the Codex in-app browser once for every cell below. Each live route exposed the selected domain tab, its representative card, and its matching sidepanel or bottom sheet; all 18 checks reported zero page-level horizontal overflow. The saved screenshots are route anchors, while DOM inspection and the focused detail captures below verify the paired surface when it extends below the captured viewport.

| Domain and representative scenario | Desktop · 1200px product stage | Responsive · 768px product stage | Mobile · 390px product stage | Result |
| --- | --- | --- | --- | --- |
| Sports · `nfl-combo-recalc` · 9 picks | [capture](visual/portfolio-sports-desktop.png) | [capture](visual/portfolio-sports-responsive.png) | [capture](visual/portfolio-sports-mobile.png) | Pass · card/detail retain Recalculated, 8/8 surviving picks, 41.5x, $10, and $414.87 Won |
| Mentions · `mentions-live` · 9 picks | [capture](visual/portfolio-mentions-desktop.png) | [capture](visual/portfolio-mentions-responsive.png) | [capture](visual/portfolio-mentions-mobile.png) | Pass · card/detail retain Live phrase evidence, 9 submitted picks, $10, and potential payout |
| Crypto · `crypto-multi-window-settling` | [capture](visual/portfolio-crypto-desktop.png) | [capture](visual/portfolio-crypto-responsive.png) | [capture](visual/portfolio-crypto-mobile.png) | Pass · active card/detail pair is visibly labelled **Local lifecycle audit · non-shipping** and retains three pending windows |
| Culture · `culture-awards-resolved` | [capture](visual/portfolio-culture-desktop.png) | [capture](visual/portfolio-culture-responsive.png) | [capture](visual/portfolio-culture-mobile.png) | Pass · card/detail retain three official outcomes, $10, and $72.98 Won |
| Contests · `contest-resolved-multi` | [capture](visual/portfolio-contests-desktop.png) | [capture](visual/portfolio-contests-responsive.png) | [capture](visual/portfolio-contests-mobile.png) | Pass · card/detail retain two entries, $10 amount, −$10 net result, and the in-detail entry switcher |
| Streaks · `streak-completed` | [capture](visual/portfolio-streaks-desktop.png) | [capture](visual/portfolio-streaks-responsive.png) | [capture](visual/portfolio-streaks-mobile.png) | Pass · card/detail retain Completed 25/25, settled history, and $25,000 Won |

Focused edge checks supplement the matrix:

| Surface | Artifact | Result |
| --- | --- | --- |
| Shipping Mentions sidepanel at 768px | [capture](visual/shipping-mentions-responsive.png) | Pass · 480px sidepanel fits the responsive viewport with no document or panel horizontal overflow |
| Shipping Culture sidepanel at 768px | [capture](visual/shipping-culture-responsive.png) | Pass · outcome and verification copy fit with no document or panel horizontal overflow |
| Shipping mobile Details opened from the compact-card keyboard control | [capture](visual/portfolio-shipping-mobile-keyboard-dialog.png) | Pass · Enter and Space open the named modal dialog; focus enters Close; Tab remains inside; Escape closes and restores the exact trigger |
| Mobile documentation specimen after shared sheet remediation | [capture](visual/portfolio-mentions-mobile-detail.png) | Pass · handle, active 44 × 44px Close, complete CTA, hidden neighbouring-entry navigation, and safe-area-aware footer remain visible |

These remediation captures supplement the full route matrix in [Visual regression matrix](../visual-regression-matrix.md); they do not silently mark uncaptured phase routes complete.

Browser-inspection note: the Codex in-app inspection layer reports `MutationObserver: parameter 1 is not of type Node` when it attaches to both the hosted preview and the rebuilt local production page. The error has no source URL or application stack, authored application source contains no `MutationObserver` constructor or call site, and the production UI continues to render and respond. That isolates the report to the inspection attachment path; do not add a global `MutationObserver` shim to product code. Re-open only if the same exception reproduces in a normal product browser with an application source URL or stack.

## Manual accessibility evidence

| Surface | Browser / assistive technology | Viewport | Result |
| --- | --- | --- | --- |
| Phase 3 mobile slip focus entry, trap, Escape, and return | Pending named reviewer | 390px | Pending |
| Phase 3 header/outcome/slip/Portfolio outer state controls | Pending keyboard + screen reader pass | 768px / 390px | Pending |
| Phase 14 prop rails and slip update | Pending keyboard + touch-equivalent pass | 1440px / 768px / 390px | Pending |
| Phase 15 logged-out sign-in recovery | Pending keyboard + screen reader pass | 1440px / 768px / 390px | Pending |

Manual rows must name the reviewer and exact browser/AT combination before changing to Pass.
