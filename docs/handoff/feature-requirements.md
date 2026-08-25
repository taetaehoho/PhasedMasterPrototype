# Feature requirements

## App shell, navigation, and footer

**Change type:** phased refresh.

- Keep Contests as the default landing page until Home Lobby launches in Phase 5.
- Phase 0 defines shell mechanics, refreshed styling, and interaction/component contracts in one private cumulative specimen.
- Phase 1 applies the shared shell to the first product surface while preserving current routes.
- In signed-in product context for Phases 1–5, keep one flat desktop row. With open Mention inventory, Phase 3 uses `Contests, Crypto, Mentions, Portfolio, Leaderboard`; with open Culture inventory, Phase 4 inserts Culture after Mentions; Phase 5 prepends Home to produce `Home, Contests, Crypto, Mentions, Culture, Portfolio, Leaderboard`. Omit either inventory-backed label when that category has zero open markets, and close the market-group hairline after the last available destination. Phase 0 remains a private component catalogue with no product header; logged-out navigation preserves the order while omitting Portfolio.
- Space that early flat desktop row with `clamp(20px, 1.8vw, 32px)`. Position the market-group hairlines at half of the same fluid gap so they remain centred from the 1100px compact-navigation boundary through wide desktop.
- Keep Home absent before Phase 5. Keep Mentions absent before Phase 3 and whenever zero Mention markets are open; keep Culture absent before Phase 4 and whenever zero Culture markets are open. The same open-inventory gate applies to desktop navigation, the mobile drawer, inline market categories, footer links, and direct opening attempts. If inventory reaches zero while its lobby is active, return to the next valid market destination. At Phase 5, introduce Home and make it the default route.
- From Phase 5, Home is the first mobile-drawer destination and the mobile wordmark also returns to Home. Before Phase 5, the drawer omits Home and the wordmark stays a plain label because Home does not exist.
- At Phase 6, replace the early flat market labels with the Markets parent and market-category hierarchy. Desktop keeps its inline market destinations. Mobile changes to one collapsed-by-default **Markets** accordion in the primary drawer; expanding it reveals All markets, launched Sports/NFL, Crypto, available Mentions, and available Culture destinations. The trigger uses a native button with `aria-expanded` and `aria-controls`; hidden children leave the tab order, selecting a destination closes the drawer, and closing the drawer resets the group to collapsed. This replaces the long always-expanded list so the resting drawer fits the phone viewport without its own scroll. Enclose Markets and its categories with leading/trailing hairlines. Keep launched league links first, then order the expanded desktop category destinations as **Culture, Crypto, Mentions**; the footer Markets column mirrors that order after its optional **All markets** and Sports/NFL links. When Search arrives in Phase 15, shrink the Search field before allowing the desktop header to wrap. The footer's **All markets** link launches with this combined lobby and remains absent through Phase 5; the available Culture, Crypto, and Mentions category links continue to route directly before then.
- Hide Search completely until Phase 15.
- When Search is absent, keep Deposit Match and the avatar right-justified as one action group.
- Keep Refer & Earn out of the top navigation; retain it in the account panel and footer.
- Keep Docs in the footer, not the top navigation.
- Keep Vault out of the top navigation. From Phase 11 onward, order Markets before Contests in the desktop navigation and mobile drawer. Do not render global Search before Phase 15.
- Anchor the search area to the right when it exists and prevent collisions at responsive widths.
- Enabled navigation destinations and footer links must not lead to unavailable routes. Leaderboard is a working destination in the shared desktop navigation, mobile drawer, Home leaderboard module, and Recent Winners link. Footer topic links remain capability- and inventory-gated: Crypto is baseline; Mentions can appear from Phase 3 only while at least one Mention market is open; Novel/Culture can appear from Phase 4 only while at least one Culture market is open; and NFL arrives at Phase 6 (widening to Sports at Phase 18, when NHL creates the second supported league). `Mentions` is the customer-facing label when available even though Phase 3 ships only earnings calls.
- Customer-facing wall-clock copy uses lowercase compact meridiem with no preceding space and drops `:00` on whole hours: `7pm`, `7:20pm`, and `11:59pm`. Time-window ranges use one suffix and the same compact endpoints, for example `10–10:05am`. Date/time metadata generally uses ` • ` (`Mar 8 • 7pm`), while Portfolio cards and details use a comma between the date and time (`Mar 8, 7pm`) and reserve bullets for state or other metadata. A required timezone follows the time (`7pm CT`). Game clocks, countdowns, durations, and machine timestamps are exempt.

## Contest lobby

**Change type:** visual/UI refresh of an existing route.

- Use the denser Streaks banner and the universal `SectionHeader` role: 20px type on a 28px line height. Page-local 24px section-heading forks are not permitted.
- Use compact featured contest cards with 24px card padding and 12px chip text. Keep the medallion and title/subtitle as one compact identity group with the standard 12px gap. On desktop, keep the metadata chips beneath and left-aligned with that title/subtitle block; do not center the title inside the remaining card width or send chips to the far-right edge as cards widen.
- Show no more than two featured cards in the customer-facing section.
- Provide a Demo Controls selector to review Roster/Survivor, Crypto, and other Featured contest card variants without rendering the selector in customer UI or all variants at once.
- Normalize prize copy to “$X to win” and card CTA copy.
- Make featured rows/cards fully clickable with pointer and keyboard behavior.
- Place Open/Live/Settled controls according to the established lobby layout and animate the active state.
- Use green/accent treatment for free-entry labels and the designated free medallion.
- Preserve mechanic-specific controls for authenticated entrants: Crypto Daily retains its slider, prediction input, and dual actions; Outcast retains its crowd/outcast visualization and single action. Logged-out Crypto Daily removes the non-actionable slider and prediction field, condenses around the prize, and exposes one full-width **Sign up to enter** action. Do not add a decorative gradient to Crypto Daily.
- Do not add a Deposit Match banner to Contests.
- Preserve existing contest destinations and behavior.

### Finalized contest-lobby behavior

- The lifecycle control labels are **Open**, **Live**, and **Settled**. Its active pill moves between tabs, the tab content transitions with it, and reduced motion removes the nonessential animation.
- Guest mobile navigation includes a visible Sign up action. Guests never see fabricated contest progress: Streaks uses the Day 1 **Start for free** CTA with no completed picks, Crypto Daily omits its rail/input and gates prediction behind **Sign up to enter**, and browse-only contest actions remain view-only.
- The universal mobile drawer uses a dedicated 24px destination-label size, the shared lighter display weight, 32px line height, and 70px minimum rows. The Phase 6+ Markets accordion trigger uses those same parent metrics; its revealed child destinations use a compact 20px / 28px treatment in 48px rows so the complete expanded hierarchy can remain within the mobile viewport. The drawer itself does not scroll. From Phase 5 onward, one 1px hairline after Home separates that top-level destination from the remaining navigation. Because the Markets group immediately follows Home, suppress its leading border at that shared boundary; never stack the two rules into a 2px divider. This is a Phase 0 navigation role and does not redefine the 30px mobile page-heading token; individual pages must not override it.
- The Streaks mobile description breaks after the first sentence. Reward milestones are wider than ordinary mobile rail pills, and the guest Start for free CTA retains its outlined, non-arrow treatment. The mobile rail walks the same slot run as desktop, so the pick CTA occupies the slot it names — after three completed picks it is the fourth pill, not the leftmost — and milestones stay on their own slots; later slots clip under the right-hand fade. On desktop, completed picks reveal pick details on hover/focus, empty slots reveal their sequence number on hover, and gift/trophy milestones reveal the exact reward with the animated halo. The Streaks wordmark and symbols use the supplied canonical assets rather than recreated glyphs.
- Mobile featured cards remove secondary **View contest** buttons. Keep substantive entry, prediction, and sign-up CTAs when they are the only action required.
- The shared product shell expands through a 1760px maximum on wide desktop while keeping its 100px internal gutter, so dense rails, directories, and card grids use modern monitors without stretching indefinitely. At 1962px this produces 1560px of usable content and 201px from each viewport edge to content. Navigation, page content, and the embedded Portfolio and Leaderboard surfaces share the same cap and gutter; individual readable text blocks retain narrower measures. The established 1440px desktop baseline and all smaller breakpoints remain unchanged.

## Leaderboard destination

**Change type:** integrate the supplied Leaderboard prototype as a working product destination.

- Default to the Weekly leaderboard and expose Daily, Weekly, and Monthly states from the supplied implementation.
- Preserve both PnL and Combo weekly contest conditions and the supplied row, payout, ranking, and responsive behavior.
- Use the shared application header as the only product navigation when embedded; do not stack the Leaderboard prototype's standalone header or footer inside it.
- Keep the original 1440px layout pixel-equivalent. Above that baseline, allow the Leaderboard shell to grow to the shared 1760px maximum with a 100px internal gutter and 1560px maximum content width.
- Keep the supplied 1279px, 1099px, and 719px responsive transitions intact, including reduced desktop columns and the compact mobile table.
- Mobile content uses one 16px page gutter; contest rows do not add a second horizontal inset.
- Mobile entry-state chips stay in the identity header and align to its right edge. Mobile Live rows keep the compact contest header, Prize pool label and amount, and View action on one row; entry count is omitted and the row does not repeat **Live** beneath an already-selected Live tab.
- Mobile Settled rows use compact identity headers, straight dividers between rows, a centered winner treatment, secondary-tone trophy icon, explicit **View results** button without an arrow, and centered entries/settled-date metadata. The last row has no trailing divider. Survivor fixtures may show an overlapping left-to-right winner stack and a clear split-payout label (for example, `3 winners • 3-way split • $66.66 each`).
- Settled winners are visible in the directory itself using canonical contest badges and winner avatars; acceptance must not depend on opening a separate Results surface. Contest badges remain identical anywhere a contest is referenced, including Contests, Search, Home, and Portfolio.
- On mobile, the space after the final contest row is compact before the feedback footer, and both feedback actions span the available content width.
- BTC contests use the textured dark medallion with mint Bitcoin glyph. Outcast uses the yellow person medallion; it must not reuse a Survivor skull asset.

