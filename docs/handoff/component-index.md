# Component specimen index

Use this as the lookup between each Components-tab card and the product code it demonstrates. The symbol names below are searchable in `app/page.tsx`; they are more durable than line numbers in the current single-file prototype.

## Fidelity legend

- **Direct** — the card calls the same renderer used in context.
- **State wrapper** — the `Phase…Specimen` owns only demo state/tabs and delegates the visible component to the production renderer.
- **Molecule** — the card isolates one renderer from a larger product section at the same size used in context.
- **Fixture factory** — product context and specimen use the same function to construct a renderer’s data contract.

Every Components-tab card opens with a **Surfaces** line naming where that component actually ships — the surface in product language, where on it, and at which viewport, with the phase appended when the surface arrives after the one being reviewed. A specimen shows what a thing looks like and says nothing about where you would meet it, which is the first question a reviewer asks. Those strings live beside each card in `app/page.tsx` rather than being repeated here, so there is one copy to keep true; the columns below carry the renderer, the data and the states.

The renderer shown in each card is the visual source of truth: a card calls the same component the product calls, and never redraws a stand-in child.

(There is no separate "Implementation source" panel. This document claimed one until 2026-08-07; `.phaseImplementationSource` exists in the stylesheet but no markup has ever rendered it.)

| Phase | Components-tab card | Specimen wrapper | Product renderer(s) | Fixture/data source | States exposed in the card | Fidelity |
|---|---|---|---|---|---|---|
| 0 | Foundations inventory | `DemoPhaseSpecimen` | System primitives in `DemoPhaseSpecimen` | Token and primitive constants | Focus, hover, selected, disabled, accordion open/closed | Direct |
| 1 | Streaks banner | `PhaseStreaksBannerSpecimen` | `HomeStreaksBanner` | `HOME_STREAK_COMPLETED_PICKS`, `HOME_STREAK_REWARDS`, canonical Streaks assets | Current progress, guest Day 1 CTA, mobile sentence break, completed-pick tooltip, empty-slot number, reward tooltip/halo | State wrapper |
| 1 | Featured contest card | `PhaseFeaturedContestCardSpecimen` | `ContestFeaturedCards` | `FEATURED_CONTEST_COMPONENT_VARIANTS`, contest fixtures | Display: one card or all cards. Variants: Roster, Survivor, BTC prediction, Outcast, Tweet wars, Lineups. Both travel in the review link, so the 390px frame renders the selection | State wrapper |
| 1 | Contest directory row | `PhaseContestDirectoryRowSpecimen` | `ContestDirectoryRow`, `ContestDirectoryBadge` | `CONTEST_LOBBY_ITEMS`, canonical contest badges, winner avatars | Open, Live, Settled; logged in/out; entered chips; compact mobile Live; settled single/split winners; final-row divider removal | State wrapper |
| 2 | Invite row • positive count | `PhaseReferralSpecimen` | `AccountReferralRow` | `inviteCount` prop | Positive count; zero/unavailable omission is contract-only | State wrapper |
| 2 | Address copy row | `PhaseAccountAddressSpecimen` | `AccountAddressRow` | Static account fixture | Default and copied | State wrapper |
| 3 | Featured combos & matchups block | `SportsHeroBlockSpecimen` | `SportsHeroBlock` | `GAMES`, `PREBUILTS` | Combo + matchups, no combo, one matchup | State wrapper |
| 3 | Compact matchup card | `SportsCompactMatchupSpecimen` | `CompactMatchupCard` | `specimenGame` from `GAMES` | Default; selector default/selected/suspended | State wrapper |
| 3 | Featured combo card | Inline host | `HomeComboCard` | `specimenPrebuilt` from `PREBUILTS` | Compact combo and add action | Direct |
| 3 | Event scoreboard header | `SportsScoreboardSpecimen` | `SportsScoreboard`, `SportsProbabilityChart` | `specimenGame` from `GAMES`; game-state helpers | Pregame, live, final, delayed, suspended, rescheduled, settlement pending, stat correction, no contest, forfeit, postponed, canceled. Suspended preserves score/clock without simulation; settled-like states do not pulse | State wrapper |
| 3 | Matchup stats overlay | `SportsMatchupStatsSpecimen` | `MatchupFormStats` | `specimenGame`, `TEAM_FORM_WINS` | Open by default; closed comparison; per-team tab. The mobile catalogue previews the same bottom-sheet content in frame so it is fully reviewable on arrival; shipping screens retain the fixed bottom-sheet overlay. | State wrapper |
| 3 | Matchup market card | `SportsGameCardSpecimen` | `GameCard` | `specimenGame` from `GAMES` | Default, selected, suspended; expanded markets | State wrapper |
| 3 | Alternate lines editor | `SportsAltLinesSpecimen` | `AltLineEditor` | Spread and total ladders from `specimenGame` | Line stepped across its range; per-side default/selected/suspended | State wrapper |
| 3 | Player prop row and L5 | `SportsPropSpecimen` | `PropMilestoneRow`, `PlayerLastFive` | First compatible prop from `specimenGame.props`; `PLAYER_PROFILES` | Default, selected, suspended; milestones and O/U surfaces | State wrapper |
| 3 | Prop spotlight card | `SportsPropSpotlightSpecimen` | `PropSpotlightCard` | `specimenGame`, up to six featured props | Collapsed and expanded | State wrapper |
| 3 | Lineups & injuries accordion | `SportsLineupsSpecimen` | `LineupsAndInjuries` | `TEAM_AVAILABILITY`, `specimenGame` | Closed, open; per-team tab. The section is omitted entirely when neither club has a report | State wrapper |
| 3 | Slip | `SportsSlipVariantsSpecimen` | `Slip` in the embedded panel and in `.desktopEntryDrawer` | Compatible selections from `specimenGame` | Both presentations; the eleven `SLIP_SPECIMEN_STATES`; a 2–9 combo-size control assembled from non-conflicting picks; swipe-to-delete on touch, inline remove on pointer | State wrapper |
| 3 | Slip warnings | `SportsSlipWarningsSpecimen` | `SlipProviderNotice`, shared with `Slip` | `SLIP_NOTICE_SPECIMENS` (representative copy; the live slip counts games and names the affected leg) | Five warnings (one game per combo, cannot combine, price unavailable, market suspended, price changed); no status message — a notice exists only while submission is blocked | Catalogue |
| 3 | Event page entry panel | `SportsEntryStateSpecimen` | `SportsEntriesPanel` | `sportsEntriesFor`, `specimenGame` | Market: moneyline, spread, total, player prop, combo. Lifecycle: live, won, lost, void; a partial combo is labelled `1 pick voided`. Count: 1 entry / multiple entries. No pregame variant — the slip holds the aside until kickoff | State wrapper |
| 3 | NFL portfolio cards | `SportsPortfolioCardsSpecimen` | The shipping portfolio document, framed | `public/portfolio/index.html?specimen=<key>` | Market entries only. Single × {moneyline, spread, total, player prop} × {pregame, live, settled}, plus all exceptional event states. Delayed, suspended, rescheduled/carry-over, and settlement-pending remain Active; stat corrections explain the recalculation; canceled/no-contest refund; forfeit states state the market rule used. Combo: live (2–9 picks), won, lost, `1 pick voided` (remaining multiplier recalculated), refunded | Direct |
| 3 | NFL portfolio sidepanel | `SportsPortfolioSidepanelSpecimen` | The shipping portfolio document, framed | `public/portfolio/index.html?specimen=panel:<key>` | Same market-entry set as the cards. Desktop is a right-hand panel; mobile is a bottom sheet without neighbour navigation. Core-market box score precedes picks live and settled; spread has no live progress rail; conditional dividers and repeated schedule metrics are omitted | Direct |
| 5 | Featured contest card • roster / survivor • action-free | `PhaseContestFeaturedSpecimen` | `ContestFeaturedCards` | Core featured contest fixture | One Home action-free variant per specimen | Molecule |
| 5 | Deposit Match offer | Inline host | `HomeDepositOffer` | Upstream offer fixture | Default offer | Direct |
| 5 | Refer & Earn banner | Inline host | `HomeReferralBanner` | Referral fixture | Default and copy feedback | Direct |
| 5 | Leaderboard row | `PhaseHomeLeaderboardRowSpecimen` | `HomeLeaderboardRow` | `HOME_LEADERBOARD_ROWS` | One compact ranking row | Molecule |
| 6 | Matchup discovery card | `PhaseHomeMatchupSpecimen` | `HomeMatchupCard` | NFL game from `GAMES` | Unselected and selected | State wrapper |
| 6 | Combo winner card | `PhaseSportsWinnerCardSpecimen` | `SportsWinnerCard` | Multi-pick item from `RECENT_WINNERS` | Settled combo | State wrapper |
| 6 | Single winner card | `PhaseSportsWinnerCardSpecimen` | `SportsWinnerCard` | Single-market item from `RECENT_WINNERS` | Settled single | State wrapper |
| 7 | Profile editor | `PhaseSettingsProfileSpecimen` | `SettingsProfileCard`, `SettingsHandleDialog` | Local controlled values matching Settings props | Default, edited, invalid, saved; linked X avatar/handle | State wrapper |
| 7 | Connected account row | `PhaseSettingsConnectedAccountSpecimen` | `SettingsConnectedAccountRow` | Settings account fixture | Disconnected, connecting, connected; no unlink action | State wrapper |
| 7 | Notification preference row | `PhaseSettingsNotificationSpecimen` | `SettingsNotificationRow` | Web push permission status + display mode | Off, on, blocked (tab), blocked (installed app), not installed | State wrapper |
| 7 | Read-only / copyable account field | `PhaseSettingsAccountFieldSpecimen` | `SettingsAccountField` | Email/address fixtures | Locked email; address default/copied | State wrapper |
| 7 | Change-handle dialog | `PhaseSettingsHandleDialogSpecimen` | `SettingsHandleDialog` | Controlled handle value | Default, invalid, valid | State wrapper |
| 4 | Single / multi market card | `PhaseMarketCardSpecimen` | `MentionMarketCard` or `CollectionMarketCard` | `phaseMarketFor` → `DETAIL_MARKETS` | Single and multi-outcome | State wrapper |
| 4 | Market detail header | `PhaseMarketHeaderSpecimen` | `MarketDetailHeader` | `phaseMarketFor` → `DETAIL_MARKETS` | Pre-live, live, suspended, closed, settled | State wrapper |
| 4 | Binary / multi-outcome odds chart | `PhaseMarketChartSpecimen` | `OddsLineChart`, `MultiOddsLineChart` | Contract history from `DETAIL_MARKETS` | Single series and multi-series | State wrapper |
| 4 | Market outcome row | `PhaseMarketContractRowSpecimen` | `MarketContractRow` | Contract from `phaseMarketFor` | Lifecycle states plus selection | State wrapper |
| 4 | Rules panel | `PhaseMarketInfoSpecimen` | `MarketInfoPanel` | `phaseMarketFor` | Resolution rules and source | State wrapper |
| 4 | Related market row | `PhaseRelatedMarketSpecimen` | `RelatedMarketRow` | `phaseMarketFor` | Default navigation row | State wrapper |
| 4 | Slip | `PhaseSlipSpecimen` | `MarketSlip` | Contract from `phaseMarketFor` | Empty, selected, logged out, zero stake, changed/unavailable price, suspended, submitting, success | State wrapper |
| 11 | Binary culture market card | `PhaseMarketCardSpecimen` | `CollectionMarketCard` | `phaseMarketFor` → `DETAIL_MARKETS` | Binary | State wrapper |
| 11 | Multi-outcome culture market card | `PhaseMarketCardSpecimen` | `CollectionMarketCard` | `phaseMarketFor` → `DETAIL_MARKETS` | Multi-outcome | State wrapper |
| 8 | NHL matchup, market, prop/L5, lineups, scoreboard deltas | `leagueDeltaComponents` plus sports wrappers | Same Phase 3 renderers | NHL `specimenGame` from `GAMES`, `TEAM_AVAILABILITY` | NHL records, puck line/totals, hockey metrics, units/injuries, period language | State wrapper |
| 8 | NHL slip states | `SportsSlipSpecimen` | `Slip` | NHL selections from `specimenGame` | Full Phase 3 slip state set with NHL picks | State wrapper |
| 8 | NHL live and settled entry states | `SportsEntryStateSpecimen` | `SportsEntriesPanel` | NHL `specimenGame`, `sportsEntriesFor` | Every market — moneyline, spread, total, player prop, combo — across live, won, lost, void, `1 pick voided`, and refunded; void-adjusted labels are combo-only | State wrapper |
| 9 | Portfolio profile follow control | `PhasePortfolioFollowSpecimen` | `PortfolioProfileFollowBar`, `FollowButton` | `personFor("bobcombos")` | Follow, following | State wrapper |
| 9 | Community pick card | `PhaseCommunityPickCardSpecimen` | `CommunityPickCard` | `FOLLOW_FEED`, `BY_ID` | Collapsed, expanded, copied to slip, no reactions | State wrapper |
| 9 | Community feed empty state | `PhaseCommunityEmptySpecimen` | `CommunityFeedEmpty` | Empty-following condition | Recovery action | State wrapper |
| 10 | NBA matchup, market, prop/L5, lineups, scoreboard deltas | `leagueDeltaComponents` plus sports wrappers | Same Phase 3 renderers | NBA `specimenGame` from `GAMES`, `TEAM_AVAILABILITY` | NBA records, spreads/totals, basketball metrics, starters/injuries, quarter language | State wrapper |
| 10 | NBA slip states | `SportsSlipSpecimen` | `Slip` | NBA selections from `specimenGame` | Full Phase 3 slip state set with NBA picks | State wrapper |
| 10 | NBA live and settled entry states | `SportsEntryStateSpecimen` | `SportsEntriesPanel` | NBA `specimenGame`, `sportsEntriesFor` | Every market — moneyline, spread, total, player prop, combo — across live, won, lost, void, `1 pick voided`, and refunded; void-adjusted labels are combo-only | State wrapper |
| 12 | Search input • default/focused/typeahead/query | `PhaseSearchFieldSpecimen` | `GlobalSearchField` | Controlled query and typeahead label | Default, focused, typeahead, completed query | State wrapper |
| 12 | Recent/topic/league/contest/market/highlighted result | `PhaseSearchRowsSpecimen` | `SearchOption` | `GLOBAL_SEARCH_RESULTS` | Result kinds plus keyboard-highlighted state | State wrapper |
| 12 | Search-all-markets result | `PhaseSearchRowsSpecimen` | `AggregateSearchOption` | `AGGREGATE_SEARCH_DEFINITIONS`, live option counts | Aggregate result | State wrapper |
| 12 | Search empty-state recovery | Inline host | `GlobalSearchEmptyState` | No-result condition | Recovery destinations | Direct |
| 13 | Profile search result and follow state | `PhaseSearchRowsSpecimen` | `SearchOption`, `FollowButton` | Profile in `GLOBAL_SEARCH_RESULTS` | Follow, following | State wrapper |
| 13 | Team search matchup result | `PhaseTeamSearchSpecimen` | `SearchOption` | Shared `teamSearchResultForGame` fixture factory, also used by product search | Scheduled matchup, recommended alternative | Fixture factory + state wrapper |
| 13 | Player identity and injury status | `PhasePlayerIdentitySpecimen` | `PlayerSearchIdentityHeader` | `playerSearchData`, `TEAM_AVAILABILITY`, `PLAYER_PROFILES` | Available, questionable, out | State wrapper |
| 13 | Player next-matchup summary | `PhasePlayerMatchupSpecimen` | `SearchMatchupHeader`, `PlayerNoUpcomingMatchup` | `GAMES`; shared empty-state renderer | Next matchup, no upcoming matchup | State wrapper |
| 13 | Player available-props panel | `PhasePlayerPropsSpecimen` | `PlayerPropsPanel`, `PropMilestoneRow` | `playerSearchData`, `GAMES` | Available, selected, out/no props, not open | State wrapper |
| 13 | Aggregate results summary | `PhaseAggregateSearchHeaderSpecimen` | `AggregateSearchHeader` | `AGGREGATE_SEARCH_DEFINITIONS`, `aggregateSelectionsForGame` | Winner, player prop, empty | State wrapper |
| 13 | Aggregate matchup group | `PhaseAggregateSearchGroupSpecimen` | `AggregateSearchGameGroup`, `SearchMatchupHeader`, `MarketButton`/`PropMilestoneRow` | `GAMES`, `aggregateSelectionsForGame` | Winner, player prop, selected | State wrapper |
| 13 | Aggregate results empty state | `PhaseAggregateSearchEmptySpecimen` | `AggregateSearchEmpty` | Empty aggregate result | No open markets | State wrapper |
| 15 | Contest pickup card | `PhasePickBackUpContestSpecimen` | `PickBackUpContestCard` | Pickup contest fixture | Live, settled | State wrapper |
| 15 | Crypto position pickup card | `PhasePickBackUpPositionSpecimen` | `PickBackUpPositionCard` | Pickup position fixture | Live, closed, won, lost | State wrapper |
| 15 | Recently viewed matchup card | `PhasePickBackUpSportsSpecimen` | `PickBackUpSportsCard` | `kc-buf` from `GAMES` | Unselected and selected | State wrapper |
| 2–14 | Analytics & metrics | `PhaseAnalyticsCard` | `PhaseAnalyticsCard` | `PHASE_ANALYTICS[phase]` | Objective, events, properties, success metrics, guardrails | Direct documentation card |

## Porting rule

Port the **Product renderer(s)** and their data contracts. `Phase…Specimen` wrappers are prototype-only controls for selecting states and must not become production components. If a card cannot point to an existing product renderer or a shared fixture factory, it fails the parity contract and must be corrected or explicitly documented as a proposed component before implementation begins.
