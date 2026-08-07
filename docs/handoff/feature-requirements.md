# Feature requirements

## App shell, navigation, and footer

**Change type:** phased refresh.

- Keep Contests as the default landing page until Home Lobby launches in Phase 6.
- Phase 0 defines shell mechanics, refreshed styling, and interaction/component contracts in one private cumulative specimen.
- Phase 1 applies the shared shell to the first product surface while preserving current routes.
- Hide Home until Phase 6. At launch, place Home first in the product-navigation order and make it the default route.
- Hide Search completely until Phase 12.
- When Search is absent, keep Deposit Match and the avatar right-justified as one action group.
- Keep Refer & Earn out of the top navigation; retain it in the account panel and footer.
- Keep Docs in the footer, not the top navigation.
- Keep Vault out of the top navigation.
- Anchor the search area to the right when it exists and prevent collisions at responsive widths.
- Navigation destinations and footer links must not lead to unavailable routes. Footer topic links are gated and named for what has actually launched: Crypto at baseline, NFL at Phase 3 (widening to Sports at Phase 8, when a second league arrives), Earnings at Phase 4 (widening to Mentions at Phase 11), and Novel/Culture at Phase 11.

## Contest lobby

**Change type:** visual/UI refresh of an existing route.

- Use the denser Streaks banner and 24px section headings.
- Use compact featured contest cards with 24px card padding and 12px chip text.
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
- The Streaks mobile description breaks after the first sentence. Reward milestones are wider than ordinary mobile rail pills, and the guest Start for free CTA retains its outlined, non-arrow treatment. The mobile rail walks the same slot run as desktop, so the pick CTA occupies the slot it names — after three completed picks it is the fourth pill, not the leftmost — and milestones stay on their own slots; later slots clip under the right-hand fade. On desktop, completed picks reveal pick details on hover/focus, empty slots reveal their sequence number on hover, and gift/trophy milestones reveal the exact reward with the animated halo. The Streaks wordmark and symbols use the supplied canonical assets rather than recreated glyphs.
- Mobile featured cards remove secondary **View contest** buttons. Keep substantive entry, prediction, and sign-up CTAs when they are the only action required.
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

- Support sports, Culture/Other, Mention, yes/no, single, and combo selections.
- Deliver NFL slip support with the NFL event phase, then add each later market taxonomy in its own launch phase rather than treating the slip as a separate product phase.
- Demonstrate each extension on a compatible event/detail surface; never place a sports selection beside the Crypto chart merely to show the slip.
- Use one normalized desktop sidebar, floating drawer, and mobile bottom-sheet presentation. At mobile widths, a slip is never an inline card: it opens from its compact launcher into a bottom-anchored sheet with a scrim, grab handle, top-only radius, and safe-area bottom padding. The 390px component review must show this same sheet anatomy.
- The collapsed mobile launcher is stateful, not decorative: it uses the selected pick count (`0` when empty), reflects price-change and repricing feedback, and opens the same state in the sheet. `Submitting` is expanded-only and forces the sheet open.
- Do not use accent green as generic probability or price color.
- Handle correlation and provider responses without discarding selection context.
- “Cannot combine” names the conflict and offers remove/replace.
- “Price unavailable” offers retry and alternatives.
- “Price changed” updates multiplier/payout and requires acknowledgment.
- “Suspended/locked” preserves context and blocks submission.
- “Repricing” briefly locks submission while validating the complete combo.
- Use “Combo,” not “SGP.”
- Removing a leg follows the input: a pointer surface keeps the inline remove control, and a touch surface uses swipe-to-delete — tap or swipe reveals a trash behind the leg and a second tap confirms. The two are never rendered together, and revealing one leg closes any other.
- The minimized desktop launcher shows a count badge and the multiplier. It does not repeat the count in words beside the badge, does not carry a caret, and does not quote a payout, which is still unconfirmed and stake-dependent.
- Adding a selection from a lobby surface leaves the desktop slip minimized; the lobby is for browsing and expanding the drawer over the slate interrupts picking. An event page, which renders its slip inline, is unaffected. Mobile opens the sheet in both cases.
- Scroll feathers are conditional affordances: show a top feather only after scrolling, show a bottom feather only while additional picks remain, and remove the bottom feather at the end of the list.
- Format whole-dollar values without `.00`; retain cents only when meaningful and group thousands in all payout and confirmation surfaces.

