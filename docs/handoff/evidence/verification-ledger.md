# Verification ledger

Last updated: 2026-08-10

## Automated evidence

| Scope | Command | Result | Notes |
| --- | --- | --- | --- |
| Production artifact | `pnpm run build` | Pass | Vinext production build completed on the audited working tree; the existing large-chunk advisory remains non-blocking. |
| Rendered contracts and handoff docs | `node --test tests/rendered-html.test.mjs tests/handoff-docs.test.mjs tests/wallet-slip-parity.test.mjs` | Pass | 216 passed; 0 failed. |
| Typography contract | `node scripts/check-typography.mjs` | Pass | All 107 active source files use the established type scale. |

## Remediation visual evidence

| Route and state | Viewport | Artifact | Result |
| --- | --- | --- | --- |
| `?phase=3&section=components&component=1&viewport=responsive&componentState=live` | 768px | `visual/phase-03-components-header-live-responsive.png` | Pass · Codex in-app browser |
| `?phase=3&section=components&component=7&viewport=mobile&componentState=repricing&embed=component-review` | 390px | `visual/phase-03-components-slip-repricing-mobile.png` | Pass · Codex in-app browser |
| `?phase=14&section=context` · Popular players and On a hot streak | 1440px | `visual/phase-14-context-home-desktop.png` | Pass · Codex in-app browser |
| `?phase=15&section=context` · Experience: Logged out | 390px | `visual/phase-15-context-logged-out-mobile.png` | Pass · Codex in-app browser |
| `?phase=16&section=components&component=0&viewport=responsive&embed=component-review` | 768px | `visual/phase-16-components-audit-responsive.png` | Pass · Codex in-app browser |

These remediation captures supplement the full route matrix in [Visual regression matrix](../visual-regression-matrix.md); they do not silently mark uncaptured phase routes complete.

## Manual accessibility evidence

| Surface | Browser / assistive technology | Viewport | Result |
| --- | --- | --- | --- |
| Phase 3 mobile slip focus entry, trap, Escape, and return | Pending named reviewer | 390px | Pending |
| Phase 3 header/outcome/slip/Portfolio outer state controls | Pending keyboard + screen reader pass | 768px / 390px | Pending |
| Phase 14 prop rails and slip update | Pending keyboard + touch-equivalent pass | 1440px / 768px / 390px | Pending |
| Phase 15 logged-out sign-in recovery | Pending keyboard + screen reader pass | 1440px / 768px / 390px | Pending |

Manual rows must name the reviewer and exact browser/AT combination before changing to Pass.