## Account panel invite count

**Change type:** net-new field on an existing panel.

- Do not render Refer & Earn in the account panel before Phase 2.
- Render the invite count adjacent to the existing invite/referral destination.
- Render only when the normalized count is greater than zero.
- Hide for `0`, `null`, `undefined`, unavailable, or failed data.
- Do not reserve an empty badge or placeholder width when hidden.
- Include an accessible label describing what the number means.
- Route Refer & Earn to the existing referrals page.
- Make the entire address row a copy target. Keep the “My address” eyebrow stable; swap the secondary Copy icon for Check after success and show the “Link copied” confirmation toast.
- On mobile, Notifications and Account use the same bottom-sheet height. Switching tabs must not resize, jump, or shift the sheet.
- Preserve Settings/Portfolio routing, sign out, session expiration, focus handling, and responsive behavior.

## Shared slip extension by market launch

**Change type:** extension of the existing Crypto slip.

The universal and domain-specific behavior is defined in [Master slip scenarios](./slip-scenarios.md). The crypto foundation is not implicit: its timed-window grouping, single-or-complete asset composition, Up/Down replacement, maximum windows, mobile launcher/bottom sheet, settlement delay, and early combo-loss behavior remain part of the documented master contract.

- Consolidate Sports, Mentions, Culture, and Crypto inside one `#slip-scenarios` documentation workspace. `slipDomain=sports|mentions|culture|crypto` controls four accessible tabs and one visible panel through the same tab primitive used by My entries and Portfolio. Sports, Mentions, and Culture Ready specimens start with one selection; Crypto restores the source two-window, six-leg, $50 fixture. The Culture tab covers the baby-gender binary market and a multi-outcome awards event. Keep inactive specimens mounted so their local controls survive tab changes; keep the coverage matrix at the bottom.
- Render every scenario—including wallet funding, recovery, and eligibility—through the shipping domain slip. Documentation controls may configure supported notice, action, stake, and funding inputs, but they never redraw the slip as a local facsimile.
- Support sports, Culture/Other, Mention, yes/no, single, and combo selections.
- Keep Culture slip rows text-only; do not repeat discovery or event-header artwork beside a Culture selection.
- Keep one compatible product vertical per submitted slip. NFL/NHL/NBA selections may share the sports slip when composition rules allow. When picks cross product verticals, show both legs with the concise notice **Picks can’t be combined** and **Create separate entries by market type**; keep every individual leg neutral because no single vertical is at fault. Reserve **One game per combo** for Sports picks that actually span fixtures, and reserve **These picks can’t be combined** for conflicting picks inside one product vertical.
- Deliver NFL slip support with the NFL event phase, then add each later market taxonomy in its own launch phase rather than treating the slip as a separate product phase.
- Demonstrate each extension on a compatible event/detail surface; never place a sports selection beside the Crypto chart merely to show the slip.
- Use one normalized desktop sidebar, floating drawer, and mobile bottom-sheet presentation. At mobile widths, a slip is never an inline card: it opens from its compact launcher into a bottom-anchored sheet with a scrim, grab handle, top-only radius, and safe-area bottom padding. The 390px component review must show this same sheet anatomy.
- The collapsed mobile launcher is stateful, not decorative: it appears after the first pick, uses the selected pick count, reflects price-change and repricing feedback, and opens the same state in the sheet. With zero picks, the shipping launcher is absent; documentation may separately render the empty slip state. `Submitting` is expanded-only and forces the sheet open.
- Do not use accent green as generic probability or price color.
- Handle Sports correlation as a permanent, provider-confirmed quote block without discarding selection context. A stable provider reason/code raises **These picks can’t be quoted together** with **These outcomes are too closely related to price together. Keep one and remove the rest.** Preserve picks, stake, funding selection, and bonus state; block submission; offer no retry; and re-quote automatically after an implicated pick is removed. Highlight only selection IDs returned by the provider—if none are supplied, show the notice without guessing. Unknown provider failures remain **Price unavailable**. Do not infer correlation by parsing human-readable provider copy.
- “Cannot combine” names the conflict and offers remove/replace.
- “Price unavailable” offers retry and alternatives.
- “Price changed” updates multiplier/payout and requires acknowledgment.
- “Suspended/locked” preserves context and blocks submission.
- “Repricing” briefly locks submission while validating the complete combo.
- Preserve populated slips through stale or disconnected live data, reconnecting, and session expiry. Restore the same picks, stake, and recovery focus after the connection or session returns.
- An unknown submission result is not a retryable empty state. Keep the sheet expanded, block duplicate submission, show **Checking submission status**, and resolve the original request with its idempotency key before offering another submit action.
- Slip-level balance, amount, and bonus checks are explicit blocking states: insufficient balance, minimum amount, maximum amount, and bonus-credit eligibility preserve the draft and explain the single corrective action.
- Live announcements, transcript updates, odds changes, sheet focus trapping/return, and reduced-motion fallbacks follow [Accessibility verification](./accessibility-verification.md).
- Use “Combo,” not “SGP.”
- Removing a leg follows the input: a pointer surface keeps the inline remove control, and a touch surface uses swipe-to-delete — tap or swipe reveals a trash behind the leg and a second tap confirms. The two are never rendered together, and revealing one leg closes any other.
- The minimized desktop launcher shows a count badge and the multiplier. It does not repeat the count in words beside the badge, does not carry a caret, and does not quote a payout, which is still unconfirmed and stake-dependent.
- Adding a selection leaves the slip collapsed on desktop and mobile. The lobby remains available for browsing, and the desktop event-page inline slip is unaffected. The mobile sheet opens from its launcher; only an expanded-only state such as `Submitting` forces it open.
- Scroll feathers are conditional affordances: show a top feather only after scrolling, show a bottom feather only while additional picks remain, and remove the bottom feather at the end of the list.
- Format whole-dollar values without `.00`; retain cents only when meaningful and group thousands in all payout and confirmation surfaces.

## Shared My entries extension by market launch

**Change type:** extension of the existing event/activity entry surfaces.

The complete market, lifecycle, responsive, empty/omitted, and accessibility behavior is defined in [My entries sidepanel scenario contract](./entries-scenarios.md). The Phase 0 review route is `?phase=0&section=entries`; it renders shipping product components and does not authorize a separate documentation-only card implementation.

- Treat My entries as submitted-entry tracking in the current Sports, Mention, Crypto, or Culture event/market context. Keep it separate from the editable slip and the account-wide Portfolio card/detail flow.
- Render an embedded rail/panel on desktop. Mobile uses normal **My entries** tab content for Sports, Mentions, Culture, and Crypto; Mentions and Culture share the event-section tab row, with Mentions/Results for Mention events and Picks/Results for Culture events, followed by Info and Chat. Because the selected tab already names the region, no mobile My entries tab repeats a visible `My entries` heading inside its content; the section retains its accessible name. No mobile entry surface is a modal or Portfolio bottom sheet: no scrim, grab handle, focus trap, or dismiss action.
- Across My entries side panels and their mobile tab equivalents, omit a generic **Active** summary chip. The unresolved rows and potential return already communicate the active state. Keep meaningful exception and terminal summaries such as Pending, Settling, Won, Lost, Void, or Recalculated when the domain supports them.
- Sports uses `SportsEntriesPanel` and covers moneyline/winner, spread/puck line, Over and Under game totals, game props, player props, and combos. Review Live, Won, Lost, Void, and combo-only Recalculated states with a separate No entries state and any positive submitted-entry count.
- Mentions uses `MentionEntriesPanel` and covers single Yes, single No, and multi-term combos up to nine legs. Review Upcoming, Live, Pending, Won, and Lost with a separate No entries state and any positive submitted-entry count. Upcoming is the submitted pre-call state: it retains every locked Yes/No side without inventing transcript evidence, but the entry card does not repeat `Upcoming` in a summary chip. A Live entry likewise does not repeat `Live`, and an unresolved live phrase does not repeat `In play`. Keep the phrase visually primary and its adjacent **• Yes/No** selection secondary without removing that side from the label. In the normal Pending combo, clear rows retain `Mentioned` or `Not mentioned` and only genuinely ambiguous phrases say `Under review`; a call-wide transcript/source failure says `Pending certification` on every row instead. Only settled entry summaries report Won/Lost. On the Phase 3 review route, a non-scheduled Entry control owns the activity rail even after a real Scheduled submission, and Multiple renders two distinct entries.
- Crypto uses the integrated `EntriesList` and `LiveEntryCard` renderers. Review single asset/single window, single asset/multiple windows, BTC + ETH + SOL/single window, and BTC + ETH + SOL/multiple windows, including Up/Down directions, In play, Settling, Early loss, Data gap, Won, and Lost with a separate No entries state and any positive submitted-entry count. Early loss keeps later unresolved windows visible; Data gap preserves last confirmed facts and never infers a loss.
- Distinguish the entry result from every pick result. All-hit, mixed hit/pending, one-miss, one-void/recalculated, all-void/refunded, and closed/settling cases remain explainable from the visible rows wherever the domain supports them.
- Do not label an unresolved result Lost. Settlement uses official event stats, declared transcript facts, or window-close prices—not the displayed probability, live prediction, or temporarily delayed feed.
- Preserve stake, locked multiplier, potential/settled return, placed time, grouping, and result meaning across desktop and mobile. A change in shell must not change the data.
- Sports omits the entry panel/tab when an authenticated customer has no submitted entries; Mentions omits entry content but keeps its activity/chat flow; Crypto desktop omits its panel. Crypto's persistent mobile tab keeps the shipping `No entries yet` state and `Make an entry` recovery action.
- Status uses visible text as well as color/icons. Progress names current value, target, and unit. Meaningful entry/pick transitions use one polite, debounced announcement; continuous feed ticks do not. Reduced motion preserves final values without pulse or number travel.
- Present the audit as one **Entry scenarios** workspace at `#entries-scenarios`, not four repeated family sections. Four accessible Sports, Mentions, Crypto, and Culture tabs in a tablist named **Entry scenario domains** control one visible `entries-scenarios-panel` containing the active domain's market/composition controls—dropdowns for Sports, Crypto, and Culture; a leg-count range plus single-leg Yes/No controls for Mentions—along with the pressed-button result toggle, count controls, and desktop/mobile specimen. Switching tabs preserves all domain-specific query values and does not scroll the page. Standard Sports shows four result segments, Mentions shows five including Upcoming, Culture shows its three supported summaries, and valid Combo and Crypto exceptions wrap without hiding states.
- Copied review URLs preserve `entriesDomain`, viewport, every family's type, lifecycle/result, separate No entries state, and exact positive entry count using the query keys in [Route and state matrix](./route-state-matrix.md).
- The Market-type coverage matrix is an interactive deep-link index. Each separate Over/Under, Mention Yes/No, Crypto one/multiple-window, and Culture binary/multi-outcome row selects `entriesDomain` and that domain's exact type while preserving viewport, current valid result/count, and other-domain values; `none` promotes to `1`, invalid Sports partial and single-window Crypto early-loss states normalize, and the resulting query plus `#entries-scenarios` reproduces the selected tab and panel before the page scrolls to the shared workspace and focuses the selected `entries-domain-tab-*` control.
- The Culture tab reuses `MarketEntriesPanel` / `MarketEntryCard` with binary and independently resolving multi-outcome fixtures. Its review toggle is Active/Won/Lost, but the Active specimen has no redundant Active chip; pick facts are Open/Resolved Yes/Resolved No. Culture never inherits Mentioned/Not mentioned or transcript language, never fabricates unknown event timing, and omits the panel in both responsive contexts when there is no submitted entry.