## Sports event pages

**Change type:** net-new event experience, staged NFL (Phase 3) → NHL (Phase 8) → NBA (Phase 10).

- Center team identity, schedule/live state, and score on one visual line where appropriate.
- Pregame date rules: same-day events show time only; future events show date and time on one line.
- Live headers show inline score and hide the Matchup stats trigger.
- Exceptional event states are first-class states, not aliases for pregame/live/final. Delayed shows pending timing; suspended freezes the score/quarter/clock and disables new picks; rescheduled shows the revised date/time; settlement pending keeps a Final game Active; stat correction identifies official review; no contest closes the game and refunds; forfeit is `Final • Forfeit`; postponed and canceled retain their existing neutral status treatment.
- Portfolio must mirror the event state and explain the consequence. Delayed, suspended, rescheduled, and settlement-pending remain Active. The rescheduled demo explicitly carries picks to the new start. Stat corrections show the official value and whether an entry was recalculated. Canceled/no-contest picks are voided and the full stake is `Returned`. Forfeit settlement is market-specific: the demo winner market settles on the official forfeit result while spreads, totals, and player-stat markets void unless explicit rules say otherwise.
- Use weather only for outdoor sports; remove the bullet between temperature and weather icon.
- Use team colors for event market selections.
- Support winner, spread, total, alt lines, player props, and distinct game props.
- “View alt lines” expands spread and total adjustment controls with a rotating caret and controlled motion.
- Game props must not repeat winner/spread/total; use half/period totals, team totals, and similar outcomes.
- Do not expose a prop filter that resolves to an empty state in the demo or launch inventory.
- Primary player-prop list uses one prop per player.
- Player rows show name first and a `POSITION • STAT` subtitle. The jersey number is opt-in — it renders as `POSITION • #JERSEY • STAT` only while the Jersey numbers demo control is set to Show, which is not the default.
- L5 gets a dedicated aligned column, value text before bars, animated bars, hover details, and DNP examples.
- Lineups/injuries name real positions, not “skill lineup.” The section is omitted entirely when neither club has an availability report — a control that only ever opens onto “posts closer to kickoff” is not worth the row. Where one club has posted, the section stands and the other tab carries the pending copy. The closed accordion is the heading alone; whether a lineup is projected or confirmed is stated on the list once opened, where it attaches to something.
- Win-probability endpoints carry a slowly breathing ring so a market still moving reads as live. Only the ring changes — the series holds still, or the chart becomes an aquarium — and every plot reserves the ring's fully swollen reach so it never clips against the canvas edge. Series are offset from each other so a multi-line market pulses as a loose wave rather than strobing as one block. Reduced motion draws one static frame.
- Accordions use controlled expansion/collapse motion and consistent section spacing.
- Hide event-page combos for initial launch.
- Mobile splits the event page into tabbed sections rather than one long scroll: **Markets, Info, Chat** only while the event is selectable pregame, and **Entry, Info, Chat** for live, final, and every exceptional lifecycle state. Game markets and player props share the Markets tab. Chat is last. The tab row sticks under the nav; the scoreboard hero stays above it because it is the page's identity. Desktop keeps the single scroll.
- On mobile the winner market is lifted out of the market table and rendered as a side-by-side pair between the probability chart and the tab row, so the market most entries start from is reachable without a horizontal scroll. The table keeps spread and total. Desktop keeps all three columns in place.
- On mobile the standalone Key player props section is suppressed: the All props **Featured** category is the same list, and rendering both is one screen of duplication. Desktop keeps both.
- The event page carries a **Chat** section per matchup: a message feed with reply and reaction controls and a pinned composer supporting emoji and GIFs. Logged-out visitors see the feed behind a sign-in gate rather than a composer. On mobile the chat has no panel container of its own — it sits directly on the page, which is also what lets the emoji and GIF pickers open without being clipped.
- Event pages do not render the footer hat or site footer on mobile.
- Player props expose a **Milestones / O-U** surface toggle that sets the treatment for every row in the list at once, rather than a control on each row. Milestones is the default.
- Launch each league as a complete vertical slice: Markets filter and league discovery, event routes, and compatible slip support arrive together.

