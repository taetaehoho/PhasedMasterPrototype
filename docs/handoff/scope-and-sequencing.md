# Scope and sequencing

## Sequencing principles

- Preserve the current Contests-first product until Home Lobby launches in Phase 6; Home then becomes the first and default destination.
- Establish tokens and interaction behavior before product-specific surfaces.
- Refresh existing low-dependency surfaces early. Settings is shown in Phase 7 for the cumulative prototype, but it is non-blocking and can be picked up whenever after foundations.
- Extend the existing slip as part of each first market-type launch, so its new states are always demonstrated on a compatible selection surface.
- Launch every new market taxonomy as a complete vertical slice: lobby discovery, detail/event experience, compatible slip behavior, and Portfolio lifecycle support ship together.
- Launch NFL first, then Mention markets, NHL, the consolidated Social phase, NBA, and Novel/Culture.
- Build Recent Winners before Home, Social, and Search so the same section can be reused later.
- Consolidate public profiles, following, and Community Picks into one Social phase. Keep profile search in Advanced Search.
- Build Search in foundation and advanced phases after the searchable product inventory exists.
- Treat every demo phase as cumulative and feature-gated.
- Give each product phase two review subsections: `n.a Components` isolates only what that phase introduces or materially extends; `n.b In context` assembles those components in the working surface.

## Phase plan

### Phase 0 — Universal foundations

- Map existing routes, data sources, state models, component ownership, analytics/API dependencies, and upstream projects.
- Confirm baseline behavior for Contests, Crypto, Portfolio, Settings, account panel, and slip.
- Normalize color, typography, spacing, radius, surface, divider, icon, focus, and motion tokens; establish Steradian and Inter roles.
- Establish responsive container, sticky-header, gutter, navigation, and footer contracts while preserving Contests as the default route.
- Implement shared buttons, tabs, segmented controls, pills, directional links, toggles, accordions, focus/locked/error states, and reduced-motion behavior.
- Demo only system-level foundations. Do not preview product components, Home, Search, future routes, Search-result rows, or Deposit Match.

### Phase 1 — Contest lobby UI refresh (denser UI)

- Refresh the existing route with the denser layout, revised Streaks treatment, featured cards, section headers, filters, tabs, and contest rows.
- Show at most two featured cards in the customer-facing section.
- Keep the featured-card family selector in Demo Controls, not in customer UI.
- Preserve mechanic-specific behavior: authenticated Crypto Daily keeps its prediction slider/input and dual actions, while its logged-out state removes the non-actionable rail/input and condenses to prize plus sign-up; Outcast keeps its crowd/outcast visualization and single entry action; other types use the compact prize-and-action treatment.
- Preserve canonical Streaks and contest artwork. Catalog Streaks progress/reward interactions and directory Open/Live/Settled states, including logged-out, compact mobile, and settled-winner variants.
- On mobile, keep entry chips right-aligned in the contest identity, omit a redundant Live row label, remove the final-row divider, compact the handoff into the footer, and make feedback actions full width.
- Preserve existing contest navigation and product behavior. Do not add Deposit Match to Contests.
- `1.a Components`: Streaks interaction states, featured-card family and auth variants, contest metadata, and directory row states (including embedded lifecycle tabs).
- `1.b In context`: refreshed Contest lobby.

### Phase 2 — Referral invite count sidepanel card

- Add the invite count to the existing invite/referral row.
- Show only when `inviteCount > 0`; hide for zero, missing, invalid, or unavailable values without reserving badge space.
- Preserve existing Settings/Portfolio routing, sign out, session expiration, focus management, and responsive behavior.
- Keep Refer & Earn routed to the existing referrals page and preserve the full-row address copy interaction.
- On mobile, Notifications and Account share the same stable bottom-sheet height; changing tabs must not resize or shift the sheet.
- `2.a Components`: positive-count invite row, hidden zero/unavailable states, and the preserved full-row address copy target.
- `2.b In context`: existing account panel.

### Phase 3 — NFL market launch • September 9, 2026