## Sports event pages

**Change type:** net-new event experience, staged NFL (Phase 6) → NHL (Phase 18) → NBA (Phase 19).

- Center team identity, schedule/live state, and score on one visual line where appropriate.
- Pregame date rules: same-day events show time only; future events show date and time on one line.
- Live headers show inline score and hide the Matchup stats trigger.
- Exceptional event states are first-class states, not aliases for pregame/live/final. Delayed shows pending timing; suspended freezes the score/quarter/clock and disables new picks; rescheduled shows the revised date/time; no contest closes the game and refunds; postponed and canceled retain their existing neutral status treatment. Settlement pending and stat correction are entry-owned and do not replace `Final` on an event page.
- Portfolio explains the consequence for each entry. Delayed, suspended, rescheduled, and settlement-pending entries remain Active. Stat corrections show the official value and updated entry result. Canceled/no-contest picks are voided and the full stake is refunded.
- Use weather only for outdoor sports; remove the bullet between temperature and weather icon.
- Use team colors for event market selections.
- Support winner, spread, total, alt lines, player props, and distinct game props.
- “View alt lines” expands spread and total adjustment controls with a rotating caret and controlled motion.
- Game props must not repeat winner/spread/total; use half/period totals, team totals, and similar outcomes.
- Do not expose a prop filter that resolves to an empty state in the demo or launch inventory.
- Primary player-prop list uses one prop per player.
- Player rows show name first and a `POSITION • STAT` subtitle. The jersey number is opt-in — it renders as `POSITION • #JERSEY • STAT` only while the Jersey numbers demo control is set to Show, which is not the default.
- L5 gets a dedicated aligned column, value text before bars, animated bars, hover details, and DNP examples.
- Lineups/injuries name real positions, not “skill lineup.” The section is omitted entirely when neither club has an availability report — a control that only ever opens onto “posts closer to kickoff” is not worth the row. It is also omitted for suspended, rescheduled, canceled, and no-contest events, where availability no longer helps the customer understand or act on the current state. Where one club has posted in any other state, the section stands and the other tab carries the pending copy. The closed accordion is the heading alone; whether a lineup is projected or confirmed is stated on the list once opened, where it attaches to something.
- Win-probability endpoints carry a slowly breathing ring so a market still moving reads as live. Only the ring changes — the series holds still, or the chart becomes an aquarium — and every plot reserves the ring's fully swollen reach so it never clips against the canvas edge. Series are offset from each other so a multi-line market pulses as a loose wave rather than strobing as one block. Reduced motion draws one static frame.
- Probability behavior is league-aware. NHL moves in event-driven jumps and pauses at intermission. NBA uses more frequent small changes with larger late-game swings and pauses at quarter breaks and halftime. Series update asynchronously. Final states preserve the full path instead of flattening to a final 100/0 result, and final/settled endpoints do not pulse.
- Scoreboard anatomy is shared, but league context is not interchangeable. NHL uses manpower, penalty clocks, empty-net, overtime, and shootout context and never renders possession or timeout bars. NBA uses basketball possession, shot clock, bonus, numeric timeouts, and team fouls and never renders football possession art or timeout bars.
- Every league demonstrates desktop/mobile and expanded/collapsed scoreboard presentations. Collapsing removes the probability plot and expanded-only supporting facts while preserving team identity, score, clock, lifecycle status, and the league context row.
- Accordions use controlled expansion/collapse motion and consistent section spacing.
- Hide event-page combos for initial launch.
- Mobile splits the event page into tabbed sections rather than one long scroll: **Markets, Info, Chat** while the event is selectable pregame, then **My entries, Info, Chat** when a submitted entry exists after play starts or markets close. Do not render an authenticated empty My entries tab solely because the event is live; when no entry exists, keep the remaining useful sections. Game markets and player props share Markets. Chat is last. The tab row sticks under the nav; the scoreboard hero stays above it because it is the page's identity. Desktop keeps the single scroll.
- On mobile the winner market is lifted out of the market table and rendered as a side-by-side pair between the probability chart and the tab row, so the market most entries start from is reachable without a horizontal scroll. The table keeps spread and total. Desktop keeps all three columns in place.
- On mobile the standalone Key player props section is suppressed: the All props **Featured** category is the same list, and rendering both is one screen of duplication. Desktop keeps both.
- The event page carries a **Chat** section per matchup: a message feed with reply and reaction controls and the universal Phase 0 `ChatComposer` supporting emoji and GIFs. That same `EventChat` + `ChatComposer` implementation must be used by every Sports, Mentions, Culture, and Crypto Chat surface; domain pages may supply messages but must not fork its shell, controls, or icons. Its sendable state uses a solid primary 36px action and the canonical filled `PaperPlaneRightFill` glyph; an empty draft uses the disabled fill. On desktop, the composer stays pinned to the bottom of its finite chat panel while the feed scrolls independently, including when Chat follows My entries in the event rail. Logged-out visitors see the feed behind the composer's sign-in gate rather than an editable field. On mobile the chat has no panel container of its own — it sits directly on the page, which is also what lets the emoji and GIF pickers open without being clipped. The message surface and floating composer respect the universal 16px mobile edge grid; the composer wrapper owns `padding-inline: 16px` so the pill, pickers, and send action align to the same gutter.
- Event pages do not render the footer hat or site footer on mobile.
- Player props expose a **Milestones / O-U** surface toggle that sets the treatment for every row in the list at once, rather than a control on each row. Milestones is the default.
- Launch each league as a complete vertical slice: Markets filter and league discovery, event routes, and compatible slip support arrive together.
- A scoreboard lifecycle control is accepted only when the same state produces the documented availability, blocking, carry-over, and void/refund behavior in Markets, the slip, and Portfolio. Settlement pending and stat correction remain entry/Portfolio statuses rather than scoreboard lifecycle controls. See [scoreboard-scenarios.md](./scoreboard-scenarios.md).

## Markets lobby

**Change type:** extension around an existing Crypto experience.

- Launch NFL as a top-level Markets filter in the same phase as the first NFL event route. Do not introduce a parent Sports filter while NFL is the only supported sport; introduce it when NHL creates a true multi-league hierarchy.
- Initially show existing Crypto plus launched NFL discovery and destinations only.
- Add NHL and NBA sections with their event phases.
- Add earnings-call Mentions in Phase 3, Novel/Culture in Phase 4, and NFL in Phase 6.
- Use the shared combo-card implementation for Markets, league previews, and the already-launched Home beginning with the NFL phase. The Home-approved compact visual contract remains the source of truth even though Home launches one phase earlier without NFL inventory.
- Do not fork combo-card markup or introduce a Markets-specific full-width CTA, proof row, typography scale, spacing model, or interaction treatment.
- Recent Winners launches before Search. Market lobbies contain market winners only; Home may use the shared card presentation with one representative contest winner.
- Keep topic icons consistent with the Search topic icon system.
- On mobile the matchup market card carries the **winner only**. Three price columns need a 620px floor, which put the card behind a sideways scroll and a feathered edge; two columns fit the page. Spread, total and everything else are one tap away on the event page, which the whole card already opens. Desktop keeps all three columns and their headings.
- The card's kickoff time and broadcaster share a row with those column headings. Hiding the headings on mobile must not take the kickoff with them.

## Transaction history

**Change type:** new signed-in account destination in Phase 9.

