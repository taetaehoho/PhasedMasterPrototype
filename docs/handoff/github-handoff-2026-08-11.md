# GitHub handoff — 2026-08-11

## Outcome

Tuesday's reviewed responsive and follow-on product updates are implemented, verified, and ready for a GitHub update. This handoff covers the shared wide-screen shell, featured Contest cards, Portfolio responsiveness, the integrated Leaderboard destination, and the subsequent Culture, chat, and slip refinements. It supplements the detailed feature and acceptance contracts; it does not replace them.

Phases 3, 4, and 5 are marked **Ready for handoff**. Phases 1, 2, and 8 remain **Complete**; every other phase is explicitly **WIP** so an unmarked option cannot be mistaken for reviewed work.

Phase 5 received a complete post-fix acceptance pass at 390px, 1280px, and 1800px. Logged-in and logged-out Home states, both leaderboard conditions, mobile navigation and wordmark return, wide-shell geometry, future-module exclusions, and Mention/Culture inventory gating were reconciled against the acceptance contract before graduation.

## Included updates

### Shared wide-screen shell

- The shared product shell now expands through a `1760px` maximum width.
- At the reviewed `1962px` viewport, the shell keeps `100px` outer gutters and provides `1560px` of usable content width.
- The established `1440px` composition and narrower breakpoints remain unchanged.
- Portfolio and the embedded Leaderboard use the same wide-screen alignment while retaining their own internal responsive layout rules.

### Featured Contest cards

- Featured-card metadata chips remain under the title and supporting copy at wide desktop sizes.
- The medallion and title stay one left-aligned identity group with a `12px` gap; the title block no longer centers itself within the remaining card width.
- Prize and action content remain anchored to the lower card row.

### Portfolio

- The desktop analytics rail now stacks above the tabs and entry feed at `1099px` and below, matching the compact navigation boundary.
- This prevents the feed columns, entry metadata, and Details actions from colliding around the reviewed `1029px` viewport.
- Active Crypto time ranges now keep a `112px` non-wrapping rail instead of splitting into two lines on wide desktop.
- The established `768px` card reflow and `600px`-and-below mobile bottom sheet remain intact.

### Leaderboard

- The supplied Leaderboard is now a real prototype destination from desktop navigation, the mobile drawer, Home, and Recent Winners.
- Weekly remains the default period; Daily, Weekly, Monthly, PnL, and Combo controls remain interactive.
- Embedded mode uses the shared application navigation rather than rendering a duplicate header.
- Wide desktop follows the shared `1760px` shell, while the original `1440px` and smaller Leaderboard breakpoints remain intact.

### Culture, chat, and slips

- Culture collection-card icons, selector actions, and supporting copy now follow the shared alignment and neutral-icon treatments; a one-market Culture lobby expands to the full collection width instead of leaving an empty second column.
- Culture navigation is inventory-backed across desktop, responsive, mobile, inline-category, and footer entry points; the zero-card review state removes the destination and returns an open Culture surface to the next available category.
- Resolved Culture retains its historical probability chart and one concise **Final result** heading on desktop. On mobile, the selected **Results** tab already names the region, so the content begins directly with resolved facts while retaining an accessible region label.
- Event-chat composers use the same finite-panel and state treatment across supported market families.
- At 390px, selecting Sports, Mention, or Culture **Chat** pins the event-section rail beneath navigation. Chat owns the remaining viewport, keeps the safe-area-aware composer fixed to the bottom edge, and scrolls only the message feed above it. Mobile event/detail pages render neither the feedback hat nor the site footer.
- Pinned Mention and Culture section rails now reuse the mobile Sports single-slab chrome treatment, removing the doubled fill/blur seam between navigation and tabs.
- Mobile Mention and Culture outcome lists now sit directly on the page surface: the redundant rounded card and horizontal row inset are removed while dividers and 44px outcome controls remain.
- Culture market imagery now uses the supplied family, technology, Chicago, and awards-show thumbnails across discovery and detail. A review-only **Selection artwork** toggle compares the text-only baseline with compact 1:1 imagery beside outcomes; the film market uses square-cropped supplied poster artwork for its individual movie rows.
- Single-outcome Culture details default their outcome row to text-only so the header image is not repeated immediately below; multi-outcome details default to artwork, and the review toggle remains available for either treatment.
- The multi-film helper now says **Select Yes or No for any film. You can make multiple picks.** so the independent binary choices are explicit.
- Culture and Mention slips retain a visible live count at every viewport: **0 picks** while empty, **1 pick** after one choice, and the plural form for larger combinations.
- Shipping mobile slips across Sports, Mentions, and Culture use the shared grab handle with scrim, downward-gesture, and Escape/back dismissal; they do not render a top-right X or reserve header space for one.
- The minimized prototype-only Demo launcher collapses to a 32px phone target so review chrome no longer obscures entry or result copy in mobile captures.
- Short slips, including one-pick mobile sheets, hug their content instead of stretching vertically, while long combinations retain their established viewport cap and contained scrolling limits.

