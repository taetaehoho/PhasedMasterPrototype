# Component specimen index

Use this as the lookup between each Components-tab card and the product code it demonstrates. The symbol names below are searchable in `app/page.tsx`; they are more durable than line numbers in the current single-file prototype.

## Fidelity legend

- **Direct** — the card calls the same renderer used in context.
- **State wrapper** — the `Phase…Specimen` owns only demo state/tabs and delegates the visible component to the production renderer.
- **Molecule** — the card isolates one renderer from a larger product section at the same size used in context.
- **Fixture factory** — product context and specimen use the same function to construct a renderer’s data contract.

Every Components-tab card exposes an **Implementation source** panel naming its exact product renderer, fixture/data source, and state owner. That panel is reference-only: it never redraws a stand-in child component. The renderer shown in the card is the visual source of truth.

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
| 3 | Event scoreboard header | `SportsScoreboardSpecimen` | `SportsScoreboard`, `SportsProbabilityChart` | `specimenGame` from `GAMES`; game-state helpers | Pregame, live, final | State wrapper |
| 3 | Matchup stats overlay | `SportsMatchupStatsSpecimen` | `MatchupFormStats` | `specimenGame`, `TEAM_FORM_WINS` | Closed, open; per-team tab | State wrapper |
| 3 | Matchup market card | `SportsGameCardSpecimen` | `GameCard` | `specimenGame` from `GAMES` | Default, selected, suspended; expanded markets | State wrapper |
| 3 | Alternate lines editor | `SportsAltLinesSpecimen` | `AltLineEditor` | Spread and total ladders from `specimenGame` | Line stepped across its range; per-side default/selected/suspended | State wrapper |
| 3 | Player prop row and L5 | `SportsPropSpecimen` | `PropMilestoneRow`, `PlayerLastFive` | First compatible prop from `specimenGame.props`; `PLAYER_PROFILES` | Default, selected, suspended; milestones and O/U surfaces | State wrapper |
| 3 | Prop spotlight card | `SportsPropSpotlightSpecimen` | `PropSpotlightCard` | `specimenGame`, up to six featured props | Collapsed and expanded | State wrapper |
| 3 | Lineups & injuries accordion | `SportsLineupsSpecimen` | `LineupsAndInjuries` | `TEAM_AVAILABILITY`, `specimenGame` | Closed, open; per-team tab. The section is omitted entirely when neither club has a report | State wrapper |
| 3 | Slip | `SportsSlipVariantsSpecimen` | `Slip` in the embedded panel and in `.desktopEntryDrawer` | Compatible selections from `specimenGame` | Both presentations; the eleven `SLIP_SPECIMEN_STATES`; swipe-to-delete on touch, inline remove on pointer | State wrapper |
| 3 | Live and settled entry | `SportsEntryStateSpecimen` | `SportsLiveEntry`, `SportsSettledEntry` | `specimenGame`, `finalGameState`, `SETTLED_PICK_VALUES` | 1 entry / multiple entries; live, won, lost, void, recalculated | State wrapper |
| 3 | NFL portfolio cards | `SportsPortfolioCardsSpecimen` | The shipping portfolio document, framed | `public/portfolio/index.html?specimen=<key>` | Combo, single, pregame, won, push, void, contest, contest ×2 | Direct |
| 3 | NFL portfolio sidepanel | `SportsPortfolioSidepanelSpecimen` | The shipping portfolio document, framed | `public/portfolio/index.html?specimen=panel:<key>` | Combo, single, won, void, contest, contest ×2 | Direct |
| 4 | Combo winner card | `PhaseSportsWinnerCardSpecimen` | `SportsWinnerCard` | Multi-pick item from `RECENT_WINNERS` | Settled combo | State wrapper |
| 4 | Single winner card | `PhaseSportsWinnerCardSpecimen` | `SportsWinnerCard` | Single-market item from `RECENT_WINNERS` | Settled single | State wrapper |
| 5 | Featured contest card • roster / survivor • action-free | `PhaseContestFeaturedSpecimen` | `ContestFeaturedCards` | Core featured contest fixture | One Home action-free variant per specimen | Molecule |
| 5 | Featured combo card | `PhaseHomeComboSpecimen` | `HomeComboCard` | NFL item from `PREBUILTS` | Default and add action | Molecule |
| 5 | Home matchup card | `PhaseHomeMatchupSpecimen` | `HomeMatchupCard` | NFL game from `GAMES` | Unselected and selected | State wrapper |
| 5 | Recent winner card • combo/single | `PhaseSportsWinnerCardSpecimen` | `SportsWinnerCard` | `RECENT_WINNERS` | Combo and single cards separately | State wrapper |
| 5 | Deposit Match offer | Inline host | `HomeDepositOffer` | Upstream offer fixture | Default offer | Direct |
| 5 | Crypto prediction chart | `PhaseCryptoChartSpecimen` | `CryptoModule` | Crypto module fixtures | Asset/time-window/direction interactions | State wrapper |
| 5 | Multi-outcome / binary market card | `PhaseFeaturedMarketCardSpecimen` | `FeaturedMarketCard` | Crypto fixtures from `DETAIL_MARKETS` (`crypto-btc-targets` / `crypto-eth-price`) | Multi-outcome and binary cards separately | State wrapper |
| 5 | Refer & Earn banner | Inline host | `HomeReferralBanner` | Referral fixture | Default and copy feedback | Direct |
| 5 | Leaderboard row | `PhaseHomeLeaderboardRowSpecimen` | `HomeLeaderboardRow` | `HOME_LEADERBOARD_ROWS` | One compact ranking row | Molecule |
| 6 | Profile editor | `PhaseSettingsProfileSpecimen` | `SettingsProfileCard`, `SettingsHandleDialog` | Local controlled values matching Settings props | Default, edited, invalid, saved | State wrapper |
| 6 | Connected account row | `PhaseSettingsConnectedAccountSpecimen` | `SettingsConnectedAccountRow` | Settings account fixture | Disconnected, connecting, connected | State wrapper |
| 6 | Notification preference row | `PhaseSettingsNotificationSpecimen` | `SettingsNotificationRow` | Boolean preference | Off, on | State wrapper |
| 6 | Read-only / copyable account field | `PhaseSettingsAccountFieldSpecimen` | `SettingsAccountField` | Email/address fixtures | Locked email; address default/copied | State wrapper |
| 6 | Change-handle dialog | `PhaseSettingsHandleDialogSpecimen` | `SettingsHandleDialog` | Controlled handle value | Default, invalid, valid | State wrapper |
| 7, 11 | Single / multi market card | `PhaseMarketCardSpecimen` | `MentionMarketCard` or `CollectionMarketCard` | `phaseMarketFor` → `DETAIL_MARKETS` | Single and multi-outcome | State wrapper |
| 7, 11 | Market detail header | `PhaseMarketHeaderSpecimen` | `MarketDetailHeader` | `phaseMarketFor` → `DETAIL_MARKETS` | Scheduled, live, suspended, closed, resolved | State wrapper |
| 7, 11 | Binary / multi-outcome odds chart | `PhaseMarketChartSpecimen` | `OddsLineChart`, `MultiOddsLineChart` | Contract history from `DETAIL_MARKETS` | Single series and multi-series | State wrapper |
| 7, 11 | Market outcome row | `PhaseMarketContractRowSpecimen` | `MarketContractRow` | Contract from `phaseMarketFor` | Lifecycle states plus selection | State wrapper |
| 7, 11 | Rules and context panel | `PhaseMarketInfoSpecimen` | `MarketInfoPanel` | `phaseMarketFor` | Rules and context tabs | State wrapper |
| 7, 11 | Related market row | `PhaseRelatedMarketSpecimen` | `RelatedMarketRow` | `phaseMarketFor` | Default navigation row | State wrapper |
| 7, 11 | Trade ticket | `PhaseTradeTicketSpecimen` | `TradeTicket` | Contract from `phaseMarketFor` | Empty, selected, logged out, zero stake, changed/unavailable price, suspended, submitting, success | State wrapper |
| 8 | NHL matchup, market, prop/L5, lineups, scoreboard deltas | `leagueDeltaComponents` plus sports wrappers | Same Phase 3 renderers | NHL `specimenGame` from `GAMES`, `TEAM_AVAILABILITY` | NHL records, puck line/totals, hockey metrics, units/injuries, period language | State wrapper |
| 8 | NHL slip states | `SportsSlipSpecimen` | `Slip` | NHL selections from `specimenGame` | Full Phase 3 slip state set with NHL picks | State wrapper |
| 8 | NHL live and settled entry states | `SportsEntryStateSpecimen` | `SportsLiveEntry`, `SportsSettledEntry` | NHL `specimenGame` and result helpers | Live, won, lost, void, recalculated | State wrapper |
| 9 | Portfolio profile follow control | `PhasePortfolioFollowSpecimen` | `PortfolioProfileFollowBar`, `FollowButton` | `personFor("bobcombos")` | Follow, following | State wrapper |
| 9 | Community pick card | `PhaseCommunityPickCardSpecimen` | `CommunityPickCard` | `FOLLOW_FEED`, `BY_ID` | Collapsed, expanded, copied to slip, no reactions | State wrapper |
| 9 | Community feed empty state | `PhaseCommunityEmptySpecimen` | `CommunityFeedEmpty` | Empty-following condition | Recovery action | State wrapper |
| 10 | NBA matchup, market, prop/L5, lineups, scoreboard deltas | `leagueDeltaComponents` plus sports wrappers | Same Phase 3 renderers | NBA `specimenGame` from `GAMES`, `TEAM_AVAILABILITY` | NBA records, spreads/totals, basketball metrics, starters/injuries, quarter language | State wrapper |
| 10 | NBA slip states | `SportsSlipSpecimen` | `Slip` | NBA selections from `specimenGame` | Full Phase 3 slip state set with NBA picks | State wrapper |
| 10 | NBA live and settled entry states | `SportsEntryStateSpecimen` | `SportsLiveEntry`, `SportsSettledEntry` | NBA `specimenGame` and result helpers | Live, won, lost, void, recalculated | State wrapper |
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