- Add Transaction history between Portfolio and Settings in the Account panel.
- List deposits, withdrawals, Credits additions and expirations, and separate Market/Contest entry and Won payout records newest-first and grouped by date.
- Filter by All, Deposits, Withdrawals, Credits, Markets, and Contests without mixing USDC and Credits units. Combine that type with All time, Last 7 days, Last 30 days, or Last 90 days.
- Use the stacked-coin Credits icon and the term **Credits** in all customer copy.
- Support Completed, Pending, Failed, Expired, Entered, and Won states as applicable, plus responsive details, loading, filtered-empty, and synchronized error/retry states. Announce loading once. Do not expose a Reversed state without a defined operational requirement.
- Treat the prototype array as fixtures only. Production filters execute server-side over opaque 50-row cursors, expose Load more, preserve loaded rows when a later page fails, and may window after 200 mounted rows without losing headings, focus, or announcements.
- Store server-authored occurrence instants in UTC and derive labels in the account IANA timezone, falling back to a browser timezone captured for the signed-in session. Recompute at local midnight, use zone-aware DST boundaries, and include the year outside the current calendar year.
- Refresh non-terminal records every 30 seconds while visible and online, refresh on focus when the last success is older than 30 seconds, stop for terminal-only pages, and show Updates delayed after two minutes of refresh failure while retaining loaded data.
- Keep ordinary Credits use in entry and Portfolio activity. See [Transaction history contract](./transaction-history.md).

## Mention and Novel/Culture markets

**Change type:** staged non-sports expansion.

- Multi-term earnings-call markets launch first in Phase 3. Standalone phrase cards plus scheduled speech, press-conference, and broadcast mention markets follow in Phase 4. Count-threshold Mention markets are unsupported.
- Novel/Culture launches in Phase 4 with the general yes/no and multi-outcome detail templates.
- Use specific event, person, location, topic, and timing copy when that timing is knowable; avoid vague titles and invented dates. Culture timing is optional: omit an unknown future date from collection cards, related rows, event headers, chat, Search, and active Portfolio entries rather than substituting a proxy deadline. Once the outcome is confirmed, a factual resolution date may appear in resolved surfaces.
- Keep event-header context short, direct, and conversational. Put the full qualifying criteria in Rules instead of repeating them in a dense header paragraph.
- Earnings-specific identity, word/phrase outcomes, settlement, related markets, Portfolio rows, and winner content remain hidden before Phase 3. Standalone Mention variants remain hidden before Phase 4. Count-threshold Mention markets do not ship. Mention Search results remain hidden until Search launches.
- Normalize detail breadcrumbs, share placement, chart treatment, and slip with sports detail patterns.
- Sports, single-series, and multi-series probability charts share one entrance and inspection treatment: open charts draw left-to-right over 700ms, endpoint dots fade in near the end, pointer hover or touch-equivalent input reveals the date and value, keyboard focus starts at Today, and Left/Right steps through the history with an announced value. Reduced motion and resolved charts render the final static frame immediately.
- Compact single-series charts omit the always-visible `30 days ago` / `Today` scale row. Time and value remain available through pointer, touch, and keyboard inspection without reserving a redundant strip beneath the plot.
- The product lifecycle is `Scheduled → Live → Closed → Resolved`. `Suspended` is not a customer-facing call lifecycle. The isolated header specimen collapses the identical Closed/Resolved header anatomy into three visual review moments: **Pre-call**, **Live**, and **Post-call**. The in-context event and outcome-row demos retain all four product states. Feed, pricing, or resolution interruptions are represented as temporary unavailability on outcomes and slips, without relabelling the call itself. Before the call, outcomes are selectable into the slip and call-specific chat appears in the main event-page flow while the actionable slip owns the rail. The actionable slip is Scheduled-only: transitioning to Live, Closed, or Resolved clears its draft state and dismisses an open mobile sheet. Once live, outcome controls lock, the odds chart is replaced by the live call audio, and submitted entries plus that same event chat replace the desktop slip rail; a pending selection is never represented as an entry.
- The embedded live audio is a first-class Phase 3 component. It uses the concise **Live** status and elapsed timer in one optically centered 20px metadata row, plus one Mute/Unmute button carrying the `SpeakerHigh`/`SpeakerSlash` marks. It starts muted with no waveform visible. Unmuting reveals a bounded rolling waveform using the dedicated neutral `--color-audio-waveform` token; red remains reserved for the live dot. The dot uses a calm opacity-only blink and becomes static under reduced motion. The panel replaces the odds chart while the call is live, and transcript text remains deferred.
- While live, the header shows nothing between the title and the audio panel: no status line (the panel carries the live mark) and no description (pre-call framing such as "Expect discussion of…" has expired once the call starts).
- Once the call ends, both Closed and Resolved headers replace the scheduled time, prospective description, and lifecycle prose with one factual metadata line: `{call date} • {call duration}` (for example, `Aug 11, 2026 • 58 min`). Verification and settlement belong in the outcome and entry surfaces, not in the event header.
- Mention outcome rows change form with the call lifecycle (revised 2026-08-11). Scheduled rows expose selectable Yes/No outcomes. On mobile, the outcome list is flat on the page rather than enclosed by a second card; rows have no horizontal inset, while their dividers and 44px controls remain. The term and both Yes/No targets stay on one row and the standalone probability percentage is omitted. Live rows carry no selector at all: an unresolved row shows the term, a compact 160px probability sparkline, and its current percentage, with both signals refreshing together once per minute. Once the term is mentioned, both probability signals leave the row and a `Mentioned` chip becomes the sole factual evidence in the right-aligned result position; a visible 100% would be redundant. Only the newly confirmed term gets a brief, non-looping inverse highlight/pop, then the chip settles to the neutral `surface/strong` and `text/primary` gray treatment used by every other confirmed live term. Terms already confirmed when the page opens do not animate, reduced motion shows the settled frame immediately, and the update never turns green because phrase confirmation is factual evidence rather than an entry win. Confirmed terms move to the top immediately while preserving source order within the confirmed and unresolved groups. Closed rows keep every confirmed `Mentioned` or `Not mentioned` fact as plain trailing text and show `Under review` in warning yellow only for phrases that still need certification; that label exposes its reason on desktop hover/focus and opens a focus-managed explanatory bottom sheet on mobile tap. The reference ended-call fixture includes all three so a confirmed negative is not hidden until full settlement. Submitted entries use the same evidence, so a known mismatch can lose early and an entry whose every selection is already decided can win before the remaining call results finish certification. Resolved rows become factual result rows with one plain-text `Mentioned` or `Not mentioned` result—never chips, two disabled controls, or `Won` / `Lost`. Submitted entries retain `Won` / `Lost` only at the entry-summary and payout level, while every settled phrase leg reports its actual mentioned/not-mentioned result. Resolution always comes from the declared market result—never from the displayed odds.
- Phase 3 component review exposes the complete outcome-row matrix: live/not mentioned yet, live/mentioned, resolved/not mentioned, and resolved/mentioned. These are outcome variants beneath the lifecycle control, not additional market lifecycles.
- Earnings-call probability history is a scheduled-state aid only. Live replaces it with the live audio surface; Closed and Resolved remove the prediction chart and prioritize verification, settlement, entries, and chat.
- The mobile Mention detail title is 24px. The odds chart is edge-to-edge within its content flow: it has no added background colour or inset padding. Do not add lifecycle/status chips to the detail; use concise inline call status instead.
- Mention detail shows rules and its resolution source only; it does not include a Market context tab or context section.
- Mention collection and related-market cards identify the tracked event as `Company earnings call` (for example, `ConocoPhillips earnings call`). The full prediction question belongs only on the detail page; individual words and phrases are the selectable outcomes.
- The overflow section is customer-facing discovery, not review commentary. Its heading is **More mention markets** and its helper is **Predict what companies will say on upcoming earnings calls.** Do not describe where the cards sit relative to the featured chart.
- The Mention-inventory review control exposes exact 0, 1, 2, and 3-card stops. Zero gives the crypto chart the full row; one or two cards occupy the adjacent live-Mention rail; the third continues below in **More mention markets**. A standalone Mentions or Culture collection with exactly one market uses a full-width, content-hugging feature card with a larger identity and event heading, plus a compact 12px handoff from event copy to outcomes. Exactly two cards use two equal full-width columns rather than a three-column grid with one empty track. Both one-card variants are represented in their launch-phase component documentation.
- The Culture-lobby review control mirrors the Mention-inventory control with exact 0, 1, 2, 3, and 4-card stops. It changes only how many cards are visible in the Culture collection; all four fixtures remain part of the underlying catalog for detail routing, Search, related markets, and Portfolio coverage.
- The card subhead carries only what the title does not: the quarter and the scheduled time (`Q2 2026 • Aug 11 • 7:30am`), never the full topic string, which repeats the company and `earnings call` verbatim. Events with no quarter show the time alone. Earnings-call cards, detail pages, and Search compose their title and subhead from one shared company, period, and schedule record.
- The whole Mention card opens the market, not just its identity and copy. The term chips keep their own targets and sit above the card's hit area; everything else — including the band between the subhead and the chips, and the card's padding — opens the event page. Do not leave that band bound to the container element, which is what made a card look clickable and do nothing.
- In the Mention slip, a selected outcome reads as `Term • Yes/No` on one line. **Add more selections** is a one-pick nudge only: hide it as soon as the slip has multiple picks, and also when every outcome on the current page is already selected. Omit the selection-list hairline when there is only one pick.
- Multi-outcome Culture markets are independently resolving selections, not a single-choice poll. The film fixture says **Select Yes or No for any film. You can make multiple picks.**, and each selected outcome retains its own Yes/No side through the slip, submitted entry, Portfolio, and settlement. On desktop, a populated slip for a one-contract market omits the redundant **1 pick** header; mobile slips and markets that can carry multiple selections retain their count header.
- Culture detail includes a review-only **Selection artwork** switch. **With images** adds artwork only when each outcome has its own bespoke image, such as the distinct supplied posters for film outcomes; **Without images** preserves the text-only baseline. Event-level identity art belongs in discovery and the detail header and must not repeat beside every outcome, so the Moderna market and other outcomes without distinct images stay text-only in either state. Eligible outcome artwork is decorative, uses a 1:1 `object-fit: cover` crop, scales from 56×56px on desktop to 44×44px on mobile, and does not alter the shared selector or settlement contract.
- Culture collection cards reuse the universal `OutcomeSelectorButton` behavior instead of introducing a phase-specific selector. Card titles hand off to their subtitles with a compact 8px gap. Every collection selector is exactly 44px tall, with a compact 14px outcome label in the card context. The top-right category/topic chip stays hidden through Phase 14 and appears only from Search foundation in Phase 15, when the taxonomy becomes a discovery aid; it remains omitted from a one-card Culture lobby, where the collection context already names the sole category. When present, topic chips align to the top edge of the event identity in multi-card grids. Within each two-column desktop or tablet grid row, an intentionally undated card reserves the same visual copy space as a dated peer so their outcome rows align without introducing empty or invented timing content. When a binary and multi-outcome card share a row, the binary Yes/No pair bottom-aligns with the multi card's final outcome row. Single-column phone layouts retain their natural flow and both Mention and Culture lobby cards hug their visible content rather than preserving a desktop row-height floor. The card body opens detail without a prefill; binary Yes/No controls open detail with exactly that side selected; and each visible multi-outcome row is a direct Yes quick pick for its named contract. `+N more` is plain supporting text without its own pill or button; its area falls through to the card-open target. The open target and outcome buttons remain siblings—never nested buttons.
- Novel/Culture and other non-Mention market event pages carry event-specific chat beneath the desktop slip, seeded from the market's probability, context, declared resolution source, and deadline only when one exists. The sticky desktop rail preserves the natural height of the slip, entries, and chat panels and scrolls the rail when the viewport is short; panels never shrink their shells while their contents spill into or collide with the next section. On mobile, reuse the established Crypto event-section pattern rather than nesting another controller: the shared market-level row orders Picks/Results, optional My entries, Info, Chat, then Activity. Never place a second Activity/Chat tablist inside the selected mobile section. Activity is included only when qualifying public entries exist; Chat remains available independently. The selected Activity or Chat tab is the only visible section label. Selecting Chat brings the sticky event-section rail to its resting position. The Chat surface fills the true remaining viewport, its safe-area-aware composer stays fixed to the bottom edge, and only the message feed scrolls above it. Mobile event/detail pages render neither the feedback hat nor the site footer. Reaction targets are not clipped, and the slip launcher does not overlap non-market tabs. The pinned navigation and section rail share one translucent backing layer; the child rows turn off their own fill, blur, and divider so the chrome reads as one surface without horizontal banding.
- Phase 4 and every cumulative phase after it expose Open and Resolved states for Novel/Culture markets. An open event does not carry a redundant lifecycle chip: selectable outcomes and the active slip already make its availability clear, including when no timing line exists. On mobile, the outcome list is flat on the page with no enclosing card, rounded shell, or horizontal row inset; dividers remain, and each outcome keeps its 44px Yes/No controls on the same line at right while omitting the standalone probability percentage, matching the compact Mention decision-row contract without inheriting Mention semantics. Open Culture question copy is **14px / 20px at 720px and below** so long market names remain scannable beside those fixed controls; desktop retains the shared **16px** contract-copy size. This exception is Culture-only and does not resize Mention rows. A successful Culture submission persists as a real event entry: the receipt does not replace it, and reopening or remaining on the detail shows the same selection set in **My entries** beside event chat. Resolved follows the earnings-call lifecycle contract only at the shell level: the header becomes factual resolved metadata when available, prospective context leaves the page, and the settled probability chart remains as historical evidence, matching sports results with a static endpoint. Desktop uses the single heading **Final result** with no explanatory subtitle. Across open and resolved mobile Mention/Culture events, the selected **Mentions**, **Picks**, or **Results** tab already names the region, so its content begins directly with the outcome rows without repeating the visible heading/helper block; that copy remains available as the section's accessible description. Outcome rows report plain trailing `Resolved Yes` / `Resolved No` facts rather than chips, the active slip and mobile slip launcher disappear, and event chat plus the submitted entry remain with final settlement context. `Mentioned` / `Not mentioned` remains exclusive to Mention markets; `Won` / `Lost` remains entry-level settlement language.
- The customer-facing category name is **Culture** everywhere: desktop and responsive Markets navigation, collection heading, event breadcrumb, footer, and accessibility labels. The collection subheader is **Markets on what’s new, noteworthy, and making headlines.** The internal `more` route key and `More` fixture category remain implementation details and never appear as navigation copy.