## Verification

- Production build: passed.
- Rendered HTML and handoff documentation checks: `243` passed.
- Phase 5 browser acceptance: passed at 390px, 1280px, and 1800px, including logged-out behavior and the no-future-content boundary.
- Lint: 0 errors. The Phase 3/4 state-sync and number-input accessibility warnings are resolved; the remaining 148 warnings are categorized in the verification ledger as legacy prototype inventory.
- Prior review baseline: [version 275](https://longshot-sports-markets.kia1400.chatgpt.site/?phase=1&prototypeVersion=275). The August 11 private deployment superseded it at the [live site](https://longshot-sports-markets.kia1400.chatgpt.site/?phase=1); this dated handoff does not describe the later August 12 candidate.

Recommended visual checks before release:

1. Contest lobby at `1962px`: shell width, title/medallion grouping, and chips below the title.
2. Portfolio at `1029px`: analytics summary above the feed with no text or action collisions.
3. Portfolio at `768px` and `390px`: existing responsive cards and mobile sheet behavior.
4. Leaderboard at wide desktop and mobile: shared navigation, controls, rankings, and no duplicate header.
5. Resolved Culture at desktop and `390px`: retained probability chart, one desktop **Final result** heading, and no repeated heading beneath the mobile **Results** tab.
6. Short and long slips plus event chat at `390px`: content-hugging short slip states, contained long combinations, a bottom-pinned event-chat composer, independently scrolling message feeds, and no event-page feedback/site footer.

## Recommended commit

**Summary:** `Refine Culture artwork and mobile chat handoff`

**Description:**

- Add supplied Culture discovery thumbnails and optional artwork beside selection rows.
- Clarify the independent multi-film selection instruction.
- Keep the Sports, Mention, and Culture mobile Chat contract unified: bottom-pinned composer, independently scrolling feed, and no event-page footer.
- Reconcile the Phase 3/4 handoff, verification, and regression documentation.

## Commit map

- `9e96d2a` — keep the shared wide-shell token consistent.
- `6935451` — keep featured-card chips under titles.
- `631c447` — align Portfolio with the wide shell.
- `8a81f56` — add the responsive Leaderboard destination.
- `a8ef9f4` — fix the Portfolio compact-desktop breakpoint.
- `4691785` — fix featured Contest card identity spacing.
- `4f1663f` — keep active Crypto time ranges on one line at wide desktop.
- `43b2416` — publish the latest Culture and design-system reconciliation.
- `84d2d6d` — refine Culture card icon and action alignment.
- `ec84915` — let short slips hug their content.
- `d5a7d32` — simplify the resolved Culture result heading.
- `998ce13` — normalize chat composer states.
- `e3b4309` — restore resolved Culture probability charts.
- `c2de6d5` — remove the redundant mobile Culture result heading.
- `9ce401c` — hide Culture navigation whenever its open inventory reaches zero.
- `07979cd` — expand a one-market Culture lobby to the full collection width.

## GitHub state

The local working tree contains the prepared prototype, test, and handoff-document updates. This preparation does not commit, push, merge, squash, or rewrite the GitHub remote; publishing remains a separate explicit action.