## Markets lobby

**Change type:** extension around an existing Crypto experience.

- Launch NFL as a top-level Markets filter in the same phase as the first NFL event route. Do not introduce a parent Sports filter while NFL is the only supported sport; introduce it when NHL creates a true multi-league hierarchy.
- Initially show existing Crypto plus launched NFL discovery and destinations only.
- Add NHL and NBA sections with their event phases.
- Add Mentions in Phase 4 and Novel/Culture in Phase 11.
- Use the shared combo-card implementation for Markets, league previews, and later Home. The Home-approved compact visual contract is the source of truth even while the Home route is still phase-gated.
- Do not fork combo-card markup or introduce a Markets-specific full-width CTA, proof row, typography scale, spacing model, or interaction treatment.
- Recent Winners launches before Search; Markets contains market winners only.
- Keep topic icons consistent with the Search topic icon system.
- On mobile the matchup market card carries the **winner only**. Three price columns need a 620px floor, which put the card behind a sideways scroll and a feathered edge; two columns fit the page. Spread, total and everything else are one tap away on the event page, which the whole card already opens. Desktop keeps all three columns and their headings.
- The card's kickoff time and broadcaster share a row with those column headings. Hiding the headings on mobile must not take the kickoff with them.

## Mention and Novel/Culture markets

**Change type:** staged non-sports expansion.

- Earnings-call markets launch first in Phase 4. Scheduled speech, press-conference, and broadcast mention markets follow in Phase 11 (revised 2026-08-06).
- Novel/Culture launches in Phase 11 with the general yes/no and multi-outcome detail templates.
- Use specific event, person, location, topic, and timing copy; avoid vague titles.
- Mention-specific imagery, thresholds, settlement, related markets, Portfolio rows, and winner content remain hidden before Phase 4. Mention Search results remain hidden until Search launches.
- Normalize detail breadcrumbs, share placement, chart treatment, and slip with sports detail patterns.
- Mention detail follows the shared lifecycle contract. Before the call, outcomes are selectable into the slip. Once live, outcome controls lock, the odds chart is replaced by the live call audio, the slip is replaced by submitted entries and event chat, and a pending selection is never represented as an entry.
- The live call audio (added 2026-08-07) is one Mute/Unmute button carrying the `SpeakerHigh`/`SpeakerSlash` marks, plus a waveform that animates while unmuted and sits flat while muted. It starts muted. The waveform is neutral, not red. A live transcript is deferred, not cancelled. See `DESIGN_SYSTEM_NOTES.md` for the open looping-motion and focus-token decisions.
- While live, the header shows nothing between the title and the audio panel: no status line (the panel carries the live mark) and no description (pre-call framing such as "Expect discussion of…" has expired once the call starts).
- Live Mention outcome rows carry no Yes/No selector at all (revised 2026-08-07). A disabled selector still reads as an offer, and there is nothing to select once the call is running. The row becomes term, probability sparkline, current percentage, and a neutral `Mentioned` chip once the term lands. Terms that have not been said carry nothing — absence already reads as "not yet", and a column of that label buries the terms that did land. A said term resolves to 100% and its sparkline ends at certainty. The section subhead changes to "Terms are marked as they are said on the call." Selectors return in every other lifecycle state, including settled, where they carry Won/Lost. Once settled, the same rail resolves those submitted entries as won or lost from the declared market result — never by inferring an outcome from the displayed odds.
- The mobile Mention detail title is 24px. The odds chart is edge-to-edge within its content flow: it has no added background colour or inset padding. Do not add lifecycle/status chips to the detail; use concise inline call status instead.
- Mention detail shows rules and its resolution source only; it does not include a Market context tab or context section.
- Mention collection and related-market cards identify the tracked event as `Company earnings call` (for example, `ConocoPhillips earnings call`). The full prediction question belongs only on the detail page; individual words and phrases are the selectable outcomes.
- The card subhead carries only what the title does not: the quarter and the scheduled time (`Q2 2026 • Aug 11 • 7:30am`), never the full topic string, which repeats the company and `earnings call` verbatim. Events with no quarter show the time alone.
- In the Mention slip, a selected outcome reads as `Term • Yes/No` on one line. Hide **Add more selections** when every outcome on the current page is already selected, and omit the selection-list hairline when there is only one pick.