## Market context

**Change type:** net-new source-linked market-detail context at Phase 14, following the Phase 13 activity feed.

- [Market context scenarios](./market-context.md) is the normative implementation contract. Phase 14 In context is canonical; Components mounts the same `MarketContextTakes`, `MarketResolutionContext`, `MarketContextTweet`, and `MarketContextMedia` renderers rather than parallel markup.
- Insert **What people are saying** after the outcome list on eligible desktop and tablet market-detail pages. On phone, place it in **Info** and keep **Picks** limited to outcomes.
- Render two opposing market-specific X posts by default. Keep stance as structured and accessible metadata, but do not render colored stance headers or card outlines. Longshot owns the dark card presentation; live X embeds, external scripts, and white iframe surfaces are unsupported.
- On resolved markets, replace the open commentary heading with **What happened**, lead with neutral title-case results derived from explicit settled sides, and require authoritative resolution evidence for every settled question. Each post maps only to the outcome(s) it proves; mixed Yes/No results and mixed text/image/video evidence are supported. Remove the original opposing takes after settlement; resolved pages must not render a **Before resolution** disclosure. Never infer settlement from probability; reject missing coverage, duplicate, or contradictory evidence; announce every post as resolution evidence rather than a Yes/No take. Do not use turquoise/orange labels, all caps, outlines, or colored side rails to communicate the result.
- Preserve the exact author display name, handle, date, faithful source text, verified X profile artwork when available, review date, source-health state, and a direct individual-post **View on X ↗** destination. V1 omits editorial summaries. Clearly attributed Longshot interpretation outside tweet anatomy remains a future consideration.
- Map context to exact outcome IDs for independently resolving and multi-outcome markets. Do not imply a take applies to every row when it does not.
- Prefer one credible Yes and one credible No post when both arguments exist. Allow one post as the less-ideal exception state labelled **Current evidence** with an authored fallback reason when no responsible opposing source can be found. Never manufacture balance, treat missing evidence as evidence for No, or fill the section with two same-side posts. Suppress the section when no sourced post exists or source validation fails.
- Reject generic/profile X URLs, duplicate posts, same-side pairs, unknown outcome IDs, missing review metadata, and inline video without captions. An unavailable source is removed before balance is evaluated.
- State **Selected public commentary; not comprehensive**, show the latest review date, and use deterministic market-authored ordering that never changes by viewer or selection.
- Phase 14 begins with the source-reviewed `more-ai-model-release` pilot. Additional markets become eligible only when their own reviewed source pair is supplied; synthetic Components fixtures do not count as production coverage.
- Use the shared design-system tokens and responsive two-column-to-stack behavior defined in [Market context scenarios](./market-context.md).
- Required states are open both-sides text-only, open both-sides with media, one-source fallback, zero-source suppression, loading, source/media failure, long content or missing avatar, resolved single-question, resolved multi-question, signed out, and reduced motion. The normative contract gives each state a trigger, required behavior, and one-sentence acceptance line, plus destinations for every tab, source link, media control, and mapping chip.

## Search

**Change type:** two-phase capability.

### Foundation

- Add the search bar/overlay, recent and suggested searches, results for launched leagues, markets, contests, and topics, correct icons, and keyboard navigation.
- Topic chips reuse the neutral `marketTopicTag` component and the linked Figma Icon Library. The Components subpage documents approved defaults and narrower alternatives; `Star` is permitted only for unknown or temporary taxonomy. Health and science uses `Atom` by default and `Microscope` only for narrower biology or experiment topics.
- Search-result subtitles use the shared readable 14px text role at every viewport.
- Keep at most four recent searches, newest first. Reopening a result moves it to the front, history persists locally, and recent items do not repeat in suggestions.
- Component review shows representative launched entities and lifecycle states through the shipping renderer. Exhaustive completeness belongs to the generated source-derived coverage audit, not duplicate carousel fixtures.
- `PhaseSearchCoverageSpecimen phase={15}` accounts for every eligible Phase 15 candidate, alias, destination, exclusion, and unexplained gap.
- No-result recovery pairs the plain-language message with real suggested destinations.
- Selecting a result opens the relevant league markets, a specific game or market detail, the specific contest and lifecycle tab, or a filtered market list for a topic such as Crypto.
- Include public open/live content and useful resolved markets or settled contests. Historical results carry an explicit Resolved/Settled label, factual result copy, no actionable price/fee/countdown language, and a valid history destination.
- Contracts, outcomes, thresholds, assets, organizations, and subjects are aliases of their canonical parent market. Alias matches may explain the matched outcome but do not become standalone result rows or preselect a side.
- The Phase 15 market inventory includes both Culture shapes: the binary Bieber market opens `more-bieber-baby`, and the resolved multi-outcome awards market opens `more-awards-winners` as a factual historical result. Unknown event timing stays omitted from the Bieber result; discovery surfaces add the factual context **He’s expecting a baby later this summer** while retaining the confirmed-birth resolution basis instead of inventing a date.
- Do not show the bar before Phase 15.
- Index only currently launched routes and content types.

### Advanced

- Suggest complete queries while typing.
- Keep predictive completion, player/team/profile results and aggregate queries in Phase 20; none appear in the Phase 15 component inventory.
- Pressing Enter on a recognized stat/outcome query opens an aggregated results view across all currently available events.
- Support player and first-class team queries. Ambiguous city or abbreviation queries return every canonical team match rather than silently choosing the first.
- Player results open a player-specific page showing all open props and thresholds, next matchup, team/position information, and current injury or availability status.
- If a player is out, explain the status, show no unavailable props as playable, and retain the team’s next matchup or alternatives.
- If a team has no game, suggest relevant alternatives rather than ending in a dead end.
- Support aggregated stat/outcome queries such as Winner, Moneyline, and Passing yards.
- Component review uses representative team, player, profile, concept, and dynamic-recent specimens. `PhaseSearchCoverageSpecimen phase={16}` remains the cumulative exhaustive inventory.
- Exact historical matches remain findable; open/live results outrank historical results only when text relevance is otherwise equal.
- Recent history restores canonical IDs for dynamic teams, players, profiles, and concepts and migrates supported legacy IDs.
- Remove redundant labels such as “Profile” when the result presentation already conveys the type.

