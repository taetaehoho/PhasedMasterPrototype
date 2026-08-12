# Verification ledger

Last updated: 2026-08-11

## Automated evidence

| Scope | Command | Result | Notes |
| --- | --- | --- | --- |
| Production artifact | `pnpm run build` | Pass | Vinext production build completed on the audited working tree; the existing large-chunk advisory remains non-blocking. |
| Rendered contracts and handoff docs | `node --test tests/*.test.mjs` | Pass | 243 passed; 0 failed. |
| Typography contract | `node scripts/check-typography.mjs` | Pass | All 107 active source files use the established type scale. |
| Lint | `eslint . --ignore-pattern dist --ignore-pattern .next` | Pass with audited legacy warnings | 0 errors; 148 warnings, down from 154. This remediation removed the Phase 3/4 state-sync warnings, the invalid number-input ARIA property, and the obsolete test binding. The remaining inventory is explicit: 108 direct-image advisories, 23 dormant/unused prototype bindings, 8 non-Phase-3/4 hook advisories, 8 imperative legacy-expression advisories, and 1 stale disable comment. |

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