- Add NFL discovery with working event destinations. Do not show a parent Sports filter while NFL is the only launched league, and do not show a topic-pill row either: a row offering NFL beside Crypto is a choice between one league and one topic, not a filter. NFL is reached from the nav Markets group on desktop and the drawer on mobile; the pill row returns at Phase 4.
- Ship the full week-1 slate: 16 matchups across all 32 clubs, dated Sep 10-14, with kickoffs spread across the real windows (Thursday night, Sunday 12:00, 3:05, 3:25 and 7:20, Monday night) rather than a single time.
- Add NFL event headers for pregame, live, final, delayed, suspended, rescheduled, settlement pending, stat correction, no contest, forfeit, postponed, and canceled; ship the win-probability chart, core and alternate lines, player/game props with a Milestones / O-U surface toggle, L5, DNP, lineups/injuries, per-matchup chat, rules, and matching entry consequences.
- Mobile presents the event page as tabbed sections rather than one long scroll; desktop keeps the single scroll.
- Extend the existing Crypto slip to NFL singles and combos, including cannot-combine, price-unavailable, price-changed, suspended/locked, and repricing states.
- Extend Portfolio with NFL singles, combos, game markets, and player/game props in active, live, resolved, void/refund, suspended, rescheduled/carry-over, settlement-pending, stat-correction, and forfeit states.
- Introduce the shared compact combo card used later by Home and league previews.
- `3.a Components`: 15 cards — the combos/matchups hero block, compact matchup card, combo card, scoreboard, stats overlay, market card, alt lines, prop row and L5, prop spotlight, lineups & injuries, slip, slip warnings, event-page entry panel, NFL Portfolio cards, and NFL Portfolio sidepanel.
- Phase 3 Portfolio documentation covers market entries only: single and combo. Contest entries remain in the contest-owned documentation and must not appear as a Phase 3 type or state.
- Mobile slip and entry-detail specimens use their shipping bottom-sheet anatomy. Review controls remain outside the phone frame, and Demo Controls initialize minimized so the reviewed surface is visible on arrival.
- `3.b In context`: NFL Markets, event, slip, and Portfolio vertical slice.

### Phase 4 — Earnings-call markets

Revised 2026-08-06: Phase 4 launches earnings calls only. The wider mention category — scheduled
speeches, broadcasts, press conferences — moves to Phase 11, and the earnings-call schedule is cut
from the lobby.