The canonical entity, lifecycle, alias, ranking, destination, and conservation rules are maintained in [Search coverage and drift contract](./search-coverage.md).

## Portfolio

**Change type:** extension and UI refresh of an existing Crypto-capable route.

- Preserve Crypto rows and behavior.
- Consolidate Sports, Mentions, Crypto, Culture, Contests, and Streaks inside one `#portfolio-scenarios` documentation workspace. `portfolioDomain=sports|mentions|crypto|culture|contests|streaks` controls six accessible review tabs and one visible panel through the shared tab primitive. Sports is first/default, every tab renders in-context category evidence, and the workspace adds no synthetic reference domain, scenario, fixture, or provenance value. Expose exactly 92 live scenarios—67 retained originals after approved retirement `PORT-D007` plus 25 documented additions—across the six category families; also preserve the shared viewport, all per-family scenario query values, and Sports/Mentions composition values across tab changes. Dependent controls canonicalize before rendering so a copied URL cannot display a category, lifecycle, shape, or count combination the selected fixture does not support. Do not append a separate visible coverage matrix; keep result, shape, viewport, and reverse-closure coverage enforced by the registry and automated safeguards. `portfolioViewport=both|desktop|responsive|mobile` defaults to Desktop + mobile evidence for every category, stacking the full-width desktop stage first and the mobile stage below while preserving all three focused modes. PORT-D002 and PORT-D005 remain open. Streaks covers Ready, Voided pick, Pending pick, Completed, Expired, and Incorrect/ended through its shipping Portfolio cards and details; a voided pick remains Active rather than becoming an entry-level Void.
- Add singles, combos, winner/spread/total, game props, player props, Culture/Other, yes/no, and Mention entries in the same launch phase as each taxonomy.
- Treat Portfolio as part of every market launch definition, never as a downstream catch-up phase.
- In each cumulative demo phase, put the newest available launch cohort at the top of both Active and Resolved Portfolio list groupings so the phase's additions can be reviewed without searching through older entries. Preserve the established ordering within that cohort and keep future-phase entries excluded. `Resolved` here names the account-history grouping; terminal scenario controls and cards still expose the applicable Won/Lost/Void result explicitly.
- All single-selection Portfolio cards follow the NFL single-entry anatomy across domains: the selected proposition is the card title, event or category context is the subtitle, and the metric rail is Multiplier, Amount, and Payout. Do not add a redundant Pick column or combine Yes/No with the odds.
- Establish the shared row density, details, sticky summary, terminology, and active/live/terminal presentation with Mentions in Phase 3, extend it to Culture in Phase 4, then to NFL in Phase 6 and later leagues. A generic terminal grouping never replaces the entry's explicit Won/Lost/Void result.
- Phase 3 component documentation includes the shipping multi-term earnings Portfolio card and detail in Scheduled, Live, Closed/settlement-pending, Won, Lost, and Void states; the mobile detail is the same bottom sheet used in context.
- Mentions exposes **Selection composition** separately from lifecycle. `portfolioMentionsPicks=1` is always Single; `2..9` are always Multiple. Choosing Single writes one, choosing Multiple restores the last valid in-session 2–9 value or writes two, and invalid/missing counts canonicalize to one on first load. Preserve the lifecycle wherever valid; Single Active → Multiple selects Scheduled, and one-pick Partial void selects Full entry void. This reviewer derivation must not change the protected `mentions-single-active` one-pick contract or the protected `multiple` fixture identities and 1–9 semantic ranges. Summary card and detail receive the same canonicalized count and lifecycle fixture.
- Phase 6 component documentation is the authoritative NFL Portfolio catalogue and covers sports market entries only — Single and Combo. Phase 0 mirrors every Phase 6 fixture, customer label, Single market assignment, card/detail mapping, operational outcome, and its live-Combo-only 2–9-pick control. The four named Phase 0-only NFL regression fixtures remain explicitly supplemental and cannot redefine Phase 6. Contest examples belong to the contest documentation and are not a Phase 6 Portfolio state.
- Support Active, Settling or settlement-pending, Won, Lost, and Voided/Refunded states wherever the market lifecycle permits them.
- Crypto is explicitly covered across Active, Settling, Won, Lost, and Voided under both protected `single-window` and `multi-window` review keys. Those keys remain stable URL/registry identifiers, not literal shipping taxonomy: `btc` is one asset across eight windows and `multi-parlay` is BTC/ETH/SOL across two windows. Show the actual asset/window shape in the evidence, group windows by asset and time, preserve their settlement delay, and explain which window changed the result. Renaming or remapping the protected keys requires the unresolved PORT-D005 decision.
- Culture preserves its protected shipping fixtures and extends them into explicit standalone, binary, and multi-outcome Active/Won/Lost/Void Portfolio entry controls. The active binary fixture omits unknown timing; terminal fixtures may show factual settlement dates. Picks remain explicit Yes/No selections, resolved rows report market-specific `Resolved Yes` / `Resolved No` facts, and only the entry summary uses `Won` / `Lost`. Approved Culture Void/refund returns the full stake and omits payout.
- Contest Portfolio controls expose **Entry shape**—**1 entry** or **Multiple entries**—and then Scheduled, Live, Won, and Lost for each complete shape. This is not an arbitrary numeric entry-count control. Shape changes select the corresponding registered lifecycle/result fixture, and Out of money is customer copy for Lost rather than an additional lifecycle. The protected generic Resolved IDs remain the existing Won/Lost fixtures; additive records fill the opposite result for each shape. Contest Void is Decision required.
- The shared audit must identify renderer provenance accurately. Sports, Mentions, Culture, Contest, and Streaks scenarios use shipping Portfolio card/detail fixtures. Crypto uses shipping BTC and multi-window fixtures for supported Active and terminal states—including live and settled graphs—and explicitly labelled local lifecycle renderers for Settling, Voided, and unsupported terminal combinations. **Local lifecycle audit · non-shipping** remains visible beside the active fallback card and detail, not only inside a collapsed directory. Shipping card markup and detail-template data are independently authored: a shared fixture key proves that the pair can be opened, not that their values are automatically identical. Semantic regression checks and visual review must verify entry identity, lifecycle, financial meaning, progress, and category-owned evidence. Do not present a local fallback as shipping UI.
- Use [Portfolio scenario contract](./portfolio-scenarios.md) as the cross-vertical source of truth for Sports, Mentions, Crypto, Culture, Contests, and Streaks at desktop, responsive 768px, and mobile 390px widths. Streaks retains its six shipping Ready, Voided, Pending, Completed, Expired, and Incorrect/ended states. Responsive retains the sidepanel; mobile alone uses the bottom sheet.
- Show live numerical progress and resolved values in details.
- Use “Combo,” never “SGP.” Say **pick**, never **leg**, in anything a customer reads.
- Maintain a consistent sticky-header and summary layout.
- A resolved detail panel drops any metric that carries no information. A single-pick entry has no `Picks` column — `1 / 1` only says the one pick is the whole entry, which the row below already shows, while a combo's `2 / 3` is the result. `Returned` is dropped when it is zero: nothing came back and the outcome says so, where a push or a void returns real money and keeps it. Both are filtered by rule, not per fixture.
- The fourth metric on a resolved sports entry is the settled date, not a restatement of the final number; the progress rail already carries the number.
- A settled entry that took a **core market** — winner, spread or game total — carries a box score in its detail panel, since all three settle on the same number and the panel should show how it was reached. A player prop does not qualify, and neither does a cross-game combo, which has no single game to score.
- A busted under pins its rail marker to the end of the track, as a hit does. Leaving the marker short implies there is track still to run when the leg is already over.
- On mobile, entry detail opens as a bottom sheet. Neighbour arrows are omitted, but a visible 44 × 44px Close action remains; the grab handle is not treated as an action. The sheet uses modal dialog semantics, focus entry/trapping/return, Escape dismissal, contained scrolling, and bottom safe-area padding. Compact cards retain a native keyboard Details trigger when the visible CTA is omitted. Sports scheduled starts appear in the subtitle on both desktop and mobile rather than in a separate summary metric, and a divider appears only when additional detail follows it.
- Core-market box scores sit immediately below the summary divider and before the pick list, use 14px team/period/total text, and stay close to that divider. A live spread shows the score context without a progress rail or a provisional win/loss statement.
- Mobile cards distribute three metrics across the full row, center the middle metric, and keep a resolved payout in that same row. Dense cards omit overflow chips such as `+9 more` rather than creating a truncated pseudo-row.
- Loss and void examples show every outcome with the canonical hit/miss/void marks; labels wrap instead of truncating meaningful pick or inactive-player copy.

## Settings

**Change type:** UI refresh of an existing route.

- Apply current design-system layout, surface, typography, field, toggle, and button patterns.
- Put X account linking inside the Profile card. Its value proposition is claiming the X handle and using the linked account's profile picture across Longshot.
- The linked state shows the handle and custom X profile picture in Settings and the account avatar. There is no unlink control in this prototype.
- The Portfolio profile identity routes to Settings. The linked profile photo is displayed as identity, not as an inline avatar editor; no unsupported `Edit` treatment appears over it.
- Preserve existing profile, account, notification, and immutable-field behavior.
- Do not merge the account-panel invite-count work into the Settings refresh.
- Treat Settings as non-blocking work that can be picked up whenever after Phase 0; Phase 8 is its cumulative-demo position.

## Home