## Search

**Change type:** two-phase capability.

### Foundation

- Add the search bar/overlay, recent and suggested searches, results for launched leagues, markets, contests, and topics, correct icons, and keyboard navigation.
- Selecting a result opens the relevant league markets, a specific market detail, the contest lobby, or a filtered market list for a topic such as Crypto.
- Do not show the bar before Phase 12.
- Index only currently launched routes and content types.

### Advanced

- Suggest complete queries while typing.
- Pressing Enter on a recognized stat/outcome query opens an aggregated results view across all currently available events.
- Support player and team queries.
- Player results open a player-specific page showing all open props and thresholds, next matchup, team/position information, and current injury or availability status.
- If a player is out, explain the status, show no unavailable props as playable, and retain the team’s next matchup or alternatives.
- If a team has no game, suggest relevant alternatives rather than ending in a dead end.
- Support aggregated stat/outcome queries such as Winner, Moneyline, and Passing yards.
- Remove redundant labels such as “Profile” when the result presentation already conveys the type.

## Portfolio

**Change type:** extension and UI refresh of an existing Crypto-capable route.

- Preserve Crypto rows and behavior.
- Add singles, combos, winner/spread/total, game props, player props, Culture/Other, yes/no, and Mention entries in the same launch phase as each taxonomy.
- Treat Portfolio as part of every market launch definition, never as a downstream catch-up phase.
- Establish shared row density, details, sticky summary, terminology, and active/live/resolved presentation with NFL in Phase 3, then reuse it for every later market type.
- Phase 3 component documentation covers sports market entries only — single and combo. Contest examples belong to the contest documentation and are not a Phase 3 Portfolio state.
- Support active and resolved states for every market type.
- Show live numerical progress and resolved values in details.
- Use “Combo,” never “SGP.” Say **pick**, never **leg**, in anything a customer reads.
- Maintain a consistent sticky-header and summary layout.
- A resolved detail panel drops any metric that carries no information. A single-pick entry has no `Picks` column — `1 / 1` only says the one pick is the whole entry, which the row below already shows, while a combo's `2 / 3` is the result. `Returned` is dropped when it is zero: nothing came back and the outcome says so, where a push or a void returns real money and keeps it. Both are filtered by rule, not per fixture.
- The fourth metric on a resolved sports entry is the settled date, not a restatement of the final number; the progress rail already carries the number.
- A settled entry that took a **core market** — winner, spread or game total — carries a box score in its detail panel, since all three settle on the same number and the panel should show how it was reached. A player prop does not qualify, and neither does a cross-game combo, which has no single game to score.
- A busted under pins its rail marker to the end of the track, as a hit does. Leaving the marker short implies there is track still to run when the leg is already over.
- On mobile, entry detail opens as a bottom sheet. Neighbour arrows are not interactive there, repeated scheduled-start metrics are omitted, and a divider appears only when additional detail follows it.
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
- Treat Settings as non-blocking work that can be picked up whenever after Phase 0; Phase 7 is its cumulative-demo position.