- Add earnings-call cards for scheduled company calls, both single-threshold ("said N or more
  times") and multi-term ("which of these terms will be said") shapes.
- Company identity is the ticker chip, not photography: on an earnings surface the company is the
  subject, and a grid of tickers reads as a calendar where a grid of stock photos does not.
- No earnings-call schedule block, and no schedule demo control. Superseded 2026-08-06; the
  original requirement was a three-state fixture for a busy day, Nebius Q2 2026 on Aug 12 at
  8:00 AM ET, and a day with no scheduled calls.
- Include subject, event context, threshold, timing, related markets, settlement rules, and winner
  content. Earnings markets resolve to the company's investor relations, not Longshot.
- Extend the shared slip and Portfolio with mention thresholds/outcomes and active/live/resolved
  states.
- At live and settled states, replace the pre-live slip with submitted entries and call-specific chat. A draft does not become an entry until submission, and settled outcomes come from the declared result rather than the odds display.
- Mobile Mention detail uses a 24px title, an edge-to-edge odds chart without a local surface or inset, and no lifecycle chips.
- Expose the surface as **Mentions** in lobby filters, footer, and other launched discovery
  surfaces only now; earnings calls are its only inventory until Phase 11.
- `4.a Components`: earnings-call card, threshold selector, detail header, chart, slip selection,
  and Portfolio row.
- `4.b In context`: earnings discovery, detail, slip, and Portfolio slice.

### Phase 5 — Recent winners section

- Launch the shared Recent Winners section on Markets before Home, Social, and Search.
- In the all-Markets view, place up to two live Mention cards in the rail beside the crypto chart. Only third-and-later cards appear below as overflow; with no live Mention cards, the chart uses the full row.
- Markets shows market winners only; no contest winners.
- Remove card hairlines, normalize surfaces, and support single, combo, and numerical-result disclosure.
- Build the section for reuse on Home without making Home available early.
- `5.a Components`: single, combo, numerical-prop, and Crypto winner cards plus result/pick disclosure and the section header.
- `5.b In context`: Recent Winners on Markets.

### Phase 6 — Home Lobby

- Add Home as the first navigation destination and switch the default landing route from Contests to Home.
- Assemble core contest, NFL, market, Crypto, Mentions, Recent Winners, Deposit Match, referral, and leaderboard modules.
- Reuse the shared Phase 3 combo card and Phase 5 Recent Winners implementation; do not create Home-specific forks.
- Keep NHL, Social, NBA, Novel/Culture, Search, and Pick Back Up hidden until their phases.
- Support logged-in and logged-out Home without fabricating personal activity.
- `6.a Components`: the individual cards, rows, controls, banners, charts, and actions that Home assembles. It does not recreate any complete Home section or the Home page; section composition and reduced-content layouts remain visible only in `6.b In context`.
- `6.b In context`: logged-in and logged-out Home Lobby.

### Phase 7 — Settings UI refresh (Can pick up whenever)

- Refresh the existing Settings page using current tokens and component patterns.
- Place X account linking in the Profile card, with the benefit of claiming the X handle and using its profile picture across Longshot.
- Linked X state updates the account avatar and has no unlink control in this prototype.
- Preserve existing profile, account, notification, immutable-field, and connection behavior.
- This work can be implemented any time after Phase 0; its numeric position only describes the cumulative demo.
- `7.a Components`: field groups, locked values, linking controls, switches, and save states.
- `7.b In context`: refreshed Settings route.

### Phase 8 — NHL market launch • September 29, 2026

- Introduce the parent Sports filter with NFL and NHL league controls only when NHL destinations work.
- Extend the NFL event foundation for NHL terminology, markets, props, lifecycle, L5, slip, and Portfolio states.
- Omit obvious indoor-weather copy.
- `8.a Components`: NHL matchup, markets, player L5, slip, and Portfolio variants.
- `8.b In context`: NHL Markets, event, slip, and Portfolio slice.

### Phase 9 — Following profiles and community picks (social)

- Launch public profile destinations, public activity, profile statistics, and follow/unfollow state together.
- Add Community Picks cards with identity, time, selections, multiplier, reactions, share, and progressive disclosure beyond three picks.
- Do not show Following chips on Community Picks cards.
- Use a mixed supplied avatar set rather than repeating one synthetic style.
- Keep profile search out until Advanced Search.
- `9.a Components`: profile identity/activity, follow state, community cards, reactions, and disclosure variants.
- `9.b In context`: Home Community Picks and linked public profiles.

### Phase 10 — NBA market launch • October 20, 2026 projected

- Add NBA to the Sports filter and Markets lobby only when its destinations work.
- Extend the shared event foundation for NBA terminology, markets, props, lifecycle, L5, slip, and Portfolio states.
- Omit obvious indoor-weather copy.
- October 20 is a planning projection until the NBA confirms 2026–27 Opening Night.
- `10.a Components`: NBA matchup, markets, player L5, slip, and Portfolio variants.
- `10.b In context`: NBA Markets, event, slip, and Portfolio slice.

### Phase 11 — Novel and culture markets

- Add general non-sports topics beyond existing Crypto and Mentions.
- Implement topic cards, yes/no and multi-outcome selections, shared detail layout, settlement copy, related markets, and concrete contextual copy.
- Extend the shared slip and Portfolio with Novel/Culture outcomes and active/live/resolved states.
- `11.a Components`: Novel/Culture cards, outcome selectors, topic filters, related markets, and slip/Portfolio variants.
- `11.b In context`: Novel/Culture discovery, detail, slip, and Portfolio slice.

### Phase 12 — Search foundation

- Introduce the search bar and overlay, recent and suggested searches, and results for launched leagues, markets, contests, and topics.
- Provide semantic icons, useful no-result states, keyboard navigation, and focus behavior.
- Selecting a result opens the relevant league markets, a specific market detail, the contest lobby, or a filtered market list for a topic such as Crypto.
- Do not index profiles yet; people search arrives in Advanced Search.
- Before Phase 12, Search is absent rather than disabled or faded.
- `12.a Components`: search input, recent and suggested rows, league/market/contest/topic results, and generic empty-state recovery. Player, team, aggregate-market, and profile results are excluded.
- `12.b In context`: overlay, keyboard flow, and destination opening.

### Phase 13 — Advanced search

- Suggest complete queries as the user types.
- Player searches open a player-specific page with every open prop, all available thresholds, the next matchup, team/position context, and current injury or availability status.
- Team searches show the next scheduled game or a relevant alternative when no game is available.
- Queries such as Winner, Moneyline, and Passing yards open matching options across every available game.
- Add people search by display name or handle while preserving follow state from Phase 9.
- Avoid dead ends by explaining unavailable results and offering relevant alternatives.
- `13.a Components`: predictive completion, available player result, player page identity/matchup/availability, all open prop groups and thresholds, available team result, unavailable player/team recovery, aggregate-market result, and profile result.
- `13.b In context`: player, team, aggregate-market, and people-search flows.

### Phase 14 — Popular players

- Home and the Markets lobby add a Popular players section highlighting six player lines with the most action across the open slate.
- The league lobby's `On a hot streak` rail — players clearing their line in four of their last five games — launches in the same phase. Both are prop-discovery rails driven by aggregate play, so neither ships before the other.
- `14.a Components`: the popular-player line card and the hot-streak card.
- `14.b In context`: both sections on Home and on the Markets lobby.

### Phase 15 — Pick Back Up (Personalized home section)

- Add personalized active contest entries, market positions, previously visited items, and return nudges to Home.
- Provide logged-out alternatives without fabricating activity.
- `15.a Components`: active-entry, live-position, visited-item, and logged-out cards.
- `15.b In context`: Pick Back Up on Home.

### Phase 16 — Final

- Complete responsive, accessibility, keyboard, touch, reduced-motion, lifecycle, analytics, error, and regression validation.
- Confirm phase flags do not expose unavailable routes, filters, search results, portfolio types, or Home modules.

## Shell and cumulative-phase rules

- Contests remains the first/default product destination through Phase 5. Home appears first and becomes the default in Phase 6.
- Search is absent before Phase 12. Without Search, Deposit Match and the profile avatar remain right-aligned as one action group.
- Refer & Earn is not a top-navigation item. It remains available from the account panel and footer.
- Footer destinations are capability-gated and named for what has launched: Crypto is baseline; NFL appears at Phase 3 and becomes Sports at Phase 8; Earnings at Phase 4 becomes Mentions at Phase 11; Novel/Culture at Phase 11.
- Customer-facing phases expose logged-in/logged-out controls whenever authentication changes the experience.
- Demo-only controls are contextual: featured Contest variants live only in Demo Controls; NFL slip state appears only while the slip is visible and expanded; invite count appears only while the account panel is expanded.
- Market-launch phases provide a Markets/Portfolio switch. Social does not use that market-surface switch.
- Demo fixtures follow phase gates. Do not inject sports selections, Search results, Portfolio types, footer links, or Home modules before their owning phase.
- Mobile product surfaces use 16px left/right margins. Tap targets are at least 44×44px.

## Upstream and existing ownership

| Capability | Status | This project owns |
| --- | --- | --- |
| Deposit Match | Earlier project | Placement and regression only; not implementation or visual redesign |
| Crypto markets | Existing | Integration and cross-surface consistency; not a rebuild |
| Crypto slip | Existing | Extension to new market types and provider/correlation states |
| Contest lobby | Existing | Dense visual/UI refresh |
| Portfolio | Existing with Crypto | Each new market taxonomy and its refreshed active/live/resolved presentation ship with that market launch |
| Settings | Existing | UI refresh and hierarchy changes; non-blocking after foundations |
| Account panel | Existing | Referral invite count sidepanel card only |
| Home | Net new | Home Lobby in Phase 6, Popular players in Phase 14, and personalized Pick Back Up section in Phase 15 |