**Change type:** net-new route at Phase 5.

- Home is absent from the Phase 1–4 flat desktop shell. Phase 5 introduces it as the first label together with its route, modules, and default-route behavior.
- Core launch modules include Contests, Crypto, Mentions, Culture, upstream Deposit Match integration, and one tabbed leaderboard contest covering highest weekly PnL and highest winning-combo multiplier conditions. NFL and all sports-dependent modules remain absent at launch.
- Recent Winners launches in Phase 7 and then reuses one shared implementation across Home and Markets.
- Before Phase 12, Home Recent Winners stays market-only and browse-only: no Follow controls or public-profile destinations. Filter winner fixtures to launched leagues, so NBA results begin at Phase 19.
- Home launches after Mentions and Novel/Culture, so both fixture families are available from its Phase 5 launch.
- NFL matchup and combo modules join Home in Phase 6. They reuse the same shared implementations introduced with NFL Markets; Home does not own a separate fork even though its approved design remains the visual source of truth. In particular, Home league previews assemble `CompactMatchupCard` directly rather than maintaining a Home-only matchup renderer or responsive anatomy.
- Your updates launches as a live-market-only MVP in Phase 11. Following profiles and Community Picks launch in Phase 12, Culture/Mentions prediction activity in Phase 13, Market context in Phase 14, Search foundation in Phase 15, Trending markets in Phase 16, and Your updates expands in Phase 17.
- Logged-out Home must not fabricate personal activity.

## Recent Winners

**Change type:** net-new shared module at Phase 7.

- Render one shared implementation on Home and Markets; do not fork the cards by destination.
- Preserve that canonical renderer in every later cumulative phase. Social and discovery features must not replace Recent Winners with a second card implementation or move payout, identity, and selection content into a conflicting layout.
- Market-lobby feeds show settled market wins with a concrete market, outcome, and stake-to-payout context. Home may include one representative contest win using the same card presentation.
- Support one Winner card specimen with `winnerCardFamily=market|contest`. Market covers Single/Combo across Sports, Mentions, Crypto, and Culture. Contest covers Roster, Survivor, Classic lineups, Crypto Twitter, and Crypto Dailies; Outcast is excluded.
- Components keeps four top-level tabs only: Winner card, Section preview, Winner detail modal, and Analytics & metrics. Section preview compares all supported market and contest families side by side using the production card renderers; family, entry type, market type, contest type, and dependent variant controls are URL-backed rows inside Winner card review.
- Use one Recent Winners currency formatter on every card and modal: US-dollar grouping separators, no redundant `.00` for whole-dollar values, and two decimal places when cents are meaningful (for example, `$34.80`, `$66.66`, and `$1,248`).
- Every customer-facing Recent Winners section renders at most three cards. The Phase 7 Section preview may show the wider market/contest inventory only as review coverage.
- Winner evidence dates cannot be later than the prototype snapshot. The August 14, 2026 review fixtures remain within August 4–14, 2026, and identity always resolves the people registry's display name rather than leaking a handle into the name slot.
- Crypto winner cards must use the Crypto product’s timed-window selection model: one asset or the complete BTC + ETH + SOL set per window, Up/Down direction chips, and the associated time range. Do not translate Crypto into generic price-target picks.
- Use compact Crypto winner chips that retain asset, direction, and time range. Do not nest the full Crypto trade-window panel inside the winner card.
- Crypto single-card review supports BTC, ETH, SOL, and the complete BTC + ETH + SOL Multi-asset set. Culture single-card review supports binary Yes / No and Multi-selection markets.
- Contest cards do not repeat rank. Roster shows total points and a full-width five-player grid; Survivor stays to a concise completion summary; Classic lineups and Crypto Twitter use neutral chips with written `of` accuracy copy; Crypto Dailies shows prediction/final/difference without a redundant status headline.
- The winner modal title is the concise result label; the nine-leg Sports fixture is **9 pick combo**, not `9-pick same-game combo`. Put **Multiplier** and **Payout** immediately below the title, before the winner identity, and do not repeat a stake/payout footer below the picks.
- On desktop, the close action is a bare X on a transparent background in default and hover states. Keep its invisible target at least 44×44px and its accessible name **Close full entry**. The mobile bottom sheet omits the X and closes through the shared drag handle, scrim, or Escape.
- Sports winner fixtures retain canonical `selectionIds`. The modal resolves those IDs and reuses the settled My Entries/Portfolio pick row so every leg shows team or matchup identity, full market, selected line, win mark, and recorded result. Dense combos scroll inside the modal without dropping legs. Mention and Crypto details preserve their phrase or timed-window selection copy.
- Filter content to the leagues and taxonomies launched in the selected cumulative phase; Culture data is available from Phase 4 when its taxonomy launches, but its winner first appears with this Phase 7 module; NBA cannot appear before Phase 19.
- Before Social launches in Phase 12, the module is browse-only and has no Follow control or public-profile destination.
- Loading preserves the section footprint, empty removes the rail cleanly, and unavailable destination data suppresses the item rather than creating a dead link.
- Desktop, 768px and 390px preserve card order, responsive three/two/one-column composition, touch targets, wrapping and destination semantics. In Components review, long non-overlay specimens expand the frame to their measured content height: all four market and five contest examples in Section preview and all nine Sports result rows in Winner detail remain reachable. Fixed-height staging remains reserved for true sheets and overlays.

## Popular players and hot streaks

**Change type:** net-new shared player-prop discovery at Phase 21.

- Add **Popular players** to Home and Markets with the six highest-action open player lines across launched leagues.
- Add **On a hot streak** as a companion rail using qualifying 4-of-last-5 player form. Keep ranking reason and copy distinct from Popular players.

## Trending markets

**Change type:** net-new shared discovery section at Phase 16.

- Rank one mixed-domain market source across Sports, Crypto, Mentions, and Culture.
- Render the top three entries from that source on Home and the Markets lobby using one shared card module; preserve the complete ranked source for future rotation rather than forcing every domain into one snapshot.
- Use the standalone `Trending markets` title with no descriptive subheader or redundant `View all markets` action. Do not add ordinal rank labels; activity counts use neutral 14px metadata, and accent green remains reserved for free and winning moments.
- When Search is focused with no query, derive the same phase- and lifecycle-eligible top three Trending markets and canonical destinations. A ranked item whose searchable destination cannot resolve is a source error, not a silently omitted row.
- Exclude stale, settled, unavailable, and duplicate markets before ranking; adapt presentation by surface without changing the eligible source's rank, content, or destination.
- Reuse the launched player identity, prop line, selection and slip renderers; these sections do not own a new selection model.
- Default and selected states stay synchronized across Home, Markets and the slip.
- Remove closed, suspended, unavailable, stale and unlaunched-league inventory before ranking. Collapse an empty rail without an empty shell or misleading fallback fixture.
- Preserve player, team, matchup, market, line, multiplier and ranking-reason data so the destination remains understandable and available.
- Desktop, 768px and 390px prove six-line density, companion-rail spacing, horizontal overflow, keyboard order and 44px touch targets.

## Culture and Mentions prediction activity

**Change type:** net-new public market-detail support feed at Phase 13.

- The normative source for change boundaries, state triggers, action destinations, responsive behavior, comment-chip motion, and one-sentence acceptance checks is [Phase 13 activity contract](./phase-13-activity-contract.md). The Phase 13 In context renderer is canonical; Components must mount the same `MarketSocialPanel`.
- Combine the compact, market-specific Activity feed and Chat in the existing support panel on Culture and Mention market pages. When public activity exists, default to Activity and place Chat second. With zero public activity, including a new account, omit Activity and show Chat only with no placeholder or reserved gap.
- Every item identifies who made the entry and when. Stack the display name on its own line above the action summary so long combo summaries wrap as one phrase without orphaning the final word. A single exposes its exact contract or term and Yes/No side. A combo exposes its pick count, derived multiplier, and every selected contract/term and side inline, matching the existing Crypto activity pattern instead of flattening the entry into singles. Each side chip and its selection label share one vertical center. At every viewport, a short selection label keeps its chip immediately after the text with a 12px gap; a long label wraps in the available width while the chip remains fixed and fully visible.
- Order activity newest first. Keep the feed readable while signed out and source it only from public activity; never expose private account entries.
- The panel is a continuously updating history, not a three-item summary. Its fixed viewport may show roughly three entries at once, but the list scrolls through all loaded records and uses cursor pagination or virtualization in production rather than a visible-row cap. New public entries prepend while the viewer is at the top; if the viewer is reading older activity, preserve their scroll anchor and announce the update without moving the content under them.
- The prototype seeds enough singles and combos to prove scrolling and simulates a new public entry every 12 seconds. Production replaces that timer with the authoritative activity subscription or polling source; the timer is not the product freshness contract.
- Give each incoming row one short fade-and-slide entrance when it is prepended; do not replay motion on loaded history, and remove the animation under reduced-motion preferences. Selection rows span the panel's full content width rather than inheriting the avatar/header indent.
- Desktop and mobile use the same Activity / Chat support renderer in the existing market support location. Activity is selected first only when Activity exists; Chat retains the existing messages, composer, authentication gate, validation, and send states.
- When a Chat author has a position in the current Culture or Mention market, show a compact Yes/No position chip in the message identity row using the same position-disclosure pattern as Crypto chat. Keep Yes/No fixed. Common short statements fit at rest; only measured overflow scrolls the statement on pointer hover or keyboard focus, with the final glyph reachable and no browser tooltip. Omit the chip for authors without a position and never infer a position from message text.
- On desktop, the slip keeps its natural height and the shared social panel fills the remaining sticky-rail viewport. The tab row and Chat composer remain visible; only the Activity history or Chat message feed scrolls. The rail must not crop the panel or require a page/rail scroll merely to reach the composer.
- Reuse `UnifiedTabs` for Activity / Chat, event-section navigation, and Rules / Market context. Follow the mobile event-tab geometry at every viewport: tabs split the complete available width equally with `flex: 1 1 0`, use 14px/20px labels with no page-local horizontal inset or gap, and share one compact 44px target row, hairline, selected underline, motion, and roving-focus contract.
- Culture and Mention specimens reuse one renderer and differ only in their market data and customer copy.
- Required states are loaded single, loaded combo, loading, no activity/new account, Activity error, long content, signed out, and reduced motion. Each state has an explicit trigger, required behavior, and “done means” line in the normative contract.
- Activity question copy is 14px / 20px above 900px and 12px / 16px at 900px and below. The change occurs at one breakpoint; it does not interpolate. Comment chips use a fixed Yes/No prefix and measured overflow: ≤1px remains still, while >1px scrolls only the statement at 24px per second with a 3.5-second minimum leg and 12% endpoint pauses.
- Each requirement and change-boundary statement must link to its exact desktop, responsive, or mobile specimen. The link is evidence of the shipping renderer, not a substitute for its trigger and “done means” line.