## Home

**Change type:** net-new route at Phase 6.

- Home must not appear in navigation or become the default before Phase 6.
- Core launch modules include contests, sports, markets, Crypto, Recent Winners, upstream Deposit Match integration, and leaderboard content.
- Recent Winners reuses the Phase 5 shared component.
- Before Phase 9, Home Recent Winners stays market-only and browse-only: no Follow controls or public-profile destinations. Filter winner fixtures to launched leagues, so NBA results begin at Phase 10.
- Home launches after Mentions, so Mention cards are available from its Phase 6 launch; Novel/Culture cards remain hidden before Phase 11.
- Combo modules reuse the same shared combo-card implementation introduced with NFL Markets; Home does not own a separate fork even though its approved design remains the visual source of truth.
- Following profiles and Community Picks launch together in Phase 9. Pick Back Up remains a separate personalized section in Phase 15, after Popular players in Phase 14.
- Logged-out Home must not fabricate personal activity.

## Following profiles and Community Picks

**Change type:** consolidated Social phase at Phase 9.

- Add public profiles, public activity, profile statistics, follow/unfollow state, and Community Picks together.
- Remove Following chips from cards.
- Use share action instead of location metadata.
- For more than three picks, show a concise preview and an explicit reveal control.
- Keep Community Picks separate from Pick Back Up personalization.
- Use a mixed fixture set of supplied portrait, stylized-person, cat, and object/food avatars rather than repeating a single synthetic-character style. The supplied pho image maps to the `pho_guy` profile fixture.

## Demo controls

- Demo Controls initialize minimized so they do not cover the reviewed component. URL-backed phase, viewport, component, and state values are applied for the initial render rather than corrected after paint.
- In mobile component documentation, the review bar owns all controls and the phone frame owns only the product component or bottom sheet.

**Change type:** prototype-only review tooling.

- Keep phase selection cumulative and prevent future routes, fixtures, footer links, navigation, or components from leaking backward.
- Phase 0 shows universal foundations only. Each product phase provides `n.a Components` and `n.b In context` views for the UI introduced in that phase.
- Components review links carry the phase, card, explicit desktop/mobile viewport, and URL-backed specimen state so a FE can open the reviewed component directly. Mobile review is a true 390px responsive rendering, not a scaled desktop canvas; it re-mounts the page from the link and keeps review controls in the surrounding component browser rather than inside the phone frame. Any state that must be inspected at 390px is URL-backed or surfaced in that toolbar.
- Logged-in/logged-out controls are available on customer-facing phases where authentication changes content or actions.
- Show the NFL slip-state selector only when the NFL slip is both visible and expanded.
- Show the invite-count selector only while the account panel is expanded.
- Show the featured Contest card-set selector only in Demo Controls while Contests is active; never render it in customer UI.
- Sports phases expose a Game selector (pregame / live / final) and an Entry selector (no entry / placed) so the event page's lifecycle can be reviewed without waiting on fixtures.
- Sports phases expose a Jersey numbers selector (Show / Hide). Hide is the default: the position and the stat identify the market, and the jersey is supplementary.
- Keep demo controls above account-panel and modal scrims and fully operable at desktop and mobile widths.
- Exclude demo controls from production navigation, analytics, and accessibility landmarks intended for customers.

## Deposit Match integration

**Change type:** upstream integration only.

- Source implementation and visual behavior from the earlier Deposit Match project.
- Do not rebuild it, include it in the Phase 0 specimen, or treat it as this project’s acceptance surface.
- Validate placement, spacing, responsive behavior, CTA routing, and regressions only.
- Keep it absent from Contests.
