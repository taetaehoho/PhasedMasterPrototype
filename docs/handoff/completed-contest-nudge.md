# Completed contest nudge — Phase 10 handoff

Phase 10 is **Ready for handoff**. It covers the Streaks submission confirmation and the post-submission next-action treatment shared across Streaks, completed Contest entries, and Crypto Dailies.

## Outcome

After committing a Streaks pick, the user receives an explicit confirmation before seeing other ways to play. Completed Contest and Crypto Dailies states expose the same market/contest recommendations inline under **While you wait**. The treatment never suggests another Streaks pick is available after the daily pick is locked.

## Routes and navigation

- `?phase=10&appendix=streaks` opens the latest Contest lobby and its featured cards.
- `?phase=10&appendix=streaks-internal` opens the internal Streaks page.
- `?phase=10&appendix=crypto-dailies` opens Crypto Dailies.
- The NVIDIA lineups featured card opens the contest detail reference. The Streaks banner opens the Streaks page. Crypto Dailies navigation stays inside the same Phase 10 shell.
- The shared site breadcrumb returns to the Contest lobby. The geoblock banner remains hidden in the prototype reference.

## Streaks submission contract

1. Choosing a pick updates the single Streak Pick summary.
2. Submitting opens the standard confirmation dialog: **Add this pick to your streak?** The selected matchup and outcome remain visible.
3. Confirming holds the dialog in place for 200ms while the primary action becomes a disabled **Submitting** state with a compact spinner. The secondary action is disabled during this interval. Reduced-motion mode keeps the spinner visible without rotation.
4. After 200ms, the same dialog transitions to **Your Streaks pick is in**. It retains the selection summary and states that the pick is locked.
5. The confirmed state exposes **Share your entry** as the primary action and **Done** as the secondary action. Platform share is preferred; copying the share text and route is the fallback.
6. Dismissing the confirmation leaves the page in the locked state. The banner, page heading, and Streak Pick summary must not offer another Streaks submission.

## Cross-sell contract

- The inline heading is **While you wait** with no redundant supporting subtitle.
- The market recommendation appears above the contest recommendation.
- The market uses the shared `FeaturedMarketCard`, is labelled **Market**, shows the top three contracts, and ends with `+2 more`.
- The contest uses the shared `ContestFeaturedCards` lineups card and retains its existing metadata and destination.
- Streaks shows the recommendations only after successful pick submission and only when **Post-pick cross-sell** is On.
- Crypto Dailies replaces its older while-you-wait inventory with the same newer market and contest card families in Post, Won, and No win states.

## Demo controls

The master Demo panel is the sole control surface. It owns Streaks viewport, Streaks state, Post-pick cross-sell On/Off, Crypto Dailies state, and the 0–25 Streak progress value. Embedded pages do not render a second control panel.

## Responsive and accessibility requirements

- Desktop uses the established centered dialog; mobile uses the established bottom sheet with safe-area padding.
- Actions remain keyboard reachable and preserve visible focus. Dialog dismissal, focus entry/containment/return, Escape, and scrim behavior follow the Phase 0 overlay contract.
- The selection summary is announced as content, not another selectable control. The share icon is decorative beside the visible action label.
- Shared Steradian headings, Inter supporting text, semantic surfaces, radii, spacing, buttons, tabs, cards, and icons are required at every width.
- The Streaks Sports/NBA/MLB/WNBA selector consumes the current segmented-control color roles: divider track, overlay active group, subtle selected league, primary selected text, and tertiary inactive text. It must not restore the older white active group or blue-gray selected league.

## Acceptance

- Pre-submit and submitted confirmations are distinct and observable.
- Activating **Add to streak** immediately produces a disabled 200ms **Submitting** state with a spinner and prevents duplicate submission.
- The submitted confirmation contains the selected pick, **Share your entry**, and **Done**.
- Locked state contains no enabled control or copy inviting another Streaks pick.
- The cross-sell toggle visibly adds/removes the inline recommendations without adding a second Demo panel.
- Market precedes contest, uses the generic **Market** label, exposes three rows plus `+2 more`, and both cards reach their intended destinations.
- Desktop and mobile preserve readable, unclipped content without horizontal overflow or control collisions.