## Your updates

**Change type:** net-new personalized Home section split across Phase 11 MVP and Phase 17 fast follow.

- **Phase 11 MVP:** show the section at the top of Home only when the signed-in user owns an eligible live Sports, Mentions, or Culture market. Hide the section entirely when no eligible market exists or the user is logged out. Do not substitute live contests, Crypto, discovery, or generic recommendations.
- **Phase 17 fast follow:** add the broader ranked digest, including results, reminders, achievements, multi-entry summaries, dedupe, supersession, and return-state coverage described below.

- Summarize the highest-priority meaningful changes since the user's last visit. A candidate must be newly actionable, materially changed, newly resolved, newly earned, or a strong-intent reminder; static account summaries and ordinary discovery do not qualify.
- Escalate only a certified result carrying the explicit `escalated` flag, reserved for an unseen elimination or settlement whose delay would mislead. Otherwise rank eligible stories by the registry's explicit `rankingFamily`: action due; live risk, boundary crossing, or material delta; result; achievement; strong-intent reminder. Within a family, explicit priority precedes numeric rank. Presentation variant is independent—a reminder may still use the Action evidence shell.
- Render one primary story and at most two supporting stories. Do not backfill an empty slot with generic discovery, a weak page-view reminder, or unchanged Portfolio information.
- Use one shared update-card shell with six evidence variants: **Action**, **Live delta**, **Boundary**, **Multi-entry**, **Result**, and **Achievement**. Every card retains status/time, a change-led headline, object context, one evidence module, and one primary action.
- Emit at most one visible story per contest, owned entry set, market position, streak, matchup intent, or reporting period. Aggregate multiple owned entries and combine related transitions into the latest useful narrative.
- Dedupe candidates by stable object identity. A newer state supersedes obsolete steps: settlement replaces live movement, a submitted pick replaces its reminder, elimination removes future action prompts, and advancement plus the next open pick becomes one continuation story.
- Revalidate volatile candidates before render. Boundary and rank changes must clear their materiality/stability rule; expired deadlines, recovered danger states, already acknowledged results, unavailable destinations, and inaccessible activity are suppressed.
- Preserve source-product meaning. `Projected`, `estimated`, `potential`, and `current` values remain explicitly qualified; only certified settlement may use `won`, `earned`, `paid`, `profit`, or realized PnL. Projected payout never contributes to a performance celebration.
- Lifetimes follow the scenario contract: action cards persist until action, expiry, or invalidation; live cards until the next material state or settlement; unseen ordinary results for up to 72 hours; and achievements once per earned milestone or closed reporting period.
- Logged-out users receive an explicit sign-in recovery treatment without fabricated personal history. Signed-in users with no qualifying change do not receive a filler card; the entire section yields to the rest of Home.
- Keep Community Picks separate. **Your updates** is a change digest and resumption surface, not a second Portfolio, Activity, notification, or Community feed.
- Desktop, 768px, and 390px preserve primary/supporting hierarchy, state, destination, financial meaning, independently tappable cards, keyboard order, and 44px touch targets.
- The complete, extensible fixture contract lives in [Your updates scenarios](./your-updates-scenarios.md) and mirrors `app/updates/registry.ts`.

## Following profiles and Community Picks

**Change type:** consolidated Social phase at Phase 12.

- Add public profiles, public activity, profile statistics, follow/unfollow state, and Community Picks together.
- Give profiles with an explicitly linked X account one external-link action beside the display name. On mobile, stack the avatar above the display-name/X row and its handle/joined subtitle. The visible X tile is 32px inside a 44px target, it opens the canonical X profile in a new tab, and it is absent without an empty placeholder when no linked handle is provided. A Longshot handle alone never implies an X account.
- Rank eligible Community entries from followed profiles ahead of unfollowed entries, rerank immediately when follow state changes, and preserve mixed-domain discovery rather than filtering the feed to followed profiles only.
- Do not add a separate non-interactive Following badge to cards. Retain the shared interactive Follow/Following toggle in the card header above 720px; at 390px identity opens the public profile and that profile owns the Follow action so the compact card header can retain Share.
- Use share action instead of location metadata.
- For more than three picks, show a concise preview and an explicit reveal control.
- Mix Sports, Crypto, Mentions, and Culture entries in the feed. Use compact one-line selection copy, one multiplier, and a recognizable team or domain mark rather than sports-only card anatomy.
- Present a complete BTC + ETH + SOL window as one grouped Community card and count it as three picks when copied, using the Crypto product's canonical per-asset math. Display Crypto directions with the shared ▲/▼ language while retaining spoken up/down labels for assistive technology. A multi-asset window and a single-asset window for the same interval cannot coexist; block submission with **Choose one Crypto window type** and **A multi-asset window can’t be combined with a single-asset window. Remove one to continue.**
- Treat the multiplier/copy control as an atomic copy of every missing pick on the card. Preserve selections by market identity, not outcome label alone, so Line Watcher's separate “Cash” and “Gigawatt” Yes picks are both added.
- Auto-open the slip after every selection, including the Community Picks copy/tail action. The slip must not stay collapsed after the person acts. Treat discovery-first slip burial as a later-stage optimization and measure copied-entry submit conversion against auto-open as the V1 default.
- Share active Community Picks externally through a V1 link to the selected Portfolio entry sidepanel. Bespoke Community Picks share cards are not committed.
- Exclude Crypto Community Pick entries from V1 and mark them as deferred to V2 in documentation.
- Feature Crypto windows of 15 minutes or longer; five-minute Crypto windows are too close to expiry for Community Picks.
- Revalidate visible entries as their markets change. When an entry can no longer be copied, fade it out, replace it with the next eligible entry, announce the refresh, and honor reduced-motion preferences.
- Keep Community Picks separate from Your updates personalization.
- Use a mixed fixture set of supplied portrait, stylized-person, cat, and object/food avatars rather than repeating a single synthetic-character style. The supplied pho image maps to the `pho_guy` profile fixture.
- Public-profile routing, registry order, eligibility/replacement, Social connection states, modal focus, and required viewports are governed by [Social scenarios](./social-scenarios.md).

## Demo controls

- Demo Controls initialize minimized so they do not cover the reviewed component. URL-backed phase, viewport, component, and state values are applied for the initial render rather than corrected after paint.
- In mobile component documentation, the review bar owns all controls and the phone frame owns only the product component or bottom sheet.

**Change type:** prototype-only review tooling.

- Keep phase selection cumulative and prevent future routes, fixtures, footer links, navigation, or components from leaking backward.
- Phase 0 shows universal foundations plus dedicated shared Slip, My entries, and Portfolio audits. Each product phase provides `n.a Components` and `n.b In context` views for the UI introduced in that phase.
- Components review links carry the phase, card, explicit `desktop`, `responsive`, or `mobile` viewport, and URL-backed specimen state so a FE can open the reviewed component directly. Responsive review is a true 768px rendering for tablet/narrow-desktop behavior; mobile review is a true 390px rendering. Neither is a scaled desktop canvas. Both re-mount the page from the link and keep review controls in the surrounding component browser rather than inside the framed preview. Any state that must be inspected at either width must be URL-backed or surfaced in that toolbar. This remains an open Phase 3 gap: header, outcome, and slip state are desktop-local; Earnings Portfolio state is URL-backed but its selector is hidden in framed review.
- Logged-in/logged-out controls are available on customer-facing phases where authentication changes content or actions.
- Show the current sports/league slip-state selector only while that slip is visible and expanded.
- Show the invite-count selector only while the account panel is expanded.
- Show the featured Contest card-set selector only in Demo Controls while Contests is active; never render it in customer UI.
- Sports phases expose the current league's full supported game-state set and Entry states **No entry**, **Placed**, and **Multiple** so the event page's lifecycle can be reviewed without waiting on fixtures.
- Culture event pages expose logged-in Entry states **No entry** and **Placed** in Demo Controls from Phase 4 onward. **Placed** seeds the shipping generic My entries card beneath the open slip or in the resolved event rail; a real submitted Culture entry takes precedence over the seeded fixture, and **No entry** clears either state.
- Sports phases expose a Jersey numbers selector (Show / Hide). Hide is the default: the position and the stat identify the market, and the jersey is supplementary.
- Phase 20 exposes example-search chips for representative player, ambiguous-team, aggregate-concept, profile, and contest queries. Activating a chip opens Search with that query and collapses Demo Controls so the results remain visible.
- Keep demo controls above account-panel and modal scrims and fully operable at desktop and mobile widths.
- Exclude demo controls from production navigation, analytics, and accessibility landmarks intended for customers.

## Deposit Match integration

**Change type:** upstream integration only.

- Source implementation and visual behavior from the earlier Deposit Match project.
- Do not rebuild it, include it in the Phase 0 specimen, or treat it as this project’s acceptance surface.
- Validate placement, spacing, responsive behavior, CTA routing, and regressions only.
- Keep it absent from Contests.
