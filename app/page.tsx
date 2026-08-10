"use client";

import { Children, Fragment, createContext, isValidElement, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent as ReactKeyboardEvent, type PointerEvent as ReactPointerEvent, type ReactNode, type RefObject, type SyntheticEvent } from "react";
import { createPortal } from "react-dom";
import CryptoModule from "./crypto/components/CryptoModule.jsx";
import CryptoMarketExperience from "./crypto/full/App.jsx";
import CryptoEntriesList from "./crypto/full/components/EntriesList.jsx";
import CryptoWindowGroup from "./crypto/full/components/WindowGroup.jsx";
import CryptoWindowSummary from "./crypto/full/components/WindowSummary.jsx";
import { ACTIVITY_SEED as CRYPTO_ACTIVITY_SEED } from "./crypto/full/data/chat.js";
import cryptoCaretDown from "./crypto/full/assets/icons/CaretDown.svg";
import cryptoCoinsIcon from "./crypto/full/assets/icons/CoinsBonus.svg";
import cryptoGearIcon from "./crypto/full/assets/icons/GearSix.svg";
import cryptoPlusIcon from "./crypto/full/assets/icons/Plus.svg";
import cryptoAssetUrl from "./crypto/full/utils/assetUrl.js";
import { isFramedComponentReview, readComponentReviewViewport, type ComponentReviewViewport } from "./review-viewport";

type LeagueId = "NFL" | "NBA" | "NHL";
const LEAGUES: LeagueId[] = ["NFL", "NHL", "NBA"];
type ViewId = "games" | "props";
type MarketSection = "all" | "crypto" | "sports" | "mentions" | "more";
type AppPage = "Home" | "Contests" | "Markets" | "Portfolio" | "Settings";
type DetailCategory = "Crypto" | "Mention" | "More";
type TradeSide = "yes" | "no";
type MarketLifecycle = "scheduled" | "live" | "suspended" | "closed" | "resolved";
type TradeTicketState = "ready" | "repricing" | "submitting" | "success" | "price-changed" | "unavailable" | "suspended";
type SportsDemoGameState =
  | "pregame" | "live" | "final" | "delayed" | "suspended" | "rescheduled" | "settlement-pending" | "stat-correction" | "no-contest" | "forfeit" | "postponed" | "canceled"
  | "nhl-power-play" | "nhl-penalties" | "nhl-empty-net" | "nhl-intermission" | "nhl-overtime" | "nhl-playoff-overtime" | "nhl-shootout" | "nhl-final-ot" | "nhl-final-so"
  | "nba-low-shot-clock" | "nba-bonus" | "nba-bonus-both" | "nba-end-quarter" | "nba-end-third" | "nba-halftime" | "nba-overtime" | "nba-double-overtime" | "nba-final-ot" | "nba-final-2ot";

const SPORTS_DEMO_GAME_STATES: Array<{ id: SportsDemoGameState; label: string }> = [
  { id: "pregame", label: "Pregame" },
  { id: "live", label: "Live" },
  { id: "final", label: "Final" },
  { id: "delayed", label: "Delayed" },
  { id: "suspended", label: "Suspended" },
  { id: "rescheduled", label: "Rescheduled" },
  { id: "settlement-pending", label: "Settlement pending" },
  { id: "stat-correction", label: "Stat correction" },
  { id: "no-contest", label: "No contest" },
  { id: "forfeit", label: "Forfeit" },
  { id: "postponed", label: "Postponed" },
  { id: "canceled", label: "Canceled" },
];

const NHL_DEMO_GAME_STATES: Array<{ id: SportsDemoGameState; label: string }> = [
  { id: "pregame", label: "Pregame" },
  { id: "live", label: "Live" },
  { id: "nhl-power-play", label: "Power play" },
  { id: "nhl-penalties", label: "Penalties" },
  { id: "nhl-empty-net", label: "Empty net" },
  { id: "nhl-intermission", label: "Intermission" },
  { id: "nhl-overtime", label: "OT" },
  { id: "nhl-playoff-overtime", label: "Playoff 2OT" },
  { id: "nhl-shootout", label: "Shootout" },
  { id: "final", label: "Final" },
  { id: "nhl-final-ot", label: "Final OT" },
  { id: "nhl-final-so", label: "Final SO" },
  ...SPORTS_DEMO_GAME_STATES.filter(({ id }) => ["delayed", "suspended", "rescheduled", "settlement-pending", "stat-correction", "no-contest", "forfeit", "postponed", "canceled"].includes(id)),
];

const NBA_DEMO_GAME_STATES: Array<{ id: SportsDemoGameState; label: string }> = [
  { id: "pregame", label: "Pregame" },
  { id: "live", label: "Live" },
  { id: "nba-low-shot-clock", label: "Low shot clock" },
  { id: "nba-bonus", label: "Bonus" },
  { id: "nba-bonus-both", label: "Both in bonus" },
  { id: "nba-end-quarter", label: "End quarter" },
  { id: "nba-end-third", label: "End 3rd" },
  { id: "nba-halftime", label: "Halftime" },
  { id: "nba-overtime", label: "OT" },
  { id: "nba-double-overtime", label: "2OT" },
  { id: "final", label: "Final" },
  { id: "nba-final-ot", label: "Final OT" },
  { id: "nba-final-2ot", label: "Final 2OT" },
  ...SPORTS_DEMO_GAME_STATES.filter(({ id }) => ["delayed", "suspended", "rescheduled", "settlement-pending", "stat-correction", "no-contest", "forfeit", "postponed", "canceled"].includes(id)),
];

const sportsDemoStatesForLeague = (league: LeagueId) => league === "NHL" ? NHL_DEMO_GAME_STATES : league === "NBA" ? NBA_DEMO_GAME_STATES : SPORTS_DEMO_GAME_STATES;
const sportsLeagueForPhase = (phase: number): LeagueId => phase === 8 ? "NHL" : phase === 10 ? "NBA" : "NFL";
const NHL_LIVE_STATES: SportsDemoGameState[] = ["live", "nhl-power-play", "nhl-penalties", "nhl-empty-net", "nhl-intermission", "nhl-overtime", "nhl-playoff-overtime", "nhl-shootout"];
const NBA_LIVE_STATES: SportsDemoGameState[] = ["live", "nba-low-shot-clock", "nba-bonus", "nba-bonus-both", "nba-end-quarter", "nba-end-third", "nba-halftime", "nba-overtime", "nba-double-overtime"];
const sportsStateHasLiveScore = (state: SportsDemoGameState) => state === "suspended" || NHL_LIVE_STATES.includes(state) || NBA_LIVE_STATES.includes(state);
const sportsStateHasFinalScore = (state: SportsDemoGameState) => ["final", "settlement-pending", "stat-correction", "forfeit", "nhl-final-ot", "nhl-final-so", "nba-final-ot", "nba-final-2ot"].includes(state);
const sportsStateHasRunningClock = (state: SportsDemoGameState) => sportsStateHasLiveScore(state) && !["suspended", "nhl-intermission", "nba-end-quarter", "nba-end-third", "nba-halftime"].includes(state);
// A delay, postponement, or confirmed reschedule changes when the game starts,
// not the probability history already established for the matchup. Terminal
// states remove it; a postponed chart remains visible as a paused snapshot.
const sportsStateHidesProbability = (state: SportsDemoGameState) => state === "canceled" || state === "no-contest";
const sportsStatePreservesPregameContext = (state: SportsDemoGameState) => state === "pregame" || state === "delayed" || state === "rescheduled";
const sportsStateUsesPregameProbabilityTimeline = (state: SportsDemoGameState) => sportsStatePreservesPregameContext(state) || state === "postponed";
// A drawer row is either a destination or a titled group of them.
type MobileDrawerLink = { label: string; active: boolean; divider?: boolean; onSelect: () => void };
type MobileDrawerRow = MobileDrawerLink | { group: string; items: MobileDrawerLink[] };

// A submitted entry, snapshotted away from the slip that produced it.
type PlacedSportsEntry = { selections: Selection[]; stake: number; multiplier: number; payout: number };
const sportsStateEntryOutcome = (state: SportsDemoGameState): SettledEntryOutcome | undefined => ["final", "forfeit", "nhl-final-ot", "nhl-final-so", "nba-final-ot", "nba-final-2ot"].includes(state) ? "won" : state === "canceled" || state === "no-contest" ? "void" : undefined;
// States where the whistle has gone. Everything else - pregame, and the four
// ways a start can slip - has no stat line yet, so an entry on one cannot show
// a running total.
const SPORTS_UNSTARTED_STATES: SportsDemoGameState[] = ["pregame", "delayed", "postponed", "rescheduled", "canceled"];
const sportsStateStarted = (state: SportsDemoGameState) => !SPORTS_UNSTARTED_STATES.includes(state);
type SportsDemoEntryState = "none" | "placed" | "multiple";
type SportsDemoAuthState = "logged-in" | "logged-out";
type InviteDemoState = "has-invites" | "no-invites";
type SlipDemoState = "normal" | "cannot-combine" | "price-unavailable" | "price-changed" | "suspended" | "repricing";
type PhaseFiveMentionState = "none" | "one" | "overflow";
type MentionDemoCallState = "scheduled" | "live" | "closed" | "resolved";
type MoreDemoMarketState = "scheduled" | "resolved";
type XLinkState = "unlinked" | "linked";
type SlipSpecimenState = "empty" | SlipDemoState | "logged-out" | "zero-stake" | "submitting" | "success";
type DemoSection = "components" | "context" | "slips" | "portfolio" | "entries";
const SLIP_DEMO_STATES: Array<{ id: SlipDemoState; label: string; summary: string }> = [
  { id: "normal", label: "Normal", summary: "Current price is available and the entry can be submitted." },
  { id: "cannot-combine", label: "Cannot combine", summary: "Identifies the conflicting pick and offers remove or replace actions." },
  { id: "price-unavailable", label: "Price unavailable", summary: "Treats missing pricing as temporary and offers retry or alternatives." },
  { id: "price-changed", label: "Price changed", summary: "Shows the updated multiplier and requires acceptance before submission." },
  { id: "suspended", label: "Suspended / locked", summary: "Preserves the affected pick while submission remains unavailable." },
  { id: "repricing", label: "Repricing", summary: "Briefly locks the slip while the complete combo is checked again." },
];

const SLIP_SPECIMEN_STATES: Array<{ id: SlipSpecimenState; label: string }> = [
  { id: "empty", label: "Empty" },
  { id: "normal", label: "Ready" },
  { id: "logged-out", label: "Logged out" },
  { id: "zero-stake", label: "No stake" },
  { id: "cannot-combine", label: "Cannot combine" },
  { id: "price-unavailable", label: "Price unavailable" },
  { id: "price-changed", label: "Price changed" },
  { id: "suspended", label: "Suspended" },
  { id: "repricing", label: "Repricing" },
  { id: "submitting", label: "Submitting" },
  { id: "success", label: "Submitted" },
];

const PHASE_FIVE_MENTION_STATES: Array<{ id: PhaseFiveMentionState; label: string; count: number; summary: string }> = [
  { id: "none", label: "0", count: 0, summary: "No Mention markets are available yet." },
  { id: "one", label: "1", count: 1, summary: "One Mention market is available." },
  // 2+ renders three, so the demo shows the many-markets layout rather than the
  // exact boundary. Two and three never rendered differently — the count is a
  // slice limit — so the extra stop was a step with nothing behind it.
  { id: "overflow", label: "2+", count: 3, summary: "Three Mention markets are available." },
];

const LINKED_X_ACCOUNT = {
  handle: "gambloor",
  avatar: "/assets/avatars/portrait-stylized.png",
};

type DemoPhase = {
  id: number;
  name: string;
  summary: string;
};

type PhaseAnalyticsEvent = {
  name: string;
  trigger: string;
};

type PhaseAnalyticsRecommendation = {
  objective: string;
  events: PhaseAnalyticsEvent[];
  properties: string[];
  successMetrics: string[];
  guardrails: string[];
};

const DEMO_PHASES: DemoPhase[] = [
  { id: 0, name: "Universal foundations", summary: "System tokens, responsive shell rules, accessibility, universal interaction primitives, and shared Slip, My entries, and Portfolio contracts live here." },
  { id: 1, name: "Contest lobby UI refresh (denser UI)", summary: "The existing contest lobby adopts the denser shared cards, filters, and state styling." },
  { id: 2, name: "Referral invite count sidepanel card", summary: "The existing side panel adds a referral invite count that disappears at zero or when unavailable." },
  { id: 3, name: "Earnings mentions", summary: "Earnings-call mention cards, detail, slip, settlement, related markets, and Portfolio states launch together." },
  { id: 4, name: "NFL market launch • Sep 9", summary: "The 2026 NFL regular season starts September 9. NFL discovery, events, slip support, and NFL Portfolio states launch as one vertical slice." },
  { id: 5, name: "Home Lobby", summary: "Home is introduced, becomes the default route, and assembles the core product modules." },
  { id: 6, name: "Market lobby + Recent winners section", summary: "Market-only winner cards launch on Markets and Home before Search and Community Picks." },
  { id: 7, name: "Settings UI refresh (Can pick up whenever)", summary: "The existing settings route adopts the current system and moves X linking higher." },
  { id: 8, name: "NHL market launch • Sep 29", summary: "The 2026–27 NHL regular season starts September 29. NHL discovery, events, slip support, and NHL Portfolio states launch together." },
  { id: 9, name: "Following profiles and community picks (social)", summary: "Public profiles, follow states, social pick cards, and progressive disclosure launch together." },
  { id: 10, name: "NBA market launch • Oct 20 projected", summary: "The 2026–27 NBA regular season is projected to start October 20; the league has not yet confirmed opening night. NBA discovery, events, slip support, and NBA Portfolio states launch together." },
  { id: 11, name: "Novel and culture markets", summary: "General non-sports topics, detail, slip, and Portfolio states launch together." },
  { id: 12, name: "Search foundation", summary: "Search overlay, recent and suggested searches, and results for leagues, markets, contests, and topics launch with keyboard navigation. Selecting a result opens the relevant league markets, a specific market detail, the contest lobby, or a filtered market list for a topic such as Crypto." },
  { id: 13, name: "Advanced search", summary: "Search suggests complete queries as you type. Player searches show every open prop, the next matchup, and injury status. Team searches show the next scheduled game or another relevant game when none is available. Searches such as “passing yards” or “winner” show matching options across every game. People can also be found by name or handle." },
  { id: 14, name: "Popular players", summary: "Home and the Markets lobby add a Popular players section highlighting six player lines with the most action across the open slate." },
  { id: 15, name: "Pick Back Up (Personalized home section)", summary: "Home adds personalized active entries, positions, visits, and return nudges." },
  { id: 16, name: "Final", summary: "Final responsive, accessibility, lifecycle, motion, and regression checks are represented." },
];

function readComponentReviewLocation() {
  if (typeof window === "undefined") {
    return { phase: FINAL_DEMO_PHASE, section: "context" as DemoSection, embedded: false };
  }

  const params = new URLSearchParams(window.location.search);
  const requestedPhase = Number(params.get("phase"));
  const phase = DEMO_PHASES.some((item) => item.id === requestedPhase) ? requestedPhase : FINAL_DEMO_PHASE;
  const requestedSection = params.get("section");
  const section: DemoSection = requestedSection === "components" && phase < FINAL_DEMO_PHASE
    ? "components"
    : requestedSection === "slips" && phase === 0
      ? "slips"
      : requestedSection === "portfolio" && phase === 0
        ? "portfolio"
        : requestedSection === "entries" && phase === 0
          ? "entries"
      : "context";
  return { phase, section, embedded: params.get("embed") === "component-review" };
}

function componentReviewUrl(phase: number, component: number, viewport: ComponentReviewViewport, embedded = false, streaksAuth?: "logged-in" | "logged-out", scoreboardState?: SportsDemoGameState, heroVariant?: "full" | "no-combos" | "one-game", contestCardView?: "single" | "grid", contestVariant?: FeaturedContestCardVariant, componentState?: string) {
  if (typeof window === "undefined") return "";
  const url = new URL(window.location.href);
  url.searchParams.set("phase", String(phase));
  url.searchParams.set("section", "components");
  url.searchParams.set("component", String(component));
  url.searchParams.set("viewport", viewport);
  if (embedded) url.searchParams.set("embed", "component-review");
  else url.searchParams.delete("embed");
  if (streaksAuth) url.searchParams.set("streaksAuth", streaksAuth);
  else url.searchParams.delete("streaksAuth");
  if (scoreboardState) url.searchParams.set("scoreboardState", scoreboardState);
  else url.searchParams.delete("scoreboardState");
  if (heroVariant) url.searchParams.set("heroVariant", heroVariant);
  else url.searchParams.delete("heroVariant");
  if (contestCardView) url.searchParams.set("contestCardView", contestCardView);
  else url.searchParams.delete("contestCardView");
  if (contestVariant) url.searchParams.set("contestVariant", contestVariant);
  else url.searchParams.delete("contestVariant");
  if (componentState) url.searchParams.set("componentState", componentState);
  else url.searchParams.delete("componentState");
  return url.toString();
}

const PHASE_ANALYTICS: Record<number, PhaseAnalyticsRecommendation> = {
  2: {
    objective: "Measure whether the sidepanel referral count drives qualified referral activity.",
    events: [
      { name: "referral_row_impression", trigger: "The positive-count referral row is visible." },
      { name: "referral_dashboard_opened", trigger: "Refer & Earn is opened from the sidepanel." },
      { name: "referral_link_copied", trigger: "The referral link is copied successfully." },
      { name: "referral_invite_shared", trigger: "A share channel is selected." },
      { name: "referral_signup_completed", trigger: "An attributed invitee completes signup." },
    ],
    properties: ["invite_count_bucket", "share_channel", "referrer_id", "auth_state", "viewport"],
    successMetrics: ["Row → dashboard open rate", "Copy or share rate", "Attributed signup conversion", "Qualified signups per referrer"],
    guardrails: ["Copy or share error rate", "Displayed-count mismatch rate", "Duplicate attribution rate"],
  },
  4: {
    objective: "Measure the complete NFL path from matchup discovery through a valid submitted entry.",
    events: [
      { name: "sports_matchup_impression", trigger: "An NFL matchup card is visible." },
      { name: "sports_matchup_opened", trigger: "The NFL matchup or scoreboard is opened." },
      { name: "sports_selection_added", trigger: "A game market or player prop is added to the slip." },
      { name: "sports_more_picks_opened", trigger: "More picks opens a matchup's event page." },
      { name: "sports_slip_submitted", trigger: "The NFL entry is accepted." },
      { name: "sports_slip_error_viewed", trigger: "A provider, price, combination, or suspension state appears." },
    ],
    properties: ["league", "game_id", "game_state", "market_type", "selection_id", "slip_state", "provider", "auth_state", "viewport"],
    successMetrics: ["Matchup card click-through rate", "Matchup → add-to-slip rate", "Slip submit conversion", "Player-prop engagement", "Time to first selection"],
    guardrails: ["Slip error rate by type", "Suspended-selection attempt rate", "Price-change rejection rate", "Scoreboard state mismatch rate"],
  },
  6: {
    objective: "Measure whether recent-winner proof builds useful engagement with markets and people.",
    events: [
      { name: "winner_card_impression", trigger: "A Sports, Mentions, or Crypto winner card is visible." },
      { name: "winner_card_opened", trigger: "A winner card is opened." },
      { name: "winner_profile_opened", trigger: "The winner’s profile is opened." },
      { name: "winner_market_opened", trigger: "A market or pick is opened from the card." },
      { name: "leaderboard_opened", trigger: "View leaderboard is selected." },
    ],
    properties: ["winner_card_type", "market_count", "payout_bucket", "profile_id", "viewport"],
    successMetrics: ["Winner-card engagement rate", "Profile click-through rate", "Market click-through rate", "Leaderboard click-through rate"],
    guardrails: ["Stale or unavailable destination rate", "Payout-data mismatch rate", "Duplicate impression rate"],
  },
  5: {
    objective: "Measure which Home Lobby modules create valuable downstream contest, market, and funding actions.",
    events: [
      { name: "home_module_impression", trigger: "A Home module is at least 50% visible." },
      { name: "home_module_opened", trigger: "A card or destination is opened from Home." },
      { name: "home_parlay_added", trigger: "A featured sports combo is added to the slip." },
      { name: "home_market_selected", trigger: "A crypto or featured-market outcome is selected." },
      { name: "home_deposit_cta_selected", trigger: "The Deposit Match action is selected." },
      { name: "home_referral_cta_selected", trigger: "The Refer & Earn action is selected." },
    ],
    properties: ["module_id", "module_rank", "card_type", "league_or_category", "variant", "personalized", "auth_state", "viewport"],
    successMetrics: ["Module click-through rate by rank", "Home → selection conversion", "Featured-parlay add rate", "Home-assisted submit conversion", "Deposit and referral CTA conversion"],
    guardrails: ["Layout-shift score", "No-feature fallback rate", "Module load failure rate", "Repeated-impression inflation"],
  },
  7: {
    objective: "Measure whether people can understand, update, and recover settings without support.",
    events: [
      { name: "settings_section_viewed", trigger: "A settings section becomes visible." },
      { name: "settings_edit_started", trigger: "A field, switch, or connected-account action is changed." },
      { name: "settings_save_attempted", trigger: "Save or confirm is selected." },
      { name: "settings_save_succeeded", trigger: "The update is confirmed by the system." },
      { name: "settings_save_failed", trigger: "Validation or provider save fails." },
    ],
    properties: ["settings_section", "control_type", "change_type", "validation_state", "provider", "auth_state", "viewport"],
    successMetrics: ["Edit → save completion", "Save success rate", "Median task completion time", "Connected-account completion rate"],
    guardrails: ["Validation error rate", "Provider connection failure rate", "Abandonment after edit", "Never send entered values or other PII"],
  },
  3: {
    objective: "Measure discovery and entry for earnings-call markets.",
    events: [
      { name: "mention_market_impression", trigger: "A mention-market card is visible." },
      { name: "mention_market_opened", trigger: "A mention-market detail is opened." },
      { name: "mention_outcome_selected", trigger: "A term or Yes / No outcome is selected." },
      { name: "mention_entry_submitted", trigger: "The mention-market entry is accepted." },
      { name: "mention_entry_error_viewed", trigger: "Price-change, unavailable, suspended, or validation feedback appears." },
      { name: "mention_lifecycle_viewed", trigger: "A live, closed, or resolved market state is viewed." },
    ],
    properties: ["market_id", "event_type", "event_date", "schedule_density", "term_count", "lifecycle_state", "outcome_id", "slip_state", "resolution_source", "viewport"],
    successMetrics: ["Collection card click-through rate", "Detail → selection rate", "Selection → entry conversion", "Earnings-call market engagement", "Volume per market"],
    guardrails: ["Stale-price rate", "Suspended-market attempt rate", "Unavailable destination rate", "Resolution-rules open rate before submission"],
  },
  8: {
    objective: "Measure NHL adoption and the league-specific differences relative to the NFL foundation.",
    events: [
      { name: "sports_matchup_impression", trigger: "An NHL matchup card is visible." },
      { name: "sports_selection_added", trigger: "A puck line, total, or NHL prop is added." },
      { name: "sports_lineup_viewed", trigger: "Goalie, unit, or injury information is opened." },
      { name: "sports_scoreboard_state_viewed", trigger: "Pregame, live-period, or final NHL state is viewed." },
      { name: "sports_slip_submitted", trigger: "The NHL entry is accepted." },
    ],
    properties: ["league", "game_id", "period", "market_type", "player_metric", "lineup_status", "goalie_status", "slip_state", "viewport"],
    successMetrics: ["NHL discovery → selection rate", "NHL submit conversion vs NFL baseline", "Puck-line / total / prop mix", "Lineup and goalie-info engagement"],
    guardrails: ["Missing goalie or lineup rate", "Period or clock mismatch rate", "Slip error rate by type"],
  },
  9: {
    objective: "Measure whether following people and community picks creates useful repeat participation.",
    events: [
      { name: "profile_viewed", trigger: "Another person’s portfolio profile opens." },
      { name: "profile_follow_toggled", trigger: "Follow or Following is selected." },
      { name: "community_pick_expanded", trigger: "A community pick reveals its full entry." },
      { name: "community_pick_copied", trigger: "A community pick is copied into the slip." },
      { name: "community_reaction_added", trigger: "A reaction is added to a community pick." },
      { name: "community_empty_recovery_selected", trigger: "Find people to follow is selected from the empty state." },
    ],
    properties: ["profile_id", "follow_state", "entry_id", "pick_count", "reaction_type", "auth_state", "viewport"],
    successMetrics: ["Profile view → follow conversion", "Community-card expansion rate", "Copy-to-slip rate", "Copied-entry submit conversion", "7-day follower retention"],
    guardrails: ["Immediate unfollow rate", "Duplicate reaction rate", "Unavailable copied-pick rate", "Never send private profile or entry data"],
  },
  10: {
    objective: "Measure NBA adoption and the league-specific differences relative to the NFL foundation.",
    events: [
      { name: "sports_matchup_impression", trigger: "An NBA matchup card is visible." },
      { name: "sports_selection_added", trigger: "An NBA spread, total, or player prop is added." },
      { name: "sports_lineup_viewed", trigger: "Starter or injury information is opened." },
      { name: "sports_scoreboard_state_viewed", trigger: "Pregame, live-quarter, or final NBA state is viewed." },
      { name: "sports_slip_submitted", trigger: "The NBA entry is accepted." },
    ],
    properties: ["league", "game_id", "quarter", "market_type", "player_metric", "lineup_status", "injury_status", "slip_state", "viewport"],
    successMetrics: ["NBA discovery → selection rate", "NBA submit conversion vs NFL baseline", "Spread / total / prop mix", "Lineup and injury engagement"],
    guardrails: ["Late injury or lineup-staleness rate", "Quarter or score mismatch rate", "Slip error rate by type"],
  },
  11: {
    objective: "Measure discovery and trading across culture, awards, weather, and other novel markets.",
    events: [
      { name: "culture_market_impression", trigger: "A novel or culture market card is visible." },
      { name: "culture_market_opened", trigger: "A market detail is opened." },
      { name: "culture_outcome_selected", trigger: "A binary or multi-outcome option is selected." },
      { name: "culture_trade_submitted", trigger: "The market trade is accepted." },
      { name: "culture_rules_viewed", trigger: "Resolution rules or context are opened." },
      { name: "culture_trade_error_viewed", trigger: "A slip error or lifecycle block appears." },
    ],
    properties: ["market_id", "category", "outcome_count", "lifecycle_state", "outcome_id", "ticket_state", "resolution_source", "viewport"],
    successMetrics: ["Card click-through rate by category", "Detail → selection rate", "Selection → trade conversion", "Multi-outcome engagement", "Repeat category participation"],
    guardrails: ["Ambiguous-resolution support rate", "Rules-view rate before submission", "Suspended or unavailable attempt rate", "Stale-price rate"],
  },
  12: {
    objective: "Measure whether foundational search gets people to a relevant destination quickly and accessibly.",
    events: [
      { name: "search_opened", trigger: "The global search overlay opens." },
      { name: "search_query_submitted", trigger: "A sanitized query intent is submitted." },
      { name: "search_result_impression", trigger: "A result row becomes visible." },
      { name: "search_result_selected", trigger: "A league, market, contest, or topic result is selected." },
      { name: "search_zero_results_viewed", trigger: "No exact matches are returned." },
      { name: "search_keyboard_navigation_used", trigger: "Arrow, Enter, Escape, Home, or End navigation is used." },
    ],
    properties: ["query_intent", "query_length_bucket", "result_type", "result_rank", "result_count", "input_state", "navigation_method", "viewport"],
    successMetrics: ["Search use rate", "Result click-through rate", "Zero-result rate", "Median time to first relevant result", "Keyboard selection success rate"],
    guardrails: ["Search response latency", "Search abandonment rate", "Wrong-destination recovery rate", "Do not send raw query text or PII"],
  },
  13: {
    objective: "Measure whether predictive, player, team, profile, and aggregate search complete high-intent tasks.",
    events: [
      { name: "search_suggestion_accepted", trigger: "A predictive completion is accepted." },
      { name: "player_search_result_selected", trigger: "A player destination is opened." },
      { name: "player_props_viewed", trigger: "Available props for the player are shown." },
      { name: "team_matchup_result_selected", trigger: "A next or recommended matchup is opened." },
      { name: "aggregate_market_result_selected", trigger: "A cross-game market result is selected." },
      { name: "profile_followed_from_search", trigger: "A profile is followed from search." },
    ],
    properties: ["query_intent", "entity_type", "result_rank", "availability_state", "injury_status", "matchup_recovery_type", "market_count", "viewport"],
    successMetrics: ["Suggestion acceptance rate", "Player search → prop selection rate", "Team search → matchup open rate", "Aggregate search → selection rate", "Search-assisted submit conversion"],
    guardrails: ["Injury-status freshness", "No-matchup recovery failure rate", "Stale-result rate", "Do not send raw query text, names, handles, or PII"],
  },
  14: {
    objective: "Measure whether surfacing the most-backed player lines drives prop discovery and slip adds.",
    events: [
      { name: "popular_players_impression", trigger: "The Popular players section is visible." },
      { name: "popular_player_card_impression", trigger: "A player line card is visible." },
      { name: "popular_player_line_selected", trigger: "A player line is added to the slip from the section." },
      { name: "popular_player_opened", trigger: "A card opens the player's full prop list." },
      { name: "popular_players_view_all", trigger: "The section's All player props link is used." },
    ],
    properties: ["surface", "league", "player_id", "metric", "line_rank", "backers_bucket", "auth_state", "viewport"],
    successMetrics: ["Section impression → slip add rate", "Props opened per session from the section", "Share of prop adds sourced here", "Repeat engagement with the section"],
    guardrails: ["Stale or settled line rate", "Suspended line impression rate", "Duplicate line rate across surfaces"],
  },
  15: {
    objective: "Measure whether personalized Pick Back Up cards help people resume valid activity.",
    events: [
      { name: "pickup_module_impression", trigger: "The personalized module is visible." },
      { name: "pickup_card_impression", trigger: "A contest, position, or matchup card is visible." },
      { name: "pickup_card_opened", trigger: "A prior activity destination is reopened." },
      { name: "pickup_action_resumed", trigger: "A selection, contest, or position action resumes." },
      { name: "pickup_submission_completed", trigger: "A resumed flow is completed." },
    ],
    properties: ["pickup_type", "activity_age_bucket", "lifecycle_state", "source_activity", "destination_available", "personalization_rank", "auth_state", "viewport"],
    successMetrics: ["Card open rate by pickup type", "Resume rate", "Resume → completion conversion", "Median time to resume", "7-day repeat participation"],
    guardrails: ["Stale or settled card rate", "Unavailable destination rate", "Duplicate submission rate", "Personalization opt-out rate"],
  },
};

const FINAL_DEMO_PHASE = DEMO_PHASES.at(-1)?.id ?? 15;

function TopicIcon({ topic }: { topic: string }) {
  const normalizedTopic = topic.toLowerCase();
  const maskedIcon = (src: string) => (
    <span
      className="topicIcon topicIcon--mask"
      style={{ WebkitMaskImage: `url(${src})`, maskImage: `url(${src})` }}
      aria-hidden="true"
    />
  );

  if (normalizedTopic.includes("nfl") || normalizedTopic.includes("football")) {
    return maskedIcon("/assets/icons/Football.svg");
  }

  if (normalizedTopic.includes("nba") || normalizedTopic.includes("basketball")) {
    return maskedIcon("/assets/icons/Basketball.svg");
  }

  if (normalizedTopic.includes("nhl") || normalizedTopic.includes("hockey")) {
    return maskedIcon("/assets/icons/Hockey.svg");
  }

  if (normalizedTopic.includes("bitcoin") || normalizedTopic.includes("crypto") || normalizedTopic.includes("ethereum") || normalizedTopic.includes("solana")) {
    return maskedIcon("/assets/icons/BitcoinGlyph.svg");
  }

  if (normalizedTopic.includes("television")) {
    return <img className="topicIcon" src="/assets/icons/Television.svg" alt="" aria-hidden="true" />;
  }

  if (normalizedTopic.includes("weather")) {
    return <img className="topicIcon" src="/assets/icons/CloudSun.svg" alt="" aria-hidden="true" />;
  }

  if (normalizedTopic.includes("film")) {
    return maskedIcon("/assets/icons/longshot-icon-FilmStrip.svg");
  }

  if (normalizedTopic.includes("technology")) {
    return maskedIcon("/assets/icons/longshot-icon-Circuitry.svg");
  }

  if (normalizedTopic.includes("energy")) {
    // Lightning, not CloudLightning: the cloud variant is a weather component
    // and reads as a thunderstorm rather than the energy sector.
    return maskedIcon("/assets/icons/Lightning.svg");
  }

  if (normalizedTopic.includes("industrial")) {
    return maskedIcon("/assets/icons/Gear.svg");
  }

  if (normalizedTopic.includes("politics")) {
    return maskedIcon("/assets/icons/longshot-icon-Bank.svg");
  }

  if (normalizedTopic.includes("culture") || normalizedTopic.includes("music")) {
    return maskedIcon("/assets/icons/longshot-icon-Palette.svg");
  }

  return maskedIcon("/assets/icons/longshot-icon-Star.svg");
}

const CANONICAL_ICON_REVISION = "20260805-3";

function LibraryIcon({ name, className = "", rotate = 0 }: { name: string; className?: string; rotate?: number }) {
  const source = `/assets/icons/longshot-icon-${name}.svg?v=${CANONICAL_ICON_REVISION}`;
  return (
    <span
      className={`libraryIcon${className ? ` ${className}` : ""}`}
      style={{
        WebkitMaskImage: `url(${source})`,
        maskImage: `url(${source})`,
        transform: rotate ? `rotate(${rotate}deg)` : undefined,
      }}
      aria-hidden="true"
    />
  );
}

/* Below 600px the market-type switcher and the prop-surface switcher each take a
   full row, and two stacked segmented controls read as one four-part set — the
   prop surface stops looking like a treatment and starts looking like two more
   filters. So on a phone it collapses to a single icon that switches, sitting on
   the switcher's row rather than opening another one.
   The glyph names the destination surface: FadersHorizontal opens Milestones;
   ArrowsDownUp opens the higher/lower treatment. The accessible label follows
   the same destination, while aria-pressed continues to expose whether the
   higher/lower surface is active. It renders in the segmented control's place,
   so only one of the two is ever in the a11y tree. */
function PropSurfaceIconToggle({ altView, onChange }: { altView: AltView; onChange: (view: AltView) => void }) {
  const twoSided = altView === "twoSided";
  const label = twoSided ? "Show milestone props" : "Show over/under props";
  const icon = twoSided ? "FadersHorizontal" : "ArrowsDownUp";
  const iconClassName = twoSided
    ? "propSurfaceIconToggle__glyph--milestones"
    : "propSurfaceIconToggle__glyph--higherLower";
  return (
    <button
      type="button"
      className="propSurfaceIconToggle"
      aria-pressed={twoSided}
      aria-label={label}
      title={label}
      onClick={() => onChange(twoSided ? "milestones" : "twoSided")}
    >
      <LibraryIcon name={icon} className={iconClassName} />
    </button>
  );
}

function GiftIcon({ className = "" }: { className?: string }) {
  return <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 10h16v10H4V10Zm-1-4h18v4H3V6Zm9 0v14M12 6H8.75A2.25 2.25 0 1 1 11 3.75V6Zm0 0h3.25A2.25 2.25 0 1 0 13 3.75V6Z" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}

function SharePageMenu({ title, className = "" }: { title: string; className?: string }) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const closeOnOutsidePress = (event: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) setOpen(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", closeOnOutsidePress);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsidePress);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [open]);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      window.setTimeout(() => {
        setCopied(false);
        setOpen(false);
      }, 900);
    } catch {
      setOpen(false);
    }
  };

  const shareOnX = () => {
    const text = encodeURIComponent(`${title} on Longshot`);
    const url = encodeURIComponent(window.location.href);
    window.open(`https://x.com/intent/tweet?text=${text}&url=${url}`, "_blank", "noopener,noreferrer");
    setOpen(false);
  };

  return (
    <div className={`sharePageMenu ${className}`.trim()} ref={rootRef}>
      <button className="sharePageTrigger" type="button" aria-label="Share this market" aria-expanded={open} aria-haspopup="menu" onClick={() => setOpen((value) => !value)}>
        <img src="/assets/icons/ShareFat.svg" alt="" />
      </button>
      {open && (
        <div className="sharePagePopover" role="menu" aria-label="Share page">
          <button type="button" role="menuitem" onClick={copyLink}>
            <img src="/assets/icons/Link.svg" alt="" />
            <span>{copied ? "Copied" : "Copy link"}</span>
          </button>
          <span className="sharePageDivider" aria-hidden="true" />
          <button type="button" role="menuitem" onClick={shareOnX}>
            <img src="/assets/icons/XLogo.svg" alt="" />
            <span>Share on X</span>
          </button>
          <span className="srOnly" aria-live="polite">{copied ? "Link copied" : ""}</span>
        </div>
      )}
    </div>
  );
}

type Team = {
  /* The registry key, which is not always the abbreviation: the Cowboys and the
     Stars both display "DAL", and the Broncos and the Nuggets both display
     "DEN". Anything matching a selection to a team must compare keys; anything
     rendering a badge uses abbr. */
  key: string;
  abbr: string;
  city: string;
  name: string;
  record: string;
  color: string;
  chartColor: string;
  ink: string;
};

type Selection = {
  id: string;
  gameId: string;
  league: LeagueId;
  group: string;
  label: string;
  detail: string;
  multiplier: number;
  team?: string;
  suspended?: boolean;
  blockedWith?: string[];
};

type Game = {
  id: string;
  league: LeagueId;
  day: string;
  time: string;
  coverage: string;
  away: Team;
  home: Team;
  selections: Selection[];
  props: Selection[];
};

// "Wednesday, Oct 21" → "Wed, Oct 21"
function shortDay(day: string) {
  return day.replace(/^(Sun|Mon|Tues|Wednes|Thurs|Fri|Satur)day/, (match) => match.slice(0, 3));
}

// "12:00 PM CT" → "12pm"; "3:25 PM CT" → "3:25pm". Drops a zero minute and the
// zone for compact labels. The event header keeps the full string, where the
// timezone is worth the space.
function shortTime(time: string) {
  const match = time.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)/i);
  if (!match) return time;
  const [, hour, minutes, period] = match;
  return `${hour}${minutes === "00" ? "" : `:${minutes}`}${period.toLowerCase()}`;
}

function gameScheduleLabel(day: string, time: string) {
  // shortTime already drops a :00, which the local lowercasing this used to do
  // did not - kickoffs on the hour read "12:00pm" here and "12pm" everywhere else.
  const displayTime = shortTime(time);
  return isSameDayEvent(day) ? displayTime : `${shortDay(day)} • ${displayTime}`;
}

function isSameDayEvent(day: string) {
  const today = new Date();
  const gameDate = new Date(`${day}, ${today.getFullYear()} 12:00:00`);
  return !Number.isNaN(gameDate.getTime())
    && gameDate.getMonth() === today.getMonth()
    && gameDate.getDate() === today.getDate();
}

// Every condition the fixtures use maps to an Icon Library weather glyph, so the
// word is replaced by its mark rather than dropping to bare text. Non-weather
// conditions (Dome) have no glyph and stay as written.
const COVERAGE_WEATHER_ICONS: Record<string, string> = {
  Clear: "clear",
  "Light wind": "wind",
  Windy: "wind",
  Overcast: "cloud",
  Rain: "rain",
  Snow: "snow",
  Thunderstorms: "storm",
};

function CoverageMeta({ coverage }: { coverage: string }) {
  const parts = coverage.split(" • ");
  const weather = parts.at(-1);
  const weatherIcon = weather ? COVERAGE_WEATHER_ICONS[weather] ?? null : null;
  const visibleParts = weatherIcon ? parts.slice(0, -1) : parts;

  // The weather icon sits before the temperature so the line's right edge stays
  // flush with the schedule metadata above it.
  return (
    <span className="coverageMeta" aria-label={coverage}>
      {visibleParts.map((part, index) => (
        <Fragment key={`${coverage}-${part}`}>
          {index > 0 && <span className="coverageMeta__separator" aria-hidden="true">•</span>}
          {weatherIcon && index === visibleParts.length - 1 && <span className={`coverageMeta__icon coverageMeta__icon--${weatherIcon}`} aria-hidden="true" />}
          <span>{part}</span>
        </Fragment>
      ))}
    </span>
  );
}

type Prebuilt = {
  id: string;
  title: string;
  reason: string;
  evidence: string[];
  gameId: string;
  legIds: string[];
  popular: string;
};

type BinaryContract = {
  id: string;
  label: string;
  chance: number;
  yes: number;
  no: number;
  volume: string;
};

type DetailMarket = {
  id: string;
  category: DetailCategory;
  topic: string;
  tag?: string;
  title: string;
  description: string;
  // General events do not always have a knowable real-world time. Omit this
  // instead of presenting a market deadline as if it were an event schedule.
  closes?: string;
  // Completed earnings-call headers replace prospective framing with the
  // factual call date and total duration.
  callDate?: string;
  callDuration?: string;
  // Non-Mention resolved reviews replace the prospective deadline with the
  // date the declared source confirmed the final market fact.
  resolvedDate?: string;
  // Sortable instant behind the `closes` display string, with an explicit
  // offset so markets in different zones still order correctly.
  closesAt?: string;
  volume: string;
  identity?: { symbol: string; name: string; color: string; logo?: string };
  image?: { src: string; alt: string };
  contracts: BinaryContract[];
  /* The phase this market becomes available. Phase 3 launches earnings calls
     only, so the wider mention inventory waits for the phase that broadens the
     category. Absent means "available wherever its category is". */
  minPhase?: number;
  rules: string[];
  context: string;
  /* Company-resolved earnings markets name their own investor-relations source,
     so this is free text rather than the original Polymarket/Longshot pair. */
  resolutionSource: string;
  lifecycle?: MarketLifecycle;
};

type TradeSelection = {
  marketId: string;
  contractId: string;
  side: TradeSide;
};

type MentionPhraseResult = "Mentioned" | "Not mentioned" | "Under review" | "Pending certification";

type MarketEntry = {
  id: string;
  marketId: string;
  category: "Mention" | "More";
  selections: TradeSelection[];
  stake: number;
  /* Closed calls can retain verified phrase facts while one phrase remains
     ambiguous. An omitted map means the whole transcript/source is awaiting
     certification, not that every individual phrase was independently unclear. */
  mentionPhraseResults?: Partial<Record<string, MentionPhraseResult>>;
};

/** Seeded entries for the demo controls. Reviewing the live entry rail should
    not require submitting an entry before the call starts — by then the market
    has locked and there is no way back. */
function demoMentionEntries(market: DetailMarket, state: SportsDemoEntryState): MarketEntry[] {
  if (state === "none") return [];
  const [first, second, third] = market.contracts;
  const entry = (id: string, contracts: BinaryContract[], stake: number): MarketEntry => {
    const selectedContracts = contracts.filter(Boolean);
    return {
      id: `${market.id}-demo-${id}`,
      marketId: market.id,
      category: "Mention",
      selections: selectedContracts.map((contract) => ({ marketId: market.id, contractId: contract.id, side: "yes" as TradeSide })),
      stake,
      mentionPhraseResults: Object.fromEntries(selectedContracts.map((contract, index) => [
        contract.id,
        index === selectedContracts.length - 1 ? "Under review" : mentionPhraseFact(contract),
      ])),
    };
  };
  if (state === "placed") return [entry("single", [first], 25)];
  return [entry("single", [first], 25), entry("combo", [second, third], 10)];
}

function nextTradeSelections(current: TradeSelection[], next: TradeSelection) {
  const existing = current.find((selection) => selection.marketId === next.marketId && selection.contractId === next.contractId);
  if (existing?.side === next.side) return current.filter((selection) => selection !== existing);
  if (existing) return current.map((selection) => selection === existing ? next : selection);
  return [...current, next];
}

type SearchResult = {
  id: string;
  kind: "League" | "Player" | "Profile" | "Market" | "Contest" | "Topic";
  title: string;
  meta: string;
  keywords: string;
  destination?: string;
  player?: { name: string; team: string };
  profile?: {
    name: string;
    handle: string;
    avatar: string;
    joined: string;
  };
};

type TeamSearchResultContext = "scheduled" | "recommended";

function teamSearchResultForGame(game: Game, context: TeamSearchResultContext, teamAbbr?: string): SearchResult {
  const recommended = context === "recommended";
  return {
    id: recommended ? `search-alternative-${game.id}` : `search-team-${teamAbbr?.toLowerCase() ?? "matchup"}-${game.id}`,
    kind: "Market",
    title: `${game.away.city} at ${game.home.city}`,
    meta: recommended
      ? `${game.league} • Recommended game • ${shortDay(game.day)}, ${game.time}`
      : `${game.league} • ${shortDay(game.day)}, ${game.time}`,
    keywords: recommended
      ? "recommended alternative game"
      : `${game.away.city} ${game.away.name} ${game.home.city} ${game.home.name} ${game.league}`,
    destination: `sports-${game.id}`,
  };
}

function playerSearchResultFor(target: { name: string; team: string }, games = GAMES): SearchResult {
  const { team, status, availabilityDetail, availableOptionCount } = playerSearchData(target, games);
  return {
    id: `search-player-${target.team.toLowerCase()}-${target.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
    kind: "Player",
    title: target.name,
    meta: `${team.abbr} ${team.name} • ${status}${availabilityDetail !== "No injury designation" ? ` • ${availabilityDetail}` : ""} • ${availableOptionCount} available ${availableOptionCount === 1 ? "option" : "options"}`,
    keywords: `${target.name} ${team.city} ${team.name} ${team.abbr} player props injury status next matchup`,
    player: target,
  };
}

type AggregateSearchDefinition = {
  id: string;
  label: string;
  aliases: string[];
  group?: string;
  metric?: string;
};

const AGGREGATE_SEARCH_DEFINITIONS: AggregateSearchDefinition[] = [
  { id: "winner", label: "Winner", aliases: ["winner", "winning team", "match winner"], group: "moneyline" },
  { id: "moneyline", label: "Moneyline", aliases: ["moneyline", "money line"], group: "moneyline" },
  { id: "spread", label: "Spread", aliases: ["spread", "point spread", "puck line"], group: "spread" },
  { id: "game-total", label: "Game total", aliases: ["game total", "total", "over under", "over/under"], group: "total" },
  { id: "passing-yards", label: "Passing yards", aliases: ["passing yards", "pass yards", "quarterback yards"], metric: "Passing yards" },
  { id: "rushing-yards", label: "Rushing yards", aliases: ["rushing yards", "rush yards"], metric: "Rushing yards" },
  { id: "receiving-yards", label: "Receiving yards", aliases: ["receiving yards", "receiver yards"], metric: "Receiving yards" },
  { id: "passing-touchdowns", label: "Passing touchdowns", aliases: ["passing touchdowns", "passing tds", "pass tds"], metric: "Passing touchdowns" },
  { id: "receptions", label: "Receptions", aliases: ["receptions", "catches"], metric: "Receptions" },
  { id: "points", label: "Points", aliases: ["points", "player points"], metric: "Points" },
  { id: "assists", label: "Assists", aliases: ["assists", "player assists"], metric: "Assists" },
  { id: "rebounds", label: "Rebounds", aliases: ["rebounds", "player rebounds"], metric: "Rebounds" },
  { id: "made-threes", label: "Made threes", aliases: ["made threes", "three pointers", "3 pointers", "threes"], metric: "Made threes" },
  { id: "blocks", label: "Blocks", aliases: ["blocks", "player blocks"], metric: "Blocks" },
  { id: "shots", label: "Shots", aliases: ["shots", "shots on goal"], metric: "Shots" },
  { id: "saves", label: "Saves", aliases: ["saves", "goalie saves"], metric: "Saves" },
  { id: "anytime-touchdown", label: "Anytime touchdown", aliases: ["anytime touchdown", "anytime touchdown scorer", "touchdown scorer", "to score a touchdown"], metric: "Anytime touchdown" },
  { id: "anytime-goal", label: "Anytime goal", aliases: ["anytime goal", "anytime goalscorer", "goal scorer", "to score a goal"], metric: "Anytime goal" },
];

function aggregateSearchPredictionsFor(query: string) {
  const normalized = query.trim().toLowerCase();
  if (normalized.length < 1) return [];
  return AGGREGATE_SEARCH_DEFINITIONS.filter((definition) =>
    [definition.label, ...definition.aliases].some((term) => term.toLowerCase().startsWith(normalized)),
  ).slice(0, 4);
}

function exactAggregateSearchFor(query: string) {
  const normalized = query.trim().toLowerCase();
  return AGGREGATE_SEARCH_DEFINITIONS.find((definition) =>
    [definition.label, ...definition.aliases].some((term) => term.toLowerCase() === normalized),
  );
}

function aggregateSelectionsForGame(game: Game, definition: AggregateSearchDefinition) {
  const selections = definition.group ? game.selections : game.props;
  return selections.filter((selection) => {
    if (selection.suspended) return false;
    if (definition.group) return selection.group === definition.group;
    return playerMetric(selection).label === definition.metric;
  });
}

function aggregateSearchOptionCount(definition: AggregateSearchDefinition) {
  return GAMES.reduce((count, game) => {
    const selections = aggregateSelectionsForGame(game, definition);
    if (definition.group) return count + selections.length;
    return count + selections.reduce((total, selection) => total + propMilestones(selection).filter((milestone) => !milestone.suspended).length, 0);
  }, 0);
}

type MixedMarket = {
  id: string;
  category: "Sports" | "Crypto" | "Mention" | "More" | "Culture" | "Weather";
  topic: string;
  title: string;
  meta: string;
  left: { label: string; odds: string };
  right: { label: string; odds: string };
  image: string;
  imageAlt: string;
  selectionChips?: string[];
  remainingSelections?: number;
};

const GLOBAL_SEARCH_RESULTS: SearchResult[] = [
  { id: "search-buf-kc", kind: "Market", title: "Buffalo at Kansas City", meta: "NFL • Sunday, 7:20 PM CT", keywords: "bills chiefs buffalo kansas city nfl matchup game event", destination: "sports-kc-buf" },
  { id: "search-sf-phi", kind: "Market", title: "San Francisco at Philadelphia", meta: "NFL • Sunday, 3:25 PM CT", keywords: "49ers eagles san francisco philadelphia nfl matchup game event", destination: "sports-sf-phi" },
  { id: "search-okc-bos", kind: "Market", title: "Oklahoma City at Boston", meta: "NBA • Sunday, 7:30 PM CT", keywords: "thunder celtics oklahoma city boston nba matchup game event", destination: "sports-okc-bos" },
  { id: "search-edm-col", kind: "Market", title: "Edmonton at Colorado", meta: "NHL • Saturday, 8:00 PM CT", keywords: "oilers avalanche edmonton colorado nhl hockey matchup game event", destination: "sports-edm-col" },
  { id: "search-rushing-yards", kind: "Market", title: "Rushing yards", meta: "Buffalo at Kansas City • Player props", keywords: "rushing yards rush josh allen james cook 49.5 64.5 nfl stat stats discrete value player prop", destination: "sports-kc-buf" },
  { id: "search-passing-yards", kind: "Market", title: "Passing yards", meta: "Buffalo at Kansas City • Player props", keywords: "passing yards pass patrick mahomes josh allen 275.5 nfl stat stats discrete value player prop", destination: "sports-kc-buf" },
  { id: "search-btc", kind: "Market", title: "What price will Bitcoin hit in June?", meta: "Crypto • Five price targets", keywords: "bitcoin btc crypto price june", destination: "crypto-btc-targets" },
  { id: "search-btc-price", kind: "Market", title: "BTC price", meta: "What price will Bitcoin hit in June? • Crypto", keywords: "bitcoin btc price 60000 65000 70000 75000 80000 stat stats discrete value target", destination: "crypto-btc-targets" },
  { id: "search-inflation", kind: "Market", title: "Will “inflation” be said 10 or more times?", meta: "Mentions • Fed press conference", keywords: "inflation fed mention press conference", destination: "mention-fed-inflation" },
  { id: "search-ai-mentions", kind: "Market", title: "Nebius earnings-call mentions", meta: "Nebius Q2 2026 • Aug 12 • 8am", keywords: "nebius cash gigawatt meta nvidia mentioned mentions earnings call stat stats discrete value", destination: "mention-earnings-words" },
  { id: "search-bieber-baby", kind: "Market", title: "Will Justin Bieber’s next child be a boy?", meta: "Culture • Resolves on confirmed birth", keywords: "culture justin hailey bieber baby child boy birth yes no", destination: "more-bieber-baby" },
  { id: "search-awards-winners", kind: "Market", title: "Which films will win an award?", meta: "Culture • Film • Eight outcomes", keywords: "culture film films movie movies award awards winners north star afterlight", destination: "more-awards-winners" },
  { id: "search-bob", kind: "Profile", title: "Bob Combos", meta: "@bobcombos • NFL and NBA", keywords: "bob bobby profile user bobcombos sports nfl nba", profile: { name: "Bob Combos", handle: "bobcombos", avatar: "/assets/avatars/portrait-stylized.png", joined: "Joined Feb 2026" } },
  { id: "search-fourth", kind: "Profile", title: "Fourth and Long", meta: "@fourthandlong", keywords: "profile user fourthandlong football nfl", profile: { name: "Fourth and Long", handle: "fourthandlong", avatar: "/assets/avatars/portrait-duotone.png", joined: "Joined Mar 2026" } },
  { id: "search-linewatcher", kind: "Profile", title: "Line Watcher", meta: "@linewatcher • Sports and crypto", keywords: "profile user linewatcher sports crypto", profile: { name: "Line Watcher", handle: "linewatcher", avatar: "/assets/avatars/portrait-silhouette.png", joined: "Joined Jan 2026" } },
  { id: "search-combopapi", kind: "Profile", title: "Combo Papi", meta: "@combopapi • NBA specialist", keywords: "profile user combo papi basketball nba", profile: { name: "Combo Papi", handle: "combopapi", avatar: "/assets/avatars/crypto-frog.png", joined: "Joined Apr 2026" } },
  { id: "search-phoguy", kind: "Profile", title: "pho_guy", meta: "@pho_guy", keywords: "profile user pho guy phoguy", profile: { name: "pho_guy", handle: "pho_guy", avatar: "/assets/avatars/pho-guy.png", joined: "Joined May 2026" } },
  { id: "search-streaks", kind: "Contest", title: "Streaks", meta: "Make a pick. Keep it going.", keywords: "contest streaks picks" },
  { id: "search-daily-btc", kind: "Contest", title: "Daily BTC", meta: "Bitcoin price contest", keywords: "contest daily bitcoin btc" },
  { id: "search-survivor", kind: "Contest", title: "Survivor", meta: "Pick one team each week", keywords: "contest survivor football nfl" },
  { id: "search-roster", kind: "Contest", title: "Roster", meta: "Build a lineup and compete", keywords: "contest roster fantasy players" },
  { id: "search-nfl", kind: "League", title: "NFL", meta: "Football in Markets", keywords: "league topic football nfl sports markets", destination: "topic-nfl" },
  { id: "search-nba", kind: "League", title: "NBA", meta: "Basketball in Markets", keywords: "league topic basketball nba sports markets", destination: "topic-nba" },
  { id: "search-nhl", kind: "League", title: "NHL", meta: "Hockey in Markets", keywords: "league topic hockey nhl sports markets", destination: "topic-nhl" },
  { id: "search-crypto", kind: "Topic", title: "Crypto", meta: "Bitcoin, Ethereum, and Solana", keywords: "topic bitcoin ethereum solana crypto", destination: "topic-crypto" },
];

const SEARCH_KIND_ORDER: SearchResult["kind"][] = ["Player", "League", "Market", "Contest", "Profile", "Topic"];
const SEARCH_KIND_LABEL: Record<SearchResult["kind"], string> = {
  Player: "Players",
  League: "Leagues",
  Market: "Markets",
  Contest: "Contests",
  Profile: "Profiles",
  Topic: "Topics",
};

const SEARCH_CONTEST_ASSET: Partial<Record<SearchResult["id"], string>> = {
  "search-streaks": "/assets/home/streaks-trophy.svg",
  "search-daily-btc": "/portfolio/assets/figma/topic-btcguess.png",
  "search-survivor": "/assets/contests/badge-survivor-holo.png",
  "search-roster": "/assets/home/featured-contests/badge-roster-nba.png",
};

function searchResultIcon(result: SearchResult) {
  if (result.profile) return result.profile.avatar;
  const contestAsset = SEARCH_CONTEST_ASSET[result.id];
  if (contestAsset) return contestAsset;
  const searchableCopy = `${result.title} ${result.meta} ${result.keywords}`;
  if (/\b(nfl|football|bills|chiefs|eagles|49ers|rushing|passing)\b/i.test(searchableCopy)) return "/assets/icons/Football.svg";
  if (/\b(nba|basketball|celtics|thunder|roster)\b/i.test(searchableCopy)) return "/assets/icons/Basketball.svg";
  if (/\b(nhl|hockey|oilers|avalanche)\b/i.test(searchableCopy)) return "/assets/icons/Hockey.svg";
  if (/\b(crypto|bitcoin|ethereum|solana|btc)\b/i.test(searchableCopy)) return "/assets/icons/BitcoinGlyph.svg";
  if (result.kind === "Contest") throw new Error(`Contest result ${result.id} is missing its canonical badge asset`);
  if (result.kind === "Market") return "/assets/icons/ChartBar.svg";
  if (result.kind === "Topic") return "/assets/icons/ChartBar.svg";
  return "/assets/icons/MagnifyingGlass.svg";
}

function SearchOption({ result, onSelect, className = "", following, onToggleFollow, selected = false }: { result: SearchResult; onSelect: (result: SearchResult) => void; className?: string; following?: string[]; onToggleFollow?: (handle: string) => void; selected?: boolean }) {
  const classes = ["globalSearchOption", result.kind === "Profile" ? "globalSearchProfileOption" : "", selected ? "globalSearchOption--active" : "", className].filter(Boolean).join(" ");
  const resultIcon = searchResultIcon(result);
  // Profile rows get a Follow control in place of the kind label. The row
  // becomes a div (option semantics preserved) so the Follow button isn't
  // nested inside the row button.
  if (result.kind === "Profile" && result.profile && following && onToggleFollow) {
    const handle = result.profile.handle;
    return (
      <div
        className={classes}
        role="option"
        aria-selected={selected}
        tabIndex={0}
        onMouseDown={(event) => event.preventDefault()}
        onClick={() => onSelect(result)}
        onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); onSelect(result); } }}
      >
        <img className="searchResultAvatar" src={result.profile.avatar} alt="" />
        <span className="globalSearchOption__copy"><strong>{result.title}</strong><small>{result.meta}</small></span>
        <FollowButton handle={handle} following={following.includes(handle)} onToggle={onToggleFollow} size="sm" />
      </div>
    );
  }
  return (
    <button className={classes} role="option" aria-selected={selected} onMouseDown={(event) => event.preventDefault()} onClick={() => onSelect(result)}>
      {result.profile && resultIcon ? (
        <img className="searchResultAvatar" src={resultIcon} alt="" />
      ) : resultIcon ? (
        <span className="searchResultGlyph" style={{ WebkitMaskImage: `url(${resultIcon})`, maskImage: `url(${resultIcon})` }} aria-hidden="true" />
      ) : (
        <span className="searchResultGlyph"><TopicIcon topic={result.title} /></span>
      )}
      <span className="globalSearchOption__copy"><strong>{result.title}</strong>{result.kind !== "League" && <small>{result.meta}</small>}</span>
    </button>
  );
}

function AggregateSearchOption({ definition, onSelect }: { definition: AggregateSearchDefinition; onSelect: (definition: AggregateSearchDefinition) => void }) {
  const optionCount = aggregateSearchOptionCount(definition);
  const matchupCount = GAMES.filter((game) => aggregateSelectionsForGame(game, definition).length > 0).length;
  return (
    <button className="globalSearchOption globalSearchAggregateOption" role="option" aria-selected="false" onMouseDown={(event) => event.preventDefault()} onClick={() => onSelect(definition)}>
      <span className="searchResultGlyph" style={{ WebkitMaskImage: "url(/assets/icons/ChartBar.svg)", maskImage: "url(/assets/icons/ChartBar.svg)" }} aria-hidden="true" />
      <span className="globalSearchOption__copy"><strong>{definition.label}</strong><small>{optionCount} available options across {matchupCount} {matchupCount === 1 ? "matchup" : "matchups"}</small></span>
      <span className="globalSearchOption__kind">View all</span>
    </button>
  );
}

function GlobalSearchField({ inputRef, value, typeaheadSuffix, typeaheadLabel, open, onOpen, onChange, onClose, onSubmit }: { inputRef?: RefObject<HTMLInputElement | null>; value: string; typeaheadSuffix?: string; typeaheadLabel?: string; open: boolean; onOpen: () => void; onChange: (value: string) => void; onClose: () => void; onSubmit: () => void }) {
  return (
    <div className="globalSearchField">
      <img className="searchGlyph" src="/assets/icons/MagnifyingGlass.svg" alt="" />
      <span className="globalSearchInputWrap">
        {typeaheadSuffix && <span className="globalSearchTypeahead" aria-hidden="true"><span>{value}</span>{typeaheadSuffix}</span>}
        <input ref={inputRef} type="search" value={value} placeholder="Search Longshot" aria-label="Search leagues, matchups, stats, markets, contests, profiles, and topics" onFocus={onOpen} onChange={(event) => { onChange(event.target.value); onOpen(); }} onKeyDown={(event) => {
          if ((event.key === "Tab" || event.key === "ArrowRight") && typeaheadSuffix && typeaheadLabel) {
            if (event.key === "ArrowRight" && event.currentTarget.selectionStart !== value.length) return;
            event.preventDefault();
            onChange(typeaheadLabel);
            return;
          }
          if (event.key === "Enter") { event.preventDefault(); onSubmit(); }
        }} />
      </span>
      {open && <button type="button" className="globalSearchClose" aria-label="Close search" onClick={onClose}><LibraryIcon name="X" /></button>}
    </div>
  );
}

function GlobalSearchEmptyState() {
  return <div className="globalSearchNoResults" role="status"><strong>Nothing exact found</strong><span>Try another search or pick up with one of these suggestions.</span></div>;
}

function GlobalSearchNotice({ title, body }: { title: string; body: string }) {
  return <div className="globalSearchNotice" role="status"><strong>{title}</strong><span>{body}</span></div>;
}

const QUICK_SEARCH_RESULTS = ["search-nfl", "search-crypto", "search-streaks", "search-buf-kc", "search-fourth"]
  .map((id) => GLOBAL_SEARCH_RESULTS.find((result) => result.id === id))
  .filter((result): result is SearchResult => Boolean(result));
const RECENT_SEARCH_STORAGE_KEY = "longshot:recent-searches";
const MAX_RECENT_SEARCHES = 4;

function readRecentSearchIds() {
  if (typeof window === "undefined") return [];
  try {
    const storedIds = JSON.parse(window.localStorage.getItem(RECENT_SEARCH_STORAGE_KEY) ?? "[]");
    if (!Array.isArray(storedIds)) return [];
    return storedIds
      .filter((id): id is string => typeof id === "string" && GLOBAL_SEARCH_RESULTS.some((result) => result.id === id))
      .slice(0, MAX_RECENT_SEARCHES);
  } catch {
    return [];
  }
}

const CRYPTO_ASSETS = [
  { id: "btc", symbol: "BTC", name: "Bitcoin", color: "#ffac00", price: "$68,420", change: "+2.4%", up: 1.76, down: 2.08 },
  { id: "eth", symbol: "ETH", name: "Ethereum", color: "#00c5ff", price: "$3,842", change: "+1.7%", up: 1.82, down: 1.99 },
  { id: "sol", symbol: "SOL", name: "Solana", color: "#c248ff", price: "$184.20", change: "−0.6%", up: 2.04, down: 1.78 },
];

const MIXED_MARKETS: MixedMarket[] = [
  { id: "sports-kc-buf", category: "Sports", topic: "NFL", title: "Buffalo at Kansas City", meta: "Sunday • 7:20 PM CT", left: { label: "Chiefs", odds: "1.67x" }, right: { label: "Bills", odds: "2.16x" }, image: "/assets/markets/football-stadium-unsplash.jpg", imageAlt: "Football stadium under the lights" },
  { id: "mention-fed-inflation", category: "Mention", topic: "Politics", title: "Will “inflation” be said 10 or more times?", meta: "Fed press conference", left: { label: "Yes", odds: "1.86x" }, right: { label: "No", odds: "1.92x" }, image: "/assets/markets/mention-fed-unsplash.jpg", imageAlt: "Microphone ready for a press conference", selectionChips: ["10 or more mentions"] },
  { id: "crypto-btc-targets", category: "Crypto", topic: "Bitcoin", title: "What price will Bitcoin hit in June?", meta: "Five price targets", left: { label: "Above $70K", odds: "2.04x" }, right: { label: "Above $80K", odds: "5.56x" }, image: "/assets/markets/bitcoin-unsplash.jpg", imageAlt: "Gold Bitcoin coin on a dark surface" },
  { id: "more-bieber-baby", category: "More", topic: "Culture", title: "Will Justin Bieber’s next child be a boy?", meta: "Resolves on confirmed birth", left: { label: "Yes", odds: "1.74x" }, right: { label: "No", odds: "2.06x" }, image: "/assets/markets/baby-clothes-unsplash.jpg", imageAlt: "Baby clothes and shoes arranged on a blanket" },
  { id: "mention-earnings-words", category: "Mention", topic: "Technology", title: "What will Nebius say during its Q2 earnings call?", meta: "Nebius Q2 2026 • Aug 12 • 8am", left: { label: "Cash", odds: "1.09x" }, right: { label: "Gigawatt", odds: "1.10x" }, image: "/assets/markets/mention-tech-unsplash.jpg", imageAlt: "Team joining a business video conference", selectionChips: ["Cash", "Gigawatt", "Meta"], remainingSelections: 5 },
  { id: "more-ai-model-release", category: "More", topic: "Technology", title: "Will a new flagship AI model launch before October?", meta: "Product launch • Sep 30", left: { label: "Yes", odds: "1.68x" }, right: { label: "No", odds: "2.14x" }, image: "/assets/markets/mention-tech-unsplash.jpg", imageAlt: "Technology team collaborating around computers" },
  { id: "more-awards-winners", category: "Culture", topic: "Film", title: "Which films will win an award?", meta: "Eight films in the running", left: { label: "North Star", odds: "1.72x" }, right: { label: "Afterlight", odds: "1.90x" }, image: "/assets/markets/cinema-unsplash.jpg", imageAlt: "Empty cinema with rows of red seats" },
];

const DETAIL_MARKETS: DetailMarket[] = [
  {
    id: "crypto-btc-targets",
    category: "Crypto",
    topic: "Bitcoin",
    title: "What price will Bitcoin hit in June?",
    description: "Five price targets. Which ones will Bitcoin reach before June ends?",
    closes: "Jun 30 • 11:59 PM CT",
    volume: "$8.4M volume",
    identity: { symbol: "BTC", name: "Bitcoin", color: "#ffac00" },
    contracts: [
      { id: "btc-60", label: "Above $60,000", chance: 78, yes: 1.28, no: 4.2, volume: "$2.1M" },
      { id: "btc-65", label: "Above $65,000", chance: 64, yes: 1.56, no: 2.78, volume: "$1.9M" },
      { id: "btc-70", label: "Above $70,000", chance: 49, yes: 2.04, no: 1.96, volume: "$2.4M" },
      { id: "btc-75", label: "Above $75,000", chance: 31, yes: 3.22, no: 1.45, volume: "$1.2M" },
      { id: "btc-80", label: "Above $80,000", chance: 18, yes: 5.56, no: 1.22, volume: "$820K" },
    ],
    rules: [
      "Each threshold resolves independently based on the highest published BTC/USD spot price during June.",
      "A contract resolves Yes if the qualifying price equals or exceeds its threshold before the deadline.",
      "Temporary exchange outages do not invalidate prices confirmed by another approved source.",
    ],
    context: "Bitcoin is already trading near the middle targets, putting several milestones in play before month-end.",
    resolutionSource: "Polymarket",
  },
  {
    id: "crypto-eth-price",
    category: "Crypto",
    topic: "Ethereum",
    title: "Will Ethereum close above $4,000 on Friday?",
    description: "Friday’s closing price decides it.",
    closes: "Friday • 3:00 PM CT",
    volume: "$1.8M volume",
    identity: { symbol: "ETH", name: "Ethereum", color: "#00c5ff" },
    contracts: [{ id: "eth-4000", label: "Ethereum above $4,000", chance: 57, yes: 1.75, no: 2.33, volume: "$1.8M" }],
    rules: ["Resolves Yes when the approved ETH/USD reference price is above $4,000 at the stated close.", "A price equal to $4,000 resolves No."],
    context: "Ethereum has traded within 5% of the threshold during the current week.",
    resolutionSource: "Longshot",
  },
  {
    id: "crypto-sol-price",
    category: "Crypto",
    topic: "Solana",
    title: "Will Solana trade above $200 this month?",
    description: "One month for Solana to clear $200.",
    closes: "Jul 31 • 11:59 PM CT",
    volume: "$940K volume",
    identity: { symbol: "SOL", name: "Solana", color: "#c248ff" },
    contracts: [{ id: "sol-200", label: "Solana above $200", chance: 42, yes: 2.38, no: 1.72, volume: "$940K" }],
    rules: ["Resolves Yes if an approved SOL/USD spot source records a trade above $200 before the deadline."],
    context: "The threshold sits above the current monthly high.",
    resolutionSource: "Longshot",
  },
  {
    id: "mention-fed-inflation",
    category: "Mention",
    topic: "Fed press conference",
    tag: "Politics",
    title: "Will “inflation” be mentioned 10 or more times?",
    description: "Every qualifying mention in the official press conference counts.",
    closes: "Sep 17 • 1:00 PM CT",
    closesAt: "2026-09-17T13:00:00-05:00",
    volume: "$420K volume",
    image: { src: "/assets/markets/mention-fed-unsplash.jpg", alt: "Microphone ready for a press conference" },
    contracts: [{ id: "fed-inflation-10", label: "10 or more mentions", chance: 54, yes: 1.86, no: 1.92, volume: "$420K" }],
    minPhase: 11,
    rules: ["Count spoken uses of “inflation” by the Fed chair during the official press conference.", "Prepared remarks and the question-and-answer period both qualify.", "Third-party introductions and rebroadcast commentary do not qualify."],
    context: "The word was used 12 times in the previous scheduled press conference.",
    resolutionSource: "Longshot",
  },
  {
    id: "mention-earnings-words",
    category: "Mention",
    topic: "Nebius Q2 2026 earnings call",
    tag: "Technology",
    title: "What will Nebius say during its Q2 2026 earnings call?",
    description: "Investors expect updates on AI cloud capacity and major partners as Nebius continues its buildout. The call will test whether demand and funding appear to be keeping pace.",
    closes: "Aug 12 • 8am",
    callDate: "Aug 12, 2026",
    callDuration: "61 min",
    closesAt: "2026-08-12T08:00:00-04:00",
    volume: "$59K volume",
    identity: { symbol: "NBIS", name: "Nebius Group N.V.", color: "#ffe900", logo: "https://logo.clearbit.com/nebius.com" },
    contracts: [
      { id: "earn-cash", label: "Cash", chance: 92, yes: 1.09, no: 12.5, volume: "$9K" },
      { id: "earn-gigawatt", label: "Gigawatt", chance: 91, yes: 1.10, no: 11.1, volume: "$8K" },
      { id: "earn-meta", label: "Meta", chance: 90, yes: 1.12, no: 8.33, volume: "$8K" },
      { id: "earn-nvidia", label: "Nvidia", chance: 88, yes: 1.14, no: 7.69, volume: "$7K" },
      { id: "earn-aether", label: "Aether", chance: 78, yes: 1.28, no: 3.45, volume: "$6K" },
      { id: "earn-hyperscaler", label: "Hyperscaler", chance: 74, yes: 1.35, no: 2.70, volume: "$6K" },
      { id: "earn-vera-rubin", label: "Vera Rubin", chance: 71, yes: 1.39, no: 2.50, volume: "$5K" },
      { id: "earn-clickhouse", label: "ClickHouse / Click House", chance: 66, yes: 1.52, no: 2.86, volume: "$5K" },
    ],
    rules: ["Each term resolves Yes if it is said by a Nebius Group N.V. representative, including the operator, during the next Nebius Group N.V. earnings call, including the Q&A.", "The official call video is the primary resolution source; an approved transcript is used if the video cannot establish a result.", "The exact word or phrase, plus plural and possessive forms, qualifies. Other grammatical or tense variations do not."],
    context: "Nebius has scheduled its Q2 2026 earnings call for Aug 12 at 8:00 AM ET.",
    resolutionSource: "Nebius investor relations",
  },
  {
    id: "earnings-datadog-terms",
    category: "Mention",
    topic: "Datadog Q2 2026 earnings call",
    tag: "Technology",
    title: "What will Datadog say during its Q2 2026 earnings call?",
    description: "Expect discussion of AI products, enterprise demand, and usage growth. Datadog is viewed as resilient, with attention on whether consumption and margins can stay strong.",
    closes: "Aug 11 • 8am",
    callDate: "Aug 11, 2026",
    callDuration: "58 min",
    closesAt: "2026-08-11T08:00:00-04:00",
    volume: "$48K volume",
    identity: { symbol: "DDOG", name: "Datadog", color: "#b18cff", logo: "https://logo.clearbit.com/datadoghq.com" },
    contracts: [
      { id: "ddog-ai", label: "AI", chance: 96, yes: 1.04, no: 25.0, volume: "$9K" },
      { id: "ddog-observability", label: "Observability", chance: 94, yes: 1.06, no: 16.7, volume: "$9K" },
      { id: "ddog-bits", label: "Bits AI", chance: 82, yes: 1.22, no: 5.56, volume: "$8K" },
      { id: "ddog-consumption", label: "Consumption", chance: 79, yes: 1.27, no: 4.76, volume: "$8K" },
      { id: "ddog-kubernetes", label: "Kubernetes", chance: 68, yes: 1.47, no: 3.13, volume: "$7K" },
      { id: "ddog-margin", label: "Gross margin", chance: 61, yes: 1.64, no: 2.56, volume: "$7K" },
    ],
    rules: ["Each term resolves Yes if it is said by a Datadog representative, including the operator, during the Q2 2026 earnings call, including the Q&A.", "The official call audio is the primary resolution source; an approved transcript is used if the audio cannot establish a result.", "The exact word or phrase, plus plural and possessive forms, qualifies. Other grammatical or tense variations do not."],
    context: "Datadog named observability and AI products on every call in the last four quarters.",
    resolutionSource: "Datadog investor relations",
  },
  {
    id: "earnings-constellation-terms",
    category: "Mention",
    topic: "Constellation Energy Q2 2026 earnings call",
    tag: "Energy",
    title: "What will Constellation Energy say during its Q2 2026 earnings call?",
    description: "Investors expect updates on data-center power demand, nuclear operations, and capacity contracts. Constellation is seen as well positioned if that demand converts into long-term wins.",
    closes: "Aug 11 • 7:30am",
    callDate: "Aug 11, 2026",
    callDuration: "55 min",
    closesAt: "2026-08-11T07:30:00-04:00",
    volume: "$37K volume",
    identity: { symbol: "CEG", name: "Constellation Energy", color: "#5ad0c0", logo: "https://logo.clearbit.com/constellationenergy.com" },
    contracts: [
      { id: "ceg-data-center", label: "Data center", chance: 93, yes: 1.08, no: 14.3, volume: "$8K" },
      { id: "ceg-nuclear", label: "Nuclear", chance: 91, yes: 1.10, no: 11.1, volume: "$7K" },
      { id: "ceg-crane", label: "Crane Clean Energy Center", chance: 74, yes: 1.35, no: 2.70, volume: "$6K" },
      { id: "ceg-pjm", label: "PJM", chance: 66, yes: 1.52, no: 2.94, volume: "$6K" },
      { id: "ceg-capacity", label: "Capacity auction", chance: 58, yes: 1.72, no: 2.38, volume: "$5K" },
    ],
    rules: ["Each term resolves Yes if it is said by a Constellation Energy representative, including the operator, during the Q2 2026 earnings call, including the Q&A.", "The official call audio is the primary resolution source; an approved transcript is used if the audio cannot establish a result.", "The exact word or phrase, plus plural and possessive forms, qualifies. Other grammatical or tense variations do not."],
    context: "Data-center demand led the prepared remarks on the previous two calls.",
    resolutionSource: "Constellation Energy investor relations",
  },
  {
    id: "earnings-conoco-buyback",
    minPhase: 11,
    category: "Mention",
    topic: "ConocoPhillips Q2 2026 earnings call",
    tag: "Energy",
    title: "Will “buyback” be said 5 or more times on the ConocoPhillips call?",
    description: "Investors expect a capital-return update alongside production and cash-flow commentary. ConocoPhillips is viewed as disciplined; the call will show whether management reinforces that stance.",
    closes: "Aug 11 • 7am",
    callDate: "Aug 11, 2026",
    callDuration: "52 min",
    closesAt: "2026-08-11T07:00:00-04:00",
    volume: "$54K volume",
    identity: { symbol: "COP", name: "ConocoPhillips", color: "#ff8a5c", logo: "https://logo.clearbit.com/conocophillips.com" },
    contracts: [{ id: "cop-buyback-5", label: "5 or more mentions", chance: 63, yes: 1.59, no: 2.70, volume: "$54K" }],
    rules: ["Count spoken uses of “buyback” by a ConocoPhillips representative during the Q2 2026 earnings call.", "Prepared remarks and the question-and-answer period both qualify.", "Analyst and operator usage does not count toward the total."],
    context: "The term was used seven times on the previous quarterly call.",
    resolutionSource: "ConocoPhillips investor relations",
  },
  {
    id: "earnings-parker-tariff",
    minPhase: 11,
    category: "Mention",
    topic: "Parker-Hannifin Q2 2026 earnings call",
    tag: "Industrials",
    title: "Will “tariff” be said 3 or more times on the Parker-Hannifin call?",
    description: "Investors will listen for tariff exposure, pricing, and industrial-demand commentary. Sentiment is steady, but the call may clarify how trade friction affects margins and guidance.",
    closes: "Aug 11 • 8:30am",
    callDate: "Aug 11, 2026",
    callDuration: "49 min",
    closesAt: "2026-08-11T08:30:00-04:00",
    volume: "$29K volume",
    identity: { symbol: "PH", name: "Parker-Hannifin", color: "#7ec8ff", logo: "https://logo.clearbit.com/parker.com" },
    contracts: [{ id: "ph-tariff-3", label: "3 or more mentions", chance: 49, yes: 2.04, no: 1.96, volume: "$29K" }],
    rules: ["Count spoken uses of “tariff” by a Parker-Hannifin representative during the Q2 2026 earnings call.", "Prepared remarks and the question-and-answer period both qualify.", "Analyst and operator usage does not count toward the total."],
    context: "The term was used twice on the previous quarterly call.",
    resolutionSource: "Parker-Hannifin investor relations",
  },
  {
    id: "mention-mayor-transit",
    category: "Mention",
    topic: "Chicago city policy address",
    tag: "Politics",
    title: "Will Chicago Mayor Brandon Johnson mention public transit in his policy address?",
    description: "Track whether Mayor Johnson discusses public transit during Chicago’s scheduled city policy address.",
    closes: "Aug 12 • 10:00 AM CT",
    closesAt: "2026-08-12T10:00:00-05:00",
    volume: "$86K volume",
    image: { src: "/assets/markets/mention-transit-unsplash.jpg", alt: "City bus traveling through downtown" },
    contracts: [{ id: "mayor-transit", label: "Public transit mentioned", chance: 47, yes: 2.12, no: 1.71, volume: "$86K" }],
    minPhase: 11,
    rules: ["Resolves Yes if Mayor Brandon Johnson says “public transit,” “mass transit,” or names a Chicago transit agency during the address."],
    context: "Transportation is one of the address’s announced policy themes.",
    resolutionSource: "Longshot",
  },
  {
    id: "more-bieber-baby",
    category: "More",
    topic: "Culture",
    tag: "Culture",
    title: "Will Justin Bieber’s next child be a boy?",
    description: "Justin and Hailey are expecting a baby later this summer.",
    resolvedDate: "Dec 14, 2026",
    volume: "$730K volume",
    image: { src: "/assets/markets/baby-clothes-unsplash.jpg", alt: "Baby clothes and shoes arranged on a blanket" },
    contracts: [{ id: "bieber-boy", label: "Next child is a boy", chance: 57, yes: 1.74, no: 2.06, volume: "$730K" }],
    rules: ["Resolves Yes if Justin and Hailey Bieber publicly confirm that their next child is a boy.", "Pregnancy announcements alone do not qualify.", "Credible reporting must be confirmed by the family or a representative."],
    context: "Only a confirmed birth determines the result; pregnancy announcements and unverified reports do not.",
    resolutionSource: "Polymarket",
  },
  {
    id: "more-ai-model-release",
    category: "More",
    topic: "Technology",
    tag: "Technology",
    title: "Will a new flagship AI model launch before October?",
    description: "A product release decides it, not a preview or research announcement.",
    closes: "Sep 30 • 11:59 PM CT",
    resolvedDate: "Sep 18, 2026",
    volume: "$1.1M volume",
    image: { src: "/assets/markets/mention-tech-unsplash.jpg", alt: "Technology team collaborating around computers" },
    contracts: [{ id: "ai-model-launch", label: "Flagship model launches", chance: 60, yes: 1.68, no: 2.14, volume: "$1.1M" }],
    rules: ["Resolves Yes if a major AI company makes a new flagship model generally available before the deadline.", "Private previews, waitlists, and research papers do not qualify."],
    context: "Several labs have teased updated model families, but none has confirmed a general-availability date.",
    resolutionSource: "Longshot",
  },
  {
    id: "more-awards-winners",
    category: "More",
    topic: "Culture",
    tag: "Film",
    title: "Which films will win an award?",
    description: "Eight films are chasing at least one win on ceremony night.",
    closes: "Mar 8 • 7:00 PM CT",
    resolvedDate: "Mar 8, 2027",
    volume: "$2.2M volume",
    image: { src: "/assets/markets/cinema-unsplash.jpg", alt: "Empty cinema with rows of red seats" },
    contracts: ["North Star", "Afterlight", "Second City", "High Water", "Summer House", "The Crossing", "Red Clay", "Open Road"].map((label, index) => ({ id: `award-${index + 1}`, label, chance: 58 - index * 5, yes: 1.72 + index * .18, no: 2.12 - index * .08, volume: `$${420 - index * 32}K` })),
    rules: ["Each film resolves Yes if it wins at least one competitive award during the official ceremony.", "Honorary awards do not qualify."],
    context: "More than one film can win on ceremony night.",
    resolutionSource: "Longshot",
  },
  {
    id: "more-city-record",
    category: "More",
    topic: "Weather",
    tag: "Weather",
    title: "Will Chicago set a new September heat record?",
    description: "Chicago’s September record is 101°F. Will this year beat it?",
    closes: "Sep 30 • 11:59 PM CT",
    resolvedDate: "Sep 30, 2026",
    volume: "$164K volume",
    image: { src: "/assets/markets/chicago-sun-unsplash.jpg", alt: "Chicago skyline in warm morning light" },
    contracts: [{ id: "chi-heat", label: "New September heat record", chance: 34, yes: 2.94, no: 1.52, volume: "$164K" }],
    rules: ["Resolves from the official climate report for Chicago O’Hare International Airport.", "Ties do not count as a new record."],
    context: "The current record is 101°F.",
    resolutionSource: "Longshot",
  },
];

const FEATURED_TECH_MARKET_IDS = ["mention-earnings-words", "more-ai-model-release"];

const TEAM_SOURCE: Record<string, Omit<Team, "key">> = {
  // Team palette values are identity imagery, matching the tricode-chip treatment
  // in the Survivor prototypes. They are not reusable Longshot UI state colors.
  KC: { abbr: "KC", city: "Kansas City", name: "Chiefs", record: "11-3", color: "#e31837", chartColor: "#ff536b", ink: "#ffffff" },
  BUF: { abbr: "BUF", city: "Buffalo", name: "Bills", record: "10-4", color: "#00338d", chartColor: "#4d8dff", ink: "#ffffff" },
  NYG: { abbr: "NYG", city: "New York", name: "Giants", record: "6-8", color: "#0b2265", chartColor: "#5b7fd6", ink: "#ffffff" },
  BAL: { abbr: "BAL", city: "Baltimore", name: "Ravens", record: "10-4", color: "#241773", chartColor: "#7a6bd6", ink: "#ffffff" },
  CIN: { abbr: "CIN", city: "Cincinnati", name: "Bengals", record: "8-6", color: "#fb4f14", chartColor: "#ff7a45", ink: "#111215" },
  MIA: { abbr: "MIA", city: "Miami", name: "Dolphins", record: "7-7", color: "#008e97", chartColor: "#3fc4cc", ink: "#111215" },
  NE: { abbr: "NE", city: "New England", name: "Patriots", record: "5-9", color: "#002244", chartColor: "#4d7fd6", ink: "#ffffff" },
  HOU: { abbr: "HOU", city: "Houston", name: "Texans", record: "9-5", color: "#03202f", chartColor: "#3f8fbf", ink: "#ffffff" },
  IND: { abbr: "IND", city: "Indianapolis", name: "Colts", record: "7-7", color: "#002c5f", chartColor: "#4d8fd6", ink: "#ffffff" },
  JAX: { abbr: "JAX", city: "Jacksonville", name: "Jaguars", record: "5-9", color: "#006778", chartColor: "#2fa8bf", ink: "#ffffff" },
  TEN: { abbr: "TEN", city: "Tennessee", name: "Titans", record: "4-10", color: "#0c2340", chartColor: "#4d8fd6", ink: "#ffffff" },
  CLE: { abbr: "CLE", city: "Cleveland", name: "Browns", record: "6-8", color: "#311d00", chartColor: "#a3703f", ink: "#ffffff" },
  PIT: { abbr: "PIT", city: "Pittsburgh", name: "Steelers", record: "9-5", color: "#101820", chartColor: "#c8a94f", ink: "#ffffff" },
  MIN: { abbr: "MIN", city: "Minnesota", name: "Vikings", record: "10-4", color: "#4f2683", chartColor: "#8f6bd6", ink: "#ffffff" },
  CHI: { abbr: "CHI", city: "Chicago", name: "Bears", record: "6-8", color: "#0b162a", chartColor: "#c8622f", ink: "#ffffff" },
  TB: { abbr: "TB", city: "Tampa Bay", name: "Buccaneers", record: "8-6", color: "#d50a0a", chartColor: "#ff5b5b", ink: "#ffffff" },
  NO: { abbr: "NO", city: "New Orleans", name: "Saints", record: "6-8", color: "#d3bc8d", chartColor: "#e3d3b0", ink: "#111215" },
  ATL: { abbr: "ATL", city: "Atlanta", name: "Falcons", record: "7-7", color: "#a71930", chartColor: "#ff5b6b", ink: "#ffffff" },
  CAR: { abbr: "CAR", city: "Carolina", name: "Panthers", record: "4-10", color: "#0085ca", chartColor: "#4fb8e8", ink: "#111215" },
  LAR: { abbr: "LAR", city: "Los Angeles", name: "Rams", record: "9-5", color: "#003594", chartColor: "#4d8fd6", ink: "#ffffff" },
  SEA: { abbr: "SEA", city: "Seattle", name: "Seahawks", record: "8-6", color: "#002244", chartColor: "#4dbf8f", ink: "#ffffff" },
  LV: { abbr: "LV", city: "Las Vegas", name: "Raiders", record: "5-9", color: "#101820", chartColor: "#b8bfc8", ink: "#ffffff" },
  LAC: { abbr: "LAC", city: "Los Angeles", name: "Chargers", record: "9-5", color: "#0080c6", chartColor: "#4fb8e8", ink: "#000000" },
  NYJ: { abbr: "NYJ", city: "New York", name: "Jets", record: "4-10", color: "#125740", chartColor: "#3fbf8f", ink: "#ffffff" },
  WAS: { abbr: "WAS", city: "Washington", name: "Commanders", record: "8-6", color: "#5a1414", chartColor: "#c8623f", ink: "#ffffff" },
  ARI: { abbr: "ARI", city: "Arizona", name: "Cardinals", record: "6-8", color: "#97233f", chartColor: "#e8607f", ink: "#ffffff" },
  SF: { abbr: "SF", city: "San Francisco", name: "49ers", record: "9-5", color: "#aa0000", chartColor: "#ff5b5b", ink: "#ffffff" },
  PHI: { abbr: "PHI", city: "Philadelphia", name: "Eagles", record: "11-3", color: "#004c54", chartColor: "#38b8c2", ink: "#ffffff" },
  GB: { abbr: "GB", city: "Green Bay", name: "Packers", record: "8-6", color: "#203731", chartColor: "#61ad87", ink: "#ffb612" },
  DET: { abbr: "DET", city: "Detroit", name: "Lions", record: "10-4", color: "#0076b6", chartColor: "#36a9e8", ink: "#ffffff" },
  OKC: { abbr: "OKC", city: "Oklahoma City", name: "Thunder", record: "45-11", color: "#007ac1", chartColor: "#43b4f0", ink: "#ffffff" },
  BOS: { abbr: "BOS", city: "Boston", name: "Celtics", record: "42-14", color: "#007a33", chartColor: "#42b86d", ink: "#ffffff" },
  LAL: { abbr: "LAL", city: "Los Angeles", name: "Lakers", record: "34-22", color: "#552583", chartColor: "#b693ef", ink: "#fdb927" },
  NYK: { abbr: "NYK", city: "New York", name: "Knicks", record: "37-19", color: "#f58426", chartColor: "#ff9b4a", ink: "#111215" },
  DEN: { abbr: "DEN", city: "Denver", name: "Nuggets", record: "39-17", color: "#0e2240", chartColor: "#6f92d0", ink: "#fec524" },
  MIL: { abbr: "MIL", city: "Milwaukee", name: "Bucks", record: "33-23", color: "#00471b", chartColor: "#4bb474", ink: "#eee1c6" },
  EDM: { abbr: "EDM", city: "Edmonton", name: "Oilers", record: "34-17-5", color: "#041e42", chartColor: "#648fd0", ink: "#ff4c00" },
  COL: { abbr: "COL", city: "Colorado", name: "Avalanche", record: "36-16-4", color: "#6f263d", chartColor: "#c97794", ink: "#ffffff" },
  NYR: { abbr: "NYR", city: "New York", name: "Rangers", record: "30-21-5", color: "#0038a8", chartColor: "#588dff", ink: "#ffffff" },
  TOR: { abbr: "TOR", city: "Toronto", name: "Maple Leafs", record: "35-18-3", color: "#00205b", chartColor: "#6289d0", ink: "#ffffff" },
  VGK: { abbr: "VGK", city: "Vegas", name: "Golden Knights", record: "33-19-4", color: "#b4975a", chartColor: "#ddbf79", ink: "#111215" },
  /* Keyed DALF/DENF because DAL and DEN already belong to the Stars and the
     Nuggets. The display abbreviation stays DAL/DEN; only the registry key
     differs, which is what Team.key exists for. */
  DALF: { abbr: "DAL", city: "Dallas", name: "Cowboys", record: "8-6", color: "#041e42", chartColor: "#7f9ac4", ink: "#ffffff" },
  DENF: { abbr: "DEN", city: "Denver", name: "Broncos", record: "9-5", color: "#fb4f14", chartColor: "#ff9060", ink: "#002244" },
  DAL: { abbr: "DAL", city: "Dallas", name: "Stars", record: "37-15-4", color: "#006847", chartColor: "#3ead82", ink: "#ffffff" },
};

const TEAM: Record<string, Team> = Object.fromEntries(
  Object.entries(TEAM_SOURCE).map(([key, team]) => [key, { ...team, key }]),
);

const s = (
  id: string,
  gameId: string,
  league: LeagueId,
  group: string,
  label: string,
  detail: string,
  multiplier: number,
  team?: string,
  options: Partial<Selection> = {},
): Selection => ({
  id,
  gameId,
  league,
  group,
  label,
  detail: detail === "Moneyline" ? "Winner" : detail === "Puck line" ? "Spread" : detail,
  multiplier,
  team,
  ...options,
});

const GAMES: Game[] = [
  {
    id: "kc-buf",
    league: "NFL",
    day: "Sunday, Sep 13",
    time: "7:20 PM CT",
    coverage: "NBC • 72°F • Clear",
    away: TEAM.BUF,
    home: TEAM.KC,
    selections: [
      s("kc-ml", "kc-buf", "NFL", "moneyline", "Chiefs", "Moneyline", 1.67, "KC", { blockedWith: ["buf-ml", "buf-spread"] }),
      s("buf-ml", "kc-buf", "NFL", "moneyline", "Bills", "Moneyline", 2.16, "BUF", { blockedWith: ["kc-ml", "kc-spread"] }),
      s("kc-spread", "kc-buf", "NFL", "spread", "Chiefs -3.5", "Spread", 1.91, "KC", { blockedWith: ["buf-spread", "buf-ml"] }),
      s("buf-spread", "kc-buf", "NFL", "spread", "Bills +3.5", "Spread", 1.91, "BUF", { blockedWith: ["kc-spread", "kc-ml"] }),
      s("kc-over", "kc-buf", "NFL", "total", "Over 47.5", "Game total", 1.88),
      s("kc-under", "kc-buf", "NFL", "total", "Under 47.5", "Game total", 1.94),
    ],
    props: [
      s("mahomes-275", "kc-buf", "NFL", "Mahomes pass yards", "Over 275.5", "Patrick Mahomes passing yards", 1.83, "KC"),
      s("mahomes-2td", "kc-buf", "NFL", "Mahomes pass TDs", "2+ touchdowns", "Patrick Mahomes passing TDs", 1.62, "KC"),
      s("allen-265pass", "kc-buf", "NFL", "Allen pass yards", "Over 264.5", "Josh Allen passing yards", 1.79, "BUF"),
      s("allen-50rush", "kc-buf", "NFL", "Allen rush yards", "Over 49.5", "Josh Allen rushing yards", 1.86, "BUF"),
      s("cook-65rush", "kc-buf", "NFL", "Cook rush yards", "Over 64.5", "James Cook rushing yards", 1.92, "BUF", { suspended: true }),
      s("kelce-6rec", "kc-buf", "NFL", "Kelce receptions", "6+ receptions", "Travis Kelce receptions", 1.74, "KC"),
      s("shakir-50rec", "kc-buf", "NFL", "Shakir receiving", "50+ yards", "Khalil Shakir receiving yards", 1.81, "BUF"),
    ],
  },
  {
    id: "sf-phi",
    league: "NFL",
    day: "Sunday, Sep 13",
    time: "3:25 PM CT",
    coverage: "FOX • 68°F • Light wind",
    away: TEAM.SF,
    home: TEAM.PHI,
    selections: [
      s("phi-ml", "sf-phi", "NFL", "moneyline", "Eagles", "Moneyline", 1.74, "PHI"),
      s("sf-ml", "sf-phi", "NFL", "moneyline", "49ers", "Moneyline", 2.04, "SF"),
      s("phi-spread", "sf-phi", "NFL", "spread", "Eagles -2.5", "Spread", 1.9, "PHI"),
      s("sf-spread", "sf-phi", "NFL", "spread", "49ers +2.5", "Spread", 1.92, "SF"),
      s("sf-over", "sf-phi", "NFL", "total", "Over 45.5", "Game total", 1.89),
      s("sf-under", "sf-phi", "NFL", "total", "Under 45.5", "Game total", 1.93),
    ],
    props: [
      s("hurts-pass", "sf-phi", "NFL", "Hurts pass yards", "Over 224.5", "Jalen Hurts passing yards", 1.81, "PHI"),
      s("hurts-rush", "sf-phi", "NFL", "Hurts rush yards", "Over 39.5", "Jalen Hurts rushing yards", 1.78, "PHI"),
      s("brown-75", "sf-phi", "NFL", "Brown receiving", "75+ yards", "A.J. Brown receiving yards", 1.88, "PHI"),
      s("cmc-td", "sf-phi", "NFL", "McCaffrey anytime touchdown", "Anytime touchdown", "Christian McCaffrey anytime touchdown", 1.65, "SF"),
      s("purdy-250", "sf-phi", "NFL", "Purdy pass yards", "250+ yards", "Brock Purdy passing yards", 1.73, "SF"),
      s("barkley-90", "sf-phi", "NFL", "Barkley rush yards", "Over 89.5", "Saquon Barkley rushing yards", 1.84, "PHI"),
      s("kittle-45", "sf-phi", "NFL", "Kittle receiving", "45+ yards", "George Kittle receiving yards", 1.79, "SF"),
    ],
  },
  {
    id: "gb-det",
    league: "NFL",
    day: "Monday, Sep 14",
    time: "7:15 PM CT",
    coverage: "ESPN",
    away: TEAM.GB,
    home: TEAM.DET,
    selections: [
      s("det-ml", "gb-det", "NFL", "moneyline", "Lions", "Moneyline", 1.58, "DET"),
      s("gb-ml", "gb-det", "NFL", "moneyline", "Packers", "Moneyline", 2.34, "GB"),
      s("det-spread", "gb-det", "NFL", "spread", "Lions -4.5", "Spread", 1.91, "DET"),
      s("gb-spread", "gb-det", "NFL", "spread", "Packers +4.5", "Spread", 1.91, "GB"),
      s("gb-over", "gb-det", "NFL", "total", "Over 49.5", "Game total", 1.87),
      s("gb-under", "gb-det", "NFL", "total", "Under 49.5", "Game total", 1.95),
    ],
    props: [
      s("goff-2td", "gb-det", "NFL", "Goff pass TDs", "2+ touchdowns", "Jared Goff passing TDs", 1.55, "DET"),
      s("gibbs-85", "gb-det", "NFL", "Gibbs scrimmage", "85+ yards", "Jahmyr Gibbs scrimmage yards", 1.68, "DET"),
      s("love-250", "gb-det", "NFL", "Love pass yards", "250+ yards", "Jordan Love passing yards", 1.82, "GB"),
      s("reed-50", "gb-det", "NFL", "Reed receiving", "50+ yards", "Jayden Reed receiving yards", 1.76, "GB"),
      s("stbrown-80", "gb-det", "NFL", "St. Brown receiving", "80+ yards", "Amon-Ra St. Brown receiving yards", 1.79, "DET"),
      s("jacobs-70", "gb-det", "NFL", "Jacobs rush yards", "Over 69.5", "Josh Jacobs rushing yards", 1.85, "GB"),
    ],
  },
  {
    id: "bal-cin",
    league: "NFL",
    day: "Thursday, Sep 10",
    time: "7:15 PM CT",
    coverage: "Prime Video • 64°F • Overcast",
    away: TEAM.BAL,
    home: TEAM.CIN,
    selections: [
      s("cin-ml-bal-cin", "bal-cin", "NFL", "moneyline", "Bengals", "Moneyline", 1.69, "CIN", { blockedWith: ["bal-ml-bal-cin", "bal-spread-bal-cin"] }),
      s("bal-ml-bal-cin", "bal-cin", "NFL", "moneyline", "Ravens", "Moneyline", 2.14, "BAL", { blockedWith: ["cin-ml-bal-cin", "cin-spread-bal-cin"] }),
      s("cin-spread-bal-cin", "bal-cin", "NFL", "spread", "Bengals -2.5", "Spread", 1.91, "CIN", { blockedWith: ["bal-spread-bal-cin", "bal-ml-bal-cin"] }),
      s("bal-spread-bal-cin", "bal-cin", "NFL", "spread", "Ravens +2.5", "Spread", 1.91, "BAL", { blockedWith: ["cin-spread-bal-cin", "cin-ml-bal-cin"] }),
      s("bal-cin-over", "bal-cin", "NFL", "total", "Over 49.5", "Game total", 1.88),
      s("bal-cin-under", "bal-cin", "NFL", "total", "Under 49.5", "Game total", 1.94),
    ],
    props: [
      s("bal-cin-p0", "bal-cin", "NFL", "Lamar prop", "Over 54.5", "Lamar Jackson rushing yards", 1.86, "BAL"),
      s("bal-cin-p1", "bal-cin", "NFL", "Ja'Marr prop", "Over 84.5", "Ja'Marr Chase receiving yards", 1.91, "CIN"),
      s("bal-cin-p2", "bal-cin", "NFL", "Henry rush yards", "Over 94.5", "Derrick Henry rushing yards", 1.88, "BAL"),
      s("bal-cin-p3", "bal-cin", "NFL", "Burrow pass yards", "Over 259.5", "Joe Burrow passing yards", 1.84, "CIN"),
      s("bal-cin-p4", "bal-cin", "NFL", "Higgins receiving", "55+ yards", "Tee Higgins receiving yards", 1.9, "CIN"),
    ],
  },
  {
    id: "mia-ne",
    league: "NFL",
    day: "Sunday, Sep 13",
    time: "12:00 PM CT",
    coverage: "CBS • 58°F • Windy",
    away: TEAM.MIA,
    home: TEAM.NE,
    selections: [
      s("ne-ml-mia-ne", "mia-ne", "NFL", "moneyline", "Patriots", "Moneyline", 1.83, "NE", { blockedWith: ["mia-ml-mia-ne", "mia-spread-mia-ne"] }),
      s("mia-ml-mia-ne", "mia-ne", "NFL", "moneyline", "Dolphins", "Moneyline", 1.97, "MIA", { blockedWith: ["ne-ml-mia-ne", "ne-spread-mia-ne"] }),
      s("ne-spread-mia-ne", "mia-ne", "NFL", "spread", "Patriots -1.5", "Spread", 1.91, "NE", { blockedWith: ["mia-spread-mia-ne", "mia-ml-mia-ne"] }),
      s("mia-spread-mia-ne", "mia-ne", "NFL", "spread", "Dolphins +1.5", "Spread", 1.91, "MIA", { blockedWith: ["ne-spread-mia-ne", "ne-ml-mia-ne"] }),
      s("mia-ne-over", "mia-ne", "NFL", "total", "Over 42.5", "Game total", 1.88),
      s("mia-ne-under", "mia-ne", "NFL", "total", "Under 42.5", "Game total", 1.94),
    ],
    props: [
      s("mia-ne-p0", "mia-ne", "NFL", "Tyreek prop", "6+ receptions", "Tyreek Hill receptions", 1.78, "MIA"),
      s("mia-ne-p1", "mia-ne", "NFL", "Drake prop", "Over 224.5", "Drake Maye passing yards", 1.87, "NE"),
      s("mia-ne-p2", "mia-ne", "NFL", "Achane rush yards", "Over 59.5", "De'Von Achane rushing yards", 1.86, "MIA"),
      s("mia-ne-p3", "mia-ne", "NFL", "Waddle receiving", "65+ yards", "Jaylen Waddle receiving yards", 1.83, "MIA"),
      s("mia-ne-p4", "mia-ne", "NFL", "Stevenson rush yards", "Over 64.5", "Rhamondre Stevenson rushing yards", 1.91, "NE"),
    ],
  },
  {
    id: "hou-ind",
    league: "NFL",
    day: "Sunday, Sep 13",
    time: "12:00 PM CT",
    coverage: "FOX • Dome",
    away: TEAM.HOU,
    home: TEAM.IND,
    selections: [
      s("ind-ml-hou-ind", "hou-ind", "NFL", "moneyline", "Colts", "Moneyline", 1.77, "IND", { blockedWith: ["hou-ml-hou-ind", "hou-spread-hou-ind"] }),
      s("hou-ml-hou-ind", "hou-ind", "NFL", "moneyline", "Texans", "Moneyline", 2.03, "HOU", { blockedWith: ["ind-ml-hou-ind", "ind-spread-hou-ind"] }),
      s("ind-spread-hou-ind", "hou-ind", "NFL", "spread", "Colts -2.5", "Spread", 1.91, "IND", { blockedWith: ["hou-spread-hou-ind", "hou-ml-hou-ind"] }),
      s("hou-spread-hou-ind", "hou-ind", "NFL", "spread", "Texans +2.5", "Spread", 1.91, "HOU", { blockedWith: ["ind-spread-hou-ind", "ind-ml-hou-ind"] }),
      s("hou-ind-over", "hou-ind", "NFL", "total", "Over 45.5", "Game total", 1.88),
      s("hou-ind-under", "hou-ind", "NFL", "total", "Under 45.5", "Game total", 1.94),
    ],
    props: [
      s("hou-ind-p0", "hou-ind", "NFL", "C.J. prop", "Over 249.5", "C.J. Stroud passing yards", 1.82, "HOU"),
      s("hou-ind-p1", "hou-ind", "NFL", "Jonathan prop", "Over 79.5", "Jonathan Taylor rushing yards", 1.89, "IND"),
      s("hou-ind-p2", "hou-ind", "NFL", "Collins receiving", "70+ yards", "Nico Collins receiving yards", 1.85, "HOU"),
      s("hou-ind-p3", "hou-ind", "NFL", "Mixon rush yards", "Over 69.5", "Joe Mixon rushing yards", 1.9, "HOU"),
      s("hou-ind-p4", "hou-ind", "NFL", "Pittman receiving", "55+ yards", "Michael Pittman Jr. receiving yards", 1.87, "IND"),
    ],
  },
  {
    id: "jax-ten",
    league: "NFL",
    day: "Sunday, Sep 13",
    time: "12:00 PM CT",
    coverage: "CBS • 74°F • Clear",
    away: TEAM.JAX,
    home: TEAM.TEN,
    selections: [
      s("ten-ml-jax-ten", "jax-ten", "NFL", "moneyline", "Titans", "Moneyline", 1.92, "TEN", { blockedWith: ["jax-ml-jax-ten", "jax-spread-jax-ten"] }),
      s("jax-ml-jax-ten", "jax-ten", "NFL", "moneyline", "Jaguars", "Moneyline", 1.88, "JAX", { blockedWith: ["ten-ml-jax-ten", "ten-spread-jax-ten"] }),
      s("ten-spread-jax-ten", "jax-ten", "NFL", "spread", "Titans -1.5", "Spread", 1.91, "TEN", { blockedWith: ["jax-spread-jax-ten", "jax-ml-jax-ten"] }),
      s("jax-spread-jax-ten", "jax-ten", "NFL", "spread", "Jaguars +1.5", "Spread", 1.91, "JAX", { blockedWith: ["ten-spread-jax-ten", "ten-ml-jax-ten"] }),
      s("jax-ten-over", "jax-ten", "NFL", "total", "Over 41.5", "Game total", 1.88),
      s("jax-ten-under", "jax-ten", "NFL", "total", "Under 41.5", "Game total", 1.94),
    ],
    props: [
      s("jax-ten-p0", "jax-ten", "NFL", "Brian prop", "Over 64.5", "Brian Thomas Jr. receiving yards", 1.85, "JAX"),
      s("jax-ten-p1", "jax-ten", "NFL", "Lawrence pass yards", "Over 234.5", "Trevor Lawrence passing yards", 1.86, "JAX"),
      s("jax-ten-p2", "jax-ten", "NFL", "Etienne rush yards", "Over 54.5", "Travis Etienne Jr. rushing yards", 1.88, "JAX"),
      s("jax-ten-p3", "jax-ten", "NFL", "Ridley receiving", "60+ yards", "Calvin Ridley receiving yards", 1.84, "TEN"),
      s("jax-ten-p4", "jax-ten", "NFL", "Pollard rush yards", "Over 59.5", "Tony Pollard rushing yards", 1.89, "TEN"),
    ],
  },
  {
    id: "cle-pit",
    league: "NFL",
    day: "Sunday, Sep 13",
    time: "12:00 PM CT",
    coverage: "CBS • 52°F • Rain",
    away: TEAM.CLE,
    home: TEAM.PIT,
    selections: [
      s("pit-ml-cle-pit", "cle-pit", "NFL", "moneyline", "Steelers", "Moneyline", 2.24, "PIT", { blockedWith: ["cle-ml-cle-pit", "cle-spread-cle-pit"] }),
      s("cle-ml-cle-pit", "cle-pit", "NFL", "moneyline", "Browns", "Moneyline", 1.62, "CLE", { blockedWith: ["pit-ml-cle-pit", "pit-spread-cle-pit"] }),
      s("pit-spread-cle-pit", "cle-pit", "NFL", "spread", "Steelers -4.5", "Spread", 1.91, "PIT", { blockedWith: ["cle-spread-cle-pit", "cle-ml-cle-pit"] }),
      s("cle-spread-cle-pit", "cle-pit", "NFL", "spread", "Browns +4.5", "Spread", 1.91, "CLE", { blockedWith: ["pit-spread-cle-pit", "pit-ml-cle-pit"] }),
      s("cle-pit-over", "cle-pit", "NFL", "total", "Over 38.5", "Game total", 1.88),
      s("cle-pit-under", "cle-pit", "NFL", "total", "Under 38.5", "Game total", 1.94),
    ],
    props: [
      s("cle-pit-p0", "cle-pit", "NFL", "Nick prop", "Over 59.5", "Nick Chubb rushing yards", 1.9, "CLE"),
      s("cle-pit-p1", "cle-pit", "NFL", "George prop", "Over 69.5", "George Pickens receiving yards", 1.86, "PIT"),
      s("cle-pit-p2", "cle-pit", "NFL", "Cooper receiving", "60+ yards", "Amari Cooper receiving yards", 1.87, "CLE"),
      s("cle-pit-p3", "cle-pit", "NFL", "Harris rush yards", "Over 64.5", "Najee Harris rushing yards", 1.85, "PIT"),
      s("cle-pit-p4", "cle-pit", "NFL", "Wilson pass yards", "Over 209.5", "Russell Wilson passing yards", 1.92, "PIT"),
    ],
  },
  {
    id: "min-chi",
    league: "NFL",
    day: "Sunday, Sep 13",
    time: "3:05 PM CT",
    coverage: "FOX • 49°F • Clear",
    away: TEAM.MIN,
    home: TEAM.CHI,
    selections: [
      s("chi-ml-min-chi", "min-chi", "NFL", "moneyline", "Bears", "Moneyline", 1.71, "CHI", { blockedWith: ["min-ml-min-chi", "min-spread-min-chi"] }),
      s("min-ml-min-chi", "min-chi", "NFL", "moneyline", "Vikings", "Moneyline", 2.11, "MIN", { blockedWith: ["chi-ml-min-chi", "chi-spread-min-chi"] }),
      s("chi-spread-min-chi", "min-chi", "NFL", "spread", "Bears -3.5", "Spread", 1.91, "CHI", { blockedWith: ["min-spread-min-chi", "min-ml-min-chi"] }),
      s("min-spread-min-chi", "min-chi", "NFL", "spread", "Vikings +3.5", "Spread", 1.91, "MIN", { blockedWith: ["chi-spread-min-chi", "chi-ml-min-chi"] }),
      s("min-chi-over", "min-chi", "NFL", "total", "Over 43.5", "Game total", 1.88),
      s("min-chi-under", "min-chi", "NFL", "total", "Under 43.5", "Game total", 1.94),
    ],
    props: [
      s("min-chi-p0", "min-chi", "NFL", "Justin prop", "Over 89.5", "Justin Jefferson receiving yards", 1.83, "MIN"),
      s("min-chi-p1", "min-chi", "NFL", "Caleb prop", "2+ touchdowns", "Caleb Williams passing TDs", 1.94, "CHI"),
      s("min-chi-p2", "min-chi", "NFL", "Darnold pass yards", "Over 229.5", "Sam Darnold passing yards", 1.86, "MIN"),
      s("min-chi-p3", "min-chi", "NFL", "Jones rush yards", "Over 59.5", "Aaron Jones rushing yards", 1.88, "MIN"),
      s("min-chi-p4", "min-chi", "NFL", "Moore receiving", "60+ yards", "DJ Moore receiving yards", 1.82, "CHI"),
      s("min-chi-p5", "min-chi", "NFL", "Swift rush yards", "Over 54.5", "D'Andre Swift rushing yards", 1.9, "CHI"),
    ],
  },
  {
    id: "tb-no",
    league: "NFL",
    day: "Sunday, Sep 13",
    time: "3:05 PM CT",
    coverage: "FOX • Dome",
    away: TEAM.TB,
    home: TEAM.NO,
    selections: [
      s("no-ml-tb-no", "tb-no", "NFL", "moneyline", "Saints", "Moneyline", 1.75, "NO", { blockedWith: ["tb-ml-tb-no", "tb-spread-tb-no"] }),
      s("tb-ml-tb-no", "tb-no", "NFL", "moneyline", "Buccaneers", "Moneyline", 2.06, "TB", { blockedWith: ["no-ml-tb-no", "no-spread-tb-no"] }),
      s("no-spread-tb-no", "tb-no", "NFL", "spread", "Saints -2.5", "Spread", 1.91, "NO", { blockedWith: ["tb-spread-tb-no", "tb-ml-tb-no"] }),
      s("tb-spread-tb-no", "tb-no", "NFL", "spread", "Buccaneers +2.5", "Spread", 1.91, "TB", { blockedWith: ["no-spread-tb-no", "no-ml-tb-no"] }),
      s("tb-no-over", "tb-no", "NFL", "total", "Over 46.5", "Game total", 1.88),
      s("tb-no-under", "tb-no", "NFL", "total", "Under 46.5", "Game total", 1.94),
    ],
    props: [
      s("tb-no-p0", "tb-no", "NFL", "Mike prop", "Anytime TD", "Mike Evans anytime touchdown", 2.35, "TB"),
      s("tb-no-p1", "tb-no", "NFL", "Mayfield pass yards", "Over 244.5", "Baker Mayfield passing yards", 1.85, "TB"),
      s("tb-no-p2", "tb-no", "NFL", "White rush yards", "Over 49.5", "Rachaad White rushing yards", 1.89, "TB"),
      s("tb-no-p3", "tb-no", "NFL", "Godwin receiving", "60+ yards", "Chris Godwin receiving yards", 1.83, "TB"),
      s("tb-no-p4", "tb-no", "NFL", "Kamara rush yards", "Over 64.5", "Alvin Kamara rushing yards", 1.87, "NO"),
      s("tb-no-p5", "tb-no", "NFL", "Olave receiving", "65+ yards", "Chris Olave receiving yards", 1.86, "NO"),
    ],
  },
  {
    id: "atl-car",
    league: "NFL",
    day: "Sunday, Sep 13",
    time: "12:00 PM CT",
    coverage: "FOX • 69°F • Clear",
    away: TEAM.ATL,
    home: TEAM.CAR,
    selections: [
      s("car-ml-atl-car", "atl-car", "NFL", "moneyline", "Panthers", "Moneyline", 1.55, "CAR", { blockedWith: ["atl-ml-atl-car", "atl-spread-atl-car"] }),
      s("atl-ml-atl-car", "atl-car", "NFL", "moneyline", "Falcons", "Moneyline", 2.42, "ATL", { blockedWith: ["car-ml-atl-car", "car-spread-atl-car"] }),
      s("car-spread-atl-car", "atl-car", "NFL", "spread", "Panthers -5.5", "Spread", 1.91, "CAR", { blockedWith: ["atl-spread-atl-car", "atl-ml-atl-car"] }),
      s("atl-spread-atl-car", "atl-car", "NFL", "spread", "Falcons +5.5", "Spread", 1.91, "ATL", { blockedWith: ["car-spread-atl-car", "car-ml-atl-car"] }),
      s("atl-car-over", "atl-car", "NFL", "total", "Over 44.5", "Game total", 1.88),
      s("atl-car-under", "atl-car", "NFL", "total", "Under 44.5", "Game total", 1.94),
    ],
    props: [
      s("atl-car-p0", "atl-car", "NFL", "Bijan prop", "Over 84.5", "Bijan Robinson rushing yards", 1.87, "ATL"),
      s("atl-car-p1", "atl-car", "NFL", "Cousins pass yards", "Over 249.5", "Kirk Cousins passing yards", 1.84, "ATL"),
      s("atl-car-p2", "atl-car", "NFL", "London receiving", "65+ yards", "Drake London receiving yards", 1.86, "ATL"),
      s("atl-car-p3", "atl-car", "NFL", "Young pass yards", "Over 194.5", "Bryce Young passing yards", 1.9, "CAR"),
      s("atl-car-p4", "atl-car", "NFL", "Hubbard rush yards", "Over 59.5", "Chuba Hubbard rushing yards", 1.88, "CAR"),
    ],
  },
  {
    id: "lar-sea",
    league: "NFL",
    day: "Sunday, Sep 13",
    time: "3:25 PM CT",
    coverage: "FOX • 61°F • Rain",
    away: TEAM.LAR,
    home: TEAM.SEA,
    selections: [
      s("sea-ml-lar-sea", "lar-sea", "NFL", "moneyline", "Seahawks", "Moneyline", 1.88, "SEA", { blockedWith: ["lar-ml-lar-sea", "lar-spread-lar-sea"] }),
      s("lar-ml-lar-sea", "lar-sea", "NFL", "moneyline", "Rams", "Moneyline", 1.92, "LAR", { blockedWith: ["sea-ml-lar-sea", "sea-spread-lar-sea"] }),
      s("sea-spread-lar-sea", "lar-sea", "NFL", "spread", "Seahawks -1.5", "Spread", 1.91, "SEA", { blockedWith: ["lar-spread-lar-sea", "lar-ml-lar-sea"] }),
      s("lar-spread-lar-sea", "lar-sea", "NFL", "spread", "Rams +1.5", "Spread", 1.91, "LAR", { blockedWith: ["sea-spread-lar-sea", "sea-ml-lar-sea"] }),
      s("lar-sea-over", "lar-sea", "NFL", "total", "Over 47.5", "Game total", 1.88),
      s("lar-sea-under", "lar-sea", "NFL", "total", "Under 47.5", "Game total", 1.94),
    ],
    props: [
      s("lar-sea-p0", "lar-sea", "NFL", "Puka prop", "Over 79.5", "Puka Nacua receiving yards", 1.84, "LAR"),
      s("lar-sea-p1", "lar-sea", "NFL", "Kenneth prop", "Over 64.5", "Kenneth Walker III rushing yards", 1.9, "SEA"),
      s("lar-sea-p2", "lar-sea", "NFL", "Stafford pass yards", "Over 244.5", "Matthew Stafford passing yards", 1.85, "LAR"),
      s("lar-sea-p3", "lar-sea", "NFL", "Williams rush yards", "Over 74.5", "Kyren Williams rushing yards", 1.87, "LAR"),
      s("lar-sea-p4", "lar-sea", "NFL", "Metcalf receiving", "70+ yards", "DK Metcalf receiving yards", 1.83, "SEA"),
    ],
  },
  {
    id: "lv-lac",
    league: "NFL",
    day: "Sunday, Sep 13",
    time: "3:25 PM CT",
    coverage: "CBS • 77°F • Clear",
    away: TEAM.LV,
    home: TEAM.LAC,
    selections: [
      s("lac-ml-lv-lac", "lv-lac", "NFL", "moneyline", "Chargers", "Moneyline", 2.18, "LAC", { blockedWith: ["lv-ml-lv-lac", "lv-spread-lv-lac"] }),
      s("lv-ml-lv-lac", "lv-lac", "NFL", "moneyline", "Raiders", "Moneyline", 1.66, "LV", { blockedWith: ["lac-ml-lv-lac", "lac-spread-lv-lac"] }),
      s("lac-spread-lv-lac", "lv-lac", "NFL", "spread", "Chargers -3.5", "Spread", 1.91, "LAC", { blockedWith: ["lv-spread-lv-lac", "lv-ml-lv-lac"] }),
      s("lv-spread-lv-lac", "lv-lac", "NFL", "spread", "Raiders +3.5", "Spread", 1.91, "LV", { blockedWith: ["lac-spread-lv-lac", "lac-ml-lv-lac"] }),
      s("lv-lac-over", "lv-lac", "NFL", "total", "Over 41.5", "Game total", 1.88),
      s("lv-lac-under", "lv-lac", "NFL", "total", "Under 41.5", "Game total", 1.94),
    ],
    props: [
      s("lv-lac-p0", "lv-lac", "NFL", "Brock prop", "5+ receptions", "Brock Bowers receptions", 1.81, "LV"),
      s("lv-lac-p1", "lv-lac", "NFL", "Justin prop", "Over 239.5", "Justin Herbert passing yards", 1.86, "LAC"),
      s("lv-lac-p2", "lv-lac", "NFL", "Meyers receiving", "55+ yards", "Jakobi Meyers receiving yards", 1.88, "LV"),
      s("lv-lac-p3", "lv-lac", "NFL", "Dobbins rush yards", "Over 64.5", "J.K. Dobbins rushing yards", 1.85, "LAC"),
      s("lv-lac-p4", "lv-lac", "NFL", "McConkey receiving", "50+ yards", "Ladd McConkey receiving yards", 1.87, "LAC"),
    ],
  },
  {
    id: "nyj-was",
    league: "NFL",
    day: "Sunday, Sep 13",
    time: "12:00 PM CT",
    coverage: "CBS • 63°F • Clear",
    away: TEAM.NYJ,
    home: TEAM.WAS,
    selections: [
      s("was-ml-nyj-was", "nyj-was", "NFL", "moneyline", "Commanders", "Moneyline", 2.55, "WAS", { blockedWith: ["nyj-ml-nyj-was", "nyj-spread-nyj-was"] }),
      s("nyj-ml-nyj-was", "nyj-was", "NFL", "moneyline", "Jets", "Moneyline", 1.51, "NYJ", { blockedWith: ["was-ml-nyj-was", "was-spread-nyj-was"] }),
      s("was-spread-nyj-was", "nyj-was", "NFL", "spread", "Commanders -6.5", "Spread", 1.91, "WAS", { blockedWith: ["nyj-spread-nyj-was", "nyj-ml-nyj-was"] }),
      s("nyj-spread-nyj-was", "nyj-was", "NFL", "spread", "Jets +6.5", "Spread", 1.91, "NYJ", { blockedWith: ["was-spread-nyj-was", "was-ml-nyj-was"] }),
      s("nyj-was-over", "nyj-was", "NFL", "total", "Over 43.5", "Game total", 1.88),
      s("nyj-was-under", "nyj-was", "NFL", "total", "Under 43.5", "Game total", 1.94),
    ],
    props: [
      s("nyj-was-p0", "nyj-was", "NFL", "Jayden prop", "Over 49.5", "Jayden Daniels rushing yards", 1.85, "WAS"),
      s("nyj-was-p1", "nyj-was", "NFL", "Wilson receiving", "70+ yards", "Garrett Wilson receiving yards", 1.84, "NYJ"),
      s("nyj-was-p2", "nyj-was", "NFL", "Hall rush yards", "Over 59.5", "Breece Hall rushing yards", 1.87, "NYJ"),
      s("nyj-was-p3", "nyj-was", "NFL", "Rodgers pass yards", "Over 224.5", "Aaron Rodgers passing yards", 1.89, "NYJ"),
      s("nyj-was-p4", "nyj-was", "NFL", "McLaurin receiving", "60+ yards", "Terry McLaurin receiving yards", 1.85, "WAS"),
    ],
  },
  {
    id: "dal-den",
    league: "NFL",
    day: "Sunday, Sep 13",
    time: "3:25 PM CT",
    coverage: "CBS • 68°F • Clear",
    away: TEAM.DALF,
    home: TEAM.DENF,
    selections: [
      s("den-ml-dal-den", "dal-den", "NFL", "moneyline", "Broncos", "Moneyline", 1.74, "DENF", { blockedWith: ["dal-ml-dal-den", "dal-spread-dal-den"] }),
      s("dal-ml-dal-den", "dal-den", "NFL", "moneyline", "Cowboys", "Moneyline", 2.10, "DALF", { blockedWith: ["den-ml-dal-den", "den-spread-dal-den"] }),
      s("den-spread-dal-den", "dal-den", "NFL", "spread", "Broncos -3.5", "Spread", 1.91, "DENF", { blockedWith: ["dal-spread-dal-den", "dal-ml-dal-den"] }),
      s("dal-spread-dal-den", "dal-den", "NFL", "spread", "Cowboys +3.5", "Spread", 1.91, "DALF", { blockedWith: ["den-spread-dal-den", "den-ml-dal-den"] }),
      s("dal-den-over", "dal-den", "NFL", "total", "Over 45.5", "Game total", 1.88),
      s("dal-den-under", "dal-den", "NFL", "total", "Under 45.5", "Game total", 1.94),
    ],
    props: [
      s("dal-den-p0", "dal-den", "NFL", "Bo prop", "Over 224.5", "Bo Nix passing yards", 1.87, "DENF"),
      s("dal-den-p1", "dal-den", "NFL", "Dak prop", "Over 239.5", "Dak Prescott passing yards", 1.89, "DALF"),
      s("dal-den-p2", "dal-den", "NFL", "Lamb receiving", "75+ yards", "CeeDee Lamb receiving yards", 1.82, "DALF"),
      s("dal-den-p3", "dal-den", "NFL", "Dowdle rush yards", "Over 54.5", "Rico Dowdle rushing yards", 1.9, "DALF"),
      s("dal-den-p4", "dal-den", "NFL", "Sutton receiving", "60+ yards", "Courtland Sutton receiving yards", 1.86, "DENF"),
    ],
  },
  {
    id: "nyg-ari",
    league: "NFL",
    day: "Sunday, Sep 13",
    time: "3:05 PM CT",
    coverage: "FOX • 71°F • Clear",
    away: TEAM.NYG,
    home: TEAM.ARI,
    selections: [
      s("ari-ml-nyg-ari", "nyg-ari", "NFL", "moneyline", "Cardinals", "Moneyline", 1.80, "ARI", { blockedWith: ["nyg-ml-nyg-ari", "nyg-spread-nyg-ari"] }),
      s("nyg-ml-nyg-ari", "nyg-ari", "NFL", "moneyline", "Giants", "Moneyline", 2.02, "NYG", { blockedWith: ["ari-ml-nyg-ari", "ari-spread-nyg-ari"] }),
      s("ari-spread-nyg-ari", "nyg-ari", "NFL", "spread", "Cardinals -2.5", "Spread", 1.91, "ARI", { blockedWith: ["nyg-spread-nyg-ari", "nyg-ml-nyg-ari"] }),
      s("nyg-spread-nyg-ari", "nyg-ari", "NFL", "spread", "Giants +2.5", "Spread", 1.91, "NYG", { blockedWith: ["ari-spread-nyg-ari", "ari-ml-nyg-ari"] }),
      s("nyg-ari-over", "nyg-ari", "NFL", "total", "Over 43.5", "Game total", 1.88),
      s("nyg-ari-under", "nyg-ari", "NFL", "total", "Under 43.5", "Game total", 1.94),
    ],
    props: [
      s("nyg-ari-p0", "nyg-ari", "NFL", "Marvin prop", "Over 64.5", "Marvin Harrison Jr. receiving yards", 1.88, "ARI"),
      s("nyg-ari-p1", "nyg-ari", "NFL", "Malik prop", "Over 69.5", "Malik Nabers receiving yards", 1.86, "NYG"),
      s("nyg-ari-p2", "nyg-ari", "NFL", "Murray pass yards", "Over 229.5", "Kyler Murray passing yards", 1.85, "ARI"),
      s("nyg-ari-p3", "nyg-ari", "NFL", "Conner rush yards", "Over 64.5", "James Conner rushing yards", 1.88, "ARI"),
      s("nyg-ari-p4", "nyg-ari", "NFL", "Tracy rush yards", "Over 49.5", "Tyrone Tracy Jr. rushing yards", 1.91, "NYG"),
    ],
  },
  {
    id: "okc-bos",
    league: "NBA",
    day: "Wednesday, Oct 21",
    time: "6:30 PM CT",
    coverage: "ESPN",
    away: TEAM.OKC,
    home: TEAM.BOS,
    selections: [
      s("bos-ml", "okc-bos", "NBA", "moneyline", "Celtics", "Moneyline", 1.8, "BOS", { blockedWith: ["okc-ml", "okc-spread"] }),
      s("okc-ml", "okc-bos", "NBA", "moneyline", "Thunder", "Moneyline", 1.98, "OKC", { blockedWith: ["bos-ml", "bos-spread"] }),
      s("bos-spread", "okc-bos", "NBA", "spread", "Celtics -1.5", "Spread", 1.91, "BOS", { blockedWith: ["okc-spread", "okc-ml"] }),
      s("okc-spread", "okc-bos", "NBA", "spread", "Thunder +1.5", "Spread", 1.91, "OKC", { blockedWith: ["bos-spread", "bos-ml"] }),
      s("nba-over", "okc-bos", "NBA", "total", "Over 228.5", "Game total", 1.9),
      s("nba-under", "okc-bos", "NBA", "total", "Under 228.5", "Game total", 1.92),
    ],
    props: [
      s("sga-30", "okc-bos", "NBA", "Gilgeous-Alexander points", "30+ points", "Shai Gilgeous-Alexander points", 1.72, "OKC"),
      s("sga-6ast", "okc-bos", "NBA", "Gilgeous-Alexander assists", "6+ assists", "Shai Gilgeous-Alexander assists", 1.78, "OKC"),
      s("tatum-25", "okc-bos", "NBA", "Tatum points", "25+ points", "Jayson Tatum points", 1.57, "BOS"),
      s("tatum-3three", "okc-bos", "NBA", "Tatum threes", "3+ threes", "Jayson Tatum made threes", 1.74, "BOS"),
      s("chet-2blk", "okc-bos", "NBA", "Holmgren blocks", "2+ blocks", "Chet Holmgren blocks", 1.84, "OKC"),
      s("dort-2three", "okc-bos", "NBA", "Dort threes", "2+ threes", "Luguentz Dort made threes", 1.86, "OKC"),
      s("white-15", "okc-bos", "NBA", "White points", "15+ points", "Derrick White points", 1.74, "BOS"),
    ],
  },
  {
    id: "lal-nyk",
    league: "NBA",
    day: "Wednesday, Oct 21",
    time: "9:00 PM CT",
    coverage: "TNT",
    away: TEAM.NYK,
    home: TEAM.LAL,
    selections: [
      s("lal-ml", "lal-nyk", "NBA", "moneyline", "Lakers", "Moneyline", 1.86, "LAL"),
      s("nyk-ml", "lal-nyk", "NBA", "moneyline", "Knicks", "Moneyline", 1.94, "NYK"),
      s("lal-spread", "lal-nyk", "NBA", "spread", "Lakers -1.5", "Spread", 1.91, "LAL"),
      s("nyk-spread", "lal-nyk", "NBA", "spread", "Knicks +1.5", "Spread", 1.91, "NYK"),
      s("lal-over", "lal-nyk", "NBA", "total", "Over 224.5", "Game total", 1.89),
      s("lal-under", "lal-nyk", "NBA", "total", "Under 224.5", "Game total", 1.93),
    ],
    props: [
      s("brunson-25", "lal-nyk", "NBA", "Brunson points", "25+ points", "Jalen Brunson points", 1.62, "NYK"),
      s("bridges-2three", "lal-nyk", "NBA", "Bridges threes", "2+ threes", "Mikal Bridges made threes", 1.55, "NYK"),
      s("luka-8ast", "lal-nyk", "NBA", "Doncic assists", "8+ assists", "Luka Doncic assists", 1.8, "LAL"),
      s("reaves-20", "lal-nyk", "NBA", "Reaves points", "20+ points", "Austin Reaves points", 1.88, "LAL", { suspended: true }),
      s("towns-10reb", "lal-nyk", "NBA", "Towns rebounds", "10+ rebounds", "Karl-Anthony Towns rebounds", 1.68, "NYK"),
    ],
  },
  {
    id: "den-mil",
    league: "NBA",
    day: "Thursday, Oct 22",
    time: "7:00 PM CT",
    coverage: "ESPN",
    away: TEAM.DEN,
    home: TEAM.MIL,
    selections: [
      s("mil-ml", "den-mil", "NBA", "moneyline", "Bucks", "Moneyline", 2.02, "MIL"),
      s("den-ml", "den-mil", "NBA", "moneyline", "Nuggets", "Moneyline", 1.78, "DEN"),
      s("mil-spread", "den-mil", "NBA", "spread", "Bucks +2.5", "Spread", 1.9, "MIL"),
      s("den-spread", "den-mil", "NBA", "spread", "Nuggets -2.5", "Spread", 1.92, "DEN"),
      s("den-over", "den-mil", "NBA", "total", "Over 232.5", "Game total", 1.88),
      s("den-under", "den-mil", "NBA", "total", "Under 232.5", "Game total", 1.94),
    ],
    props: [
      s("jokic-triple", "den-mil", "NBA", "Jokic triple-double", "Triple-double", "Nikola Jokic triple-double", 3.8, "DEN"),
      s("giannis-30", "den-mil", "NBA", "Antetokounmpo points", "30+ points", "Giannis Antetokounmpo points", 1.66, "MIL"),
      s("jokic-10ast", "den-mil", "NBA", "Jokic assists", "10+ assists", "Nikola Jokic assists", 1.95, "DEN"),
      s("giannis-10reb", "den-mil", "NBA", "Antetokounmpo rebounds", "10+ rebounds", "Giannis Antetokounmpo rebounds", 1.58, "MIL"),
      s("murray-20", "den-mil", "NBA", "Murray points", "20+ points", "Jamal Murray points", 1.71, "DEN"),
      s("lillard-6ast", "den-mil", "NBA", "Lillard assists", "6+ assists", "Damian Lillard assists", 1.79, "MIL"),
      s("gordon-8reb", "den-mil", "NBA", "Gordon rebounds", "8+ rebounds", "Aaron Gordon rebounds", 1.83, "DEN"),
    ],
  },
  {
    id: "edm-col",
    league: "NHL",
    day: "Friday, Oct 9",
    time: "8:00 PM CT",
    coverage: "ESPN+",
    away: TEAM.EDM,
    home: TEAM.COL,
    selections: [
      s("col-ml", "edm-col", "NHL", "moneyline", "Avalanche", "Moneyline", 1.84, "COL", { blockedWith: ["edm-ml", "edm-puck"] }),
      s("edm-ml", "edm-col", "NHL", "moneyline", "Oilers", "Moneyline", 1.96, "EDM", { blockedWith: ["col-ml", "col-puck"] }),
      s("col-puck", "edm-col", "NHL", "spread", "Avalanche -1.5", "Puck line", 2.38, "COL", { blockedWith: ["edm-puck", "edm-ml"] }),
      s("edm-puck", "edm-col", "NHL", "spread", "Oilers +1.5", "Puck line", 1.58, "EDM", { blockedWith: ["col-puck", "col-ml"] }),
      s("nhl-over", "edm-col", "NHL", "total", "Over 6.5", "Game total", 1.82),
      s("nhl-under", "edm-col", "NHL", "total", "Under 6.5", "Game total", 2.0),
    ],
    props: [
      s("mcdavid-point", "edm-col", "NHL", "McDavid points", "2+ points", "Connor McDavid points", 1.88, "EDM"),
      s("mack-4shot", "edm-col", "NHL", "MacKinnon shots", "4+ shots", "Nathan MacKinnon shots", 1.72, "COL"),
      s("drai-goal", "edm-col", "NHL", "Draisaitl anytime goal", "Anytime goal", "Leon Draisaitl anytime goal", 2.12, "EDM"),
      s("makar-point", "edm-col", "NHL", "Makar point", "1+ point", "Cale Makar points", 1.59, "COL"),
      s("skinner-28save", "edm-col", "NHL", "Skinner saves", "28+ saves", "Stuart Skinner saves", 1.86, "EDM", { suspended: true }),
    ],
  },
  {
    id: "nyr-tor",
    league: "NHL",
    day: "Friday, Oct 9",
    time: "6:00 PM CT",
    coverage: "NHL Network",
    away: TEAM.NYR,
    home: TEAM.TOR,
    selections: [
      s("tor-ml", "nyr-tor", "NHL", "moneyline", "Maple Leafs", "Moneyline", 1.78, "TOR"),
      s("nyr-ml", "nyr-tor", "NHL", "moneyline", "Rangers", "Moneyline", 2.04, "NYR"),
      s("tor-puck", "nyr-tor", "NHL", "spread", "Maple Leafs -1.5", "Puck line", 2.45, "TOR"),
      s("nyr-puck", "nyr-tor", "NHL", "spread", "Rangers +1.5", "Puck line", 1.54, "NYR"),
      s("tor-over", "nyr-tor", "NHL", "total", "Over 6.5", "Game total", 1.91),
      s("tor-under", "nyr-tor", "NHL", "total", "Under 6.5", "Game total", 1.91),
    ],
    props: [
      s("matthews-4shot", "nyr-tor", "NHL", "Matthews shots", "4+ shots", "Auston Matthews shots", 1.67, "TOR"),
      s("panarin-point", "nyr-tor", "NHL", "Panarin point", "1+ point", "Artemi Panarin points", 1.61, "NYR"),
      s("nylander-goal", "nyr-tor", "NHL", "Nylander anytime goal", "Anytime goal", "William Nylander anytime goal", 2.25, "TOR"),
      s("shesty-30save", "nyr-tor", "NHL", "Shesterkin saves", "30+ saves", "Igor Shesterkin saves", 1.94, "NYR"),
      s("rielly-point", "nyr-tor", "NHL", "Rielly point", "1+ point", "Morgan Rielly points", 1.92, "TOR"),
    ],
  },
  {
    id: "vgk-dal",
    league: "NHL",
    day: "Saturday, Oct 10",
    time: "7:30 PM CT",
    coverage: "ESPN+",
    away: TEAM.VGK,
    home: TEAM.DAL,
    selections: [
      s("dal-ml", "vgk-dal", "NHL", "moneyline", "Stars", "Moneyline", 1.82, "DAL"),
      s("vgk-ml", "vgk-dal", "NHL", "moneyline", "Golden Knights", "Moneyline", 1.99, "VGK"),
      s("dal-puck", "vgk-dal", "NHL", "spread", "Stars -1.5", "Puck line", 2.4, "DAL"),
      s("vgk-puck", "vgk-dal", "NHL", "spread", "Golden Knights +1.5", "Puck line", 1.57, "VGK"),
      s("dal-over", "vgk-dal", "NHL", "total", "Over 5.5", "Game total", 1.76),
      s("dal-under", "vgk-dal", "NHL", "total", "Under 5.5", "Game total", 2.08),
    ],
    props: [
      s("robo-3shot", "vgk-dal", "NHL", "Robertson shots", "3+ shots", "Jason Robertson shots", 1.56, "DAL"),
      s("eichel-point", "vgk-dal", "NHL", "Eichel point", "1+ point", "Jack Eichel points", 1.65, "VGK"),
      s("hintz-goal", "vgk-dal", "NHL", "Hintz anytime goal", "Anytime goal", "Roope Hintz anytime goal", 2.42, "DAL"),
      s("stone-2point", "vgk-dal", "NHL", "Stone points", "2+ points", "Mark Stone points", 2.55, "VGK"),
      s("heiskanen-3shot", "vgk-dal", "NHL", "Heiskanen shots", "3+ shots", "Miro Heiskanen shots", 1.83, "DAL"),
    ],
  },
];

type AvailabilityStatus = "Out" | "Questionable" | "Probable" | "Day-to-day";
type TeamAvailability = {
  lineup: Array<[position: string, player: string]>;
  injuries: Array<[player: string, detail: string, status: AvailabilityStatus]>;
};

const availability = (lineup: TeamAvailability["lineup"], injuries: TeamAvailability["injuries"]): TeamAvailability => ({ lineup, injuries });

const TEAM_AVAILABILITY: Record<string, TeamAvailability> = {
  KC: availability([["QB", "Patrick Mahomes"], ["RB", "Isiah Pacheco"], ["WR", "Xavier Worthy"], ["WR", "Rashee Rice"], ["WR", "Marquise Brown"], ["TE", "Travis Kelce"], ["LT", "Wanya Morris"], ["LG", "Joe Thuney"], ["C", "Creed Humphrey"], ["RG", "Trey Smith"], ["RT", "Jawaan Taylor"]], [["Rashee Rice", "Hamstring • limited", "Questionable"], ["Jawaan Taylor", "Knee • full practice", "Probable"]]),
  BUF: availability([["QB", "Josh Allen"], ["RB", "James Cook"], ["WR", "Khalil Shakir"], ["WR", "Keon Coleman"], ["WR", "Curtis Samuel"], ["TE", "Dalton Kincaid"], ["LT", "Dion Dawkins"], ["LG", "David Edwards"], ["C", "Connor McGovern"], ["RG", "O'Cyrus Torrence"], ["RT", "Spencer Brown"]], [["Keon Coleman", "Shoulder • limited", "Questionable"], ["Matt Milano", "Hamstring", "Out"]]),
  SF: availability([["QB", "Brock Purdy"], ["RB", "Christian McCaffrey"], ["WR", "Brandon Aiyuk"], ["WR", "Deebo Samuel"], ["WR", "Jauan Jennings"], ["TE", "George Kittle"], ["LT", "Trent Williams"], ["LG", "Aaron Banks"], ["C", "Jake Brendel"], ["RG", "Dominick Puni"], ["RT", "Colton McKivitz"]], [["Christian McCaffrey", "Calf • limited", "Questionable"], ["Talanoa Hufanga", "Wrist", "Out"]]),
  PHI: availability([["QB", "Jalen Hurts"], ["RB", "Saquon Barkley"], ["WR", "A.J. Brown"], ["WR", "DeVonta Smith"], ["WR", "Jahan Dotson"], ["TE", "Dallas Goedert"], ["LT", "Jordan Mailata"], ["LG", "Landon Dickerson"], ["C", "Cam Jurgens"], ["RG", "Mekhi Becton"], ["RT", "Lane Johnson"]], [["Lane Johnson", "Groin • limited", "Questionable"]]),
  GB: availability([["QB", "Jordan Love"], ["RB", "Josh Jacobs"], ["WR", "Jayden Reed"], ["WR", "Romeo Doubs"], ["WR", "Christian Watson"], ["TE", "Tucker Kraft"], ["LT", "Rasheed Walker"], ["LG", "Elgton Jenkins"], ["C", "Josh Myers"], ["RG", "Sean Rhyan"], ["RT", "Zach Tom"]], [["Christian Watson", "Knee", "Out"], ["Elgton Jenkins", "Ankle • full practice", "Probable"]]),
  DET: availability([["QB", "Jared Goff"], ["RB", "Jahmyr Gibbs"], ["WR", "Amon-Ra St. Brown"], ["WR", "Jameson Williams"], ["WR", "Tim Patrick"], ["TE", "Sam LaPorta"], ["LT", "Taylor Decker"], ["LG", "Graham Glasgow"], ["C", "Frank Ragnow"], ["RG", "Kevin Zeitler"], ["RT", "Penei Sewell"]], [["Taylor Decker", "Shoulder • limited", "Questionable"]]),
  CIN: availability([["QB", "Joe Burrow"], ["RB", "Chase Brown"], ["WR", "Ja'Marr Chase"], ["WR", "Tee Higgins"], ["WR", "Andrei Iosivas"], ["TE", "Mike Gesicki"], ["LT", "Orlando Brown Jr."], ["LG", "Cordell Volson"], ["C", "Ted Karras"], ["RG", "Alex Cappa"], ["RT", "Amarius Mims"]], [["Tee Higgins", "Quad \u2022 limited", "Questionable"], ["Sheldon Rankins", "Illness \u2022 full practice", "Probable"]]),
  BAL: availability([["QB", "Lamar Jackson"], ["RB", "Derrick Henry"], ["WR", "Zay Flowers"], ["WR", "Rashod Bateman"], ["WR", "Nelson Agholor"], ["TE", "Mark Andrews"], ["LT", "Ronnie Stanley"], ["LG", "Andrew Vorhees"], ["C", "Tyler Linderbaum"], ["RG", "Daniel Faalele"], ["RT", "Roger Rosengarten"]], [["Ronnie Stanley", "Ankle \u2022 limited", "Questionable"], ["Marlon Humphrey", "Calf", "Out"]]),
  NE: availability([["QB", "Drake Maye"], ["RB", "Rhamondre Stevenson"], ["WR", "Stefon Diggs"], ["WR", "DeMario Douglas"], ["WR", "Kayshon Boutte"], ["TE", "Hunter Henry"], ["LT", "Will Campbell"], ["LG", "Cole Strange"], ["C", "Garrett Bradbury"], ["RG", "Mike Onwenu"], ["RT", "Morgan Moses"]], [["Stefon Diggs", "Knee \u2022 veteran rest day", "Probable"], ["Christian Gonzalez", "Hamstring", "Out"]]),
  MIA: availability([["QB", "Tua Tagovailoa"], ["RB", "De'Von Achane"], ["WR", "Tyreek Hill"], ["WR", "Jaylen Waddle"], ["WR", "Malik Washington"], ["TE", "Jonnu Smith"], ["LT", "Patrick Paul"], ["LG", "Robert Jones"], ["C", "Aaron Brewer"], ["RG", "James Daniels"], ["RT", "Austin Jackson"]], [["Tyreek Hill", "Wrist \u2022 limited", "Questionable"], ["Austin Jackson", "Knee", "Out"]]),
  IND: availability([["QB", "Anthony Richardson"], ["RB", "Jonathan Taylor"], ["WR", "Michael Pittman Jr."], ["WR", "Josh Downs"], ["WR", "Alec Pierce"], ["TE", "Tyler Warren"], ["LT", "Bernhard Raimann"], ["LG", "Quenton Nelson"], ["C", "Tanor Bortolini"], ["RG", "Matt Goncalves"], ["RT", "Braden Smith"]], [["Josh Downs", "Toe \u2022 limited", "Questionable"]]),
  HOU: availability([["QB", "C.J. Stroud"], ["RB", "Joe Mixon"], ["WR", "Nico Collins"], ["WR", "Christian Kirk"], ["WR", "Jayden Higgins"], ["TE", "Dalton Schultz"], ["LT", "Cam Robinson"], ["LG", "Tytus Howard"], ["C", "Jarrett Patterson"], ["RG", "Ed Ingram"], ["RT", "Blake Fisher"]], [["Joe Mixon", "Ankle \u2022 limited", "Questionable"], ["Tank Dell", "Knee", "Out"]]),
  OKC: availability([["G", "Shai Gilgeous-Alexander"], ["G", "Luguentz Dort"], ["F", "Jalen Williams"], ["F", "Chet Holmgren"], ["C", "Isaiah Hartenstein"]], [["Alex Caruso", "Hip • game-time decision", "Questionable"]]),
  BOS: availability([["G", "Jrue Holiday"], ["G", "Derrick White"], ["F", "Jaylen Brown"], ["F", "Jayson Tatum"], ["C", "Kristaps Porzingis"]], [["Kristaps Porzingis", "Calf • minutes monitored", "Questionable"], ["Sam Hauser", "Back", "Out"]]),
  LAL: availability([["G", "Luka Doncic"], ["G", "Austin Reaves"], ["F", "LeBron James"], ["F", "Rui Hachimura"], ["C", "Jaxson Hayes"]], [["Austin Reaves", "Ankle • game-time decision", "Questionable"]]),
  NYK: availability([["G", "Jalen Brunson"], ["G", "Mikal Bridges"], ["F", "Josh Hart"], ["F", "OG Anunoby"], ["C", "Karl-Anthony Towns"]], [["Mitchell Robinson", "Ankle", "Out"]]),
  DEN: availability([["G", "Jamal Murray"], ["G", "Christian Braun"], ["F", "Michael Porter Jr."], ["F", "Aaron Gordon"], ["C", "Nikola Jokic"]], [["Aaron Gordon", "Calf • game-time decision", "Questionable"]]),
  MIL: availability([["G", "Damian Lillard"], ["G", "AJ Green"], ["F", "Kyle Kuzma"], ["F", "Giannis Antetokounmpo"], ["C", "Brook Lopez"]], [["Giannis Antetokounmpo", "Knee • full practice", "Probable"]]),
  EDM: availability([["LW", "Ryan Nugent-Hopkins"], ["C", "Connor McDavid"], ["RW", "Zach Hyman"], ["D", "Evan Bouchard"], ["G", "Stuart Skinner"]], [["Evander Kane", "Lower body", "Out"], ["Stuart Skinner", "Illness", "Day-to-day"]]),
  COL: availability([["LW", "Artturi Lehkonen"], ["C", "Nathan MacKinnon"], ["RW", "Mikko Rantanen"], ["D", "Cale Makar"], ["G", "Alexandar Georgiev"]], [["Valeri Nichushkin", "Upper body", "Day-to-day"]]),
  NYR: availability([["LW", "Artemi Panarin"], ["C", "Mika Zibanejad"], ["RW", "Alexis Lafreniere"], ["D", "Adam Fox"], ["G", "Igor Shesterkin"]], [["Filip Chytil", "Upper body", "Out"]]),
  TOR: availability([["LW", "Matthew Knies"], ["C", "Auston Matthews"], ["RW", "William Nylander"], ["D", "Morgan Rielly"], ["G", "Joseph Woll"]], [["Joseph Woll", "Lower body • morning skate", "Questionable"]]),
  VGK: availability([["LW", "Ivan Barbashev"], ["C", "Jack Eichel"], ["RW", "Mark Stone"], ["D", "Shea Theodore"], ["G", "Adin Hill"]], [["Mark Stone", "Maintenance • full practice", "Probable"]]),
  DAL: availability([["LW", "Jason Robertson"], ["C", "Roope Hintz"], ["RW", "Wyatt Johnston"], ["D", "Miro Heiskanen"], ["G", "Jake Oettinger"]], [["Mason Marchment", "Upper body", "Day-to-day"]]),
};

const PREBUILTS: Record<LeagueId, Prebuilt[]> = {
  NFL: [
    {
      id: "arrowhead-air",
      title: "Arrowhead air attack",
      reason: "Kansas City is at home, with Patrick Mahomes and Josh Allen leading two aggressive passing attacks in a high-total game.",
      evidence: ["KC at home", "47.5 game total", "Mahomes 275+ in 3 of 4"],
      gameId: "kc-buf",
      legIds: ["kc-ml", "kc-over", "mahomes-275", "kelce-6rec"],
      popular: "428 added today",
    },
    {
      id: "birds-ground",
      title: "Philly controls the clock",
      reason: "The Eagles’ home rushing advantage pairs with a short spread and Hurts’ designed-run usage.",
      evidence: ["PHI home favorite", "Hurts 40+ in 4 straight"],
      gameId: "sf-phi",
      legIds: ["phi-ml", "hurts-rush", "brown-75"],
      popular: "264 added today",
    },
  ],
  NBA: [
    {
      id: "two-stars",
      title: "Two stars, one stage",
      reason: "Both primary scorers open on national TV after finishing last season with sustained high-volume usage.",
      evidence: ["SGA 30+ in 5 of 6", "Tatum 25+ at home"],
      gameId: "okc-bos",
      legIds: ["nba-over", "sga-30", "tatum-25"],
      popular: "391 added today",
    },
    {
      id: "mile-high-creation",
      title: "Mile-high creation",
      reason: "Denver’s offense runs through Jokic, while Milwaukee’s pace creates extra scoring and assist chances.",
      evidence: ["Jokic 10+ assists in 4 of 5", "232.5 total"],
      gameId: "den-mil",
      legIds: ["den-ml", "den-over", "jokic-10ast"],
      popular: "203 added today",
    },
  ],
  NHL: [
    {
      id: "western-firepower",
      title: "Western firepower",
      reason: "Elite top lines meet in Colorado, with both teams leaning on their stars for shot volume and power-play creation.",
      evidence: ["MacKinnon 4+ shots in 3 straight", "McDavid multi-point form"],
      gameId: "edm-col",
      legIds: ["nhl-over", "mcdavid-point", "mack-4shot"],
      popular: "187 added today",
    },
    {
      id: "original-six-stars",
      title: "Original Six spotlight",
      reason: "Toronto’s home matchup favors its top shooting unit, while New York continues to create through Panarin.",
      evidence: ["Matthews 4+ shot average", "Panarin point in 6 of 8"],
      gameId: "nyr-tor",
      legIds: ["tor-over", "matthews-4shot", "panarin-point"],
      popular: "155 added today",
    },
  ],
};

const ALL_SELECTIONS = GAMES.flatMap((game) => [...game.selections, ...game.props]);
// Non-sports market picks so the follow feed can show any kind of combo (crypto
// windows, mention markets), not only sports parlays. The league field is unused
// by the feed for these — it renders the group as the subtitle and no team chip.
const MARKET_SELECTIONS: Selection[] = [
  s("mkt-btc-up", "market-btc", "NFL", "BTC • 10:00–10:05 AM window", "Up", "Bitcoin price up", 1.9),
  s("mkt-eth-up", "market-eth", "NFL", "ETH • 10:00–10:05 AM window", "Up", "Ethereum price up", 1.85),
  s("mkt-sol-down", "market-sol", "NFL", "SOL • 10:00–10:05 AM window", "Down", "Solana price down", 2.14),
];
const BY_ID = new Map([...ALL_SELECTIONS, ...MARKET_SELECTIONS].map((selection) => [selection.id, selection]));

const MONTH_ORDER: Record<string, number> = {
  Jan: 0,
  Feb: 1,
  Mar: 2,
  Apr: 3,
  May: 4,
  Jun: 5,
  Jul: 6,
  Aug: 7,
  Sep: 8,
  Oct: 9,
  Nov: 10,
  Dec: 11,
};

function gameStartValue(game: Game) {
  const date = game.day.match(/([A-Z][a-z]{2}) (\d{1,2})$/);
  const time = game.time.match(/(\d{1,2}):(\d{2}) (AM|PM)/);
  if (!date || !time) return Number.MAX_SAFE_INTEGER;

  const [, month, day] = date;
  const [, rawHour, minute, period] = time;
  const monthIndex = MONTH_ORDER[month];
  if (monthIndex === undefined) return Number.MAX_SAFE_INTEGER;
  const hour = (Number(rawHour) % 12) + (period === "PM" ? 12 : 0);
  return Date.UTC(2026, monthIndex, Number(day), hour, Number(minute));
}

function gamesByStart(games: Game[]) {
  return [...games].sort((a, b) => gameStartValue(a) - gameStartValue(b));
}

function multiplierFor(selections: Selection[]) {
  if (!selections.length) return 1;
  return Math.round(selections.reduce((total, selection) => total * selection.multiplier, 1) * 10) / 10;
}

function formatMultiplier(value: number, maxFractionDigits = 2) {
  const factor = 10 ** maxFractionDigits;
  const rounded = Math.round((value + Number.EPSILON) * factor) / factor;
  return `${rounded.toFixed(maxFractionDigits).replace(/\.?0+$/, "")}x`;
}

/* ── Alt-market shape classification ──────────────────────────────────────────
 * Implements the Default-Surface Treatment brief. Every alt market is
 * classified by the shape of its outcome distribution:
 *
 *   accumulating  counting stat, unbounded, right-skewed. Under demand is low.
 *                 Default surface is the milestone ladder (25+, 50+, 75+).
 *   symmetric     bounded / peak / structurally two-sided. The under is a real
 *                 side. Default surface is one anchored line, Higher and Lower.
 *   binary        no numeric line at all. Native Yes/No, never a ladder.
 *
 * ALT_LOWER_SHARE holds observed lower-side handle share, so the 20% / 40%
 * cutoffs stay parameters rather than verdicts baked into each market. The
 * brief flags both cutoffs as pending a fuller handle pull.
 */
type MarketShape = "accumulating" | "symmetric" | "binary";
type AltView = "milestones" | "twoSided";

/* Jersey numbers read as noise for pro leagues where the player name is enough,
   but they disambiguate in college sport. A context rather than a prop because
   six separate surfaces render the player identity line. */
// Jersey numbers default off: they read as college-sports detail, and the
// POSITION • STAT subtitle is tighter without them.
const JerseyNumbersContext = createContext(false);
type MarketShapeVerdict = { shape: MarketShape; basis: "data" | "structural"; lowerShare?: number; gray: boolean };

const ALT_LOWER_CUTOFF_LOW = 0.20;
const ALT_LOWER_CUTOFF_HIGH = 0.40;

// Observed lower-side share of alt handle, keyed on the metric label that
// playerMetric() already derives. Source: brief section 4 (confidence "D").
const ALT_LOWER_SHARE: Record<string, number> = {
  "Passing yards": .098,
  "Rushing yards": .090,
  "Receiving yards": .062,
  "Receptions": .062,
  "Passing touchdowns": .025,
  "Scrimmage yards": .082,
  "Field goals made": .009,
  "Extra points made": .153,
  "Kicking points": .308,
  "Interceptions thrown": .467,
  "Longest rush": .688,
  "Longest reception": .496,
  "Longest completion": .713,
};

// Structural fallback for markets with no handle data yet (brief section 3.3).
const ALT_SYMMETRIC_PATTERNS = /longest|interception|turnover|spread|puck line|run line|total (goals|runs|points|games|corners|rounds|breaks)/i;

function marketShapeFor(selection: Selection): MarketShapeVerdict {
  const metric = playerMetric(selection);
  // 1. No numeric line means native binary. Never graft a ladder onto these.
  if (metric.binary) return { shape: "binary", basis: "structural", gray: false };
  // 2. Observed handle share decides when we have it.
  const lowerShare = ALT_LOWER_SHARE[metric.label];
  if (lowerShare !== undefined) {
    if (lowerShare > ALT_LOWER_CUTOFF_HIGH) return { shape: "symmetric", basis: "data", lowerShare, gray: false };
    return { shape: "accumulating", basis: "data", lowerShare, gray: lowerShare >= ALT_LOWER_CUTOFF_LOW };
  }
  // 3. Structural heuristic: bounded / peak / two-sided reads symmetric,
  //    everything else is an accumulating counting stat.
  const text = `${metric.label} ${selection.group}`;
  if (ALT_SYMMETRIC_PATTERNS.test(text)) return { shape: "symmetric", basis: "structural", gray: false };
  return { shape: "accumulating", basis: "structural", gray: false };
}

/* Derived lower side. The fixtures only carry the over/higher row for player
 * props (game totals already carry both), so the paired side is derived the
 * same way the milestone ladder is. Returns null when the market should not
 * have one, which is also what a feed with no priced under looks like: callers
 * fall back to the ladder rather than rendering a dead button. */
const ALT_BOOK_HOLD = 1.047; // matches the fixtures' own game-total hold

/* Native binary markets get a real No side, not a ladder rung. */
function propBinaryNoSide(selection: Selection): Selection | null {
  const implied = 1 / selection.multiplier;
  const remaining = ALT_BOOK_HOLD - implied;
  if (remaining <= 0.02) return null;
  return {
    ...selection,
    id: `${selection.id}-no`,
    label: `No ${selection.label}`,
    multiplier: Math.round((1 / remaining) * 100) / 100,
    blockedWith: [...(selection.blockedWith ?? []), selection.id],
  };
} // matches the fixtures' own game-total hold

/* Alt lines for a prop: five lines centred on the market's own line, stepped the
 * same way the milestone ladder steps. Moving the line reprices both sides —
 * a higher line lengthens Higher and shortens Lower. */
function propAltLines(selection: Selection): { lines: number[]; baseIndex: number } {
  const metric = playerMetric(selection);
  const step = propLineStep(selection);
  // Milestones such as 75+ or 6+ become sportsbook-style H/L anchors at 74.5 and
  // 5.5: every two-sided line sits on a half so neither side can push. This used
  // to apply to yardage only, which left receptions and threes on whole numbers.
  const base = Number.isInteger(metric.threshold) ? metric.threshold - 0.5 : metric.threshold;
  const lines = [-2, -1, 0, 1, 2].map((offset) => Math.max(step, Math.round((base + offset * step) * 10) / 10));
  return { lines: [...new Set(lines)], baseIndex: lines.indexOf(base) === -1 ? 2 : lines.indexOf(base) };
}

/* Implied probability shifts a fixed amount per step away from the market's own
 * line, then converts back to a price at the fixtures' hold. */
function propSidesAt(selection: Selection, lineIndex: number, baseIndex: number, line: number): { higher: Selection; lower: Selection | null } {
  const metric = playerMetric(selection);
  const steps = lineIndex - baseIndex;
  const baseImplied = 1 / selection.multiplier;
  const implied = Math.min(0.9, Math.max(0.1, baseImplied - steps * 0.09));
  const higherMultiplier = Math.round((1 / implied) * 100) / 100;
  const remaining = ALT_BOOK_HOLD - implied;
  const suffix = metric.unit ? ` ${metric.unit}` : "";
  const higher: Selection = steps === 0 ? selection : {
    ...selection,
    id: `${selection.id}-line-${String(line).replace(".", "-")}`,
    label: `Over ${line}${suffix}`,
    multiplier: higherMultiplier,
    blockedWith: [...(selection.blockedWith ?? []), selection.id],
  };
  const lower: Selection | null = remaining <= 0.02 ? null : {
    ...selection,
    id: `${higher.id}-lower`,
    label: `Under ${line}${suffix}`,
    multiplier: Math.round((1 / remaining) * 100) / 100,
    blockedWith: [...(selection.blockedWith ?? []), selection.id, higher.id],
  };
  return { higher, lower };
}

function propLowerSide(selection: Selection): Selection | null {
  const metric = playerMetric(selection);
  if (metric.binary) return null;
  const implied = 1 / selection.multiplier;
  const remaining = ALT_BOOK_HOLD - implied;
  if (remaining <= 0.02) return null;
  const multiplier = Math.round((1 / remaining) * 100) / 100;
  const line = metric.threshold;
  return {
    ...selection,
    id: `${selection.id}-lower`,
    label: `Under ${line}${metric.unit ? ` ${metric.unit}` : ""}`,
    multiplier,
    blockedWith: [...(selection.blockedWith ?? []), selection.id],
  };
}

function propLineStep(selection: Selection) {
  const rawThreshold = Number(selection.label.match(/\d+(?:\.\d+)?/)?.[0] ?? 1);
  const detail = selection.detail.toLowerCase();
  return detail.includes("passing yards")
    ? 25
    : detail.includes("rushing yards") || detail.includes("receiving yards") || detail.includes("scrimmage yards")
      ? 25
      : detail.includes("points") && selection.league === "NBA"
        ? 5
        : detail.includes("receptions")
          ? 2
          : detail.includes("assists") && rawThreshold >= 6
            ? 2
            : detail.includes("rebounds") && rawThreshold >= 8
              ? 2
        : detail.includes("saves")
          ? 5
          : 1;
}

function propMilestones(selection: Selection) {
  // A market with no numeric line has no ladder. Anytime touchdown is one
  // outcome, not the first rung of 1+/2+/3+/4+/5+.
  if (playerMetric(selection).binary) return [selection];
  const rawThreshold = Number(selection.label.match(/\d+(?:\.\d+)?/)?.[0] ?? 1);
  const step = propLineStep(selection);
  const normalizedThreshold = rawThreshold > 1
    ? Math.max(step, Math.round(rawThreshold / step) * step)
    : 1;
  const thresholds = normalizedThreshold <= step
    ? [normalizedThreshold, normalizedThreshold + step, normalizedThreshold + step * 2, normalizedThreshold + step * 3, normalizedThreshold + step * 4]
    : [Math.max(step, normalizedThreshold - step * 2), Math.max(step, normalizedThreshold - step), normalizedThreshold, normalizedThreshold + step, normalizedThreshold + step * 2]
      .filter((threshold, index, values) => values.indexOf(threshold) === index);
  const baseIndex = thresholds.indexOf(normalizedThreshold);
  const milestoneIds = thresholds.map((_, index) => index === baseIndex ? selection.id : `${selection.id}-milestone-${index}`);

  return thresholds.map((threshold, index) => ({
    ...selection,
    id: milestoneIds[index],
    label: `${threshold}+`,
    multiplier: Math.max(1.08, Math.round((selection.multiplier + (index - baseIndex) * 0.55) * 100) / 100),
    blockedWith: [...(selection.blockedWith ?? []), ...milestoneIds.filter((id) => id !== milestoneIds[index])],
  }));
}

function parlayLegCopy(selection: Selection) {
  if (selection.group === "moneyline") return `${selection.label} to win`;
  if (selection.group === "total") return `Game total ${selection.label.toLowerCase()}`;
  if (selection.group === "spread") return `${selection.label} spread`;

  const yardage = selection.detail.match(/^(.*) (passing|rushing|receiving|scrimmage) yards$/);
  if (yardage && /^(Over|Under) /i.test(selection.label)) {
    return `${yardage[1]} ${selection.label.toLowerCase()} ${yardage[2]} yards`;
  }

  const countedStat = selection.label.match(/^(\d+\+)\s+(.+)$/);
  if (countedStat && selection.detail.toLowerCase().endsWith(countedStat[2].toLowerCase())) {
    const subject = selection.detail.slice(0, -countedStat[2].length).trim();
    return `${subject} ${selection.label}`;
  }

  if (/^Anytime (touchdown|goal)$/i.test(selection.label)) {
    return selection.detail;
  }

  if (selection.detail.toLowerCase().endsWith(selection.label.toLowerCase())) {
    return selection.detail;
  }

  return `${selection.detail}: ${selection.label}`;
}

function slipLegDetail(selection: Selection) {
  if (selection.detail === "Winner") return "Game winner";
  const metric = playerMetric(selection);
  const compactSuffix = selection.detail
    .slice(metric.player.length)
    .replace(/anytime touchdown$/i, "anytime TD");
  /* Player-market cards retain full names. The denser slip follows the sports
     scorecard convention: first initial + last name, plus compact stat copy. */
  if (metric.player !== selection.detail) {
    const nameParts = metric.player.trim().split(/\s+/);
    if (nameParts.length > 1) {
      return `${nameParts[0].charAt(0).toUpperCase()}. ${nameParts.at(-1)}${compactSuffix}`;
    }
  }
  return selection.detail.replace(/anytime touchdown$/i, "anytime TD");
}

function TeamChip({ team, size = "md" }: { team: Team; size?: "sm" | "md" | "lg" }) {
  return (
    <span
      className={`teamChip teamChip--${size}`}
      style={{ backgroundColor: team.color, color: team.ink }}
      aria-label={`${team.city} ${team.name}`}
      data-token-inspector-label="Team identity chip"
      data-token-inspector="Identity: official team palette (content imagery exception); Radius: --radius-control-pill; Typography: Steradian Bold"
    >
      {team.abbr}
    </span>
  );
}

type RecentTeamGame = { opponent: string; venue: "vs" | "@"; result: string; won: boolean; date: string };
type PlayerMetric = { player: string; label: string; unit: string; threshold: number; binary: boolean };
type PlayerProfile = { position: string; number: string };

const PLAYER_PROFILES: Record<string, PlayerProfile> = {
  "Amon-Ra St. Brown": { position: "WR", number: "14" },
  "Josh Jacobs": { position: "RB", number: "8" },
  "Derrick Henry": { position: "RB", number: "22" },
  "Joe Burrow": { position: "QB", number: "9" },
  "Tee Higgins": { position: "WR", number: "5" },
  "De'Von Achane": { position: "RB", number: "28" },
  "Jaylen Waddle": { position: "WR", number: "17" },
  "Rhamondre Stevenson": { position: "RB", number: "38" },
  "Nico Collins": { position: "WR", number: "12" },
  "Joe Mixon": { position: "RB", number: "28" },
  "Michael Pittman Jr.": { position: "WR", number: "11" },
  "Trevor Lawrence": { position: "QB", number: "16" },
  "Travis Etienne Jr.": { position: "RB", number: "1" },
  "Calvin Ridley": { position: "WR", number: "0" },
  "Tony Pollard": { position: "RB", number: "20" },
  "Amari Cooper": { position: "WR", number: "2" },
  "Najee Harris": { position: "RB", number: "22" },
  "Russell Wilson": { position: "QB", number: "3" },
  "Sam Darnold": { position: "QB", number: "14" },
  "Aaron Jones": { position: "RB", number: "33" },
  "DJ Moore": { position: "WR", number: "2" },
  "D'Andre Swift": { position: "RB", number: "4" },
  "Baker Mayfield": { position: "QB", number: "6" },
  "Rachaad White": { position: "RB", number: "1" },
  "Chris Godwin": { position: "WR", number: "14" },
  "Alvin Kamara": { position: "RB", number: "41" },
  "Chris Olave": { position: "WR", number: "12" },
  "Kirk Cousins": { position: "QB", number: "18" },
  "Drake London": { position: "WR", number: "5" },
  "Bryce Young": { position: "QB", number: "9" },
  "Chuba Hubbard": { position: "RB", number: "30" },
  "Matthew Stafford": { position: "QB", number: "9" },
  "Kyren Williams": { position: "RB", number: "23" },
  "DK Metcalf": { position: "WR", number: "14" },
  "Jakobi Meyers": { position: "WR", number: "16" },
  "J.K. Dobbins": { position: "RB", number: "27" },
  "Ladd McConkey": { position: "WR", number: "15" },
  "Garrett Wilson": { position: "WR", number: "17" },
  "Breece Hall": { position: "RB", number: "20" },
  "Aaron Rodgers": { position: "QB", number: "8" },
  "Terry McLaurin": { position: "WR", number: "17" },
  "CeeDee Lamb": { position: "WR", number: "88" },
  "Rico Dowdle": { position: "RB", number: "23" },
  "Courtland Sutton": { position: "WR", number: "14" },
  "Kyler Murray": { position: "QB", number: "1" },
  "James Conner": { position: "RB", number: "6" },
  "Tyrone Tracy Jr.": { position: "RB", number: "29" },
  "Luguentz Dort": { position: "G", number: "5" },
  "Derrick White": { position: "G", number: "9" },
  "Karl-Anthony Towns": { position: "C", number: "32" },
  "Jamal Murray": { position: "G", number: "27" },
  "Damian Lillard": { position: "G", number: "0" },
  "Aaron Gordon": { position: "F", number: "32" },
  "Morgan Rielly": { position: "D", number: "44" },
  "Miro Heiskanen": { position: "D", number: "4" },
  "Lamar Jackson": { position: "QB", number: "8" },
  "Ja'Marr Chase": { position: "WR", number: "1" },
  "Malik Nabers": { position: "WR", number: "9" },
  "Drake Maye": { position: "QB", number: "10" },
  "C.J. Stroud": { position: "QB", number: "7" },
  "Jonathan Taylor": { position: "RB", number: "28" },
  "Brian Thomas Jr.": { position: "WR", number: "7" },
  "Nick Chubb": { position: "RB", number: "24" },
  "George Pickens": { position: "WR", number: "14" },
  "Justin Jefferson": { position: "WR", number: "18" },
  "Caleb Williams": { position: "QB", number: "18" },
  "Mike Evans": { position: "WR", number: "13" },
  "Bijan Robinson": { position: "RB", number: "7" },
  "Puka Nacua": { position: "WR", number: "17" },
  "Kenneth Walker III": { position: "RB", number: "9" },
  "Brock Bowers": { position: "TE", number: "89" },
  "Justin Herbert": { position: "QB", number: "10" },
  "Jayden Daniels": { position: "QB", number: "5" },
  "Marvin Harrison Jr.": { position: "WR", number: "18" },
  "Dak Prescott": { position: "QB", number: "4" },
  "Bo Nix": { position: "QB", number: "10" },
  "Tyreek Hill": { position: "WR", number: "10" },
  "Patrick Mahomes": { position: "QB", number: "15" },
  "Isiah Pacheco": { position: "RB", number: "10" },
  "Xavier Worthy": { position: "WR", number: "1" },
  "Rashee Rice": { position: "WR", number: "4" },
  "Marquise Brown": { position: "WR", number: "5" },
  "Wanya Morris": { position: "LT", number: "64" },
  "Joe Thuney": { position: "LG", number: "62" },
  "Creed Humphrey": { position: "C", number: "52" },
  "Trey Smith": { position: "RG", number: "65" },
  "Jawaan Taylor": { position: "RT", number: "74" },
  "Josh Allen": { position: "QB", number: "17" },
  "James Cook": { position: "RB", number: "4" },
  "Travis Kelce": { position: "TE", number: "87" },
  "Khalil Shakir": { position: "WR", number: "10" },
  "Keon Coleman": { position: "WR", number: "0" },
  "Curtis Samuel": { position: "WR", number: "1" },
  "Dalton Kincaid": { position: "TE", number: "86" },
  "Dion Dawkins": { position: "LT", number: "73" },
  "David Edwards": { position: "LG", number: "76" },
  "Connor McGovern": { position: "C", number: "66" },
  "O'Cyrus Torrence": { position: "RG", number: "64" },
  "Spencer Brown": { position: "RT", number: "79" },
  "Jalen Hurts": { position: "QB", number: "1" },
  "Saquon Barkley": { position: "RB", number: "26" },
  "A.J. Brown": { position: "WR", number: "11" },
  "DeVonta Smith": { position: "WR", number: "6" },
  "Jahan Dotson": { position: "WR", number: "83" },
  "Dallas Goedert": { position: "TE", number: "88" },
  "Jordan Mailata": { position: "LT", number: "68" },
  "Landon Dickerson": { position: "LG", number: "69" },
  "Cam Jurgens": { position: "C", number: "51" },
  "Mekhi Becton": { position: "RG", number: "77" },
  "Lane Johnson": { position: "RT", number: "65" },
  "Christian McCaffrey": { position: "RB", number: "23" },
  "Brock Purdy": { position: "QB", number: "13" },
  "Brandon Aiyuk": { position: "WR", number: "11" },
  "Deebo Samuel": { position: "WR", number: "1" },
  "Jauan Jennings": { position: "WR", number: "15" },
  "George Kittle": { position: "TE", number: "85" },
  "Trent Williams": { position: "LT", number: "71" },
  "Aaron Banks": { position: "LG", number: "65" },
  "Jake Brendel": { position: "C", number: "64" },
  "Dominick Puni": { position: "RG", number: "77" },
  "Colton McKivitz": { position: "RT", number: "68" },
  "Jared Goff": { position: "QB", number: "16" },
  "Jahmyr Gibbs": { position: "RB", number: "0" },
  "Jordan Love": { position: "QB", number: "10" },
  "Jayden Reed": { position: "WR", number: "11" },
  "Shai Gilgeous-Alexander": { position: "G", number: "2" },
  "Jayson Tatum": { position: "F", number: "0" },
  "Chet Holmgren": { position: "C", number: "7" },
  "Jalen Brunson": { position: "G", number: "11" },
  "Mikal Bridges": { position: "F", number: "25" },
  "Luka Doncic": { position: "G", number: "77" },
  "Austin Reaves": { position: "G", number: "15" },
  "Nikola Jokic": { position: "C", number: "15" },
  "Giannis Antetokounmpo": { position: "F", number: "34" },
  "Connor McDavid": { position: "C", number: "97" },
  "Nathan MacKinnon": { position: "C", number: "29" },
  "Leon Draisaitl": { position: "C", number: "29" },
  "Cale Makar": { position: "D", number: "8" },
  "Stuart Skinner": { position: "G", number: "74" },
  "Auston Matthews": { position: "C", number: "34" },
  "Artemi Panarin": { position: "LW", number: "10" },
  "William Nylander": { position: "RW", number: "88" },
  "Igor Shesterkin": { position: "G", number: "31" },
  "Jason Robertson": { position: "LW", number: "21" },
  "Jack Eichel": { position: "C", number: "9" },
  "Roope Hintz": { position: "C", number: "24" },
  "Mark Stone": { position: "RW", number: "61" },
};

const TEAM_FORM_WINS: Record<string, number> = {
  KC: 4, BUF: 3, SF: 3, PHI: 4, GB: 2, DET: 4,
  OKC: 3, BOS: 5, LAL: 3, NYK: 4, DEN: 3, MIL: 3,
  EDM: 4, COL: 3, NYR: 2, TOR: 4, VGK: 3, DAL: 4,
};

const TEAM_POOLS: Record<LeagueId, string[]> = {
  NFL: ["KC", "BUF", "SF", "PHI", "GB", "DET"],
  NBA: ["OKC", "BOS", "LAL", "NYK", "DEN", "MIL"],
  NHL: ["EDM", "COL", "NYR", "TOR", "VGK", "DAL"],
};

function stableHash(value: string) {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function recentTeamGames(team: Team, league: LeagueId): RecentTeamGame[] {
  const patterns = ["LLLLL", "LLWLL", "WLWLL", "WLWWL", "WWWLW", "WWWWW"];
  const pattern = patterns[TEAM_FORM_WINS[team.key] ?? 3];
  const pool = TEAM_POOLS[league].filter((abbr) => abbr !== team.abbr);
  const dates = league === "NFL" ? ["Sep 6", "Sep 13", "Sep 20", "Sep 27", "Oct 4"] : ["Apr 22", "Apr 25", "Apr 27", "Apr 29", "May 1"];
  const seed = stableHash(`${league}-${team.abbr}`);
  return pattern.split("").map((outcome, index) => {
    const won = outcome === "W";
    const opponent = pool[(seed + index * 3) % pool.length];
    const venue = ((seed >>> index) & 1) === 1 ? "vs" as const : "@" as const;
    const base = league === "NFL" ? 20 : league === "NBA" ? 104 : 2;
    const margin = 3 + ((seed + index * 7) % (league === "NBA" ? 12 : 8));
    const low = base + ((seed + index * 5) % (league === "NBA" ? 12 : league === "NFL" ? 10 : 3));
    const high = low + margin;
    return { opponent, venue, result: `${won ? "W" : "L"} ${won ? high : low}–${won ? low : high}`, won, date: dates[index] };
  });
}

function playerMetric(selection: Selection): PlayerMetric {
  const detail = selection.detail;
  const metricPatterns: Array<[RegExp, string, string]> = [
    [/ passing yards$/i, "Passing yards", "yds"], [/ rushing yards$/i, "Rushing yards", "yds"],
    [/ receiving yards$/i, "Receiving yards", "yds"], [/ scrimmage yards$/i, "Scrimmage yards", "yds"],
    [/ passing TDs$/i, "Passing touchdowns", "TD"], [/ receptions$/i, "Receptions", "rec"],
    [/ points$/i, "Points", "pts"], [/ assists$/i, "Assists", "ast"], [/ rebounds$/i, "Rebounds", "reb"],
    [/ made threes$/i, "Made threes", "3PM"], [/ blocks$/i, "Blocks", "blk"], [/ shots$/i, "Shots", "shots"],
    [/ saves$/i, "Saves", "saves"], [/ anytime touchdown$/i, "Anytime touchdown", ""],
    [/ anytime goal$/i, "Anytime goal", ""], [/ triple-double$/i, "Triple-double", ""],
  ];
  const matched = metricPatterns.find(([pattern]) => pattern.test(detail));
  const thresholdMatch = selection.label.match(/\d+(?:\.\d+)?/);
  const binary = /anytime|triple-double/i.test(selection.label) || / anytime (touchdown|goal)$| triple-double$/i.test(detail);
  const threshold = binary ? 1 : Number(thresholdMatch?.[0] ?? 1);
  const pattern = matched?.[0];
  return {
    player: pattern ? detail.replace(pattern, "") : detail,
    label: matched?.[1] ?? selection.group,
    unit: matched?.[2] ?? "",
    threshold,
    binary,
  };
}

function onePropPerPlayer(selections: Selection[]) {
  const seen = new Set<string>();
  return selections.filter((selection) => {
    const player = playerMetric(selection).player.toLowerCase();
    if (seen.has(player)) return false;
    seen.add(player);
    return true;
  });
}

function playerLastFive(selection: Selection) {
  const metric = playerMetric(selection);
  const seed = stableHash(selection.id);
  const opponents = TEAM_POOLS[selection.league].filter((abbr) => abbr !== selection.team);
  const dates = selection.league === "NFL"
    ? ["Sep 6", "Sep 13", "Sep 20", "Sep 27", "Oct 4"]
    : selection.league === "NBA"
      ? ["Apr 22", "Apr 25", "Apr 27", "Apr 29", "May 1"]
      : ["Mar 28", "Mar 31", "Apr 2", "Apr 5", "Apr 8"];
  const offsets = [-0.18, 0.13, -0.04, 0.2, 0.07];
  return offsets.map((offset, index) => {
    // Keep one explicit missed-game fixture in the prototype so the roster
    // contest's DNP treatment can be reviewed on the event page as well.
    const dnp = /James Cook/i.test(metric.player) && index === 2;
    const binaryHit = ((seed >>> index) & 1) === 1;
    const jitter = ((seed + index * 13) % 9) - 4;
    const raw = metric.binary ? (binaryHit ? 1 : 0) : metric.threshold * (1 + offset) + jitter * Math.max(0.3, metric.threshold * 0.012);
    const value = dnp ? 0 : metric.binary ? raw : Math.max(0, Math.round(raw));
    return { opponent: opponents[(seed + index * 2) % opponents.length], venue: ((seed >>> (index + 4)) & 1) === 1 ? "vs" : "@", value, hit: !dnp && value >= metric.threshold, dnp, date: dates[index] };
  });
}

// A sheet that unmounts on the frame you dismiss it reads as deleted rather
// than dismissed. Same latch the account panel uses: `closing` swaps the class,
// the animation's end takes it out of the DOM, and re-opening mid-exit cancels
// the whole thing so a fast double-tap cannot strand it. The timeout is a
// backstop for the case where no animation runs at all (a browser that skips
// them, or a rule that stops matching) — without it the sheet would stay
// mounted and invisible forever.
function useSheetDismissal(open: boolean, setOpen: (value: boolean) => void) {
  const [closing, setClosing] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const settle = useCallback(() => {
    if (timer.current) { clearTimeout(timer.current); timer.current = null; }
    setClosing(false);
    setOpen(false);
  }, [setOpen]);
  const dismiss = useCallback(() => {
    setClosing((current) => {
      if (current) return current;
      timer.current = setTimeout(settle, 400);
      return true;
    });
  }, [settle]);
  const cancelDismissal = useCallback(() => {
    if (timer.current) { clearTimeout(timer.current); timer.current = null; }
    setClosing(false);
  }, []);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);
  const onAnimationEnd = useCallback((event: { currentTarget: EventTarget; target: EventTarget }) => {
    if (closing && event.currentTarget === event.target) settle();
  }, [closing, settle]);
  return { closing, dismiss, cancelDismissal, onAnimationEnd };
}

function MatchupFormStats({ game, variant = "card", team, defaultOpen = false, reviewPreview = false }: { game: Game; variant?: "card" | "detail" | "team"; team?: Team; defaultOpen?: boolean; reviewPreview?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  const { closing, dismiss, cancelDismissal, onAnimationEnd } = useSheetDismissal(open, setOpen);
  const [activeTeam, setActiveTeam] = useState(team?.abbr ?? game.home.abbr);
  const [popoverPosition, setPopoverPosition] = useState<{ top: number; left: number } | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const cancelClose = () => { if (closeTimer.current) { clearTimeout(closeTimer.current); closeTimer.current = null; } };
  const scheduleClose = () => { cancelClose(); closeTimer.current = setTimeout(dismiss, 180); };
  useEffect(() => () => { if (closeTimer.current) clearTimeout(closeTimer.current); }, []);
  /* A product interaction supplies a trigger rectangle through openStats.
     The catalogue's Open state deliberately mounts the popover immediately,
     so it has no click event to anchor against. Measure its real trigger
     before paint on desktop; otherwise the portalled popover falls back to
     absolute positioning at the bottom of the full review page. */
  useLayoutEffect(() => {
    if (!open || popoverPosition || window.innerWidth <= 720) return;
    const trigger = rootRef.current?.querySelector<HTMLButtonElement>(".matchupFormStats__view");
    if (!trigger) return;
    const rect = trigger.getBoundingClientRect();
    const halfPopover = 221;
    setPopoverPosition({ top: rect.bottom + 8, left: Math.min(window.innerWidth - halfPopover - 16, Math.max(halfPopover + 16, rect.left + rect.width / 2)) });
  }, [open, popoverPosition]);
  /* Hover-to-open belongs to the desktop presentation, where the popover is
     anchored under the button and nothing covers it. Below 721px the same
     popover becomes a sheet over a full-screen backdrop, and that backdrop
     covers the button the instant it opens: the pointer leaves the button, the
     close timer fires, the backdrop unmounts, the pointer is back over the
     button, and it opens again - a flicker loop that also swallows the click.
     Matched on the same 720px the backdrop and the popover's own positioning
     use, and on (hover: hover) so a touch device never arms it either. */
  const [hoverToOpen, setHoverToOpen] = useState(false);
  useEffect(() => {
    const query = window.matchMedia("(min-width: 721px) and (hover: hover)");
    const sync = () => setHoverToOpen(query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);
  const homeGames = recentTeamGames(game.home, game.league);
  const awayGames = recentTeamGames(game.away, game.league);
  const active = activeTeam === game.home.abbr ? game.home : game.away;
  const opponent = activeTeam === game.home.abbr ? game.away : game.home;
  const activeGames = activeTeam === game.home.abbr ? homeGames : awayGames;
  const wins = activeGames.filter((item) => item.won).length;
  const splitWins = 1 + (stableHash(`${active.abbr}-${opponent.abbr}`) % 4);
  const teamGames = team?.abbr === game.away.abbr ? awayGames : homeGames;
  const teamWins = teamGames.filter((item) => item.won).length;

  useEffect(() => {
    if (!open) return;
    const close = (event: PointerEvent) => { if (rootRef.current && !rootRef.current.contains(event.target as Node) && !popoverRef.current?.contains(event.target as Node)) dismiss(); };
    const escape = (event: KeyboardEvent) => { if (event.key === "Escape") dismiss(); };
    const closeOnScroll = () => dismiss();
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", escape);
    window.addEventListener("scroll", closeOnScroll, true);
    return () => { document.removeEventListener("pointerdown", close); document.removeEventListener("keydown", escape); window.removeEventListener("scroll", closeOnScroll, true); };
  }, [open]);

  // Both a click and a keyboard focus open this, and all it needs from either
  // is stopPropagation and the element it fired on - so it takes the base
  // SyntheticEvent rather than claiming a mouse event it never reads.
  const openStats = (team: Team, event: SyntheticEvent<Element>) => {
    event.stopPropagation();
    const rect = event.currentTarget.getBoundingClientRect();
    const halfPopover = 221;
    setPopoverPosition(window.innerWidth > 720 ? { top: rect.bottom + 8, left: Math.min(window.innerWidth - halfPopover - 16, Math.max(halfPopover + 16, rect.left + rect.width / 2)) } : null);
    setActiveTeam(team.abbr);
    cancelDismissal();
    setOpen(true);
  };

  const statsPopover = (
    <div ref={popoverRef} className={closing ? "matchupFormStats__popover matchupFormStats__popover--closing" : "matchupFormStats__popover"} role="dialog" aria-label={`${active.city} recent form`} onAnimationEnd={onAnimationEnd} onMouseEnter={cancelClose} onMouseLeave={scheduleClose} style={popoverPosition ? { position: "fixed", top: popoverPosition.top, left: popoverPosition.left, transform: "translateX(-50%)" } : undefined}>
      <div className={activeTeam === game.away.abbr ? "matchupFormStats__tabs matchupFormStats__tabs--second" : "matchupFormStats__tabs"} role="tablist" aria-label="Teams" style={{ "--stats-tab-color": active.color } as CSSProperties}>
        {[game.home, game.away].map((team) => <button key={team.abbr} type="button" role="tab" aria-selected={activeTeam === team.abbr} className={activeTeam === team.abbr ? "matchupFormStats__tab matchupFormStats__tab--active" : "matchupFormStats__tab"} style={activeTeam === team.abbr ? { color: team.ink } : undefined} onClick={(event) => { event.stopPropagation(); setActiveTeam(team.abbr); }}>{team.abbr}</button>)}
      </div>
      <div className="matchupFormStats__head"><strong>L5 • {wins}-{5 - wins}</strong><span>{splitWins}-{5 - splitWins} vs {opponent.abbr}</span></div>
      <div className="matchupFormStats__rows">
        {activeGames.map((item) => <div key={`${item.opponent}-${item.date}`}><span>{item.venue} {item.opponent}</span><strong className={item.won ? "matchupFormStats__win" : undefined}>{item.result}</strong><time>{item.date}</time></div>)}
      </div>
    </div>
  );

  return (
    <div className={`matchupFormStats matchupFormStats--${variant}${reviewPreview ? " matchupFormStats--reviewPreview" : ""}`} ref={rootRef} onClick={(event) => event.stopPropagation()}>
      {variant === "team" ? (
        <button type="button" className="matchupFormStats__summary matchupFormStats__summary--team" aria-expanded={open} onClick={(event) => openStats(team ?? game.home, event)}><img src="/assets/icons/ChartBar.svg" alt="" /><span>{teamWins === 5 ? "Won last 5 games" : <>Won last <span className="matchupFormStats__recordLink">{teamWins}/5 games</span></>}</span></button>
      ) : variant === "detail" ? (
        <button type="button" className="matchupFormStats__view" aria-expanded={open} onMouseEnter={hoverToOpen ? (event) => { cancelClose(); openStats(active, event); } : undefined} onMouseLeave={hoverToOpen ? scheduleClose : undefined} onFocus={hoverToOpen ? (event) => openStats(active, event) : undefined} onBlur={hoverToOpen ? scheduleClose : undefined} onClick={(event) => { cancelClose(); if (open) dismiss(); else openStats(active, event); }}><img src="/assets/icons/ChartBar.svg" alt="" />Stats</button>
      ) : (<>
        <button type="button" className="matchupFormStats__summary" onClick={(event) => openStats(game.home, event)}>Won {homeGames.filter((item) => item.won).length} of last 5</button>
        <button type="button" className="matchupFormStats__view" aria-expanded={open} onClick={(event) => openStats(active, event)}><img src="/assets/icons/ChartBar.svg" alt="" />Stats</button>
        <button type="button" className="matchupFormStats__summary matchupFormStats__summary--right" onClick={(event) => openStats(game.away, event)}>Won {awayGames.filter((item) => item.won).length} of last 5</button>
      </>)}
      {open && typeof document !== "undefined" && (reviewPreview ? <div className="matchupFormStats__reviewSheet">{statsPopover}</div> : createPortal(<>
        <button type="button" className={closing ? "sportsStatsBackdrop sportsStatsBackdrop--closing" : "sportsStatsBackdrop"} aria-label="Close matchup stats" onClick={(event) => { event.stopPropagation(); dismiss(); }} />
        {statsPopover}
      </>, document.body))}
    </div>
  );
}

function PlayerLastFive({ selection }: { selection: Selection }) {
  const [open, setOpen] = useState(false);
  const { closing, dismiss, cancelDismissal, onAnimationEnd } = useSheetDismissal(open, setOpen);
  // Anchored by bottom edge rather than top: the popover opens upward and its
  // height is not known until it renders.
  const [popoverPosition, setPopoverPosition] = useState<{ bottom: number; left: number } | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const cancelClose = () => { if (closeTimer.current) { clearTimeout(closeTimer.current); closeTimer.current = null; } };
  const scheduleClose = () => { cancelClose(); closeTimer.current = setTimeout(dismiss, 180); };
  useEffect(() => () => { if (closeTimer.current) clearTimeout(closeTimer.current); }, []);
  const metric = playerMetric(selection);
  const lastFiveProfile = PLAYER_PROFILES[metric.player];
  const games = playerLastFive(selection);
  const hits = games.filter((game) => game.hit).length;
  const playedGames = games.filter((game) => !game.dnp);
  const max = Math.max(...playedGames.map((game) => game.value), 1);
  const average = playedGames.reduce((total, game) => total + game.value, 0) / Math.max(playedGames.length, 1);

  useEffect(() => {
    if (!open) return;
    const close = (event: PointerEvent) => { if (rootRef.current && !rootRef.current.contains(event.target as Node) && !popoverRef.current?.contains(event.target as Node)) dismiss(); };
    const escape = (event: KeyboardEvent) => { if (event.key === "Escape") dismiss(); };
    // Fixed positioning is measured once, so any scroll detaches it from the
    // trigger — close instead of tracking.
    const closeOnScroll = () => dismiss();
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", escape);
    window.addEventListener("scroll", closeOnScroll, true);
    return () => { document.removeEventListener("pointerdown", close); document.removeEventListener("keydown", escape); window.removeEventListener("scroll", closeOnScroll, true); };
  }, [open]);

  // Measured off the trigger and portalled to the body: the spotlight card
  // clips its rounded corners with overflow:hidden, which would cut a popover
  // opening above the card's first row.
  const openHistory = (element: HTMLElement) => {
    const rect = element.getBoundingClientRect();
    const halfPopover = 125;
    setPopoverPosition(window.innerWidth > 720
      ? { bottom: window.innerHeight - rect.top + 8, left: Math.min(window.innerWidth - halfPopover - 16, Math.max(halfPopover + 16, rect.left + rect.width / 2)) }
      : null);
    cancelClose();
    cancelDismissal();
    setOpen(true);
  };

  const formatValue = (value: number) => metric.binary ? (value ? "Hit" : "Miss") : `${value}${metric.unit ? ` ${metric.unit}` : ""}`;
  const formatAverage = () => metric.binary ? `${hits}/${playedGames.length}` : Number.isInteger(average) ? String(average) : average.toFixed(1);
  return (
    <div className="playerLastFive" ref={rootRef} onMouseLeave={scheduleClose}>
      <button type="button" className="playerLastFive__trigger" aria-expanded={open} aria-label={`${metric.player}, last five average ${formatAverage()}${metric.unit ? ` ${metric.unit}` : ""}`} onMouseEnter={(event) => openHistory(event.currentTarget)} onFocus={(event) => openHistory(event.currentTarget)} onBlur={scheduleClose} onClick={(event) => open ? dismiss() : openHistory(event.currentTarget)}>
        <span>L5 {formatAverage()} avg</span>
        <span className="playerLastFive__bars" aria-hidden="true">{games.map((game, index) => <i key={`${game.date}-${index}`} className={game.dnp ? "playerLastFive__bar playerLastFive__bar--dnp" : game.value === 0 ? "playerLastFive__bar playerLastFive__bar--empty" : "playerLastFive__bar"} style={{ height: game.dnp || game.value === 0 ? undefined : `${Math.max(6, Math.min(20, 4 + Math.round((game.value / max) * 16)))}px` }} />)}</span>
      </button>
      {open && typeof document !== "undefined" && createPortal(<>
        <button type="button" className={closing ? "sportsStatsBackdrop sportsStatsBackdrop--closing" : "sportsStatsBackdrop"} aria-label="Close player history" onClick={dismiss} />
        <div
          ref={popoverRef}
          className={closing ? "playerLastFive__popover playerLastFive__popover--closing" : "playerLastFive__popover"}
          role="dialog"
          aria-label={`${metric.player} last five ${metric.label.toLowerCase()}`}
          onAnimationEnd={onAnimationEnd}
          onMouseEnter={cancelClose}
          onMouseLeave={scheduleClose}
          style={popoverPosition ? { position: "fixed", bottom: popoverPosition.bottom, left: popoverPosition.left, transform: "translateX(-50%)" } : undefined}
        >
          {/* The sheet covers the row that launched it, so it has to say whose
              log this is and what the trigger read. On the desktop popover the
              trigger stays visible beside it, so the header is mobile-only. */}
          <div className="playerLastFive__sheetHead">
            <strong>{metric.player}</strong>
            <span>{lastFiveProfile ? `${lastFiveProfile.position} • ${metric.label}` : metric.label}</span>
            <em>L5 {formatAverage()} avg</em>
          </div>
          <div className="playerLastFive__rows">{games.map((game) => <div key={`${game.opponent}-${game.date}`}><span>{game.venue} {game.opponent}</span><strong className={game.dnp ? "playerLastFive__dnp" : game.hit ? "playerLastFive__hit" : undefined}>{game.dnp ? "DNP" : formatValue(game.value)}</strong><time>{game.date}</time></div>)}</div>
        </div>
      </>, document.body)}
    </div>
  );
}

function MatchupVisual({ game }: { game: Game }) {
  return (
    <span className="matchupVisual" aria-hidden="true">
      <TeamChip team={game.home} size="sm" />
      <TeamChip team={game.away} size="sm" />
    </span>
  );
}

// A game-level pick belongs to the fixture, not to either club, so it carries
// the sport's mark. Two overlapping team discs read as a third club.
// The ball, not the equipment: it matches the basketball beside it, and a helmet
// reads as a team's kit rather than as the game itself.
const LEAGUE_GAME_GLYPH: Record<LeagueId, string> = { NFL: "Football", NBA: "Basketball", NHL: "HockeyFill" };

function GameTeamsDiagonal({ game }: { game: Game }) {
  return (
    <span className="slipGameMark" aria-hidden="true">
      <LibraryIcon name={LEAGUE_GAME_GLYPH[game.league]} />
    </span>
  );
}

function homeFirstMoneylines(game: Game) {
  const moneylines = game.selections.filter((selection) => selection.group === "moneyline");
  return [game.home, game.away]
    .map((team) => moneylines.find((selection) => selection.team === team.key))
    .filter((selection): selection is Selection => Boolean(selection));
}

function CompactMatchupCard({ game, selected, reasonFor, onSelect, onOpen }: { game: Game; selected: Selection[]; reasonFor: (selection: Selection) => string; onSelect: (selection: Selection) => void; onOpen: () => void }) {
  const quickPicks = homeFirstMoneylines(game);
  return (
    <article
      className="compactGame compactGame--interactive"
      role="link"
      tabIndex={0}
      aria-label={`View ${game.home.city} at ${game.away.city}`}
      onClick={(event) => {
        if ((event.target as HTMLElement).closest("button")) return;
        onOpen();
      }}
      onKeyDown={(event) => {
        if (event.target !== event.currentTarget || (event.key !== "Enter" && event.key !== " ")) return;
        event.preventDefault();
        onOpen();
      }}
    >
      <div className="compactGame__h2h">
        <div className="compactGame__side">
          <TeamChip team={game.home} size="sm" />
          <span className="compactGame__teamCopy"><strong>{game.home.name}</strong><small>{game.home.record}</small></span>
        </div>
        <span className="compactGame__time">{shortTime(game.time)}<small>{shortDay(game.day)}</small></span>
        <div className="compactGame__side compactGame__side--away">
          <span className="compactGame__teamCopy"><strong>{game.away.name}</strong><small>{game.away.record}</small></span>
          <TeamChip team={game.away} size="sm" />
        </div>
      </div>
      <div className="compactGame__picks">
        {quickPicks.map((selection) => (
          <MarketButton key={selection.id} selection={selection} selected={selected.some((item) => item.id === selection.id)} reason={reasonFor(selection)} onSelect={onSelect} />
        ))}
      </div>
    </article>
  );
}

function SportsHeroBlock({ games, prebuilts, selected, reasonFor, onSelect, onAddPrebuilt, onOpenGame }: { games: Game[]; prebuilts: Prebuilt[]; selected: Selection[]; reasonFor: (selection: Selection) => string; onSelect: (selection: Selection) => void; onAddPrebuilt: (prebuilt: Prebuilt) => void; onOpenGame: (game: Game) => void }) {
  // Week 1: the slate is the full 16 games with all 32 clubs playing, which is
  // what a season opening Sep 9 looks like. Byes do not start until later.
  const heading = games[0]?.league === "NFL" ? "Featured week 1 matchups" : "Featured matchups";
  const featuredPrebuilt = prebuilts[0];
  // Lead the matchup rail with the fixture that powers the featured combo so
  // the two halves of the hero tell one coherent story. Preserve the slate's
  // existing order for every remaining game and never duplicate the fixture.
  const featuredGames = featuredPrebuilt
    ? [...games.filter((game) => game.id === featuredPrebuilt.gameId), ...games.filter((game) => game.id !== featuredPrebuilt.gameId)]
    : games;
  // A rail needs at least two games to earn its column; with one game the
  // parlay carries the block alone (the lone matchup is inside it anyway).
  const showMatchupRail = games.length >= 2 || !featuredPrebuilt;
  const showMatchupHeading = games.length !== 1;
  return (
    <section className="sportsHeroSection" aria-labelledby={showMatchupHeading ? "sports-hero-title" : undefined}>
      {showMatchupHeading && <div className="lobbySectionHeader">
        <div>
          <h2 id="sports-hero-title">{heading}</h2>
        </div>
      </div>}
      <div className={!featuredPrebuilt ? "sportsHero sportsHero--matchupsOnly" : !showMatchupRail ? "sportsHero sportsHero--comboOnly" : "sportsHero"} data-ds-node="4207:96">
        {featuredPrebuilt && <div className="sportsHeroMain">
          <div className="prebuiltRail">
            <HomeComboCard prebuilt={featuredPrebuilt} selected={selected} onAdd={onAddPrebuilt} showTopMultiplier={!showMatchupRail} />
          </div>
        </div>}

        {showMatchupRail && <aside className="upcomingRail" aria-label="Featured matchups">
          <div className="compactGameList">
            {featuredGames.slice(0, 3).map((game) => (
              <CompactMatchupCard key={game.id} game={game} selected={selected} reasonFor={reasonFor} onSelect={onSelect} onOpen={() => onOpenGame(game)} />
            ))}
          </div>
        </aside>}
      </div>
    </section>
  );
}

function PropSpotlightCard({ game, selections, reasonFor, onSelect, onOpenGame, expanded, onExpand, altTreatment = false, altView }: { game: Game; selections: Selection[]; reasonFor: (selection: Selection) => string; onSelect: (selection: Selection) => void; onOpenGame: () => void; expanded: boolean; onExpand: () => void; altTreatment?: boolean; altView?: AltView }) {
  const featuredProps = game.props.filter((selection) => propCategoryFor(selection, game.league) !== "Touchdowns");
  return (
    <section className={expanded ? "propSpotlight" : "propSpotlight propSpotlight--collapsed"}>
      <div
        className="propSpotlight__head"
        role="button"
        tabIndex={0}
        aria-expanded={expanded}
        aria-label={`${expanded ? "Hide" : "Show"} ${game.home.name} at ${game.away.name} featured props`}
        onClick={(event) => { if (!(event.target as HTMLElement).closest("button")) onExpand(); }}
        onKeyDown={(event) => { if (event.target === event.currentTarget && (event.key === "Enter" || event.key === " ")) { event.preventDefault(); onExpand(); } }}
      >
        <button type="button" className="propSpotlight__identity" onClick={onOpenGame} aria-label={`View ${game.home.name} at ${game.away.name}`}><MatchupVisual game={game} /><span className="propSpotlight__headCopy"><strong>{game.home.name} @ {game.away.name}<LibraryIcon name="ArrowRight" /></strong><span>{shortDay(game.day)} • {shortTime(game.time)}</span></span></button>
        {/* The collapsed action belongs with the matchup summary. Once props are
            visible, its counterpart moves below the list so it reads as a
            closing action, rather than interrupting the first prop. */}
        {!expanded && <button type="button" className="sectionArrowLink propSpotlight__toggle" aria-expanded="false" aria-controls={`prop-spotlight-${game.id}`} onClick={onExpand}>View props <LibraryIcon name="CaretDown" className="propSpotlight__caret" /></button>}
      </div>
      <div className="propSpotlight__body" id={`prop-spotlight-${game.id}`} aria-hidden={!expanded}>
        <div className="propMilestoneList propMilestoneList--spotlight">
          {featuredProps.slice(0, 6).map((selection) => (
            <PropMilestoneRow key={selection.id} selection={selection} selections={selections} reasonFor={reasonFor} onSelect={onSelect} shapeAware={altTreatment} altView={altView} onOpenGame={onOpenGame} />
          ))}
        </div>
      </div>
      {expanded && <button type="button" className="sectionArrowLink propSpotlight__toggle" aria-expanded="true" aria-controls={`prop-spotlight-${game.id}`} onClick={onExpand}>Hide props <LibraryIcon name="CaretDown" className="propSpotlight__caret" /></button>}
    </section>
  );
}

const PROFILE_AVATARS = [
  "/assets/avatars/portrait-duotone.png",
  "/assets/avatars/portrait-stylized.png",
  "/assets/avatars/portrait-silhouette.png",
  "/assets/avatars/cat-pop.png",
  "/assets/avatars/pho-guy.png",
  "/assets/avatars/crypto-frog.png",
];

function CommunityProof({ label }: { label: string }) {
  const count = label.match(/[\d,]+/)?.[0] ?? label;
  return (
    <span className="communityProof">
      <span className="communityProof__avatars" aria-hidden="true">
        {PROFILE_AVATARS.slice(0, 3).map((avatar) => <span key={avatar}><img src={avatar} alt="" /></span>)}
      </span>
      <span>{count} picked this</span>
    </span>
  );
}

function HomeComboCard({ prebuilt, selected = [], onAdd, showTopMultiplier = false }: { prebuilt: Prebuilt; selected?: Selection[]; onAdd: (prebuilt: Prebuilt) => void; showTopMultiplier?: boolean }) {
  const game = GAMES.find((item) => item.id === prebuilt.gameId);
  if (!game) return null;

  const legs = prebuilt.legIds.map((id) => BY_ID.get(id)).filter(Boolean) as Selection[];
  const isSelected = legs.length > 0 && legs.every((leg) => selected.some((item) => item.id === leg.id));
  const multiplier = multiplierFor(legs);
  const payout = `$10 → $${(10 * multiplier).toFixed(0)}`;

  const legsBlock = (
    <div className="homeParlayLegs">
      {legs.map((leg) => <span key={leg.id}>{parlayLegCopy(leg)}</span>)}
    </div>
  );
  const footBlock = (
    <div className={`homeParlayCard__foot${showTopMultiplier ? " homeParlayCard__foot--addOnly" : ""}`}>
      {!showTopMultiplier && <span className="homeParlayCard__payout"><strong className="homeParlayCard__multiplier">{formatMultiplier(multiplier, 1)}</strong><small>{payout}</small></span>}
      <button
        type="button"
        className={`homeParlayCard__add${isSelected ? " homeParlayCard__add--selected" : ""}`}
        onClick={() => onAdd(prebuilt)}
        aria-label={isSelected ? `${prebuilt.title} added to slip` : `Add ${prebuilt.title} to slip`}
        aria-pressed={isSelected}
      >
        <img src="/assets/icons/Plus.svg" alt="" aria-hidden="true" />
      </button>
    </div>
  );

  return (
    <article className="homeParlayCard" data-token-inspector-label="Combo card" data-token-inspector="Surface: --color-surface-base; Radius: --radius-24; Padding: --space-24; Border/shadow: none">
      <div className="homeParlayCard__top">
        <div className="homeParlayCard__matchup"><MatchupVisual game={game} /></div>
        {showTopMultiplier && <span className="homeParlayCard__topPayout"><strong className="homeParlayCard__multiplier">{formatMultiplier(multiplier, 1)}</strong><small>{payout}</small></span>}
      </div>
      <h3>{prebuilt.title}</h3>
      <p>{prebuilt.reason}</p>
      {/* With the multiplier moved up top the foot carries nothing but the add
          button, and a row of its own would only open a gap under the legs, so
          there the button rides alongside them instead. */}
      {showTopMultiplier
        ? <div className="homeParlayCard__legsRow">{legsBlock}{footBlock}</div>
        : <>{legsBlock}{footBlock}</>}
    </article>
  );
}

type SlipCountTransition = { id: number; from: number; to: number; direction: "up" | "down" };

function SlipCountTicker({ count }: { count: number }) {
  const previousCount = useRef(count);
  const transitionId = useRef(0);
  // The floating launcher does not exist while the slip is empty, so its first
  // render used to start at 1 and skip the ticker entirely. Seed that mount
  // with a 0 -> count transition so copying the first Community pick visibly
  // rolls the number as the launcher arrives.
  const [transition, setTransition] = useState<SlipCountTransition | null>(() => count > 0
    ? { id: 0, from: 0, to: count, direction: "up" }
    : null);

  useLayoutEffect(() => {
    const previous = previousCount.current;
    if (previous === count) return;

    previousCount.current = count;
    transitionId.current += 1;
    setTransition({ id: transitionId.current, from: previous, to: count, direction: count > previous ? "up" : "down" });
  }, [count]);

  useEffect(() => {
    if (!transition) return;
    const activeId = transition.id;
    const timer = window.setTimeout(() => {
      setTransition((current) => current?.id === activeId ? null : current);
    }, 420);
    return () => window.clearTimeout(timer);
  }, [transition]);

  const shownCount = transition?.to ?? count;
  const direction = transition?.direction ?? "up";
  return <span className={`slipCountTicker slipCountTicker--${direction}${transition ? " is-ticking" : ""}`} aria-live="polite" aria-atomic="true">
    {transition && <span className="slipCountTicker__outgoing" aria-hidden="true">{transition.from}</span>}
    <span className="slipCountTicker__current" key={`${transition?.id ?? "settled"}-${shownCount}`}>{shownCount}</span>
  </span>;
}

export default function Home() {
  const [activePage, setActivePage] = useState<AppPage>("Home");
  const [portfolioProfile, setPortfolioProfile] = useState<SearchResult["profile"]>(undefined);
  const [portfolioPanelOpen, setPortfolioPanelOpen] = useState(false);
  const [marketSection, setMarketSection] = useState<MarketSection>("all");
  const [selectedLeagues, setSelectedLeagues] = useState<LeagueId[]>(LEAGUES);
  const [view, setView] = useState<ViewId>("games");
  const [detailMarketId, setDetailMarketId] = useState<string | null>(null);
  const [sportsDetailGameId, setSportsDetailGameId] = useState<string | null>(null);
  const [tradeSelections, setTradeSelections] = useState<TradeSelection[]>([]);
  const [marketEntries, setMarketEntries] = useState<MarketEntry[]>([]);
  const [tradeStake, setTradeStake] = useState(10);
  const [tradeTicketState, setTradeTicketState] = useState<TradeTicketState>("ready");
  const tradeSubmitTimer = useRef<number | null>(null);
  const [mobileTradeOpen, setMobileTradeOpen] = useState(false);
  const [detailTab, setDetailTab] = useState<"rules" | "context">("rules");
  const [propCategory, setPropCategory] = useState("Featured");
  const [slip, setSlip] = useState<Selection[]>([]);
  const [mobileSlipOpen, setMobileSlipOpen] = useState(false);
  const [desktopSlipOpen, setDesktopSlipOpen] = useState(false);
  const [isMobileViewport, setIsMobileViewport] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [aggregateSearchId, setAggregateSearchId] = useState<string | null>(null);
  const [playerSearchTarget, setPlayerSearchTarget] = useState<{ name: string; team: string } | null>(null);
  // Keep the first client render identical to SSR. Browser storage is applied
  // after hydration so saved searches cannot change the rendered tree mid-hydrate.
  const [recentSearchIds, setRecentSearchIds] = useState<string[]>([]);
  const [following, setFollowing] = useState<string[]>(DEFAULT_FOLLOWING);
  const toggleFollow = (handle: string) => setFollowing((current) => current.includes(handle) ? current.filter((item) => item !== handle) : [...current, handle]);
  const [accountOpen, setAccountOpen] = useState(false);
  const [accountClosing, setAccountClosing] = useState(false);
  const [accountTab, setAccountTab] = useState<"notifications" | "account">("account");
  const searchInputRef = useRef<HTMLInputElement>(null);
  const [stake, setStake] = useState(10);
  const [pendingSelection, setPendingSelection] = useState<Selection | null>(null);
  const [submitted, setSubmitted] = useState(false);
  /* What you actually placed, frozen at submit. My entries used to read the
     live slip, which Done then empties - so dismissing the receipt took your
     entry with it and left only the standing demo entry beside it. Place a
     moneyline, press Done, and the panel showed a player prop. */
  const [placedEntry, setPlacedEntry] = useState<PlacedSportsEntry | null>(null);
  const [sportsDemoAuthState, setSportsDemoAuthState] = useState<SportsDemoAuthState>("logged-in");
  const [sportsDemoGameState, setSportsDemoGameState] = useState<SportsDemoGameState>("pregame");
  const [sportsDemoEntryState, setSportsDemoEntryState] = useState<SportsDemoEntryState>("none");
  // Default-Surface Treatment experiment. Off reproduces the current build.
  const [altTreatment, setAltTreatment] = useState(true);
  // Blanket surface mode for the Player-props view: one control for every row.
  const [altView, setAltView] = useState<"milestones" | "twoSided">("milestones");
  const [showJerseyNumbers, setShowJerseyNumbers] = useState(false);
  const [inviteDemoState, setInviteDemoState] = useState<InviteDemoState>("has-invites");
  const [slipDemoState, setSlipDemoState] = useState<SlipDemoState>("normal");
  const [phaseFiveMentionState, setPhaseFiveMentionState] = useState<PhaseFiveMentionState>("overflow");
  const [mentionDemoCallState, setMentionDemoCallState] = useState<MentionDemoCallState>("scheduled");
  const [mentionEntryDemoState, setMentionEntryDemoState] = useState<SportsDemoEntryState>("placed");
  const [moreDemoMarketState, setMoreDemoMarketState] = useState<MoreDemoMarketState>("scheduled");
  const [xLinkState, setXLinkState] = useState<XLinkState>("linked");
  const [pushDemoState, setPushDemoState] = useState<NotificationDemoState>("default");
  const linkedXAccount = xLinkState === "linked" ? LINKED_X_ACCOUNT : null;
  const availableMentionCount = PHASE_FIVE_MENTION_STATES.find((state) => state.id === phaseFiveMentionState)?.count ?? 0;
  const [featuredContestSet, setFeaturedContestSet] = useState<FeaturedContestSet>("crypto-culture");
  const [demoPhase, setDemoPhase] = useState(FINAL_DEMO_PHASE);
  // Phase 3 can demonstrate an empty earnings-market launch state. In that
  // state Mentions is not a destination: every entry point and direct opening
  // attempt shares this gate rather than rendering an empty collection.
  const mentionMarketsAvailable = demoPhase !== 3 || availableMentionCount > 0;
  const [demoSection, setDemoSection] = useState<DemoSection>("context");
  const [isComponentReviewEmbed, setIsComponentReviewEmbed] = useState(false);
  const [componentReviewRouteResolved, setComponentReviewRouteResolved] = useState(false);
  const [demoControlsVisible, setDemoControlsVisible] = useState(true);
  // Keep the prototype controls out of the product by default. Reviewers can
  // expand the pill when they need to change a scenario; this is especially
  // important on a 390px viewport, where the expanded panel covers the work.
  const [demoControlsMinimized, setDemoControlsMinimized] = useState(true);

  useEffect(() => {
    setRecentSearchIds(readRecentSearchIds());
  }, []);

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      const data = event.data as { type?: string; open?: boolean };
      if (data?.type === "portfolio-panel-visibility") setPortfolioPanelOpen(Boolean(data.open));
      if (data?.type === "portfolio-open-settings") {
        setPortfolioPanelOpen(false);
        setDetailMarketId(null);
        setSportsDetailGameId(null);
        setActivePage("Settings");
      }
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  useEffect(() => {
    if (activePage !== "Portfolio") setPortfolioPanelOpen(false);
  }, [activePage]);

  useEffect(() => {
    // Do not normalize the URL until the client has read its initial route.
    // Without this guard, the server's default phase can overwrite an embedded
    // mobile review link before the layout effect below applies its query state.
    if (!componentReviewRouteResolved || isComponentReviewEmbed || typeof window === "undefined") return;
    const url = new URL(window.location.href);
    url.searchParams.set("phase", String(demoPhase));
    const isRoutableReviewSection = demoSection === "components" && demoPhase < FINAL_DEMO_PHASE
      || demoPhase === 0 && (demoSection === "slips" || demoSection === "portfolio" || demoSection === "entries");
    if (isRoutableReviewSection) {
      url.searchParams.set("section", demoSection);
      if (demoSection === "slips" || demoSection === "portfolio" || demoSection === "entries") {
        url.searchParams.delete("component");
        url.searchParams.delete("viewport");
        url.searchParams.delete("embed");
      }
      return window.history.replaceState({}, "", url);
    }
    url.searchParams.delete("section");
    url.searchParams.delete("component");
    url.searchParams.delete("viewport");
    url.searchParams.delete("embed");
    window.history.replaceState({}, "", url);
  }, [componentReviewRouteResolved, demoPhase, demoSection, isComponentReviewEmbed]);

  const availableLeagues = LEAGUES.filter((league) => league === "NFL" ? demoPhase >= 4 : league === "NHL" ? demoPhase >= 8 : demoPhase >= 10);
  const games = useMemo(() => gamesByStart(GAMES.filter((game) => selectedLeagues.includes(game.league) && availableLeagues.includes(game.league))), [selectedLeagues, demoPhase]);

  // Desktop accordion for the Player props spotlights: one card expanded at a
  // time, switched by clicking a card's header. Mobile keeps every card
  // expanded (the collapse styles live behind a min-width media query).
  // A set, not one index: as a single-open accordion, expanding a card lower in
  // the list also closed the one above it, so the card you clicked slid up by
  // exactly the height that just closed. Independent cards expand downward from
  // a header that stays where you tapped it.
  const [openSpotlights, setOpenSpotlights] = useState<Set<number>>(() => new Set([0]));
  const toggleSpotlight = (index: number) => setOpenSpotlights((current) => {
    const next = new Set(current);
    if (!next.delete(index)) next.add(index);
    return next;
  });
  // Switching view or league gives a fresh list, so the open set resets to the
  // first card the way it starts.
  useEffect(() => { setOpenSpotlights(new Set([0])); }, [view, games]);
  const prebuilts = useMemo(() => selectedLeagues
    .flatMap((item) => PREBUILTS[item])
    .sort((a, b) => {
      const firstGame = GAMES.find((game) => game.id === a.gameId);
      const secondGame = GAMES.find((game) => game.id === b.gameId);
      return (firstGame ? gameStartValue(firstGame) : Number.MAX_SAFE_INTEGER)
        - (secondGame ? gameStartValue(secondGame) : Number.MAX_SAFE_INTEGER);
    }), [selectedLeagues]);
  const detailMarket = DETAIL_MARKETS.find((market) => market.id === detailMarketId);
  const mentionLifecycle: MarketLifecycle = mentionDemoCallState;
  const moreLifecycle: MarketLifecycle = moreDemoMarketState;
  const displayedDetailMarket = detailMarket?.category === "Mention" && demoPhase === 3
    ? { ...detailMarket, lifecycle: mentionLifecycle }
    : detailMarket?.category === "More" && demoPhase >= 11
      ? { ...detailMarket, lifecycle: moreLifecycle }
    : detailMarket;
  const displayedMarketAcceptsTrades = Boolean(displayedDetailMarket) && (displayedDetailMarket?.category === "Mention"
    ? displayedDetailMarket.lifecycle === undefined || displayedDetailMarket.lifecycle === "scheduled"
    : displayedDetailMarket.lifecycle !== "suspended" && displayedDetailMarket.lifecycle !== "closed" && displayedDetailMarket.lifecycle !== "resolved");
  const sportsDetailGame = GAMES.find((game) => game.id === sportsDetailGameId);
  const detailTradeSelections = detailMarket ? tradeSelections.filter((selection) => selection.marketId === detailMarket.id) : [];
  const detailTradeLegs = detailMarket ? detailTradeSelections.flatMap((selection) => {
    const contract = detailMarket.contracts.find((item) => item.id === selection.contractId);
    return contract ? [{ contract, selection }] : [];
  }) : [];
  // Real submissions win; the demo state only fills in when there are none, so
  // placing an entry from the slip still shows your own entry.
  const submittedMarketEntries = detailMarket ? marketEntries.filter((entry) => entry.marketId === detailMarket.id && entry.category === detailMarket.category) : [];
  const detailMarketEntries = detailMarket?.category === "Mention" && submittedMarketEntries.length === 0
    ? demoMentionEntries(detailMarket, mentionEntryDemoState)
    : submittedMarketEntries;
  const tradeMultiplier = detailTradeLegs.reduce((total, { contract, selection }) => total * contract[selection.side], 1);
  const slipGame = GAMES.find((game) => game.id === slip[0]?.gameId);
  const slipMultiplier = multiplierFor(slip);
  const payout = Math.round(stake * slipMultiplier * 100) / 100;
  const displayedSlipMultiplier = slipDemoState === "price-changed" ? Math.max(1, Math.round(slipMultiplier * 0.94 * 100) / 100) : slipMultiplier;
  const displayedPayout = Math.round(stake * displayedSlipMultiplier * 100) / 100;
  const normalizedSearchQuery = searchQuery.trim().toLowerCase();
  const advancedSearchEnabled = demoPhase >= 13;
  const profileSearchEnabled = demoPhase >= 13;
  const aggregateSearchPredictions = advancedSearchEnabled ? aggregateSearchPredictionsFor(searchQuery) : [];
  const typeaheadSearch = aggregateSearchPredictions[0];
  const typeaheadSuffix = typeaheadSearch && searchQuery === searchQuery.trim() && typeaheadSearch.label.toLowerCase().startsWith(normalizedSearchQuery)
    ? typeaheadSearch.label.slice(searchQuery.length)
    : "";
  const activeAggregateSearch = AGGREGATE_SEARCH_DEFINITIONS.find((definition) => definition.id === aggregateSearchId);
  const resultAvailableInPhase = (item: SearchResult) => item.kind !== "Profile" || profileSearchEnabled;
  const staticSearchResults = GLOBAL_SEARCH_RESULTS
    .filter(resultAvailableInPhase)
    .filter((item) => `${item.title} ${item.meta} ${item.keywords}`.toLowerCase().includes(normalizedSearchQuery));
  const matchedPlayers: Array<{ player: string; team: string; detail?: string; status?: AvailabilityStatus; game?: Game }> = [];
  if (advancedSearchEnabled && normalizedSearchQuery.length >= 2) {
    Object.entries(TEAM_AVAILABILITY).forEach(([team, availability]) => {
      const players = new Set([...availability.lineup.map(([, player]) => player), ...availability.injuries.map(([player]) => player)]);
      players.forEach((player) => {
        if (!player.toLowerCase().includes(normalizedSearchQuery)) return;
        const injury = availability.injuries.find(([name]) => name === player);
        matchedPlayers.push({ player, team, detail: injury?.[1], status: injury?.[2], game: GAMES.find((item) => item.home.abbr === team || item.away.abbr === team) });
      });
    });
  }
  const playerEventResults: SearchResult[] = matchedPlayers.map(({ player, team }) => playerSearchResultFor({ name: player, team }));
  const matchedTeam = advancedSearchEnabled && normalizedSearchQuery.length >= 2 ? Object.values(TEAM).find((team) => [team.abbr, team.city, team.name, `${team.city} ${team.name}`].some((alias) => alias.toLowerCase() === normalizedSearchQuery || (alias.length > 3 && alias.toLowerCase().includes(normalizedSearchQuery)))) : undefined;
  const matchedTeamGames = matchedTeam ? GAMES.filter((game) => game.home.abbr === matchedTeam.abbr || game.away.abbr === matchedTeam.abbr) : [];
  const teamEventResults: SearchResult[] = matchedTeamGames.map((game) => teamSearchResultForGame(game, "scheduled", matchedTeam?.abbr));
  const directSearchResults = [...playerEventResults, ...teamEventResults, ...staticSearchResults].filter((result, index, results) => results.findIndex((candidate) => candidate.destination === result.destination && candidate.title === result.title) === index);
  const searchedEntityHasNoGame = (matchedTeam && matchedTeamGames.length === 0) || matchedPlayers.some((player) => !player.game);
  const alternateGame = searchedEntityHasNoGame ? GAMES[0] : undefined;
  const recoveryResults: SearchResult[] = alternateGame ? [teamSearchResultForGame(alternateGame, "recommended")] : [];
  const searchResults = [...directSearchResults, ...recoveryResults].slice(0, 12);
  const unavailablePlayer = matchedPlayers.find((player) => player.status === "Out");
  const searchNotice = unavailablePlayer
    ? { title: `${unavailablePlayer.player} is out`, body: unavailablePlayer.game ? `${unavailablePlayer.detail} You can still explore ${unavailablePlayer.game.away.city} at ${unavailablePlayer.game.home.city}.` : `${unavailablePlayer.detail} Here’s another upcoming game you can explore instead.` }
    : matchedTeam && matchedTeamGames.length === 0
      ? { title: `No ${matchedTeam.name} games are currently listed`, body: "Here’s another upcoming game you can explore instead." }
      : null;
  const searchResultGroups = SEARCH_KIND_ORDER
    .map((kind) => ({ kind, results: searchResults.filter((result) => result.kind === kind) }))
    .filter((group) => group.results.length > 0);
  const suggestedSearchResults = (normalizedSearchQuery
    ? (searchResults.length > 0 ? [] : QUICK_SEARCH_RESULTS.slice(0, 3))
    : QUICK_SEARCH_RESULTS.filter((result) => !recentSearchIds.includes(result.id)))
    .filter(resultAvailableInPhase);
  const recentSearchResults = recentSearchIds
    .map((id) => GLOBAL_SEARCH_RESULTS.find((result) => result.id === id))
    .filter((result): result is SearchResult => Boolean(result))
    .filter(resultAvailableInPhase);
  const isLoggedOut = sportsDemoAuthState === "logged-out";
  // Once the game is live there is nothing to add, but a logged-out visitor
  // still gets the sign-up rail and a placed entry still gets its panel. Only
  // the logged-in, no-entry case leaves the column free for the chat.
  // Once the game is live there is nothing to add, so the slip column becomes
  // the entries-and-chat column. A logged-out visitor still gets the sign-up
  // rail instead.
  const sportsDetailChatInAside = sportsDemoGameState !== "pregame" && !isLoggedOut;
  const sportsDetailShowsSlip = Boolean(sportsDetailGame) && !(
    (isLoggedOut && sportsDemoGameState !== "pregame")
    || (sportsDemoEntryState !== "none" && sportsDemoGameState !== "pregame")
  );
  const slipVisibleAndExpanded = isMobileViewport
    ? mobileSlipOpen && slip.length > 0
    : sportsDetailShowsSlip || (!sportsDetailGame && desktopSlipOpen && slip.length > 0);
  const primaryNavItems = [
    ...(demoPhase >= 5 ? ["Home"] : []),
    ...(isLoggedOut
      ? ["Contests", "Markets", "Leaderboard"]
      : ["Contests", "Markets", "Portfolio", "Leaderboard"]),
  ]
    .filter((item) => {
      if (demoPhase < 1) return false;
      if (item === "Home") return demoPhase >= 5;
      return item !== "Portfolio" || !isLoggedOut;
    });
  // Keep market categories on the same desktop row as their Markets parent
  // through Phase 11. Phase 12 adds global search and is the first phase whose
  // wider header needs the standalone category treatment.
  const usesInlineMarketNav = demoPhase >= 3 && demoPhase <= 11;
  const showNavMarketSections = usesInlineMarketNav && activePage === "Markets" && !detailMarket && !sportsDetailGame && !activeAggregateSearch;
  /* Annotated rather than inferred: from a mixed literal TypeScript builds one
     element type with every property optional, so `"group" in item` narrowed
     nothing and `item.items` read as possibly undefined. Written as a union the
     `in` check discriminates, which is what the render below already assumes. */
  const mobileDrawerItems: MobileDrawerRow[] = [
    { label: "Contests", active: activePage === "Contests", onSelect: () => navigatePrimary("Contests") },
    // Markets categories are children of one destination. The drawer used to say
    // so with an eyebrow; it fences them with hairlines now, so each row names
    // the destination itself rather than relying on a heading that is gone.
    // Mirrors the desktop Markets link and its NFL/Crypto/Mentions sub-links.
    {
      group: "Markets",
      items: [
        ...(demoPhase >= 4
          ? [{
              label: "NFL markets",
              active: activePage === "Markets" && marketSection === "sports",
              onSelect: () => {
                selectMarketSection("sports");
                setSelectedLeagues(["NFL"]);
                setDrawerOpen(false);
                window.scrollTo({ top: 0, behavior: "smooth" });
              },
            }]
          : []),
        {
          label: "Crypto markets",
          active: activePage === "Markets" && marketSection === "crypto",
          onSelect: () => {
            setActivePage("Markets");
            setMarketSection("crypto");
            setDetailMarketId(null);
            setSportsDetailGameId(null);
            setTradeSelections([]);
            setDrawerOpen(false);
            window.scrollTo({ top: 0, behavior: "smooth" });
          },
        },
        ...(demoPhase >= 3 && mentionMarketsAvailable
          ? [{
              label: `${mentionSectionLabel(demoPhase)} markets`,
              active: activePage === "Markets" && marketSection === "mentions",
              onSelect: () => {
                selectMarketSection("mentions");
                setDrawerOpen(false);
                window.scrollTo({ top: 0, behavior: "smooth" });
              },
            }]
          : []),
      ],
    },
    ...(!isLoggedOut
      ? [{ label: "Portfolio", active: activePage === "Portfolio", onSelect: () => navigatePrimary("Portfolio") }]
      : []),
    /* Refer and Earn is the odd one out below it — everything above is somewhere
       in the product, that is a way out of it — so the rule closes the list of
       destinations rather than floating between two of them. */
    { label: "Leaderboard", active: false, divider: true, onSelect: () => setDrawerOpen(false) },
    {
      label: "Refer and Earn",
      active: false,
      onSelect: () => {
        setDrawerOpen(false);
        window.location.assign("/reference/referrals/full/referral-prototype.html?screen=s3");
      },
    },
  ];

  useEffect(() => {
    if (!searchOpen) return;
    const frame = window.requestAnimationFrame(() => searchInputRef.current?.focus());
    return () => window.cancelAnimationFrame(frame);
  }, [searchOpen]);

  useEffect(() => {
    const media = window.matchMedia("(max-width: 900px)");
    const syncViewport = () => setIsMobileViewport(media.matches);
    syncViewport();
    media.addEventListener("change", syncViewport);
    return () => media.removeEventListener("change", syncViewport);
  }, []);

  useEffect(() => {
    if (!drawerOpen) return;
    const previousOverflow = document.body.style.overflow;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setDrawerOpen(false);
    };
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [drawerOpen]);

  useEffect(() => {
    if (slipDemoState !== "repricing") return;
    const timer = window.setTimeout(() => setSlipDemoState("normal"), 1800);
    return () => window.clearTimeout(timer);
  }, [slipDemoState]);

  // Adding a pick never opens the slip. On desktop it stays collapsed to its
  // launcher and on mobile to its bar: the lobby is a browsing surface, and
  // covering the slate you are picking from interrupts the pick.
  const openEntry = () => {};

  const clearEntry = () => {
    setSlip([]);
    setSlipDemoState("normal");
    setSubmitted(false);
    setSportsDemoEntryState("none");
    setPlacedEntry(null);
    setDesktopSlipOpen(false);
    setMobileSlipOpen(false);
  };

  /* Done closes the receipt; it does not undo the entry. This used to run
     clearEntry — the Clear all action, for a slip you never submitted — which
     reset the placed state, so the entry you had just made vanished from My
     entries the moment you dismissed the confirmation. Same housekeeping, minus
     the one line that throws the entry away. */
  const dismissSportsEntry = () => {
    setSlip([]);
    setSlipDemoState("normal");
    setSubmitted(false);
    setDesktopSlipOpen(false);
    setMobileSlipOpen(false);
  };

  const sportsSlipSheet = useBottomSheetFocus(mobileSlipOpen, () => setMobileSlipOpen(false));
  const marketSlipSheet = useBottomSheetFocus(mobileTradeOpen, () => setMobileTradeOpen(false));

  const removeSelection = (id: string) => {
    setSlip((items) => items.filter((item) => item.id !== id));
    if (slip.length === 1) {
      setDesktopSlipOpen(false);
      setMobileSlipOpen(false);
    }
  };

  const addSelection = (selection: Selection) => {
    if (selection.suspended) return;
    const removingSelection = slip.some((item) => item.id === selection.id);
    // Community cards can enqueue several legs in one click. Applying each leg
    // to the latest queued state keeps the complete card instead of repeatedly
    // deriving from the render-captured slip and retaining only its final leg.
    setSlip((items) => nextSportsSelection(items, selection));
    if (removingSelection) {
      if (slip.length === 1) setDesktopSlipOpen(false);
      return;
    }
    setSubmitted(false);
    openEntry();
  };

  const copySelectionsToSlip = (selections: Selection[]) => {
    const availableSelections = selections.filter((selection) => !selection.suspended);
    if (!availableSelections.length) return;
    // Copying a Community card is one action. Reduce every missing leg into one
    // functional update so React batching can never collapse a three-pick card
    // to whichever single callback happened to run last.
    setSlip((items) => availableSelections.reduce((next, selection) => (
      next.some((item) => item.id === selection.id) ? next : nextSportsSelection(next, selection)
    ), items));
    setSubmitted(false);
    openEntry();
  };

  const addPrebuilt = (prebuilt: Prebuilt) => {
    const selections = prebuilt.legIds.map((id) => BY_ID.get(id)).filter(Boolean) as Selection[];
    setSlip(selections);
    setSubmitted(false);
    openEntry();
  };

  const isLocked = (selection: Selection) => {
    if (selection.suspended) return "Market temporarily unavailable";
    return "";
  };

  const confirmNewGame = () => {
    if (!pendingSelection) return;
    setSlip([pendingSelection]);
    setPendingSelection(null);
    setSubmitted(false);
    openEntry();
  };

  // Phases 3–4 keep market categories inline in the primary navigation.
  // Phase 5 introduces Home and the combined Markets view, including the
  // crypto chart and adjacent live-Mention rail.
  useEffect(() => {
    if (demoPhase === 3 && marketSection === "all") {
      setMarketSection(mentionMarketsAvailable ? "mentions" : "crypto");
    } else if (demoPhase === 4 && marketSection === "all") {
      setMarketSection("sports");
      setSelectedLeagues(["NFL"]);
    }
  }, [demoPhase, marketSection, mentionMarketsAvailable]);

  useEffect(() => {
    if (!mentionMarketsAvailable && marketSection === "mentions") {
      setMarketSection(demoPhase >= 4 ? "sports" : "crypto");
      if (demoPhase >= 4) setSelectedLeagues(["NFL"]);
      setDetailMarketId(null);
      setTradeSelections([]);
    }
  }, [demoPhase, marketSection, mentionMarketsAvailable]);

  const selectMarketSection = (section: MarketSection) => {
    if (section === "mentions" && !mentionMarketsAvailable) return;
    setActivePage("Markets");
    setAggregateSearchId(null);
    setPlayerSearchTarget(null);
    if (section !== "sports") clearEntry();
    if (section === "sports" && marketSection !== "sports") {
      setSelectedLeagues(LEAGUES);
    }
    setPendingSelection(null);
    setDetailMarketId(null);
    setSportsDetailGameId(null);
    setTradeSelections([]);
    setMobileTradeOpen(false);
    setMarketSection(section);
  };

  const openDetailMarket = (id: string, prefill?: { contractId: string; side: TradeSide }) => {
    const market = DETAIL_MARKETS.find((item) => item.id === id);
    if (!market) return;
    if (market.category === "Mention" && !mentionMarketsAvailable) return;
    setActivePage("Markets");
    setAggregateSearchId(null);
    setPlayerSearchTarget(null);
    clearEntry();
    setMarketSection(market.category === "Crypto" ? "crypto" : market.category === "Mention" ? "mentions" : "more");
    setSportsDetailGameId(null);
    setDetailMarketId(id);
    setTradeSelections(prefill ? [{ marketId: id, contractId: prefill.contractId, side: prefill.side }] : []);
    setMobileTradeOpen(false);
    setDetailTab("rules");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const openSportsDetail = (game: Game) => {
    setActivePage("Markets");
    setAggregateSearchId(null);
    setPlayerSearchTarget(null);
    setMarketSection("sports");
    setSelectedLeagues([game.league]);
    setDetailMarketId(null);
    setSportsDetailGameId(game.id);
    setTradeSelections([]);
    setPropCategory("Featured");
    setSportsDemoGameState("pregame");
    setSportsDemoEntryState("none");
    setPlacedEntry(null);
    setSubmitted(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const openSportsLeague = (league: LeagueId) => {
    selectMarketSection("sports");
    setSelectedLeagues([league]);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const demoEntrySelections = (game: Game) => {
    const prebuilt = PREBUILTS[game.league].find((item) => item.gameId === game.id);
    if (prebuilt) return prebuilt.legIds.map((id) => BY_ID.get(id)).filter(Boolean) as Selection[];
    return [...game.selections.slice(0, 1), ...game.props.slice(0, 1)];
  };

  const selectSlipDemoState = (state: SlipDemoState) => {
    setSlipDemoState(state);
    if (state === "normal") return;
    const game = sportsDetailGame ?? GAMES.find((item) => item.league === "NFL") ?? GAMES[0];
    if (!game) return;
    setSportsDemoAuthState("logged-in");
    setSportsDemoGameState("pregame");
    setSportsDemoEntryState("none");
    setPlacedEntry(null);
    setActivePage("Markets");
    setMarketSection("sports");
    setSelectedLeagues([game.league]);
    setDetailMarketId(null);
    setSportsDetailGameId(game.id);
    setTradeSelections([]);
    setSlip(demoEntrySelections(game));
    setSubmitted(false);
    setDesktopSlipOpen(false);
    setMobileSlipOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const selectSportsDemoEntryState = (state: SportsDemoEntryState) => {
    if (isLoggedOut) return;
    setSlipDemoState("normal");
    setSportsDemoEntryState(state);
    if (state === "placed" && sportsDetailGame) {
      setSlip(demoEntrySelections(sportsDetailGame));
      setSubmitted(true);
      setMobileSlipOpen(false);
      return;
    }
    setSlip([]);
    setSubmitted(false);
    setMobileSlipOpen(false);
  };

  const selectSportsDemoGameState = (state: SportsDemoGameState) => {
    setSlipDemoState("normal");
    setSportsDemoGameState(state);
    if (state === "final" && sportsDetailGame && sportsDemoEntryState === "none" && !isLoggedOut) {
      setSportsDemoEntryState("placed");
      setSlip(demoEntrySelections(sportsDetailGame));
      setSubmitted(true);
      setMobileSlipOpen(false);
    }
  };

  /* Every surface that can place an entry goes through here: the desktop rail,
     the desktop drawer and the mobile sheet. The two drawers used to inline a
     shorter version that only flipped the slip into its success state, so on a
     phone — where the sheet is the only way to submit — you placed an entry and
     the app never learned you had one. No entry state meant no My entries tab
     and nothing on the event page to show for it. */
  const submitSportsEntry = () => {
    if (isLoggedOut) {
      setSportsDemoAuthState("logged-in");
      return;
    }
    setSlipDemoState("normal");
    setSubmitted(true);
    setSportsDemoEntryState("placed");
    setPlacedEntry({ selections: slip, stake, multiplier: slipMultiplier, payout });
  };

  const selectSportsDemoAuthState = (state: SportsDemoAuthState) => {
    setSportsDemoAuthState(state);
    setDrawerOpen(false);
    if (state === "logged-out") {
      setSlipDemoState("normal");
      setSportsDemoEntryState("none");
      setPlacedEntry(null);
      setSlip([]);
      setSubmitted(false);
      setDesktopSlipOpen(false);
      setMobileSlipOpen(false);
      setPendingSelection(null);
      if (activePage === "Portfolio" && !portfolioProfile) {
        setActivePage("Home");
      }
    }
  };

  const toggleLeague = (item: LeagueId) => {
    const next = selectedLeagues.includes(item)
      ? selectedLeagues.length === 1 ? selectedLeagues : selectedLeagues.filter((league) => league !== item)
      : LEAGUES.filter((league) => selectedLeagues.includes(league) || league === item);
    setSelectedLeagues(next);
  };

  const chooseTrade = (marketId: string, contractId: string, side: TradeSide) => {
    clearEntry();
    resetTradeTicket();
    setTradeSelections((current) => nextTradeSelections(current, { marketId, contractId, side }));
    if (window.innerWidth <= 900) setMobileTradeOpen(true);
  };

  const resetTradeTicket = () => {
    if (tradeSubmitTimer.current !== null) {
      window.clearTimeout(tradeSubmitTimer.current);
      tradeSubmitTimer.current = null;
    }
    setTradeTicketState("ready");
  };

  const clearTradeTicket = () => {
    resetTradeTicket();
    setTradeSelections([]);
  };

  const selectMentionDemoCallState = (state: MentionDemoCallState) => {
    setMentionDemoCallState(state);
    if (state === "scheduled") return;

    // A Mentions draft is actionable only before the earnings call starts.
    // Moving into Live, Closed, or Resolved must not leave stale stake and
    // submit controls behind in either the desktop rail or mobile sheet.
    clearTradeTicket();
    setMobileTradeOpen(false);
  };

  const selectMoreDemoMarketState = (state: MoreDemoMarketState) => {
    setMoreDemoMarketState(state);
    if (state === "scheduled") return;

    // A resolved market is a factual record, not another entry surface.
    // Remove any draft from both desktop and mobile before showing the result.
    clearTradeTicket();
    setMobileTradeOpen(false);
  };

  const removeTradeSelection = (marketId: string, contractId: string) => {
    resetTradeTicket();
    setTradeSelections((current) => current.filter((selection) => !(selection.marketId === marketId && selection.contractId === contractId)));
  };

  const submitTradeTicket = () => {
    if (tradeTicketState === "submitting" || tradeTicketState === "success") return;
    const submittedMarketEntry = detailMarket && (detailMarket.category === "Mention" || detailMarket.category === "More") && detailTradeSelections.length > 0
      ? { id: `${detailMarket.id}-${Date.now()}`, marketId: detailMarket.id, category: detailMarket.category, selections: detailTradeSelections, stake: tradeStake }
      : null;
    setTradeTicketState("submitting");
    tradeSubmitTimer.current = window.setTimeout(() => {
      tradeSubmitTimer.current = null;
      if (submittedMarketEntry) setMarketEntries((entries) => [...entries, submittedMarketEntry]);
      setTradeTicketState("success");
    }, SLIP_SUBMIT_MS);
  };

  useEffect(() => {
    resetTradeTicket();
  }, [detailMarketId]);

  useEffect(() => () => {
    if (tradeSubmitTimer.current !== null) window.clearTimeout(tradeSubmitTimer.current);
  }, []);

  const openProfile = (profile: Person) => {
    clearEntry();
    setAggregateSearchId(null);
    setPlayerSearchTarget(null);
    setPortfolioProfile(profile);
    setActivePage("Portfolio");
    setDetailMarketId(null);
    setSportsDetailGameId(null);
    setTradeSelections([]);
    setDrawerOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const chooseSearchResult = (result: SearchResult) => {
    setRecentSearchIds((currentIds) => {
      const nextIds = [result.id, ...currentIds.filter((id) => id !== result.id)].slice(0, MAX_RECENT_SEARCHES);
      try {
        window.localStorage.setItem(RECENT_SEARCH_STORAGE_KEY, JSON.stringify(nextIds));
      } catch {
        // Keep the current-session history when browser storage is unavailable.
      }
      return nextIds;
    });
    setSearchOpen(false);
    setSearchQuery("");
    setAggregateSearchId(null);
    setPlayerSearchTarget(null);
    if (result.kind === "Player" && result.player) {
      setActivePage("Markets");
      setMarketSection("sports");
      setPortfolioProfile(undefined);
      setDetailMarketId(null);
      setSportsDetailGameId(null);
      setTradeSelections([]);
      setDrawerOpen(false);
      setPlayerSearchTarget(result.player);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else if (result.kind === "Profile" && result.profile) {
      clearEntry();
      setPortfolioProfile(result.profile);
      setActivePage("Portfolio");
      setDetailMarketId(null);
      setSportsDetailGameId(null);
      setTradeSelections([]);
      setDrawerOpen(false);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else if (result.kind === "Contest") {
      navigatePrimary("Contests");
    } else if (result.destination?.startsWith("sports-")) {
      const game = GAMES.find((item) => item.id === result.destination?.slice("sports-".length));
      if (game) openSportsDetail(game);
    } else if (result.destination && DETAIL_MARKETS.some((market) => market.id === result.destination)) {
      openDetailMarket(result.destination);
    } else if (result.destination === "topic-nfl" || result.destination === "topic-nba" || result.destination === "topic-nhl") {
      const league = result.destination.replace("topic-", "").toUpperCase() as LeagueId;
      selectMarketSection("sports");
      setSelectedLeagues([league]);
    } else if (result.destination === "topic-crypto") {
      selectMarketSection("crypto");
    }
  };

  const openAggregateSearch = (definition: AggregateSearchDefinition) => {
    setActivePage("Markets");
    setMarketSection("sports");
    setPlayerSearchTarget(null);
    setDetailMarketId(null);
    setSportsDetailGameId(null);
    setTradeSelections([]);
    setAggregateSearchId(definition.id);
    setSearchOpen(false);
    setSearchQuery("");
    setDrawerOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const submitSearch = () => {
    const aggregate = exactAggregateSearchFor(searchQuery) ?? aggregateSearchPredictions[0];
    if (aggregate) {
      openAggregateSearch(aggregate);
      return;
    }
    if (searchResults[0]) chooseSearchResult(searchResults[0]);
  };

  const navigatePrimary = (item: string) => {
    setAggregateSearchId(null);
    setPlayerSearchTarget(null);
    if (item === "Home") {
      clearEntry();
      setActivePage("Home");
      setDetailMarketId(null);
      setSportsDetailGameId(null);
      setTradeSelections([]);
      setDrawerOpen(false);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    if (item === "Markets") {
      setActivePage("Markets");
      setMarketSection("all");
      setDetailMarketId(null);
      setSportsDetailGameId(null);
      setTradeSelections([]);
      setDrawerOpen(false);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    if (item === "Contests") {
      clearEntry();
      setActivePage("Contests");
      setDetailMarketId(null);
      setSportsDetailGameId(null);
      setTradeSelections([]);
      setDrawerOpen(false);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    if (item === "Portfolio") {
      if (isLoggedOut) return;
      clearEntry();
      setPortfolioProfile(undefined);
      setActivePage("Portfolio");
      setDetailMarketId(null);
      setSportsDetailGameId(null);
      setTradeSelections([]);
      setDrawerOpen(false);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const openSettings = () => {
    if (isLoggedOut) return;
    clearEntry();
    setActivePage("Settings");
    setDetailMarketId(null);
    setSportsDetailGameId(null);
    setTradeSelections([]);
    setAccountOpen(false);
    setAccountClosing(false);
    setDrawerOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const selectDemoPhase = (phaseId: number) => {
    const nextPhase = Math.max(DEMO_PHASES[0].id, Math.min(FINAL_DEMO_PHASE, phaseId));
    setDemoPhase(nextPhase);
    setDemoSection(nextPhase === 0 ? "components" : "context");
    setSearchOpen(false);
    setSearchQuery("");
    setAggregateSearchId(null);
    setPlayerSearchTarget(null);
    setAccountOpen(false);
    setAccountClosing(false);
    setPortfolioProfile(undefined);
    setDetailMarketId(null);
    setSportsDetailGameId(null);
    setTradeSelections([]);
    setDrawerOpen(false);
    clearEntry();

    if (nextPhase === 4 || nextPhase === 8 || nextPhase === 10) {
      const league = nextPhase === 4 ? "NFL" : nextPhase === 8 ? "NHL" : "NBA";
      const game = GAMES.find((item) => item.league === league);
      if (game) {
        setActivePage("Markets");
        setMarketSection("sports");
        setSelectedLeagues([league]);
        setSportsDetailGameId(null);
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }
    }

    if (nextPhase === 1) {
      setActivePage("Contests");
    } else if (nextPhase === 2) {
      setActivePage("Contests");
      setAccountTab("account");
      setAccountClosing(false);
      setAccountOpen(true);
    } else if (nextPhase === 3) {
      setActivePage("Markets");
      setMarketSection("mentions");
    } else if (nextPhase === 5) {
      setActivePage("Home");
    } else if (nextPhase === 6) {
      setActivePage("Markets");
      setMarketSection("all");
    } else if (nextPhase === 7) {
      setActivePage("Settings");
    } else if (nextPhase === 9) {
      setActivePage("Home");
    } else if (nextPhase === 11) {
      const market = DETAIL_MARKETS.find((item) => item.category === "More") ?? DETAIL_MARKETS[0];
      if (market) openDetailMarket(market.id);
    } else if (nextPhase === 12) {
      setActivePage("Home");
      setSearchOpen(true);
      setSearchQuery("");
      window.setTimeout(() => searchInputRef.current?.focus(), 0);
    } else if (nextPhase === 13) {
      setActivePage("Home");
      setSearchOpen(true);
      setSearchQuery("Fourth and Long");
      window.setTimeout(() => searchInputRef.current?.focus(), 0);
    } else if (nextPhase >= 14) {
      setActivePage("Home");
    } else {
      setActivePage("Contests");
    }

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const selectDemoSection = (section: DemoSection) => {
    setDemoSection(section);
    setSearchOpen(false);
    setSearchQuery("");
    setAggregateSearchId(null);
    setAccountOpen(false);
    setAccountClosing(false);
    setPortfolioProfile(undefined);
    setDetailMarketId(null);
    setSportsDetailGameId(null);
    setTradeSelections([]);
    setDrawerOpen(false);
    clearEntry();
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // The server cannot read the query string, so it renders the default phase.
  // Apply the browser route before its first paint: embedded component reviews
  // must never flash the default page while resolving their selected specimen.
  useLayoutEffect(() => {
    const location = readComponentReviewLocation();
    setIsComponentReviewEmbed(location.embedded);
    if (location.phase !== FINAL_DEMO_PHASE || location.section !== "context") {
      selectDemoPhase(location.phase);
      setDemoSection(location.section);
    }
    setComponentReviewRouteResolved(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Phase 0 foundations and every n.a component catalog review system material
  // in isolation, so the product nav stays out of frame; the demo controls
  // remain the way back to the in-context views.
  const isComponentCatalogView = demoPhase === 0 || (demoSection === "components" && demoPhase < FINAL_DEMO_PHASE);

  return (
    <JerseyNumbersContext.Provider value={showJerseyNumbers}>
    <div className={isComponentReviewEmbed ? "appShell appShell--componentReviewEmbed" : isComponentCatalogView ? "appShell appShell--componentCatalog" : "appShell"} data-event-detail={sportsDetailGame ? "true" : undefined}>
      {!isComponentReviewEmbed && !isComponentCatalogView && <header className={searchOpen ? "topNav topNav--searchOpen" : activePage === "Markets" && !detailMarket && !sportsDetailGame && !activeAggregateSearch ? "topNav topNav--markets" : "topNav"}>
        <div className="topNav__inner">
          <div className="mobileNavLeft" data-ds-node="3455:1832">
            <button className="menuButton" aria-label={drawerOpen ? "Close menu" : "Open menu"} aria-expanded={drawerOpen} onClick={() => setDrawerOpen((open) => !open)}>
              <LibraryIcon name={drawerOpen ? "X" : "List"} />
            </button>
            <span className="mobileBrandLogo" aria-label="Longshot">longshot</span>
          </div>
          <div className="topNav__left">
            <span className="brandLogo" aria-label="Longshot">longshot</span>
            <nav className="desktopNav" aria-label="Primary navigation">
              {primaryNavItems.map((item) => {
                const link = <button className={item === activePage ? "navLink navLink--active" : "navLink"} onClick={() => navigatePrimary(item)}>{item}</button>;
                if (item !== "Markets" || !usesInlineMarketNav) return <Fragment key={item}>{link}</Fragment>;
                // The market categories are children of Markets, so they expand
                // out of the parent link instead of trailing the whole nav. The
                // group stays mounted while Markets is inactive so leaving the
                // page collapses it instead of cutting it away.
                return (
                  <div className="navLinkGroup" key={item}>
                    {link}
                    <div
                      className={showNavMarketSections ? "navSubLinks" : "navSubLinks navSubLinks--closed"}
                      role="tablist"
                      aria-label="Market categories"
                      aria-hidden={!showNavMarketSections}
                    >
                      <button role="tab" tabIndex={showNavMarketSections ? 0 : -1} aria-selected={marketSection === "sports"} className={marketSection === "sports" ? "navSubLink navSubLink--active" : "navSubLink"} onClick={() => { selectMarketSection("sports"); setSelectedLeagues(demoPhase >= 8 ? availableLeagues : ["NFL"]); }}>{demoPhase >= 8 ? "Sports" : "NFL"}</button>
                      <button role="tab" tabIndex={showNavMarketSections ? 0 : -1} aria-selected={marketSection === "crypto"} className={marketSection === "crypto" ? "navSubLink navSubLink--active" : "navSubLink"} onClick={() => selectMarketSection("crypto")}>Crypto</button>
                      {demoPhase >= 3 && mentionMarketsAvailable && <button role="tab" tabIndex={showNavMarketSections ? 0 : -1} aria-selected={marketSection === "mentions"} className={marketSection === "mentions" ? "navSubLink navSubLink--active" : "navSubLink"} onClick={() => selectMarketSection("mentions")}>{mentionSectionLabel(demoPhase)}</button>}
                      {demoPhase >= 11 && <button role="tab" tabIndex={showNavMarketSections ? 0 : -1} aria-selected={marketSection === "more"} className={marketSection === "more" ? "navSubLink navSubLink--active" : "navSubLink"} onClick={() => selectMarketSection("more")}>Misc</button>}
                    </div>
                  </div>
                );
              })}
            </nav>
          </div>
          {demoPhase >= 12 && <div
            className={searchOpen ? "globalSearch globalSearch--open" : "globalSearch"}
            onBlur={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget)) setSearchOpen(false);
            }}
            onKeyDown={(event) => {
              if (event.key === "Escape") {
                setSearchOpen(false);
                setSearchQuery("");
              }
            }}
          >
            <button className="globalSearchMobileTrigger" aria-label="Search Longshot" onClick={() => setSearchOpen(true)}><img className="searchGlyph" src="/assets/icons/MagnifyingGlass.svg" alt="" /></button>
            <GlobalSearchField inputRef={searchInputRef} value={searchQuery} typeaheadSuffix={typeaheadSuffix} typeaheadLabel={typeaheadSearch?.label} open={searchOpen} onOpen={() => setSearchOpen(true)} onChange={setSearchQuery} onClose={() => { setSearchOpen(false); setSearchQuery(""); }} onSubmit={submitSearch} />
            {searchOpen && (
              <div className={normalizedSearchQuery ? "globalSearchMenu globalSearchMenu--results" : "globalSearchMenu globalSearchMenu--quick"} role="listbox" aria-label="Search results">
                {normalizedSearchQuery && aggregateSearchPredictions.length > 0 && (
                  <section className="globalSearchGroup globalSearchAggregateGroup" aria-labelledby="search-all-markets">
                    <p className="globalSearchMenu__label" id="search-all-markets">Search all markets</p>
                    {aggregateSearchPredictions.map((definition) => <AggregateSearchOption key={definition.id} definition={definition} onSelect={openAggregateSearch} />)}
                  </section>
                )}
                {normalizedSearchQuery && searchNotice && (
                  <GlobalSearchNotice title={searchNotice.title} body={searchNotice.body} />
                )}
                {normalizedSearchQuery && searchResults.length === 0 && aggregateSearchPredictions.length === 0 && (
                  <GlobalSearchEmptyState />
                )}
                {!normalizedSearchQuery && recentSearchResults.length > 0 && (
                  <>
                    <p className="globalSearchMenu__label">Recent searches</p>
                    {recentSearchResults.map((result) => (
                      <SearchOption className="globalSearchRecentOption" key={`recent-${result.id}`} result={result} onSelect={chooseSearchResult} following={following} onToggleFollow={toggleFollow} />
                    ))}
                  </>
                )}
                {normalizedSearchQuery && searchResultGroups.map((group) => (
                  <section className="globalSearchGroup" key={group.kind} aria-labelledby={`search-${group.kind.toLowerCase()}`}>
                    <p className="globalSearchMenu__label" id={`search-${group.kind.toLowerCase()}`}>{SEARCH_KIND_LABEL[group.kind]}</p>
                    {group.results.map((result) => <SearchOption key={result.id} result={result} onSelect={chooseSearchResult} following={following} onToggleFollow={toggleFollow} />)}
                  </section>
                ))}
                {(!normalizedSearchQuery || (searchResults.length === 0 && aggregateSearchPredictions.length === 0)) && (
                  <>
                    <p className={recentSearchResults.length > 0 && !normalizedSearchQuery ? "globalSearchMenu__label globalSearchMenu__label--spaced" : "globalSearchMenu__label"}>Suggested searches</p>
                    {suggestedSearchResults.map((result) => <SearchOption key={`suggested-${result.id}`} result={result} onSelect={chooseSearchResult} following={following} onToggleFollow={toggleFollow} />)}
                  </>
                )}
              </div>
            )}
          </div>}
          <div className="topNav__right">
            {isLoggedOut && <button className="mobileNavSignup" onClick={() => selectSportsDemoAuthState("logged-in")}>Sign up</button>}
            {isLoggedOut ? (
              <div className="authNavActions" aria-label="Account actions">
                <button className="authNavLogin" onClick={() => selectSportsDemoAuthState("logged-in")}>Log in</button>
                <button className="authNavSignup" onClick={() => selectSportsDemoAuthState("logged-in")}>Sign up</button>
              </div>
            ) : (
              <>
                <button className="depositMatchNav" aria-label="Claim deposit match">
                  <GiftIcon />
                  <span>Claim deposit match</span>
                </button>
                <button className="avatar" aria-label="Account" aria-expanded={accountOpen && !accountClosing} onClick={() => { setAccountTab("account"); setAccountClosing(false); setAccountOpen(true); }}>{linkedXAccount ? <img src={linkedXAccount.avatar} alt="" /> : <span className="avatar__initial">G</span>}<span className="avatar__status" /></button>
              </>
            )}
          </div>
        </div>
      </header>}

      {drawerOpen && !isComponentReviewEmbed && (
        <nav className="mobileDrawer mobileDrawer--open" aria-label="Mobile navigation">
          <div className="mobileDrawer__inner">
            {mobileDrawerItems.map((item) => ("group" in item ? (
              <div className="drawerGroup" key={item.group} aria-label={item.group}>
                {item.items.map((child) => (
                  <button key={child.label} className={child.active ? "drawerSubLink drawerSubLink--active" : "drawerSubLink"} onClick={child.onSelect}>{child.label}</button>
                ))}
              </div>
            ) : (
              <button key={item.label} className={`drawerLink${item.active ? " drawerLink--active" : ""}${"divider" in item && item.divider ? " drawerLink--divided" : ""}`} onClick={item.onSelect}>{item.label}</button>
            )))}
            {isLoggedOut && <div className="drawerAuthActions"><button onClick={() => selectSportsDemoAuthState("logged-in")}>Log in</button><button onClick={() => selectSportsDemoAuthState("logged-in")}>Sign up</button></div>}
          </div>
        </nav>
      )}

      <main className={activePage === "Home" ? "page homePage" : activePage === "Contests" ? "page contestsPage" : activePage === "Portfolio" ? "portfolioPage" : activePage === "Settings" ? "page settingsPage" : "page lobbyPage"}>
        {demoPhase === 0 ? (
          demoSection === "slips" ? (
            <SharedSlipScenarioDocumentation key="slips-foundations" phase={demoPhase} />
          ) : demoSection === "portfolio" ? (
            <SharedPortfolioScenarioDocumentation key="portfolio-foundations" phase={demoPhase} />
          ) : demoSection === "entries" ? (
            <SharedEntriesScenarioDocumentation key="entries-foundations" />
          ) : (
            <DemoPhaseSpecimen />
          )
        ) : demoSection === "components" && demoPhase < FINAL_DEMO_PHASE ? (
          <PhaseComponentSpecimen key={demoPhase} phase={demoPhase} embedded={isComponentReviewEmbed} />
        ) : activePage === "Home" ? (
          <HomeOverview
            isLoggedOut={isLoggedOut}
            following={following}
            onToggleFollow={toggleFollow}
            onOpenProfile={openProfile}
            onDiscoverPeople={() => { setSearchOpen(true); setTimeout(() => searchInputRef.current?.focus(), 0); }}
            onOpenActivity={() => navigatePrimary("Portfolio")}
            onOpenContests={() => navigatePrimary("Contests")}
            onOpenMarkets={() => navigatePrimary("Markets")}
            onOpenCrypto={() => selectMarketSection("crypto")}
            onOpenSports={() => selectMarketSection("sports")}
            onOpenMarket={openDetailMarket}
            onOpenSportsGame={(id) => { const game = GAMES.find((item) => item.id === id); if (game) openSportsDetail(game); }}
            onAddPrebuilt={addPrebuilt}
            onSelect={addSelection}
            onCopySelections={copySelectionsToSlip}
            selected={slip}
            demoPhase={demoPhase}
          />
        ) : activePage === "Contests" ? (
          <ContestsLobby isLoggedOut={isLoggedOut} featuredSet={featuredContestSet} />
        ) : activePage === "Portfolio" ? (
          portfolioProfile ? (
            <div className="portfolioViewer">
              <PortfolioProfileFollowBar profile={portfolioProfile} following={following.includes(portfolioProfile.handle)} onToggleFollow={toggleFollow} />
              <iframe
                className={`portfolioFrame portfolioFrame--withBar${portfolioPanelOpen ? " portfolioFrame--panelOpen" : ""}`}
                src={`/portfolio/index.html?embed&phase=${demoPhase}&profile=${encodeURIComponent(portfolioProfile.name)}&handle=${encodeURIComponent(portfolioProfile.handle)}&avatar=${encodeURIComponent(portfolioProfile.avatar)}&joined=${encodeURIComponent(portfolioProfile.joined)}`}
                title={`${portfolioProfile.name}'s portfolio`}
              />
            </div>
          ) : (
            <iframe className={portfolioPanelOpen ? "portfolioFrame portfolioFrame--panelOpen" : "portfolioFrame"} src={`/portfolio/index.html?embed&phase=${demoPhase}`} title="Portfolio" />
          )
        ) : activePage === "Settings" ? (
          <SettingsPage xAccount={linkedXAccount} onConnectX={() => setXLinkState("linked")} pushState={pushDemoState} onPushState={setPushDemoState} />
        ) : <>
        {!activeAggregateSearch && <h1 className="srOnly">{marketSection === "all" ? "Markets" : marketSection === "more" ? "Misc markets" : `${marketSection.slice(0, 1).toUpperCase()}${marketSection.slice(1)} markets`}</h1>}
        {/* Multi-league phases retain this richer switcher on compact layouts;
            desktop keeps the categories in one top-nav row through Phase 11. */}
        {demoPhase >= 8 && !detailMarket && !sportsDetailGame && !activeAggregateSearch && (
        <div className={usesInlineMarketNav ? "marketNavigation marketNavigation--desktopInline" : "marketNavigation"} data-ds-node="2307:443">
          <div className="marketPrimaryRow">
            <div className="marketSectionTabs" role="tablist" aria-label="Market categories">
              {demoPhase > 4 && <div className={marketSection === "all" ? "marketTopicBubble marketTopicBubble--active" : "marketTopicBubble"}>
                <button role="tab" aria-selected={marketSection === "all"} className="marketTopicButton" onClick={() => selectMarketSection("all")}>All topics</button>
              </div>}
              {demoPhase >= 4 && demoPhase < 8 && (
                <div className={marketSection === "sports" ? "marketTopicBubble marketTopicBubble--active" : "marketTopicBubble"}>
                  <button
                    role="tab"
                    aria-selected={marketSection === "sports"}
                    className="marketTopicButton"
                    onClick={() => {
                      selectMarketSection("sports");
                      setSelectedLeagues(["NFL"]);
                    }}
                  >
                    NFL
                  </button>
                </div>
              )}
              {demoPhase >= 8 && <div className={marketSection === "sports" ? "marketSportsTopic marketSportsTopic--active" : "marketSportsTopic"}>
                <button role="tab" aria-selected={marketSection === "sports"} className="marketSportsTab" onClick={() => selectMarketSection("sports")}>Sports</button>
                <div className={marketSection === "sports" ? "marketLeagueExpand" : "marketLeagueExpand marketLeagueExpand--closed"} role="group" aria-label="Sports leagues" aria-hidden={marketSection !== "sports"}>
                  {availableLeagues.map((item) => (
                    <button key={item} tabIndex={marketSection === "sports" ? 0 : -1} aria-pressed={selectedLeagues.includes(item)} className={selectedLeagues.includes(item) ? "marketLeagueButton marketLeagueButton--active" : "marketLeagueButton"} onClick={() => toggleLeague(item)}>{item}</button>
                  ))}
                </div>
              </div>}
              {([
                ["crypto", "Crypto", 1],
                ["mentions", mentionSectionLabel(demoPhase), 3, mentionMarketsAvailable],
                ["more", "Misc", 11],
              ] as [MarketSection, string, number, boolean?][]).filter(([, , phase, available = true]) => demoPhase >= phase && available).map(([id, label]) => (
                <div key={id} className={marketSection === id ? "marketTopicBubble marketTopicBubble--active" : "marketTopicBubble"}>
                  <button role="tab" aria-selected={marketSection === id} className="marketTopicButton" onClick={() => selectMarketSection(id)}>{label}</button>
                </div>
              ))}
            </div>
          </div>
        </div>
        )}

        {playerSearchTarget ? (
          <PlayerSearchView
            altTreatment={altTreatment}
            target={playerSearchTarget}
            selections={slip}
            reasonFor={isLocked}
            onSelect={addSelection}
            onOpenGame={openSportsDetail}
            onBack={() => { setPlayerSearchTarget(null); setMarketSection("all"); }}
          />
        ) : activeAggregateSearch ? (
          <AggregateMarketSearchView
            altTreatment={altTreatment}
            definition={activeAggregateSearch}
            selections={slip}
            reasonFor={isLocked}
            onSelect={addSelection}
            onOpenGame={openSportsDetail}
            onBack={() => { setAggregateSearchId(null); setMarketSection("all"); }}
          />
        ) : displayedDetailMarket && (displayedDetailMarket.category !== "Mention" || mentionMarketsAvailable) ? (
          <GenericMarketDetail market={displayedDetailMarket} selections={detailTradeSelections} entries={detailMarketEntries} stake={tradeStake} setStake={setTradeStake} ticketState={tradeTicketState} detailTab={detailTab} setDetailTab={setDetailTab} authState={sportsDemoAuthState} onAuth={() => selectSportsDemoAuthState("logged-in")} onTrade={chooseTrade} onSubmitTrade={submitTradeTicket} onClearTrade={clearTradeTicket} onRemoveTrade={(contractId) => removeTradeSelection(displayedDetailMarket.id, contractId)} onBack={() => { setDetailMarketId(null); clearTradeTicket(); setMobileTradeOpen(false); }} onOpenRelated={openDetailMarket} demoPhase={demoPhase} />
        ) : sportsDetailGame ? (
          <div className="matchupDetailPage">
          <div className="matchupBreadcrumb">
            <button className="backButton" onClick={() => setSportsDetailGameId(null)}><LibraryIcon name="ArrowRight" className="backButton__arrow" rotate={180} /> Back to {sportsDetailGame.league} markets</button>
            <SharePageMenu className="matchupShare" title={`${sportsDetailGame.home.city} ${sportsDetailGame.home.name} @ ${sportsDetailGame.away.city} ${sportsDetailGame.away.name}`} />
          </div>
          <div className="sportsDetailLayout">
            <SportsMatchupDetail altTreatment={altTreatment} chatInAside={sportsDetailChatInAside} entryState={sportsDemoEntryState} game={sportsDetailGame} category={propCategory} setCategory={setPropCategory} slip={slip} onSelect={addSelection} lockedReason={isLocked} onAddPrebuilt={addPrebuilt} authState={sportsDemoAuthState} onAuth={() => selectSportsDemoAuthState("logged-in")} gameState={sportsDemoGameState} showEntry={sportsDemoEntryState !== "none"} placedEntry={placedEntry} />
            {/* Pregame markets close at kickoff, so a live or final event has no
                ticket to build. The column carries whatever is still useful: any
                standing entries, with the chat stacked underneath them. */}
            {sportsDetailChatInAside ? <aside className="sportsDetailSlip desktopSlip sportsDetailSlip--stack" aria-label={sportsDemoEntryState !== "none" ? "Entries and chat" : "Chat"}>
              {sportsDemoEntryState !== "none" && <SportsEntriesPanel game={sportsDetailGame} entries={sportsEntriesFor(sportsDetailGame, placedEntry, sportsStateEntryOutcome(sportsDemoGameState), sportsDemoEntryState === "multiple")} started={sportsStateStarted(sportsDemoGameState)} />}
              <EventChat authState={sportsDemoAuthState} onAuth={() => selectSportsDemoAuthState("logged-in")} hideHeading />
            </aside> : <aside className="sportsDetailSlip desktopSlip" aria-label={isLoggedOut && sportsDemoGameState !== "pregame" ? "Sign up" : "Slip"}>
              {isLoggedOut && sportsDemoGameState !== "pregame" ? <LoggedOutSportsRail gameState={sportsDemoGameState} onAuth={() => selectSportsDemoAuthState("logged-in")} /> : <Slip selections={slip} game={sportsDetailGame} stake={stake} setStake={setStake} onRemove={removeSelection} onClear={clearEntry} multiplier={displayedSlipMultiplier} payout={displayedPayout} submitted={submitted} authState={sportsDemoAuthState} demoState={slipDemoState} onAuth={() => selectSportsDemoAuthState("logged-in")} onSubmit={submitSportsEntry}
            onDone={dismissSportsEntry} />}
            </aside>}
          </div>
          </div>
        ) : marketSection === "all" ? (
          <AllMarketsLobby demoPhase={demoPhase} phaseFiveMentionState={phaseFiveMentionState} onOpenCrypto={() => selectMarketSection("crypto")} onOpenSportsLeague={openSportsLeague} onOpenMarket={openDetailMarket} onOpenSportsGame={(id) => { const game = GAMES.find((item) => item.id === id); if (game) openSportsDetail(game); }} onAddPrebuilt={addPrebuilt} />
        ) : marketSection === "crypto" ? (
          <CryptoMarketExperience />
        ) : marketSection === "mentions" && mentionMarketsAvailable ? (
          <MarketCollectionLobby section="mentions" markets={DETAIL_MARKETS.filter((market) => market.category === "Mention" && marketAvailable(market, demoPhase)).slice(0, availableMentionCount)} onOpenMarket={openDetailMarket} />
        ) : marketSection === "more" ? (
          <MarketCollectionLobby section="more" markets={DETAIL_MARKETS.filter((market) => market.category === "More")} onOpenMarket={openDetailMarket} />
        ) : <>
        <SportsHeroBlock games={games} prebuilts={prebuilts} selected={slip} reasonFor={isLocked} onSelect={addSelection} onAddPrebuilt={addPrebuilt} onOpenGame={openSportsDetail} />

        {demoPhase >= 6 && <RecentSportsWins games={games} />}

        {demoPhase >= 14 && <PlayerHotStreaks games={games} slip={slip} reasonFor={isLocked} onSelect={addSelection} onViewAll={() => setView("props")} />}
        {demoPhase >= 14 && <PopularPlayers games={games} slip={slip} reasonFor={isLocked} onSelect={addSelection} onViewAll={() => setView("props")} surface="markets" />}

        <section className="sportsMarketList marketsBlock" aria-labelledby="games-title" data-ds-node="4240:40941">
              <div className="marketListHead">
                <div>
                  <h2 id="games-title">View all matchups</h2>
                </div>
                <div className="marketListControls">
                  <div className={view === "props" ? "viewTabs viewTabs--second" : "viewTabs"} role="tablist" aria-label="Sports market view">
                    <button role="tab" aria-selected={view === "games"} className={view === "games" ? "viewTab viewTab--active" : "viewTab"} onClick={() => setView("games")}>Games</button>
                    <button role="tab" aria-selected={view === "props"} className={view === "props" ? "viewTab viewTab--active" : "viewTab"} onClick={() => setView("props")}>Player props</button>
                  </div>
                  {altTreatment && view === "props" && <><div className={altView === "twoSided" ? "viewTabs viewTabs--surface viewTabs--second" : "viewTabs viewTabs--surface"} role="tablist" aria-label="Prop surface">
                    <button role="tab" aria-selected={altView === "milestones"} className={altView === "milestones" ? "viewTab viewTab--active" : "viewTab"} onClick={() => setAltView("milestones")}>Milestones</button>
                    <button role="tab" aria-selected={altView === "twoSided"} className={altView === "twoSided" ? "viewTab viewTab--active" : "viewTab"} onClick={() => setAltView("twoSided")}>O/U</button>
                  </div><PropSurfaceIconToggle altView={altView} onChange={setAltView} /></>}
                </div>
              </div>

              {view === "games" ? (
                <div key={view} className="gameList tabPanelMotion">
                  {games.map((game) => (
                    <GameCard
                      key={game.id}
                      game={game}
                      slip={slip}
                      onSelect={addSelection}
                      lockedReason={isLocked}
                      onOpenGame={() => openSportsDetail(game)}
                    />
                  ))}
                </div>
              ) : (
                <div key={view} className="propSpotlights tabPanelMotion">
                  {games.map((game, spotlightIndex) => (
                    <PropSpotlightCard
                      altTreatment={altTreatment}
                      altView={altView}
                      key={game.id}
                      game={game}
                      selections={slip}
                      reasonFor={isLocked}
                      onSelect={addSelection}
                      onOpenGame={() => openSportsDetail(game)}
                      expanded={openSpotlights.has(spotlightIndex)}
                      onExpand={() => toggleSpotlight(spotlightIndex)}
                    />
                  ))}
                </div>
              )}
        </section>
        </>}
        </>}
      </main>

      {demoPhase >= 1 && demoSection === "context" && activePage !== "Portfolio" && activePage !== "Settings" && <><FooterHat /><LobbyFooter demoPhase={demoPhase} mentionMarketsAvailable={mentionMarketsAvailable} onNavigate={navigatePrimary} onMarketSection={selectMarketSection} /></>}

      {slip.length > 0 && desktopSlipOpen && !sportsDetailGame && (
        <aside className="desktopEntryDrawer" aria-label="Slip">
          {!submitted && <button className="desktopEntryClose" aria-label="Minimize slip" onClick={() => setDesktopSlipOpen(false)}><LibraryIcon name="CaretDown" /></button>}
          <Slip
            selections={slip}
            game={slipGame}
            stake={stake}
            setStake={setStake}
            onRemove={removeSelection}
            onClear={clearEntry}
            multiplier={displayedSlipMultiplier}
            payout={displayedPayout}
            submitted={submitted}
            authState={sportsDemoAuthState}
            demoState={slipDemoState}
            onAuth={() => selectSportsDemoAuthState("logged-in")}
            onSubmit={submitSportsEntry}
            onDone={dismissSportsEntry}
            floating
          />
        </aside>
      )}

      {slip.length > 0 && !desktopSlipOpen && !sportsDetailGame && (
        <button type="button" className="slipLauncher" onClick={() => setDesktopSlipOpen(true)} aria-label={`Open slip, ${slip.length} ${slip.length === 1 ? "pick" : "picks"}`}>
          {/* The badge carries the count; the label clarifies what that count
              represents without adding a stake-dependent payout estimate. */}
          <span className="slipLauncher__badge"><SlipCountTicker count={slip.length} /></span>
          <span className="slipLauncher__copy">
            <span>{slip.length === 1 ? "Pick" : "Picks"}</span>
            <strong>{formatMultiplier(displayedSlipMultiplier)}</strong>
          </span>
        </button>
      )}

      {slip.length > 0 && !(sportsDetailGame && sportsDemoGameState !== "pregame" && sportsDemoEntryState === "placed") && <button className={`mobileSlipBar mobileSlipBar--ready${slipDemoState === "price-changed" ? " mobileSlipBar--priceChanged" : ""}${slipDemoState === "repricing" ? " mobileSlipBar--repricing" : ""}`} onClick={() => setMobileSlipOpen(true)} aria-label={`Open slip, ${slip.length} ${slip.length === 1 ? "pick" : "picks"}`} aria-expanded={mobileSlipOpen} aria-busy={slipDemoState === "repricing"}>
        <span className="mobileSlipCount"><SlipCountTicker count={slip.length} /></span>
        {slipDemoState === "repricing"
          ? <span className="mobileSlipRepricing"><strong><i aria-hidden="true" />Checking price</strong><small>Updating your combo</small></span>
          : <span><strong>{slip.length === 1 ? "Pick" : "Picks"}</strong><small>{`$${stake} pays $${displayedPayout.toFixed(2)}`}</small></span>}
        <LibraryIcon name="CaretDown" className="mobileSlipArrow" rotate={180} />
        {slipDemoState === "price-changed" && <span className="srOnly" role="status" aria-live="polite">Price changed. Open the slip to accept the updated price.</span>}
        {slipDemoState === "repricing" && <span className="srOnly" role="status" aria-live="polite">Checking the updated combo price.</span>}
      </button>}

      {mobileSlipOpen && (
        <div className="sheetLayer" role="presentation">
          <button className="sheetScrim" aria-label="Close slip" onClick={() => setMobileSlipOpen(false)} />
          <div ref={sportsSlipSheet.ref} className="mobileSheet" role="dialog" aria-modal="true" aria-label="Slip" aria-describedby="sports-slip-dialog-description" tabIndex={-1} onKeyDown={sportsSlipSheet.onKeyDown}>
            <span id="sports-slip-dialog-description" className="srOnly">Review your picks. Press Escape or use Close slip to return to the market.</span>
            <button type="button" className="mobileSheetClose" aria-label="Close slip" onClick={() => setMobileSlipOpen(false)}><LibraryIcon name="X" /></button>
            <MobileSheetHandle onDismiss={() => setMobileSlipOpen(false)} />
            <Slip
              selections={slip}
              game={slipGame}
              stake={stake}
              setStake={setStake}
              onRemove={removeSelection}
              onClear={clearEntry}
              multiplier={displayedSlipMultiplier}
              payout={displayedPayout}
              submitted={submitted}
              authState={sportsDemoAuthState}
              demoState={slipDemoState}
              onAuth={() => selectSportsDemoAuthState("logged-in")}
              onSubmit={submitSportsEntry}
            onDone={dismissSportsEntry}
            />
          </div>
        </div>
      )}

      {pendingSelection && (
        <div className="dialogLayer" role="presentation">
          <div className="dialogScrim" />
          <div className="confirmDialog" role="dialog" aria-modal="true" aria-labelledby="new-game-title">
            <h2 id="new-game-title">Switch matchups?</h2>
            <p>Your slip contains picks from {slipGame?.home.abbr} @ {slipGame?.away.abbr}. Switching matchups will clear them.</p>
            <div className="dialogActions">
              <button className="secondaryButton" onClick={() => setPendingSelection(null)}>Keep slip</button>
              <button className="primaryButton" onClick={confirmNewGame}>Clear and switch</button>
            </div>
          </div>
        </div>
      )}

      {accountOpen && <AccountPanel tab={accountTab} closing={accountClosing} avatar={linkedXAccount?.avatar} showReferrals={demoPhase >= 2} inviteCount={demoPhase >= 2 && inviteDemoState === "has-invites" ? 3 : undefined} onTab={setAccountTab} onClose={() => setAccountClosing(true)} onDismissed={() => { setAccountOpen(false); setAccountClosing(false); }} onSettings={openSettings} onPortfolio={() => navigatePrimary("Portfolio")} onReferrals={() => { setAccountOpen(false); setAccountClosing(false); window.location.assign("/reference/referrals/full/referral-prototype.html?screen=s3"); }} />}

      {!isComponentReviewEmbed && <SportsDemoControls phase={demoPhase} phases={DEMO_PHASES} section={demoSection} activePage={activePage} authState={sportsDemoAuthState} inviteState={inviteDemoState} gameState={sportsDemoGameState} entryState={sportsDemoEntryState} slipState={slipDemoState} phaseFiveMentionState={phaseFiveMentionState} mentionCallState={mentionDemoCallState} mentionEntryState={mentionEntryDemoState} moreMarketState={moreDemoMarketState} xLinkState={xLinkState} pushState={pushDemoState} featuredContestSet={featuredContestSet} showContestVariants={activePage === "Contests"} showMentionCallState={detailMarket?.category === "Mention"} showMoreMarketState={detailMarket?.category === "More"} showInviteState={accountOpen} showSlipState={slipVisibleAndExpanded} showSportsStates={demoSection === "context" && Boolean(sportsDetailGame)} altTreatment={altTreatment} onAltTreatment={setAltTreatment} jerseyNumbers={showJerseyNumbers} onJerseyNumbers={setShowJerseyNumbers} visible={demoControlsVisible} minimized={demoControlsMinimized} onPhase={selectDemoPhase} onSection={selectDemoSection} onSurface={(surface) => { if (surface === "portfolio") { setSearchOpen(false); setDetailMarketId(null); setSportsDetailGameId(null); setPortfolioProfile(undefined); setActivePage("Portfolio"); window.scrollTo({ top: 0, behavior: "smooth" }); } else { selectDemoPhase(demoPhase); } }} onAuthState={selectSportsDemoAuthState} onInviteState={setInviteDemoState} onGameState={selectSportsDemoGameState} onEntryState={setSportsDemoEntryState} onSlipState={selectSlipDemoState} onPhaseFiveMentionState={setPhaseFiveMentionState} onMentionCallState={selectMentionDemoCallState} onMentionEntryState={setMentionEntryDemoState} onMoreMarketState={selectMoreDemoMarketState} onXLinkState={setXLinkState} onPushState={setPushDemoState} onFeaturedContestSet={setFeaturedContestSet} onMinimize={() => setDemoControlsMinimized((value) => !value)} onClose={() => setDemoControlsVisible(false)} onOpen={() => setDemoControlsVisible(true)} />}

      {detailMarket && detailTradeLegs.length > 0 && displayedMarketAcceptsTrades && (
        <button className="mobileSlipBar mobileSlipBar--ready" onClick={() => setMobileTradeOpen(true)} aria-label="Open slip" aria-expanded={mobileTradeOpen}>
          <span className="mobileSlipCount"><SlipCountTicker count={detailTradeLegs.length} /></span>
          <span><strong>{detailTradeLegs.length === 1 ? "Pick" : "Picks"}</strong><small>{`$${tradeStake} pays $${(tradeStake * tradeMultiplier).toFixed(2)}`}</small></span>
          <LibraryIcon name="CaretDown" className="mobileSlipArrow" rotate={180} />
        </button>
      )}

      {detailMarket && mobileTradeOpen && displayedMarketAcceptsTrades && (
        <div className="sheetLayer" role="presentation">
          <button className="sheetScrim" aria-label="Close slip" onClick={() => setMobileTradeOpen(false)} />
          <div ref={marketSlipSheet.ref} className="mobileSheet mobileTradeSheet" role="dialog" aria-modal="true" aria-label="Slip" aria-describedby="market-slip-dialog-description" tabIndex={-1} onKeyDown={marketSlipSheet.onKeyDown}>
            <span id="market-slip-dialog-description" className="srOnly">Review your picks. Press Escape or use Close slip to return to the market.</span>
            <button type="button" className="mobileSheetClose" aria-label="Close slip" onClick={() => setMobileTradeOpen(false)}><LibraryIcon name="X" /></button>
            <MobileSheetHandle onDismiss={() => setMobileTradeOpen(false)} />
            <MarketSlip market={detailMarket} selections={detailTradeSelections} stake={tradeStake} setStake={setTradeStake} authState={sportsDemoAuthState} onAuth={() => selectSportsDemoAuthState("logged-in")} onClear={clearTradeTicket} onRemove={(contractId) => removeTradeSelection(detailMarket.id, contractId)} state={tradeTicketState} onSubmit={submitTradeTicket} />
          </div>
        </div>
      )}
    </div>
    </JerseyNumbersContext.Provider>
  );
}

function GameCard({
  game,
  slip,
  onSelect,
  lockedReason,
  onOpenGame,
}: {
  game: Game;
  slip: Selection[];
  onSelect: (selection: Selection) => void;
  lockedReason: (selection: Selection) => string;
  onOpenGame: () => void;
}) {
  const cells = (group: string) => game.selections.filter((selection) => selection.group === group);
  const groups = ["moneyline", "spread", "total"];
  const rows = [game.home, game.away];
  return (
    <article className="gameCard" data-token-inspector-label="Sports matchup card" data-token-inspector="Surface: --color-surface-base; Radius: --radius-24; Exterior border/shadow: none">
      <div className="marketTableWrap">
        <div className="marketTable">
          <div className="marketTable__labels"><div className="gameCard__eventMeta"><button type="button" className="matchupColumnLabel matchupColumnLabel--link" onClick={onOpenGame} aria-label={`View ${game.home.name} at ${game.away.name}`}><small>{shortTime(game.time)}</small><small className="matchupColumnLabel__tv">{game.coverage.split(" • ")[0]}</small></button><button type="button" className="gameCard__morePicks sectionArrowLink" onClick={onOpenGame} aria-label={`View ${game.home.name} at ${game.away.name} picks`}>More picks <span aria-hidden="true">→</span></button></div><span>Winner</span><span>Spread</span><span>Total</span></div>
          {rows.map((team, rowIndex) => (
            <div className="marketRow" key={team.abbr}>
              <button type="button" className="teamRow teamRow--link" onClick={onOpenGame} aria-label={`View ${game.home.name} at ${game.away.name}`}><TeamChip team={team} size="md" /><div className="teamRow__copy"><strong>{team.name}</strong><small>{team.record}</small></div></button>
              {groups.map((group) => {
                const groupSelections = cells(group);
                const selection = group === "total"
                  ? groupSelections[rowIndex]
                  : groupSelections.find((item) => item.team === team.key)!;
                return <MarketButton key={selection.id} selection={selection} selected={slip.some((item) => item.id === selection.id)} reason={lockedReason(selection)} onSelect={onSelect} />;
              })}
            </div>
          ))}
        </div>
      </div>
    </article>
  );
}

function OutcomeSelectorButton({ label, multiplier, selected = false, disabled = false, suspended = false, showLock = false, reason = "", onSelect, className, ariaLabel, inspectorLabel }: { label: string; multiplier: string; selected?: boolean; disabled?: boolean; suspended?: boolean; showLock?: boolean; reason?: string; onSelect: () => void; className: "propMilestoneButton" | "contractAction"; ariaLabel: string; inspectorLabel?: string }) {
  return (
    <button
      type="button"
      className={`outcomeSelector ${className} ${selected ? `outcomeSelector--selected ${className}--selected` : ""} ${disabled ? `outcomeSelector--locked ${className}--locked` : ""} ${suspended ? `${className}--suspended` : ""}`}
      onClick={onSelect}
      disabled={disabled}
      title={reason || `${label} ${multiplier}`}
      aria-pressed={selected}
      aria-label={ariaLabel}
      data-token-inspector-label={inspectorLabel}
      data-token-inspector="Shared outcome selector — default: --color-surface-raised; hover: --color-surface-inset; selected: --color-text-primary (inverse); disabled: --color-action-disabled-bg"
    >
      {showLock
        ? <><LibraryIcon name="LockSimple" /><span className="srOnly">{reason || "Market temporarily unavailable"}</span></>
        : <><span>{label}</span><strong>{multiplier}</strong></>}
    </button>
  );
}

function MarketButton({ selection, selected, reason, onSelect, displayLabel }: { selection: Selection; selected: boolean; reason: string; onSelect: (selection: Selection) => void; displayLabel?: string }) {
  const locked = Boolean(selection.suspended) && !selected;
  const unavailableReason = locked ? reason || "Market temporarily unavailable" : "";
  const label = displayLabel ?? selection.label;
  return (
    <button
      className={`marketButton ${selected ? "marketButton--selected" : ""} ${locked ? "marketButton--locked" : ""}`}
      onClick={() => onSelect(selection)}
      disabled={locked}
      title={unavailableReason || selection.detail}
      aria-pressed={selected}
      aria-label={`${label}, ${formatMultiplier(selection.multiplier).replace("x", " times")}${unavailableReason ? `, ${unavailableReason}` : ""}`}
      data-token-inspector-label="Sports market selector"
      data-token-inspector="Default: --color-surface-subtle; Hover: --color-surface-inset; Selected: --color-text-primary (inverse); Disabled: --color-surface-raised"
    >
      {locked ? <LibraryIcon name="LockSimple" /> : <><span>{label}</span><strong>{formatMultiplier(selection.multiplier)}</strong></>}
    </button>
  );
}

function PropButton({ selection, selected, reason, onSelect }: { selection: Selection; selected: boolean; reason: string; onSelect: (selection: Selection) => void }) {
  const locked = Boolean(selection.suspended) && !selected;
  const unavailableReason = locked ? reason || "Market temporarily unavailable" : "";
  const team = selection.team ? TEAM[selection.team] : undefined;
  return (
    <button
      className={`propButton ${selected ? "propButton--selected" : ""} ${locked ? "propButton--locked" : ""}`}
      onClick={() => onSelect(selection)}
      disabled={locked}
      title={unavailableReason || selection.detail}
      aria-label={`${selection.detail}, ${selection.label}${unavailableReason ? `, ${unavailableReason}` : `, ${formatMultiplier(selection.multiplier).replace("x", " times")}`}`}
      aria-pressed={selected}
      data-token-inspector-label="Player prop selector"
      data-token-inspector="Default: --color-surface-subtle; Hover: --color-surface-inset; Selected: --color-action-primary-bg; Disabled: --color-action-disabled-bg"
    >
      <span className="propIdentity">{team && <TeamChip team={team} size="sm" />}<span><strong>{selection.detail}</strong><small>{selection.label}</small></span></span>
      {locked ? <span className="lockedValue"><LibraryIcon name="LockSimple" /><span className="srOnly">{unavailableReason}</span></span> : <strong className="propMultiplier">{formatMultiplier(selection.multiplier)}</strong>}
    </button>
  );
}

// A rail that just stops at its scrollport reads as a chopped pill rather than a
// list that carries on. Feather the edge that still has something behind it —
// and only that edge, since a fade on a side with nothing past it promises more
// than there is. Shared by the milestone options and the prop category rail,
// which had the same problem and only one of them a fix.
function useRailEdges(dependency: unknown) {
  const railRef = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ left: false, right: true });
  const update = useCallback(() => {
    const rail = railRef.current;
    if (!rail) return;
    setEdges({ left: rail.scrollLeft > 2, right: rail.scrollLeft + rail.clientWidth < rail.scrollWidth - 2 });
  }, []);
  useEffect(() => {
    const rail = railRef.current;
    if (!rail) return;
    update();
    if (typeof ResizeObserver === "undefined") return;
    // rAF-deferred: the callback sets state, and doing that inside the
    // observer's own delivery pass is what raises "undelivered notifications".
    let frame = 0;
    const observer = new ResizeObserver(() => {
      if (frame) return;
      frame = requestAnimationFrame(() => { frame = 0; update(); });
    });
    observer.observe(rail);
    return () => { observer.disconnect(); if (frame) cancelAnimationFrame(frame); };
  }, [dependency, update]);
  return { railRef, edges, update };
}

function PropMilestoneRow({ selection, selections, reasonFor, onSelect, compact = false, shapeAware = false, altView, onOpenGame }: { selection: Selection; selections: Selection[]; reasonFor: (selection: Selection) => string; onSelect: (selection: Selection) => void; compact?: boolean; shapeAware?: boolean; altView?: AltView; onOpenGame?: () => void }) {
  const team = selection.team ? TEAM[selection.team] : undefined;
  const metric = playerMetric(selection);
  const profile = PLAYER_PROFILES[metric.player];
  const showJerseyNumbers = useContext(JerseyNumbersContext);
  const milestones = propMilestones(selection);
  const { railRef, edges: railEdges, update: updateRailEdges } = useRailEdges(milestones.length);
  // The whole identity area routes to the event page on lobby surfaces, but the
  // L5 trigger inside it keeps its own behaviour. The name is the real control,
  // so keyboard and screen readers get one target rather than a clickable div.
  const identity = (
      <div
        className={onOpenGame ? "propMilestoneIdentity propMilestoneIdentity--linked" : "propMilestoneIdentity"}
        onClick={onOpenGame ? (event) => { if (!(event.target as HTMLElement).closest(".playerLastFive")) onOpenGame(); } : undefined}
      >
        {team && <TeamChip team={team} size="sm" />}
        <span className="propMilestoneIdentity__copy">
          {onOpenGame
            ? <button type="button" className="propMilestoneIdentity__name" onClick={onOpenGame}>{metric.player}</button>
            : <strong>{metric.player}</strong>}
          <small>{profile ? `${profile.position}${showJerseyNumbers ? ` • #${profile.number}` : ""} • ${metric.label}` : metric.label}</small>
        </span>
        <PlayerLastFive selection={selection} />
      </div>
  );
  const ladder = (
      <div ref={railRef} className={`propMilestoneOptions ${metric.binary ? "propMilestoneOptions--single" : ""} ${railEdges.left ? "propMilestoneOptions--fade-left" : ""} ${railEdges.right ? "propMilestoneOptions--fade-right" : ""}`} role="group" aria-label={`${selection.detail} milestones`} onScroll={updateRailEdges}>
        {milestones.map((milestone) => {
          const selected = selections.some((item) => item.id === milestone.id);
          const reason = reasonFor(milestone);
          const locked = Boolean(milestone.suspended) && !selected;
          const unavailableReason = locked ? reason || "Market temporarily unavailable" : "";
          return (
            <OutcomeSelectorButton
              key={milestone.id}
              className="propMilestoneButton"
              label={milestone.label}
              multiplier={formatMultiplier(milestone.multiplier)}
              selected={selected}
              disabled={locked}
              suspended={Boolean(milestone.suspended)}
              showLock={locked}
              reason={unavailableReason}
              onSelect={() => onSelect(milestone)}
              ariaLabel={`${selection.detail}, ${milestone.label}, ${formatMultiplier(milestone.multiplier).replace("x", " times")}${unavailableReason ? `, ${unavailableReason}` : ""}`}
              inspectorLabel="Player prop outcome selector"
            />
          );
        })}
      </div>
    );

  return (
    <article className={compact ? "propMilestoneRow propMilestoneRow--compact" : "propMilestoneRow"}>
      {identity}
      {shapeAware ? <AltTreatmentBody selection={selection} selections={selections} reasonFor={reasonFor} onSelect={onSelect} ladder={ladder} altView={altView} /> : ladder}
    </article>
  );
}

/* Shape-aware body. Routes a market to its default surface and keeps the other
 * side one tap away, per the brief's guardrail 2 (never remove access). */
function AltTreatmentBody({ selection, selections, reasonFor, onSelect, ladder, altView }: { selection: Selection; selections: Selection[]; reasonFor: (selection: Selection) => string; onSelect: (selection: Selection) => void; ladder: ReactNode; altView?: AltView }) {
  const verdict = marketShapeFor(selection);
  const lower = propLowerSide(selection);
  // A symmetric market with no priced lower side degrades to the ladder rather
  // than rendering a dead button. Side availability is runtime state.
  const canAnchor = verdict.shape === "symmetric" && Boolean(lower);
  const [ownView, setOwnView] = useState<AltView>(canAnchor ? "twoSided" : "milestones");
  const altLines = propAltLines(selection);
  const [lineIndex, setLineIndex] = useState(altLines.baseIndex);
  const activeLine = altLines.lines[lineIndex] ?? playerMetric(selection).threshold;
  const sides = propSidesAt(selection, lineIndex, altLines.baseIndex, activeLine);
  // A blanket surface control governs every row when the surface supplies one;
  // otherwise the row owns its own view and shows its own segmented control.
  const view = altView ?? ownView;

  if (verdict.shape === "binary") {
    const no = propBinaryNoSide(selection);
    return (
      <div className="altTreatment altTreatment--binary" role="group" aria-label={`${selection.detail} outcome`}>
        <MarketButton selection={selection} selected={selections.some((item) => item.id === selection.id)} reason={reasonFor(selection)} onSelect={onSelect} displayLabel="Yes" />
        {no && <MarketButton selection={no} selected={selections.some((item) => item.id === no.id)} reason={reasonFor(no)} onSelect={onSelect} displayLabel="No" />}
      </div>
    );
  }

  const metric = playerMetric(selection);
  return (
    <div className="altTreatment">
      {!altView && <div className="altTreatment__views" role="tablist" aria-label={`${selection.detail} view`}>
        <button type="button" role="tab" aria-selected={view === "milestones"} onClick={() => setOwnView("milestones")}>Milestones</button>
        <button type="button" role="tab" aria-selected={view === "twoSided"} onClick={() => setOwnView("twoSided")} disabled={!lower}>O/U</button>
        {verdict.gray && <span className="altTreatment__flag" title={`${Math.round((verdict.lowerShare ?? 0) * 100)}% lower-side handle falls in the ${ALT_LOWER_CUTOFF_LOW * 100}–${ALT_LOWER_CUTOFF_HIGH * 100}% gray band`}>Test</span>}
      </div>}
      {view === "milestones" || !lower ? ladder : (
        /* Alt lines: pick the line on the stepper, then take a side. Both sides
           reprice as the line moves. The number rides in each button so the row
           stays the height of a ladder row. */
        <div className="altTreatment__twoSided">
          <LineStepper values={altLines.lines} activeIndex={lineIndex} onChange={setLineIndex} formatValue={(value) => String(value)} label={metric.label} visible={3} />
          <div className="altTreatment__sides">
            <MarketButton selection={sides.higher} selected={selections.some((item) => item.id === sides.higher.id)} reason={reasonFor(sides.higher)} onSelect={onSelect} displayLabel="Over" />
            {sides.lower && <MarketButton selection={sides.lower} selected={selections.some((item) => item.id === sides.lower!.id)} reason={reasonFor(sides.lower)} onSelect={onSelect} displayLabel="Under" />}
          </div>
        </div>
      )}
    </div>
  );
}

function playerSearchData(target: { name: string; team: string }, games: Game[]) {
  const team = TEAM[target.team];
  const profile = PLAYER_PROFILES[target.name];
  const injury = TEAM_AVAILABILITY[target.team]?.injuries.find(([name]) => name === target.name);
  const nextGame = gamesByStart(games.filter((game) => game.home.abbr === target.team || game.away.abbr === target.team))[0];
  const playerProps = nextGame?.props.filter((selection) => playerMetric(selection).player === target.name) ?? [];
  const availableOptionCount = playerProps.reduce((count, selection) => count + propMilestones(selection).filter((option) => !option.suspended).length, 0);
  return {
    team,
    profile,
    nextGame,
    playerProps,
    availableOptionCount,
    status: injury?.[2] ?? "Available",
    availabilityDetail: injury?.[1] ?? "No injury designation",
  };
}

function PlayerSearchIdentityHeader({ target, games = GAMES }: { target: { name: string; team: string }; games?: Game[] }) {
  const showJerseyNumbers = useContext(JerseyNumbersContext);
  const { team, profile, status, availabilityDetail } = playerSearchData(target, games);
  return (
    <header className="playerSearchHeader">
      <div className="playerSearchIdentity">
        <TeamChip team={team} size="lg" />
        <span>
          <small>Player props</small>
          <h1>{target.name}</h1>
          <p>{team.city} {team.name}{profile ? ` • ${profile.position}${showJerseyNumbers ? ` • #${profile.number}` : ""}` : ""}</p>
        </span>
      </div>
      <div className={`playerAvailability playerAvailability--${status.toLowerCase().replace(/[^a-z]+/g, "-")}`}>
        <strong>{status}</strong>
        <span>{availabilityDetail}</span>
      </div>
    </header>
  );
}

function SearchMatchupHeader({ game, prefix, onOpenGame }: { game: Game; prefix?: string; onOpenGame: (game: Game) => void }) {
  return (
    <header className="aggregateSearchGameHeader">
      <div>
        <MatchupVisual game={game} />
        <span><strong>{prefix}{game.away.city} at {game.home.city}</strong><small>{game.league} • {shortDay(game.day)} • {game.time} • <CoverageMeta coverage={game.coverage} /></small></span>
      </div>
      <button type="button" onClick={() => onOpenGame(game)}>View matchup <LibraryIcon name="ArrowRight" /></button>
    </header>
  );
}

function PlayerNoUpcomingMatchup({ teamName }: { teamName: string }) {
  return <section className="playerSearchEmpty"><strong>No upcoming matchup listed</strong><p>There is not a scheduled game available for {teamName} yet.</p></section>;
}

function PlayerPropsPanel({ target, games, selections, reasonFor, onSelect, altTreatment = false }: {
  target: { name: string; team: string };
  games: Game[];
  selections: Selection[];
  reasonFor: (selection: Selection) => string;
  onSelect: (selection: Selection) => void;
  altTreatment?: boolean;
}) {
  const [altView, setAltView] = useState<AltView>("milestones");
  const { status, playerProps, availableOptionCount } = playerSearchData(target, games);
  return (
    <section className="aggregateSearchGroup playerSearchProps">
      <header className="playerSearchProps__head">
        <div><h2>Available props</h2><p>{availableOptionCount} {availableOptionCount === 1 ? "option" : "options"} across {playerProps.length} {playerProps.length === 1 ? "market" : "markets"}</p></div>
        {altTreatment && <div className={altView === "twoSided" ? "viewTabs viewTabs--surface viewTabs--second" : "viewTabs viewTabs--surface"} role="tablist" aria-label="Prop surface">
          <button role="tab" aria-selected={altView === "milestones"} className={altView === "milestones" ? "viewTab viewTab--active" : "viewTab"} onClick={() => setAltView("milestones")}>Milestones</button>
          <button role="tab" aria-selected={altView === "twoSided"} className={altView === "twoSided" ? "viewTab viewTab--active" : "viewTab"} onClick={() => setAltView("twoSided")}>O/U</button>
        </div>}
      </header>
      {playerProps.length > 0 ? (
        <div className="propMilestoneList aggregatePropRows">
          {playerProps.map((selection) => <PropMilestoneRow key={selection.id} selection={selection} selections={selections} reasonFor={reasonFor} onSelect={onSelect} shapeAware={altTreatment} altView={altView} />)}
        </div>
      ) : (
        <div className="playerSearchEmpty playerSearchEmpty--in-card"><strong>No props currently available</strong><p>{status === "Out" ? `${target.name} is listed out, so no player markets are open.` : `Markets for ${target.name} have not opened for the next matchup.`}</p></div>
      )}
    </section>
  );
}

function AggregateSearchHeader({ definition, optionCount, groupCount }: { definition: AggregateSearchDefinition; optionCount: number; groupCount: number }) {
  return <header className="aggregateSearchHeader"><span>Search results</span><h1>{definition.label}</h1><p>{optionCount} available options across {groupCount} {groupCount === 1 ? "matchup" : "matchups"}</p></header>;
}

function AggregateSearchGameGroup({ definition, game, gameSelections, selections, reasonFor, onSelect, onOpenGame, altTreatment = false }: {
  definition: AggregateSearchDefinition;
  game: Game;
  gameSelections: Selection[];
  selections: Selection[];
  reasonFor: (selection: Selection) => string;
  onSelect: (selection: Selection) => void;
  onOpenGame: (game: Game) => void;
  altTreatment?: boolean;
}) {
  return (
    <section className="aggregateSearchGroup">
      <SearchMatchupHeader game={game} onOpenGame={onOpenGame} />
      {definition.group ? (
        <div className="aggregateGameOptions">
          {gameSelections.map((selection) => <MarketButton key={selection.id} selection={selection} selected={selections.some((item) => item.id === selection.id)} reason={reasonFor(selection)} onSelect={onSelect} />)}
        </div>
      ) : (
        <div className="propMilestoneList aggregatePropRows">
          {onePropPerPlayer(gameSelections).map((selection) => <PropMilestoneRow key={selection.id} selection={selection} selections={selections} reasonFor={reasonFor} onSelect={onSelect} shapeAware={altTreatment} />)}
        </div>
      )}
    </section>
  );
}

function AggregateSearchEmpty({ definition }: { definition: AggregateSearchDefinition }) {
  return <section className="playerSearchEmpty"><strong>No open options found</strong><p>There are no currently available {definition.label.toLowerCase()} markets.</p></section>;
}

function PlayerSearchView({ target, selections, reasonFor, onSelect, onOpenGame, onBack, games = GAMES, altTreatment = false }: {
  target: { name: string; team: string };
  selections: Selection[];
  reasonFor: (selection: Selection) => string;
  onSelect: (selection: Selection) => void;
  onOpenGame: (game: Game) => void;
  onBack: () => void;
  games?: Game[];
  altTreatment?: boolean;
}) {
  const { team, nextGame } = playerSearchData(target, games);

  return (
    <div className="aggregateSearchPage playerSearchPage">
      <button type="button" className="backButton aggregateSearchBack" onClick={onBack}><LibraryIcon name="ArrowRight" className="backButton__arrow" rotate={180} /> Back to Markets</button>
      <PlayerSearchIdentityHeader target={target} games={games} />

      <div className="aggregateSearchGroups">
        {nextGame ? (
          <section className="aggregateSearchGroup">
            <SearchMatchupHeader game={nextGame} prefix="Next: " onOpenGame={onOpenGame} />
          </section>
        ) : <PlayerNoUpcomingMatchup teamName={team.name} />}

        <PlayerPropsPanel target={target} games={games} selections={selections} reasonFor={reasonFor} onSelect={onSelect} altTreatment={altTreatment} />
      </div>
    </div>
  );
}

function AggregateMarketSearchView({ definition, selections, reasonFor, onSelect, onOpenGame, onBack, games = GAMES, altTreatment = false }: {
  definition: AggregateSearchDefinition;
  selections: Selection[];
  reasonFor: (selection: Selection) => string;
  onSelect: (selection: Selection) => void;
  onOpenGame: (game: Game) => void;
  onBack: () => void;
  games?: Game[];
  altTreatment?: boolean;
}) {
  const groups = games
    .map((game) => ({ game, selections: aggregateSelectionsForGame(game, definition) }))
    .filter((group) => group.selections.length > 0);
  const optionCount = groups.reduce((count, group) => definition.group
    ? count + group.selections.length
    : count + group.selections.reduce((total, selection) => total + propMilestones(selection).filter((milestone) => !milestone.suspended).length, 0), 0);
  return (
    <div className="aggregateSearchPage">
      <button type="button" className="backButton aggregateSearchBack" onClick={onBack}><LibraryIcon name="ArrowRight" className="backButton__arrow" rotate={180} /> Back to Markets</button>
      <AggregateSearchHeader definition={definition} optionCount={optionCount} groupCount={groups.length} />
      <div className="aggregateSearchGroups">
        {groups.length === 0 && <AggregateSearchEmpty definition={definition} />}
        {groups.map(({ game, selections: gameSelections }) => (
          <AggregateSearchGameGroup key={`${definition.id}-${game.id}`} definition={definition} game={game} gameSelections={gameSelections} selections={selections} reasonFor={reasonFor} onSelect={onSelect} onOpenGame={onOpenGame} altTreatment={altTreatment} />
        ))}
      </div>
    </div>
  );
}

/** Transient confirmation for the share actions, mirroring the crypto module's
    Toast: render with a message, clear it after the dwell. */
function SlipToast({ message, onDone, duration = 2400 }: { message: string; onDone: () => void; duration?: number }) {
  // Held in a ref so a parent re-render during the dwell doesn't restart the
  // timer and leave the toast up indefinitely.
  const onDoneRef = useRef(onDone);
  useEffect(() => {
    onDoneRef.current = onDone;
  }, [onDone]);
  useEffect(() => {
    if (!message) return;
    const timer = window.setTimeout(() => onDoneRef.current(), duration);
    return () => window.clearTimeout(timer);
  }, [message, duration]);
  if (!message) return null;
  return <div className="slipToast" role="status" aria-live="polite">{message}</div>;
}

const SHARE_REFERRAL = "LS-7K2P";

/** Share-card image actions, matching the crypto module's useShareCard: attach
    cardRef to the capture target, then download / copy / post the rasterized
    PNG. html-to-image is loaded from the document, so every handler degrades to
    a toast when it is unavailable. */
// Takes a pick count rather than the selections themselves: the Mention slip
// carries a different leg shape and only the count reaches the share copy.
function useShareCard(pickCount: number, stake: number, payout: number, game?: Game) {
  const [toast, setToast] = useState("");
  const cardRef = useRef<HTMLDivElement | null>(null);
  const setCardNode = useCallback((node: HTMLDivElement | null) => {
    cardRef.current = node;
  }, []);

  const makeBlob = useCallback(async () => {
    const lib = (window as unknown as { htmlToImage?: { toBlob: (node: HTMLElement, options: Record<string, unknown>) => Promise<Blob | null> } }).htmlToImage;
    if (!lib || !cardRef.current) return null;
    try {
      return await lib.toBlob(cardRef.current, { width: 1200, height: 675, pixelRatio: 2, backgroundColor: "#151619" });
    } catch {
      return null;
    }
  }, []);

  const download = useCallback(async () => {
    const blob = await makeBlob();
    if (!blob) return setToast("Image export unavailable");
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "longshot-combo.png";
    link.click();
    URL.revokeObjectURL(url);
    setToast("Image downloaded");
  }, [makeBlob]);

  const copyLink = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setToast("Link copied");
    } catch {
      setToast("Couldn’t copy link");
    }
  }, []);

  const postX = useCallback(async () => {
    const blob = await makeBlob();
    if (blob) {
      try {
        await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
      } catch {
        /* clipboard may be unavailable — the post still opens */
      }
    }
    setToast("Image copied. Paste it into your post");
    const matchup = game ? `${game.home.abbr} @ ${game.away.abbr} ` : "";
    const text = encodeURIComponent(`${pickCount}-pick ${matchup}combo locked in on @longshot. $${stake.toFixed(2)} to win $${payout.toFixed(2)}. Some shots are worth taking →`);
    const url = encodeURIComponent(`https://longshot.bet/r/${SHARE_REFERRAL}`);
    window.open(`https://x.com/intent/post?text=${text}&url=${url}`, "_blank", "noopener,noreferrer");
  }, [makeBlob, pickCount, stake, payout, game]);

  return { setCardNode, toast, setToast, download, copyLink, postX };
}

/** The submitted state for every slip. Sports and Mention entries settle the
    same way, so they confirm the same way: one mark, the same three figures,
    the same share row. Callers differ only in the shell class they sit in. */
function SlipSuccessState({ stake, multiplier, payout, share, onDone, className = "slip" }: {
  stake: number;
  multiplier: number;
  payout: number;
  share: ReturnType<typeof useShareCard>;
  onDone: () => void;
  className?: string;
}) {
  return (
    <div className={`${className} slip--success`} data-token-inspector-label="Slip success state" data-token-inspector="Surface: --color-surface-raised; Radius: --radius-24; CTA: --color-action-primary-bg">
      <span className="slipSuccess__check" aria-hidden="true"><img src="/assets/icons/CheckFat.svg" alt="" /></span>
      <h2>Submitted</h2>
      <div className="slipSuccess__details">
        <div><span>Wager</span><span>{formatEntryAmount(stake)}</span></div>
        <div><span>Multiplier</span><span>{formatMultiplier(multiplier)}</span></div>
        <div><span>To win</span><span>{formatEntryAmount(payout)}</span></div>
      </div>
      <div className="slipSuccess__share">
        <p>Share your entry</p>
        <div>
          <button type="button" onClick={() => void share.copyLink()}><span className="slipSuccess__disc"><img src="/assets/icons/Link.svg" alt="" /></span>Copy link</button>
          <button type="button" onClick={() => void share.download()}><span className="slipSuccess__disc"><img src="/assets/icons/DownloadSimple.svg" alt="" /></span>Download</button>
          <button type="button" onClick={() => void share.postX()}><span className="slipSuccess__disc"><img src="/assets/icons/XLogo.svg" alt="" /></span>Post on X</button>
        </div>
      </div>
      <button className="primaryButton" onClick={onDone}>Done</button>
      {/* Off-screen 1200×675 capture target — laid out rather than hidden so
          html-to-image can rasterize it. */}
      <div className="slipShareCapture" aria-hidden="true">
        <div className="slipShareCard" ref={share.setCardNode}><span>Share card</span></div>
      </div>
      <SlipToast message={share.toast} onDone={() => share.setToast("")} />
    </div>
  );
}

// The wallet and crypto sheets both dismiss from the grab handle. Keep the
// behavior in this shared primitive so sports and market slips cannot drift.
function MobileSheetHandle({ onDismiss }: { onDismiss: () => void }) {
  const drag = useRef({ startY: 0, distance: 0, active: false });
  const sheetFor = (element: HTMLDivElement) => element.parentElement as HTMLDivElement | null;
  return (
    <div
      className="sheetHandle"
      aria-hidden="true"
      onTouchStart={(event) => {
        drag.current = { startY: event.touches[0].clientY, distance: 0, active: true };
        const sheet = sheetFor(event.currentTarget);
        if (sheet) sheet.style.transition = "none";
      }}
      onTouchMove={(event) => {
        if (!drag.current.active) return;
        const distance = Math.max(0, event.touches[0].clientY - drag.current.startY);
        drag.current.distance = distance;
        const sheet = sheetFor(event.currentTarget);
        if (sheet) sheet.style.transform = `translateY(${distance}px)`;
      }}
      onTouchEnd={(event) => {
        if (!drag.current.active) return;
        const { distance } = drag.current;
        drag.current.active = false;
        const sheet = sheetFor(event.currentTarget);
        if (sheet) {
          sheet.style.transition = "";
          sheet.style.transform = "";
        }
        if (distance > 90) onDismiss();
      }}
    />
  );
}

const BOTTOM_SHEET_FOCUSABLE = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  "[tabindex]:not([tabindex='-1'])",
].join(",");

/** Keep a modal sheet self-contained for keyboard users, while preserving the
    launcher as the destination when the sheet is dismissed. */
function useBottomSheetFocus(open: boolean, onDismiss: () => void) {
  const ref = useRef<HTMLDivElement | null>(null);
  const previouslyFocused = useRef<HTMLElement | null>(null);
  const dismissRef = useRef(onDismiss);

  useEffect(() => {
    dismissRef.current = onDismiss;
  }, [onDismiss]);

  useEffect(() => {
    if (!open) return;
    previouslyFocused.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const frame = window.requestAnimationFrame(() => {
      const first = ref.current?.querySelector<HTMLElement>(BOTTOM_SHEET_FOCUSABLE);
      (first ?? ref.current)?.focus();
    });
    return () => {
      window.cancelAnimationFrame(frame);
      const launcher = previouslyFocused.current;
      if (launcher?.isConnected) window.requestAnimationFrame(() => launcher.focus());
    };
  }, [open]);

  const onKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape") {
      event.preventDefault();
      dismissRef.current();
      return;
    }
    if (event.key !== "Tab") return;
    const focusable = [...(ref.current?.querySelectorAll<HTMLElement>(BOTTOM_SHEET_FOCUSABLE) ?? [])]
      .filter((element) => !element.hasAttribute("hidden") && element.getClientRects().length > 0);
    if (focusable.length === 0) {
      event.preventDefault();
      ref.current?.focus();
      return;
    }
    const first = focusable[0];
    const last = focusable.at(-1)!;
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  return { ref, onKeyDown };
}

// Swipe-to-delete for slip legs, ported from the crypto module's WindowSummary
// (Figma 4331:47703). Tap or swipe reveals the trash; it does not delete. A
// second tap on the trash confirms. The parent owns `open` so revealing one leg
// closes any other. Touch only: the pointer surfaces keep their inline remove.
const SLIP_REVEAL = 76;
const SLIP_SLIDE_MS = 180;
const SLIP_COLLAPSE_MS = 220;
const SLIP_HINT_KEY = "sports-slip-swipe-hint-sessions";
const SLIP_HINT_MAX_SESSIONS = 2;
const SLIP_HINT_DELAY_MS = 700;
const SLIP_HINT_PLAY_MS = 2600;
let slipHintCountedThisLoad = false;
function takeSlipSwipeHint() {
  try {
    const seen = parseInt(window.localStorage.getItem(SLIP_HINT_KEY) || "0", 10) || 0;
    if (seen >= SLIP_HINT_MAX_SESSIONS) return false;
    if (!slipHintCountedThisLoad) {
      slipHintCountedThisLoad = true;
      window.localStorage.setItem(SLIP_HINT_KEY, String(seen + 1));
    }
    return true;
  } catch {
    return false;
  }
}

function SlipLegSwipe({
  children,
  exiting,
  enabled,
  label,
  onRemove,
  hint,
  open,
  onOpen,
  onClose,
}: {
  children: React.ReactNode;
  exiting: boolean;
  enabled: boolean;
  label: string;
  onRemove: () => void;
  hint: boolean;
  open: boolean;
  onOpen: () => void;
  onClose: () => void;
}) {
  const [dragX, setDragX] = useState<number | null>(null);
  const [dragging, setDragging] = useState(false);
  const [phase, setPhase] = useState<null | "out" | "collapse">(null);
  const [hintCancelled, setHintCancelled] = useState(false);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const drag = useRef({ startX: 0, startY: 0, base: 0, x: 0, active: false, horiz: false, moved: false });
  const hintOn = hint && !hintCancelled && !phase && !open;

  if (!enabled) {
    return (
      <div className={exiting ? "slipLegReveal slipLegReveal--exiting" : "slipLegReveal"}>
        <div className="slipLegReveal__inner">{children}</div>
      </div>
    );
  }

  const restOffset = open || hintOn ? -SLIP_REVEAL : 0;
  const offset = dragging && dragX !== null ? dragX : restOffset;

  // Slide the leg out, freeze its height, collapse the slot, then remove.
  const remove = () => {
    if (phase) return;
    setPhase("out");
    window.setTimeout(() => {
      const el = wrapRef.current;
      if (el) {
        el.style.maxHeight = `${el.offsetHeight}px`;
        void el.offsetHeight;
      }
      setPhase("collapse");
      window.setTimeout(onRemove, SLIP_COLLAPSE_MS);
    }, SLIP_SLIDE_MS);
  };

  const cardStyle: React.CSSProperties = phase
    ? { transform: "translateX(-104%)", opacity: 0, transition: `transform ${SLIP_SLIDE_MS / 1000}s ease, opacity ${SLIP_SLIDE_MS / 1000}s ease` }
    : { transform: `translateX(${offset}px)`, transition: dragging ? "none" : "transform .22s ease" };

  return (
    <div
      ref={wrapRef}
      className={`slipLegSwipe${phase === "collapse" ? " slipLegSwipe--collapsing" : ""}`}
      style={phase === "collapse" ? { maxHeight: 0 } : undefined}
    >
      <button
        type="button"
        className={`slipLegTrash${hintOn ? " slipLegTrash--hint" : ""}`}
        style={{ opacity: offset < 0 || dragging || phase ? 1 : 0 }}
        aria-label={`Remove ${label}`}
        tabIndex={offset < 0 ? 0 : -1}
        onClick={remove}
      >
        <LibraryIcon name="Trash" />
      </button>
      <div
        className={`slipLegSwipe__card${hintOn ? " slipLegSwipe__card--hint" : ""}`}
        style={cardStyle}
        onClick={() => {
          if (drag.current.moved) return;
          if (open) onClose(); else onOpen();
        }}
        onTouchStart={(event) => {
          setHintCancelled(true);
          const base = open ? -SLIP_REVEAL : 0;
          drag.current = { startX: event.touches[0].clientX, startY: event.touches[0].clientY, base, x: base, active: true, horiz: false, moved: false };
          setDragging(true);
          setDragX(base);
        }}
        onTouchMove={(event) => {
          if (!drag.current.active) return;
          const dx = event.touches[0].clientX - drag.current.startX;
          const dy = event.touches[0].clientY - drag.current.startY;
          if (!drag.current.horiz) {
            if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 6) drag.current.horiz = true;
            else return; // let the sheet scroll vertically
          }
          drag.current.moved = true;
          const next = Math.max(-SLIP_REVEAL, Math.min(0, drag.current.base + dx));
          drag.current.x = next;
          setDragX(next);
        }}
        onTouchEnd={() => {
          if (!drag.current.active) return;
          drag.current.active = false;
          setDragging(false);
          setDragX(null);
          if (drag.current.x < -SLIP_REVEAL / 2) onOpen(); else onClose();
        }}
      >
        {children}
      </div>
    </div>
  );
}

/* The slip's provider messages are one family with two tones, so they get one
   renderer. A warning is something you have to act on and announces as an alert
   with the WarningFill mark; a status is something that happened to your slip
   and announces politely without one. Both the slip and the components-page
   catalogue render through here, so the catalogue cannot drift from the real
   thing - only its copy is supplied per call, because the live copy counts
   games and names lines. */
type SlipNoticeTone = "warning" | "status";

function SlipProviderNotice({ tone, title, body }: { tone: SlipNoticeTone; title: string; body: string }) {
  const warning = tone === "warning";
  return (
    <div className={warning ? "slipProviderState slipProviderState--warning" : "slipProviderState"} role={warning ? "alert" : "status"}>
      {warning && <LibraryIcon name="WarningFill" />}
      <div className="slipProviderState__copy">
        <strong>{title}</strong>
        <p>{body}</p>
      </div>
    </div>
  );
}

function Slip({
  selections,
  game,
  stake,
  setStake,
  onRemove,
  onClear,
  onDone,
  multiplier,
  payout,
  submitted,
  authState,
  demoState,
  onAuth,
  onSubmit,
  floating = false,
  forceSubmitting = false,
}: {
  selections: Selection[];
  game?: Game;
  stake: number;
  setStake: (stake: number) => void;
  onRemove: (id: string) => void;
  onClear: () => void;
  /** Dismissing the receipt is not the same act as discarding a slip you never
      submitted, so the two are separate. Falls back to onClear for the surfaces
      that have no standing entry to preserve. */
  onDone?: () => void;
  multiplier: number;
  payout: number;
  submitted: boolean;
  authState: SportsDemoAuthState;
  demoState: SlipDemoState;
  onAuth: () => void;
  onSubmit: () => void;
  /** The floating drawer parks its minimize caret over the header, so Clear all
      would land under it. Every other surface shows the control. */
  floating?: boolean;
  /** Holds the submit dwell open so review surfaces can drive it from state
      controls. The dwell is 1000ms, too short to inspect otherwise. */
  forceSubmitting?: boolean;
}) {
  const [acceptedPriceState, setAcceptedPriceState] = useState<SlipDemoState | null>(null);
  const [renderedSelections, setRenderedSelections] = useState<Selection[]>(selections);
  const [exitingSelectionIds, setExitingSelectionIds] = useState<Set<string>>(new Set());
  const renderedSelectionsRef = useRef<Selection[]>(selections);
  const exitTimer = useRef<number | null>(null);
  // Matches the crypto module's useSubmitFlow: a short spinner dwell in the
  // button before the confirmation replaces the form.
  const [selfSubmitting, setSubmitting] = useState(false);
  const submitting = selfSubmitting || forceSubmitting;
  const submitTimer = useRef<number | null>(null);
  const [useBonus, setUseBonus] = useState(true);
  // Swipe-to-delete is a touch affordance, so it replaces the inline remove
  // only on the mobile presentations. One leg revealed at a time.
  const [swipeEnabled, setSwipeEnabled] = useState(false);
  const [openLegId, setOpenLegId] = useState<string | null>(null);
  const [hintLegId, setHintLegId] = useState<string | null>(null);
  const slipLegsRef = useRef<HTMLDivElement | null>(null);
  const [legListEdges, setLegListEdges] = useState({ above: false, below: false });
  const hintPlayedRef = useRef(false);
  const updateSlipLegFade = useCallback(() => {
    const list = slipLegsRef.current;
    if (!list) return;
    const next = {
      above: list.scrollTop > 2,
      below: list.scrollTop + list.clientHeight < list.scrollHeight - 2,
    };
    setLegListEdges((current) => current.above === next.above && current.below === next.below ? current : next);
  }, []);
  /* Fades are directional continuation cues: one appears only when legs are
     hidden above, the other only when legs remain below. */
  useLayoutEffect(() => {
    const list = slipLegsRef.current;
    if (!list) return undefined;
    updateSlipLegFade();
    if (typeof ResizeObserver === "undefined") return undefined;
    const observer = new ResizeObserver(updateSlipLegFade);
    observer.observe(list);
    return () => observer.disconnect();
  }, [renderedSelections.length, updateSlipLegFade]);
  useEffect(() => {
    const query = window.matchMedia("(max-width: 720px) and (pointer: coarse)");
    const sync = () => setSwipeEnabled(query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);
  const firstLegId = renderedSelections[0]?.id;
  useEffect(() => {
    if (!swipeEnabled || hintPlayedRef.current || !firstLegId) return undefined;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    if (!takeSlipSwipeHint()) return undefined;
    hintPlayedRef.current = true;
    const start = window.setTimeout(() => setHintLegId(firstLegId), SLIP_HINT_DELAY_MS);
    const stop = window.setTimeout(() => setHintLegId(null), SLIP_HINT_DELAY_MS + SLIP_HINT_PLAY_MS);
    return () => { window.clearTimeout(start); window.clearTimeout(stop); };
  }, [swipeEnabled, firstLegId]);
  const share = useShareCard(selections.length, stake, payout, game);
  useEffect(() => {
    const previous = renderedSelectionsRef.current;
    const nextIds = new Set(selections.map((selection) => selection.id));
    const removed = previous.filter((selection) => !nextIds.has(selection.id));
    if (exitTimer.current !== null) window.clearTimeout(exitTimer.current);
    if (removed.length === 0) {
      renderedSelectionsRef.current = selections;
      setRenderedSelections(selections);
      setExitingSelectionIds(new Set());
      return;
    }
    const additions = selections.filter((selection) => !previous.some((item) => item.id === selection.id));
    const duringExit = [...previous, ...additions];
    renderedSelectionsRef.current = duringExit;
    setRenderedSelections(duringExit);
    setExitingSelectionIds(new Set(removed.map((selection) => selection.id)));
    const exitDuration = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 1 : 220;
    exitTimer.current = window.setTimeout(() => {
      renderedSelectionsRef.current = selections;
      setRenderedSelections(selections);
      setExitingSelectionIds(new Set());
      exitTimer.current = null;
    }, exitDuration);
  }, [selections]);
  useEffect(() => () => {
    if (submitTimer.current !== null) window.clearTimeout(submitTimer.current);
    if (exitTimer.current !== null) window.clearTimeout(exitTimer.current);
  }, []);

  if (submitted) {
    return <SlipSuccessState stake={stake} multiplier={multiplier} payout={payout} share={share} onDone={onDone ?? onClear} />;
  }
  const selectedIds = new Set(selections.map((selection) => selection.id));
  /* A slip can temporarily contain picks from more than one event while the
     composition warning is helping someone fix it. Keep those picks grouped by
     their own fixture instead of labeling the whole list with the first game.
     Map order preserves the order in which each event first entered the slip. */
  const renderedSelectionGroups = [...renderedSelections.reduce((groups, selection) => {
    const group = groups.get(selection.gameId);
    if (group) group.push(selection);
    else groups.set(selection.gameId, [selection]);
    return groups;
  }, new Map<string, Selection[]>())].map(([gameId, groupSelections]) => ({
    game: GAMES.find((candidate) => candidate.id === gameId) ?? (game?.id === gameId ? game : undefined),
    selections: groupSelections,
  }));
  // The pair that actually clashes, so the conflict message can name both picks
  // instead of restating the general rule.
  const conflictPair = selections.reduce<{ pick: Selection; against: Selection } | null>((found, selection) => {
    if (found) return found;
    const blockedId = selection.blockedWith?.find((id) => selectedIds.has(id));
    const against = blockedId ? selections.find((item) => item.id === blockedId) : undefined;
    return against ? { pick: selection, against } : null;
  }, null);
  // Only same-game combos are offered, so a slip spanning two events is not a
  // priceable ticket at all - it is a rule violation, and blocks submission the
  // same way a conflicting pair does.
  const gameIds = [...new Set(selections.map((selection) => selection.gameId))];
  const spansGames = gameIds.length > 1;
  const affectedSelection = selections.at(-1);
  // One message covers both triggers — a real blockedWith clash and the demo's
  // forced cannot-combine state — since they describe the same condition. It
  // falls back to the last pick when the demo state has no data conflict behind it.
  const showsConflict = Boolean(conflictPair) || demoState === "cannot-combine";
  const conflictPick = conflictPair?.pick ?? affectedSelection;
  const conflictAgainst = conflictPair?.against ?? selections.find((selection) => selection.id !== conflictPick?.id);
  const blocksSubmission = spansGames || showsConflict || demoState === "price-unavailable" || demoState === "suspended" || demoState === "repricing";
  const priceChangeAccepted = demoState === "price-changed" && acceptedPriceState === demoState;
  const needsPriceAcceptance = demoState === "price-changed" && !priceChangeAccepted;
  /* Ranked most-blocking first; the slip shows the first that applies and no
     more. See the notice site below for why the order runs composition, then
     leg, then price. */
  const topSlipWarning = [
    spansGames && { id: "one-game", title: "One game per combo", body: "Remove picks until they’re all from the same game." },
    showsConflict && { id: "cannot-combine", title: "These picks can’t be combined", body: "Keep one and remove the rest." },
    demoState === "suspended" && affectedSelection && { id: "suspended", title: "Market suspended", body: "There’s a pick in this slip you can’t submit while its market is suspended." },
    demoState === "price-unavailable" && { id: "price-unavailable", title: "Price unavailable", body: "We couldn’t price this combo. Try again shortly." },
    needsPriceAcceptance && { id: "price-changed", title: "Your price changed", body: "Accept the new multiplier to submit." },
  ].find(Boolean) as { id: string; title: string; body: string } | undefined;
  // Repricing and submitting are the same thing to the footer: work is in flight
  // and the button is the one place that says so. Logged out, the button is a
  // sign-up prompt and no provider work is running behind it.
  const isBusy = submitting || (authState === "logged-in" && demoState === "repricing");
  // A stale multiplier reads as the live one. While the provider has no price -
  // still working, or failed outright - the figures are replaced by skeletons.
  /* Submitting is not an unknown price - the prices are settled and the entry is
     in flight, which the button's own spinner says. Skeletons there implied the
     numbers were being fetched again and blanked the figures the customer was
     about to be charged. Repricing and a failed price genuinely have nothing to
     show. */
  const priceUnknown = authState === "logged-in" && (demoState === "repricing" || demoState === "price-unavailable");
  const submitLabel = authState === "logged-out"
    ? "Sign up to submit entry"
    : demoState === "repricing"
      ? "Checking price…"
      : demoState === "cannot-combine"
        ? "Resolve conflicting pick"
        : demoState === "price-unavailable"
          ? "Price unavailable"
          : demoState === "suspended"
            ? "Market suspended"
            : needsPriceAcceptance
              ? "Accept new price"
              : "Submit entry";
  const handlePrimaryAction = () => {
    if (authState === "logged-out") {
      onAuth();
      return;
    }
    if (needsPriceAcceptance) {
      setAcceptedPriceState(demoState);
      return;
    }
    setSubmitting(true);
    submitTimer.current = window.setTimeout(() => {
      submitTimer.current = null;
      setSubmitting(false);
      onSubmit();
    }, SLIP_SUBMIT_MS);
  };
  return (
    <div className={`${selections.length === 0 ? "slip slip--empty" : "slip"}${isBusy ? " slip--busy" : ""}`} data-token-inspector-label="Slip" data-token-inspector="Surface: --color-surface-raised; Radius: --radius-24; Padding: --space-24; Border/shadow: none">
      <header className="slip__head">
        <div><h2>{selections.length ? `${selections.length} ${selections.length === 1 ? "pick" : "picks"}` : "0 picks"}</h2></div>
        {!floating && selections.length > 0 && <button type="button" className="clearButton" onClick={onClear}>Clear all</button>}
      </header>
      {renderedSelections.length === 0 ? (
        <div className="emptySlip">
          <button className="emptySlipAdd" type="button" onClick={() => {
            const target = document.getElementById("event-first-markets");
            if (!target) return;
            target.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
          }}><LibraryIcon name="Plus" />Add a selection</button>
        </div>
      ) : (
        <>
          <div ref={slipLegsRef} className={`slipLegs${legListEdges.above ? " slipLegs--fade-top" : ""}${legListEdges.below ? " slipLegs--fade-bottom" : ""}`} onScroll={updateSlipLegFade}>
            {renderedSelectionGroups.map(({ game: selectionGame, selections: groupSelections }) => <Fragment key={groupSelections[0]?.gameId}>
              {selectionGame && <div className="slipGame slipGame--grouped">
                <span><strong>{selectionGame.home.abbr} @ {selectionGame.away.abbr}</strong><small>{shortDay(selectionGame.day)} • {shortTime(selectionGame.time)}</small></span>
              </div>}
              {groupSelections.map((selection) => {
              const isAffected = affectedSelection?.id === selection.id;
              // The message says "remove it above", so the leg it points at is
              // the same one the message names.
              const isConflicting = showsConflict && (conflictPick?.id === selection.id || conflictAgainst?.id === selection.id);
              const isSuspended = isAffected && demoState === "suspended";
              const stateClass = isConflicting ? " slipLeg--conflict" : isSuspended ? " slipLeg--suspended" : "";
              return (
              <SlipLegSwipe
                key={selection.id}
                exiting={exitingSelectionIds.has(selection.id)}
                enabled={swipeEnabled}
                label={selection.label}
                onRemove={() => onRemove(selection.id)}
                hint={hintLegId === selection.id}
                open={openLegId === selection.id}
                onOpen={() => setOpenLegId(selection.id)}
                onClose={() => setOpenLegId((current) => (current === selection.id ? null : current))}
              >
                  <div className={`slipLeg${stateClass}`}>
                    {selection.team ? <TeamChip team={TEAM[selection.team]} size="sm" /> : selectionGame ? <GameTeamsDiagonal game={selectionGame} /> : <span className="slipTeamPlaceholder" aria-hidden="true" />}
                    {/* Selection first and emphasized; the market/prop it came from
                        reads as the quiet label beneath it. */}
                    <span><strong>{selection.label}</strong><small>{slipLegDetail(selection)}</small>{isSuspended && <span className="srOnly">Temporarily suspended</span>}</span>
                    {/* A suspended leg has no price to show, so it carries the
                        same lock a suspended selector does. A conflicting leg
                        keeps its multiplier: the pick is priced, the combination
                        is what fails. */}
                    {isSuspended ? <LibraryIcon name="LockSimple" /> : priceUnknown ? <span className="slipSkeleton slipSkeleton--leg" aria-hidden="true" /> : <strong>{formatMultiplier(selection.multiplier)}</strong>}
                    {/* Swipe replaces this control on touch, so rendering both
                        would give the same leg two remove affordances. */}
                    {!swipeEnabled && <button onClick={() => onRemove(selection.id)} aria-label={`Remove ${selection.label}`}><LibraryIcon name="X" /></button>}
                  </div>
              </SlipLegSwipe>
            )})}
            </Fragment>)}
          </div>
          {/* One at a time, in the order the problems have to be solved. Stacking
              them asked the customer to hold several fixes at once, and the lower
              ones were often moot: there is no point pricing a combo that is not
              a legal combo yet, and no point accepting a price on a slip that
              cannot be submitted. Fixing the top one reveals the next.

              Composition first, because it invalidates everything below it:
                1. picks from more than one game
                2. picks that conflict inside one game
              then the leg, because one pick is holding up the rest:
                3. a suspended market
              then the price, which is the last thing standing:
                4. no price came back
                5. a price came back and needs accepting

              No actions on the notice itself: a conflicting leg is ringed in the
              list above and carries its own remove control. */}
          {topSlipWarning && <SlipProviderNotice tone="warning" title={topSlipWarning.title} body={topSlipWarning.body} />}
        </>
      )}
      <div className="slipFooter">
        {selections.length > 0 && <div className={demoState === "price-changed" ? "payoutRow payoutRow--changed" : "payoutRow"}>{priceUnknown
          ? <><span className="slipSkeleton slipSkeleton--multiplier" aria-hidden="true" /><span className="slipSkeleton slipSkeleton--payout" aria-hidden="true" /><span className="srOnly">Checking price</span></>
          : <><strong>{formatMultiplier(multiplier, 1)}</strong><span>${stake} pays <strong>~${payout.toFixed(2)}</strong></span></>}</div>}
        <div className="stakeRow">
          <div className="quickAdds">{[5, 10, 15].map((amount) => <button key={amount} onClick={() => setStake(stake + amount)}>+${amount}</button>)}</div>
          <label className="stakeInput"><span>$</span><input aria-label="Stake amount" inputMode="numeric" value={stake} onChange={(event) => setStake(Math.max(0, Number(event.target.value.replace(/\D/g, "")) || 0))} /></label>
        </div>
        <div className="slipBonusRow">
          <span className="slipBonusLabel"><img src="/assets/icons/CoinsBonus.svg" alt="" />Use bonus credits • ${SLIP_BONUS_AVAILABLE} available</span>
          <button
            type="button"
            role="switch"
            aria-checked={useBonus}
            aria-label="Use bonus credits"
            className={useBonus ? "slipSwitch slipSwitch--on" : "slipSwitch"}
            onClick={() => setUseBonus((value) => !value)}
          ><span className="slipSwitch__knob" /></button>
        </div>
        {/* Disabled while busy, not just pointer-events:none — that stopped the
            mouse but left Enter/Space on the focused button firing a second
            submit. The loading rule keeps its own treatment through the dwell.
            Accepting a new price is a confirmation of someone else's change
            rather than the entry itself, so it takes the secondary treatment and
            leaves the filled button for the submit that follows it. */}
        <button
          className={isBusy ? "primaryButton primaryButton--loading" : needsPriceAcceptance ? "secondaryButton" : "primaryButton"}
          disabled={isBusy || !selections.length || stake <= 0 || (authState === "logged-in" && blocksSubmission)}
          aria-busy={isBusy}
          onClick={handlePrimaryAction}
        >{isBusy ? <><span className="buttonSpinner" aria-hidden="true" />{submitting ? "Submitting" : submitLabel}</> : submitLabel}</button>
        {/* Repricing and submitting resolve on their own, so the only signal is
            the button's spinner. aria-busy does not announce, so the polite live
            region carries it (Market And Provider Lifecycle States). */}
        <span className="srOnly" role="status" aria-live="polite">{isBusy ? (submitting ? "Submitting your entry" : "Checking combo price") : priceChangeAccepted ? "New price accepted. Ready to submit." : ""}</span>
      </div>
    </div>
  );
}

// Spinner dwell before the confirmation, matching the crypto module's
// useSubmitFlow so both slips submit at the same cadence.
const SLIP_SUBMIT_MS = 1000;

// Matches the crypto module's BONUS_AVAILABLE fixture.
const SLIP_BONUS_AVAILABLE = 23;

const HOME_STREAK_COUNT = 3;

// The mobile rail renders the leading slots of the same 25-slot run as desktop;
// everything past this window sits outside the card's right-hand fade anyway.
const HOME_STREAK_MOBILE_SLOTS = 8;

const HOME_STREAK_COMPLETED_PICKS = [
  { slot: 1, event: "Chiefs 24 – 20 Bills", date: "May 11", pick: "Chiefs to win", colors: ["#e31837", "#00338d"], glyph: "football" },
  { slot: 2, event: "New York Weather", date: "May 11", pick: "Over 66.5°F", colors: ["#87CEEB", "#5B9BD5"], glyph: "weather" },
  { slot: 3, event: "Celtics 108 – 96 Knicks", date: "May 10", pick: "Celtics to win", colors: ["#007A33", "#006BB6"], glyph: "basketball" },
] as const;

/* The pick tile follows the portfolio's topic artwork: a rounded square, a 135deg
   diagonal of the two sides' colours, and the market's glyph centred over it.
   Without the glyph the tile was an unreadable colour swatch. */
const STREAK_PICK_GLYPHS: Record<string, string> = {
  football: "/assets/icons/longshot-icon-FootballFill.svg?v=" + CANONICAL_ICON_REVISION,
  basketball: "/assets/icons/longshot-icon-BasketballFill.svg?v=" + CANONICAL_ICON_REVISION,
  hockey: "/assets/icons/longshot-icon-HockeyFill.svg?v=" + CANONICAL_ICON_REVISION,
  weather: "/assets/icons/CloudSun.svg",
};

const HOME_STREAK_REWARDS: Record<number, string> = {
  5: "Win $5 in bonus cash for 5 correct in a row",
  10: "Win $50 in bonus cash for 10 correct in a row",
  15: "Win $500 in bonus cash for 15 correct in a row",
  25: "Win $25K for 25 in a row",
};

type StreaksIconName = "arrow" | "check" | "double-check" | "gift" | "trophy";

// Canonical exported assets only. Do not replace these with authored SVG geometry:
// icon shape and visual provenance come from the source design, not this prototype.
const STREAKS_ICON_ASSETS: Record<StreaksIconName, string> = {
  arrow: "/assets/home/streaks-arrow-right.svg?v=20260804",
  check: "/assets/home/streaks-check.svg?v=20260804",
  "double-check": "/assets/home/featured-contests/checks.svg?v=20260804",
  gift: "/assets/home/streaks-gift.svg?v=20260804",
  trophy: "/assets/home/streaks-trophy.svg",
};

function StreaksIcon({ name }: { name: StreaksIconName }) {
  if (name === "trophy") return <span className={`homeStreaks__icon homeStreaks__icon--${name}`} aria-hidden="true" />;
  return <img className={`homeStreaks__icon homeStreaks__icon--${name}`} src={STREAKS_ICON_ASSETS[name]} alt="" aria-hidden="true" />;
}

function HomeStreaksBanner({ isLoggedOut = false }: { isLoggedOut?: boolean }) {
  const streakCount = isLoggedOut ? 0 : HOME_STREAK_COUNT;
  const streakCta = isLoggedOut ? "Start for free" : `Make your ${streakCount + 1}th streaks pick`;
  const railItems = Array.from({ length: 25 }, (_, index) => {
    const slot = index + 1;
    if (slot === 5 || slot === 10 || slot === 15) return { slot, kind: "gift" as const };
    if (slot === 25) return { slot, kind: "trophy" as const };
    return { slot, kind: "pick" as const };
  });

  return (
    <section className="homeStreaks" aria-label="Streaks">
      <div className="homeStreaks__header">
        <img className="homeStreaks__wordmark" src="/assets/home/streaks-logo.svg?v=20260804" alt="Streaks" />
        <p><span>Get 25 picks correct in a row to win $25K.</span>{" "}<span>Pick from today&apos;s slate to keep your streak alive.</span></p>
      </div>

        <div key={`streak-rail-${streakCount}`} className="homeStreaks__rail homeStreaks__rail--desktop" aria-label={isLoggedOut ? "Start a Streaks challenge" : `${streakCount} correct picks in a row`}>
        {railItems.map((item, index) => {
          if (item.slot === streakCount + 1) {
            return (
              <button type="button" className={`homeStreaks__railCta homeStreaks__railSweep${isLoggedOut ? " homeStreaks__railCta--start" : ""}`} style={{ animationDelay: `${index * 19}ms` }} key={item.slot}>
                {streakCta}
                {!isLoggedOut && <StreaksIcon name="arrow" />}
              </button>
            );
          }

          if (item.kind !== "pick") {
            const tooltipId = `home-streak-reward-${item.slot}`;
            return (
              <span className={`homeStreaks__railMilestone homeStreaks__railSweep${item.slot === 25 ? " homeStreaks__railMilestone--last" : ""}`} style={{ animationDelay: `${index * 19}ms` }} key={item.slot} tabIndex={0} aria-describedby={tooltipId}>
                <span className="homeStreaks__halo" aria-hidden="true" />
                <StreaksIcon name={item.kind} />
                <span className="homeStreaks__rewardTooltip" id={tooltipId} role="tooltip">{HOME_STREAK_REWARDS[item.slot]}</span>
              </span>
            );
          }

          const completedPick = HOME_STREAK_COMPLETED_PICKS.find((pick) => pick.slot === item.slot);
          const tooltipId = completedPick ? `home-streak-pick-${item.slot}` : undefined;
          return (
            <span className={`homeStreaks__railPill homeStreaks__railSweep${item.slot <= streakCount ? " homeStreaks__railPill--complete" : ""}`} style={{ animationDelay: `${index * 19}ms` }} key={item.slot} tabIndex={completedPick ? 0 : undefined} aria-describedby={tooltipId}>
              {item.slot <= streakCount && <StreaksIcon name="check" />}
              {item.slot > streakCount && <span className="homeStreaks__slotNumber" aria-hidden="true">{item.slot}</span>}
              {completedPick && <span className="homeStreaks__pickTooltip" id={tooltipId} role="tooltip">
                <span className="homeStreaks__pickVisual" style={{ background: `linear-gradient(135deg, ${completedPick.colors[0]} 0 50%, ${completedPick.colors[1]} 50% 100%)` }} aria-hidden="true">
                  <span className="homeStreaks__pickGlyph" style={{ WebkitMaskImage: `url(${STREAK_PICK_GLYPHS[completedPick.glyph]})`, maskImage: `url(${STREAK_PICK_GLYPHS[completedPick.glyph]})` }} />
                </span>
                <span className="homeStreaks__pickCopy"><small>#{completedPick.slot} • {completedPick.event} • {completedPick.date}</small><strong>{completedPick.pick}</strong></span>
                <span className="homeStreaks__pickCheck"><StreaksIcon name="check" /></span>
              </span>}
            </span>
          );
        })}
      </div>

      {/* The mobile rail walks the same slots as the desktop one so the CTA sits
          in the slot it names — the 4th pill after three completed picks, not the
          left edge — and the milestone stays on slot 5. Later slots clip under the
          right-hand fade. */}
      <div className="homeStreaks__mobileRail" aria-hidden="true">
        {railItems.slice(0, HOME_STREAK_MOBILE_SLOTS).map((item) => {
          if (item.slot === streakCount + 1) {
            return (
              <button type="button" className={`homeStreaks__mobileCta${isLoggedOut ? " homeStreaks__mobileCta--start" : ""}`} key={item.slot}>
                {isLoggedOut ? "Start for free" : `Make your ${streakCount + 1}th pick`}
                {!isLoggedOut && <StreaksIcon name="arrow" />}
              </button>
            );
          }

          if (item.kind !== "pick") return <span className="homeStreaks__mobileMilestone" key={item.slot}><StreaksIcon name={item.kind} /></span>;

          return (
            <span className={`homeStreaks__mobilePill${item.slot <= streakCount ? " homeStreaks__mobilePill--complete" : ""}`} key={item.slot}>
              {item.slot <= streakCount && <StreaksIcon name="check" />}
            </span>
          );
        })}
      </div>
    </section>
  );
}

// Compact win-probability sparkline for cards — mirrors the event-page
// SportsProbabilityChart (two team-coloured lines + end labels) using the same
// history generator, but rendered as a lightweight inline SVG.
function MatchupOddsSparkline({ game }: { game: Game }) {
  const moneyline = game.selections.filter((selection) => selection.group === "moneyline");
  const awayPrice = moneyline.find((selection) => selection.team === game.away.abbr)?.multiplier ?? 2;
  const homePrice = moneyline.find((selection) => selection.team === game.home.abbr)?.multiplier ?? 2;
  const awayRaw = 1 / awayPrice;
  const homeRaw = 1 / homePrice;
  const awayChance = Math.round((awayRaw / (awayRaw + homeRaw)) * 100);
  const homeChance = 100 - awayChance;
  const awayHistory = buildSportsProbabilityHistory(game.id, awayChance);
  const W = 100;
  const H = 34;
  const PAD = 4;
  const toPoints = (history: number[]) => history
    .map((value, index) => `${((index / (history.length - 1)) * W).toFixed(2)},${(PAD + (1 - value / 100) * (H - PAD * 2)).toFixed(2)}`)
    .join(" ");
  return (
    <span className="oddsSparkline">
      <svg className="oddsSparkline__chart" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true">
        <polyline points={toPoints(awayHistory.map((point) => 100 - point))} fill="none" stroke={game.home.chartColor} strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
        <polyline points={toPoints(awayHistory)} fill="none" stroke={game.away.chartColor} strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
      </svg>
      <span className="oddsSparkline__labels">
        <span style={{ color: game.home.chartColor }}>{game.home.abbr} {homeChance}%</span>
        <span style={{ color: game.away.chartColor }}>{game.away.abbr} {awayChance}%</span>
      </span>
    </span>
  );
}

type PickBackUpContestState = "live" | "settled";
type PickBackUpPositionState = "live" | "won" | "lost" | "closed";

function PickBackUpContestCard({ state = "live", onOpen }: { state?: PickBackUpContestState; onOpen: () => void }) {
  const isSettled = state === "settled";
  return (
    <button type="button" className="pickupCard pickupCard--contest" onClick={onOpen}>
      <span className="pickupCard__top"><img className="pickupCard__badge" src="/assets/home/featured-contests/badge-roster-nba.png" alt="" /></span>
      <span className="pickupCard__copy"><strong>Basketball Daily Roster</strong></span>
      <span className="rosterStanding"><span className="rosterStanding__rank"><strong>1st</strong><small>{isSettled ? "final" : "of 20"}</small></span></span>
      <span className="rosterTracker" role="img" aria-label={isSettled ? "All five players finished" : "2 players from your roster left to compete"}>
        <i className="is-final" /><i className="is-final" /><i className="is-final" /><i className={isSettled ? "is-final" : ""} /><i className={isSettled ? "is-final" : ""} />
      </span>
      <span className="rosterTracker__label">{isSettled ? "Contest settled • view results" : "2 players from your roster left to compete"}</span>
    </button>
  );
}

function PickBackUpPositionCard({ state = "live", onOpen }: { state?: PickBackUpPositionState; onOpen: () => void }) {
  const stateCopy = state === "won" ? "Won • +$8.30" : state === "lost" ? "Lost • final" : state === "closed" ? "Closed • settling" : "Live • closes 3:19";
  const finalPrice = state === "lost" ? "$67,842" : "$68,004";
  const delta = state === "lost" ? "−0.09%" : "+0.15%";
  return (
    <button type="button" className={`pickupCard pickupCard--position pickupCard--position-${state}`} onClick={onOpen}>
      <span className="pickupCard__top"><img className="pickupAsset" src="/assets/icons/bitcoin.svg" alt="Bitcoin" /></span>
      <span className="pickupCard__copy"><strong>BTC price up</strong><small>10:00–10:05 AM window</small></span>
      <span className="positionSummary">
        <span className="positionPrediction">Your prediction<b><LibraryIcon name="ArrowUp" /> Up</b></span>
        <span className="positionPrice"><span className="positionPrice__from">$67,903</span><i aria-hidden="true">→</i><strong>{finalPrice}</strong><em className="positionPrice__delta">{delta}</em></span>
        <span className="positionLive"><i aria-hidden="true" />{stateCopy}</span>
      </span>
    </button>
  );
}

function PickBackUpSportsCard({ matchup, selected, onSelect, onOpen }: { matchup: Game; selected: Selection[]; onSelect: (selection: Selection) => void; onOpen: () => void }) {
  const matchupWinners = homeFirstMoneylines(matchup);
  return (
    <article className="pickupCard pickupCard--recent" role="link" tabIndex={0} onClick={(event) => { if (!(event.target as HTMLElement).closest("button")) onOpen(); }} onKeyDown={(event) => { if (event.target === event.currentTarget && (event.key === "Enter" || event.key === " ")) { event.preventDefault(); onOpen(); } }}>
      <span className="pickupCard__top"><MatchupVisual game={matchup} /></span>
      <span className="pickupCard__copy"><strong>Buffalo at Kansas City</strong><small className="pickupCard__meta">Sunday • 7:20 PM CT<span className="pickupWeather"><span className="pickupWeather__icon" aria-hidden="true" />72°F</span></small><small>NBC</small></span>
      <MatchupOddsSparkline game={matchup} />
      <span className="pickupRecentPrices">
        {matchupWinners.map((selection) => <button key={selection.id} type="button" aria-pressed={selected.some((item) => item.id === selection.id)} onClick={(event) => { event.stopPropagation(); onSelect(selection); }}><span>{selection.label}</span><strong>{formatMultiplier(selection.multiplier)}</strong></button>)}
      </span>
    </article>
  );
}

function PickBackUpLoggedOutCard({ onSignIn }: { onSignIn: () => void }) {
  return (
    <article className="pickupCard pickupCard--loggedOut">
      <span className="pickupCard__copy"><strong>Sign in to pick back up</strong><small>See active contests, live positions, and recently viewed matchups.</small></span>
      <button type="button" className="secondaryButton pickupCardLoggedOut__action" onClick={onSignIn}>Sign in</button>
    </article>
  );
}

function PickBackUpSection({ onOpenActivity, onOpenContests, onOpenCrypto, onOpenSportsGame, onSelect, selected }: { onOpenActivity: () => void; onOpenContests: () => void; onOpenCrypto: () => void; onOpenSportsGame: (id: string) => void; onSelect: (selection: Selection) => void; selected: Selection[] }) {
  const matchup = GAMES.find((game) => game.id === "kc-buf")!;
  return (
    <section className="pickBackUp" aria-labelledby="pick-back-up-title">
      <header className="pickBackUp__head pickBackUp__head--link" onClick={onOpenActivity}>
        <div><h2 id="pick-back-up-title">Pick back up</h2></div>
        <button type="button" className="sectionArrowLink" onClick={onOpenActivity}>View activity <LibraryIcon name="ArrowRight" /></button>
      </header>
      <div className="pickBackUp__grid">
        <PickBackUpContestCard onOpen={onOpenContests} />
        <PickBackUpPositionCard onOpen={onOpenCrypto} />
        <PickBackUpSportsCard matchup={matchup} selected={selected} onSelect={onSelect} onOpen={() => onOpenSportsGame(matchup.id)} />
      </div>
    </section>
  );
}

type ContestLobbyState = "open" | "live" | "settled";

const CONTEST_LOBBY_ITEMS: Array<{
  id: string;
  state: ContestLobbyState;
  title: string;
  subtitle: string;
  kind: string;
  prize: string;
  entries: string;
  timing: string;
  cta: string;
  badge: string;
  entered?: string;
  bonus?: boolean;
  winner?: { name: string; result: string; avatar: string; avatars?: string[] };
}> = [
  { id: "nba-roster-open", state: "open", title: "Basketball Daily Roster", subtitle: "Tonight's five-player slate", kind: "Roster", prize: "$100", entries: "44", timing: "15m 59s", cta: "$5 entry", badge: "/assets/home/featured-contests/badge-roster-nba.png", entered: "2 entries", bonus: true },
  { id: "nfl-roster-open", state: "open", title: "NFL Weekly Roster", subtitle: "Week 7 • Oct 16–20", kind: "Roster", prize: "$250", entries: "61", timing: "53h 8m", cta: "$5 entry", badge: "/assets/contests/badge-football.png", bonus: true },
  { id: "nba-survivor-open", state: "open", title: "NBA 7-Day Survivor", subtitle: "Make one correct pick each day", kind: "Survivor", prize: "$200", entries: "18", timing: "15m 59s", cta: "$2 entry", badge: "/assets/home/featured-contests/badge-survivor-nba.png" },
  { id: "daily-survivor-open", state: "open", title: "Daily Survivor", subtitle: "Seven days across culture, markets, and sports", kind: "Survivor", prize: "$200", entries: "32", timing: "2h 12m", cta: "Free", badge: "/assets/contests/badge-survivor-holo.png" },
  { id: "golf-roster-open", state: "open", title: "Golf Round Roster", subtitle: "Round 1 • Quail Hollow", kind: "Roster", prize: "$150", entries: "28", timing: "47m 10s", cta: "$5 entry", badge: "/assets/contests/badge-golf.png" },
  { id: "apple-wwdc-open", state: "open", title: "Apple WWDC Keynote", subtitle: "Predict the most-said terms on stage", kind: "Mentions", prize: "$250", entries: "123", timing: "1d 2h", cta: "Free", badge: "/assets/home/contest-badge-mentions.png" },
  { id: "x-showdown-open", state: "open", title: "X Personality Showdown", subtitle: "Who will tweet the most?", kind: "Tweet count", prize: "$85", entries: "123", timing: "15m 59s", cta: "Free", badge: "/assets/contests/badge-x.png" },
  { id: "outcast-btc-open", state: "open", title: "Outcast: BTC Price", subtitle: "Don’t be last", kind: "Outcast", prize: "$5", entries: "123", timing: "15m 59s", cta: "$100 entry", badge: "/assets/contests/badge-outcast.png" },
  { id: "nba-roster-live", state: "live", title: "Basketball Daily Roster", subtitle: "May 11 slate", kind: "Roster", prize: "$95", entries: "52", timing: "Live", cta: "View", badge: "/assets/home/featured-contests/badge-roster-nba.png", entered: "2 entries" },
  { id: "x-roster-live", state: "live", title: "X Daily Roster", subtitle: "Friday activity slate", kind: "Roster", prize: "$75", entries: "37", timing: "Live", cta: "View", badge: "/assets/contests/badge-x.png" },
  { id: "nba-survivor-live", state: "live", title: "NBA 7-Day Survivor", subtitle: "Day 4 • 11 of 17 still alive", kind: "Survivor", prize: "$200", entries: "17", timing: "Live", cta: "View", badge: "/assets/home/featured-contests/badge-survivor-nba.png" },
  { id: "daily-survivor-live", state: "live", title: "Daily Survivor", subtitle: "Day 3 • Weather market", kind: "Survivor", prize: "$200", entries: "29", timing: "Live", cta: "View", badge: "/assets/contests/badge-survivor-skull.png" },
  { id: "btc-daily-live", state: "live", title: "BTC Daily Price", subtitle: "Bitcoin price at 12am EST", kind: "Prediction", prize: "$125", entries: "124", timing: "Live", cta: "View", badge: "/assets/contests/badge-btc-daily.png", entered: "1 entry" },
  { id: "x-showdown-live", state: "live", title: "X Personality Showdown", subtitle: "Tweet counts update every hour", kind: "Tweet count", prize: "$85", entries: "123", timing: "Live", cta: "View", badge: "/assets/contests/badge-x.png" },
  { id: "cfb-roster-settled", state: "settled", title: "CFB Weekly Roster", subtitle: "Week 6 • Oct 9–13", kind: "Roster", prize: "$125", entries: "52", timing: "Oct 12", cta: "Results", badge: "/assets/contests/badge-football.png", winner: { name: "CampusSharp", result: "1st • 132.4 pts", avatar: "/assets/avatars/portrait-duotone.png" } },
  { id: "nba-survivor-settled", state: "settled", title: "NBA 7-Day Survivor", subtitle: "Week of May 4", kind: "Survivor", prize: "$200", entries: "44", timing: "May 10", cta: "Results", badge: "/assets/home/featured-contests/badge-survivor-nba.png", winner: { name: "3 winners", result: "3-way split • $66.66 each", avatar: "/assets/avatars/crypto-astronaut.png", avatars: ["/assets/avatars/crypto-astronaut.png", "/assets/avatars/portrait-stylized.png", "/assets/avatars/crypto-raccoon.png"] } },
  { id: "golf-roster-settled", state: "settled", title: "Golf Round Roster", subtitle: "Round 4 • Quail Hollow", kind: "Roster", prize: "$150", entries: "31", timing: "May 9", cta: "Results", badge: "/assets/contests/badge-golf.png", winner: { name: "pho_guy", result: "1st • 68 strokes", avatar: "/assets/avatars/pho-guy.png" } },
  { id: "btc-daily-settled", state: "settled", title: "BTC Daily Price", subtitle: "June 9 • 12am EST", kind: "Prediction", prize: "$125", entries: "124", timing: "Jun 9", cta: "Results", badge: "/assets/contests/badge-btc-daily.png", winner: { name: "Bob Combos", result: "1st • 0.4% off", avatar: "/assets/avatars/portrait-stylized.png" } },
  { id: "apple-wwdc-settled", state: "settled", title: "Apple WWDC Keynote", subtitle: "June 9 keynote", kind: "Mentions", prize: "$250", entries: "123", timing: "Jun 9", cta: "Results", badge: "/assets/home/contest-badge-mentions.png", winner: { name: "Line Watcher", result: "12 mentions", avatar: "/assets/avatars/portrait-silhouette.png" } },
  { id: "x-showdown-settled", state: "settled", title: "X Personality Showdown", subtitle: "May 12–18", kind: "Tweet count", prize: "$85", entries: "123", timing: "May 18", cta: "Results", badge: "/assets/contests/badge-x.png", winner: { name: "Kai", result: "102 tweets", avatar: "/assets/avatars/crypto-raccoon.png" } },
];

function ContestDirectoryBadge({ badge }: { badge: string }) {
  return <img className="contestDirectoryBadge contestDirectoryBadge--medallion" src={badge} alt="" aria-hidden="true" />;
}

type FeaturedContestSet = "core" | "crypto" | "culture" | "crypto-culture" | "outcast-roster";
type FeaturedContestCardVariant = "core-roster" | "core-survivor" | "crypto-prediction" | "crypto-outcast" | "culture-tweet" | "culture-mentions";

const FEATURED_CONTEST_SETS: Array<[FeaturedContestSet, string]> = [
  ["core", "Roster & survivor"],
  ["crypto", "Crypto"],
  ["culture", "Culture"],
  ["crypto-culture", "Crypto + culture"],
  ["outcast-roster", "Outcast + roster"],
];

function ContestFeaturedCards({ featuredSet, showActions = true, card }: { featuredSet: FeaturedContestSet; showActions?: boolean; card?: FeaturedContestCardVariant }) {
  // Mobile shortens the action to "View" with an arrow; the card's title already
  // says what is being viewed, so the word "contest" is only worth its width on
  // the wider layout.
  const contestCta = (
    <>
      <span className="homeContestCard__ctaFull">View contest</span>
      <span className="homeContestCard__ctaShort" aria-hidden="true">View<LibraryIcon name="ArrowRight" /></span>
    </>
  );
  const shows = (variant: FeaturedContestCardVariant) => !card || card === variant;

  return (
    <div className={card ? "homeContestGrid homeContestGrid--single" : "homeContestGrid"}>
      {["core", "outcast-roster"].includes(featuredSet) && <>
      {shows("core-roster") && <article className="homeContestCard">
        <div className="homeContestCard__header">
          <img className="homeContestCard__badge" src="/assets/home/featured-contests/badge-roster-nba.png" alt="" />
          <div className="homeContestCard__titles">
            <div><h3>Basketball Daily Roster</h3><p>Build your best 5 player squad</p></div>
            <div className="homeContestCard__chips">
              <span><img src="/assets/home/featured-contests/clock-countdown.svg" alt="" aria-hidden="true" />15m 59s • $5 entry</span>
              <span><img src="/assets/home/featured-contests/users-three.svg" alt="" aria-hidden="true" />44</span>
              <span className="homeContestCard__bonus"><StreaksIcon name="double-check" />$500 perfect slate</span>
            </div>
          </div>
        </div>
        <div className="homeContestCard__footer">
          <div className="homeContestCard__prize"><span>Prize pool</span><strong>$100 to win</strong></div>
          {showActions && <button type="button" className="homeContestCard__cta">{contestCta}</button>}
        </div>
      </article>}
      {featuredSet === "core" && shows("core-survivor") && <article className="homeContestCard">
        <div className="homeContestCard__header">
          <img className="homeContestCard__badge" src="/assets/home/featured-contests/badge-survivor-nba.png" alt="" />
          <div className="homeContestCard__titles">
            <div><h3>NBA 7-Day Survivor</h3><p>Pick a different NBA team to win each day</p></div>
            <div className="homeContestCard__chips">
              <span><img src="/assets/home/featured-contests/clock-countdown.svg" alt="" aria-hidden="true" />15m 59s • $2 entry</span>
              <span><img src="/assets/home/featured-contests/users-three.svg" alt="" aria-hidden="true" />18</span>
            </div>
          </div>
        </div>
        <div className="homeContestCard__footer">
          <div className="homeContestCard__prize"><span>Prize pool</span><strong>$200 to win</strong></div>
          {showActions && <button type="button" className="homeContestCard__cta">{contestCta}</button>}
        </div>
      </article>}
      </>}

      {["crypto", "crypto-culture", "outcast-roster"].includes(featuredSet) && <>
      {["crypto", "crypto-culture"].includes(featuredSet) && shows("crypto-prediction") && <article className="homeContestCard">
        <div className="homeContestCard__header">
          <img className="homeContestCard__badge" src="/assets/contests/badge-btc-daily.png" alt="" />
          <div className="homeContestCard__titles">
            <div><h3>What will the price of BTC be?</h3><p>Monday, Jun 9 at 12am EST</p></div>
            <div className="homeContestCard__chips">
              <span><img src="/assets/home/featured-contests/clock-countdown.svg" alt="" aria-hidden="true" />4h 22m 50s • <b>Free</b></span>
              <span><img src="/assets/home/featured-contests/users-three.svg" alt="" aria-hidden="true" />123</span>
            </div>
          </div>
        </div>
        <div className="homeContestCard__footer">
          <div className="homeContestCard__prize"><span>Closest prediction wins</span><strong>$125 credits</strong></div>
          {showActions && <button type="button" className="homeContestCard__cta">{contestCta}</button>}
        </div>
      </article>}

      {["crypto", "outcast-roster"].includes(featuredSet) && shows("crypto-outcast") && <article className="homeContestCard homeContestCard--outcast">
        <div className="homeContestCard__header">
          <img className="homeContestCard__badge" src="/portfolio/assets/figma/topic-outcast.png" alt="" />
          <div className="homeContestCard__titles">
            <div><h3>Outcast: Don’t be last</h3><p>BTC price on Monday, Jun 9 at 12am EST</p></div>
            <div className="homeContestCard__chips">
              <span><img src="/assets/home/featured-contests/clock-countdown.svg" alt="" aria-hidden="true" />4h 22m 50s • $100 entry</span>
              <span><img src="/assets/home/featured-contests/users-three.svg" alt="" aria-hidden="true" />18</span>
            </div>
          </div>
        </div>
        <div className="homeContestCard__footer">
          <div className="homeContestCard__prize"><span>Guaranteed payout</span><strong>$5 unless you’re last</strong></div>
          {showActions && <button type="button" className="homeContestCard__cta">{contestCta}</button>}
        </div>
      </article>}
      </>}

      {["culture", "crypto-culture"].includes(featuredSet) && <>
      {shows("culture-tweet") && <article className="homeContestCard homeContestCard--standardVariant">
        <div className="homeContestCard__header">
          <img className="homeContestCard__badge" src="/assets/contests/badge-x.png" alt="" />
          <div className="homeContestCard__titles">
            <div><h3>Who will tweet the most?</h3><p>Predict which crypto personalities will have the most to say this week</p></div>
            <div className="homeContestCard__chips">
              <span><img src="/assets/home/featured-contests/clock-countdown.svg" alt="" aria-hidden="true" />2h 12m • <b>Free</b></span>
              <span><img src="/assets/home/featured-contests/users-three.svg" alt="" aria-hidden="true" />22</span>
            </div>
          </div>
        </div>
        <div className="homeContestCard__footer">
          <div className="homeContestCard__prize"><span>Prize pool</span><strong>$85 to win</strong></div>
          {showActions && <button type="button" className="homeContestCard__cta">{contestCta}</button>}
        </div>
      </article>}

      {featuredSet === "culture" && shows("culture-mentions") && <article className="homeContestCard homeContestCard--standardVariant">
        <div className="homeContestCard__header">
          <img className="homeContestCard__badge" src="/assets/home/contest-badge-mentions.png" alt="" />
          <div className="homeContestCard__titles">
            <div><h3>What will the announcers say?</h3><p>World Cup: Algeria vs Austria</p></div>
            <div className="homeContestCard__chips">
              <span><img src="/assets/home/featured-contests/clock-countdown.svg" alt="" aria-hidden="true" />6h 48m • <b>Free</b></span>
              <span><img src="/assets/home/featured-contests/users-three.svg" alt="" aria-hidden="true" />22</span>
            </div>
          </div>
        </div>
        <div className="homeContestCard__footer">
          <div className="homeContestCard__prize"><span>Prize pool</span><strong>$100 to win</strong></div>
          {showActions && <button type="button" className="homeContestCard__cta">{contestCta}</button>}
        </div>
      </article>}
      </>}
    </div>
  );
}

type ContestLobbyItem = (typeof CONTEST_LOBBY_ITEMS)[number];

function ContestStateTabs({ state, onChange, variant = "desktop" }: { state: ContestLobbyState; onChange: (state: ContestLobbyState) => void; variant?: "desktop" | "mobile" | "specimen" }) {
  return (
    <div className={`contestStateTabs contestStateTabs--${variant} contestStateTabs--${state}`} role="tablist" aria-label="Contest status">
      {(["open", "live", "settled"] as ContestLobbyState[]).map((tab) => (
        <button key={tab} type="button" role="tab" aria-selected={state === tab} className={state === tab ? "contestStateTab contestStateTab--active" : "contestStateTab"} onClick={() => onChange(tab)}>{tab === "open" ? "Open" : tab === "live" ? "Live" : "Settled"}</button>
      ))}
    </div>
  );
}

function ContestDirectoryRow({ contest, isLoggedOut, state }: { contest: ContestLobbyItem; isLoggedOut: boolean; state: ContestLobbyState }) {
  return (
    <button className={`contestDirectoryRow contestDirectoryRow--${contest.state}`} type="button" aria-label={`${contest.title}. ${contest.state === "settled" ? `${contest.winner ? `Won by ${contest.winner.name}. ` : ""}View results.` : contest.state === "live" ? "View live contest." : contest.entered && !isLoggedOut ? "View your entries." : `Enter for ${contest.cta}.`}`}>
      <span className="contestDirectoryRow__identity">
        <ContestDirectoryBadge badge={contest.badge} />
        <span><strong>{contest.title}</strong><small>{contest.subtitle}</small></span>
        <span className="contestDirectoryRow__flags">
          {contest.bonus && <em className="contestFlag contestFlag--bonus"><StreaksIcon name="double-check" />$500 perfect slate</em>}
          {!isLoggedOut && contest.state !== "settled" && contest.entered && <em className="contestFlag">{contest.entered}</em>}
        </span>
      </span>
      {contest.state === "settled" && contest.winner ? (
        <span className="contestDirectoryRow__winner" data-label="Winner">
          {contest.winner.avatars ? (
            <span className="contestDirectoryRow__winnerAvatars" aria-hidden="true">
              {contest.winner.avatars.map((avatar, index) => <img key={avatar} className="contestDirectoryRow__winnerAvatar" src={avatar} alt="" style={{ zIndex: contest.winner!.avatars!.length - index }} />)}
            </span>
          ) : <img className="contestDirectoryRow__winnerAvatar" src={contest.winner.avatar} alt="" />}
          <span><strong>{contest.winner.name}</strong><small><StreaksIcon name="trophy" />{contest.winner.result}</small></span>
        </span>
      ) : <span data-label="Type">{contest.kind}</span>}
      <span data-label="Prize pool">{contest.prize}</span>
      {contest.state !== "settled" && <span data-label="Entries">{contest.entries}</span>}
      {contest.state === "open" && <span data-label="Locks in">{contest.timing}</span>}
      {contest.state !== "settled" && <span className={isLoggedOut ? "contestDirectoryRow__cta" : contest.cta === "Free" ? "contestDirectoryRow__cta contestDirectoryRow__cta--free" : "contestDirectoryRow__cta"}>{isLoggedOut ? "View" : state === "open" && contest.entered ? "View" : contest.cta}<LibraryIcon name="ArrowRight" /></span>}
      {/* Settled rows get the same trailing nav affordance as open and live ones;
          the stacked settledAction below replaces it on mobile. */}
      {contest.state === "settled" && <span className="contestDirectoryRow__cta contestDirectoryRow__cta--results">Results<LibraryIcon name="ArrowRight" /></span>}
      {contest.state === "settled" && <span className="contestDirectoryRow__settledAction"><span>View results</span><small>{contest.entries} entries • Settled {contest.timing}</small></span>}
    </button>
  );
}

function ContestsLobby({ isLoggedOut, featuredSet }: { isLoggedOut: boolean; featuredSet: FeaturedContestSet }) {
  const [state, setState] = useState<ContestLobbyState>("open");
  const visibleContests = CONTEST_LOBBY_ITEMS.filter((contest) => contest.state === state);

  return (
    <div className="contestsLobby">
      <HomeStreaksBanner isLoggedOut={isLoggedOut} />

      <section className="contestLobbySection" aria-labelledby="contests-featured-title">
        <div className="contestLobbySection__head contestLobbySection__head--featured">
          <h1 id="contests-featured-title">Featured contests</h1>
        </div>
        <ContestFeaturedCards featuredSet={featuredSet} />
      </section>

      <section className={`contestLobbySection contestDirectory contestDirectory--${state}`} aria-labelledby="more-contests-title">
        <div className="contestLobbySection__head contestDirectory__head">
          <h2 id="more-contests-title">More Contests</h2>
          <ContestStateTabs state={state} onChange={setState} variant="mobile" />
        </div>
        <div className="contestDirectory__columns">
          <ContestStateTabs state={state} onChange={setState} />
          {state === "settled" ? <><span>Winner</span><span>Prize pool</span><span /></> : <><span>Type</span><span>Prize pool</span><span>Entries</span>{state === "open" && <span>Locks in</span>}<span /></>}
        </div>
        <div key={state} className="contestDirectory__rows tabPanelMotion">
          {visibleContests.map((contest) => <ContestDirectoryRow key={contest.id} contest={contest} isLoggedOut={isLoggedOut} state={state} />)}
        </div>
      </section>
    </div>
  );
}

function FeaturedMarketCard({ market, onOpenMarket }: { market: DetailMarket; onOpenMarket: (id: string, prefill?: { contractId: string; side: TradeSide }) => void }) {
  const contract = market.contracts[0];
  const metadata = [market.tag ? market.topic : undefined, market.closes].filter(Boolean).join(" • ");
  return (
    <div className="featuredMarketCard" role="button" tabIndex={0} onClick={() => onOpenMarket(market.id)} onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); onOpenMarket(market.id); } }}>
      <span className="featuredMarketCard__top">
        <span className={market.image ? "featuredMarketCard__visual featuredMarketCard__visual--image" : "featuredMarketCard__visual"}>{market.image ? <img src={market.image.src} alt="" loading="lazy" /> : <TopicIcon topic={market.tag ?? market.topic} />}</span>
        <span className="featuredMarketCard__category"><TopicIcon topic={market.tag ?? market.topic} />{market.tag ?? market.topic}</span>
      </span>
      <span className="featuredMarketCard__copy">
        <strong>{market.title}</strong>
        {metadata && <small>{metadata}</small>}
      </span>
      {market.contracts.length > 1 ? (
        <span className="featuredMarketCard__chips">
          {market.contracts.slice(0, 5).map((item) => <span key={item.id}>{item.label}</span>)}
          {market.contracts.length > 5 && <small>+{market.contracts.length - 5} more</small>}
        </span>
      ) : (
        <span className="featuredMarketCard__outcomes">
          <button type="button" onClick={(event) => { event.stopPropagation(); onOpenMarket(market.id, { contractId: contract.id, side: "yes" }); }}>Yes <strong>{formatMultiplier(contract.yes)}</strong></button>
          <button type="button" onClick={(event) => { event.stopPropagation(); onOpenMarket(market.id, { contractId: contract.id, side: "no" }); }}>No <strong>{formatMultiplier(contract.no)}</strong></button>
        </span>
      )}
    </div>
  );
}

function FeaturedMarketRail({ onOpenMarket, demoPhase = FINAL_DEMO_PHASE }: { onOpenMarket: (id: string, prefill?: { contractId: string; side: TradeSide }) => void; demoPhase?: number }) {
  const markets = FEATURED_TECH_MARKET_IDS
    .map((id) => DETAIL_MARKETS.find((market) => market.id === id))
    .filter((market): market is DetailMarket => Boolean(market))
    .filter((market) => marketAvailable(market, demoPhase))
    .filter((market) => market.category === "Mention" ? demoPhase >= 3 : market.category === "More" ? demoPhase >= 11 : true);

  if (markets.length === 0) return null;

  return (
    <aside className="featuredMarketRail" aria-labelledby="featured-market-rail-title">
      <header className="featuredMarketRail__head">
        <h2 id="featured-market-rail-title">Featured markets</h2>
        <p>What people are talking about right now.</p>
      </header>
      <div className="featuredMarketRail__cards">
        {markets.map((market) => <FeaturedMarketCard key={market.id} market={market} onOpenMarket={onOpenMarket} />)}
      </div>
    </aside>
  );
}

// ─── Social layer: people registry, following, recent winners, tail & fade ───
// Handles/avatars are reused from the Profile search results so a person reads
// consistently wherever they appear (search, winners, feed, portfolio).
type Person = { name: string; handle: string; avatar: string; joined: string };

const SOCIAL_USERS: Person[] = [
  { name: "Bob Combos", handle: "bobcombos", avatar: "/assets/avatars/portrait-stylized.png", joined: "Joined Feb 2026" },
  { name: "Fourth and Long", handle: "fourthandlong", avatar: "/assets/avatars/portrait-duotone.png", joined: "Joined Mar 2026" },
  { name: "Line Watcher", handle: "linewatcher", avatar: "/assets/avatars/portrait-silhouette.png", joined: "Joined Jan 2026" },
  { name: "Combo Papi", handle: "combopapi", avatar: "/assets/avatars/crypto-frog.png", joined: "Joined Apr 2026" },
  { name: "North Star", handle: "northstar", avatar: "/assets/avatars/cat-pop.png", joined: "Joined Feb 2026" },
  { name: "pho_guy", handle: "pho_guy", avatar: "/assets/avatars/pho-guy.png", joined: "Joined May 2026" },
  { name: "Kai", handle: "kai_btc", avatar: "/assets/avatars/crypto-raccoon.png", joined: "Joined May 2026" },
];
const PEOPLE = new Map(SOCIAL_USERS.map((person) => [person.handle, person]));
function personFor(handle: string): Person {
  return PEOPLE.get(handle) ?? { name: handle, handle, avatar: PROFILE_AVATARS[0], joined: "" };
}
const DEFAULT_FOLLOWING = ["fourthandlong", "bobcombos", "linewatcher", "kai_btc"];

function FollowButton({ handle, following, onToggle, size = "md" }: { handle: string; following: boolean; onToggle: (handle: string) => void; size?: "sm" | "md" }) {
  return (
    <button
      type="button"
      className={`followButton followButton--${size} ${following ? "followButton--following" : ""}`}
      aria-pressed={following}
      aria-label={following ? `Following @${handle}` : `Follow @${handle}`}
      onClick={(event) => { event.stopPropagation(); onToggle(handle); }}
    >
      {following ? <><img src="/assets/icons/Check.svg" alt="" aria-hidden="true" />Following</> : "Follow"}
    </button>
  );
}

function PortfolioProfileFollowBar({ profile, following, onToggleFollow }: { profile: Person; following: boolean; onToggleFollow: (handle: string) => void }) {
  return (
    <div className="portfolioViewer__bar">
      <button type="button" className="portfolioViewer__who" aria-label={`${profile.name} profile`}>
        <span className="portfolioViewer__avatar"><img src={profile.avatar} alt="" /></span>
        <span className="portfolioViewer__id"><strong>{profile.name}</strong><small>@{profile.handle}{profile.joined ? ` • ${profile.joined}` : ""}</small></span>
      </button>
      <FollowButton handle={profile.handle} following={following} onToggle={onToggleFollow} />
    </div>
  );
}

const REACTION_EMOJI = ["🔥", "💀", "💯", "😂", "🚀", "👍"];
type ReactionState = { emoji: string; count: number; mine: boolean };

// Self-contained reaction cluster modelled on the chat prototype's reaction
// chips: tap a chip to toggle your reaction, or use "+" to pick a new emoji.
function Reactions({ initial }: { initial: ReactionState[] }) {
  const [reactions, setReactions] = useState<ReactionState[]>(initial);
  const [pickerOpen, setPickerOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!pickerOpen) return;
    const close = (event: PointerEvent) => { if (rootRef.current && !rootRef.current.contains(event.target as Node)) setPickerOpen(false); };
    const escape = (event: KeyboardEvent) => { if (event.key === "Escape") setPickerOpen(false); };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", escape);
    return () => { document.removeEventListener("pointerdown", close); document.removeEventListener("keydown", escape); };
  }, [pickerOpen]);

  const toggle = (emoji: string) => {
    setReactions((current) => {
      const existing = current.find((reaction) => reaction.emoji === emoji);
      if (existing) {
        return current
          .map((reaction) => reaction.emoji === emoji ? { ...reaction, count: reaction.count + (reaction.mine ? -1 : 1), mine: !reaction.mine } : reaction)
          .filter((reaction) => reaction.count > 0);
      }
      return [...current, { emoji, count: 1, mine: true }];
    });
  };

  return (
    <div className="reactionsRow" ref={rootRef}>
      {reactions.map((reaction) => (
        <button type="button" key={reaction.emoji} className={reaction.mine ? "reactionChip reactionChip--mine" : "reactionChip"} aria-pressed={reaction.mine} onClick={() => toggle(reaction.emoji)}>
          <span className="reactionChip__emoji">{reaction.emoji}</span>
          <span className="reactionChip__count">{reaction.count}</span>
        </button>
      ))}
      <div className="reactionAddWrap">
        <button type="button" className="reactionAdd" aria-label="Add reaction" aria-expanded={pickerOpen} onClick={() => setPickerOpen((open) => !open)}>+</button>
        {pickerOpen && (
          <div className="reactionPicker" role="menu" aria-label="Pick a reaction">
            {REACTION_EMOJI.map((emoji) => (
              <button type="button" key={emoji} className="reactionPicker__option" role="menuitem" onClick={() => { toggle(emoji); setPickerOpen(false); }}>{emoji}</button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

type CryptoWinnerWindow = { label: string; picks: Partial<Record<"btc" | "eth" | "sol", "up" | "down">> };

type Winner =
  | { kind: "market"; handle: string; when: string; gameId?: string; marketId?: string; result: string; picks?: string[]; selectionIds?: string[]; cryptoWindows?: CryptoWinnerWindow[]; stake: number; payout: number }
  | { kind: "contest"; handle: string; when: string; contest: string; place: string; picks?: string[]; stake: number; payout: number };

type MarketWinner = Extract<Winner, { kind: "market" }>;

const RECENT_WINNERS: Winner[] = [
  { kind: "market", handle: "fourthandlong", when: "Aug 6, 2026", gameId: "kc-buf", result: "9 pick combo", picks: ["Chiefs to win", "Game total over 47.5", "P. Mahomes 275+ pass yds", "T. Kelce 6+ receptions", "J. Allen 265+ pass yds", "J. Allen 50+ rush yds", "K. Shakir 50+ receiving yds", "Chiefs -3.5", "J. Cook 65+ rush yds"], selectionIds: ["kc-ml", "kc-over", "mahomes-275", "kelce-6rec", "allen-265pass", "allen-50rush", "shakir-50rec", "kc-spread", "cook-65rush"], stake: 10, payout: 1248 },
  { kind: "market", handle: "linewatcher", when: "Aug 12, 2026", marketId: "mention-earnings-words", result: "2 winning mention markets", picks: ["Cash • Yes", "Gigawatt • Yes"], stake: 20, payout: 128 },
  { kind: "market", handle: "kai_btc", when: "Dec 14, 2026", marketId: "more-bieber-baby", result: "Next child is a boy • Yes", picks: ["Next child is a boy • Yes"], stake: 20, payout: 34.8 },
  { kind: "market", handle: "bobcombos", when: "Aug 11, 2026", marketId: "earnings-datadog-terms", result: "3 winning mention markets", picks: ["AI • Yes", "Observability • Yes", "Bits AI • Yes"], stake: 15, payout: 102 },
  { kind: "market", handle: "combopapi", when: "Aug 10, 2026", marketId: "earnings-constellation-terms", result: "2 winning mention markets", picks: ["Nuclear • Yes", "PJM • Yes"], stake: 25, payout: 82 },
  { kind: "contest", handle: "combopapi", when: "Aug 6, 2026", contest: "Basketball Daily Roster", place: "1st of 44", picks: ["Gilgeous-Alexander", "Jokić", "Tatum", "Booker", "Brunson"], stake: 5, payout: 250 },
  { kind: "market", handle: "linewatcher", when: "Aug 5, 2026", gameId: "okc-bos", result: "Thunder to win", selectionIds: ["okc-ml"], stake: 25, payout: 61 },
  { kind: "contest", handle: "pho_guy", when: "Aug 5, 2026", contest: "NBA 7-Day Survivor", place: "Survived day 7", stake: 2, payout: 120 },
  { kind: "market", handle: "northstar", when: "Aug 5, 2026", gameId: "sf-phi", result: "49ers to win", selectionIds: ["sf-ml"], stake: 15, payout: 42 },
  { kind: "contest", handle: "kai_btc", when: "Aug 5, 2026", contest: "Daily BTC", place: "2nd of 180", stake: 10, payout: 74 },
];

const WINNER_CARD_VISIBLE_PICKS = 6;

function WinnerPickChips({ picks, fallback }: { picks?: string[]; fallback: string }) {
  const allPicks = picks?.length ? picks : [fallback];
  const visiblePicks = allPicks.slice(0, WINNER_CARD_VISIBLE_PICKS);
  const hiddenCount = allPicks.length - visiblePicks.length;
  return <span className="winnerCard__picks">
    {visiblePicks.map((pick) => <em key={pick}>{pick}</em>)}
    {hiddenCount > 0 && <span className="winnerCard__pickOverflow">+{hiddenCount}</span>}
  </span>;
}

function WinnerCryptoChips({ windows }: { windows: CryptoWinnerWindow[] }) {
  const picks = windows.flatMap((window) => Object.entries(window.picks).map(([asset, direction]) =>
    `${asset.toUpperCase()} ${direction === "up" ? "▲" : "▼"} • ${window.label}`
  ));
  return <WinnerPickChips picks={picks} fallback="Crypto market" />;
}

function RecentWinners({ following, onToggleFollow, onOpenProfile, onViewLeaderboard, demoPhase }: { following: string[]; onToggleFollow: (handle: string) => void; onOpenProfile: (profile: Person) => void; onViewLeaderboard: () => void; demoPhase: number }) {
  const winners = RECENT_WINNERS.filter((winner) => {
    if (winner.kind !== "market") return true;
    const game = GAMES.find((item) => item.id === winner.gameId);
    const market = winner.marketId ? DETAIL_MARKETS.find((item) => item.id === winner.marketId) : undefined;
    if (market && !marketAvailable(market, demoPhase)) return false;
    return !game || (game.league === "NFL" ? demoPhase >= 4 : game.league === "NHL" ? demoPhase >= 8 : demoPhase >= 10);
  }).slice(0, 3);
  return (
    <section className="homeSection winnersSection" aria-labelledby="home-winners-title">
      <div className="recentWins__head recentWins__head--link" onClick={onViewLeaderboard}>
        <div>
          <span id="home-winners-title" role="heading" aria-level={2}>Recent winners</span>
        </div>
        <button type="button" className="sectionArrowLink" onClick={onViewLeaderboard}>View leaderboard <LibraryIcon name="ArrowRight" /></button>
      </div>
      <div className="winnersGrid">
        {winners.map((winner) => {
          const person = personFor(winner.handle);
          const isMarket = winner.kind === "market";
          const game = isMarket ? GAMES.find((item) => item.id === winner.gameId) : undefined;
          const market = isMarket && winner.marketId ? DETAIL_MARKETS.find((item) => item.id === winner.marketId) : undefined;
          const context = isMarket ? (game ? `${game.home.abbr} @ ${game.away.abbr}` : market?.topic ?? winner.result) : `${winner.contest} • Contest`;
          const detail = isMarket ? winner.result : winner.place;
          return (
            <article className="winnerCard" key={`${winner.handle}-${winner.when}`}>
              <div className="winnerCard__top">
                <button type="button" className="winnerCard__who" onClick={() => onOpenProfile(person)}>
                  <span className="winnerAvatar"><img src={person.avatar} alt="" /></span>
                  <span className="winnerCard__id"><strong>{person.name}</strong><small>@{person.handle} • {winner.when}</small></span>
                </button>
                <FollowButton handle={winner.handle} following={following.includes(winner.handle)} onToggle={onToggleFollow} size="sm" />
              </div>
              <div className="winnerCard__what"><strong>{context}</strong>{isMarket ? <WinnerPickChips picks={winner.picks} fallback={detail} /> : winner.picks ? <WinnerPickChips picks={winner.picks} fallback={detail} /> : <small>{detail}</small>}</div>
              <div className="winnerCard__foot">
                <span className="winnerCard__amount"><strong>${winner.payout}</strong><small>${winner.stake} → ${winner.payout}</small></span>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

type FeedEntry = { id: string; handle: string; when: string; selectionIds: string[]; stake: number; reactions: ReactionState[] };

const FOLLOW_FEED: FeedEntry[] = [
  { id: "feed-mahomes", handle: "fourthandlong", when: "8m ago", selectionIds: ["mahomes-275"], stake: 15, reactions: [{ emoji: "🔥", count: 6, mine: false }, { emoji: "💯", count: 2, mine: false }] },
  { id: "feed-hurts", handle: "bobcombos", when: "26m ago", selectionIds: ["kc-ml", "kc-over", "mahomes-275", "allen-50rush", "kelce-6rec"], stake: 20, reactions: [{ emoji: "🚀", count: 3, mine: false }] },
  { id: "feed-sga", handle: "combopapi", when: "41m ago", selectionIds: ["sga-30"], stake: 10, reactions: [{ emoji: "🔥", count: 9, mine: true }, { emoji: "😂", count: 1, mine: false }] },
  { id: "feed-jokic", handle: "linewatcher", when: "1h ago", selectionIds: ["jokic-10ast"], stake: 30, reactions: [{ emoji: "💯", count: 4, mine: false }] },
  { id: "feed-mcdavid", handle: "northstar", when: "2h ago", selectionIds: ["mcdavid-point"], stake: 12, reactions: [] },
  { id: "feed-kcml", handle: "kai_btc", when: "3h ago", selectionIds: ["mkt-btc-up", "mkt-eth-up", "mkt-sol-down"], stake: 50, reactions: [{ emoji: "💀", count: 2, mine: false }] },
];

function CommunityFeedEmpty({ onDiscoverPeople }: { onDiscoverPeople: () => void }) {
  return <div className="tailFadeEmpty"><strong>No community picks right now</strong><p>New entries will show up here as they&rsquo;re shared.</p><button type="button" className="secondaryButton" onClick={onDiscoverPeople}>Find people to follow</button></div>;
}

function CommunityPickCard({ entry, following, onToggleFollow, onOpenProfile, onCopySelections, selected, initialExpanded = false }: { entry: FeedEntry; following: boolean; onToggleFollow: (handle: string) => void; onOpenProfile: (profile: Person) => void; onCopySelections: (selections: Selection[]) => void; selected: Selection[]; initialExpanded?: boolean }) {
  const [expanded, setExpanded] = useState(initialExpanded);
  const person = personFor(entry.handle);
  const legs = entry.selectionIds.map((id) => BY_ID.get(id)).filter(Boolean) as Selection[];
  if (!legs.length) return null;
  const isParlay = legs.length > 1;
  const isTailed = legs.every((leg) => selected.some((item) => item.id === leg.id));
  const visibleLegs = expanded ? legs : legs.slice(0, 3);
  const hiddenCount = legs.length - visibleLegs.length;
  const copyAll = () => onCopySelections(legs.filter((leg) => !selected.some((item) => item.id === leg.id)));
  return (
    <article className="feedCard">
      <header className="feedCard__head">
        <button type="button" className="feedCard__who" onClick={() => onOpenProfile(person)}><span className="feedAvatar"><img src={person.avatar} alt="" /></span><span className="feedCard__id"><strong>{person.name}</strong><small>@{person.handle} • {entry.when}</small></span></button>
        <div className="feedCard__headActions">
          <FollowButton handle={entry.handle} following={following} onToggle={onToggleFollow} size="sm" />
          <SharePageMenu title={`${person.name}'s ${isParlay ? "parlay" : "pick"}`} className="feedShareMenu feedShareMenu--header" />
        </div>
      </header>
      <div className="feedEntry__legs">
        {visibleLegs.map((leg) => {
          const legGame = GAMES.find((item) => item.id === leg.gameId);
          return <div className="feedEntry" key={leg.id}>{legGame && <TeamChip team={legGame.home} size="sm" />}<div className="feedEntry__copy"><strong>{leg.detail}</strong><small>{legGame ? `${legGame.home.abbr} @ ${legGame.away.abbr}` : leg.group}</small></div><span className="feedEntry__pick"><span>{/^(over|under)\b/i.test(leg.label) ? `${leg.label} ${playerMetric(leg).label.toLowerCase().replace("yards", "yds")}` : leg.label}</span><strong>{formatMultiplier(leg.multiplier)}</strong></span></div>;
        })}
        {hiddenCount > 0 && <button type="button" className="feedEntry__more" aria-expanded={expanded} onClick={() => setExpanded(true)}>+{hiddenCount} more {hiddenCount === 1 ? "pick" : "picks"}</button>}
        {expanded && legs.length > 3 && <button type="button" className="feedEntry__more" onClick={() => setExpanded(false)}>Show less</button>}
      </div>
      <div className="feedCard__footer"><Reactions initial={entry.reactions} /><div className="feedCard__footActions"><button type="button" className={isTailed ? "feedCopyButton feedCopyButton--on" : "feedCopyButton"} aria-pressed={isTailed} aria-label={isTailed ? "Copied to slip" : `Copy to slip at ${formatMultiplier(multiplierFor(legs))}`} onClick={copyAll}><img src={isTailed ? "/assets/icons/Check.svg" : "/assets/icons/CopySimpleFill.svg"} alt="" aria-hidden="true" />{isTailed ? "Copied" : formatMultiplier(multiplierFor(legs))}</button></div></div>
    </article>
  );
}

function TailFadeFeed({ following, onToggleFollow, onOpenProfile, onCopySelections, selected, onDiscoverPeople }: { following: string[]; onToggleFollow: (handle: string) => void; onOpenProfile: (profile: Person) => void; onCopySelections: (selections: Selection[]) => void; selected: Selection[]; onDiscoverPeople: () => void }) {
  const entries = FOLLOW_FEED.slice(0, 4);
  return (
    <section className="homeSection tailFadeSection" aria-labelledby="home-tailfade-title">
      <div className="recentWins__head">
        <div>
          <span id="home-tailfade-title" role="heading" aria-level={2}>Community picks</span>
          <p>Live entries from across the community</p>
        </div>
      </div>
      {entries.length === 0 ? (
        <CommunityFeedEmpty onDiscoverPeople={onDiscoverPeople} />
      ) : (
        <div className="tailFadeList">
          {entries.map((entry) => <CommunityPickCard key={entry.id} entry={entry} following={following.includes(entry.handle)} onToggleFollow={onToggleFollow} onOpenProfile={onOpenProfile} onCopySelections={onCopySelections} selected={selected} />)}
        </div>
      )}
    </section>
  );
}

function SettingsProfileCard({ displayName, handle, avatar, saved, saveDisabled, onDisplayNameChange, onHandleChange, onSave }: { displayName: string; handle: string; avatar?: string; saved: boolean; saveDisabled: boolean; onDisplayNameChange: (value: string) => void; onHandleChange: (value: string) => void; onSave: () => void }) {
  const [handleDraft, setHandleDraft] = useState(handle);
  const [isEditingHandle, setIsEditingHandle] = useState(false);
  const normalizedHandle = handleDraft.trim().replace(/^@/, "");
  const handleIsValid = normalizedHandle.length >= 3;
  const handleHasChange = normalizedHandle !== handle;
  const saveHandle = () => {
    if (!handleIsValid || !handleHasChange) return;
    onHandleChange(normalizedHandle);
    setHandleDraft(normalizedHandle);
    setIsEditingHandle(false);
  };
  return (
    <div className="settingsProfileCard">
      <div className="settingsAvatar" aria-hidden="true">
        {avatar ? <img src={avatar} alt="" /> : <span className="settingsAvatar__fallback">G</span>}
      </div>
      <div className="settingsProfileFields">
        <label className="settingsField">
          <span>Display name <small>{displayName.length}/50</small></span>
          <input value={displayName} maxLength={50} onChange={(event) => onDisplayNameChange(event.target.value)} />
        </label>
        <div className="settingsField">
          <span>Unique handle</span>
          <div className={isEditingHandle ? "settingsHandleInput settingsHandleInput--inline settingsHandleInput--editing" : "settingsHandleInput settingsHandleInput--inline"}>
            <span>@</span>
            <input aria-label="Unique handle" value={handleDraft} maxLength={20} onFocus={() => setIsEditingHandle(true)} onChange={(event) => setHandleDraft(event.target.value.replace(/[^a-zA-Z0-9_]/g, ""))} />
            {isEditingHandle && handleIsValid && <span className="settingsHandleValid" aria-label="Handle available">✓</span>}
          </div>
          {handleHasChange && <div className="settingsHandleActions"><button type="button" className="settingsPrimaryButton" disabled={!handleIsValid} onClick={saveHandle}>Save handle</button><button type="button" className="settingsTertiaryButton" onClick={() => { setHandleDraft(handle); setIsEditingHandle(false); }}>Cancel</button></div>}
        </div>
        {(!saveDisabled || saved) && <div className="settingsSaveRow">
          <span className="settingsStatus" role="status">{saved ? "Changes saved" : ""}</span>
          {!saveDisabled && <button type="button" className="settingsPrimaryButton" onClick={onSave}>Save changes</button>}
        </div>}
      </div>
    </div>
  );
}

function SettingsConnectedAccountRow({ handle, connected, busy, onToggle }: { handle: string; connected: boolean; busy: boolean; onToggle: () => void }) {
  const icon = <span className="settingsRowIcon settingsRowIcon--x" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none"><path d="M13.9 10.47L21.35 2H19.59L13.12 9.35L7.96 2H2L9.81 13.12L2 22H3.76L10.59 14.25L16.04 22H22L13.9 10.47ZM11.48 13.22L10.69 12.11L4.39 3.3H7.11L12.19 10.41L12.98 11.52L19.59 20.76H16.87L11.48 13.22Z" fill="currentColor" /></svg></span>;
  if (connected) {
    return (
      <div className="settingsField">
        <span>Linked X account</span>
        <strong className="settingsStaticText">@{handle}</strong>
      </div>
    );
  }
  return (
    <div className="settingsPreferenceRow">
      {icon}
      <span className="settingsRowCopy"><strong>Claim your X handle</strong><small>Connect X to claim your handle and use your custom profile picture across Longshot.</small></span>
      <button type="button" className="settingsSecondaryButton" disabled={busy} onClick={onToggle}>{busy ? "Connecting…" : "Connect X"}</button>
    </div>
  );
}

// Push permission is one-way: once the browser prompt is declined it never
// shows again, and on iOS the API only exists once the app is installed to the
// Home Screen. Both dead ends need their own copy — a switch that silently
// snaps back reads as a bug.
//
// `standalone` is the real `window.matchMedia("(display-mode: standalone)")`
// signal. It decides where a blocked user has to go to undo it: an installed
// app has no browser UI, so the permission lives in OS settings instead.
type NotificationStatus = "default" | "granted" | "denied" | "install";

type NotificationDemoState = "default" | "granted" | "denied-browser" | "denied-app" | "install";

const NOTIFICATION_DEMO_STATES: Record<NotificationDemoState, { status: NotificationStatus; standalone: boolean; label: string; summary: string }> = {
  default: { status: "default", standalone: false, label: "Off — not asked yet", summary: "The switch triggers the browser permission prompt. You only get one shot at it." },
  granted: { status: "granted", standalone: false, label: "On", summary: "Permission is granted, so the switch genuinely controls the push subscription." },
  "denied-browser": { status: "denied", standalone: false, label: "Blocked — browser tab", summary: "Declined in a browser tab, so the site permission is undone from the browser's own settings." },
  "denied-app": { status: "denied", standalone: true, label: "Blocked — installed app", summary: "Declined inside the installed app. There is no browser UI here, so the fix lives in OS notification settings." },
  install: { status: "install", standalone: false, label: "iOS, not installed", summary: "iOS Safari has no push API until the app is on the Home Screen, so there is nothing to toggle yet." },
};

function SettingsNotificationRow({ status, standalone = false, onToggle }: { status: NotificationStatus; standalone?: boolean; onToggle: () => void }) {
  const enabled = status === "granted";
  const copy = status === "install"
    ? "Add Longshot to your Home Screen to turn on notifications."
    : status === "denied"
      ? standalone
        ? "Notifications are blocked. Turn them back on in your device settings."
        : "Notifications are blocked. Turn them back on in your browser settings."
      : enabled
        ? "Updates are sent to this device."
        : "Get entry, market, and account updates on this device.";
  return (
    <div className="settingsPreferenceRow">
      <span className="settingsRowIcon" style={{ WebkitMaskImage: "url(/assets/icons/Notification.svg)", maskImage: "url(/assets/icons/Notification.svg)" }} aria-hidden="true" />
      <span className="settingsRowCopy"><strong>Push notifications</strong><small>{copy}</small></span>
      {status === "install"
        ? <span className="settingsInstallHint"><img src="/assets/icons/ShareFat.svg" alt="" /><span>Share → Add to Home Screen</span></span>
        : <button type="button" role="switch" aria-checked={enabled} disabled={status === "denied"} className={enabled ? "settingsSwitch settingsSwitch--on" : "settingsSwitch"} onClick={onToggle}><span /></button>}
    </div>
  );
}

function SettingsAnonymousModeRow({ enabled, onToggle }: { enabled: boolean; onToggle: () => void }) {
  return (
    <div className="settingsPreferenceRow">
      <span className="settingsRowIcon settingsRowIcon--anonymous" aria-hidden="true"><LibraryIcon name="Detective" /></span>
      <span className="settingsRowCopy"><strong>Anonymous mode</strong><small>Hide your wallet address from the quoting party. Fees will double.</small></span>
      <button type="button" role="switch" aria-checked={enabled} className={enabled ? "settingsSwitch settingsSwitch--on" : "settingsSwitch"} onClick={onToggle}><span /></button>
    </div>
  );
}

function SettingsAccountField({ variant, copied = false, onCopy }: { variant: "email" | "address"; copied?: boolean; onCopy?: () => void }) {
  const isAddress = variant === "address";
  return (
    <div className="settingsField">
      <span>{isAddress ? "Wallet address" : "Email address"}</span>
      {isAddress ? <div className="settingsReadout settingsReadout--readonly">
        <strong>0x195e96dF49Dc9E57cc9d60Ef842f6933Aa065eD3</strong>
        <button type="button" className="settingsCopyButton" aria-label={copied ? "Wallet address copied" : "Copy wallet address"} onClick={onCopy}><img src={copied ? "/assets/icons/Check.svg" : "/assets/icons/CopySimple.svg"} alt="" /></button>
      </div> : <strong className="settingsStaticText">kia@longshot.xyz</strong>}
    </div>
  );
}

function SettingsHandleDialog({ value, onChange, onCancel, onSave }: { value: string; onChange: (value: string) => void; onCancel: () => void; onSave: () => void }) {
  return (
    <div className="settingsDialog" role="dialog" aria-modal="true" aria-labelledby="change-handle-title">
      <h2 id="change-handle-title">Change your handle</h2>
      <p>Your handle is how people find and mention you on Longshot.</p>
      <label className="settingsField"><span>Unique handle</span><div className="settingsHandleInput"><span>@</span><input autoFocus value={value} maxLength={20} onChange={(event) => onChange(event.target.value.replace(/[^a-zA-Z0-9_]/g, ""))} /></div><small className="settingsHelper">Use 3–20 letters, numbers, or underscores.</small></label>
      <div className="settingsDialogActions"><button type="button" className="settingsTertiaryButton" onClick={onCancel}>Cancel</button><button type="button" className="settingsPrimaryButton" disabled={value.trim().replace(/^@/, "").length < 3} onClick={onSave}>Save handle</button></div>
    </div>
  );
}

function SettingsPage({ xAccount, onConnectX, pushState, onPushState }: { xAccount: typeof LINKED_X_ACCOUNT | null; onConnectX: () => void; pushState: NotificationDemoState; onPushState: (state: NotificationDemoState) => void }) {
  const push = NOTIFICATION_DEMO_STATES[pushState];
  const [displayName, setDisplayName] = useState("gambloor");
  const [savedDisplayName, setSavedDisplayName] = useState("gambloor");
  const [handle, setHandle] = useState("gambloor");
  const [anonymousMode, setAnonymousMode] = useState(false);
  const [walletCopied, setWalletCopied] = useState(false);
  const [saved, setSaved] = useState(false);
  const dirty = displayName.trim() !== savedDisplayName;

  const saveProfile = () => {
    if (!dirty || !displayName.trim()) return;
    setSavedDisplayName(displayName.trim());
    setDisplayName(displayName.trim());
    setSaved(true);
    window.setTimeout(() => setSaved(false), 1800);
  };

  return (
    <div className="settingsContent">
      <h1 className="srOnly">Settings</h1>

      <section className="settingsSection" aria-labelledby="settings-profile-title">
        <div className="settingsSection__heading"><h2 id="settings-profile-title">Profile</h2></div>
        <SettingsProfileCard displayName={displayName} handle={handle} avatar={xAccount?.avatar} saved={saved} saveDisabled={!dirty || !displayName.trim()} onDisplayNameChange={(value) => { setDisplayName(value); setSaved(false); }} onHandleChange={setHandle} onSave={saveProfile} />
      </section>

      <section className="settingsSection" aria-labelledby="settings-notifications-title">
        <div className="settingsSection__heading"><h2 id="settings-notifications-title">Notifications</h2></div>
        <SettingsNotificationRow status={push.status} standalone={push.standalone} onToggle={() => onPushState(pushState === "granted" ? "default" : "granted")} />
      </section>

      <section className="settingsSection" aria-labelledby="settings-trading-title">
        <div className="settingsSection__heading"><h2 id="settings-trading-title">Trading</h2></div>
        <SettingsAnonymousModeRow enabled={anonymousMode} onToggle={() => setAnonymousMode((value) => !value)} />
      </section>

      <section className="settingsSection" aria-labelledby="settings-account-details-title">
        <div className="settingsSection__heading"><h2 id="settings-account-details-title">Account details</h2></div>
        <div className="settingsAccountFields">
          <SettingsAccountField variant="email" />
          <SettingsAccountField variant="address" copied={walletCopied} onCopy={() => {
            void navigator.clipboard?.writeText("0x195e96dF49Dc9E57cc9d60Ef842f6933Aa065eD3");
            setWalletCopied(true);
            window.setTimeout(() => setWalletCopied(false), 1800);
          }} />
          <SettingsConnectedAccountRow handle={xAccount?.handle ?? handle} connected={Boolean(xAccount)} busy={false} onToggle={onConnectX ?? (() => {})} />
        </div>
      </section>

    </div>
  );
}

// Account side panel — slides in from the right when the nav avatar is clicked.
// Ported from the depositmatch prototype (segmented Notifications/Account,
// balance + address cards, and a menu). Closes on scrim click or Escape.
function AccountAddressRow({ copied, onCopy }: { copied: boolean; onCopy: () => void }) {
  return (
    <button type="button" className="accountAddress" aria-label={copied ? "Address copied" : "Copy address"} onClick={onCopy}>
      <span className="accountAddress__copy-block"><small>My address</small><strong>0x14F2…A0b8</strong></span>
      <LibraryIcon name={copied ? "Check" : "Copy"} className="accountAddress__copy" />
    </button>
  );
}

function AccountReferralRow({ inviteCount, onOpen }: { inviteCount?: number; onOpen: () => void }) {
  return (
    <button type="button" className="accountRefer" onClick={onOpen} aria-label="Open Refer and Earn referral dashboard">
      {typeof inviteCount === "number" && inviteCount > 0 && <span className="accountRefer__badge">{inviteCount}</span>}
      <span className="accountRefer__copy"><strong>Refer &amp; Earn</strong><small>Earn 10% from friends, plus 2.5% from their referrals</small></span>
    </button>
  );
}

function AccountPanel({ tab, closing, avatar, showReferrals, inviteCount, onTab, onClose, onDismissed, onSettings, onPortfolio, onReferrals }: { tab: "notifications" | "account"; closing: boolean; avatar?: string; showReferrals: boolean; inviteCount?: number; onTab: (tab: "notifications" | "account") => void; onClose: () => void; onDismissed: () => void; onSettings: () => void; onPortfolio: () => void; onReferrals: () => void }) {
  const [addressCopied, setAddressCopied] = useState(false);
  const addressCopyTimer = useRef<number | undefined>(undefined);
  const accountAddress = "0x14F2d6B1C4E8A9F0b35D72c6E4109D5B7A19A0b8";

  useEffect(() => {
    const escape = (event: KeyboardEvent) => { if (event.key === "Escape") onClose(); };
    document.addEventListener("keydown", escape);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", escape); document.body.style.overflow = previousOverflow; window.clearTimeout(addressCopyTimer.current); };
  }, [onClose]);

  return (
    <div className={closing ? "accountOverlay accountOverlay--closing" : "accountOverlay"} role="presentation">
      <button type="button" className={closing ? "accountScrim accountScrim--closing" : "accountScrim"} aria-label="Close account panel" onClick={onClose} />
      <aside
        className={closing ? "accountPanel accountPanel--closing" : "accountPanel"}
        role="dialog"
        aria-modal="true"
        aria-label="Account and notifications"
        onAnimationEnd={(event) => {
          if (closing && event.currentTarget === event.target) onDismissed();
        }}
      >
        <div className={`accountSeg accountSeg--${tab}`}>
          <span className="accountSeg__thumb" aria-hidden="true" />
          <button type="button" className="accountSeg__tab accountSeg__tab--static" aria-disabled="true" tabIndex={-1}>Notifications</button>
          <button type="button" className={tab === "account" ? "accountSeg__tab is-active" : "accountSeg__tab"} onClick={() => onTab("account")}>Account</button>
        </div>

        {tab === "account" ? (
          <div className="accountBody">
            <button type="button" className="accountProfile accountProfile--button" onClick={onSettings} aria-label="Open settings">
              <span className={avatar ? "accountProfile__avatar" : "accountProfile__avatar accountProfile__avatar--fallback"}>{avatar ? <img src={avatar} alt="" /> : "G"}</span>
              <div className="accountProfile__id"><strong>gambloor</strong><small>@gambloor</small></div>
              <span className="accountProfile__edit" aria-hidden="true"><LibraryIcon name="PencilSimple" /></span>
            </button>

            <div className="accountBalance accountBalance--empty">
              <div className="accountBalance__top"><span>Total balance</span><strong>$0.00 <em>USDC</em></strong></div>
              <div className="accountBalance__actions accountBalance__actions--single">
                <button type="button" className="accountWalletBtn accountWalletBtn--deposit">
                  <img src="/portfolio/assets/figma/coins.svg" alt="" aria-hidden="true" />
                  Claim my deposit match
                </button>
              </div>
            </div>

            <AccountAddressRow
              copied={addressCopied}
              onCopy={async () => {
                try {
                  await navigator.clipboard.writeText(accountAddress);
                } catch {
                  // Keep the visual confirmation available in preview environments without clipboard access.
                }
                setAddressCopied(true);
                window.clearTimeout(addressCopyTimer.current);
                addressCopyTimer.current = window.setTimeout(() => setAddressCopied(false), 2600);
              }}
            />

            {showReferrals && <AccountReferralRow inviteCount={inviteCount} onOpen={onReferrals} />}

            <div className="accountMenu">
              <button type="button" className="accountMenu__item" onClick={onPortfolio}><span className="accountMenu__icon" style={{ WebkitMaskImage: "url(/assets/icons/TrendUp.svg)", maskImage: "url(/assets/icons/TrendUp.svg)" }} aria-hidden="true" />Portfolio</button>
              <button type="button" className="accountMenu__item" onClick={onSettings}><span className="accountMenu__icon" style={{ WebkitMaskImage: "url(/assets/icons/Gear.svg)", maskImage: "url(/assets/icons/Gear.svg)" }} aria-hidden="true" />Settings</button>
              <button type="button" className="accountMenu__item accountMenu__item--danger"><span className="accountMenu__icon" style={{ WebkitMaskImage: "url(/assets/icons/SignOut.svg)", maskImage: "url(/assets/icons/SignOut.svg)" }} aria-hidden="true" />Log out</button>
            </div>
          </div>
        ) : (
          <div className="accountBody">
            <div className="accountNotifs">
              <article className="accountNotif">
                <div className="accountNotif__body"><strong>Credits added</strong><p>We&rsquo;ve added <b>10 credits</b> to your wallet.</p></div>
                <span className="accountNotif__time">3d</span>
              </article>
              <article className="accountNotif">
                <div className="accountNotif__body"><strong>Credits expiring soon</strong><p>Use your credits on Markets. Credits expire 14 days after they are added.</p></div>
                <span className="accountNotif__time">12m</span>
              </article>
            </div>
          </div>
        )}
      </aside>
      {addressCopied && <div className="accountCopyToast" role="status">Link copied</div>}
    </div>
  );
}

function HomeFeaturedContests({ onOpenContests }: { onOpenContests: () => void }) {
  return (
    <section className="homeSection" aria-labelledby="home-contests-title">
      <button type="button" className="homeSection__head homeSection__head--link" onClick={onOpenContests}>
        <span id="home-contests-title" role="heading" aria-level={2}>Featured contests</span>
        <span className="sectionArrowLink">More contests <LibraryIcon name="ArrowRight" /></span>
      </button>
      <ContestFeaturedCards featuredSet="core" showActions={false} />
    </section>
  );
}

function HomeDepositOffer() {
  return (
    <section className="deposit-offer" aria-label="Deposit match">
      <div className="deposit-offer__content">
        <div className="deposit-offer__coin" aria-hidden="true"><iframe src="/reference/deposit-match/coin-hero.html?mode=single&surface=base&v=20260801-normalized-surface-1" title="" tabIndex={-1} loading="eager" /></div>
        <div className="deposit-offer__copy"><h2>Get a 100% deposit match</h2><p>Get up to 10 bonus credits with your next deposit.</p></div>
      </div>
      <div className="deposit-offer__actions"><button className="deposit-offer__primary" type="button">Claim my deposit match</button></div>
    </section>
  );
}

function HomeReferralBanner() {
  const [copied, setCopied] = useState(false);
  return (
    <section className="refer-banner" aria-label="Refer and Earn">
      <div className="refer-banner__art" aria-hidden="true"><iframe src="/reference/referrals/hero-envelope-art.html" title="" tabIndex={-1} loading="eager" /></div>
      <div className="refer-banner__copy-block"><h2 className="refer-banner__title">Refer &amp; Earn</h2><p className="refer-banner__body">Earn 10% of fees from your referrals, plus 2.5% from the people they refer.</p></div>
      <button className="refer-banner__cta" type="button" onClick={async () => { await navigator.clipboard.writeText("longshot.xyz/r/abcdefg"); setCopied(true); window.setTimeout(() => setCopied(false), 1600); }}>
        <span>{copied ? "Copied" : "longshot.xyz/r/abcdefg"}</span><span className="refer-banner__copy" aria-hidden="true" />
      </button>
    </section>
  );
}

type HomeLeaderboardCondition = "pnl" | "combo";
type HomeLeaderboardRowData = {
  rank: string;
  name: string;
  cells: readonly [string, string, string];
};

const HOME_LEADERBOARD_CONDITIONS: Record<HomeLeaderboardCondition, {
  desktopSubtitle: string;
  mobileSubtitle: string;
  columns: readonly [string, string, string];
  rows: readonly HomeLeaderboardRowData[];
}> = {
  pnl: {
    desktopSubtitle: "Top 10 prediction market PnL split an additional $5,000",
    mobileSubtitle: "Top 10 weekly PnLs split an extra $5,000",
    columns: ["Entry count", "Weekly PnL", "Projected winnings"],
    rows: [
      { rank: "01", name: "Username_123", cells: ["44", "+$4,823", "$2,500"] },
      { rank: "02", name: "Username_123", cells: ["41", "+$4,102", "$1,500"] },
      { rank: "03", name: "Username_123", cells: ["44", "+$3,847", "$500"] },
      { rank: "04", name: "Username_123", cells: ["38", "+$3,290", "$100"] },
      { rank: "05", name: "Username_123", cells: ["36", "+$2,976", "$100"] },
    ],
  },
  combo: {
    desktopSubtitle: "Land a winning combo. The 10 highest multipliers share an additional $5,000.",
    mobileSubtitle: "Top 10 multipliers split an extra $5,000",
    columns: ["Combo legs", "Multiplier", "Projected prize"],
    rows: [
      { rank: "01", name: "Username_123", cells: ["8", "456.23x", "$2,500"] },
      { rank: "02", name: "Username_123", cells: ["6", "410.23x", "$1,500"] },
      { rank: "03", name: "Username_123", cells: ["6", "312.13x", "$500"] },
      { rank: "04", name: "Username_123", cells: ["7", "287.45x", "$100"] },
      { rank: "05", name: "Username_123", cells: ["5", "264.81x", "$100"] },
    ],
  },
};

function HomeLeaderboardRow({ leader, index }: { leader: HomeLeaderboardRowData; index: number }) {
  return <div className="lb-row"><div className="lb-row__left"><span className="lb-row__rank">{leader.rank}</span><div className="lb-row__identity"><span className="leaderboardAvatar"><img src={PROFILE_AVATARS[index % PROFILE_AVATARS.length]} alt="" /></span><span className="lb-row__name">{leader.name}</span></div></div><div className="lb-row__right">{leader.cells.map((cell, cellIndex) => <span className="lb-row__cell" key={`${leader.rank}-${cellIndex}`}>{cell}</span>)}</div></div>;
}

function HomeLeaderboardModule() {
  const [condition, setCondition] = useState<HomeLeaderboardCondition>("pnl");
  const dataset = HOME_LEADERBOARD_CONDITIONS[condition];
  return (
    <section className="home-lb home-lb--tabbed" aria-label="Weekly leaderboard contest">
      <div className="home-lb__head home-lb__head--tabbed">
        <div className="home-lb__titles"><p className="home-lb__title"><span className="home-lb__title-desktop">Weekly leaderboard contest</span><span className="home-lb__title-mobile">Leaderboard contest</span></p><p className="home-lb__subtitle"><span className="home-lb__subtitle-desktop">{dataset.desktopSubtitle}</span><span className="home-lb__subtitle-mobile">{dataset.mobileSubtitle}</span></p></div>
        <div className="contest-tabs" data-active={condition} role="tablist" aria-label="Leaderboard contest type">
          {(["pnl", "combo"] as const).map((item) => <button className="contest-tab" type="button" role="tab" aria-selected={condition === item} key={item} onClick={() => setCondition(item)}><span className="contest-tab__short">{item === "pnl" ? "PnL" : "Combo"}</span><span className="contest-tab__long">{item === "pnl" ? "Highest weekly PnL" : "Highest weekly combo"}</span></button>)}
        </div>
        <button type="button" className="home-lb__link" aria-label="Open full weekly leaderboard"><span>Full leaderboard</span><LibraryIcon name="ArrowRight" className="link-arrow" /></button>
      </div>
      <div className="home-lb__table home-lb__table--reveal" key={condition} role="tabpanel" aria-label={`${condition === "pnl" ? "PnL" : "Combo multiplier"} leaderboard`}>
        <div className="lb-toolbar lb-toolbar--preview"><span className="lb-cols__cell lb-cols__cell--rank">Rank</span><div className="lb-toolbar__spacer" /><div className="lb-cols">{dataset.columns.map((column) => <span className="lb-cols__cell" key={column}>{column}</span>)}</div></div>
        <div className="lb-rows">{dataset.rows.map((leader, index) => <Fragment key={`${condition}-${leader.rank}-${index}`}><HomeLeaderboardRow leader={leader} index={index} />{index < dataset.rows.length - 1 && <hr className="lb-divider" />}</Fragment>)}</div>
      </div>
    </section>
  );
}

function HomeLeaderboard() {
  return <HomeLeaderboardModule />;
}

function HomeMarketsFeature({ onOpenCrypto, onOpenMarket, demoPhase }: { onOpenCrypto: () => void; onOpenMarket: (id: string) => void; demoPhase: number }) {
  const hasFeaturedMarketRail = demoPhase >= 3;
  return <section className="homeSection homeMarketsFeature" aria-label="Featured markets"><div className={hasFeaturedMarketRail ? "marketFeatureSplit" : "marketFeatureSplit marketFeatureSplit--cryptoOnly"}><div className="homeCrypto"><CryptoModule onExplore={onOpenCrypto} onPick={onOpenCrypto} /></div>{hasFeaturedMarketRail && <FeaturedMarketRail onOpenMarket={onOpenMarket} demoPhase={demoPhase} />}</div></section>;
}

function HomeOverview({
  isLoggedOut,
  following,
  onToggleFollow,
  onOpenProfile,
  onDiscoverPeople,
  onOpenActivity,
  onOpenContests,
  onOpenMarkets,
  onOpenCrypto,
  onOpenSports,
  onOpenMarket,
  onOpenSportsGame,
  onAddPrebuilt,
  onSelect,
  onCopySelections,
  selected,
  demoPhase,
}: {
  isLoggedOut: boolean;
  following: string[];
  onToggleFollow: (handle: string) => void;
  onOpenProfile: (profile: Person) => void;
  onDiscoverPeople: () => void;
  onOpenActivity: () => void;
  onOpenContests: () => void;
  onOpenMarkets: () => void;
  onOpenCrypto: () => void;
  onOpenSports: () => void;
  onOpenMarket: (id: string) => void;
  onOpenSportsGame: (id: string) => void;
  onAddPrebuilt: (prebuilt: Prebuilt) => void;
  onSelect: (selection: Selection) => void;
  onCopySelections: (selections: Selection[]) => void;
  selected: Selection[];
  demoPhase: number;
}) {
  return (
    <div className="homeOverview">
      {!isLoggedOut && demoPhase >= 15 && <PickBackUpSection onOpenActivity={onOpenActivity} onOpenContests={onOpenContests} onOpenCrypto={onOpenCrypto} onOpenSportsGame={onOpenSportsGame} onSelect={onSelect} selected={selected} />}

      {demoPhase >= 5 && <HomeFeaturedContests onOpenContests={onOpenContests} />}

      {demoPhase >= 5 && <SportsLeaguePreview league="NFL" surface="home" onOpenLeague={() => onOpenSports()} onOpenGame={onOpenSportsGame} onAddPrebuilt={onAddPrebuilt} onSelect={onSelect} selected={selected} />}

      {demoPhase >= 14 && <PopularPlayers games={GAMES.filter((game) => game.league === "NFL")} slip={selected} reasonFor={() => ""} onSelect={onSelect} onViewAll={() => onOpenSports()} surface="home" />}

      {demoPhase >= 9 ? (
        <RecentWinners following={following} onToggleFollow={onToggleFollow} onOpenProfile={onOpenProfile} onViewLeaderboard={onOpenContests} demoPhase={demoPhase} />
      ) : demoPhase >= 6 ? (
        <RecentSportsWins games={GAMES.filter((game) => game.league === "NFL")} mixedCategories />
      ) : null}

      {demoPhase >= 5 && <HomeDepositOffer />}

      {demoPhase >= 10 && <SportsLeaguePreview league="NBA" surface="home" onOpenLeague={() => onOpenSports()} onOpenGame={onOpenSportsGame} onAddPrebuilt={onAddPrebuilt} onSelect={onSelect} selected={selected} />}

      {demoPhase >= 9 && <TailFadeFeed following={following} onToggleFollow={onToggleFollow} onOpenProfile={onOpenProfile} onCopySelections={onCopySelections} selected={selected} onDiscoverPeople={onDiscoverPeople} />}

      {demoPhase >= 5 && <HomeMarketsFeature onOpenCrypto={onOpenCrypto} onOpenMarket={onOpenMarket} demoPhase={demoPhase} />}

      {!isLoggedOut && demoPhase >= 5 && <HomeReferralBanner />}

      {demoPhase >= 5 && <HomeLeaderboard />}

      {demoPhase >= 8 && <SportsLeaguePreview league="NHL" surface="home" onOpenLeague={() => onOpenSports()} onOpenGame={onOpenSportsGame} onAddPrebuilt={onAddPrebuilt} onSelect={onSelect} selected={selected} />}
    </div>
  );
}

function AssetChip({ asset, size = "md" }: { asset: (typeof CRYPTO_ASSETS)[number]; size?: "sm" | "md" }) {
  return <span className={`assetChip assetChip--${size}`} style={{ backgroundColor: asset.color }} aria-label={asset.name}>{asset.symbol}</span>;
}

function SportsLeaguePreview({ league, surface = "markets", games = GAMES, featuredPrebuilt, onOpenLeague, onOpenGame, onAddPrebuilt, onSelect, selected = [] }: { league: LeagueId; surface?: "home" | "markets"; games?: Game[]; featuredPrebuilt?: Prebuilt | null; onOpenLeague: (league: LeagueId) => void; onOpenGame: (id: string) => void; onAddPrebuilt: (prebuilt: Prebuilt) => void; onSelect?: (selection: Selection) => void; selected?: Selection[] }) {
  const featuredGames = gamesByStart(games.filter((game) => game.league === league)).slice(0, 2);
  const parlay = featuredPrebuilt === undefined ? PREBUILTS[league]?.[0] : featuredPrebuilt;
  const gridClassName = [
    "homeSportsGrid",
    !parlay && "homeSportsGrid--no-parlay",
    featuredGames.length === 1 && "homeSportsGrid--single-matchup",
  ].filter(Boolean).join(" ");
  const matchupRailClassName = featuredGames.length === 1 ? "homeMatchupRail homeMatchupRail--single" : "homeMatchupRail";
  return (
    <section className={surface === "home" ? "homeSection homeSports" : "sportsBreadthSection homeSports"} aria-labelledby={`featured-${league.toLowerCase()}-title`}>
      <button type="button" className="homeSection__head homeSection__head--link" onClick={() => onOpenLeague(league)}>
        <span id={`featured-${league.toLowerCase()}-title`} role="heading" aria-level={2}>{league}</span>
        <span className="sectionArrowLink">More {league} <LibraryIcon name="ArrowRight" /></span>
      </button>
      <div className={gridClassName}>
        {parlay && <HomeComboCard prebuilt={parlay} selected={selected} onAdd={onAddPrebuilt} showTopMultiplier={featuredGames.length === 1} />}
        <div className={matchupRailClassName} aria-label={`${league} matchups`}>
          {featuredGames.map((game) => <HomeMatchupCard key={game.id} game={game} onOpenGame={onOpenGame} onSelect={onSelect} selected={selected} />)}
        </div>
      </div>
    </section>
  );
}

function HomeMatchupCard({ game, onOpenGame, onSelect, selected = [] }: { game: Game; onOpenGame: (id: string) => void; onSelect?: (selection: Selection) => void; selected?: Selection[] }) {
  const winners = homeFirstMoneylines(game);
  return (
    <article className="homeMatchupCard" role="link" tabIndex={0} onClick={(event) => { if (!(event.target as HTMLElement).closest("button")) onOpenGame(game.id); }} onKeyDown={(event) => { if (event.target === event.currentTarget && (event.key === "Enter" || event.key === " ")) { event.preventDefault(); onOpenGame(game.id); } }}>
      <div className="homeMatchupCard__teams">
        <div><TeamChip team={game.home} size="md" /><span><strong>{game.home.city}</strong><small>{game.home.record}</small></span></div>
        <div className="homeMatchupCard__time"><strong>{game.time.replace(" CT", "")}</strong><small>{shortDay(game.day)}</small><em><CoverageMeta coverage={game.coverage} /></em></div>
        <div><span><strong>{game.away.city}</strong><small>{game.away.record}</small></span><TeamChip team={game.away} size="md" /></div>
      </div>
      <div className="homeMatchupCard__actions">
        {winners.map((selection) => <button key={selection.id} type="button" aria-pressed={selected.some((item) => item.id === selection.id)} onClick={(event) => { event.stopPropagation(); if (onSelect) onSelect(selection); else onOpenGame(game.id); }}><span>{selection.label}</span><strong>{formatMultiplier(selection.multiplier)}</strong></button>)}
      </div>
    </article>
  );
}

function MixedMarketCard({ market, onOpenMarket, onOpenSportsGame }: { market: MixedMarket; onOpenMarket: (id: string) => void; onOpenSportsGame: (id: string) => void }) {
  return <button className="mixedMarketRow" onClick={() => market.id === "sports-kc-buf" ? onOpenSportsGame("kc-buf") : onOpenMarket(market.id)}>
    <span className="featuredMarketCard__top">
      <span className={market.image ? "featuredMarketCard__visual featuredMarketCard__visual--image" : "featuredMarketCard__visual"}>{market.image ? <img src={market.image} alt="" loading="lazy" /> : <TopicIcon topic={market.topic} />}</span>
      <span className="featuredMarketCard__category"><TopicIcon topic={market.topic} />{market.topic}</span>
    </span>
    <span className="mixedMarketCopy"><strong>{market.title}</strong><small>{market.meta}</small></span>
    {market.selectionChips ? <span className="mixedMarketSelectionChips">
      {market.selectionChips.map((label) => <span key={label}>{label}</span>)}
      {market.remainingSelections ? <small>+{market.remainingSelections} more</small> : null}
    </span> : <span className="mixedMarketOptions"><span><strong>{market.left.label}</strong><small>{market.left.odds}</small></span><span><strong>{market.right.label}</strong><small>{market.right.odds}</small></span></span>}
  </button>;
}

function AllMarketsLobby({ demoPhase, phaseFiveMentionState, onOpenCrypto, onOpenSportsLeague, onOpenMarket, onOpenSportsGame, onAddPrebuilt }: { demoPhase: number; phaseFiveMentionState: PhaseFiveMentionState; onOpenCrypto: () => void; onOpenSportsLeague: (league: LeagueId) => void; onOpenMarket: (id: string, prefill?: { contractId: string; side: TradeSide }) => void; onOpenSportsGame: (id: string) => void; onAddPrebuilt: (prebuilt: Prebuilt) => void }) {
  const launchedLeagues = LEAGUES.filter((league) => league === "NFL" ? demoPhase >= 4 : league === "NHL" ? demoPhase >= 8 : demoPhase >= 10);
  const mentionMarketCount = PHASE_FIVE_MENTION_STATES.find((state) => state.id === phaseFiveMentionState)?.count ?? 0;
  // Use the same inventory and phase gate as the Mentions lobby. Phase 3 ships
  // multi-term earnings calls only; standalone and count-threshold markets do
  // not enter discovery until their Phase 11 expansion.
  const availableMentionMarkets = demoPhase >= 3 ? DETAIL_MARKETS.filter((market) => market.category === "Mention" && marketAvailable(market, demoPhase)).slice(0, mentionMarketCount) : [];
  const railMentionMarkets = availableMentionMarkets.slice(0, 2);
  const overflowMentionMarkets = availableMentionMarkets.slice(2);
  const launchedMixedMarkets = MIXED_MARKETS.filter((market) => {
    if (market.category === "Mention") return false;
    if (demoPhase < 11) return false;
    return market.category !== "Sports" || demoPhase >= 4;
  });
  return (
    <>
      <div className="sportsLeagueSections" aria-label="Sports markets by league">
        {launchedLeagues.map((league) => <SportsLeaguePreview key={league} league={league} onOpenLeague={onOpenSportsLeague} onOpenGame={onOpenSportsGame} onAddPrebuilt={onAddPrebuilt} />)}
      </div>

      <section className={railMentionMarkets.length > 0 ? "breadthHero breadthHero--withMentions" : "breadthHero breadthHero--cryptoOnly"} aria-label="Featured markets">
        <div className="breadthHero__crypto">
          <CryptoModule onExplore={onOpenCrypto} onPick={onOpenCrypto} />
        </div>
        {railMentionMarkets.length > 0 && <aside className={railMentionMarkets.length === 1 ? "liveMentionRail liveMentionRail--one" : "liveMentionRail liveMentionRail--two"} aria-label="Mention markets">
          {railMentionMarkets.map((market) => <MentionMarketCard key={market.id} market={market} onOpen={() => onOpenMarket(market.id)} onPick={(contractId) => onOpenMarket(market.id, { contractId, side: "yes" })} />)}
        </aside>}
      </section>

      {demoPhase >= 6 && <RecentSportsWins games={GAMES.filter((game) => launchedLeagues.includes(game.league))} mixedCategories />}

      {overflowMentionMarkets.length > 0 && <section className="mixedMarketSection mixedMarketSection--mentionOverflow" aria-labelledby="more-mentions-title">
        <div className="marketListHead"><div><h2 id="more-mentions-title">More mention markets</h2><p>Predict what companies will say on upcoming earnings calls.</p></div></div>
        <div className="collectionGrid">{overflowMentionMarkets.map((market) => <MentionMarketCard key={market.id} market={market} onOpen={() => onOpenMarket(market.id)} onPick={(contractId) => onOpenMarket(market.id, { contractId, side: "yes" })} />)}</div>
      </section>}

      {demoPhase >= 14 && <PopularPlayers games={GAMES.filter((game) => launchedLeagues.includes(game.league))} slip={[]} reasonFor={() => ""} onSelect={(selection) => { const game = GAMES.find((item) => item.selections.concat(item.props).some((option) => option.id === selection.id)); if (game) onOpenSportsGame(game.id); }} onViewAll={() => onOpenSportsLeague(launchedLeagues[0])} surface="markets" />}

      {launchedMixedMarkets.length > 0 && <section className="mixedMarketSection" aria-labelledby="browse-markets-title">
        <div className="marketListHead"><div><h2 id="browse-markets-title">Browse markets</h2></div></div>
        <div className="mixedMarketRows">
          {launchedMixedMarkets.map((market) => <MixedMarketCard key={market.id} market={market} onOpenMarket={onOpenMarket} onOpenSportsGame={onOpenSportsGame} />)}
        </div>
      </section>}
    </>
  );
}

function CryptoMarketsLobby({ selected, onSelect, onOpenMarket }: { selected: string | null; onSelect: (id: string) => void; onOpenMarket: (id: string) => void }) {
  return (
    <>
      <LobbyIntro id="crypto-markets-title" title="Crypto markets" description="Choose a coin, then pick up or down." />
      <section className="breadthHero" aria-label="Featured crypto and prediction markets">
        <div className="breadthHero__crypto">
          <CryptoModule onExplore={() => onOpenMarket("crypto-btc-targets")} onPick={({ assetId, direction }: { assetId: string; direction: "up" | "down" }) => onSelect(`${assetId}-${direction}`)} />
        </div>
        <FeaturedMarketRail onOpenMarket={onOpenMarket} />
      </section>
      <div className="marketListHead"><div><h2>Markets by asset</h2><p>Short-term and price-target markets.</p></div></div>
      <section className="cryptoMarketGrid" aria-label="Crypto market cards">
        {CRYPTO_ASSETS.map((asset) => (
          <article className="cryptoMarketCard" key={asset.id}>
            <header>
              <div><AssetChip asset={asset} /><span><strong>{asset.name}</strong><small>{asset.symbol}</small></span></div>
              <span className="cryptoMarketPrice"><strong>{asset.price}</strong><small>{asset.change} today</small></span>
            </header>
            <div className="cryptoWindow"><span>Current window</span><strong>Next 5 minutes</strong><small>Locks in 3:42</small></div>
            <div className="cryptoDirectionGrid">
              <button className={`cryptoDirectionButton cryptoDirectionButton--up ${selected === `${asset.id}-up` ? "cryptoDirectionButton--selected" : ""}`} aria-pressed={selected === `${asset.id}-up`} onClick={() => onSelect(`${asset.id}-up`)}><span>Price up</span><strong>{formatMultiplier(asset.up)}</strong></button>
              <button className={`cryptoDirectionButton cryptoDirectionButton--down ${selected === `${asset.id}-down` ? "cryptoDirectionButton--selected" : ""}`} aria-pressed={selected === `${asset.id}-down`} onClick={() => onSelect(`${asset.id}-down`)}><span>Price down</span><strong>{formatMultiplier(asset.down)}</strong></button>
            </div>
            <div className="cryptoWindows"><span>5 min</span><span>10 min</span><span>15 min</span><span>30 min</span></div>
            <button className="cryptoMarketOpen" onClick={() => onOpenMarket(asset.id === "btc" ? "crypto-btc-targets" : asset.id === "eth" ? "crypto-eth-price" : "crypto-sol-price")}>View market <LibraryIcon name="ArrowRight" /></button>
          </article>
        ))}
      </section>
      <section className="mixedMarketSection" aria-labelledby="more-crypto-title">
        <div className="marketListHead"><div><h2 id="more-crypto-title">More crypto markets</h2><p>Price targets beyond the next few minutes.</p></div></div>
        <div className="mixedMarketRows">
          {MIXED_MARKETS.filter((market) => market.category === "Crypto").map((market) => (
            <button className="mixedMarketRow" key={market.id} onClick={() => onOpenMarket(market.id)}>
              <span className="featuredMarketCard__top">
                <span className={market.image ? "featuredMarketCard__visual featuredMarketCard__visual--image" : "featuredMarketCard__visual"}>{market.image ? <img src={market.image} alt="" loading="lazy" /> : <TopicIcon topic={market.topic} />}</span>
                <span className="featuredMarketCard__category"><TopicIcon topic={market.topic} />{market.topic}</span>
              </span>
              <span className="mixedMarketCopy"><strong>{market.title}</strong><small>{market.meta}</small></span>
              <span className="mixedMarketOptions"><span><strong>{market.left.label}</strong><small>{market.left.odds}</small></span><span><strong>{market.right.label}</strong><small>{market.right.odds}</small></span></span>
            </button>
          ))}
        </div>
      </section>
    </>
  );
}

function DetailIdentity({ market }: { market: DetailMarket }) {
  if (market.image) {
    return <img className="detailIdentity detailIdentity--image" src={market.image.src} alt={market.image.alt} loading="lazy" />;
  }
  if (market.identity) {
    if (market.identity.logo) {
      return <span className="detailIdentity detailIdentity--logo" style={{ backgroundColor: market.identity.color }}><img src={market.identity.logo} alt={market.identity.name} loading="lazy" onError={(event) => { const fallback = event.currentTarget.nextElementSibling; event.currentTarget.remove(); fallback?.removeAttribute("hidden"); }} /><span className="detailIdentity__fallback" hidden>{market.identity.symbol}</span></span>;
    }
    return <span className="detailIdentity" style={{ backgroundColor: market.identity.color }}>{market.identity.symbol}</span>;
  }
  return <span className={`detailIdentity detailIdentity--${market.category.toLowerCase()}`}>{market.category === "Mention" ? "“”" : "•••"}</span>;
}

// Collection rows identify the event being tracked; the full prediction prompt
// belongs to the detail page, where the terms and resolution rules are visible.
function mentionEventLabel(market: DetailMarket) {
  const earningsCall = market.topic.match(/^(.+?)(?:\s+Q\d\s+\d{4})?\s+earnings call$/i);
  return earningsCall ? `${earningsCall[1]} earnings call` : market.topic;
}

/** Only the part of the topic the title drops — the quarter. Printing the whole
    topic under the title repeats the company and "earnings call" verbatim. */
function mentionEventQualifier(market: DetailMarket) {
  const earningsCall = market.topic.match(/^(.+?)(\s+Q\d\s+\d{4})?\s+earnings call$/i);
  return earningsCall?.[2]?.trim() ?? "";
}

function MentionMarketCard({ market, onOpen, onPick = () => {} }: { market: DetailMarket; onOpen: () => void; onPick?: (contractId: string) => void }) {
  const optionsRef = useRef<HTMLDivElement | null>(null);
  const [visibleCount, setVisibleCount] = useState(market.contracts.length);

  // Chip widths vary with the term ("PJM" against "Crane Clean Energy Center"),
  // so a fixed slice cannot promise two rows at every card width. Trim what is
  // actually rendered, one chip at a time, until it fits. Measuring the full
  // set once and predicting the cut was wrong at load: the first measurement
  // runs on fallback metrics, and the webfont swap widens every chip after it.
  // Safety net only, and shrink-only so it always terminates. The prediction
  // below is what picks the count; this catches the case where adding the
  // "+N more" control is what tips the last row over.
  useLayoutEffect(() => {
    const container = optionsRef.current;
    if (!container) return;
    const shown = Array.from(container.children).filter((child) => !(child as HTMLElement).hasAttribute("hidden")) as HTMLElement[];
    if (shown.length === 0) return;
    if (new Set(shown.map((child) => child.offsetTop)).size > 2 && visibleCount > 1) setVisibleCount(visibleCount - 1);
  });

  // Predict the count from the full set laid out at the current width, and
  // redo it whenever that changes. Measuring once on mount is not enough: the
  // first pass runs on fallback font metrics and the webfont swap widens every
  // chip afterwards.
  useEffect(() => {
    const container = optionsRef.current;
    if (!container) return undefined;
    const reset = () => {
      const chips = Array.from(container.querySelectorAll<HTMLElement>(".mentionCollectionCard__option"));
      if (chips.length === 0) return;
      // Lay the full set out to read its natural wrap, using an inline display
      // to out-rank the `hidden` attribute. Removing the attribute instead
      // desyncs React: it diffs against its own previous render, so chips it
      // still believes hidden never get the attribute back and stay visible.
      chips.forEach((chip) => { chip.style.display = "inline-flex"; });
      const tops = chips.map((chip) => chip.offsetTop);
      chips.forEach((chip) => { chip.style.display = ""; });
      const rows = Array.from(new Set(tops)).sort((a, b) => a - b);
      setVisibleCount(rows.length <= 2 ? chips.length : tops.filter((top) => top < rows[2]).length);
    };
    reset();
    document.fonts?.ready.then(reset).catch(() => {});
    if (typeof ResizeObserver === "undefined") return undefined;
    // Width only. Re-opening the set changes the container's height, and an
    // unguarded observer would re-fire on that forever — a ResizeObserver loop
    // pegs the main thread, and clicks stop landing.
    let lastWidth = Math.round(container.getBoundingClientRect().width);
    const observer = new ResizeObserver((entries) => {
      const width = Math.round(entries[0]?.contentRect.width ?? 0);
      if (width === lastWidth) return;
      lastWidth = width;
      reset();
    });
    observer.observe(container);
    return () => observer.disconnect();
  }, [market.contracts.length]);

  const overflowCount = market.contracts.length - visibleCount;
  return (
    <article className="mentionCollectionCard">
      <button type="button" className="mentionCollectionCard__open" onClick={onOpen}>
        <span className="mentionCollectionCard__top">
          <DetailIdentity market={market} />
          <span className="marketTopicTag"><TopicIcon topic={market.tag ?? market.topic} /><span>{market.tag ?? market.topic}</span></span>
        </span>
        <span className="mentionCollectionCard__copy"><strong>{mentionEventLabel(market)}</strong><small>{[mentionEventQualifier(market), market.closes].filter(Boolean).join(" • ")}</small></span>
      </button>
      <div className="mentionCollectionCard__options" ref={optionsRef}>
        {market.contracts.map((contract, index) => (
          <button type="button" className="mentionCollectionCard__option" hidden={index >= visibleCount} key={contract.id} onClick={() => onPick(contract.id)}>
            {contract.label.split(/\s+(or)\s+/i).map((part, partIndex) => <span className={part.toLowerCase() === "or" ? "mentionCollectionCard__or" : undefined} key={`${contract.id}-${partIndex}`}>{part}</span>)}
          </button>
        ))}
        {overflowCount > 0 && <button type="button" className="mentionCollectionCard__more" onClick={onOpen}>+{overflowCount} more</button>}
      </div>
    </article>
  );
}

function CollectionMarketCard({ market, onOpen }: { market: DetailMarket; onOpen: () => void }) {
  return (
    <button className="collectionCard" onClick={onOpen}>
      <div className="collectionCard__head"><DetailIdentity market={market} /><span className="marketTopicTag"><TopicIcon topic={market.tag ?? market.topic} /><span>{market.tag ?? market.topic}</span></span></div>
      <h3>{market.title}</h3>
      <p>{market.description}</p>
      {market.closes && <small className="collectionCard__date">{market.closes}</small>}
      <div className="collectionContractPreview">
        {market.contracts.length === 1 ? <><span><small>Yes</small><strong>{formatMultiplier(market.contracts[0].yes)}</strong></span><span><small>No</small><strong>{formatMultiplier(market.contracts[0].no)}</strong></span></> : market.contracts.slice(0, 3).map((contract) => <span key={contract.id}><small>{contract.label}</small><strong>{formatMultiplier(contract.yes)}</strong></span>)}
      </div>
      {market.contracts.length > 3 ? <div className="collectionCard__foot"><span>+{market.contracts.length - 3} more</span></div> : null}
    </button>
  );
}

function MarketCollectionLobby({ section, markets, onOpenMarket }: { section: "mentions" | "more"; markets: DetailMarket[]; onOpenMarket: (id: string, prefill?: { contractId: string; side: TradeSide }) => void }) {
  const isMentions = section === "mentions";
  return (
    <>
      <LobbyIntro
        id={`${section}-markets-title`}
        title={isMentions ? "Mentions" : "Misc markets"}
        description={isMentions ? "Predict the words and phrases that get said." : "Culture, weather, awards, and more."}
      />
      <section className="collectionGrid" aria-label={`${isMentions ? "Mention" : "Misc"} market collection`}>
        {markets.map((market) => isMentions ? <MentionMarketCard key={market.id} market={market} onOpen={() => onOpenMarket(market.id)} onPick={(contractId) => onOpenMarket(market.id, { contractId, side: "yes" })} /> : <CollectionMarketCard key={market.id} market={market} onOpen={() => onOpenMarket(market.id)} />)}
      </section>
    </>
  );
}

function buildOddsHistory(marketId: string, currentChance: number) {
  let seed = marketId.split("").reduce((total, character) => total + character.charCodeAt(0), 0) || 1;
  const points = 42;
  let value = Math.max(8, Math.min(92, currentChance + (seed % 19) - 9));
  const history: number[] = [];
  for (let index = 0; index < points - 1; index += 1) {
    seed = (seed * 9301 + 49297) % 233280;
    const noise = (seed / 233280 - 0.5) * 7;
    const remaining = points - index;
    value += (currentChance - value) / remaining + noise;
    history.push(Math.max(5, Math.min(95, value)));
  }
  history.push(currentChance);
  return history;
}

function buildSportsProbabilityHistory(gameId: string, currentAwayChance: number) {
  let seed = gameId.split("").reduce((total, character) => total + character.charCodeAt(0), 0) || 1;
  const points = 42;
  let value = Math.max(10, Math.min(90, currentAwayChance + (seed % 17) - 8));
  const awayHistory: number[] = [];
  for (let index = 0; index < points - 1; index += 1) {
    seed = (seed * 9301 + 49297) % 233280;
    const noise = (seed / 233280 - 0.5) * 4.5;
    const remaining = points - index;
    value += (currentAwayChance - value) / remaining + noise;
    awayHistory.push(Math.max(8, Math.min(92, value)));
  }
  awayHistory.push(currentAwayChance);
  return awayHistory;
}

function buildSportsLiveProbabilityHistory(gameId: string, league: LeagueId, pregameAwayChance: number, currentAwayChance: number) {
  const clamp = (value: number) => Math.max(8, Math.min(92, value));
  let seed = gameId.split("").reduce((total, character) => total + character.charCodeAt(0), 0) || 1;
  const swingDirection = seed % 2 === 0 ? 1 : -1;
  /* Live win probability should read like a game in progress, not a market
     sparkline hovering around its latest value. The anchors create visible
     momentum changes and possible lead changes, then land precisely on the
     probability implied by the current score. */
  const midpoint = (pregameAwayChance + currentAwayChance) / 2;
  const genericAnchors = [
    { at: 0, value: clamp(pregameAwayChance) },
    { at: 0.14, value: clamp(pregameAwayChance + swingDirection * 12) },
    { at: 0.28, value: clamp(pregameAwayChance - swingDirection * 17) },
    { at: 0.43, value: clamp(pregameAwayChance + swingDirection * 23) },
    { at: 0.57, value: clamp(midpoint - swingDirection * 13) },
    { at: 0.71, value: clamp(currentAwayChance + swingDirection * 16) },
    { at: 0.86, value: clamp(currentAwayChance - swingDirection * 11) },
    { at: 1, value: clamp(currentAwayChance) },
  ];
  // Hockey moves in distinct event-led jumps, while basketball creates many
  // smaller possessions before late-game leverage makes the last swings grow.
  const anchors = league === "NHL" ? [
    { at: 0, value: clamp(pregameAwayChance) },
    { at: 0.18, value: clamp(pregameAwayChance + swingDirection * 2) },
    { at: 0.22, value: clamp(pregameAwayChance + swingDirection * 18) },
    { at: 0.43, value: clamp(pregameAwayChance + swingDirection * 16) },
    { at: 0.47, value: clamp(pregameAwayChance - swingDirection * 15) },
    { at: 0.7, value: clamp(midpoint - swingDirection * 12) },
    { at: 0.75, value: clamp(currentAwayChance + swingDirection * 15) },
    { at: 1, value: clamp(currentAwayChance) },
  ] : league === "NBA" ? [
    { at: 0, value: clamp(pregameAwayChance) },
    { at: 0.12, value: clamp(pregameAwayChance + swingDirection * 4) },
    { at: 0.25, value: clamp(pregameAwayChance - swingDirection * 6) },
    { at: 0.38, value: clamp(midpoint + swingDirection * 5) },
    { at: 0.52, value: clamp(midpoint - swingDirection * 7) },
    { at: 0.66, value: clamp(currentAwayChance + swingDirection * 8) },
    { at: 0.79, value: clamp(currentAwayChance - swingDirection * 13) },
    { at: 0.9, value: clamp(currentAwayChance + swingDirection * 18) },
    { at: 1, value: clamp(currentAwayChance) },
  ] : genericAnchors;
  const points = 42;
  return Array.from({ length: points }, (_, index) => {
    const progress = index / (points - 1);
    const segmentIndex = Math.min(anchors.length - 2, anchors.findIndex((anchor) => anchor.at >= progress) - 1);
    const safeSegmentIndex = Math.max(0, segmentIndex);
    const start = anchors[safeSegmentIndex];
    const end = anchors[safeSegmentIndex + 1];
    const segmentProgress = (progress - start.at) / Math.max(0.001, end.at - start.at);
    const eased = segmentProgress * segmentProgress * (3 - 2 * segmentProgress);
    seed = (seed * 9301 + 49297) % 233280;
    const wobbleStrength = league === "NBA" ? 3.2 : league === "NHL" ? 0.8 : 5;
    const wobble = (seed / 233280 - 0.5) * wobbleStrength * Math.sin(Math.PI * segmentProgress);
    if (index === points - 1) return clamp(currentAwayChance);
    return clamp(start.value + (end.value - start.value) * eased + wobble);
  });
}

function buildSportsFinalProbabilityHistory(gameId: string, league: LeagueId, pregameAwayChance: number, finalAwayChance: number) {
  const clamp = (value: number) => Math.max(5, Math.min(95, value));
  const outcomeDirection = finalAwayChance === 100 ? 1 : -1;
  /* A final chart is a record of the game, not a visualization of only its
     result. These anchors deliberately preserve changes of momentum before the
     series converges to the winning team at the final whistle. */
  const genericAnchors = [
    { at: 0, value: clamp(pregameAwayChance) },
    { at: 0.14, value: clamp(pregameAwayChance - outcomeDirection * 14) },
    { at: 0.28, value: clamp(pregameAwayChance + outcomeDirection * 10) },
    { at: 0.42, value: clamp(pregameAwayChance - outcomeDirection * 20) },
    { at: 0.55, value: clamp(pregameAwayChance + outcomeDirection * 6) },
    { at: 0.68, value: clamp(pregameAwayChance + outcomeDirection * 26) },
    { at: 0.8, value: clamp(pregameAwayChance + outcomeDirection * 14) },
    { at: 0.92, value: finalAwayChance === 100 ? 88 : 12 },
    { at: 1, value: finalAwayChance },
  ];
  const anchors = league === "NHL" ? [
    { at: 0, value: clamp(pregameAwayChance) },
    { at: 0.2, value: clamp(pregameAwayChance - outcomeDirection * 3) },
    { at: 0.24, value: clamp(pregameAwayChance + outcomeDirection * 19) },
    { at: 0.49, value: clamp(pregameAwayChance + outcomeDirection * 17) },
    { at: 0.54, value: clamp(pregameAwayChance - outcomeDirection * 18) },
    { at: 0.78, value: clamp(pregameAwayChance - outcomeDirection * 15) },
    { at: 0.84, value: clamp(pregameAwayChance + outcomeDirection * 34) },
    { at: 0.94, value: finalAwayChance === 100 ? 90 : 10 },
    { at: 1, value: finalAwayChance },
  ] : league === "NBA" ? [
    { at: 0, value: clamp(pregameAwayChance) },
    { at: 0.12, value: clamp(pregameAwayChance - outcomeDirection * 4) },
    { at: 0.25, value: clamp(pregameAwayChance + outcomeDirection * 6) },
    { at: 0.39, value: clamp(pregameAwayChance - outcomeDirection * 7) },
    { at: 0.54, value: clamp(pregameAwayChance + outcomeDirection * 9) },
    { at: 0.69, value: clamp(pregameAwayChance - outcomeDirection * 12) },
    { at: 0.82, value: clamp(pregameAwayChance + outcomeDirection * 22) },
    { at: 0.92, value: finalAwayChance === 100 ? 86 : 14 },
    { at: 1, value: finalAwayChance },
  ] : genericAnchors;
  let seed = gameId.split("").reduce((total, character) => total + character.charCodeAt(0), 0) || 1;
  const points = 42;
  return Array.from({ length: points }, (_, index) => {
    const progress = index / (points - 1);
    const segmentIndex = Math.min(anchors.length - 2, anchors.findIndex((anchor) => anchor.at >= progress) - 1);
    const safeSegmentIndex = Math.max(0, segmentIndex);
    const start = anchors[safeSegmentIndex];
    const end = anchors[safeSegmentIndex + 1];
    const segmentProgress = (progress - start.at) / Math.max(0.001, end.at - start.at);
    const eased = segmentProgress * segmentProgress * (3 - 2 * segmentProgress);
    seed = (seed * 9301 + 49297) % 233280;
    // The wobble fades to zero at every anchor so the intended game swings
    // remain legible and the last point always lands on the official result.
    const wobbleStrength = league === "NBA" ? 3 : league === "NHL" ? 0.7 : 4;
    const wobble = (seed / 233280 - 0.5) * wobbleStrength * Math.sin(Math.PI * segmentProgress);
    if (index === points - 1) return finalAwayChance;
    return clamp(start.value + (end.value - start.value) * eased + wobble);
  });
}

type DemoGameScores = { homeScore: number; awayScore: number };
type DemoScoreBumps = { key: string; home: number; away: number; step: number };
const freshDemoScoreBumps = (key: string): DemoScoreBumps => ({ key, home: 0, away: 0, step: 0 });

function useDemoGameScores(game: Game, gameState: SportsDemoGameState): DemoGameScores {
  const isLive = sportsStateHasRunningClock(gameState);
  const isFinal = sportsStateHasFinalScore(gameState);
  const live = liveGameState(game);
  const final = finalGameState(game);
  // Demo simulation: a shared score source keeps every live presentation of a
  // game (scoreboard, probability chart, and labels) on the same beat.
  const simulationKey = `${game.id}:${gameState}`;
  const freshScoreBumps = freshDemoScoreBumps(simulationKey);
  const [storedScoreBumps, setScoreBumps] = useState(freshScoreBumps);
  const scoreBumps = storedScoreBumps.key === simulationKey ? storedScoreBumps : freshScoreBumps;

  // Reset scenario-owned animation state during reconciliation rather than in
  // an effect. React rerenders this component before committing, so switching
  // Live → Final → Live cannot expose the previous run for a frame.
  if (storedScoreBumps.key !== simulationKey) setScoreBumps(freshScoreBumps);

  useEffect(() => {
    if (!isLive) return undefined;
    /* The drive stops at the game's own final score. Left uncapped it added a
       field goal or a touchdown every nine seconds forever, so a page open for
       ten minutes showed a 137-point NFL game - three digits in a scoreboard
       built for two, which then clipped. Converging on the final is also the
       coherent behaviour: the probability chart and the settled linescore are
       drawn from that same number. */
    const ceiling = { home: final.homeScore - live.homeScore, away: final.awayScore - live.awayScore };
    const id = window.setInterval(() => {
      setScoreBumps((current) => {
        const active = current.key === simulationKey ? current : freshDemoScoreBumps(simulationKey);
        if (active.home >= ceiling.home && active.away >= ceiling.away) return active;
        const step = active.step + 1;
        const leaguePoints = game.league === "NFL" ? [3, 7, 3, 3] : game.league === "NBA" ? [2, 3, 2, 1] : [1];
        const points = leaguePoints[(step - 1) % leaguePoints.length];
        const side = step % 2 === 0 ? "away" : "home";
        const other = side === "away" ? "home" : "away";
        // Whichever side still has room takes the score, so the drive does not
        // stall on a team that has already arrived.
        const target = active[side] < ceiling[side] ? side : other;
        return { ...active, step, [target]: Math.min(ceiling[target], active[target] + points) };
      });
    }, game.league === "NBA" ? 11000 : game.league === "NHL" ? 15000 : 13000);
    return () => window.clearInterval(id);
  }, [final.awayScore, final.homeScore, game.league, isLive, live.awayScore, live.homeScore, simulationKey]);

  if (isFinal) {
    // The correction specimen deliberately changes one official point so the
    // scoreboard and the affected Portfolio entry have a visible before/after.
    return gameState === "stat-correction"
      ? { homeScore: final.homeScore, awayScore: Math.max(0, final.awayScore - 1) }
      : { homeScore: final.homeScore, awayScore: final.awayScore };
  }
  return { homeScore: live.homeScore + scoreBumps.home, awayScore: live.awayScore + scoreBumps.away };
}

/* Active endpoints stay fixed while a thin signal ring travels outward and
   fades. The old cosine breath expanded and contracted a filled halo, which
   made the dots themselves look like they were changing size. This sawtooth
   loop resets only after the ring is fully transparent, like a radio beacon. */
const RING_PULSE_MS = 2200;
const ringSignalProgress = (time: number) => (time % RING_PULSE_MS) / RING_PULSE_MS;
const RING_BASE_RADIUS = 7;
const RING_TRAVEL_RADIUS = 10;
// The ring is the widest thing a chart draws, so every plot reserves its fully
// swollen reach to the right of the last point - plus 2px, because a filled
// disc that lands exactly on the edge still reads as a cut.
const RING_MAX_RADIUS = RING_BASE_RADIUS + RING_TRAVEL_RADIUS + 2;
const ringRadius = (progress: number) => RING_BASE_RADIUS + RING_TRAVEL_RADIUS * progress;
const ringAlpha = (progress: number) => 0.26 * Math.pow(1 - progress, 1.6);

// A 2.6s breath does not need 60fps, and these canvases redraw whole paths, so
// each loop skips frames down to ~25fps. rAF already stops on a hidden tab.
const PULSE_FRAME_MS = 40;

function SportsProbabilityChart({ game, gameState = "pregame", scores }: { game: Game; gameState?: SportsDemoGameState; scores?: DemoGameScores }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const introDoneRef = useRef(false);
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);
  const isLive = sportsStateHasLiveScore(gameState);
  const isFinal = sportsStateHasFinalScore(gameState);
  const isPregameTimeline = sportsStateUsesPregameProbabilityTimeline(gameState);
  const chartLeftInset = 8;
  // Resolved charts carry their endpoints farther right. Their labels tuck a
  // little closer to the dots so even a three-letter 100% result stays inside.
  const chartRightInset = isFinal ? 76 : 78;
  const endLabelGap = isFinal ? 10 : 16;
  const pulseEndpoints = gameState === "pregame" || sportsStateHasRunningClock(gameState);
  const moneyline = game.selections.filter((selection) => selection.group === "moneyline");
  const awayPrice = moneyline.find((selection) => selection.team === game.away.abbr)?.multiplier ?? 2;
  const homePrice = moneyline.find((selection) => selection.team === game.home.abbr)?.multiplier ?? 2;
  const awayRaw = 1 / awayPrice;
  const homeRaw = 1 / homePrice;
  const pregameAwayChance = Math.round((awayRaw / (awayRaw + homeRaw)) * 100);
  const final = finalGameState(game);
  const finalAwayChance = final.awayScore > final.homeScore ? 100 : 0;
  const live = liveGameState(game);
  const baselineAwayChance = game.league === "NBA" ? 43 : game.league === "NHL" ? 31 : 36;
  const currentScores = scores ?? { homeScore: live.homeScore, awayScore: live.awayScore };
  // Preserve the initial live probability, then move it as the score margin
  // changes. The value is intentionally league-specific so a football score
  // is meaningful without making a one-goal hockey swing feel understated.
  const baselineMargin = live.homeScore - live.awayScore;
  const scoreMarginChange = (currentScores.homeScore - currentScores.awayScore) - baselineMargin;
  const probabilityPerPoint = game.league === "NBA" ? 0.55 : game.league === "NHL" ? 5 : 1.25;
  const liveAwayChance = Math.max(8, Math.min(92, Math.round(baselineAwayChance - scoreMarginChange * probabilityPerPoint)));
  const awayChance = isFinal ? finalAwayChance : isLive ? liveAwayChance : pregameAwayChance;
  const homeChance = 100 - awayChance;
  const awayHistory = useMemo(
    () => isFinal
      ? buildSportsFinalProbabilityHistory(game.id, game.league, pregameAwayChance, finalAwayChance)
      : isLive
        ? buildSportsLiveProbabilityHistory(game.id, game.league, pregameAwayChance, awayChance)
        : buildSportsProbabilityHistory(game.id, awayChance),
    [game.id, game.league, pregameAwayChance, finalAwayChance, awayChance, isFinal, isLive],
  );
  const series = useMemo(() => [
    { team: game.home, chance: homeChance, history: awayHistory.map((point) => 100 - point) },
    { team: game.away, chance: awayChance, history: awayHistory },
  ], [game.away, game.home, awayChance, homeChance, awayHistory]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const draw = (progress = 1, time = 0) => {
      const bounds = canvas.getBoundingClientRect();
      const density = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(bounds.width * density));
      canvas.height = Math.max(1, Math.round(bounds.height * density));
      const context = canvas.getContext("2d");
      if (!context) return;
      context.setTransform(density, 0, 0, density, 0, 0);
      context.clearRect(0, 0, bounds.width, bounds.height);
      const tokens = getComputedStyle(canvas);
      const border = tokens.getPropertyValue("--color-border-default").trim() || "#3a3d41";
      const surface = tokens.getPropertyValue("--color-surface-base").trim() || "#111215";
      const secondaryText = tokens.getPropertyValue("--color-text-secondary").trim() || "#a8b0bc";
      // Keep enough inset for the round line cap to remain fully visible.
      const left = chartLeftInset;
      // Every state reserves a right gutter so endpoint labels sit beyond the
      // dot instead of overlapping the probability line.
      const right = chartRightInset;
      const top = 8;
      const bottom = 8;
      const width = Math.max(1, bounds.width - left - right);
      const height = Math.max(1, bounds.height - top - bottom);

      // Win probability hovers near 50%, so exaggerate the deviation from the
      // midline while keeping the two series within a compact comparison band.
      const probY = (p: number) => {
        const stretched = Math.max(20, Math.min(80, 50 + (p - 50) * 3.4));
        return top + height * (1 - stretched / 100);
      };

      const revealX = left + width * progress;
      context.save();
      context.beginPath();
      /* Pad the reveal clip by the stroke width: the clip lands exactly on the
         final point, which sliced the round cap in half and left the line
         ending in a flat edge. */
      context.rect(0, 0, revealX + 4, bounds.height);
      context.clip();
      series.forEach(({ team, history }) => {
        context.strokeStyle = team.chartColor;
        context.lineWidth = bounds.width <= 520 ? 2.25 : 2.75;
        context.lineCap = "round";
        context.lineJoin = "round";
        // Preserve the accessible base stroke color and add a restrained
        // same-hue bloom to make the series feel more vivid on the dark plot.
        context.shadowColor = team.chartColor;
        context.shadowBlur = 4;
        const points = history.map((point, pointIndex) => ({
          x: left + (pointIndex / (history.length - 1)) * width,
          y: probY(point),
        }));
        context.beginPath();
        context.moveTo(points[0].x, points[0].y);
        for (let i = 0; i < points.length - 1; i += 1) {
          const midX = (points[i].x + points[i + 1].x) / 2;
          const midY = (points[i].y + points[i + 1].y) / 2;
          context.quadraticCurveTo(points[i].x, points[i].y, midX, midY);
        }
        const last = points[points.length - 1];
        context.quadraticCurveTo(last.x, last.y, last.x, last.y);
        context.stroke();
        context.shadowBlur = 0;
      });
      context.restore();

      // The resting end dots/labels hide while the hover readout is up so the
      // right edge doesn't show two competing sets of values.
      const endAlpha = hoverIndex !== null ? 0 : Math.max(0, Math.min(1, (progress - 0.82) / 0.18));

      const finalRows = series.map(({ team, chance }) => ({
        team,
        chance,
        pointY: probY(chance),
        displayY: probY(chance),
      })).sort((leftRow, rightRow) => leftRow.displayY - rightRow.displayY);
      if (finalRows[1].displayY - finalRows[0].displayY < 24) {
        finalRows[0].displayY -= 12;
        finalRows[1].displayY += 12;
      }
      finalRows.forEach(({ team, chance, pointY, displayY }) => {
        const endX = left + width;
        const signalProgress = pulseEndpoints ? ringSignalProgress(time) : 0;
        context.fillStyle = team.chartColor;
        context.globalAlpha = endAlpha;
        context.beginPath();
        context.arc(endX, pointY, 5, 0, Math.PI * 2);
        context.fill();
        context.strokeStyle = team.chartColor;
        context.lineWidth = 1.5;
        context.globalAlpha = pulseEndpoints ? endAlpha * ringAlpha(signalProgress) : 0;
        context.beginPath();
        context.arc(endX, pointY, ringRadius(signalProgress), 0, Math.PI * 2);
        context.stroke();
        context.globalAlpha = endAlpha;
        context.font = "600 12px Inter, sans-serif";
        const endLabel = `${team.abbr} ${chance}%`;
        const endLabelX = endX + endLabelGap;
        context.fillText(endLabel, endLabelX, Math.max(14, Math.min(bounds.height - 5, displayY + 4)));
        context.globalAlpha = 1;
      });

      if (hoverIndex !== null) {
        const pointIndex = Math.max(0, Math.min(series[0].history.length - 1, hoverIndex));
        const hoverX = left + (pointIndex / (series[0].history.length - 1)) * width;
        context.strokeStyle = border;
        context.globalAlpha = 0.45;
        context.lineWidth = 1;
        context.beginPath();
        context.moveTo(hoverX, top);
        context.lineTo(hoverX, top + height);
        context.stroke();
        context.globalAlpha = 1;

        const chartProgress = pointIndex / (series[0].history.length - 1);
        const daysAgo = Math.round(30 * (1 - chartProgress));
        const targetHomeScore = isFinal ? final.homeScore : currentScores.homeScore;
        const targetAwayScore = isFinal ? final.awayScore : currentScores.awayScore;
        const pregameShare = 0.25;
        const isPregamePoint = !isPregameTimeline && chartProgress < pregameShare;
        const gameProgress = isPregameTimeline ? 0 : Math.max(0, Math.min(1, (chartProgress - pregameShare) / (1 - pregameShare)));
        const periodCount = game.league === "NHL" ? 3 : 4;
        const periodSeconds = game.league === "NBA" ? 12 * 60 : game.league === "NHL" ? 20 * 60 : 15 * 60;
        const elapsedSeconds = Math.min(periodCount * periodSeconds, Math.round(gameProgress * periodCount * periodSeconds));
        const periodNumber = Math.min(periodCount, Math.floor(elapsedSeconds / periodSeconds) + 1);
        const secondsRemaining = gameProgress >= 1 ? 0 : periodSeconds - (elapsedSeconds % periodSeconds);
        const clockLabel = `${Math.floor(secondsRemaining / 60)}:${String(secondsRemaining % 60).padStart(2, "0")}`;
        const scoreAtPoint = `${game.home.abbr} ${Math.round(targetHomeScore * gameProgress)}–${Math.round(targetAwayScore * gameProgress)} ${game.away.abbr}`;
        const pregameTimeLabel = shortTime(game.time);
        const dateLabel = isPregameTimeline
          ? daysAgo === 0 ? "TODAY" : `${daysAgo} DAYS AGO`
          : isPregamePoint ? `${game.day} • ${pregameTimeLabel}`
            : chartProgress >= 1 && isFinal ? `Final • ${scoreAtPoint}` : `Q${periodNumber} • ${clockLabel} • ${scoreAtPoint}`;
        context.font = "400 12px Inter, sans-serif";
        const dateWidth = context.measureText(dateLabel).width;
        const dateX = hoverX + dateWidth + 14 > bounds.width ? hoverX - dateWidth - 8 : hoverX + 8;
        context.fillStyle = surface;
        context.fillRect(dateX - 4, 0, dateWidth + 8, 20);
        context.fillStyle = secondaryText;
        context.fillText(dateLabel, dateX, 14);

        const hoverRows = series.map(({ team, history }) => ({
          team,
          label: `${team.abbr} ${history[pointIndex].toFixed(1)}%`,
          pointY: probY(history[pointIndex]),
          displayY: probY(history[pointIndex]),
        })).sort((leftRow, rightRow) => leftRow.displayY - rightRow.displayY);
        if (hoverRows[1].displayY - hoverRows[0].displayY < 20) {
          hoverRows[0].displayY -= 10;
          hoverRows[1].displayY += 10;
        }
        const widestHoverLabel = Math.max(...hoverRows.map((row) => context.measureText(row.label).width));
        const placeHoverLabelsLeft = hoverX + widestHoverLabel + 24 > bounds.width;
        hoverRows.forEach((row) => {
          const labelWidth = context.measureText(row.label).width;
          const labelX = placeHoverLabelsLeft ? hoverX - labelWidth - 16 : hoverX + 16;
          const labelY = Math.max(30, Math.min(bounds.height - 8, row.displayY));
          context.fillStyle = surface;
          context.fillRect(labelX - 5, labelY - 11, labelWidth + 10, 19);
          context.fillStyle = row.team.chartColor;
          context.beginPath();
          context.arc(hoverX, row.pointY, 4.5, 0, Math.PI * 2);
          context.fill();
          context.strokeStyle = surface;
          context.lineWidth = 2;
          context.stroke();
          context.fillStyle = row.team.chartColor;
          context.fillText(row.label, labelX, labelY + 4);
        });
      }
    };
    let raf = 0;
    let lastFrame = -Infinity;
    const prefersReducedMotion = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // The reveal runs once per mount; the ring keeps breathing after it, so the
    // pulse picks the loop up where the intro hands it over rather than
    // competing with it.
    const pulse = () => {
      const step = (time: number) => {
        raf = requestAnimationFrame(step);
        if (time - lastFrame < PULSE_FRAME_MS) return;
        lastFrame = time;
        draw(1, time);
      };
      raf = requestAnimationFrame(step);
    };
    if (prefersReducedMotion || !pulseEndpoints) {
      introDoneRef.current = true;
      draw(1);
    } else if (introDoneRef.current || hoverIndex !== null) {
      introDoneRef.current = true;
      pulse();
    } else {
      const duration = 700;
      let startTime = 0;
      const step = (time: number) => {
        if (!startTime) startTime = time;
        const t = Math.min(1, (time - startTime) / duration);
        const eased = 1 - Math.pow(1 - t, 3);
        draw(eased, time);
        if (t < 1) {
          raf = requestAnimationFrame(step);
        } else {
          introDoneRef.current = true;
          pulse();
        }
      };
      raf = requestAnimationFrame(step);
    }
    // rAF-deferred so the redraw never dirties layout inside the observer's own
    // delivery pass — the "undelivered notifications" warning the dev overlay
    // reports as an unhandled error.
    let resizeFrame = 0;
    const observer = new ResizeObserver(() => {
      if (resizeFrame) return;
      resizeFrame = requestAnimationFrame(() => { resizeFrame = 0; draw(1, lastFrame === -Infinity ? 0 : lastFrame); });
    });
    observer.observe(canvas);
    return () => { observer.disconnect(); if (raf) cancelAnimationFrame(raf); if (resizeFrame) cancelAnimationFrame(resizeFrame); };
  }, [series, hoverIndex, pulseEndpoints]);

  return (
    <section className={`sportsProbabilityChart sportsProbabilityChart--${gameState}${isFinal ? " sportsProbabilityChart--resolved" : ""}`} aria-label={`${game.home.abbr} win probability`}>
      <div className="sportsProbabilityPlot">
        <div className="oddsYAxis" aria-hidden="true">{[75, 50, 25].map((level) => <span key={level} style={{ top: `${100 - level}%` }}>{level}%</span>)}</div>
        <canvas
          ref={canvasRef}
          className="sportsProbabilityCanvas"
          role="img"
          tabIndex={0}
          aria-label={`${game.home.abbr} has a ${homeChance} percent win probability and ${game.away.abbr} has a ${awayChance} percent win probability`}
          onPointerMove={(event) => {
            const bounds = event.currentTarget.getBoundingClientRect();
            const ratio = Math.max(0, Math.min(1, (event.clientX - bounds.left - chartLeftInset) / Math.max(1, bounds.width - chartLeftInset - chartRightInset)));
            setHoverIndex(Math.round(ratio * (series[0].history.length - 1)));
          }}
          onPointerDown={(event) => {
            const bounds = event.currentTarget.getBoundingClientRect();
            const ratio = Math.max(0, Math.min(1, (event.clientX - bounds.left - chartLeftInset) / Math.max(1, bounds.width - chartLeftInset - chartRightInset)));
            setHoverIndex(Math.round(ratio * (series[0].history.length - 1)));
          }}
          onPointerLeave={() => setHoverIndex(null)}
          onFocus={() => setHoverIndex(series[0].history.length - 1)}
          onBlur={() => setHoverIndex(null)}
          onKeyDown={(event) => {
            if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
            event.preventDefault();
            setHoverIndex((current) => Math.max(0, Math.min(series[0].history.length - 1, (current ?? series[0].history.length - 1) + (event.key === "ArrowRight" ? 1 : -1))));
          }}
        />
      </div>
    </section>
  );
}

function OddsLineChart({ marketId, chance, label, pulseEndpoints = true, compact = false }: { marketId: string; chance: number; label: string; pulseEndpoints?: boolean; compact?: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const introDoneRef = useRef(false);
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);
  const history = useMemo(() => buildOddsHistory(marketId, chance), [marketId, chance]);
  const activeHoverIndex = hoverIndex === null ? null : Math.max(0, Math.min(history.length - 1, hoverIndex));
  const hoverDaysAgo = activeHoverIndex === null ? null : Math.round(30 * (1 - activeHoverIndex / (history.length - 1)));
  const hoverAnnouncement = activeHoverIndex === null
    ? ""
    : `${hoverDaysAgo === 0 ? "Today" : `${hoverDaysAgo} days ago`}, ${label} ${history[activeHoverIndex].toFixed(1)} percent`;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const draw = (progress = 1, time = 0) => {
      const bounds = canvas.getBoundingClientRect();
      const density = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(bounds.width * density));
      canvas.height = Math.max(1, Math.round(bounds.height * density));
      const context = canvas.getContext("2d");
      if (!context) return;
      context.setTransform(density, 0, 0, density, 0, 0);
      context.clearRect(0, 0, bounds.width, bounds.height);
      const tokens = getComputedStyle(canvas);
      const border = tokens.getPropertyValue("--color-border-default").trim() || "#3a3d41";
      const surface = tokens.getPropertyValue("--color-surface-base").trim() || "#111215";
      const text = tokens.getPropertyValue("--color-text-secondary").trim() || "#a8b0bc";
      const divider = tokens.getPropertyValue("--color-divider-default").trim() || "#24262d";
      const line = tokens.getPropertyValue("--odds-line-color").trim() || tokens.getPropertyValue("--color-icon-secondary").trim() || "#8f98a4";
      const padding = 8;
      // The last point stops short of the edge by the ring's widest reach, not
      // by the gutter the line needs, or the swell clips against the canvas.
      const width = Math.max(1, bounds.width - padding - RING_MAX_RADIUS);
      const height = Math.max(1, bounds.height - padding * 2);

      const low = Math.min(...history);
      const high = Math.max(...history);
      const valuePadding = Math.max(2, (high - low) * 0.12);
      const domainMin = Math.max(0, Math.floor((low - valuePadding) / 2) * 2);
      const domainMax = Math.min(100, Math.ceil((high + valuePadding) / 2) * 2);
      const domainRange = Math.max(1, domainMax - domainMin);
      const valueToY = (value: number) => compact
        ? padding + height * (1 - (value - domainMin) / domainRange)
        : padding + height * (1 - value / 100);

      if (!compact) {
        context.strokeStyle = divider;
        context.lineWidth = 1;
        [25, 50, 75].forEach((level) => {
          const y = valueToY(level);
          context.beginPath();
          context.moveTo(padding, y);
          context.lineTo(padding + width, y);
          context.stroke();
        });
      }

      context.strokeStyle = line;
      context.lineWidth = 2.5;
      context.lineCap = "round";
      context.lineJoin = "round";
      // Midpoint quadratic smoothing, matching the sports win-probability chart.
      const points = history.map((point, index) => ({
        x: padding + (index / (history.length - 1)) * width,
        y: valueToY(point),
      }));
      const revealX = padding + width * progress;
      context.save();
      context.beginPath();
      context.rect(0, 0, revealX + 4, bounds.height);
      context.clip();
      context.beginPath();
      context.moveTo(points[0].x, points[0].y);
      for (let i = 0; i < points.length - 1; i += 1) {
        const midX = (points[i].x + points[i + 1].x) / 2;
        const midY = (points[i].y + points[i + 1].y) / 2;
        context.quadraticCurveTo(points[i].x, points[i].y, midX, midY);
      }
      const lastPoint = points[points.length - 1];
      context.quadraticCurveTo(lastPoint.x, lastPoint.y, lastPoint.x, lastPoint.y);
      if (compact) {
        context.shadowColor = line;
        context.shadowBlur = 4;
      }
      context.stroke();
      context.shadowBlur = 0;
      context.restore();

      const endY = valueToY(chance);
      const signalProgress = pulseEndpoints ? ringSignalProgress(time) : 0;
      const endAlpha = hoverIndex === null ? Math.max(0, Math.min(1, (progress - 0.82) / 0.18)) : 0;
      context.fillStyle = line;
      context.globalAlpha = endAlpha;
      context.beginPath();
      context.arc(padding + width, endY, 4.5, 0, Math.PI * 2);
      context.fill();
      context.strokeStyle = line;
      context.lineWidth = 1.5;
      context.globalAlpha = pulseEndpoints ? endAlpha * ringAlpha(signalProgress) : 0;
      context.beginPath();
      context.arc(padding + width, endY, ringRadius(signalProgress), 0, Math.PI * 2);
      context.stroke();
      context.globalAlpha = 1;

      if (hoverIndex !== null) {
        const pointIndex = Math.max(0, Math.min(history.length - 1, hoverIndex));
        const hoverX = padding + (pointIndex / (history.length - 1)) * width;
        const hoverY = valueToY(history[pointIndex]);
        context.strokeStyle = border;
        context.globalAlpha = 0.45;
        context.lineWidth = 1;
        context.beginPath();
        context.moveTo(hoverX, padding);
        context.lineTo(hoverX, padding + height);
        context.stroke();
        context.globalAlpha = 1;

        const daysAgo = Math.round(30 * (1 - pointIndex / (history.length - 1)));
        const dateLabel = daysAgo === 0 ? "TODAY" : `${daysAgo} DAYS AGO`;
        context.font = "600 12px Inter, sans-serif";
        const dateWidth = context.measureText(dateLabel).width;
        const dateX = hoverX + dateWidth + 14 > bounds.width ? hoverX - dateWidth - 8 : hoverX + 8;
        context.fillStyle = surface;
        context.fillRect(dateX - 4, 0, dateWidth + 8, 20);
        context.fillStyle = text;
        context.fillText(dateLabel, dateX, 14);

        const valueLabel = `${label} ${history[pointIndex].toFixed(1)}%`;
        const valueWidth = context.measureText(valueLabel).width;
        const valueX = hoverX + valueWidth + 24 > bounds.width ? hoverX - valueWidth - 16 : hoverX + 16;
        const valueY = Math.max(30, Math.min(bounds.height - 8, hoverY));
        context.globalAlpha = 0.94;
        context.fillStyle = surface;
        context.fillRect(valueX - 5, valueY - 10, valueWidth + 10, 18);
        context.globalAlpha = 1;
        context.fillStyle = line;
        context.beginPath();
        context.arc(hoverX, hoverY, 4.5, 0, Math.PI * 2);
        context.fill();
        context.strokeStyle = surface;
        context.lineWidth = 2;
        context.stroke();
        context.fillStyle = line;
        context.fillText(valueLabel, valueX, valueY + 4);
      }
    };
    let raf = 0;
    let lastFrame = -Infinity;
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const pulse = () => {
      const step = (time: number) => {
        raf = requestAnimationFrame(step);
        if (time - lastFrame < PULSE_FRAME_MS) return;
        lastFrame = time;
        draw(1, time);
      };
      raf = requestAnimationFrame(step);
    };
    if (prefersReducedMotion || !pulseEndpoints) {
      introDoneRef.current = true;
      draw(1);
    } else if (introDoneRef.current || hoverIndex !== null) {
      introDoneRef.current = true;
      pulse();
    } else {
      const duration = 700;
      let startTime = 0;
      const step = (time: number) => {
        if (!startTime) startTime = time;
        const t = Math.min(1, (time - startTime) / duration);
        const eased = 1 - Math.pow(1 - t, 3);
        draw(eased, time);
        if (t < 1) {
          raf = requestAnimationFrame(step);
        } else {
          introDoneRef.current = true;
          pulse();
        }
      };
      raf = requestAnimationFrame(step);
    }
    // rAF-deferred: see the note on the probability chart above.
    let resizeFrame = 0;
    const observer = new ResizeObserver(() => {
      if (resizeFrame) return;
      resizeFrame = requestAnimationFrame(() => { resizeFrame = 0; draw(1, lastFrame === -Infinity ? 0 : lastFrame); });
    });
    observer.observe(canvas);
    return () => { observer.disconnect(); if (raf) cancelAnimationFrame(raf); if (resizeFrame) cancelAnimationFrame(resizeFrame); };
  }, [history, chance, label, hoverIndex, pulseEndpoints, compact]);

  return (
    <section className={compact ? "oddsLineChart oddsLineChart--compact" : "oddsLineChart"} aria-label={`${label} odds history`}>
      <div className="oddsChartHeader">
        <span><strong>{label}</strong><small>Odds, last 30 days</small></span>
        <span><strong>{chance}%</strong><small>Current chance</small></span>
      </div>
      <div className="oddsPlot">
        <div className="oddsYAxis" aria-hidden="true">{[75, 50, 25].map((level) => <span key={level} style={{ top: `${100 - level}%` }}>{level}%</span>)}</div>
        <canvas
          ref={canvasRef}
          className="oddsCanvas oddsCanvas--interactive"
          role="img"
          tabIndex={0}
          aria-label={`Interactive odds history for ${label}. Use left and right arrow keys to inspect values.`}
          onPointerMove={(event) => {
            const bounds = event.currentTarget.getBoundingClientRect();
            const ratio = Math.max(0, Math.min(1, (event.clientX - bounds.left - 8) / Math.max(1, bounds.width - 8 - RING_MAX_RADIUS)));
            setHoverIndex(Math.round(ratio * (history.length - 1)));
          }}
          onPointerDown={(event) => {
            const bounds = event.currentTarget.getBoundingClientRect();
            const ratio = Math.max(0, Math.min(1, (event.clientX - bounds.left - 8) / Math.max(1, bounds.width - 8 - RING_MAX_RADIUS)));
            setHoverIndex(Math.round(ratio * (history.length - 1)));
          }}
          onPointerLeave={() => setHoverIndex(null)}
          onFocus={() => setHoverIndex(history.length - 1)}
          onBlur={() => setHoverIndex(null)}
          onKeyDown={(event) => {
            if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
            event.preventDefault();
            setHoverIndex((current) => Math.max(0, Math.min(history.length - 1, (current ?? history.length - 1) + (event.key === "ArrowRight" ? 1 : -1))));
          }}
        />
      </div>
      <span className="srOnly" aria-live="polite">{hoverAnnouncement}</span>
      {!compact && <div className="oddsChartScale"><span>30 days ago</span><span>Today</span></div>}
    </section>
  );
}

// Okabe–Ito-inspired data-series colors: their hue and brightness remain
// distinguishable for common color-vision deficiencies, and each has strong
// contrast against the dark chart surface. They are intentionally separate
// from the neutral text tokens used elsewhere in the UI.
const MULTI_LINE_COLORS = ["#56b4e9", "#d55e00", "#009e73", "#e69f00", "#cc79a7"];

function MultiOddsLineChart({ marketId, contracts, highlightId = null, pulseEndpoints = true }: { marketId: string; contracts: BinaryContract[]; highlightId?: string | null; pulseEndpoints?: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const introDoneRef = useRef(false);
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);
  const [legendHighlightId, setLegendHighlightId] = useState<string | null>(null);
  const activeHighlightId = legendHighlightId ?? highlightId;
  // Clamp to the five most likely contracts — beyond that the lines crowd
  // together and the chart stops being legible.
  const topContracts = useMemo(
    () => [...contracts].sort((a, b) => b.chance - a.chance).slice(0, 5),
    [contracts],
  );
  const series = useMemo(() => topContracts.map((contract) => ({
    contract,
    history: buildOddsHistory(`${marketId}-${contract.id}`, contract.chance),
  })), [marketId, topContracts]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const draw = (progress = 1, time = 0) => {
      const bounds = canvas.getBoundingClientRect();
      const density = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(bounds.width * density));
      canvas.height = Math.max(1, Math.round(bounds.height * density));
      const context = canvas.getContext("2d");
      if (!context) return;
      context.setTransform(density, 0, 0, density, 0, 0);
      context.clearRect(0, 0, bounds.width, bounds.height);
      const tokens = getComputedStyle(canvas);
      const border = tokens.getPropertyValue("--color-border-default").trim() || "#3a3d41";
      const surface = tokens.getPropertyValue("--color-surface-base").trim() || "#111215";
      const text = tokens.getPropertyValue("--color-text-secondary").trim() || "#a8b0bc";
      const padding = 8;
      // Right inset is the ring's reach, not the line's: with a symmetric 8px
      // gutter the halo ran 4px past the canvas and every endpoint sat against a
      // flat vertical cut.
      const width = Math.max(1, bounds.width - padding - RING_MAX_RADIUS);
      const height = Math.max(1, bounds.height - padding * 2);
      const values = series.flatMap(({ history }) => history);
      const low = Math.min(...values);
      const high = Math.max(...values);
      // A full 0–100% range makes high-probability outcomes stack at the top
      // of a tall panel. Give the current data a little breathing room instead
      // so its movement is readable without clipping the endpoints.
      //
      // Keep the padding small and snap to 2, not 5: a wide pad rounded out to
      // the next 5 spends most of a short panel on empty domain, and clamping
      // the top at 100 pushes the whole band down off-centre.
      const valuePadding = Math.max(2, (high - low) * 0.12);
      const domainMin = Math.max(0, Math.floor((low - valuePadding) / 2) * 2);
      const domainMax = Math.min(100, Math.ceil((high + valuePadding) / 2) * 2);
      const domainRange = Math.max(1, domainMax - domainMin);
      const valueToY = (value: number) => padding + height * (1 - (value - domainMin) / domainRange);

      // Draw the highlighted series last so it sits above the rest.
      const order = series
        .map((entry, seriesIndex) => ({ entry, seriesIndex }))
        .sort((a, b) => Number(a.entry.contract.id === activeHighlightId) - Number(b.entry.contract.id === activeHighlightId));
      const revealX = padding + width * progress;
      context.save();
      context.beginPath();
      context.rect(0, 0, revealX + 4, bounds.height);
      context.clip();
      order.forEach(({ entry: { contract, history }, seriesIndex }) => {
        const color = MULTI_LINE_COLORS[seriesIndex % MULTI_LINE_COLORS.length];
        const isDimmed = activeHighlightId !== null && contract.id !== activeHighlightId;
        const isHighlighted = activeHighlightId !== null && contract.id === activeHighlightId;
        context.globalAlpha = isDimmed ? 0.2 : 1;
        context.strokeStyle = color;
        context.lineWidth = isHighlighted ? 3.25 : bounds.width <= 520 ? 2.25 : 2.75;
        context.lineCap = "round";
        context.lineJoin = "round";
        // Smooth the line with midpoint quadratic curves, matching the sports
        // win-probability chart, so the series read as clean trends.
        const points = history.map((point, pointIndex) => ({
          x: padding + (pointIndex / (history.length - 1)) * width,
          y: valueToY(point),
        }));
        context.beginPath();
        context.moveTo(points[0].x, points[0].y);
        for (let i = 0; i < points.length - 1; i += 1) {
          const midX = (points[i].x + points[i + 1].x) / 2;
          const midY = (points[i].y + points[i + 1].y) / 2;
          context.quadraticCurveTo(points[i].x, points[i].y, midX, midY);
        }
        const last = points[points.length - 1];
        context.quadraticCurveTo(last.x, last.y, last.x, last.y);
        context.shadowColor = color;
        context.shadowBlur = 4;
        context.stroke();
        context.shadowBlur = 0;
        context.globalAlpha = 1;
      });
      context.restore();

      const endAlpha = hoverIndex === null ? Math.max(0, Math.min(1, (progress - 0.82) / 0.18)) : 0;
      order.forEach(({ entry: { contract }, seriesIndex }) => {
        const color = MULTI_LINE_COLORS[seriesIndex % MULTI_LINE_COLORS.length];
        const isDimmed = activeHighlightId !== null && contract.id !== activeHighlightId;
        const isHighlighted = activeHighlightId !== null && contract.id === activeHighlightId;
        const seriesAlpha = isDimmed ? 0.2 : 1;
        const endY = valueToY(contract.chance);
        const signalProgress = pulseEndpoints ? ringSignalProgress(time) : 0;
        context.fillStyle = color;
        context.globalAlpha = endAlpha * seriesAlpha;
        context.beginPath();
        context.arc(padding + width, endY, isHighlighted ? 5 : 4.5, 0, Math.PI * 2);
        context.fill();
        context.strokeStyle = color;
        context.lineWidth = 1.5;
        context.globalAlpha = pulseEndpoints ? endAlpha * seriesAlpha * ringAlpha(signalProgress) : 0;
        context.beginPath();
        context.arc(padding + width, endY, ringRadius(signalProgress), 0, Math.PI * 2);
        context.stroke();
        context.globalAlpha = 1;
      });

      if (hoverIndex !== null) {
        const pointIndex = Math.max(0, Math.min(series[0].history.length - 1, hoverIndex));
        const hoverX = padding + (pointIndex / (series[0].history.length - 1)) * width;
        context.strokeStyle = border;
        context.globalAlpha = 0.45;
        context.lineWidth = 1;
        context.beginPath();
        context.moveTo(hoverX, padding);
        context.lineTo(hoverX, padding + height);
        context.stroke();
        context.globalAlpha = 1;

        const start = Date.UTC(2026, 5, 28, 2);
        const timestamp = new Date(start + (pointIndex / (series[0].history.length - 1)) * 30 * 24 * 60 * 60 * 1000);
        const dateLabel = timestamp.toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" }).toUpperCase() + ", 2 AM";
        context.font = "600 12px Inter, sans-serif";
        const dateWidth = context.measureText(dateLabel).width;
        const dateX = hoverX + dateWidth + 14 > bounds.width ? hoverX - dateWidth - 8 : hoverX + 8;
        context.fillStyle = surface;
        context.fillRect(dateX - 4, 0, dateWidth + 8, 20);
        context.fillStyle = text;
        context.fillText(dateLabel, dateX, 14);

        const rows = series.map(({ contract, history }, seriesIndex) => ({
          color: MULTI_LINE_COLORS[seriesIndex % MULTI_LINE_COLORS.length],
          label: `${contract.label} ${history[pointIndex].toFixed(1)}%`,
          pointY: valueToY(history[pointIndex]),
          displayY: valueToY(history[pointIndex]),
        })).sort((left, right) => left.displayY - right.displayY);
        const rowGap = 18;
        rows.forEach((row, index) => {
          if (index > 0) row.displayY = Math.max(row.displayY, rows[index - 1].displayY + rowGap);
        });
        const lowerBound = padding + height - 8;
        if (rows[rows.length - 1].displayY > lowerBound) {
          const shift = rows[rows.length - 1].displayY - lowerBound;
          rows.forEach((row) => { row.displayY -= shift; });
        }
        if (rows[0].displayY < 28) {
          const shift = 28 - rows[0].displayY;
          rows.forEach((row) => { row.displayY += shift; });
        }

        context.font = "600 12px Inter, sans-serif";
        rows.forEach((row) => {
          const labelWidth = context.measureText(row.label).width;
          const labelX = hoverX + labelWidth + 24 > bounds.width ? hoverX - labelWidth - 16 : hoverX + 16;
          context.globalAlpha = 0.94;
          context.fillStyle = surface;
          context.fillRect(labelX - 5, row.displayY - 10, labelWidth + 10, 18);
          context.globalAlpha = 1;
          context.fillStyle = row.color;
          context.beginPath();
          context.arc(hoverX, row.pointY, 4.5, 0, Math.PI * 2);
          context.fill();
          context.strokeStyle = surface;
          context.lineWidth = 2;
          context.stroke();
          context.fillStyle = row.color;
          context.fillText(row.label, labelX, row.displayY + 4);
        });
      }
    };
    let raf = 0;
    let lastFrame = -Infinity;
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const pulse = () => {
      const step = (time: number) => {
        raf = requestAnimationFrame(step);
        if (time - lastFrame < PULSE_FRAME_MS) return;
        lastFrame = time;
        draw(1, time);
      };
      raf = requestAnimationFrame(step);
    };
    if (prefersReducedMotion || !pulseEndpoints) {
      introDoneRef.current = true;
      draw(1);
    } else if (introDoneRef.current || hoverIndex !== null || activeHighlightId !== null) {
      introDoneRef.current = true;
      pulse();
    } else {
      const duration = 700;
      let startTime = 0;
      const step = (time: number) => {
        if (!startTime) startTime = time;
        const t = Math.min(1, (time - startTime) / duration);
        const eased = 1 - Math.pow(1 - t, 3);
        draw(eased, time);
        if (t < 1) {
          raf = requestAnimationFrame(step);
        } else {
          introDoneRef.current = true;
          pulse();
        }
      };
      raf = requestAnimationFrame(step);
    }
    // rAF-deferred: see the note on the probability chart above.
    let resizeFrame = 0;
    const observer = new ResizeObserver(() => {
      if (resizeFrame) return;
      resizeFrame = requestAnimationFrame(() => { resizeFrame = 0; draw(1, lastFrame === -Infinity ? 0 : lastFrame); });
    });
    observer.observe(canvas);
    return () => { observer.disconnect(); if (raf) cancelAnimationFrame(raf); if (resizeFrame) cancelAnimationFrame(resizeFrame); };
  }, [series, hoverIndex, activeHighlightId, pulseEndpoints]);

  return (
    <section className="oddsLineChart oddsLineChart--multi" aria-label="Outcome odds history">
      <div className="multiOddsLegend">
        {topContracts.map((contract, index) => (
          <button
            type="button"
            key={contract.id}
            className={activeHighlightId !== null && contract.id !== activeHighlightId ? "multiOddsLegend__item--dimmed" : ""}
            aria-label={`Isolate ${contract.label} in the odds history chart`}
            onPointerEnter={() => setLegendHighlightId(contract.id)}
            onPointerLeave={() => setLegendHighlightId(null)}
            onFocus={() => setLegendHighlightId(contract.id)}
            onBlur={() => setLegendHighlightId(null)}
          >
            <i style={{ background: MULTI_LINE_COLORS[index % MULTI_LINE_COLORS.length] }} />
            <span>{contract.label}</span>
            <strong>{contract.chance}%</strong>
          </button>
        ))}
      </div>
      <div className="oddsPlot">
        <div className="oddsYAxis" aria-hidden="true">{[75, 50, 25].map((level) => <span key={level} style={{ top: `${100 - level}%` }}>{level}%</span>)}</div>
        <canvas
          ref={canvasRef}
          className="oddsCanvas oddsCanvas--interactive"
          role="img"
          tabIndex={0}
          aria-label={`Interactive odds history for ${topContracts.map((contract) => contract.label).join(", ")}`}
          onPointerMove={(event) => {
            const bounds = event.currentTarget.getBoundingClientRect();
            const ratio = Math.max(0, Math.min(1, (event.clientX - bounds.left - 6) / Math.max(1, bounds.width - 12)));
            setHoverIndex(Math.round(ratio * (series[0].history.length - 1)));
          }}
          onPointerDown={(event) => {
            const bounds = event.currentTarget.getBoundingClientRect();
            const ratio = Math.max(0, Math.min(1, (event.clientX - bounds.left - 6) / Math.max(1, bounds.width - 12)));
            setHoverIndex(Math.round(ratio * (series[0].history.length - 1)));
          }}
          onPointerLeave={() => setHoverIndex(null)}
          onFocus={() => setHoverIndex(series[0].history.length - 1)}
          onBlur={() => setHoverIndex(null)}
          onKeyDown={(event) => {
            if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
            event.preventDefault();
            setHoverIndex((current) => Math.max(0, Math.min(series[0].history.length - 1, (current ?? series[0].history.length - 1) + (event.key === "ArrowRight" ? 1 : -1))));
          }}
        />
      </div>
    </section>
  );
}

function MarketDetailHeader({ market, demoPhase: _demoPhase = FINAL_DEMO_PHASE }: { market: DetailMarket; demoPhase?: number }) {
  const lifecycle = market.lifecycle ?? "scheduled";
  const marketStatusLabel = lifecycle === "scheduled" ? "Open" : lifecycle[0].toUpperCase() + lifecycle.slice(1);
  const isLiveMention = market.category === "Mention" && lifecycle === "live";
  const isCompletedMention = market.category === "Mention" && (lifecycle === "closed" || lifecycle === "resolved");
  const isResolvedMarket = market.category !== "Mention" && lifecycle === "resolved";
  // Nothing between the title and the Live audio panel while a Mention call is
  // running: the status line duplicates the panel's own live mark, and the
  // description is pre-call framing ("expect updates on…") that has expired
  // the moment the call starts.
  const mentionMetadata = isCompletedMention
    ? `${market.callDate ?? market.closes} • ${market.callDuration ?? "Duration unavailable"}`
    : market.closes;
  const marketMetadata = isResolvedMarket
    ? market.resolvedDate ?? market.closes
      ? `Resolved • ${market.resolvedDate ?? market.closes}`
      : "Resolved"
    : market.closes;
  const metadata = market.category === "Mention" ? mentionMetadata : marketMetadata;
  return <header className={`detailHeader${market.category === "Mention" ? " detailHeader--mention" : ""}`}><DetailIdentity market={market} /><div><h2>{market.title}</h2>{!isLiveMention && <>{metadata && <p className="detailDeadline">{metadata}</p>}{!isCompletedMention && !isResolvedMarket && <p>{market.description}</p>}</>}{market.category !== "Mention" && market.lifecycle && !isResolvedMarket && <em className={`marketLifecycle marketLifecycle--${lifecycle}`}>{marketStatusLabel}</em>}</div></header>;
}

// Speech is not a sine wave. Each bar gets its own duration and offset, chosen
// so no two share a common multiple — the row never resolves into a marching
// pattern the way a single shared duration does.
// Enough bars to run the full width of the panel at any size; the row clips
// from the left, the way a rolling meter does. Generated rather than typed so
// nothing repeats on a short cycle and gives the loop away.
const WAVEFORM_BAR_DURATIONS = [610, 970, 730, 1130, 830, 1290, 670, 1070, 790, 1190, 710, 890];
const WAVEFORM_BARS: { peak: number; duration: number; delay: number }[] = (() => {
  let seed = 20260807;
  const next = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
  return Array.from({ length: 72 }, (_, index) => ({
    peak: 0.24 + next() * 0.76,
    duration: WAVEFORM_BAR_DURATIONS[index % WAVEFORM_BAR_DURATIONS.length] + (index % 7) * 23,
    delay: -Math.round(next() * 1400),
  }));
})();

/** Replaces the odds chart while a Mention call is live. A price history of a
    call still in progress is the least useful thing on the page; the call
    itself is what settles the picks, so the audio takes that slot.
    Transcript deferred — the waveform is the whole widget for now. */
/** Elapsed call time. Starts from a fixed offset rather than zero so the demo
    opens on a call already in progress instead of one that just began. */
function useCallElapsed(active: boolean) {
  const [seconds, setSeconds] = useState(CALL_START_OFFSET_SECONDS);
  useEffect(() => {
    if (!active) return undefined;
    const timer = window.setInterval(() => setSeconds((current) => current + 1), 1000);
    return () => window.clearInterval(timer);
  }, [active]);
  const displayedSeconds = active ? seconds : CALL_START_OFFSET_SECONDS;
  const minutes = Math.floor(displayedSeconds / 60);
  return `${String(minutes).padStart(2, "0")}:${String(displayedSeconds % 60).padStart(2, "0")}`;
}

const CALL_START_OFFSET_SECONDS = 8 * 60 + 12;

function MentionLiveAudio() {
  // Starts off: audio that begins on its own is a hostile default, and browsers
  // block unmuted autoplay regardless.
  const [on, setOn] = useState(false);
  const elapsed = useCallElapsed(true);
  return (
    <section className="mentionLiveAudio" aria-labelledby="mention-audio-title" data-token-inspector-label="Live call audio" data-token-inspector="Surface: --color-surface-base; Radius: --radius-24; Live mark: --color-live-content; Waveform: --color-icon-primary">
      <h2 id="mention-audio-title" className="mentionLiveAudio__copy"><span className="detailLiveStatus"><i aria-hidden="true" />Live</span></h2>
      <span className="mentionLiveAudio__elapsed" aria-label={`Call running for ${elapsed}`}>{elapsed}</span>
      {/* Nothing while muted: a flat row of dots is a waveform of silence, which
          is just noise next to a button that already says Unmute. */}
      {on && <span className="mentionWaveform" aria-hidden="true">
        {WAVEFORM_BARS.map((bar, index) => <i key={index} style={{ "--peak": bar.peak, "--bar-duration": `${bar.duration}ms`, "--bar-delay": `${bar.delay}ms` } as CSSProperties} />)}
      </span>}
      {/* Icon Library SpeakerHigh / SpeakerSlash, Fill=False, masked so the
          mark takes the button's own text colour through its hover state. */}
      <button type="button" className="mentionLiveAudio__toggle" aria-pressed={on} onClick={() => setOn((value) => !value)}>
        <span className="mentionLiveAudio__icon" style={{ "--icon": `url(/assets/icons/${on ? "SpeakerHigh" : "SpeakerSlash"}.svg)` } as CSSProperties} aria-hidden="true" />
        {on ? "Mute" : "Unmute"}
      </button>
    </section>
  );
}

const MENTION_SAID_TICK_MS = 5200;
// Not every term gets said on a call. Marking all of them eventually would make
// the state meaningless — the interesting part is which ones land.
const MENTION_SAID_SHARE = 0.6;

/** Which terms have been said so far, in a deterministic order seeded by the
    market so the same call always plays out the same way. */
function useMentionSaidTerms(market: DetailMarket, active: boolean) {
  const order = useMemo(() => {
    const seed = market.id.split("").reduce((total, character) => total + character.charCodeAt(0), 0) || 1;
    return market.contracts
      .map((contract, index) => ({
        id: contract.id,
        key: Array.from({ length: index + 1 }).reduce<number>((value) => (value * 9301 + 49297) % 233280, seed),
      }))
      .sort((a, b) => a.key - b.key)
      .map((entry) => entry.id)
      .slice(0, Math.ceil(market.contracts.length * MENTION_SAID_SHARE));
  }, [market]);
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!active) return undefined;
    const timer = window.setInterval(() => setCount((current) => Math.min(order.length, current + 1)), MENTION_SAID_TICK_MS);
    return () => window.clearInterval(timer);
  }, [active, order.length]);
  return useMemo(() => new Set(active ? order.slice(0, count) : []), [active, order, count]);
}

/** Per-term probability history for a live call. Inline SVG because this is a
    chart, not an icon — same shape as MatchupOddsSparkline, same generator as
    the detail chart, so a term's line matches the chart it replaced. */
function MentionTermSparkline({ marketId, contract, said, delayMs = 0 }: { marketId: string; contract: BinaryContract; said: boolean; delayMs?: number }) {
  // The viewBox tracks the rendered width so user units are pixels. A fixed
  // viewBox stretched by preserveAspectRatio="none" scales the dash pattern
  // too, which turns the draw-in animation into a dotted line.
  const wrapRef = useRef<HTMLSpanElement | null>(null);
  const [W, setW] = useState(160);
  useLayoutEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return undefined;
    const apply = (value: number) => setW(Math.max(60, Math.round(value)));
    apply(wrap.getBoundingClientRect().width);
    if (typeof ResizeObserver === "undefined") return undefined;
    let lastWidth = Math.round(wrap.getBoundingClientRect().width);
    const observer = new ResizeObserver((entries) => {
      const width = Math.round(entries[0]?.contentRect.width ?? 0);
      if (width === lastWidth) return;
      lastWidth = width;
      apply(width);
    });
    observer.observe(wrap);
    return () => observer.disconnect();
  }, []);
  const H = 28;
  const PAD = 3;
  const history = useMemo(() => {
    const base = buildOddsHistory(`${marketId}-${contract.id}`, contract.chance);
    // A said term is settled: the line resolves to certainty rather than
    // drifting around a probability that no longer has anything to predict.
    return said ? [...base, 100, 100] : base;
  }, [marketId, contract.id, contract.chance, said]);
  const low = Math.min(...history);
  const high = Math.max(...history);
  const span = Math.max(1, high - low);
  const points = history
    .map((value, index) => `${((index / (history.length - 1)) * W).toFixed(2)},${(PAD + (1 - (value - low) / span) * (H - PAD * 2)).toFixed(2)}`)
    .join(" ");
  // The dash length has to be the real path length. `pathLength` looks like the
  // tidy way to normalise it, but the dash pattern is not scaled by it — a
  // dasharray of 1 renders as a 1px dotted line, not one full-length dash.
  const lineRef = useRef<SVGPolylineElement | null>(null);
  useLayoutEffect(() => {
    const line = lineRef.current;
    if (!line) return;
    const length = line.getTotalLength();
    line.style.setProperty("--spark-length", `${length}`);
  }, [points]);
  return (
    // The line draws itself in, staggered down the list, and redraws when the
    // term lands so you watch it resolve to certainty. `key` on said forces the
    // replay. One-shot, not a loop — it says "this just changed", then stops.
    <span className="mentionTermSparkline" ref={wrapRef} style={{ "--spark-delay": `${delayMs}ms` } as CSSProperties}>
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} aria-hidden="true">
        <polyline ref={lineRef} key={String(said)} points={points} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round" />
      </svg>
    </span>
  );
}

function MarketContractRow({ market, contract, selection, onTrade, onHover, said = false, rowIndex = 0 }: { market: DetailMarket; contract: BinaryContract; selection: TradeSelection | null; onTrade: (marketId: string, contractId: string, side: TradeSide) => void; onHover?: (contractId: string | null) => void; said?: boolean; rowIndex?: number }) {
  const lifecycle = market.lifecycle ?? "scheduled";
  const isLiveMention = market.category === "Mention" && lifecycle === "live";
  // Once the call is running there is nothing to select, so the row stops
  // offering it: the live question is which terms have landed, not what you
  // would pay for them.
  if (isLiveMention) {
    return (
      <article className={`contractRow contractRow--live contractRow--mentionLive${said ? " contractRow--said" : ""}`}>
        {/* The chip sits with the term it belongs to, not in a column of its
            own: it is a fact about that word, and nothing when it has not
            happened yet. */}
        <span className="contractCopy contractCopy--mentionLive"><strong>{contract.label}</strong>{said && <span className="mentionSaidChip">Mentioned</span>}</span>
        <MentionTermSparkline marketId={market.id} contract={contract} said={said} delayMs={rowIndex * 70} />
        {/* Keyed on the value so a change remounts the span and replays the
            roll — a number that changes silently on a live page is easy to
            miss. */}
        <strong className="contractChance contractChance--ticker" key={said ? "said" : "live"}>{said ? 100 : contract.chance}%</strong>
      </article>
    );
  }
  if (market.category === "Mention" && lifecycle === "closed") {
    return (
      <article className="contractRow contractRow--closed contractRow--mentionPending">
        <span className="contractCopy"><strong>{contract.label}</strong></span>
        <span className="marketResolution marketResolution--pending">Reviewing transcript</span>
      </article>
    );
  }
  if (market.category === "Mention" && lifecycle === "resolved") {
    const factualResult = mentionSettledSide(contract) === "yes" ? "Mentioned" : "Not mentioned";
    return (
      <article className="contractRow contractRow--resolved contractRow--mentionResolved">
        <span className="contractCopy"><strong>{contract.label}</strong></span>
        <span className="marketResolution" aria-label={`${contract.label}: ${factualResult}`}>{factualResult}</span>
      </article>
    );
  }
  if (market.category !== "Mention" && lifecycle === "resolved") {
    const factualResult = marketSettledSide(contract) === "yes" ? "Resolved Yes" : "Resolved No";
    return (
      <article className="contractRow contractRow--resolved contractRow--marketResolved">
        <span className="contractCopy"><strong>{contract.label}</strong></span>
        <span className="marketResolution" aria-label={`${contract.label}: ${factualResult}`}>{factualResult}</span>
      </article>
    );
  }
  const locked = lifecycle === "suspended" || lifecycle === "closed" || lifecycle === "resolved";
  return (
    <article className={`contractRow contractRow--${lifecycle}`} onMouseEnter={() => onHover?.(contract.id)} onMouseLeave={() => onHover?.(null)}>
      <span className="contractCopy"><strong>{contract.label}</strong></span>
      <strong className="contractChance">{contract.chance}%</strong>
      <div className="contractActions">
        <OutcomeSelectorButton className="contractAction" label="Yes" multiplier={formatMultiplier(contract.yes)} selected={selection?.contractId === contract.id && selection.side === "yes"} disabled={locked} suspended={lifecycle === "suspended"} showLock={lifecycle === "suspended"} reason={locked ? "Market temporarily unavailable" : ""} onSelect={() => onTrade(market.id, contract.id, "yes")} ariaLabel={`Yes, ${formatMultiplier(contract.yes).replace("x", " times")}${locked ? ", market temporarily unavailable" : ""}`} inspectorLabel="Mention outcome selector" />
        <OutcomeSelectorButton className="contractAction" label="No" multiplier={formatMultiplier(contract.no)} selected={selection?.contractId === contract.id && selection.side === "no"} disabled={locked} suspended={lifecycle === "suspended"} showLock={lifecycle === "suspended"} reason={locked ? "Market temporarily unavailable" : ""} onSelect={() => onTrade(market.id, contract.id, "no")} ariaLabel={`No, ${formatMultiplier(contract.no).replace("x", " times")}${locked ? ", market temporarily unavailable" : ""}`} inspectorLabel="Mention outcome selector" />
      </div>
    </article>
  );
}

function MarketInfoPanel({ market, activeTab, onChange }: { market: DetailMarket; activeTab: "rules" | "context"; onChange: (tab: "rules" | "context") => void }) {
  const showMarketContext = market.category !== "Mention";
  const visibleTab = showMarketContext ? activeTab : "rules";
  return (
    <section className="rulesSection" aria-labelledby="rules-title">
      {showMarketContext && <div className="rulesTabs" role="tablist" aria-label="Market information">
        <button role="tab" aria-selected={visibleTab === "rules"} className={visibleTab === "rules" ? "rulesTab rulesTab--active" : "rulesTab"} onClick={() => onChange("rules")}>Rules</button>
        <button role="tab" aria-selected={visibleTab === "context"} className={visibleTab === "context" ? "rulesTab rulesTab--active" : "rulesTab"} onClick={() => onChange("context")}>Market context</button>
      </div>}
      {visibleTab === "rules" ? <div key={visibleTab} className="rulesContent tabPanelMotion"><h2 id="rules-title">How this market resolves</h2>{market.rules.map((rule) => <p key={rule}>{rule}</p>)}<div className="resolutionSource"><span>Resolution source</span>{market.resolutionSource === "Longshot" ? <span className="resolutionSource__logo" role="img" aria-label="Longshot" style={{ WebkitMaskImage: "url(/assets/longshot-logo.svg)", maskImage: "url(/assets/longshot-logo.svg)" }} /> : <strong>{market.resolutionSource}</strong>}</div></div> : <div key={visibleTab} className="rulesContent tabPanelMotion"><h2 id="rules-title">Market context</h2><p>{market.context}</p></div>}
    </section>
  );
}

function RelatedMarketRow({ market, onOpen }: { market: DetailMarket; onOpen: () => void }) {
  const label = market.category === "Mention" ? mentionEventLabel(market) : market.title;
  return <button onClick={onOpen}><DetailIdentity market={market} /><span><strong>{label}</strong>{market.closes && <small>{market.closes}</small>}</span><LibraryIcon name="ArrowRight" /></button>;
}

/* A market is available once its phase has landed. Phase 3 ships earnings calls
   only, so the press-conference and policy-address mention markets carry
   minPhase 11 and must be filtered wherever a market can be reached - the
   lobby, the featured rail, browse rows, related markets, and the specimen
   fixtures. Missing one lets a phase-3 viewer reach phase-11 inventory. */
const marketAvailable = (market: DetailMarket, phase: number) => {
  if (market.category === "More" && phase < 11) return false;
  return market.minPhase === undefined || phase >= market.minPhase;
};

const mentionSectionLabel = (_phase: number) => "Mentions";

function GenericMarketDetail({ market, selections, entries, stake, setStake, ticketState, detailTab, setDetailTab, authState, onAuth, onTrade, onSubmitTrade, onClearTrade, onRemoveTrade, onBack, onOpenRelated, demoPhase = FINAL_DEMO_PHASE }: { market: DetailMarket; selections: TradeSelection[]; entries: MarketEntry[]; stake: number; setStake: (stake: number) => void; ticketState: TradeTicketState; detailTab: "rules" | "context"; setDetailTab: (tab: "rules" | "context") => void; authState: SportsDemoAuthState; onAuth: () => void; onTrade: (marketId: string, contractId: string, side: TradeSide) => void; onSubmitTrade: () => void; onClearTrade: () => void; onRemoveTrade: (contractId: string) => void; onBack: () => void; onOpenRelated: (id: string) => void; demoPhase?: number }) {
  const firstContract = market.contracts[0];
  const chartContract = market.contracts.find((contract) => contract.id === selections.at(-1)?.contractId) ?? firstContract;
  const pulseChartEndpoints = market.lifecycle !== "resolved";
  // Probability history is useful only while an earnings call still has an
  // unresolved future. Once the call closes, the product moves from prediction
  // to verification/settlement, so the chart leaves the page in both Closed
  // and Resolved states.
  const isResolvedMarket = market.category !== "Mention" && market.lifecycle === "resolved";
  const showMarketChart = !isResolvedMarket && (market.category !== "Mention" || market.lifecycle === "scheduled" || market.lifecycle === undefined);
  // Soonest first, so a list of scheduled events reads as a running order
  // rather than fixture order. Markets without a time keep their source order.
  const related = DETAIL_MARKETS
    .filter((item) => item.category === market.category && item.id !== market.id && marketAvailable(item, demoPhase))
    .sort((a, b) => (a.closesAt ? Date.parse(a.closesAt) : Infinity) - (b.closesAt ? Date.parse(b.closesAt) : Infinity))
    .slice(0, 3);
  const isScheduledMention = market.category === "Mention" && (market.lifecycle === "scheduled" || market.lifecycle === undefined);
  const showMentionActivity = market.category === "Mention" && (market.lifecycle === "live" || market.lifecycle === "closed" || market.lifecycle === "resolved");
  const isLiveMention = market.category === "Mention" && market.lifecycle === "live";
  const isClosedMention = market.category === "Mention" && market.lifecycle === "closed";
  const isResolvedMention = market.category === "Mention" && market.lifecycle === "resolved";
  const showMarketChat = market.category !== "Mention";
  const showMarketActivity = market.category !== "Mention" && entries.length > 0;
  const outcomeHelper = isClosedMention
    ? "Results are being verified against the final transcript."
    : isResolvedMention
      ? "Confirmed against the final call transcript."
      : isResolvedMarket
        ? "Final result confirmed against the declared resolution source."
      : market.category === "Mention"
        ? isLiveMention ? "Terms are marked as they are said on the call." : "Select which terms will be said."
        : market.contracts.length > 1
          ? "Choose one or more."
          : null;
  const saidTerms = useMentionSaidTerms(market, isLiveMention);
  const [hoveredContractId, setHoveredContractId] = useState<string | null>(null);
  return (
    <div className="detailLayout">
      <div className="matchupBreadcrumb">
        <button className="backButton" onClick={onBack}><LibraryIcon name="ArrowRight" className="backButton__arrow" rotate={180} /> Back to {market.category === "Mention" ? mentionSectionLabel(demoPhase).toLowerCase() : market.category === "More" ? "more" : market.category.toLowerCase()} markets</button>
        <SharePageMenu className="matchupShare" title={market.title} />
      </div>
      <div className="detailMain">
        <MarketDetailHeader market={market} demoPhase={demoPhase} />

        {isLiveMention
          ? <MentionLiveAudio />
          : showMarketChart
            ? market.contracts.length > 2 ? <MultiOddsLineChart marketId={market.id} contracts={market.contracts} highlightId={hoveredContractId} pulseEndpoints={pulseChartEndpoints} /> : <OddsLineChart marketId={`${market.id}-${chartContract.id}`} chance={chartContract.chance} label={chartContract.label} pulseEndpoints={pulseChartEndpoints} compact={market.category !== "Mention"} />
            : null}

        <section id="market-outcomes" className="contractSection" aria-labelledby="contracts-title">
          <div className="marketListHead"><div><h2 id="contracts-title">{isClosedMention || isResolvedMention ? "Mention results" : isResolvedMarket ? market.contracts.length === 1 ? "Result" : "Results" : market.category === "Mention" ? "Mentions" : market.contracts.length === 1 ? "Outcome" : "Outcomes"}</h2>{outcomeHelper && <p>{outcomeHelper}</p>}</div></div>
          <div className="contractRows">
            {market.contracts.map((contract, index) => <MarketContractRow key={contract.id} market={market} contract={contract} selection={selections.find((selection) => selection.contractId === contract.id) ?? null} onTrade={onTrade} onHover={setHoveredContractId} said={saidTerms.has(contract.id)} rowIndex={index} />)}
          </div>
        </section>

        <MarketInfoPanel market={market} activeTab={detailTab} onChange={setDetailTab} />

        {isScheduledMention && <div className="mentionEventChatPre"><EventChat authState={authState} onAuth={onAuth} seedMessages={mentionChatMessagesFor(market)} /></div>}
        {related.length > 0 && <section className="relatedMarkets" aria-labelledby="related-title"><div className="marketListHead"><div><h2 id="related-title">{market.category === "Mention" ? "More mention markets" : "Related markets"}</h2></div></div><div>{related.map((item) => <RelatedMarketRow key={item.id} market={item} onOpen={() => onOpenRelated(item.id)} />)}</div></section>}
        {showMentionActivity && <div className="mentionEventActivityMobile"><MentionEventRail market={market} entries={entries} authState={authState} onAuth={onAuth} /></div>}
      </div>
      <aside className={showMentionActivity ? "detailTradeRail detailTradeRail--activity" : showMarketChat ? "detailTradeRail detailTradeRail--market-chat" : "detailTradeRail"} aria-label={showMentionActivity || showMarketActivity ? "Entries and chat" : isResolvedMarket ? "Chat" : showMarketChat ? "Slip and chat" : "Slip"}>
        {showMentionActivity
          ? <MentionEventRail market={market} entries={entries} authState={authState} onAuth={onAuth} />
          : isResolvedMarket
            ? <MarketEventRail market={market} entries={entries} authState={authState} onAuth={onAuth} />
          : <>
              <MarketSlip market={market} selections={selections} stake={stake} setStake={setStake} authState={authState} onAuth={onAuth} onClear={onClearTrade} onRemove={onRemoveTrade} state={ticketState} onSubmit={onSubmitTrade} />
              {entries.length > 0 && <MarketEntriesPanel market={market} entries={entries} />}
              {showMarketChat && <div className="marketEventChat"><EventChat authState={authState} onAuth={onAuth} seedMessages={marketChatMessagesFor(market)} /></div>}
            </>}
      </aside>
    </div>
  );
}

function MarketEventRail({ market, entries, authState, onAuth }: { market: DetailMarket; entries: MarketEntry[]; authState: SportsDemoAuthState; onAuth: () => void }) {
  return <>{entries.length > 0 && <MarketEntriesPanel market={market} entries={entries} />}<div className="marketEventChat"><EventChat authState={authState} onAuth={onAuth} seedMessages={marketChatMessagesFor(market)} /></div></>;
}

function MarketEntriesPanel({ market, entries }: { market: DetailMarket; entries: MarketEntry[] }) {
  return (
    <section className="entriesPanel mentionEntriesPanel" aria-label="My entries">
      <div className="entriesPanel__head"><h2>My entries</h2></div>
      <div className="entriesPanel__list">
        {entries.map((entry) => <MarketEntryCard key={entry.id} market={market} entry={entry} />)}
      </div>
    </section>
  );
}

function MarketEntryCard({ market, entry }: { market: DetailMarket; entry: MarketEntry }) {
  const legs = entry.selections.flatMap((selection) => {
    const contract = market.contracts.find((item) => item.id === selection.contractId);
    return contract ? [{ contract, selection }] : [];
  });
  const multiplier = legs.reduce((total, { contract, selection }) => total * contract[selection.side], 1);
  const resolved = market.lifecycle === "resolved";
  const won = resolved && legs.length > 0 && legs.every(({ contract, selection }) => selection.side === marketSettledSide(contract));
  const payout = resolved ? won ? entry.stake * multiplier : 0 : entry.stake * multiplier;
  const status = resolved ? won ? "Won" : "Lost" : "Active";
  return (
    <article className={won ? "entryCard entryCard--won" : "entryCard"}>
      <div className="entryCard__head">
        <span className="entryCard__copy"><strong>{legs.length === 1 ? `${legs[0].contract.label} • ${legs[0].selection.side === "yes" ? "Yes" : "No"}` : `${legs.length}-pick combo`}</strong></span>
        <span className="entryCard__stats"><span className="entryCard__statLine"><span className={won ? "entryCard__pill entryCard__pill--win" : "entryCard__pill"}>{status}</span><strong>{formatMultiplier(multiplier)}</strong></span><span className="entryCard__payout">${entry.stake} <i aria-hidden="true">→</i> <b>${payout.toFixed(2)}</b></span></span>
      </div>
      <div className="entryCard__legs">{legs.map(({ contract, selection }) => {
        const result = resolved ? marketSettledSide(contract) === "yes" ? "Resolved Yes" : "Resolved No" : "Open";
        return <div className="entryCard__leg entryCard__leg--unmarked" key={contract.id}><span className="entryCard__legCopy"><strong>{contract.label}</strong><small>{selection.side === "yes" ? "Yes" : "No"}</small></span><span className="entryCard__legResult">{result}</span></div>;
      })}</div>
    </article>
  );
}

function MentionEventRail({ market, entries, authState, onAuth }: { market: DetailMarket; entries: MarketEntry[]; authState: SportsDemoAuthState; onAuth: () => void }) {
  return <>{entries.length > 0 && <MentionEntriesPanel market={market} entries={entries} />}<EventChat authState={authState} onAuth={onAuth} seedMessages={mentionChatMessagesFor(market)} hideHeading /></>;
}

function MentionEntriesPanel({ market, entries }: { market: DetailMarket; entries: MarketEntry[] }) {
  const state = market.lifecycle === "resolved" ? "resolved" : market.lifecycle === "closed" ? "pending" : "live";
  return (
    <section className="entriesPanel mentionEntriesPanel" aria-label="My entries">
      <div className="entriesPanel__head"><h2>My entries</h2></div>
      <div className="entriesPanel__list">
        {entries.map((entry) => <MentionEntryCard key={entry.id} market={market} entry={entry} state={state} />)}
      </div>
    </section>
  );
}

/* The demo needs determinate settled outcomes so an entry never claims a win
   merely because it was selected. Production resolution comes from the source
   named in the market rules; this fixture mirrors the seeded market outcome. */
const MENTION_SETTLED_FIXTURES: Record<string, TradeSide> = {
  "earn-cash": "yes", "earn-gigawatt": "yes", "earn-meta": "yes", "earn-nvidia": "yes", "earn-aether": "no", "earn-hyperscaler": "yes", "earn-vera-rubin": "no", "earn-clickhouse": "yes",
  "ddog-ai": "yes", "ddog-observability": "yes", "ddog-bits": "yes", "ddog-consumption": "no", "ddog-kubernetes": "yes", "ddog-margin": "yes",
  "ceg-data-center": "yes", "ceg-nuclear": "yes", "ceg-crane": "no", "ceg-pjm": "no", "ceg-capacity": "yes",
  "cop-buyback-5": "yes", "ph-tariff-3": "no",
};

const MARKET_SETTLED_FIXTURES: Record<string, TradeSide> = {
  "bieber-boy": "yes",
  "ai-model-launch": "yes",
  "award-1": "yes", "award-2": "no", "award-3": "yes", "award-4": "no",
  "award-5": "no", "award-6": "yes", "award-7": "no", "award-8": "no",
  "chi-heat": "no",
};

function mentionSettledSide(contract: BinaryContract): TradeSide {
  return MENTION_SETTLED_FIXTURES[contract.id] ?? "yes";
}

function mentionPhraseFact(contract: BinaryContract): MentionPhraseResult {
  return mentionSettledSide(contract) === "yes" ? "Mentioned" : "Not mentioned";
}

function pendingMentionPhraseResult(entry: MarketEntry, contract: BinaryContract): MentionPhraseResult {
  if (!entry.mentionPhraseResults) return "Pending certification";
  return entry.mentionPhraseResults[contract.id] ?? "Under review";
}

function marketSettledSide(contract: BinaryContract): TradeSide {
  return MARKET_SETTLED_FIXTURES[contract.id] ?? (contract.chance >= 50 ? "yes" : "no");
}

function MentionEntryResultMark({ correct }: { correct: boolean }) {
  return <img className="entryCard__resultIcon" src={correct ? "/portfolio/assets/figma/hit.svg" : "/portfolio/assets/figma/miss.svg"} alt={correct ? "Hit" : "Miss"} />;
}

function MentionEntryCard({ market, entry, state }: { market: DetailMarket; entry: MarketEntry; state: "live" | "pending" | "resolved" }) {
  const legs = entry.selections.flatMap((selection) => {
    const contract = market.contracts.find((item) => item.id === selection.contractId);
    return contract ? [{ contract, selection }] : [];
  });
  const multiplier = legs.reduce((total, { contract, selection }) => total * contract[selection.side], 1);
  const settled = state === "resolved";
  const won = settled && legs.every(({ contract, selection }) => selection.side === mentionSettledSide(contract));
  const payout = settled ? (won ? entry.stake * multiplier : 0) : entry.stake * multiplier;
  const status = settled ? (won ? "Won" : "Lost") : state === "pending" ? "Pending" : null;
  const singleResult = legs.length === 1 ? settled ? mentionPhraseFact(legs[0].contract) : state === "pending" ? pendingMentionPhraseResult(entry, legs[0].contract) : null : null;
  const singlePredictionMatched = legs.length === 1 && settled ? legs[0].selection.side === mentionSettledSide(legs[0].contract) : null;
  return (
    <article className={won ? "entryCard entryCard--won" : "entryCard"}>
      <div className="entryCard__head">
        <span className="entryCard__copy"><strong>{legs.length === 1 ? `${legs[0].contract.label} • ${legs[0].selection.side === "yes" ? "Yes" : "No"}` : `${legs.length}-pick combo`}</strong>{singleResult && <small className="mentionEntrySingleResult" aria-label={singlePredictionMatched === null ? singleResult : `${singlePredictionMatched ? "Hit" : "Miss"}: ${singleResult}`}>{singlePredictionMatched !== null && <MentionEntryResultMark correct={singlePredictionMatched} />}<span>{singleResult}</span></small>}</span>
        <span className="entryCard__stats"><span className="entryCard__statLine">{status && <span className={won ? "entryCard__pill entryCard__pill--win" : "entryCard__pill"}>{status}</span>}<strong>{formatMultiplier(multiplier)}</strong></span><span className="entryCard__payout">${entry.stake} <i aria-hidden="true">→</i> <b>${payout.toFixed(2)}</b></span></span>
      </div>
      {legs.length > 1 && <div className="entryCard__legs">{legs.map(({ contract, selection }) => {
        const result = settled ? mentionPhraseFact(contract) : state === "pending" ? pendingMentionPhraseResult(entry, contract) : null;
        const predictionMatched = settled ? selection.side === mentionSettledSide(contract) : null;
        return <div className={`entryCard__leg${predictionMatched === null ? " entryCard__leg--unmarked" : ""}`} key={contract.id}>{predictionMatched !== null && <MentionEntryResultMark correct={predictionMatched} />}<span className="entryCard__legCopy"><strong>{contract.label}<span className="entryCard__legChoice"> • {selection.side === "yes" ? "Yes" : "No"}</span></strong></span>{result && <span className="entryCard__legResult" aria-label={predictionMatched === null ? result : `${predictionMatched ? "Hit" : "Miss"}: ${result}`}>{result}</span>}</div>;
      })}</div>}
    </article>
  );
}

function MarketSlip({ market, selections, stake, setStake, authState, onAuth, onClear, onRemove, state = "ready", onSubmit }: { market: DetailMarket; selections: TradeSelection[]; stake: number; setStake: (stake: number) => void; authState: SportsDemoAuthState; onAuth: () => void; onClear: () => void; onRemove: (contractId: string) => void; state?: TradeTicketState; onSubmit?: () => void }) {
  const legs = selections.flatMap((selection) => {
    const contract = market.contracts.find((item) => item.id === selection.contractId);
    return contract ? [{ contract, selection }] : [];
  });
  const multiplier = legs.reduce((total, { contract, selection }) => total * contract[selection.side], 1);
  const isEmpty = legs.length === 0;
  const canAddMore = market.contracts.some((contract) => !selections.some((selection) => selection.contractId === contract.id));
  const [swipeEnabled, setSwipeEnabled] = useState(false);
  const [openLegId, setOpenLegId] = useState<string | null>(null);
  const [hintLegId, setHintLegId] = useState<string | null>(null);
  const hintPlayedRef = useRef(false);
  useEffect(() => {
    const query = window.matchMedia("(max-width: 720px) and (pointer: coarse)");
    const sync = () => setSwipeEnabled(query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);
  const firstLegId = legs[0]?.contract.id;
  useEffect(() => {
    if (!swipeEnabled || hintPlayedRef.current || !firstLegId) return undefined;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    if (!takeSlipSwipeHint()) return undefined;
    hintPlayedRef.current = true;
    const start = window.setTimeout(() => setHintLegId(firstLegId), SLIP_HINT_DELAY_MS);
    const stop = window.setTimeout(() => setHintLegId(null), SLIP_HINT_DELAY_MS + SLIP_HINT_PLAY_MS);
    return () => { window.clearTimeout(start); window.clearTimeout(stop); };
  }, [swipeEnabled, firstLegId]);
  const share = useShareCard(legs.length, stake, stake * multiplier, undefined);
  if (state === "success" && !isEmpty) return <SlipSuccessState stake={stake} multiplier={multiplier} payout={stake * multiplier} share={share} onDone={onClear} className="slip tradeTicket" />;
  const isRepricing = authState === "logged-in" && state === "repricing";
  const isBusy = state === "submitting" || isRepricing;
  const blocked = isBusy || state === "unavailable" || state === "suspended";
  const isMentionMarket = market.category === "Mention";
  const submitLabel = authState === "logged-out" ? "Sign up to submit entry" : isRepricing ? "Checking price…" : state === "submitting" ? "Submitting…" : state === "unavailable" ? "Price unavailable" : state === "suspended" ? (isMentionMarket ? "Temporarily unavailable" : "Market suspended") : state === "price-changed" ? "Accept updated price" : "Submit entry";
  return (
    <div className={`${isEmpty ? "slip tradeTicket slip--empty" : "slip tradeTicket"}${isBusy ? " slip--busy" : ""}`} data-token-inspector-label="Market slip" data-token-inspector="Shared slip shell: --color-surface-base; Radius: --radius-24; Padding: --space-20; Border/shadow: none">
      <header className="slip__head"><h2>{legs.length} {legs.length === 1 ? "pick" : "picks"}</h2>{legs.length > 1 && <button className="clearButton" onClick={onClear}>Clear all</button>}</header>
      {isEmpty ? <div className="emptySlip"><button className="emptySlipAdd" type="button" onClick={() => document.getElementById("market-outcomes")?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" })}><LibraryIcon name="Plus" />Add a selection</button></div> : <>
        <div className="slipLegs tradeTicket__legs">
          {legs.map(({ contract, selection }) => (
            <SlipLegSwipe
              key={contract.id}
              exiting={false}
              enabled={swipeEnabled}
              label={contract.label}
              onRemove={() => onRemove(contract.id)}
              hint={hintLegId === contract.id}
              open={openLegId === contract.id}
              onOpen={() => setOpenLegId(contract.id)}
              onClose={() => setOpenLegId((current) => (current === contract.id ? null : current))}
            >
              <div className={`slipLeg tradeTicket__leg${market.category === "Mention" ? " tradeTicket__leg--mention" : ""}`}>
                {market.category !== "Mention" && <DetailIdentity market={market} />}
                <span><strong>{contract.label}</strong><small>{selection.side === "yes" ? "Yes" : "No"}</small></span>
                {isRepricing ? <span className="slipSkeleton slipSkeleton--leg" aria-hidden="true" /> : <strong>{formatMultiplier(contract[selection.side])}</strong>}
                {!swipeEnabled && <button onClick={() => onRemove(contract.id)} aria-label={`Remove ${contract.label}`}><LibraryIcon name="X" /></button>}
              </div>
            </SlipLegSwipe>
          ))}
        </div>
        {canAddMore && legs.length === 1 && <button className="emptySlipAdd tradeTicket__addMore" type="button" onClick={() => document.getElementById("market-outcomes")?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" })}><LibraryIcon name="Plus" />Add more selections</button>}
        {/* Same three messages as the sports slip, so they go through the same
            renderer: the two that block submission are warnings here too. */}
        {state === "price-changed" && <SlipProviderNotice tone="warning" title="Your price changed" body="Accept the new price to submit." />}
        {state === "unavailable" && <SlipProviderNotice tone="warning" title="Price unavailable" body="Try again shortly." />}
        {state === "suspended" && <SlipProviderNotice tone="warning" title={isMentionMarket ? "Temporarily unavailable" : "Market suspended"} body={isMentionMarket ? "This phrase cannot be submitted right now. Try again shortly." : "There’s a pick in this slip you can’t submit while its market is suspended."} />}
      </>}
      <div className="slipFooter">
        {!isEmpty && <div className="payoutRow">{isRepricing
          ? <><span className="slipSkeleton slipSkeleton--multiplier" aria-hidden="true" /><span className="slipSkeleton slipSkeleton--payout" aria-hidden="true" /><span className="srOnly">Checking price</span></>
          : <><strong>{formatMultiplier(multiplier)}</strong><span>${stake} pays <strong>~${(stake * multiplier).toFixed(2)}</strong></span></>}</div>}
        <div className="stakeRow">
          <div className="quickAdds">{[5, 10, 15].map((amount) => <button key={amount} onClick={() => setStake(stake + amount)}>+${amount}</button>)}</div>
          <label className="stakeInput"><span>$</span><input aria-label="Entry amount" inputMode="numeric" value={stake} onChange={(event) => setStake(Math.max(0, Number(event.target.value.replace(/\D/g, "")) || 0))} /></label>
        </div>
        {/* Same rule as the sports slip: the in-flight spinner lives in the
            button that is doing the work, not in a card above it. */}
        <button className={isBusy ? "primaryButton primaryButton--loading" : "primaryButton"} disabled={isEmpty || stake <= 0 || blocked} aria-busy={isBusy} onClick={authState === "logged-out" ? onAuth : onSubmit}>{isBusy ? <><span className="buttonSpinner" aria-hidden="true" />{submitLabel}</> : submitLabel}</button>
        <span className="srOnly" role="status" aria-live="polite">{state === "submitting" ? "Submitting your prediction" : isRepricing ? "Checking the updated prediction price" : ""}</span>
      </div>
    </div>
  );
}

// Kept only as a development hot-reload boundary while older running bundles
// catch up with the renamed component. Nothing user-facing uses this name.
const TradeTicket = MarketSlip;

function propCategoryFor(selection: Selection, league: LeagueId) {
  const text = `${selection.group} ${selection.detail}`.toLowerCase();
  if (league === "NFL") {
    if (text.includes("pass")) return "Passing";
    if (text.includes("rush")) return "Rushing";
    if (text.includes("receiv") || text.includes("reception")) return "Receiving";
    if (text.includes("touchdown") || text.includes(" td")) return "Touchdowns";
  }
  if (league === "NBA") {
    if (text.includes("rebound")) return "Rebounds";
    if (text.includes("assist")) return "Assists";
    if (text.includes("three")) return "Threes";
    if (text.includes("point")) return "Points";
  }
  if (league === "NHL") {
    if (text.includes("shot")) return "Shots";
    if (text.includes("goalie") || text.includes("save")) return "Goalie";
    if (text.includes("goal")) return "Goals";
    if (text.includes("point") || text.includes("assist")) return "Points";
  }
  return "Game props";
}

// Live situation is stored per team rather than as one prose string: possession
// and the team's own situation belong beside that team's name on the scoreboard,
// and only the shared down-and-distance stays in the center column.
type LiveGameState = {
  awayScore: number;
  homeScore: number;
  period: string;
  clock: string;
  possession?: string;
  situation?: string;
  downDistance?: string;
  fieldPosition?: string;
  homeTimeouts?: number;
  awayTimeouts?: number;
  homeTeamFouls?: number;
  awayTeamFouls?: number;
  homeShots?: number;
  awayShots?: number;
  shotClock?: number;
};

function liveGameState(game: Game): LiveGameState {
  if (game.league === "NBA") return { awayScore: 91, homeScore: 94, period: "4th quarter", clock: "6:18", possession: game.home.abbr, homeTimeouts: 3, awayTimeouts: 2, homeTeamFouls: 4, awayTeamFouls: 5, shotClock: 14 };
  if (game.league === "NHL") return { awayScore: 2, homeScore: 3, period: "3rd period", clock: "11:04", homeShots: 27, awayShots: 24 };
  return { awayScore: 17, homeScore: 20, period: "3rd quarter", clock: "8:42", possession: game.home.abbr, downDistance: "2nd & 7", fieldPosition: `${game.away.abbr} 34`, homeTimeouts: 2, awayTimeouts: 3 };
}

type SportsScoreboardPresentation = {
  running: boolean;
  status: string;
  period?: string;
  context?: string;
  urgent?: boolean;
};

function sportsScoreboardPresentation(game: Game, gameState: SportsDemoGameState, live: LiveGameState): SportsScoreboardPresentation {
  const running = sportsStateHasRunningClock(gameState);
  if (game.league === "NHL") {
    const stateMap: Partial<Record<SportsDemoGameState, Omit<SportsScoreboardPresentation, "running"> & { running?: boolean }>> = {
      live: { status: live.clock, period: live.period, context: "5-on-5" },
      "nhl-power-play": { status: live.clock, period: live.period, context: `5-on-4 · ${game.home.abbr} PP 1:12` },
      "nhl-penalties": { status: live.clock, period: live.period, context: `4-on-3 · ${game.home.abbr} 1:12 · ${game.away.abbr} 0:38` },
      "nhl-empty-net": { status: "1:08", period: live.period, context: `Empty net · ${game.away.abbr}` },
      "nhl-intermission": { status: "Intermission", period: "End 2nd", context: "5-on-5", running: false },
      "nhl-overtime": { status: "2:14", period: "OT", context: "3-on-3" },
      "nhl-playoff-overtime": { status: "12:41", period: "2OT", context: "5-on-5 · Playoffs" },
      "nhl-shootout": { status: "Shootout", period: "Round 3", context: `${game.home.abbr} 2–1`, running: false },
      "nhl-final-ot": { status: "Final • OT" },
      "nhl-final-so": { status: "Final • SO" },
    };
    const state = stateMap[gameState];
    if (state) return { ...state, running: state.running ?? running };
  }
  if (game.league === "NBA") {
    const stateMap: Partial<Record<SportsDemoGameState, Omit<SportsScoreboardPresentation, "running"> & { running?: boolean }>> = {
      live: { status: live.clock, period: live.period, context: `${live.possession} ball · Shot clock ${live.shotClock}` },
      "nba-low-shot-clock": { status: "1:42", period: "4th quarter", context: `Shot clock 6 · ${live.possession} ball`, urgent: true },
      "nba-bonus": { status: live.clock, period: live.period, context: `${game.home.abbr} in bonus · ${live.possession} ball` },
      "nba-bonus-both": { status: live.clock, period: live.period, context: `Both teams in bonus · ${live.possession} ball` },
      "nba-end-quarter": { status: "End 1st", period: "Quarter break", context: "Timeouts and fouls carry forward", running: false },
      "nba-end-third": { status: "End 3rd", period: "Quarter break", context: "Timeouts and fouls carry forward", running: false },
      "nba-halftime": { status: "Halftime", period: "End 2nd", context: "Probability paused", running: false },
      "nba-overtime": { status: "3:18", period: "OT", context: `${live.possession} ball · 2 TO each` },
      "nba-double-overtime": { status: "1:06", period: "2OT", context: `${live.possession} ball · 1 TO each` },
      "nba-final-ot": { status: "Final • OT" },
      "nba-final-2ot": { status: "Final • 2OT" },
    };
    const state = stateMap[gameState];
    if (state) return { ...state, running: state.running ?? running };
  }
  if (gameState === "live") return { running, status: live.clock, period: live.period, context: live.downDistance ? `${live.downDistance}${live.fieldPosition ? ` • ${live.fieldPosition}` : ""}` : undefined };
  if (gameState === "suspended") return { running: false, status: "Game suspended", period: live.period, context: `${live.clock} · Existing entries remain active` };
  if (gameState === "settlement-pending") return { running: false, status: "Final", context: "Settlement pending" };
  if (gameState === "stat-correction") return { running: false, status: "Final", context: "Official stats corrected" };
  if (gameState === "forfeit") return { running: false, status: "Final", context: "Forfeit" };
  return { running: false, status: "Final" };
}

function finalGameState(game: Game) {
  const finals: Record<string, { awayScore: number; homeScore: number }> = {
    "kc-buf": { awayScore: 24, homeScore: 27 },
    "sf-phi": { awayScore: 20, homeScore: 24 },
    "okc-bos": { awayScore: 112, homeScore: 118 },
    "den-mil": { awayScore: 121, homeScore: 116 },
    "edm-col": { awayScore: 3, homeScore: 4 },
    "nyr-tor": { awayScore: 3, homeScore: 5 },
    "vgk-dal": { awayScore: 2, homeScore: 4 },
  };
  return finals[game.id] ?? { awayScore: 21, homeScore: 24 };
}

function LineupsAndInjuries({ game, confirmed = false }: { game: Game; confirmed?: boolean }) {
  const [open, setOpen] = useState(false);
  const [activeTab, setActiveTab] = useState(game.home.key);
  const teams = [game.home, game.away];
  const activeTeam = teams.find((team) => team.key === activeTab) ?? game.home;
  // Fixtures only carry availability for the featured matchups. A club without a
  // report is not an error: lineups post closer to kickoff, so the section says
  // so rather than crashing on an undefined lineup.
  const report = TEAM_AVAILABILITY[activeTeam.key];
  const hasReport = Boolean(report);
  // With nothing to report for either club the accordion is a control that only
  // ever opens onto an apology. It is dropped entirely; when one club has posted
  // the section earns its place and the other tab keeps the pending copy.
  const hasAnyReport = teams.some((team) => TEAM_AVAILABILITY[team.key]);
  if (!hasAnyReport) return null;

  return (
    <section className={open ? "availabilitySection availabilitySection--open" : "availabilitySection"} aria-labelledby="availability-title">
      <button type="button" className="availabilitySection__toggle" aria-expanded={open} onClick={() => setOpen((value) => !value)}>
        {/* No subtitle: the heading names the section, and whether the lineup is
            projected or confirmed is stated on the list itself once opened,
            where it applies to something. */}
        <h2 id="availability-title">Lineups &amp; injuries</h2>
        <LibraryIcon name="CaretDown" className="availabilityChevron" />
      </button>
      <div className="availabilityReveal" aria-hidden={!open}>
        <div className="availabilityReveal__inner">
        <div className="availabilityBody">
          <div className={activeTab === game.away.key ? "matchupFormStats__tabs matchupFormStats__tabs--second" : "matchupFormStats__tabs"} role="tablist" aria-label="Teams" style={{ "--stats-tab-color": activeTeam.color } as CSSProperties}>
            {teams.map((team) => {
              const isActive = team.key === activeTab;
              return (
                <button key={team.abbr} type="button" role="tab" tabIndex={open ? 0 : -1} aria-selected={isActive} className={isActive ? "matchupFormStats__tab matchupFormStats__tab--active" : "matchupFormStats__tab"} style={isActive ? { color: team.ink } : undefined} onClick={() => setActiveTab(team.key)}>{team.abbr}</button>
              );
            })}
          </div>
          <div className="availabilityPanel" role="tabpanel">
            {!hasReport && <p className="availabilityPending">Lineups and injury designations post closer to kickoff.</p>}
            {hasReport && <>
            {/* Availability is what changes between now and kickoff, so the
                report leads and the current lineup follows it. */}
            <div className="injuryReport">
              {report.injuries.map(([player, detail, status]) => (
                <div className="injuryReport__row" key={`${activeTeam.abbr}-${player}`}>
                  <span><strong>{player}</strong><small>{detail}</small></span>
                  <em className={`availabilityStatus availabilityStatus--${status.toLowerCase().replace(/[^a-z]+/g, "-")}`}>{status}</em>
                </div>
              ))}
            </div>
            {/* No jersey numbers here: only players carrying a prop have a
                profile, so the number appeared on one name per club and was not
                governed by the Jersey numbers control. The position bubble is
                the identifying metadata this row owns. */}
            <div className="availabilityLineup">
              {/* Pregame the distinction is the point — these are a projection
                  and they can still change. Once the ball is in the air the
                  lineup is a fact, and "Confirmed" is describing where the list
                  came from rather than telling you anything about the game. */}
              <span className="availabilityLineup__label">{confirmed ? "Starters" : "Projected starters"}</span>
              {report.lineup.map(([position, player]) => (
                <div className="availabilityRow" key={`${activeTeam.abbr}-${player}`}>
                  <span className="availabilityBubble">{position}</span>
                  <strong>{player}</strong>
                </div>
              ))}
            </div>
            </>}
          </div>
        </div>
        </div>
      </div>
    </section>
  );
}

// Shared by the event page and the Phase 4 component specimen so the alt-line
// derivation (lines, prices, blocking) can't drift between the two.
function altLinesModelFor(game: Game) {
  const cells = (group: string) => game.selections.filter((selection) => selection.group === group);
  const homeSpread = cells("spread").find((selection) => selection.team === game.home.abbr);
  const baseSpread = Number(homeSpread?.label.match(/[+-]?\d+(?:\.\d+)?/)?.[0] ?? -1.5);
  const baseTotal = Number(cells("total").find((selection) => selection.label.startsWith("Over"))?.label.match(/\d+(?:\.\d+)?/)?.[0] ?? 47.5);
  const spreadLines = [-2, -1, 0, 1, 2].map((offset) => baseSpread + offset);
  const totalLines = [-4, -2, 0, 2, 4].map((offset) => baseTotal + offset);
  const lineKey = (line: number) => String(line).replace("-", "neg-").replace(".", "-");
  const formatLine = (line: number) => `${line > 0 ? "+" : ""}${line.toFixed(1)}`;
  const spreadIds = spreadLines.flatMap((line) => [`${game.id}-alt-spread-home-${lineKey(line)}`, `${game.id}-alt-spread-away-${lineKey(line)}`]);
  const totalIds = totalLines.flatMap((line) => [`${game.id}-alt-total-over-${lineKey(line)}`, `${game.id}-alt-total-under-${lineKey(line)}`]);
  const spreadPriceAt = (index: number, side: "home" | "away") => (side === "home" ? [2.42, 2.16, homeSpread?.multiplier ?? 1.91, 1.7, 1.52] : [1.52, 1.7, cells("spread").find((selection) => selection.team === game.away.abbr)?.multiplier ?? 1.91, 2.16, 2.42])[index];
  const totalPriceAt = (index: number, side: "over" | "under") => (side === "over" ? [1.44, 1.64, cells("total").find((selection) => selection.label.startsWith("Over"))?.multiplier ?? 1.88, 2.16, 2.44] : [2.54, 2.22, cells("total").find((selection) => selection.label.startsWith("Under"))?.multiplier ?? 1.94, 1.7, 1.52])[index];
  const altSpreadSelectionsAt = (index: number) => {
    const line = spreadLines[index];
    return [
      s(`${game.id}-alt-spread-home-${lineKey(line)}`, game.id, game.league, "spread", `${game.home.abbr} ${formatLine(line)}`, "Spread", spreadPriceAt(index, "home"), game.home.abbr, { blockedWith: [...game.selections.filter((selection) => selection.group === "spread").map((selection) => selection.id), ...spreadIds] }),
      s(`${game.id}-alt-spread-away-${lineKey(line)}`, game.id, game.league, "spread", `${game.away.abbr} ${formatLine(-line)}`, "Spread", spreadPriceAt(index, "away"), game.away.abbr, { blockedWith: [...game.selections.filter((selection) => selection.group === "spread").map((selection) => selection.id), ...spreadIds] }),
    ];
  };
  const altTotalSelectionsAt = (index: number) => {
    const line = totalLines[index];
    return [
      s(`${game.id}-alt-total-over-${lineKey(line)}`, game.id, game.league, "total", `Over ${line.toFixed(1)}`, "Game total", totalPriceAt(index, "over"), undefined, { blockedWith: [...game.selections.filter((selection) => selection.group === "total").map((selection) => selection.id), ...totalIds] }),
      s(`${game.id}-alt-total-under-${lineKey(line)}`, game.id, game.league, "total", `Under ${line.toFixed(1)}`, "Game total", totalPriceAt(index, "under"), undefined, { blockedWith: [...game.selections.filter((selection) => selection.group === "total").map((selection) => selection.id), ...totalIds] }),
    ];
  };
  return { baseTotal, spreadLines, totalLines, formatLine, altSpreadSelectionsAt, altTotalSelectionsAt };
}

/* The ‹ 25 · 50 · 75 › line picker, shared by the game alt-lines editor and the
   anchored Higher/Lower prop rows. Owns the scrub-drag; the caller owns which
   lines exist and what selecting one does. */
function LineStepper({ values, activeIndex, onChange, formatValue, label, visible }: { values: number[]; activeIndex: number; onChange: (index: number) => void; formatValue: (value: number) => string; label: string; visible?: number }) {
  // A window of `visible` lines centred on the active one, clamped at the ends.
  // The carets step through the full set, which slides the window.
  const windowSize = Math.min(visible ?? values.length, values.length);
  const windowStart = Math.min(Math.max(0, activeIndex - Math.floor(windowSize / 2)), values.length - windowSize);
  const shown = values.slice(windowStart, windowStart + windowSize);
  const valuesRef = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);
  // The rail's columns are equal, so the pointer's position along it maps
  // straight to a line index — scrubbing and tapping resolve the same way.
  const scrubTo = (clientX: number) => {
    const rail = valuesRef.current;
    if (!rail) return;
    const rect = rail.getBoundingClientRect();
    if (!rect.width) return;
    const offset = Math.min(windowSize - 1, Math.max(0, Math.floor(((clientX - rect.left) / rect.width) * windowSize)));
    const index = windowStart + offset;
    if (index !== activeIndex) onChange(index);
  };
  const endDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    dragging.current = false;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
  };
  return (
    <div className="altLineStepper" role="group" aria-label={`${label} line`}>
      <button type="button" aria-label={`Previous ${label.toLowerCase()} line`} disabled={activeIndex === 0} onClick={() => onChange(Math.max(0, activeIndex - 1))}><LibraryIcon name="CaretLeftFill" /></button>
      <div
        className="altLineStepper__values"
        ref={valuesRef}
        onPointerDown={(event) => {
          if (event.pointerType === "mouse" && event.button !== 0) return;
          dragging.current = true;
          event.currentTarget.setPointerCapture(event.pointerId);
          scrubTo(event.clientX);
        }}
        onPointerMove={(event) => { if (dragging.current) scrubTo(event.clientX); }}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
      >
        {shown.map((value, offset) => { const index = windowStart + offset; return <button key={value} type="button" className={index === activeIndex ? "altLineStepper__value altLineStepper__value--active" : "altLineStepper__value"} aria-pressed={index === activeIndex} onClick={() => onChange(index)}>{formatValue(value)}</button>; })}
      </div>
      <button type="button" aria-label={`Next ${label.toLowerCase()} line`} disabled={activeIndex === values.length - 1} onClick={() => onChange(Math.min(values.length - 1, activeIndex + 1))}><LibraryIcon name="CaretLeftFill" rotate={180} /></button>
    </div>
  );
}

function AltLineEditor({ label, values, activeIndex, onChange, formatValue, selections, selectedFor, reasonFor, onSelect }: { label: string; values: number[]; activeIndex: number; onChange: (index: number) => void; formatValue: (value: number) => string; selections: Selection[]; selectedFor: (selection: Selection) => boolean; reasonFor: (selection: Selection) => string; onSelect: (selection: Selection) => void }) {
  const activeLine = values[activeIndex];
  const spreadTeamSelection = selections.find((selection) => {
    const selectionLine = Number(selection.label.match(/[+-]?\d+(?:\.\d+)?/)?.[0]);
    return selectionLine < 0;
  });
  const spreadTeam = spreadTeamSelection?.team ? TEAM[spreadTeamSelection.team] : undefined;
  const manipulatedValue = label === "Spread" ? Math.abs(activeLine).toFixed(1) : activeLine.toFixed(1);
  const labelPrefix = label === "Spread"
    ? `${spreadTeam ? `${spreadTeam.city} ${spreadTeam.name}` : "Team"} win by over `
    : label === "Total"
      ? "Over "
      : "";
  const labelSuffix = label === "Spread" ? " points" : label === "Total" ? " points scored" : "";
  const contextualLabel = labelPrefix ? `${labelPrefix}${manipulatedValue}${labelSuffix}` : label;
  const valuesRef = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);
  // The rail's columns are equal, so the pointer's position along it maps
  // straight to a line index — scrubbing and tapping resolve the same way.
  const scrubTo = (clientX: number) => {
    const rail = valuesRef.current;
    if (!rail) return;
    const rect = rail.getBoundingClientRect();
    if (!rect.width) return;
    const index = Math.min(values.length - 1, Math.max(0, Math.floor(((clientX - rect.left) / rect.width) * values.length)));
    if (index !== activeIndex) onChange(index);
  };
  const endDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    dragging.current = false;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
  };
  return (
    <div className="altLineEditor">
      <div className="altLineEditor__control">
        <div className="altLineEditor__label">{labelPrefix ? <>{labelPrefix}<span key={manipulatedValue} className="altLineEditor__tickerValue">{manipulatedValue}</span>{labelSuffix}</> : label}</div>
        <div className="altLineStepper" role="group" aria-label={`${contextualLabel} line`}>
          <button type="button" aria-label={`Previous ${label.toLowerCase()} line`} disabled={activeIndex === 0} onClick={() => onChange(Math.max(0, activeIndex - 1))}><LibraryIcon name="CaretLeftFill" /></button>
          <div
            className="altLineStepper__values"
            ref={valuesRef}
            onPointerDown={(event) => {
              if (event.pointerType === "mouse" && event.button !== 0) return;
              dragging.current = true;
              event.currentTarget.setPointerCapture(event.pointerId);
              scrubTo(event.clientX);
            }}
            onPointerMove={(event) => { if (dragging.current) scrubTo(event.clientX); }}
            onPointerUp={endDrag}
            onPointerCancel={endDrag}
          >
            {values.map((value, index) => <button key={value} type="button" className={index === activeIndex ? "altLineStepper__value altLineStepper__value--active" : "altLineStepper__value"} aria-pressed={index === activeIndex} onClick={() => onChange(index)}>{formatValue(value)}</button>)}
          </div>
          <button type="button" aria-label={`Next ${label.toLowerCase()} line`} disabled={activeIndex === values.length - 1} onClick={() => onChange(Math.min(values.length - 1, activeIndex + 1))}><LibraryIcon name="CaretLeftFill" rotate={180} /></button>
        </div>
      </div>
      <div className="altLineEditor__markets">
        {selections.map((selection) => <MarketButton key={selection.id} selection={selection} selected={selectedFor(selection)} reason={reasonFor(selection)} onSelect={onSelect} />)}
      </div>
    </div>
  );
}

// Possession reads as a mark on the team that holds the ball, so the icon sits
// against that team's name instead of restating the abbreviation in the center.
function PossessionMark({ game, team, live }: { game: Game; team: Team; live: LiveGameState }) {
  if (live.possession !== team.abbr) return null;
  const icon = game.league === "NFL" ? "Football" : game.league === "NBA" ? "Basketball" : null;
  if (!icon) return null;
  return <><LibraryIcon name={icon} className="scoreboardTeam__possession" /><span className="srOnly">in possession</span></>;
}

function TimeoutIndicator({ timeouts }: { timeouts: number }) {
  return <span className="scoreboardTimeouts" role="img" aria-label={`${timeouts} ${timeouts === 1 ? "timeout" : "timeouts"} remaining`}>
    {[0, 1, 2].map((index) => <i key={index} className={index < timeouts ? "scoreboardTimeouts__bar scoreboardTimeouts__bar--remaining" : "scoreboardTimeouts__bar"} aria-hidden="true" />)}
  </span>;
}

// The scoreboard's ticker treatments had nothing to animate: liveGameState is a
// fixture, so the clock and the drive never changed and the keyed re-mount never
// fired. This advances them, which is what makes the tick visible.
const LIVE_DRIVE_STATES = ["2nd & 7", "3rd & 2", "1st & 10", "2nd & 5", "3rd & 8", "1st & 10"];
const LIVE_FIELD_YARDS = [34, 29, 41, 47, 38, 26];

// The game clock stops between plays, so it does not tick once a second - it
// jumps by a play's worth every so often, the way it does if you glance up at a
// broadcast. Cycled, so a given game plays out the same way each time.
const LIVE_CLOCK_RUNOFF = [6, 9, 5, 12, 7, 8];

function useLiveDrive(live: LiveGameState, active: boolean, league: LeagueId) {
  const simulationKey = `${active ? "live" : "resting"}:${live.clock}`;
  const freshDrive = { key: simulationKey, snaps: 0 };
  const [storedDrive, setDrive] = useState(freshDrive);
  const drive = storedDrive.key === simulationKey ? storedDrive : freshDrive;
  if (storedDrive.key !== simulationKey) setDrive(freshDrive);
  useEffect(() => {
    if (!active) return;
    if (typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const cadence = league === "NHL" ? 12000 : league === "NBA" ? 9000 : 8000;
    const id = window.setInterval(() => setDrive((value) => ({
      key: simulationKey,
      snaps: value.key === simulationKey ? value.snaps + 1 : 1,
    })), cadence);
    return () => window.clearInterval(id);
  }, [active, league, simulationKey]);
  if (!active) return live;
  const { snaps } = drive;
  const [minutes, seconds] = live.clock.split(":").map(Number);
  let runoff = 0;
  for (let index = 0; index < snaps; index += 1) runoff += LIVE_CLOCK_RUNOFF[index % LIVE_CLOCK_RUNOFF.length];
  const remaining = Math.max(0, minutes * 60 + seconds - runoff);
  const clock = `${Math.floor(remaining / 60)}:${String(remaining % 60).padStart(2, "0")}`;
  const teamAbbr = live.fieldPosition?.split(" ")[0] ?? "";
  return {
    ...live,
    clock,
    downDistance: live.downDistance ? LIVE_DRIVE_STATES[snaps % LIVE_DRIVE_STATES.length] : live.downDistance,
    fieldPosition: live.fieldPosition ? `${teamAbbr} ${LIVE_FIELD_YARDS[snaps % LIVE_FIELD_YARDS.length]}` : live.fieldPosition,
  };
}

function ScoreboardTeamSituation({ game, gameState, live, side }: { game: Game; gameState: SportsDemoGameState; live: LiveGameState; side: "home" | "away" }) {
  if (!sportsStateHasLiveScore(gameState)) return null;
  if (game.league === "NFL") return <TimeoutIndicator timeouts={(side === "home" ? live.homeTimeouts : live.awayTimeouts) ?? 0} />;
  if (game.league === "NHL") {
    const shots = side === "home" ? live.homeShots : live.awayShots;
    return <span className="scoreboardTeam__leagueMeta scoreboardTeam__leagueMeta--shots">{shots} SOG</span>;
  }
  const isOt = gameState === "nba-overtime" || gameState === "nba-double-overtime";
  const timeouts = isOt ? (gameState === "nba-double-overtime" ? 1 : 2) : ((side === "home" ? live.homeTimeouts : live.awayTimeouts) ?? 0);
  const fouls = isOt ? 0 : ((side === "home" ? live.homeTeamFouls : live.awayTeamFouls) ?? 0);
  return <span className="scoreboardTeam__leagueMeta scoreboardTeam__leagueMeta--nba">
    <span>{timeouts} TO</span><span className="scoreboardTeam__expandedMeta"> · {fouls} fouls</span>
  </span>;
}

// Only the part that changed ticks: the seconds move every snap, the minutes
// only when they roll, so the whole readout does not re-animate each time.
function LiveClock({ clock }: { clock: string }) {
  const [minutes, seconds] = clock.split(":");
  return <><span key={minutes} className="scoreTick">{minutes}</span>:<span key={seconds} className="scoreTick">{seconds}</span></>;
}

function SportsScoreboard({ game, gameState, scores }: { game: Game; gameState: SportsDemoGameState; scores?: DemoGameScores }) {
  const isSuspended = gameState === "suspended";
  const hasLiveScore = sportsStateHasLiveScore(gameState);
  const hasFinalScore = sportsStateHasFinalScore(gameState);
  const isSettlementPending = gameState === "settlement-pending";
  const isStatCorrection = gameState === "stat-correction";
  const isForfeit = gameState === "forfeit";
  const isDelayed = gameState === "delayed";
  const isRescheduled = gameState === "rescheduled";
  const isNoContest = gameState === "no-contest";
  const isPostponed = gameState === "postponed";
  const isCanceled = gameState === "canceled";
  const isUnavailable = isDelayed || isRescheduled || isPostponed || isCanceled || isNoContest;
  const showsPregameContext = sportsStatePreservesPregameContext(gameState);
  const live = useLiveDrive(liveGameState(game), sportsStateHasRunningClock(gameState), game.league);
  const presentation = sportsScoreboardPresentation(game, gameState, live);
  const final = finalGameState(game);
  const homeScore = scores?.homeScore ?? (hasFinalScore ? final.homeScore : live.homeScore);
  const awayScore = scores?.awayScore ?? (hasFinalScore ? final.awayScore : live.awayScore);
  const eventStatus = isDelayed ? "Delayed" : isRescheduled ? "Rescheduled" : isPostponed ? "Postponed" : isCanceled ? "Canceled" : isNoContest ? "No contest" : "";
  const eventMessage = isDelayed ? "New start time pending" : isRescheduled ? "Mon, Sep 14 • 7:20pm" : isPostponed ? "New date to be announced" : isCanceled || isNoContest ? "Affected entries will be refunded" : "";
  const activeStatus = presentation.status;
  const activeDetail = isSuspended ? `${live.period} • ${live.clock}` : isSettlementPending ? "Settlement pending" : isStatCorrection ? "Official stats corrected" : isForfeit ? "Forfeit" : "";
  const scoreLabel = hasFinalScore ? activeStatus : isSuspended ? "Game suspended" : "Live score";

  return (
    <div
      className={`${hasLiveScore ? `matchupScoreboard matchupScoreboard--active matchupScoreboard--live${isSuspended ? " matchupScoreboard--suspended" : ""}` : hasFinalScore ? `matchupScoreboard matchupScoreboard--active matchupScoreboard--${gameState}` : isUnavailable ? `matchupScoreboard matchupScoreboard--unavailable matchupScoreboard--${gameState}` : "matchupScoreboard"} matchupScoreboard--${game.league.toLowerCase()}${presentation.running ? " matchupScoreboard--running" : ""}${presentation.urgent ? " matchupScoreboard--urgent" : ""}`}
      aria-label={hasLiveScore || hasFinalScore ? `${scoreLabel}, ${game.home.name} ${homeScore}, ${game.away.name} ${awayScore}${activeDetail ? `. ${activeDetail}` : ""}` : isUnavailable ? `${eventStatus}, ${game.home.name} at ${game.away.name}. ${eventMessage}.` : undefined}
    >
      <h2 className="srOnly">{game.home.city} {game.home.name} @ {game.away.city} {game.away.name}</h2>
      <div className="scoreboardTeam scoreboardTeam--away">
        <TeamChip team={game.home} size="lg" />
        <span className="scoreboardTeam__copy">
          <span className="scoreboardTeam__name"><strong>{game.home.name}</strong>{hasLiveScore && <PossessionMark game={game} team={game.home} live={live} />}</span>
          {showsPregameContext && <em>{game.home.record}</em>}
          {hasLiveScore && <em className="scoreboardTeam__situation"><ScoreboardTeamSituation game={game} gameState={gameState} live={live} side="home" /></em>}
        </span>
        {(hasLiveScore || hasFinalScore) && <b className="scoreboardTeam__score"><span key={homeScore} className="scoreTick">{homeScore}</span></b>}
      </div>
      <div className={hasLiveScore || hasFinalScore ? "scoreboardCenter scoreboardCenter--active" : "scoreboardCenter"}>
        {hasLiveScore || hasFinalScore ? <strong>{presentation.running && /^\d+:\d+$/.test(presentation.status) ? <LiveClock clock={presentation.status} /> : activeStatus}</strong> : isUnavailable ? <strong className="scoreboardCenter__eventStatus">{eventStatus}</strong> : <strong className={isSameDayEvent(game.day) ? "scoreboardCenter__schedule scoreboardCenter__schedule--time" : "scoreboardCenter__schedule scoreboardCenter__schedule--dated"}>{gameScheduleLabel(game.day, game.time)}</strong>}
        {presentation.period && <span className="scoreboardCenter__state">{presentation.period}</span>}
        {/* Suspended already carries the clock in presentation.context and the
            period immediately above it. Rendering activeDetail here repeated
            both values; keep this extra line for settled-score states whose
            detail is not otherwise visible. */}
        {(isSettlementPending || isStatCorrection || isForfeit) && <small className="scoreboardCenter__eventMessage">{activeDetail}</small>}
        {isUnavailable && <small className="scoreboardCenter__eventMessage">{eventMessage}</small>}
        {showsPregameContext && <small>{game.league === "NHL" ? "Expected goalies • TBD" : <CoverageMeta coverage={game.coverage} />}</small>}
        {hasLiveScore && presentation.context && <div className={presentation.urgent ? "scoreboardCenter__meta scoreboardCenter__meta--urgent" : "scoreboardCenter__meta"}><span key={presentation.context} className="scoreTick">{presentation.context}</span></div>}
        {showsPregameContext && <MatchupFormStats game={game} variant="detail" />}
      </div>
      <div className="scoreboardTeam scoreboardTeam--home">
        <TeamChip team={game.away} size="lg" />
        <span className="scoreboardTeam__copy">
          <span className="scoreboardTeam__name"><strong>{game.away.name}</strong>{hasLiveScore && <PossessionMark game={game} team={game.away} live={live} />}</span>
          {showsPregameContext && <em>{game.away.record}</em>}
          {hasLiveScore && <em className="scoreboardTeam__situation"><ScoreboardTeamSituation game={game} gameState={gameState} live={live} side="away" /></em>}
        </span>
        {(hasLiveScore || hasFinalScore) && <b className="scoreboardTeam__score"><span key={awayScore} className="scoreTick">{awayScore}</span></b>}
      </div>
      {(hasLiveScore || hasFinalScore) && (
        <div className="scoreboardMobileScoreline" aria-hidden="true">
          <b><span key={homeScore} className="scoreTick">{homeScore}</span></b>
          <span className="scoreboardMobileScoreline__state">
            <strong>{presentation.status}</strong>
            {presentation.period && <small>{presentation.period}</small>}
            {presentation.context && <span className={presentation.urgent ? "scoreboardMobileScoreline__meta scoreboardMobileScoreline__meta--urgent" : "scoreboardMobileScoreline__meta"}>{presentation.context}</span>}
          </span>
          <b><span key={awayScore} className="scoreTick">{awayScore}</span></b>
        </div>
      )}
    </div>
  );
}

function SportsMatchupDetail({ game, category, setCategory, slip, onSelect, lockedReason, onAddPrebuilt, authState, onAuth, gameState, showEntry, placedEntry, altTreatment = false, chatInAside = false, entryState = "none" }: { game: Game; category: string; setCategory: (category: string) => void; slip: Selection[]; onSelect: (selection: Selection) => void; lockedReason: (selection: Selection) => string; onAddPrebuilt: (prebuilt: Prebuilt) => void; authState: SportsDemoAuthState; onAuth: () => void; gameState: SportsDemoGameState; showEntry: boolean; placedEntry: PlacedSportsEntry | null; altTreatment?: boolean; chatInAside?: boolean; entryState?: SportsDemoEntryState }) {
  const isLive = sportsStateHasLiveScore(gameState);
  const isFinal = sportsStateHasFinalScore(gameState);
  const isPostponed = gameState === "postponed";
  const isCanceled = gameState === "canceled";
  const hideProbability = sportsStateHidesProbability(gameState);
  const demoScores = useDemoGameScores(game, gameState);
  // One surface mode for both prop sections on the event page.
  const [altView, setAltView] = useState<AltView>("milestones");
  const [mobileSection, setMobileSection] = useState("markets");
  // The scoreboard is the one thing you keep needing while you scroll a live
  // event, so on a phone it pins under the nav. Pinning the whole hero would
  // park 194px of chart there and leave a porthole, so the hero condenses to the
  // score the moment it sticks: the chart lifts out of flow and fades, and the
  // chips step down to a single row of a fixed height.
  // A sentinel rather than a scroll listener - the browser reports the crossing
  // the hero's own sticky threshold uses, so the two cannot disagree.
  const [heroStuck, setHeroStuck] = useState(false);
  // The tab row pins one bar-height lower, and it is the bottom edge of the
  // whole chrome once it does, so the shared glass has to grow to include it.
  // Its own sentinel: the winner pair sits between the two on a pregame event,
  // so the hero pins a good 120px before the tabs do and one flag cannot answer
  // for both.
  const [tabsStuck, setTabsStuck] = useState(false);
  const heroProbeRef = useRef<HTMLDivElement>(null);
  const tabsProbeRef = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLElement>(null);
  const detailRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const probe = heroProbeRef.current;
    if (!probe || typeof IntersectionObserver === "undefined") return;
    const navHeight = parseInt(getComputedStyle(document.documentElement).getPropertyValue("--nav-height-mobile"), 10) || 64;
    const observer = new IntersectionObserver(
      ([entry]) => setHeroStuck(!entry.isIntersecting),
      { rootMargin: `-${navHeight}px 0px 0px 0px`, threshold: 0 },
    );
    observer.observe(probe);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    const probe = tabsProbeRef.current;
    const detail = detailRef.current;
    if (!probe || !detail || typeof IntersectionObserver === "undefined") return;
    const navHeight = parseInt(getComputedStyle(document.documentElement).getPropertyValue("--nav-height-mobile"), 10) || 64;
    const barHeight = parseInt(getComputedStyle(detail).getPropertyValue("--event-hero-bar"), 10) || 50;
    const observer = new IntersectionObserver(
      ([entry]) => setTabsStuck(!entry.isIntersecting),
      { rootMargin: `-${navHeight + barHeight}px 0px 0px 0px`, threshold: 0 },
    );
    observer.observe(probe);
    return () => observer.disconnect();
  }, []);
  // The pinned bar is a fixed height, so the scoreboard gives up whatever its
  // resting row was taller than that. Handed straight back as margin below it,
  // so the condense costs the page no scroll position: the frame it fires,
  // nothing under it moves. Measured while resting, which is the only state
  // where the row's height is its content's.
  useEffect(() => {
    const hero = heroRef.current;
    const detail = detailRef.current;
    const scoreboard = hero?.querySelector(".matchupScoreboard");
    if (!hero || !detail || !scoreboard || heroStuck) return;
    // Reads the attribute rather than trusting the closure: this effect is
    // passive, so it is torn down after the browser has already delivered a
    // resize for the frame the bar condensed on, and that measurement is the
    // bar's own height. Left ungated it overwrites the resting height with 56px
    // and the margin that holds the page still computes to nothing.
    const sync = () => {
      if (detail.getAttribute("data-hero-stuck") === "true") return;
      detail.style.setProperty("--event-scoreboard-rest", `${Math.round(scoreboard.getBoundingClientRect().height)}px`);
    };
    sync();
    if (typeof ResizeObserver === "undefined") return;
    // Deferred a frame: writing a custom property from inside the callback
    // dirties layout in the same delivery pass the observer is walking, which is
    // what "ResizeObserver loop completed with undelivered notifications" means
    // — harmless, but it surfaces as an unhandled error overlay in dev.
    let frame = 0;
    const observer = new ResizeObserver(() => {
      if (frame) return;
      frame = requestAnimationFrame(() => { frame = 0; sync(); });
    });
    observer.observe(scoreboard);
    return () => { observer.disconnect(); if (frame) cancelAnimationFrame(frame); };
  }, [heroStuck, gameState]);
  const altViewControl = altTreatment ? (
    <div className={altView === "twoSided" ? "viewTabs viewTabs--surface viewTabs--second" : "viewTabs viewTabs--surface"} role="tablist" aria-label="Prop surface">
      <button role="tab" aria-selected={altView === "milestones"} className={altView === "milestones" ? "viewTab viewTab--active" : "viewTab"} onClick={() => setAltView("milestones")}>Milestones</button>
      <button role="tab" aria-selected={altView === "twoSided"} className={altView === "twoSided" ? "viewTab viewTab--active" : "viewTab"} onClick={() => setAltView("twoSided")}>O/U</button>
    </div>
  ) : null;
  const [altLinesOpen, setAltLinesOpen] = useState(false);
  const [spreadLineIndex, setSpreadLineIndex] = useState(2);
  const [totalLineIndex, setTotalLineIndex] = useState(2);
  const categoryCandidates = game.league === "NFL" ? ["Featured", "Passing", "Rushing", "Receiving", "Touchdowns", "Game props"] : game.league === "NBA" ? ["Featured", "Points", "Rebounds", "Assists", "Threes", "Game props"] : ["Featured", "Shots", "Goals", "Points", "Goalie", "Game props"];
  const categories = categoryCandidates.filter((item) => item === "Featured" ? game.props.length > 0 : item === "Game props" ? game.selections.length > 0 : game.props.some((selection) => propCategoryFor(selection, game.league) === item));
  const activeCategory = categories.includes(category) ? category : categories[0];
  const nonTouchdownProps = game.props.filter((selection) => propCategoryFor(selection, game.league) !== "Touchdowns");
  const keyProps = onePropPerPlayer(nonTouchdownProps).slice(0, 6);
  const filteredProps = onePropPerPlayer(activeCategory === "Featured" ? nonTouchdownProps : game.props.filter((selection) => propCategoryFor(selection, game.league) === activeCategory));
  const cells = (group: string) => game.selections.filter((selection) => selection.group === group);
  const groups = ["moneyline", "spread", "total"];
  const rows = [game.home, game.away];
  const favorite = cells("moneyline").reduce<Selection | null>((best, selection) => !best || selection.multiplier < best.multiplier ? selection : best, null);
  const altModel = altLinesModelFor(game);
  const { baseTotal, spreadLines, totalLines, formatLine } = altModel;
  const altSpreadSelections = altModel.altSpreadSelectionsAt(spreadLineIndex);
  const altTotalSelections = altModel.altTotalSelectionsAt(totalLineIndex);
  const gamePropPair = (key: string, title: string, firstLabel: string, secondLabel: string, firstMultiplier: number, secondMultiplier: number, team?: string) => {
    const firstId = `${game.id}-game-prop-${key}-first`;
    const secondId = `${game.id}-game-prop-${key}-second`;
    return {
      key,
      title,
      team,
      selections: [
        s(firstId, game.id, game.league, `game-prop-${key}`, firstLabel, title, firstMultiplier, team, { blockedWith: [secondId] }),
        s(secondId, game.id, game.league, `game-prop-${key}`, secondLabel, title, secondMultiplier, team, { blockedWith: [firstId] }),
      ],
    };
  };
  // On a phone the table transposes and this stops being a column header above a
  // number and becomes the row's name, where a bare "Total" does not say total of
  // what. Named for the unit the league actually settles in, the same split the
  // team-total game props already make.
  const totalMarketLabel = game.league === "NHL" ? "Total goals" : "Total points";
  const halfTotal = game.league === "NHL" ? 1.5 : Math.floor(baseTotal / 2) + .5;
  const homeTeamTotal = game.league === "NHL" ? 3.5 : Math.floor(baseTotal / 2 + 2) + .5;
  const awayTeamTotal = game.league === "NHL" ? 2.5 : Math.floor(baseTotal / 2 - 2) + .5;
  const gamePropRows = [
    gamePropPair("highest-scoring-segment", game.league === "NHL" ? "Highest-scoring period" : "Highest-scoring half", game.league === "NHL" ? "1st period" : "1st half", game.league === "NHL" ? "2nd or 3rd period" : "2nd half", 1.94, 1.88),
    gamePropPair("first-segment-total", game.league === "NHL" ? "First-period total goals" : "First-half total points", `Over ${halfTotal.toFixed(1)}`, `Under ${halfTotal.toFixed(1)}`, 1.88, 1.94),
    gamePropPair("home-team-total", `${game.home.city} team total ${game.league === "NHL" ? "goals" : "points"}`, `Over ${homeTeamTotal.toFixed(1)}`, `Under ${homeTeamTotal.toFixed(1)}`, 1.86, 1.96, game.home.abbr),
    gamePropPair("away-team-total", `${game.away.city} team total ${game.league === "NHL" ? "goals" : "points"}`, `Over ${awayTeamTotal.toFixed(1)}`, `Under ${awayTeamTotal.toFixed(1)}`, 1.92, 1.88, game.away.abbr),
  ];
  const reasonFor = (selection: Selection) => gameState === "delayed" ? "Game delayed" : gameState === "suspended" ? "Game suspended" : gameState === "rescheduled" ? "Game rescheduled" : gameState === "settlement-pending" ? "Settlement pending" : gameState === "stat-correction" ? "Official stats under review" : gameState === "no-contest" ? "Game declared no contest" : gameState === "forfeit" ? "Game ended by forfeit" : isCanceled ? "Game canceled" : isPostponed ? "Game postponed" : isFinal ? "Market settled" : isLive ? "Pregame market closed" : lockedReason(selection);
  const selectedFor = (selection: Selection) => gameState === "pregame" && slip.some((item) => item.id === selection.id);
  // Mobile splits the page into tabbed sections rather than one long scroll,
  // following the roster-contest build's .mobile-section-tabs. The set is built
  // from the sections that actually render, so a live game does not offer a
  // Markets tab that closed at kickoff. The hero stays above the tabs: the
  // scoreboard is the page's identity, not one of its sections.
  // Markets and props are one tab: both are things to pick, split only by which
  // list they came from, and the prop rail already sorts them. Chat is last -
  // it is the surface you drop into, not the one you came for.
  // My entries earns its place only once there is one. A permanent tab would be
  // a fourth thing to read on every event page for the sake of a panel that is
  // usually empty, and the empty state it needed said nothing the Markets tab
  // beside it was not already saying.
  const myEntries = authState === "logged-out" || !showEntry
    ? []
    : sportsEntriesFor(game, placedEntry, sportsStateEntryOutcome(gameState), entryState === "multiple");
  // Logged out after kickoff the tab still earns its place: the rail in it is
  // the entries answer for a visitor, and dropping it would leave a live event
  // with nothing to sign in from.
  const showEntriesTab = myEntries.length > 0 || (authState === "logged-out" && gameState !== "pregame");
  const eventSections: Array<{ key: string; label: string; count?: number }> = [
    ...(gameState === "pregame" ? [{ key: "markets", label: "Markets" }] : []),
    ...(showEntriesTab ? [{ key: "entries", label: "My entries", count: myEntries.length }] : []),
    { key: "info", label: "Info" },
    { key: "chat", label: "Chat" },
  ];
  const activeEventSection = eventSections.some((item) => item.key === mobileSection) ? mobileSection : eventSections[0].key;
  // Placing an entry takes you to it, the way the roster prototype does: the tab
  // appears and you are already on it, rather than it arriving quietly beside
  // the one you are looking at. Keyed on entryState rather than on the submit
  // handler, which lives in the App component several levels up and does not
  // know this tab exists — and rather than on the entry count, which also grows
  // when you add a pick to a slip you have not submitted yet. Only ever moves
  // you onto entries: clearing an entry leaves you where you are.
  // The category rail outruns a phone's width, and it was cutting the last pill
  // in half at the gutter rather than fading out of it.
  const { railRef: categoryRailRef, edges: categoryRailEdges, update: updateCategoryRailEdges } = useRailEdges(categories.length);
  const previousEntryState = useRef(entryState);
  useEffect(() => {
    const placed = previousEntryState.current === "none" && entryState !== "none";
    previousEntryState.current = entryState;
    if (placed) setMobileSection("entries");
  }, [entryState]);

  return (
    <div ref={detailRef} className="matchupDetail" data-event-section={activeEventSection} data-prop-category={activeCategory} data-hero-stuck={heroStuck ? "true" : undefined} data-tabs-stuck={tabsStuck ? "true" : undefined}>
      <div ref={heroProbeRef} className="matchupHeroProbe" aria-hidden="true" />
      <header ref={heroRef} className="matchupDetailHero" style={{ "--home-tint": game.home.color, "--away-tint": game.away.color, "--home-glow": game.home.chartColor, "--away-glow": game.away.chartColor } as CSSProperties}>
        <SportsScoreboard game={game} gameState={gameState} scores={demoScores} />
        {!hideProbability && <SportsProbabilityChart game={game} gameState={gameState} scores={demoScores} />}
      </header>

      {/* Mobile only. The winner is the market most people came for, and inside
          the table it read as one column of a horizontally scrolling grid. Above
          the tabs it is a straight pair, and the table below keeps spread and
          total. */}
      {/* Team colour reaches the pair as custom properties rather than a prop on
          MarketButton, which is shared with every other market surface. The same
          `color` the scoreboard chips above use, so the pair and the identity it
          refers to are the one palette.
          The chip's `ink` comes with it: at full strength CIN orange carries
          white at 3.1:1 and fails, which is exactly why the chip pairs that
          orange with near-black. Matching the bubble means matching both halves
          of the pair, not just the fill. */}
      {gameState === "pregame" && <div className="matchupWinnerPair" role="group" aria-label="Winner" style={{ "--winner-home": game.home.color, "--winner-away": game.away.color, "--winner-home-ink": game.home.ink, "--winner-away-ink": game.away.ink } as CSSProperties}>
        {homeFirstMoneylines(game).map((selection) => <MarketButton key={selection.id} selection={selection} selected={selectedFor(selection)} reason={reasonFor(selection)} onSelect={onSelect} />)}
      </div>}

      <nav className="eventSectionTabs" aria-label="Event sections">
        {/* Rides inside the sticky row rather than in the stack above it, one
            pixel proud of its top edge: pinned, the sentinel sits entirely
            above the observer's shrunken root and reports out; a pixel short of
            pinned it is back inside. Nothing to keep in step with the flex gap
            or the row's own negative margin. */}
        <div ref={tabsProbeRef} className="eventTabsProbe" aria-hidden="true" />
        <div className="eventSectionTabs__inner" role="tablist">
          {eventSections.map((item) => (
            <button
              key={item.key}
              type="button"
              role="tab"
              aria-selected={activeEventSection === item.key}
              className={activeEventSection === item.key ? "eventSectionTab eventSectionTab--active" : "eventSectionTab"}
              onClick={() => setMobileSection(item.key)}
            >
              {item.label}
              {/* The count belongs on the tab, not inside it: two standing
                  entries is the reason to open it, and reading that should not
                  cost a tap. */}
              {item.count ? <span className="eventSectionTab__count">{item.count}</span> : null}
            </button>
          ))}
        </div>
      </nav>

      <div className="eventSection" data-section="info"><LineupsAndInjuries game={game} confirmed={sportsStateHasLiveScore(gameState) || isFinal} /></div>

      {/* The tab only exists when one of these two has something to show, so
          neither branch can open onto a blank panel: entries when you have them,
          and the sign-in rail for a visitor on a live event. */}
      {showEntriesTab && <div className="eventSection" data-section="entries"><div className="sportsLiveEntryMobile">{authState === "logged-out" ? <LoggedOutSportsRail gameState={gameState} onAuth={onAuth} /> : <SportsEntriesPanel game={game} entries={myEntries} started={sportsStateStarted(gameState)} />}</div></div>}

      {gameState === "pregame" && <div className="eventSection" data-section="markets"><section id="event-first-markets" className="majorMarkets" aria-label="Major markets"><div className="marketTableWrap"><div className="marketTable"><div className="marketTable__labels"><span></span><span>Winner</span><span>Spread</span><span>{totalMarketLabel}</span></div>{rows.map((team, rowIndex) => <div className="marketRow" key={team.abbr}><div className="teamRow"><TeamChip team={team} size="md" /><span><strong>{team.city}</strong><small>{team.record}</small></span></div>{groups.map((group) => { const groupSelections = cells(group); const selection = group === "total" ? groupSelections[rowIndex] : groupSelections.find((item) => item.team === team.key)!; const spread = selection.label.match(/[+-]\d+(?:\.\d+)?/); return <MarketButton key={selection.id} selection={selection} selected={selectedFor(selection)} reason={reasonFor(selection)} onSelect={onSelect} displayLabel={group === "spread" && spread ? `${team.abbr} ${spread[0]}` : undefined} />; })}</div>)}</div></div><button className="altLinesToggle" type="button" aria-expanded={altLinesOpen} aria-controls="event-alt-lines" onClick={() => setAltLinesOpen((open) => !open)}><span>{altLinesOpen ? "Hide alt lines" : "View alt lines"}</span></button><div id="event-alt-lines" className={altLinesOpen ? "altLinesDisclosure altLinesDisclosure--open" : "altLinesDisclosure"}><div className="altLinesDisclosure__inner"><div className="altLinesPanel"><AltLineEditor label="Spread" values={spreadLines} activeIndex={spreadLineIndex} onChange={setSpreadLineIndex} formatValue={formatLine} selections={altSpreadSelections} selectedFor={selectedFor} reasonFor={reasonFor} onSelect={onSelect} /><AltLineEditor label="Total" values={totalLines} activeIndex={totalLineIndex} onChange={setTotalLineIndex} formatValue={(line) => line.toFixed(1)} selections={altTotalSelections} selectedFor={selectedFor} reasonFor={reasonFor} onSelect={onSelect} /></div></div></div></section></div>}

      {gameState === "pregame" && <div className="eventSection" data-section="markets"><section className="keyProps" aria-labelledby="key-props-title"><div className="lobbySectionHeader"><div><h2 id="key-props-title">Key player props</h2></div></div><div className="propMilestoneList">{keyProps.map((selection) => <PropMilestoneRow key={selection.id} selection={selection} selections={slip} reasonFor={reasonFor} onSelect={onSelect} shapeAware={altTreatment} altView="milestones" />)}</div></section></div>}

      {gameState === "pregame" && <div className="eventSection" data-section="markets"><section className="allPropsSection" aria-labelledby="all-props-title"><div className="marketListHead"><div><h2 id="all-props-title">All props</h2></div></div><div className="allPropsFilters"><div ref={categoryRailRef} className={`propCategoryRail${categoryRailEdges.left ? " propCategoryRail--fade-left" : ""}${categoryRailEdges.right ? " propCategoryRail--fade-right" : ""}`} role="tablist" aria-label="Prop categories" onScroll={updateCategoryRailEdges}>{/* The rail scrolls on a phone, so the tab you just pressed is often the one
    half off the edge. Pull it fully into view on selection. */}
{categories.map((item) => <button key={item} role="tab" aria-selected={activeCategory === item} className={activeCategory === item ? "propCategoryTab propCategoryTab--active" : "propCategoryTab"} onClick={(event) => { setCategory(item); event.currentTarget.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "nearest", inline: "nearest" }); }}>{item}</button>)}</div>{altViewControl}</div>{activeCategory === "Game props" ? <div key={activeCategory} className="gamePropList tabPanelMotion">{gamePropRows.map((row) => <article className="gamePropRow" key={row.key}><div className="gamePropRow__label">{row.team && <TeamChip team={TEAM[row.team]} size="sm" />}<strong>{row.title}</strong></div><div className="gamePropRow__markets">{row.selections.map((selection) => <MarketButton key={selection.id} selection={selection} selected={selectedFor(selection)} reason={reasonFor(selection)} onSelect={onSelect} />)}</div></article>)}</div> : <div key={activeCategory} className="propMilestoneList matchupPropGrid tabPanelMotion">{filteredProps.map((selection) => <PropMilestoneRow key={selection.id} selection={selection} selections={slip} reasonFor={reasonFor} onSelect={onSelect} shapeAware={altTreatment} altView={altView} />)}</div>}</section></div>}

      {/* A live event with no picks hands its chat to the slip column, so above
          900px this copy is suppressed and Rules takes the full width. Below
          900px the aside is display:none, so the tabbed Chat section keeps
          rendering from here. */}
      <div className="sportsRulesLayout" data-chat-in-aside={chatInAside ? "true" : undefined}>
      <div className="eventSection" data-section="chat"><EventChat authState={authState} onAuth={onAuth} /></div>
      <div className="eventSection" data-section="info">
      <section className="sportsRules" aria-labelledby="sports-rules-title">
        <div className="marketListHead"><div><h2 id="sports-rules-title">Rules</h2></div></div>
        <div className="sportsRulesList sportsRulesList--cards">
          <details className="sportsRuleDisclosure">
            <summary><span>Game markets</span><img src="/assets/icons/CaretDown.svg" alt="" /></summary>
            <div className="sportsRuleReveal"><div className="sportsRuleReveal__inner"><div className="sportsRuleBody">
                <p>Winner markets settle using the official final score, including overtime.</p>
                <p>Spread and total markets also use the official final score unless the market says otherwise.</p>
            </div></div></div>
          </details>
          <details className="sportsRuleDisclosure">
            <summary><span>Player props</span><img src="/assets/icons/CaretDown.svg" alt="" /></summary>
            <div className="sportsRuleReveal"><div className="sportsRuleReveal__inner"><div className="sportsRuleBody">
                <p>Player props require the player to participate. Any exception will be listed on the market.</p>
                <p>Official league statistics are used, including stat corrections made before settlement is final.</p>
            </div></div></div>
          </details>
          <details className="sportsRuleDisclosure">
            <summary><span>Same-game combos</span><img src="/assets/icons/CaretDown.svg" alt="" /></summary>
            <div className="sportsRuleReveal"><div className="sportsRuleReveal__inner"><div className="sportsRuleBody">
                <p>Every pick must come from this matchup. Picks that conflict or cannot be combined will be unavailable.</p>
                <p>If a pick is voided, the multiplier is recalculated using the remaining valid picks. If every pick is voided, the entry is returned.</p>
            </div></div></div>
          </details>
          <details className="sportsRuleDisclosure">
            <summary><span>Postponed and suspended markets</span><img src="/assets/icons/CaretDown.svg" alt="" /></summary>
            <div className="sportsRuleReveal"><div className="sportsRuleReveal__inner"><div className="sportsRuleBody">
                <p>Delayed or suspended markets cannot be selected. Rescheduled picks carry over only when the market rule explicitly says so.</p>
                <p>No-contest and canceled picks are voided. Forfeits follow the explicit rule for each market rather than normal-final settlement.</p>
            </div></div></div>
          </details>
        </div>
      </section>
      </div>
      </div>
    </div>
  );
}

type EventChatMessage = { handle: string; when: string; body: string; replyTo?: string; gif?: string };

// Event chat follows the reference prototype's compact social anatomy: messages
// can be replied to or reacted to, and the pinned composer supports emoji/GIFs.
const EVENT_CHAT_MESSAGES: EventChatMessage[] = [
  { handle: "linewatcher", when: "6m", body: "Total opened 47.5 and hasn't moved all week. Somebody knows something." },
  { handle: "fourthandlong", when: "4m", body: "Kelce questionable again. Watch the props before kickoff." },
  { handle: "bobcombos", when: "2m", body: "Taking the under. Both defenses are healthy for once." },
  { handle: "combopapi", when: "1m", body: "Chiefs -3 is free money in prime time" },
];

function marketChatMessagesFor(market: DetailMarket): EventChatMessage[] {
  const lead = market.contracts[0];
  if (market.lifecycle === "resolved") {
    const result = marketSettledSide(lead) === "yes" ? "Yes" : "No";
    return [
      { handle: "linewatcher", when: "now", body: `${lead.label} resolved ${result}.` },
      { handle: "fourthandlong", when: "now", body: `The final result has been confirmed against ${market.resolutionSource}.` },
      { handle: "bobcombos", when: "now", body: "The market is closed and the result is now final." },
      { handle: "combopapi", when: "now", body: "Entry results and payouts can settle from the confirmed outcome." },
    ];
  }
  return [
    { handle: "linewatcher", when: "6m", body: `${lead.label} is sitting at ${lead.chance}%. Still deciding which side to take.` },
    { handle: "fourthandlong", when: "4m", body: market.context },
    { handle: "bobcombos", when: "2m", body: `The listed resolution source is ${market.resolutionSource}. Reading the qualifying criteria closely.` },
    { handle: "combopapi", when: "1m", body: market.closes ? `Still open through ${market.closes}.` : "No exact event date is known yet. Watching for a confirmed result." },
  ];
}

// The chat prototype's picker is the reference: a panel above the composer with
// a search pill, category labels and an 11-up grid — not a six-glyph popover.
// Each glyph carries search keywords so the field filters glyphs, not headings.
const EVENT_CHAT_EMOJI: Array<{ label: string; emoji: Array<[string, string]> }> = [
  { label: "Popular", emoji: [["\u{1F525}", "fire lit"], ["\u{1F4AF}", "hundred perfect"], ["\u{1F602}", "joy laugh"], ["\u{1F605}", "sweat laugh"], ["\u{1F923}", "rofl laugh"], ["\u{1F440}", "eyes look"], ["\u{1F64C}", "hands raised"], ["\u{1F3AF}", "target bullseye"], ["\u{1F43B}", "bear"], ["\u{1F402}", "bull"], ["\u{1F48E}", "diamond gem"], ["\u{1F680}", "rocket moon"], ["\u{1F480}", "skull dead"], ["\u{1FAF5}", "point you"], ["\u{1F624}", "steam angry"], ["\u{1F62C}", "grimace"], ["\u{1F9E0}", "brain smart"], ["\u{1F4C9}", "chart down"], ["\u{1F4C8}", "chart up"], ["\u{1F9FB}", "paper hands"], ["\u{1F4B8}", "money flying"], ["\u{1F985}", "eagle"], ["\u{1F911}", "money face"], ["\u{1F62D}", "sob cry"], ["\u{1F921}", "clown"], ["\u{1F929}", "star struck"], ["\u{1F914}", "thinking"], ["\u{1F60F}", "smirk"], ["\u{1F60E}", "cool sunglasses"], ["\u{1FAE1}", "salute"], ["\u2705", "check yes"], ["\u23F3", "hourglass wait"]] },
  { label: "Smileys", emoji: [["\u{1F600}", "grin"], ["\u{1F603}", "smile"], ["\u{1F604}", "happy"], ["\u{1F601}", "beam"], ["\u{1F606}", "laugh"], ["\u{1F60A}", "blush"], ["\u{1F60C}", "relieved"], ["\u{1F609}", "wink"], ["\u{1F618}", "kiss"], ["\u{1FAE0}", "melt"], ["\u{1F630}", "anxious"], ["\u{1F60D}", "heart eyes love"], ["\u{1F917}", "hug"], ["\u{1F60B}", "yum"], ["\u{1F92A}", "zany"], ["\u{1F92B}", "shush quiet"], ["\u{1F612}", "unamused"], ["\u{1F610}", "neutral"], ["\u{1F611}", "expressionless"], ["\u{1F92D}", "oops"], ["\u{1F626}", "frown"], ["\u{1F642}", "slight smile"], ["\u{1F913}", "nerd"], ["\u{1F9D0}", "monocle"], ["\u{1F928}", "raised brow"], ["\u{1F614}", "pensive sad"], ["\u{1F61E}", "disappointed"], ["\u{1F979}", "holding back tears"], ["\u{1F479}", "ogre"], ["\u{1F920}", "cowboy"]] },
  { label: "Hands & people", emoji: [["\u{1F44D}", "thumbs up"], ["\u{1F44E}", "thumbs down"], ["\u{1F44F}", "clap"], ["\u{1F44C}", "ok"], ["\u{1F90C}", "pinch"], ["\u270C\uFE0F", "peace"], ["\u{1F91E}", "fingers crossed"], ["\u{1F91F}", "love you"], ["\u{1F918}", "rock horns"], ["\u{1F919}", "call me"], ["\u{1F449}", "point right"], ["\u{1F448}", "point left"], ["\u261D\uFE0F", "point up"], ["\u{1F447}", "point down"], ["\u{1F4AA}", "muscle flex"], ["\u{1F64F}", "pray thanks"], ["\u{1F91D}", "handshake deal"], ["\u{1F44B}", "wave hi"], ["\u{1F44A}", "fist bump"], ["\u270A", "raised fist"], ["\u270B", "hand stop"], ["\u{1F442}", "ear listen"], ["\u{1F441}\uFE0F", "eye"]] },
  { label: "Hearts & symbols", emoji: [["\u2764\uFE0F", "red heart love"], ["\u{1F9E1}", "orange heart"], ["\u{1F49B}", "yellow heart"], ["\u{1F49A}", "green heart"], ["\u{1F499}", "blue heart"], ["\u{1F49C}", "purple heart"], ["\u{1F5A4}", "black heart"], ["\u{1F90D}", "white heart"], ["\u{1F494}", "broken heart"], ["\u{1F496}", "sparkling heart"], ["\u{1F497}", "growing heart"], ["\u{1F498}", "heart arrow"], ["\u2B50", "star"], ["\u2728", "sparkles"], ["\u26A1", "lightning bolt"], ["\u274C", "cross no"], ["\u26A0\uFE0F", "warning"], ["\u2753", "question"], ["\u2757", "exclamation"], ["\u{1F4B5}", "dollar cash"], ["\u{1F4B0}", "money bag"], ["\u{1F3C6}", "trophy win"], ["\u{1F947}", "gold medal first"]] },
];

function mentionChatMessagesFor(market: DetailMarket): EventChatMessage[] {
  const firstTerm = market.contracts[0]?.label ?? "the first term";
  const secondTerm = market.contracts[1]?.label ?? "guidance";
  if (market.lifecycle === "scheduled" || market.lifecycle === undefined) {
    const schedule = market.closes ? `is scheduled for ${market.closes}` : "is scheduled";
    return [
      { handle: "earningswire", when: "6m", body: `${market.identity?.symbol ?? "The"} ${schedule}. Watching for ${firstTerm.toLowerCase()}.` },
      { handle: "linewatcher", when: "4m", body: `${secondTerm} feels most likely during prepared remarks.` },
      { handle: "bobcombos", when: "2m", body: "The Q&A could be where the less obvious terms show up." },
      { handle: "combopapi", when: "1m", body: "Building my picks before the call starts." },
    ];
  }
  if (market.lifecycle === "closed") {
    return [
      { handle: "earningswire", when: "now", body: `${market.identity?.symbol ?? "The"} call has ended. Waiting for transcript verification.` },
      { handle: "linewatcher", when: "now", body: `${firstTerm} and ${secondTerm} are being checked against the final transcript.` },
      { handle: "bobcombos", when: "now", body: "A few phrases are still under review." },
      { handle: "combopapi", when: "now", body: "Entries remain active until the results are confirmed." },
    ];
  }
  if (market.lifecycle === "resolved") {
    return [
      { handle: "earningswire", when: "now", body: `${market.identity?.symbol ?? "The"} call is complete. The final transcript is posted.` },
      { handle: "linewatcher", when: "now", body: "Mention results have been confirmed against the transcript." },
      { handle: "bobcombos", when: "now", body: "Entry results and payouts are now final." },
      { handle: "combopapi", when: "now", body: "The resolved page now reflects confirmed call facts." },
    ];
  }
  return [
    { handle: "earningswire", when: "6m", body: `${market.identity?.symbol ?? "The"} call is underway. Listening for ${firstTerm.toLowerCase()}.` },
    { handle: "linewatcher", when: "4m", body: `${secondTerm} could come up during the prepared remarks.` },
    { handle: "bobcombos", when: "2m", body: "Management is starting with the quarter. Q&A should move these outcomes." },
    { handle: "combopapi", when: "1m", body: "Transcript is going to matter for the close calls." },
  ];
}

function EventChat({ authState, onAuth, seedMessages = EVENT_CHAT_MESSAGES, hideHeading = false }: { authState: SportsDemoAuthState; onAuth: () => void; seedMessages?: EventChatMessage[]; hideHeading?: boolean }) {
  const [draft, setDraft] = useState("");
  const [sent, setSent] = useState<EventChatMessage[]>([]);
  const [replyTo, setReplyTo] = useState<string | null>(null);
  const [picker, setPicker] = useState<"emoji" | "gif" | null>(null);
  const [emojiQuery, setEmojiQuery] = useState("");
  const [reactions, setReactions] = useState<Record<number, Record<string, number>>>({ 0: { "👀": 2 }, 1: { "👍": 3 } });
  const feedRef = useRef<HTMLDivElement>(null);
  const isLoggedOut = authState === "logged-out";
  const messages = [...seedMessages, ...sent];

  useEffect(() => {
    const feed = feedRef.current;
    if (feed) feed.scrollTop = feed.scrollHeight;
  }, [sent.length]);

  const send = (gif?: string) => {
    const body = draft.trim();
    if (!body && !gif) return;
    setSent((current) => [...current, { handle: "gambloor", when: "now", body, replyTo: replyTo ?? undefined, gif }]);
    setDraft("");
    setReplyTo(null);
    setPicker(null);
    setEmojiQuery("");
  };

  const react = (index: number, emoji: string) => {
    setReactions((current) => ({
      ...current,
      [index]: { ...current[index], [emoji]: (current[index]?.[emoji] ?? 0) + 1 },
    }));
  };

  return (
    <section className="eventChat" aria-labelledby="event-chat-title">
      {/* In the slip column the panel is the only thing there, so the heading
          repeats the obvious. It stays in the tree as the region's name. */}
      <div className={hideHeading ? "marketListHead srOnly" : "marketListHead"}>
        <div><h2 id="event-chat-title">Chat</h2></div>
      </div>
      <div className="eventChat__panel">
        <div className="eventChat__feed" ref={feedRef}>
          {messages.map((message, index) => {
            const person = personFor(message.handle);
            return (
              <article className="eventChatRow" key={`${message.handle}-${index}`}>
                <span className="eventChatRow__avatar"><img src={person.avatar} alt="" /></span>
                <div className="eventChatRow__body">
                  <p className="eventChatRow__head"><strong>{person.handle}</strong><time>{message.when}</time></p>
                  {message.replyTo && <p className="eventChatRow__replying">Replying to @{message.replyTo}</p>}
                  {message.body && <p className="eventChatRow__text">{message.body}</p>}
                  {message.gif && <div className="eventChatRow__gif" role="img" aria-label={`${message.gif} GIF`}><span>{message.gif}</span></div>}
                  <div className={`eventChatRow__actions${reactions[index] ? " eventChatRow__actions--visible" : ""}`}>
                    {Object.entries(reactions[index] ?? {}).map(([emoji, count]) => (
                      <button type="button" className="eventChatReaction" onClick={() => react(index, emoji)} key={emoji}>{emoji}<span>{count}</span></button>
                    ))}
                    <button type="button" className="eventChatAction" onClick={() => react(index, "👍")} aria-label={`React to ${person.handle}`}><LibraryIcon name="Plus" /></button>
                    <button type="button" className="eventChatAction eventChatAction--reply" onClick={() => { setReplyTo(person.handle); setPicker(null); }}>
                      Reply
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
        {isLoggedOut ? (
          <button type="button" className="eventChat__gate" onClick={onAuth}>Sign up to join the chat</button>
        ) : (
          <div className="eventChat__composerWrap">
            {replyTo && <div className="eventChat__replyPreview"><span>Replying to <strong>@{replyTo}</strong></span><button type="button" onClick={() => setReplyTo(null)} aria-label="Cancel reply"><LibraryIcon name="X" /></button></div>}
                        {picker === "emoji" && (
              <div className="eventChatPicker eventChatPicker--emoji" role="dialog" aria-label="Choose an emoji">
                <div className="eventChatPicker__search">
                  <LibraryIcon name="MagnifyingGlass" />
                  <input value={emojiQuery} onChange={(event) => setEmojiQuery(event.target.value)} type="search" placeholder="Search emoji" aria-label="Search emoji" autoFocus />
                </div>
                <div className="eventChatPicker__scroll">
                  {(() => {
                    const query = emojiQuery.trim().toLowerCase();
                    // Searching flattens the set: category labels stop being a
                    // useful spine once most of their tiles are filtered out.
                    const groups = query
                      ? EVENT_CHAT_EMOJI.map((group) => ({ ...group, emoji: group.emoji.filter(([, name]) => name.includes(query)) })).filter((group) => group.emoji.length)
                      : EVENT_CHAT_EMOJI;
                    if (!groups.length) return <p className="eventChatPicker__empty">No results.</p>;
                    return groups.map((group) => (
                      <Fragment key={group.label}>
                        <span className="eventChatPicker__catLabel">{group.label}</span>
                        <div className="eventChatPicker__grid">
                          {group.emoji.map(([emoji, name]) => (
                            <button type="button" key={`${group.label}-${emoji}`} aria-label={name} onClick={() => { setDraft((value) => `${value}${emoji}`); setPicker(null); setEmojiQuery(""); }}>{emoji}</button>
                          ))}
                        </div>
                      </Fragment>
                    ));
                  })()}
                </div>
              </div>
            )}
            {picker === "gif" && (
              <div className="eventChatPicker eventChatPicker--gif" aria-label="Choose a GIF">
                {["Let’s go", "Big win", "No way", "Lock it in"].map((gif) => <button type="button" key={gif} onClick={() => send(gif)}>{gif}</button>)}
              </div>
            )}
            <div className="eventChat__composer">
              <input
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                onKeyDown={(event) => { if (event.key === "Enter") send(); }}
                placeholder="Say something…"
                aria-label="Send a message"
              />
              <div className="eventChat__tools">
                <button type="button" className={picker === "gif" ? "is-active" : ""} onClick={() => setPicker((value) => value === "gif" ? null : "gif")} aria-label="Insert GIF"><LibraryIcon name="Gif" /></button>
                <button type="button" className={picker === "emoji" ? "is-active" : ""} onClick={() => setPicker((value) => value === "emoji" ? null : "emoji")} aria-label="Insert emoji"><LibraryIcon name="Smiley" /></button>
                <button type="button" className="eventChat__send" onClick={() => send()} disabled={!draft.trim()} aria-label="Send message"><LibraryIcon name="PaperPlaneRight" /></button>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

type LiveLegProgress = { current: number; target: number; unit: string; dir: "over" | "under" };

// Live values the prototype stands in for a feed. Paired with the pick's own
// threshold they give the rail both ends of its scale.
const LIVE_STAT_VALUES: Array<[RegExp, number, string]> = [
  [/passing yard/, 214, "yds"], [/rushing yard/, 38, "yds"], [/receiving yard/, 47, "yds"],
  [/reception/, 5, "receptions"], [/touchdown/, 1, "touchdowns"], [/point/, 21, "points"],
  [/rebound/, 8, "rebounds"], [/assist/, 6, "assists"], [/shot/, 3, "shots"], [/save/, 22, "saves"],
];

function liveSelectionProgress(selection: Selection, game: Game): LiveLegProgress | null {
  const text = `${selection.detail} ${selection.label}`.toLowerCase();
  const live = liveGameState(game);
  // Winner and spread legs have no number to run toward - their readout only
  // restated the scoreboard sitting beside them - so they carry none.
  if (selection.group === "moneyline" || selection.group === "spread") return null;
  const dir: "over" | "under" = /\bunder\b/.test(text) ? "under" : "over";
  const threshold = playerMetric(selection).threshold;
  if (selection.group === "total") {
    return { current: live.homeScore + live.awayScore, target: threshold, unit: selection.league === "NHL" ? "goals" : "points", dir };
  }
  const matched = LIVE_STAT_VALUES.find(([pattern]) => pattern.test(text));
  if (!matched) return null;
  return { current: matched[1], target: threshold, unit: matched[2], dir };
}

// A settled leg still has a rail worth showing - it just rests at its final
// value instead of running. Recorded finals are parsed from the settled copy;
// anything without one lands a deterministic margin either side of the line.
function settledSelectionProgress(selection: Selection, game: Game, won: boolean): LiveLegProgress | null {
  const live = liveSelectionProgress(selection, game);
  if (!live) return null;
  const recorded = Number((SETTLED_PICK_VALUES[selection.id] ?? "").match(/[\d.]+/)?.[0]);
  if (Number.isFinite(recorded)) return { ...live, current: recorded };
  const margin = Math.max(1, Math.round(live.target * .12));
  const clears = won !== (live.dir === "under");
  // Rounded: a line sits on a half, a recorded stat never does.
  return { ...live, current: Math.round(clears ? live.target + margin : Math.max(0, live.target - margin)) };
}

const legProgressNumber = (value: number) => Number.isInteger(value) ? String(value) : value.toFixed(1);
// Exactly one takes the singular: "1 reception to go", not "1 receptions".
const legProgressUnit = (value: number, unit: string) => unit && Math.abs(value) === 1 && unit.endsWith("s") ? unit.slice(0, -1) : unit;

// The portfolio's leg rail, shared here so a pick in flight reads the same on
// the event page as it does in Portfolio: a track, a marker carrying the live
// value, and the gap still to close.
// Step sizes read as the sport: yards move in chunks, points by a score, a
// reception or a touchdown by one. Cycled rather than random so a leg plays out
// the same way every time the panel opens.
const LEG_STEPS: Record<string, number[]> = { yds: [7, 4, 12, 3, 9, 5], points: [3, 7, 2, 4], goals: [1] };
// Live legs should feel like separate stat feeds, not a single timer updating
// every card at once. Each instance gets a deterministic offset so the same
// player appearing in a single and a combo still moves on a different beat.
const LIVE_LEG_BASE_INTERVAL_MS = 8000;
const LIVE_LEG_INITIAL_DELAY_MS = 5200;
const LIVE_LEG_STAGGER_STEP_MS = 500;
const liveLegCadenceOffset = (key: string) => {
  // Eleven smaller buckets give nearby cards visibly different beats without
  // leaving the slowest one dormant for an implausibly long time.
  const bucket = Array.from(key).reduce((hash, character) => ((hash * 31) + character.charCodeAt(0)) >>> 0, 0) % 11;
  return bucket * LIVE_LEG_STAGGER_STEP_MS;
};
type LiveLegValueState = { key: string; current: number; beat: number; gain: { id: number; step: number } | null };
const freshLiveLegValue = (key: string, current: number): LiveLegValueState => ({ key, current, beat: 0, gain: null });

// One source of truth for a running leg: the value, whether it has cleared or
// busted, and the gain to announce. The leg's mark and its rail both read this,
// so a leg that clears mid-game shows its check straight away.
function useLiveLegValue(progress: LiveLegProgress, live: boolean, cadenceKey = "leg") {
  const { target, unit, dir } = progress;
  const simulationKey = `${cadenceKey}:${progress.current}:${target}:${unit}:${dir}`;
  const cadenceOffset = liveLegCadenceOffset(simulationKey);
  const freshValue = freshLiveLegValue(simulationKey, progress.current);
  const [storedValue, setValue] = useState(freshValue);
  const value = storedValue.key === simulationKey ? storedValue : freshValue;
  if (storedValue.key !== simulationKey) setValue(freshValue);
  const { current, gain } = value;

  const under = dir === "under";
  const busted = under && current > target;
  const hit = !under && current >= target;
  const settled = hit || busted;

  useEffect(() => {
    if (!live || settled) return;
    if (typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const advance = () => {
      setValue((stored) => {
        const activeValue = stored.key === simulationKey ? stored : freshLiveLegValue(simulationKey, progress.current);
        const steps = LEG_STEPS[unit] ?? [1];
        const step = steps[activeValue.beat % steps.length];
        const beat = activeValue.beat + 1;
        // A stat only ever climbs. An under leg is not counting down - it is
        // hoping the number stays short of the line, and busts when it does not.
        return { ...activeValue, beat, current: activeValue.current + step, gain: { id: beat, step } };
      });
    };
    let intervalId: number | undefined;
    const timeoutId = window.setTimeout(() => {
      advance();
      intervalId = window.setInterval(advance, LIVE_LEG_BASE_INTERVAL_MS + cadenceOffset);
    }, LIVE_LEG_INITIAL_DELAY_MS + cadenceOffset);
    return () => {
      window.clearTimeout(timeoutId);
      if (intervalId !== undefined) window.clearInterval(intervalId);
    };
  }, [cadenceOffset, live, progress.current, settled, simulationKey, unit]);

  // The chip clears itself so a later gain replaces it rather than stacking two
  // over the same marker. 2650, not 1500: the 1500 was left behind when the
  // chip's animation went from 1.5s to 2.6s, so React was pulling the element
  // out of the DOM at 58% of the run, mid-hold and fully opaque - the fade
  // never played. The extra 50ms lands the unmount after the last frame rather
  // than on it. Independent legs tick no faster than every eight seconds, so
  // the chip always clears before that leg moves again.
  useEffect(() => {
    if (!gain) return;
    const id = window.setTimeout(() => setValue((stored) => stored.key === simulationKey ? { ...stored, gain: null } : stored), 2650);
    return () => window.clearTimeout(id);
  }, [gain, simulationKey]);

  return { current, gain, hit, busted, settled };
}

function LiveLegProgressRail({ progress, live = false, state }: { progress: LiveLegProgress; live?: boolean; state: ReturnType<typeof useLiveLegValue> }) {
  const { target, unit } = progress;
  const { current, gain, hit, busted, settled } = state;
  const delta = Math.abs(current - target);
  const deltaUnit = legProgressUnit(delta, unit);
  const under = progress.dir === "under";
  const copy = hit ? "" : under ? (busted ? `${legProgressNumber(delta)} ${deltaUnit} over` : `${legProgressNumber(delta)} left`) : `${legProgressNumber(delta)} ${deltaUnit} to go`;
  const percent = Math.max(0, Math.min(100, (current / target) * 100));
  /* The readout sharpens as the line comes into reach, so a leg you are about to
     hit does not read the same as one still half a game away. Two steps, not a
     gradient: "close" from 85% of the way there, "any moment" from 95%. An under
     is measured the same way - distance left is approached from
     the other side - and a leg already settled has nothing left to sweat. */
  const nearness = settled ? 0 : percent >= 95 ? 2 : percent >= 85 ? 1 : 0;
  /* The rail is full whenever the number has reached its line, whether that is
     a hit or an under that went over it. The marker's clamp keeps it 20px short
     of the end so it never overhangs mid-run, which at 100% leaves a stub of
     empty rail past a bar that is supposed to be finished. */
  const complete = percent >= 100;
  const className = `legProgress${hit ? " legProgress--hit" : ""}${busted ? " legProgress--busted" : ""}${complete ? " legProgress--complete" : ""}${live && !settled ? " legProgress--live" : ""}${nearness === 2 ? " legProgress--imminent" : nearness === 1 ? " legProgress--close" : ""}`;
  return (
    <span className={className} aria-label={`${legProgressNumber(current)} of ${legProgressNumber(target)} ${legProgressUnit(target, unit)}. ${hit ? "Target hit" : busted ? "Over the line" : copy}`}>
      <span className="legProgress__track" style={{ "--progress": `${percent.toFixed(2)}%` } as CSSProperties}>
        <span className="legProgress__fill" />
        {/* The key sits on the inner span, not the marker: remounting the marker
            itself replays its entry keyframes and snaps it back to the start of
            the rail. Only the digits re-enter. */}
        {/* The chip hangs off the marker rather than off the track: the two used
            separate clamps, so wherever those disagreed - the ends of the rail,
            and the hit state's right anchor - the chip sat beside the value it
            was reporting instead of over it. */}
        <span className="legProgress__marker">
          <span key={current} className="legProgress__tick">{legProgressNumber(current)}</span>
          {gain && <span key={gain.id} className="legProgress__gain"><span className="legProgress__tick">+{legProgressNumber(gain.step)}{deltaUnit ? ` ${legProgressUnit(gain.step, unit)}` : ""}</span></span>}
        </span>
      </span>
      {copy && <span className="legProgress__copy">{copy}</span>}
    </span>
  );
}

/* Value-over-label metrics, after the portfolio side panel's .pv-metrics. */
function EntryMetrics({ items }: { items: Array<[string, string]> }) {
  return <div className="entryMetrics">{items.map(([value, label]) => <div key={label}><strong>{value}</strong><span>{label}</span></div>)}</div>;
}

/**
 * My entries. Follows the crypto module's EntriesList / LiveEntryCard anatomy:
 * a titled panel with a count badge, a list of entry cards, and a footnote
 * pointing at the portfolio. Each card is identity + stats on one head row and
 * a per-leg list below it, so more than one entry can sit in the rail at once.
 */
type SportsEntry = {
  id: string;
  selections: Selection[];
  stake: number;
  multiplier: number;
  payout: number;
  placed: string;
  outcome?: SettledEntryOutcome;
};

// The rail always holds more than the entry just placed: an earlier single-pick
// entry on the same game stands in for prior activity so the multi-entry layout
// is what gets reviewed, not a one-card special case.
function sportsEntriesFor(game: Game, placed: PlacedSportsEntry | null, outcome?: SettledEntryOutcome, extra = false): SportsEntry[] {
  const entries: SportsEntry[] = [];
  // The Multiple demo state adds standing entries so the panel can be reviewed
  // as a list. They deliberately span the market types — a spread, a total
  // under, and different prop shapes — rather than repeating one kind of leg.
  if (extra) {
    const pick = (group: string, label?: RegExp) =>
      game.selections.find((selection) => selection.group === group && (!label || label.test(selection.label)));
    const spread = pick("spread");
    const under = pick("total", /under/i);
    const [firstProp, secondProp, thirdProp] = game.props;
    const build = (id: string, legs: Array<Selection | undefined>, stake: number, placed: string) => {
      const selections = legs.filter(Boolean) as Selection[];
      if (selections.length < 2) return;
      const multiplier = selections.reduce((total, selection) => total * selection.multiplier, 1);
      entries.push({ id, selections, stake, multiplier, payout: stake * multiplier, placed, outcome: outcome ? "won" : undefined });
    };
    build("combo-spread-under", [spread, under, thirdProp ?? firstProp], 10, "Placed Friday");
    build("combo-props", [firstProp, secondProp ?? firstProp], 25, "Placed this morning");
  }
  const earlier = game.props[0] ?? game.selections[0];
  if (earlier) {
    const earlierMultiplier = earlier.multiplier;
    entries.push({
      id: `earlier-${earlier.id}`,
      selections: [earlier],
      stake: 5,
      multiplier: earlierMultiplier,
      payout: 5 * earlierMultiplier,
      placed: "Placed Thursday",
      outcome: outcome ? "won" : undefined,
    });
  }
  if (placed && placed.selections.length) {
    entries.push({ id: "current", selections: placed.selections, stake: placed.stake, multiplier: placed.multiplier, payout: placed.payout, placed: "Placed before kickoff", outcome });
  }
  return entries.reverse();
}

// Same reason as SportsEntryLeg: the rail's value is a hook, so the row that
// hosts it has to be a component of its own.
function SportsLivePickRow({ selection, game }: { selection: Selection; game: Game }) {
  const progress = liveSelectionProgress(selection, game);
  const state = useLiveLegValue(progress ?? { current: 0, target: 1, unit: "", dir: "over" }, Boolean(progress), `live-entry:${selection.id}`);
  return (
    <div className="sportsLivePick">
      {selection.team ? <TeamChip team={TEAM[selection.team]} size="sm" /> : <GameTeamsDiagonal game={game} />}
      <span><strong>{selection.detail}</strong><small>{selection.label}</small></span>
      {progress ? <LiveLegProgressRail progress={progress} live state={state} /> : <span className="sportsLivePick__progress" />}
    </div>
  );
}

// Its own component so the running value is a hook: the mark and the rail then
// read the same number, which is what lets a leg show its check the moment it
// clears rather than waiting for the whistle.
type LiveEntryLegResult = { hit: boolean; busted: boolean };

function SportsEntryLeg({ selection, game, settled, lostLeg, voidLeg, showDetail, hideSelectionLabel = false, simulationId, onLiveResult, started = true }: { selection: Selection; game: Game; settled: boolean; lostLeg: boolean; voidLeg: boolean; showDetail: boolean; hideSelectionLabel?: boolean; simulationId: string; onLiveResult?: (id: string, result: LiveEntryLegResult) => void; started?: boolean }) {
  // A settled leg shows its rail, not a sentence. Winner legs have no rail and
  // no readout either - the scoreboard above already says who won.
  /* Before kickoff there is no stat line to run against, so the leg carries no
     rail: the live values are a stand-in for a feed that has not started
     sending. Without this an entry placed on a pregame game opened at 214
     passing yards and began climbing, and once it passed the line the card
     called itself a win on a game nobody had played. */
  const progress = settled
    ? (voidLeg ? null : settledSelectionProgress(selection, game, !lostLeg))
    : started ? liveSelectionProgress(selection, game) : null;
  const state = useLiveLegValue(progress ?? { current: 0, target: 1, unit: "", dir: "over" }, Boolean(progress) && !settled, simulationId);
  const liveHit = !settled && Boolean(progress) && state.hit;
  const liveBusted = !settled && Boolean(progress) && state.busted;
  const cleared = Boolean(progress) && (settled ? !lostLeg && !voidLeg : state.hit);
  const mark = cleared
    ? <LibraryIcon name="CheckCircle" className="entryCard__mark entryCard__mark--correct" />
    : settled && (lostLeg || voidLeg)
      ? <span className="entryCard__mark"><LibraryIcon name={lostLeg ? "X" : "Minus"} /></span>
      : liveBusted
        ? <span className="entryCard__mark"><LibraryIcon name="X" /></span>
      : settled && !progress
        ? <LibraryIcon name="CheckCircle" className="entryCard__mark entryCard__mark--correct" />
        : null;
  const result = settled && !progress ? (lostLeg ? "Pick lost" : voidLeg ? "Pick void" : null) : null;
  /* The running value lives in this leg's hook, so the card above can only know
     the leg cleared if the leg says so. A leg with no rail - a winner, a spread -
     reports false and keeps its entry unsettled until the whistle, which is
     correct: those cannot be decided from a stat line. */
  useEffect(() => { onLiveResult?.(selection.id, { hit: liveHit, busted: liveBusted }); }, [onLiveResult, selection.id, liveHit, liveBusted]);
  if (hideSelectionLabel && !mark && !progress && !result) return null;
  return (
    <div className={`entryCard__leg${mark ? "" : " entryCard__leg--unmarked"}${progress ? " entryCard__leg--progress" : ""}`}>
      {mark}
      {!hideSelectionLabel && <span className="entryCard__legCopy"><strong>{selection.label}</strong>{showDetail && <small>{selection.detail === "Winner" ? "Game winner" : selection.detail}</small>}</span>}
      {progress ? <LiveLegProgressRail progress={progress} live={!settled} state={state} /> : result ? <span className="entryCard__legResult">{result}</span> : null}
    </div>
  );
}

function SportsEntryCard({ game, entry, started = true }: { game: Game; entry: SportsEntry; started?: boolean }) {
  const settled = Boolean(entry.outcome);
  const outcome = entry.outcome ?? "won";
  /* An entry whose every pick has cleared its line is already won, whistle or
     not - an over that has passed its number cannot come back under. The legs
     report up because the running value lives in each leg's own hook.

     Only the header changes: the pill, the won treatment, and the payout, which
     stops being a projection. The legs keep rendering live, because the game is
     still live. */
  const [liveResults, setLiveResults] = useState<Record<string, LiveEntryLegResult>>({});
  const reportLiveResult = useCallback((id: string, result: LiveEntryLegResult) => {
    setLiveResults((current) => current[id]?.hit === result.hit && current[id]?.busted === result.busted ? current : { ...current, [id]: result });
  }, []);
  const liveLost = !settled && entry.selections.some((selection) => liveResults[selection.id]?.busted);
  const liveWon = !settled && !liveLost && entry.selections.length > 0 && entry.selections.every((selection) => liveResults[selection.id]?.hit);
  const decided = settled || liveLost || liveWon;
  const decidedOutcome: SettledEntryOutcome = settled ? outcome : liveLost ? "lost" : "won";
  const displayedPayout = !decided ? entry.payout : decidedOutcome === "lost" ? 0 : decidedOutcome === "void" ? entry.stake : decidedOutcome === "partial" ? entry.payout * .72 : entry.payout;
  const isCombo = entry.selections.length > 1;
  /* A single player prop reads as two things - who, and which stat - so it is
     set as two lines rather than one long string that ellipsises in a 300px
     column. Game totals are compact enough to keep the market and selected
     outcome together in one header line. */
  const single = isCombo ? undefined : entry.selections[0];
  const singleMetric = single ? playerMetric(single) : undefined;
  const singleStat = singleMetric && singleMetric.player !== single?.detail ? singleMetric.label : undefined;
  const priorityProgress = !isCombo && single?.group === "total";
  /* A winner or a spread has no number to run toward, so its leg carries no rail
     and only ever restated the header: "Winner" over "Chiefs". Those two fold
     into the one phrase the combo cards already use, and the leg row goes. A
     game total keeps its row - the running score against the line is the point -
     and so does a prop. */
  const foldedSingle = single && (single.group === "moneyline" || single.group === "spread") ? single : undefined;
  const title = isCombo
    ? `${entry.selections.length}-pick combo`
    : priorityProgress && single ? `${single.detail} · ${single.label}`
      : foldedSingle ? parlayLegCopy(foldedSingle) : singleStat ? singleMetric!.player.trim() : single?.detail ?? "Entry";
  const pill = !decided ? null : decidedOutcome === "won" ? "Win" : decidedOutcome === "lost" ? "Lost" : decidedOutcome === "void" ? "Void" : "Recalculated";
  const won = decided && decidedOutcome === "won";
  return (
    <article className={`${won ? "entryCard entryCard--won" : "entryCard"}${priorityProgress ? " entryCard--priorityProgress" : ""}`}>
      <div className="entryCard__head">
        {/* A combo names itself: "2-pick combo" over two legs that are visibly
            two picks is a label for something already on screen. A single has no
            such luck — the title is the pick — so it keeps its line.
            No matchup badge either: this panel only ever appears on that
            matchup's own event page, so the teams are already established. */}
        {!isCombo && <div className="entryCard__ident">
          <span className="entryCard__copy">
            <strong>{title}</strong>
            {singleStat && <small>{singleStat}</small>}
          </span>
        </div>}
        <div className="entryCard__stats">
          <span className="entryCard__statLine">
            {pill && <span className={won ? "entryCard__pill entryCard__pill--win" : "entryCard__pill"}>{pill}</span>}
            {/* A multiplier on a lost entry is the number you did not get. The
                stake and the nothing it returned are the story. */}
            {!(decided && decidedOutcome === "lost") && <strong>{formatMultiplier(entry.multiplier, 1)}</strong>}
          </span>
          <span className="entryCard__payout">{formatGroupedEntryAmount(entry.stake)} <i aria-hidden="true">&rarr;</i> <b>{formatGroupedEntryAmount(displayedPayout)}</b></span>
        </div>
      </div>
      {!foldedSingle && <div className="entryCard__legs">
        {entry.selections.map((selection, index) => {
          const lostLeg = settled && outcome === "lost" && index === entry.selections.length - 1;
          /* `void` means the complete entry was voided and its stake returned,
             so every leg carries the void result. `partial` is the one-leg
             exception: only the final fixture leg is void and the remaining
             multiplier is recalculated. Keeping those two cases separate is
             what lets the My entries documentation explain the header result
             from the marks underneath it. */
          const voidLeg = settled && (outcome === "void" || (outcome === "partial" && index === entry.selections.length - 1));
          // A settled leg shows its rail, not a sentence. Winner legs have no rail
          // and no readout either - the scoreboard above already says who won.
          return <SportsEntryLeg key={selection.id} selection={selection} game={game} settled={settled} lostLeg={lostLeg} voidLeg={voidLeg} showDetail={isCombo} hideSelectionLabel={priorityProgress} simulationId={`${entry.id}:${selection.id}:${index}`} onLiveResult={reportLiveResult} started={started} />;
        })}
      </div>}
    </article>
  );
}

function SportsEntriesPanel({ game, entries, started = true }: { game: Game; entries: SportsEntry[]; started?: boolean }) {
  return (
    <section className="entriesPanel" aria-label="My entries">
      <div className="entriesPanel__head">
        <h2>My entries</h2>
      </div>
      {entries.length === 0 ? (
        <div className="entriesPanel__empty">
          <strong>No entries yet</strong>
          <p>Submit a pick and it will show up here to track.</p>
        </div>
      ) : (
        <div className="entriesPanel__list">
          {entries.map((entry) => <SportsEntryCard key={entry.id} game={game} entry={entry} started={started} />)}
        </div>
      )}
    </section>
  );
}

function SportsLiveEntry({ game, selections, stake, multiplier, payout }: { game: Game; selections: Selection[]; stake: number; multiplier: number; payout: number }) {
  const live = liveGameState(game);
  return (
    <section className="sportsLiveEntry" aria-label="Your live entry">
      <header className="sportsLiveEntry__head">
        <div>
          <h2>Your entry</h2>
          <p>Placed before kickoff</p>
        </div>
      </header>
      <EntryMetrics items={[[formatMultiplier(multiplier, 1), "Multiplier"], [`$${stake}`, "Amount"], [`$${payout.toFixed(2)}`, "Potential payout"]]} />
      <div className="sportsLiveEntry__listHead"><span>Your picks</span><span>Status</span></div>
      <div className="sportsLiveEntry__picks">
        {selections.map((selection) => <SportsLivePickRow key={selection.id} selection={selection} game={game} />)}
      </div>
    </section>
  );
}

const SETTLED_PICK_VALUES: Record<string, string> = {
  "kc-ml": "Kansas City won 27–24",
  "kc-over": "51 total points",
  "mahomes-275": "286 passing yards",
  "kelce-6rec": "7 receptions",
  "allen-265pass": "287 passing yards",
  "allen-50rush": "61 rushing yards",
  "shakir-50rec": "72 receiving yards",
  "kc-spread": "Covered spread",
  "cook-65rush": "78 rushing yards",
  "phi-ml": "Philadelphia won 24–20",
  "hurts-rush": "52 rushing yards",
  "brown-75": "82 receiving yards",
  "nba-over": "230 total points",
  "sga-30": "31 points",
  "tatum-25": "27 points",
  "den-ml": "Denver won 121–116",
  "den-over": "237 total points",
  "jokic-10ast": "11 assists",
  "nhl-over": "7 total goals",
  "mcdavid-point": "2 points",
  "mack-4shot": "5 shots",
  "tor-over": "8 total goals",
  "matthews-4shot": "5 shots",
  "panarin-point": "1 point",
};

// Whole dollars read as whole dollars: "$5 → $9.10", not "$5.00 → $9.10".
const formatEntryAmount = (value: number) => `$${Number.isInteger(value) ? value : value.toFixed(2)}`;

// Portfolio payouts may run to seven figures, so retain grouping on those
// surfaces while following the same no-redundant-cents rule.
const formatGroupedEntryAmount = (value: number) => `$${value.toLocaleString("en-US", { minimumFractionDigits: Number.isInteger(value) ? 0 : 2, maximumFractionDigits: 2 })}`;

function settledPickValue(selection: Selection, game: Game) {
  if (SETTLED_PICK_VALUES[selection.id]) return SETTLED_PICK_VALUES[selection.id];
  const final = finalGameState(game);
  if (selection.group === "moneyline") {
    const winner = final.awayScore > final.homeScore ? game.away : game.home;
    const winnerScore = winner.abbr === game.away.abbr ? final.awayScore : final.homeScore;
    const loserScore = winner.abbr === game.away.abbr ? final.homeScore : final.awayScore;
    return `${winner.city} won ${winnerScore}–${loserScore}`;
  }
  if (selection.group === "total") return `${final.awayScore + final.homeScore} final total`;
  // No filler: a leg with no recorded final value shows nothing, because its
  // check mark already says it settled correctly.
  return "";
}

type SettledEntryOutcome = "won" | "lost" | "void" | "partial";

function SportsSettledPickRow({ selection, game, result = "won" }: { selection: Selection; game: Game; result?: "won" | "lost" | "void" }) {
  const resultCopy = result === "lost" ? "Pick lost" : result === "void" ? "Pick void" : settledPickValue(selection, game);
  return (
    <div className="sportsLivePick sportsSettledPick">
      {selection.team ? <TeamChip team={TEAM[selection.team]} size="sm" /> : <GameTeamsDiagonal game={game} />}
      <span><strong>{selection.detail}</strong><small>{selection.label}</small></span>
      <span className="sportsLivePick__progress sportsSettledPick__result"><i aria-hidden="true"><LibraryIcon name={result === "lost" ? "X" : result === "void" ? "Minus" : "Check"} /></i>{resultCopy}</span>
    </div>
  );
}

function SportsSettledEntry({ game, selections, stake, multiplier, payout, outcome = "won" }: { game: Game; selections: Selection[]; stake: number; multiplier: number; payout: number; outcome?: SettledEntryOutcome }) {
  const displayedPayout = outcome === "lost" ? 0 : outcome === "void" ? stake : outcome === "partial" ? payout * .72 : payout;
  const profit = displayedPayout - stake;
  const summary = outcome === "lost" ? `${Math.max(0, selections.length - 1)} of ${selections.length} picks correct` : outcome === "void" ? "All picks void • stake returned" : outcome === "partial" ? `${Math.max(0, selections.length - 1)} correct • 1 void` : `${selections.length} of ${selections.length} picks correct`;
  const status = outcome === "won" ? "Settled • won" : outcome === "lost" ? "Settled • lost" : outcome === "void" ? "Settled • void" : "1 pick voided";
  return (
    <section className={`sportsLiveEntry sportsSettledEntry sportsSettledEntry--${outcome}`} aria-label="Your settled entry">
      <header className="sportsLiveEntry__head">
        <div>
          <span className="sportsLiveEntry__status sportsSettledEntry__status"><i aria-hidden="true">{outcome === "lost" ? <LibraryIcon name="X" /> : outcome === "void" ? <LibraryIcon name="Minus" /> : <LibraryIcon name="Check" />}</i>{status}</span>
          <h2>Your entry</h2>
          <p>{summary}</p>
        </div>
      </header>
      <EntryMetrics items={[[`${profit > 0 ? "+" : ""}$${profit.toFixed(2)}`, "Profit"], [`$${displayedPayout.toFixed(2)}`, "Paid"], [formatMultiplier(multiplier, 1), "Multiplier"], [`$${stake.toFixed(2)}`, "Amount"]]} />
      <div className="sportsLiveEntry__listHead"><span>Your picks</span><span>Result</span></div>
      <div className="sportsLiveEntry__picks">
        {selections.map((selection, index) => <SportsSettledPickRow key={selection.id} selection={selection} game={game} result={outcome === "lost" && index === selections.length - 1 ? "lost" : outcome !== "won" && index === selections.length - 1 ? "void" : "won"} />)}
      </div>
    </section>
  );
}

function LoggedOutSportsRail({ gameState, onAuth }: { gameState: SportsDemoGameState; onAuth: () => void }) {
  const isFinal = gameState === "final";
  return (
    <section className="loggedOutSportsRail" aria-label="Sign in to track entries">
      <span className="loggedOutSportsRail__eyebrow">{isFinal ? "Game complete" : "Game in progress"}</span>
      <h2>{isFinal ? "This matchup is final" : "This matchup is underway"}</h2>
      <p>Log in to follow your entries, or create an account to play the next matchup.</p>
      <div className="loggedOutSportsRail__actions">
        <button className="authNavLogin" onClick={onAuth}>Log in</button>
        <button className="authNavSignup" onClick={onAuth}>Sign up</button>
      </div>
    </section>
  );
}

function SportsDemoControls({ phase, phases, section, activePage, authState, inviteState, gameState, entryState, slipState, phaseFiveMentionState, mentionCallState, mentionEntryState, moreMarketState, xLinkState, pushState, featuredContestSet, showContestVariants, showMentionCallState, showMoreMarketState, showInviteState, showSlipState, showSportsStates, altTreatment, onAltTreatment, jerseyNumbers, onJerseyNumbers, visible, minimized, onPhase, onSection, onSurface, onAuthState, onInviteState, onGameState, onEntryState, onSlipState, onPhaseFiveMentionState, onMentionCallState, onMentionEntryState, onMoreMarketState, onXLinkState, onPushState, onFeaturedContestSet, onMinimize, onClose, onOpen }: { phase: number; phases: DemoPhase[]; section: DemoSection; activePage: AppPage; authState: SportsDemoAuthState; inviteState: InviteDemoState; gameState: SportsDemoGameState; entryState: SportsDemoEntryState; slipState: SlipDemoState; phaseFiveMentionState: PhaseFiveMentionState; mentionCallState: MentionDemoCallState; mentionEntryState: SportsDemoEntryState; moreMarketState: MoreDemoMarketState; xLinkState: XLinkState; pushState: NotificationDemoState; featuredContestSet: FeaturedContestSet; showContestVariants: boolean; showMentionCallState: boolean; showMoreMarketState: boolean; showInviteState: boolean; showSlipState: boolean; showSportsStates: boolean; altTreatment: boolean; onAltTreatment: (value: boolean) => void; jerseyNumbers: boolean; onJerseyNumbers: (value: boolean) => void; visible: boolean; minimized: boolean; onPhase: (phase: number) => void; onSection: (section: DemoSection) => void; onSurface: (surface: "markets" | "portfolio") => void; onAuthState: (state: SportsDemoAuthState) => void; onInviteState: (state: InviteDemoState) => void; onGameState: (state: SportsDemoGameState) => void; onEntryState: (state: SportsDemoEntryState) => void; onSlipState: (state: SlipDemoState) => void; onPhaseFiveMentionState: (state: PhaseFiveMentionState) => void; onMentionCallState: (state: MentionDemoCallState) => void; onMentionEntryState: (state: SportsDemoEntryState) => void; onMoreMarketState: (state: MoreDemoMarketState) => void; onXLinkState: (state: XLinkState) => void; onPushState: (state: NotificationDemoState) => void; onFeaturedContestSet: (set: FeaturedContestSet) => void; onMinimize: () => void; onClose: () => void; onOpen: () => void }) {
  if (!visible) return <button className="sportsDemoFab" onClick={onOpen}>Demo</button>;
  const currentPhase = phases.find((item) => item.id === phase) ?? phases.at(-1)!;
  const phaseLeague = sportsLeagueForPhase(phase);
  const phaseGameStates = sportsDemoStatesForLeague(phaseLeague);
  const phaseFiveMentionIndex = Math.max(0, PHASE_FIVE_MENTION_STATES.findIndex((state) => state.id === phaseFiveMentionState));
  const currentPhaseFiveMentionState = PHASE_FIVE_MENTION_STATES[phaseFiveMentionIndex] ?? PHASE_FIVE_MENTION_STATES[0];
  return (
    <aside className={minimized ? "sportsDemoControls sportsDemoControls--minimized" : "sportsDemoControls"} aria-label="Demo controls">
      <button type="button" className="sportsDemoControls__head" onClick={onMinimize} aria-expanded={!minimized} aria-label={minimized ? "Expand demo controls" : "Minimize demo controls"}>
        <span className="sportsDemoControls__title">{minimized ? "Demo" : "Demo controls"}</span>
        <span className="sportsDemoControls__icon" aria-hidden="true">
          <LibraryIcon name="CaretDown" />
        </span>
      </button>
      <div className="sportsDemoControls__body">
        <div className="sportsDemoControls__phase">
          <label htmlFor="demo-phase">Cumulative build</label>
          <select id="demo-phase" value={phase} onChange={(event) => onPhase(Number(event.target.value))}>
            {phases.map((item) => <option key={item.id} value={item.id}>{item.id} • {item.name}</option>)}
          </select>
          <div className="sportsDemoControls__phaseCopy">
            <strong>{currentPhase.name}</strong>
            <p>{currentPhase.summary}</p>
          </div>
          <div className="sportsDemoControls__phaseActions">
            <button type="button" disabled={phase <= phases[0].id} onClick={() => onPhase(phase - 1)}>Previous</button>
            <button type="button" disabled={phase >= FINAL_DEMO_PHASE} onClick={() => onPhase(phase + 1)}>Next phase</button>
          </div>
        </div>
        {phase === 0 && <div className="sportsDemoControls__row"><span>Foundation section</span><div><button aria-pressed={section === "components"} onClick={() => onSection("components")}>a • System foundations</button><button aria-pressed={section === "slips"} onClick={() => onSection("slips")}>b • Slip scenarios</button><button aria-pressed={section === "portfolio"} onClick={() => onSection("portfolio")}>c • Portfolio scenarios</button><button aria-pressed={section === "entries"} onClick={() => onSection("entries")}>d • My entries scenarios</button></div></div>}
        {phase > 0 && phase < FINAL_DEMO_PHASE && <div className="sportsDemoControls__row"><span>Phase section</span><div><button aria-pressed={section === "components"} onClick={() => onSection("components")}>a • Components</button><button aria-pressed={section === "context"} onClick={() => onSection("context")}>b • In context</button></div></div>}
        {section === "context" && phase === 7 && <div className="sportsDemoControls__scenario">
          <label htmlFor="demo-x-linkage">X linkage</label>
          <select id="demo-x-linkage" value={xLinkState} onChange={(event) => onXLinkState(event.target.value as XLinkState)}>
            <option value="unlinked">Not linked</option>
            <option value="linked">Linked: @{LINKED_X_ACCOUNT.handle}</option>
          </select>
          <p>{xLinkState === "linked" ? `Your profile now uses @${LINKED_X_ACCOUNT.handle}’s X picture and identity. Disconnect is intentionally unavailable.` : "Connect X from Settings to add an X identity to your profile."}</p>
        </div>}
        {section === "context" && phase === 7 && <div className="sportsDemoControls__scenario">
          <label htmlFor="demo-push-state">Push notifications</label>
          <select id="demo-push-state" value={pushState} onChange={(event) => onPushState(event.target.value as NotificationDemoState)}>
            {(Object.keys(NOTIFICATION_DEMO_STATES) as NotificationDemoState[]).map((state) => <option key={state} value={state}>{NOTIFICATION_DEMO_STATES[state].label}</option>)}
          </select>
          <p>{NOTIFICATION_DEMO_STATES[pushState].summary}</p>
        </div>}
        {section === "context" && phase === 3 && <div className="sportsDemoControls__scenario">
          <label htmlFor="demo-phase-five-mentions">Available Mention markets</label>
          <div className="mentionMarketSlider">
            <div className="mentionMarketSlider__value"><output htmlFor="demo-phase-five-mentions">{currentPhaseFiveMentionState.label}</output><span>{currentPhaseFiveMentionState.count} available</span></div>
            <input
              id="demo-phase-five-mentions"
              type="range"
              min="0"
              max={PHASE_FIVE_MENTION_STATES.length - 1}
              step="1"
              value={phaseFiveMentionIndex}
              aria-valuetext={`${currentPhaseFiveMentionState.label}: ${currentPhaseFiveMentionState.count} available Mention markets`}
              onChange={(event) => onPhaseFiveMentionState(PHASE_FIVE_MENTION_STATES[Number(event.target.value)]?.id ?? "none")}
            />
            <div className="mentionMarketSlider__labels" aria-hidden="true">
              {PHASE_FIVE_MENTION_STATES.map((state) => <span key={state.id}>{state.label}</span>)}
            </div>
          </div>
          <p>{currentPhaseFiveMentionState.summary}</p>
        </div>}
        {section === "context" && phase === 3 && showMentionCallState && <div className="sportsDemoControls__row"><span>Earnings call</span><div>{(["scheduled", "live", "closed", "resolved"] as MentionDemoCallState[]).map((state) => <button key={state} aria-pressed={mentionCallState === state} onClick={() => onMentionCallState(state)}>{state[0].toUpperCase() + state.slice(1)}</button>)}</div></div>}
        {/* The entry rail only appears once the call is live, by which point the
            market has locked — so seeding entries needs its own control. */}
        {section === "context" && phase === 3 && showMentionCallState && mentionCallState !== "scheduled" && <div className="sportsDemoControls__row"><span>Entry</span><div>{(["none", "placed", "multiple"] as SportsDemoEntryState[]).map((state) => <button key={state} aria-pressed={mentionEntryState === state} onClick={() => onMentionEntryState(state)}>{state === "none" ? "No entry" : state === "placed" ? "Placed" : "Multiple"}</button>)}</div></div>}
        {section === "context" && phase >= 11 && showMoreMarketState && <div className="sportsDemoControls__row"><span>Market state</span><div>{(["scheduled", "resolved"] as MoreDemoMarketState[]).map((state) => <button key={state} aria-pressed={moreMarketState === state} onClick={() => onMoreMarketState(state)}>{state === "scheduled" ? "Open" : "Resolved"}</button>)}</div></div>}
        {section === "context" && phase === 1 && showContestVariants && <div className="sportsDemoControls__row"><span>Featured cards</span><div>{FEATURED_CONTEST_SETS.map(([value, label]) => <button key={value} aria-pressed={featuredContestSet === value} onClick={() => onFeaturedContestSet(value)}>{label}</button>)}</div></div>}
        {section === "context" && [4, 13].includes(phase) && <div className="sportsDemoControls__row"><span>Jersey numbers</span><div><button aria-pressed={jerseyNumbers} onClick={() => onJerseyNumbers(true)}>Show</button><button aria-pressed={!jerseyNumbers} onClick={() => onJerseyNumbers(false)}>Hide</button></div></div>}
        {section === "context" && phase === 13 && <div className="sportsDemoControls__row"><span>Alt treatment</span><div><button aria-pressed={!altTreatment} onClick={() => onAltTreatment(false)}>Current</button><button aria-pressed={altTreatment} onClick={() => onAltTreatment(true)}>Shape-aware</button></div></div>}
        {section === "context" && [3, 4, 7, 8, 10, 11].includes(phase) && <div className="sportsDemoControls__row"><span>Surface</span><div><button aria-pressed={activePage === "Markets"} onClick={() => onSurface("markets")}>Markets</button><button aria-pressed={activePage === "Portfolio"} onClick={() => onSurface("portfolio")}>Portfolio</button></div></div>}
        {section === "context" && [4, 8, 10].includes(phase) && activePage === "Markets" && !showSportsStates && <div className="sportsDemoControls__scenario">
          <strong>{phaseLeague} event states</strong>
          <p>Open a matchup to review the full {phaseLeague} scoreboard lifecycle, including league-specific live conditions, overtime, final, and operational exceptions.</p>
        </div>}
        {section === "context" && phase >= 4 && showSlipState && <div className="sportsDemoControls__scenario">
          <label htmlFor="demo-slip-state">{phaseLeague} slip state</label>
          <select id="demo-slip-state" value={slipState} onChange={(event) => onSlipState(event.target.value as SlipDemoState)}>
            {SLIP_DEMO_STATES.map((state) => <option key={state.id} value={state.id}>{state.label}</option>)}
          </select>
          <p>{SLIP_DEMO_STATES.find((state) => state.id === slipState)?.summary}</p>
        </div>}
        {section === "context" && phase >= 2 && showInviteState && <div className="sportsDemoControls__scenario">
          <label htmlFor="demo-invite-state">Invite availability</label>
          <select id="demo-invite-state" value={inviteState} onChange={(event) => onInviteState(event.target.value as InviteDemoState)}>
            <option value="has-invites">Has invites</option>
            <option value="no-invites">No invites</option>
          </select>
          <p>The badge appears only when invites are available.</p>
        </div>}
        {section === "context" && phase >= 1 && <div className="sportsDemoControls__row"><span>Experience</span><div>{(["logged-in", "logged-out"] as SportsDemoAuthState[]).map((state) => <button key={state} aria-pressed={authState === state} onClick={() => onAuthState(state)}>{state === "logged-in" ? "Logged in" : "Logged out"}</button>)}</div></div>}
        {showSportsStates && phase !== 3 && <div className="sportsDemoControls__row"><span>{phaseLeague} game</span><div>{phaseGameStates.map((state) => <button key={state.id} aria-pressed={gameState === state.id} onClick={() => onGameState(state.id)}>{state.label}</button>)}</div></div>}
        {showSportsStates && phase !== 3 && authState === "logged-in" && <div className="sportsDemoControls__row"><span>Entry</span><div>{(["none", "placed", "multiple"] as SportsDemoEntryState[]).map((state) => <button key={state} aria-pressed={entryState === state} onClick={() => onEntryState(state)}>{state === "none" ? "No entry" : state === "placed" ? "Placed" : "Multiple"}</button>)}</div></div>}
      </div>
    </aside>
  );
}

function DemoPhaseSpecimen() {
  const [expanded, setExpanded] = useState(false);

  return (
    <section className="phaseSpecimen" aria-labelledby="phase-specimen-title">
      <header><span>Phase 0 • Universal foundations</span><h1 id="phase-specimen-title">Shared system behavior and contracts</h1><p>This phase centralizes tokens, typography, responsive shell rules, focus, motion, universal controls, and the cross-vertical Slip, My entries, and Portfolio scenario contracts. Phase-specific product components still appear where they are introduced.</p></header>
      <div className="phaseSpecimen__grid">
        <article className="phaseTokenCard"><strong>Surface hierarchy</strong><div className="phaseSwatches"><i /><i /><i /><i /></div><small>Canvas • base • raised • strong</small></article>
        <article className="phaseTokenCard"><strong>Type roles</strong><h2>Steradian heading</h2><p>Inter supports dense product information and controls.</p></article>
        <article className="phaseTokenCard"><strong>Spacing and shape</strong><div className="phaseShapeRow"><i /><i /><i /></div><small>8px rhythm • controlled radii • pill controls</small></article>
        <article className="phaseTokenCard"><strong>Motion and focus</strong><button type="button" className="phaseFocusButton">Focus or hover me</button><small>Shared easing with visible keyboard focus.</small></article>
      </div>
      <PhaseLobbyHeaderFoundation />
      <PhaseTabFoundation />
      <div className="phaseSpecimen__stack">
        <div className="phasePrimitiveRow"><span>Buttons</span><button type="button" className="phaseSystemButton phaseSystemButton--primary">Primary</button><button type="button" className="phaseSystemButton phaseSystemButton--secondary">Secondary</button><button type="button" className="phaseSystemButton phaseSystemButton--disabled" disabled>Disabled</button></div>
        <div className="phasePrimitiveRow"><span>Directional action</span><button className="sectionArrowLink">View destination <LibraryIcon name="ArrowRight" /></button></div>
        <div className="phaseAccordion"><button aria-expanded={expanded} onClick={() => setExpanded((value) => !value)}><span>Accordion motion</span><img src="/assets/icons/CaretDown.svg" alt="" /></button><div className={expanded ? "phaseAccordion__body phaseAccordion__body--open" : "phaseAccordion__body"}><div><p>Content expands with controlled height, opacity, and caret rotation.</p></div></div></div>
      </div>
    </section>
  );
}

function LobbyIntro({ title, description, id, className = "" }: { title: string; description: string; id?: string; className?: string }) {
  return (
    <section className={`lobbyIntro ${className}`.trim()} aria-labelledby={id}>
      <h2 id={id}>{title}</h2>
      <p>{description}</p>
    </section>
  );
}

function PhaseLobbyHeaderFoundation() {
  const title = "Mentions";
  const description = "Predict the words and phrases that get said.";

  return (
    <section className="phaseLobbyHeaderFoundation" aria-labelledby="foundation-section-header-title">
      <header className="phaseLobbyHeaderFoundation__head">
        <div>
          <strong id="foundation-section-header-title">Section header</strong>
          <p>Every lobby title uses the same 20px type role. Intros add supporting copy; action headers pair that title with a single destination link.</p>
        </div>
        <span>Foundation</span>
      </header>
      <div className="phaseLobbyHeaderFoundation__previews">
        <article className="phaseLobbyHeaderFoundation__preview">
          <span className="phaseLobbyHeaderFoundation__label">Desktop</span>
          <LobbyIntro title={title} description={description} id="foundation-section-header-desktop" />
          <dl className="phaseLobbyHeaderFoundation__spec">
            <div><dt>Title</dt><dd>20 / 28</dd></div>
            <div><dt>Support</dt><dd>16 / 24 · 2px gap</dd></div>
            <div><dt>Content gap</dt><dd>16px</dd></div>
          </dl>
        </article>
        <article className="phaseLobbyHeaderFoundation__preview phaseLobbyHeaderFoundation__preview--mobile">
          <span className="phaseLobbyHeaderFoundation__label">Mobile • 390px</span>
          <LobbyIntro title={title} description={description} id="foundation-section-header-mobile" />
          <dl className="phaseLobbyHeaderFoundation__spec">
            <div><dt>Page gutter</dt><dd>16px</dd></div>
            <div><dt>Title</dt><dd>20 / 28 · 2px gap</dd></div>
            <div><dt>Support</dt><dd>14 / 20</dd></div>
            <div><dt>Content gap</dt><dd>16px</dd></div>
          </dl>
        </article>
        <article className="phaseLobbyHeaderFoundation__preview">
          <span className="phaseLobbyHeaderFoundation__label">Action header • Desktop</span>
          <div className="phaseLobbyHeaderFoundation__action">
            <h2>Recent winners</h2>
            <button type="button" className="sectionArrowLink">View leaderboard <LibraryIcon name="ArrowRight" /></button>
          </div>
          <dl className="phaseLobbyHeaderFoundation__spec">
            <div><dt>Title</dt><dd>20 / 28</dd></div>
            <div><dt>Action</dt><dd>14 / 20</dd></div>
            <div><dt>Content gap</dt><dd>16px</dd></div>
          </dl>
        </article>
        <article className="phaseLobbyHeaderFoundation__preview phaseLobbyHeaderFoundation__preview--mobile">
          <span className="phaseLobbyHeaderFoundation__label">Action header • Mobile • 390px</span>
          <div className="phaseLobbyHeaderFoundation__action">
            <h2>Recent winners</h2>
            <button type="button" className="sectionArrowLink">View all <LibraryIcon name="ArrowRight" /></button>
          </div>
          <dl className="phaseLobbyHeaderFoundation__spec">
            <div><dt>Page gutter</dt><dd>16px</dd></div>
            <div><dt>Title</dt><dd>20 / 28</dd></div>
            <div><dt>Content gap</dt><dd>12px</dd></div>
          </dl>
        </article>
      </div>
    </section>
  );
}

function PhaseTabFoundation() {
  const [marketView, setMarketView] = useState<"games" | "props">("games");
  const [section, setSection] = useState<"markets" | "chat" | "info">("markets");

  const segmentedClassName = marketView === "props" ? "viewTabs viewTabs--second" : "viewTabs";

  return (
    <section className="phaseTabFoundation" aria-labelledby="foundation-tabs-title">
      <header className="phaseTabFoundation__head">
        <div>
          <strong id="foundation-tabs-title">Tabs</strong>
          <p>Tabs use one of two patterns only: a pill selector swaps sibling views, while an underline tab navigates sections. Their geometry, type, state, and motion are shared product foundations.</p>
        </div>
        <span>Foundation</span>
      </header>
      <div className="phaseTabFoundation__previews">
        <article className="phaseTabFoundation__preview">
          <span className="phaseTabFoundation__label">Segmented selector • Desktop</span>
          <div className={segmentedClassName} role="tablist" aria-label="Foundation sports market view">
            <button type="button" role="tab" aria-selected={marketView === "games"} className={marketView === "games" ? "viewTab viewTab--active" : "viewTab"} onClick={() => setMarketView("games")}>Games</button>
            <button type="button" role="tab" aria-selected={marketView === "props"} className={marketView === "props" ? "viewTab viewTab--active" : "viewTab"} onClick={() => setMarketView("props")}>Player props</button>
          </div>
          <dl className="phaseTabFoundation__spec">
            <div><dt>Track</dt><dd>4px inset</dd></div>
            <div><dt>Tab</dt><dd>36px tall</dd></div>
            <div><dt>Type</dt><dd>14 / 20</dd></div>
          </dl>
        </article>
        <article className="phaseTabFoundation__preview phaseTabFoundation__preview--mobile">
          <span className="phaseTabFoundation__label">Segmented selector • Mobile • 390px</span>
          <div className={segmentedClassName} role="tablist" aria-label="Foundation sports market view mobile">
            <button type="button" role="tab" aria-selected={marketView === "games"} className={marketView === "games" ? "viewTab viewTab--active" : "viewTab"} onClick={() => setMarketView("games")}>Games</button>
            <button type="button" role="tab" aria-selected={marketView === "props"} className={marketView === "props" ? "viewTab viewTab--active" : "viewTab"} onClick={() => setMarketView("props")}>Player props</button>
          </div>
          <dl className="phaseTabFoundation__spec">
            <div><dt>Width</dt><dd>Full row</dd></div>
            <div><dt>Touch target</dt><dd>44px</dd></div>
            <div><dt>Type</dt><dd>14 / 20</dd></div>
            <div><dt>Content gap</dt><dd>12px</dd></div>
          </dl>
        </article>
        <article className="phaseTabFoundation__preview">
          <span className="phaseTabFoundation__label">Section navigation • Desktop</span>
          <div className="phaseTabFoundation__underline" role="tablist" aria-label="Foundation event sections">
            {(["markets", "chat", "info"] as const).map((item) => <button key={item} type="button" role="tab" aria-selected={section === item} className={section === item ? "phaseTabFoundation__underlineTab phaseTabFoundation__underlineTab--active" : "phaseTabFoundation__underlineTab"} onClick={() => setSection(item)}>{item === "markets" ? "Markets & props" : item === "chat" ? "Chat" : "Info"}</button>)}
          </div>
          <dl className="phaseTabFoundation__spec">
            <div><dt>Tab</dt><dd>52px tall</dd></div>
            <div><dt>Indicator</dt><dd>2px</dd></div>
            <div><dt>Type</dt><dd>14 / 20</dd></div>
          </dl>
        </article>
        <article className="phaseTabFoundation__preview phaseTabFoundation__preview--mobile">
          <span className="phaseTabFoundation__label">Section navigation • Mobile • 390px</span>
          <div className="phaseTabFoundation__underline phaseTabFoundation__underline--mobile" role="tablist" aria-label="Foundation event sections mobile">
            {(["markets", "chat", "info"] as const).map((item) => <button key={item} type="button" role="tab" aria-selected={section === item} className={section === item ? "phaseTabFoundation__underlineTab phaseTabFoundation__underlineTab--active" : "phaseTabFoundation__underlineTab"} onClick={() => setSection(item)}>{item === "markets" ? "Markets & props" : item === "chat" ? "Chat" : "Info"}</button>)}
          </div>
          <dl className="phaseTabFoundation__spec">
            <div><dt>Width</dt><dd>Full row</dd></div>
            <div><dt>Tab</dt><dd>48px tall</dd></div>
            <div><dt>Indicator</dt><dd>2px</dd></div>
            <div><dt>Content gap</dt><dd>12px</dd></div>
          </dl>
        </article>
      </div>
    </section>
  );
}

function SportsScoreboardSpecimen({ game, state, onStateChange }: { game: Game; state?: SportsDemoGameState; onStateChange?: (state: SportsDemoGameState) => void }) {
  const [localGameState, setLocalGameState] = useState<SportsDemoGameState>("pregame");
  const [presentation, setPresentation] = useState<"expanded" | "collapsed">("expanded");
  const gameState = state ?? localGameState;
  const setGameState = onStateChange ?? setLocalGameState;
  const demoScores = useDemoGameScores(game, gameState);
  return (
    <div className="phaseActualComponent">
      <div className="phaseStateTabs" role="tablist" aria-label="Scoreboard state">
        {sportsDemoStatesForLeague(game.league).map((state) => (
          <button key={state.id} type="button" role="tab" aria-selected={gameState === state.id} onClick={() => setGameState(state.id)}>
            {state.label}
          </button>
        ))}
      </div>
      <div className="phaseStateTabs" role="group" aria-label="Scoreboard presentation">
        <button type="button" aria-pressed={presentation === "expanded"} onClick={() => setPresentation("expanded")}>Expanded</button>
        <button type="button" aria-pressed={presentation === "collapsed"} onClick={() => setPresentation("collapsed")}>Collapsed</button>
      </div>
      <header key={gameState} className={`matchupDetailHero phaseScoreboardSpecimen phaseScoreboardSpecimen--${presentation} tabPanelMotion`} style={{ "--home-tint": game.home.color, "--away-tint": game.away.color, "--home-glow": game.home.chartColor, "--away-glow": game.away.chartColor } as CSSProperties}>
        <SportsScoreboard game={game} gameState={gameState} scores={demoScores} />
        {presentation === "expanded" && !sportsStateHidesProbability(gameState) && <SportsProbabilityChart game={game} gameState={gameState} scores={demoScores} />}
      </header>
    </div>
  );
}

function SportsGameCardSpecimen({ game, reviewState }: { game: Game; reviewState?: string }) {
  const [localState, setLocalState] = useState<"default" | "selected" | "suspended">("default");
  const state = reviewState === "selected" || reviewState === "suspended" || reviewState === "default" ? reviewState : localState;
  const [selections, setSelections] = useState<Selection[]>(() => reviewState === "selected" ? game.selections.slice(0, 1) : []);
  const toggleSelection = (selection: Selection) => setSelections((current) => nextSportsSelection(current, selection));
  const chooseState = (next: typeof localState) => { setLocalState(next); setSelections(next === "selected" ? game.selections.slice(0, 1) : []); };
  // Suspension is a property of the market, not of the caller: MarketButton locks
  // on selection.suspended and treats lockedReason as the message for a market
  // that is already locked. The specimen suspends the fixture so it exercises the
  // product's own locked path rather than passing a reason nothing reads.
  const specimenGame = state === "suspended"
    ? { ...game, selections: game.selections.map((selection) => ({ ...selection, suspended: true })) }
    : game;
  return <div className="phaseActualComponent phaseActualComponent--page"><div className="phaseStateTabs" role="tablist" aria-label="Market selector state">{(["default", "selected", "suspended"] as const).map((item) => <button key={item} type="button" role="tab" aria-selected={state === item} onClick={() => chooseState(item)}>{item}</button>)}</div><GameCard game={specimenGame} slip={selections} onSelect={toggleSelection} lockedReason={(selection) => selection.suspended ? "Market temporarily unavailable" : ""} onOpenGame={() => {}} /></div>;
}

function SportsPropSpecimen({ game, reviewState }: { game: Game; reviewState?: string }) {
  const [localState, setLocalState] = useState<"default" | "selected" | "suspended">("default");
  const state = reviewState === "selected" || reviewState === "suspended" || reviewState === "default" ? reviewState : localState;
  const [selections, setSelections] = useState<Selection[]>(() => reviewState === "selected" && game.props[0]
    ? [propMilestones(game.props[0])[0]].filter(Boolean) as Selection[]
    : []);
  const selection = game.props[0];
  if (!selection) return null;
  const toggleSelection = (next: Selection) => setSelections((current) => nextSportsSelection(current, next));
  const chooseState = (next: typeof localState) => { setLocalState(next); setSelections(next === "selected" ? [propMilestones(selection)[0]] : []); };
  // Same contract as the market card: the milestones lock on their own suspended
  // flag, which propMilestones inherits from the prop it expands.
  const specimenSelection = state === "suspended" ? { ...selection, suspended: true } : selection;
  return <div className="phaseActualComponent phaseActualComponent--page"><div className="phaseStateTabs" role="tablist" aria-label="Player prop state">{(["default", "selected", "suspended"] as const).map((item) => <button key={item} type="button" role="tab" aria-selected={state === item} onClick={() => chooseState(item)}>{item}</button>)}</div><PropMilestoneRow selection={specimenSelection} selections={selections} reasonFor={(milestone) => milestone.suspended ? "Market temporarily unavailable" : ""} onSelect={toggleSelection} /></div>;
}

function SportsLineupsSpecimen({ game, reviewState }: { game: Game; reviewState?: string }) {
  const [localConfirmed, setLocalConfirmed] = useState(false);
  const confirmed = reviewState === "confirmed" ? true : reviewState === "projected" ? false : localConfirmed;
  return <div className="phaseActualComponent phaseActualComponent--event-main"><div className="phaseStateTabs" role="tablist" aria-label="Lineup state">{([false, true] as const).map((item) => <button key={String(item)} type="button" role="tab" aria-selected={confirmed === item} onClick={() => setLocalConfirmed(item)}>{item ? "Confirmed" : "Projected"}</button>)}</div><LineupsAndInjuries game={game} confirmed={confirmed} /></div>;
}

// The component review must use the exact same replacement rules as the live
// slip. Keeping this reducer at module scope lets the app and specimens share
// it without a second, simplified interpretation of market conflicts.
function nextSportsSelection(current: Selection[], selection: Selection): Selection[] {
  if (selection.suspended) return current;
  if (current.some((item) => item.id === selection.id)) return current.filter((item) => item.id !== selection.id);
  const milestoneToReplace = current.find(
    (item) =>
      item.gameId === selection.gameId &&
      item.group === selection.group &&
      item.detail === selection.detail &&
      selection.blockedWith?.includes(item.id),
  );
  if (milestoneToReplace) return current.map((item) => item.id === milestoneToReplace.id ? selection : item);
  const blocked = current.find(
    (item) =>
      item.gameId === selection.gameId &&
      (item.group === selection.group || item.blockedWith?.includes(selection.id) || selection.blockedWith?.includes(item.id)),
  );
  if (blocked) return current.map((item) => item.id === blocked.id ? selection : item);
  return [...current, selection];
}

// Kept for non-Phase-3 callers that only need the same-game either-or behavior.
function toggleEitherOr(current: Selection[], selection: Selection) {
  return nextSportsSelection(current, selection);
}

/* The no-combos variant has no prebuilt to seed a selection from, and
   `prebuilts[0]?.legIds.map(...)` short-circuits the whole chain to undefined
   rather than to an empty array. The `as Selection[]` cast then waved that
   straight into state, where CompactMatchupCard called .some on it and threw.
   Optional chaining guards the property, not the expression it starts. */
const comboLegs = (prebuilt?: Prebuilt) => (prebuilt?.legIds ?? []).map((id) => BY_ID.get(id)).filter(Boolean) as Selection[];

function SportsHeroBlockSpecimen({ league, reviewState }: { league: LeagueId; reviewState?: string }) {
  const [variant, setVariant] = useState<"full" | "no-combos" | "one-game">(() => {
    if (typeof window === "undefined") return "full";
    const requested = new URLSearchParams(window.location.search).get("heroVariant");
    return requested === "no-combos" || requested === "one-game" ? requested : "full";
  });
  const leagueGames = gamesByStart(GAMES.filter((game) => game.league === league));
  const prebuilts = variant === "no-combos" ? [] : PREBUILTS[league];
  // No entry-state tabs: the block's only consumer of `selected` is the matchup
  // rail's moneyline buttons, and the featured combo's legs are never among them
  // (different fixture), so a Combo-added tab changed nothing on screen. Adding
  // the combo from the card itself is the real interaction and still works.
  const [selected, setSelected] = useState<Selection[]>([]);
  const games = variant === "one-game" ? leagueGames.slice(0, 1) : leagueGames;
  const toggleSelection = (selection: Selection) => setSelected((current) => nextSportsSelection(current, selection));
  return (
    <div className="phaseActualComponent phaseActualComponent--page">
      <div className="phaseStateTabs" role="tablist" aria-label="Hero block variant">
        {([
          ["full", "Combo + matchups"],
          ["no-combos", "No combo"],
          ["one-game", "1 matchup"],
        ] as const).map(([value, label]) => <button key={value} type="button" role="tab" aria-selected={variant === value} onClick={() => setVariant(value)}>{label}</button>)}
      </div>
      <SportsHeroBlock key={variant} games={games} prebuilts={prebuilts} selected={selected} reasonFor={() => ""} onSelect={toggleSelection} onAddPrebuilt={(prebuilt) => setSelected(comboLegs(prebuilt))} onOpenGame={() => {}} />
    </div>
  );
}

function SportsMatchupStatsSpecimen({ game, reviewState }: { game: Game; reviewState?: string }) {
  const [localState, setLocalState] = useState<"closed" | "open">("open");
  const state = reviewState === "open" || reviewState === "closed" ? reviewState : localState;
  return <div className={`phaseActualComponent phaseActualComponent--compact${reviewState ? " phaseActualComponent--statsReview" : ""}`}><div className="phaseStateTabs" role="tablist" aria-label="Matchup stats state">{(["closed", "open"] as const).map((value) => <button key={value} type="button" role="tab" aria-selected={state === value} onClick={() => setLocalState(value)}>{value === "open" ? "Open" : "Closed"}</button>)}</div><MatchupFormStats key={state} game={game} variant="detail" defaultOpen={state === "open"} reviewPreview={Boolean(reviewState)} /></div>;
}

function SportsCompactMatchupSpecimen({ game, reviewState }: { game: Game; reviewState?: string }) {
  const [localState, setLocalState] = useState<"default" | "selected">("default");
  const state = reviewState === "selected" || reviewState === "default" ? reviewState : localState;
  const [selected, setSelected] = useState<Selection[]>(() => reviewState === "selected" ? game.selections.slice(0, 1) : []);
  const toggleSelection = (selection: Selection) => setSelected((current) => nextSportsSelection(current, selection));
  const chooseState = (next: "default" | "selected") => {
    setLocalState(next);
    setSelected(next === "selected" ? game.selections.slice(0, 1) : []);
  };
  return <div className="phaseActualComponent phaseActualComponent--compact-matchup"><div className="phaseStateTabs" role="tablist" aria-label="Compact matchup state">{(["default", "selected"] as const).map((value) => <button key={value} type="button" role="tab" aria-selected={state === value} onClick={() => chooseState(value)}>{value === "selected" ? "Selected" : "Default"}</button>)}</div><div className="compactGameList"><CompactMatchupCard game={game} selected={selected} reasonFor={() => ""} onSelect={toggleSelection} onOpen={() => {}} /></div></div>;
}

function SportsPropSpotlightSpecimen({ game, reviewState }: { game: Game; reviewState?: string }) {
  const [localExpanded, setLocalExpanded] = useState(true);
  const expanded = reviewState === "collapsed" ? false : reviewState === "expanded" ? true : localExpanded;
  const [selected, setSelected] = useState<Selection[]>([]);
  const toggleSelection = (selection: Selection) => setSelected((current) => nextSportsSelection(current, selection));
  return (
    <div className="phaseActualComponent phaseActualComponent--page">
      <div className="phaseStateTabs" role="tablist" aria-label="Spotlight state">
        {([true, false] as const).map((value) => <button key={String(value)} type="button" role="tab" aria-selected={expanded === value} onClick={() => setLocalExpanded(value)}>{value ? "Expanded" : "Collapsed"}</button>)}
      </div>
      <PropSpotlightCard game={game} selections={selected} reasonFor={() => ""} onSelect={toggleSelection} onOpenGame={() => {}} expanded={expanded} onExpand={() => setLocalExpanded((value) => !value)} />
    </div>
  );
}

function SportsHotStreaksSpecimen({ league }: { league: LeagueId }) {
  const [selected, setSelected] = useState<Selection[]>([]);
  const toggleSelection = (selection: Selection) => setSelected((current) => nextSportsSelection(current, selection));
  return <div className="phaseActualComponent phaseActualComponent--page"><PlayerHotStreaks games={GAMES.filter((game) => game.league === league)} slip={selected} reasonFor={() => ""} onSelect={toggleSelection} onViewAll={() => {}} /></div>;
}

function SportsPopularPlayersSpecimen({ league }: { league: LeagueId }) {
  const [selected, setSelected] = useState<Selection[]>([]);
  const toggleSelection = (selection: Selection) => setSelected((current) => nextSportsSelection(current, selection));
  return <div className="phaseActualComponent phaseActualComponent--page"><PopularPlayers games={GAMES.filter((game) => game.league === league)} slip={selected} reasonFor={() => ""} onSelect={toggleSelection} onViewAll={() => {}} surface="markets" /></div>;
}

function SportsAltLinesSpecimen({ game, reviewState }: { game: Game; reviewState?: string }) {
  const model = altLinesModelFor(game);
  const [localState, setLocalState] = useState<"default" | "alternate" | "selected">("default");
  const state = reviewState === "alternate" || reviewState === "selected" || reviewState === "default" ? reviewState : localState;
  const [spreadIndex, setSpreadIndex] = useState(() => reviewState === "alternate" ? 3 : 2);
  const [totalIndex, setTotalIndex] = useState(2);
  const [selected, setSelected] = useState<Selection[]>(() => reviewState === "selected" ? model.altSpreadSelectionsAt(2).slice(0, 1) : []);
  const selectedFor = (selection: Selection) => selected.some((item) => item.id === selection.id);
  const toggleSelection = (selection: Selection) => setSelected((current) => nextSportsSelection(current, selection));
  const chooseState = (next: "default" | "alternate" | "selected") => {
    setLocalState(next);
    setSpreadIndex(next === "alternate" ? 3 : 2);
    setTotalIndex(2);
    setSelected(next === "selected" ? model.altSpreadSelectionsAt(2).slice(0, 1) : []);
  };
  return (
    <div className="phaseActualComponent phaseActualComponent--event-main">
      <div className="phaseStateTabs" role="tablist" aria-label="Alternate lines state">{(["default", "alternate", "selected"] as const).map((value) => <button key={value} type="button" role="tab" aria-selected={state === value} onClick={() => chooseState(value)}>{value === "alternate" ? "Alternate line" : value === "selected" ? "Selected" : "Default"}</button>)}</div>
      <div className="altLinesPanel">
        <AltLineEditor label="Spread" values={model.spreadLines} activeIndex={spreadIndex} onChange={setSpreadIndex} formatValue={model.formatLine} selections={model.altSpreadSelectionsAt(spreadIndex)} selectedFor={selectedFor} reasonFor={() => ""} onSelect={toggleSelection} />
        <AltLineEditor label="Total" values={model.totalLines} activeIndex={totalIndex} onChange={setTotalIndex} formatValue={(line) => line.toFixed(1)} selections={model.altTotalSelectionsAt(totalIndex)} selectedFor={selectedFor} reasonFor={() => ""} onSelect={toggleSelection} />
      </div>
    </div>
  );
}

function SportsSlipSpecimen({ game, providerStates = false, variant = "panel" }: { game: Game; providerStates?: boolean; variant?: "panel" | "drawer" }) {
  const moneylineSelections = game.selections.filter((selection) => selection.group === "moneyline");
  const readySelections = [moneylineSelections[0], game.selections.find((selection) => selection.group === "total")].filter(Boolean) as Selection[];
  const conflictingSelections = moneylineSelections.slice(0, 2);
  const initialSelections = providerStates ? readySelections : moneylineSelections.slice(0, 1);
  const [selections, setSelections] = useState<Selection[]>(initialSelections);
  const [stake, setStake] = useState(10);
  const [specimenState, setSpecimenState] = useState<SlipSpecimenState>("normal");
  const demoState = SLIP_DEMO_STATES.some((state) => state.id === specimenState) ? specimenState as SlipDemoState : "normal";
  const chooseState = (next: SlipSpecimenState) => {
    setSpecimenState(next);
    setSelections(next === "empty" ? [] : next === "cannot-combine" ? conflictingSelections : initialSelections);
    setStake(next === "zero-stake" ? 0 : 10);
  };
  const multiplier = multiplierFor(selections);
  const slip = (
    <Slip
      selections={selections}
      game={game}
      stake={stake}
      setStake={setStake}
      onRemove={(id) => setSelections((current) => current.filter((selection) => selection.id !== id))}
      onClear={() => chooseState("empty")}
      multiplier={multiplier}
      payout={stake * multiplier}
      submitted={specimenState === "success"}
      authState={specimenState === "logged-out" ? "logged-out" : "logged-in"}
      demoState={demoState}
      onAuth={() => {}}
      onSubmit={() => setSpecimenState("success")}
      floating={variant === "drawer"}
      forceSubmitting={specimenState === "submitting"}
    />
  );
  return (
    <div className={variant === "drawer" ? "phaseActualComponent phaseActualComponent--slipDrawer" : "phaseActualComponent phaseActualComponent--slip"}>
      {providerStates && <div className="phaseStateTabs" role="tablist" aria-label="Slip state">
        {SLIP_SPECIMEN_STATES.map((state) => <button key={state.id} type="button" role="tab" aria-selected={specimenState === state.id} onClick={() => chooseState(state.id)}>{state.label}</button>)}
      </div>}
      {/* The drawer variant reuses the product's own drawer wrapper and minimize
          control, so its floating surface and header caret are the real ones; the
          specimen only unpins the fixed positioning so it can sit in a card. */}
      {variant === "drawer" ? (
        <div className="desktopEntryDrawer" aria-label="Slip">
          <button type="button" className="desktopEntryClose" aria-label="Minimize slip"><LibraryIcon name="CaretDown" /></button>
          {slip}
        </div>
      ) : slip}
    </div>
  );
}

/* The slip's provider messages catalogued as one family. Copy is representative:
   the live slip names the affected leg. Every message is one line: the title
   carries the rule, the body carries the fix, and nothing restates what the leg
   list above it already shows. */
const SLIP_NOTICE_SPECIMENS: Array<{ id: string; tone: SlipNoticeTone; title: string; body: string; trigger: string }> = [
  { id: "one-game", tone: "warning", title: "One game per combo", body: "Remove picks until they’re all from the same game.", trigger: "Picks span more than one fixture. The count is left out: the leg list already groups by game." },
  { id: "cannot-combine", tone: "warning", title: "These picks can’t be combined", body: "Keep one and remove the rest.", trigger: "Picks in the same market conflict. Phrased for any number of them - three mutually exclusive picks need two gone, not one. Each is ringed in the leg list, which is why the message names none." },
  { id: "separate-slips", tone: "warning", title: "These picks need separate slips", body: "Start a separate slip to keep your current picks.", trigger: "The incoming pick belongs to a different market domain. Preserve the current draft and offer the incoming pick in a separate slip." },
  { id: "price-unavailable", tone: "warning", title: "Price unavailable", body: "We couldn’t price this combo. Try again shortly.", trigger: "The provider returned no price for the combo." },
  { id: "suspended", tone: "warning", title: "Market suspended", body: "There’s a pick in this slip you can’t submit while its market is suspended.", trigger: "One pick's market is suspended. The copy neither promises nor rules out a reopen." },
  { id: "price-changed", tone: "warning", title: "Your price changed", body: "Accept the new multiplier to submit.", trigger: "The multiplier moved before submission. A warning like the rest: the primary button reads Accept new price and will not submit until it is pressed. Accepting clears the message entirely - the button and the payout row carry the result." },
];

function SportsSlipWarningsSpecimen() {
  return (
    <div className="phaseActualComponent phaseActualComponent--notices">
      <div className="noticeCatalogue">
        {SLIP_NOTICE_SPECIMENS.map((notice) => (
          <div className="noticeCatalogue__row" key={notice.id}>
            <SlipProviderNotice tone={notice.tone} title={notice.title} body={notice.body} />
            <p className="noticeCatalogue__trigger">{notice.trigger}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function SportsSlipVariantsSpecimen({ game, reviewState, reviewPicks, mobilePreview = false, focused = false }: { game: Game; reviewState?: string; reviewPicks?: string; mobilePreview?: boolean; focused?: boolean }) {
  const moneylineSelections = game.selections.filter((selection) => selection.group === "moneyline");
  const conflictingSelections = moneylineSelections.slice(0, 2);
  /* Combo size is what stresses this component - the leg list grows, the panel
     starts scrolling, the launcher badge and payout widen - so the specimen can
     be built at any size rather than only the two-pick default.

     The pool is built by walking the game's markets and props and skipping
     anything that clashes with what is already in it, using each selection's own
     blockedWith rather than a proxy for it. One prop per player is a display
     convention in the lobby list, not a legality rule - two different stats on
     the same player combine fine - so filtering on it capped the pool at eight. */
  const comboPool = useMemo(() => {
    const chosen: Selection[] = [];
    const candidates = [
      ...["moneyline", "spread", "total"].map((group) => game.selections.find((selection) => selection.group === group)),
      ...game.props,
    ].filter(Boolean) as Selection[];
    for (const candidate of candidates) {
      if (chosen.length === 9) break;
      const clashes = chosen.some((picked) => picked.blockedWith?.includes(candidate.id) || candidate.blockedWith?.includes(picked.id));
      if (!clashes) chosen.push(candidate);
    }
    return chosen;
  }, [game]);
  const maxPicks = Math.min(9, comboPool.length);
  /* Keep the incompatible moneyline pair at the front, then fill out the
     specimen with otherwise-valid legs. This lets the error state exercise the
     same long-slip geometry as a normal 3–9 pick combo, while retaining a real
     reason it cannot submit. */
  const cannotCombinePool = [
    ...conflictingSelections,
    ...comboPool.filter((selection) => !conflictingSelections.some((conflict) => conflict.id === selection.id)),
  ];
  const [pickCount, setPickCount] = useState(1);
  const readySelections = comboPool.slice(0, Math.min(pickCount, maxPicks));
  const [selections, setSelections] = useState<Selection[]>(readySelections);
  const [stake, setStake] = useState(10);
  const [localSpecimenState, setLocalSpecimenState] = useState<SlipSpecimenState>("normal");
  const specimenState = SLIP_SPECIMEN_STATES.some((state) => state.id === reviewState) ? reviewState as SlipSpecimenState : localSpecimenState;
  const [drawerExpanded, setDrawerExpanded] = useState(true);
  const [mobileExpanded, setMobileExpanded] = useState(false);
  const demoState = SLIP_DEMO_STATES.some((state) => state.id === specimenState) ? specimenState as SlipDemoState : "normal";
  const chooseState = (next: SlipSpecimenState) => {
    const nextPickCount = next === "cannot-combine" ? Math.max(2, pickCount) : pickCount;
    if (nextPickCount !== pickCount) setPickCount(nextPickCount);
    setLocalSpecimenState(next);
    setSelections(next === "empty" ? [] : next === "cannot-combine" ? cannotCombinePool.slice(0, nextPickCount) : comboPool.slice(0, nextPickCount));
    setStake(next === "zero-stake" ? 0 : 10);
  };
  /* Resizing keeps a conflict in place when that is the chosen state, so the
     size rail can review an incompatible combo at any available leg count. */
  const choosePickCount = (next: number) => {
    setPickCount(next);
    const keepConflict = specimenState === "cannot-combine" && next >= 2;
    setSelections(keepConflict ? cannotCombinePool.slice(0, next) : comboPool.slice(0, next));
    if (specimenState === "cannot-combine" && !keepConflict) setLocalSpecimenState("normal");
    if (specimenState === "empty") setLocalSpecimenState("normal");
  };
  /* Derived, not pushed into state, because the review bar drives this from
     outside the frame and two owners of one selection set can only disagree.

     It also repairs the states the review bar could not previously reach.
     chooseState carries the side effects - empty clears the slip, the
     conflicting pair swaps the set, zero stake zeroes the amount - and a state
     arriving as a prop never ran it, so Empty rendered two picks in the phone
     frame and No stake rendered $10. Deriving them here is the same rule for
     both paths. */
  const reviewPickCount = Number(reviewPicks);
  const reviewDriven = SLIP_SPECIMEN_STATES.some((state) => state.id === reviewState);
  const minimumReviewPicks = specimenState === "cannot-combine" ? 2 : 1;
  const reviewSizedPickCount = Number.isInteger(reviewPickCount) && reviewPickCount >= minimumReviewPicks
    ? Math.min(Math.max(reviewPickCount, minimumReviewPicks), maxPicks)
    : pickCount;
  const sizedSelections = Number.isInteger(reviewPickCount) && reviewPickCount >= minimumReviewPicks
    ? comboPool.slice(0, reviewSizedPickCount)
    : selections;
  const shownSelections = !reviewDriven ? selections
    : specimenState === "empty" ? []
    : specimenState === "cannot-combine" ? cannotCombinePool.slice(0, reviewSizedPickCount)
    : sizedSelections;
  const shownStake = reviewDriven && specimenState === "zero-stake" ? 0 : stake;
  const baseMultiplier = multiplierFor(shownSelections);
  const shownMultiplier = specimenState === "price-changed"
    ? Math.max(1, Math.round(baseMultiplier * 0.94 * 100) / 100)
    : baseMultiplier;
  const pickCountOptions = SLIP_PICK_COUNT_OPTIONS;
  // A submission has already begun, so it cannot collapse back into a launcher
  // that hides the in-flight status. Every mobile submitting surface stays open
  // until that state resolves.
  const mobileSheetExpanded = mobileExpanded || specimenState === "submitting";
  const renderSlip = (floating = false) => {
    return <Slip selections={shownSelections} game={game} stake={shownStake} setStake={setStake} onRemove={(id) => setSelections(shownSelections.filter((selection) => selection.id !== id))} onClear={() => chooseState("empty")} multiplier={shownMultiplier} payout={shownStake * shownMultiplier} submitted={specimenState === "success"} authState={specimenState === "logged-out" ? "logged-out" : "logged-in"} demoState={demoState} onAuth={() => {}} onSubmit={() => setLocalSpecimenState("success")} floating={floating} forceSubmitting={specimenState === "submitting"} />;
  };
  if (focused && mobilePreview) return <div className="slipScenarioMobileStage slipScenarioFocusedRenderer">
    {mobileSheetExpanded ? <div className="phaseMentionSlipSpecimen__sheet mobileSheet" role="dialog" aria-label="Sports slip"><MobileSheetHandle onDismiss={() => setMobileExpanded(false)} />{renderSlip()}</div> : <button type="button" className="mobileSlipBar mobileSlipBar--ready phaseMobileSlipBar" aria-label="Open sports slip" aria-expanded="false" onClick={() => setMobileExpanded(true)}><span className="mobileSlipCount"><SlipCountTicker count={shownSelections.length} /></span><span><strong>{shownSelections.length === 1 ? "Pick" : "Picks"}</strong><small>{shownSelections.length ? `$${shownStake} pays $${(shownStake * shownMultiplier).toFixed(2)}` : "Add a selection to begin"}</small></span><LibraryIcon name="CaretDown" className="mobileSlipArrow" rotate={180} /></button>}
  </div>;
  if (focused) return <div className="phaseActualComponent phaseActualComponent--slip slipScenarioFocusedRenderer">{renderSlip()}</div>;
  return (
    <div className="phaseSlipComparison">
      <div className="slipScenarioControlGroup slipScenarioControlGroup--state">
        <span className="phaseStateControlGroup__label">Scenario state</span>
        <div className="phaseStateTabs" role="tablist" aria-label="Slip state">
          {SLIP_SPECIMEN_STATES.map((state) => <button key={state.id} type="button" role="tab" aria-selected={specimenState === state.id} onClick={() => chooseState(state.id)}>{state.label}</button>)}
        </div>
      </div>
      <div className="phaseStateControlGroup">
        <span className="phaseStateControlGroup__label">Leg count</span>
        <div className="phaseStateTabs" role="tablist" aria-label="Leg count">
          {pickCountOptions.map((item) => (
            <button key={item.key} type="button" role="tab" aria-selected={shownSelections.length === Number(item.key)} onClick={() => item.key === "0" ? chooseState("empty") : choosePickCount(Number(item.key))}>{item.label}</button>
          ))}
        </div>
      </div>
      <div className={mobilePreview ? "phaseSlipVariants phaseSlipVariants--mobileReview" : "phaseSlipVariants"}>
        <section className="phaseSlipEmbedded"><h3>{mobilePreview ? "Mobile floating bar" : <><span className="phaseSlipDesktopLabel">Embedded panel</span><span className="phaseSlipMobileLabel">Mobile floating bar</span></>}</h3>
          {!mobilePreview && <div className="phaseActualComponent phaseActualComponent--slip phaseSlipDesktopOnly">{renderSlip()}</div>}
          <div className={mobilePreview ? "phaseActualComponent phaseActualComponent--slip phaseSlipMobileOnly phaseSlipMobileOnly--review" : "phaseActualComponent phaseActualComponent--slip phaseSlipMobileOnly"}>
            {mobileSheetExpanded ? (
              <div className="phaseMobileSlipLayer sheetLayer" role="presentation">
                {specimenState !== "submitting" && <button type="button" className="sheetScrim" aria-label="Close slip" onClick={() => setMobileExpanded(false)} />}
                <div className="phaseMobileSlipSheet mobileSheet" role="dialog" aria-modal="true" aria-label="Slip">
                  <div className="sheetHandle" />
                  {renderSlip()}
                </div>
              </div>
            ) : (
              <button type="button" className={`mobileSlipBar mobileSlipBar--ready phaseMobileSlipBar${specimenState === "price-changed" ? " mobileSlipBar--priceChanged" : ""}${specimenState === "repricing" ? " mobileSlipBar--repricing" : ""}`} aria-label="Open slip" aria-expanded="false" aria-busy={specimenState === "repricing"} onClick={() => setMobileExpanded(true)}>
                <span className="mobileSlipCount"><SlipCountTicker count={shownSelections.length} /></span>
                {specimenState === "repricing"
                  ? <span className="mobileSlipRepricing"><strong><i aria-hidden="true" />Checking price</strong><small>Updating your combo</small></span>
                  : <span><strong>{shownSelections.length ? (shownSelections.length === 1 ? "Pick" : "Picks") : "No picks"}</strong><small>{shownSelections.length ? `$${shownStake} pays $${(shownStake * shownMultiplier).toFixed(2)}` : "Add a selection to begin"}</small></span>}
                <LibraryIcon name="CaretDown" className="mobileSlipArrow" rotate={180} />
                {specimenState === "price-changed" && <span className="srOnly" role="status" aria-live="polite">Price changed. Open the slip to accept the updated price.</span>}
                {specimenState === "repricing" && <span className="srOnly" role="status" aria-live="polite">Checking the updated combo price.</span>}
              </button>
            )}
          </div>
        </section>
        {!mobilePreview && <section className="phaseSlipFloating"><h3>Floating drawer overlay</h3><div className="phaseActualComponent phaseActualComponent--slipDrawer">{drawerExpanded ? <div className="desktopEntryDrawer" aria-label="Slip"><button type="button" className="desktopEntryClose" aria-label="Minimize slip" aria-expanded="true" onClick={() => setDrawerExpanded(false)}><LibraryIcon name="CaretDown" /></button>{renderSlip(true)}</div> : <button type="button" className="slipLauncher phaseSlipLauncher" aria-label={`Open slip, ${selections.length} ${selections.length === 1 ? "pick" : "picks"}`} aria-expanded="false" onClick={() => setDrawerExpanded(true)}><span className="slipLauncher__badge"><SlipCountTicker count={selections.length} /></span><span className="slipLauncher__copy"><span>{selections.length === 1 ? "Pick" : "Picks"}</span><strong>{formatMultiplier(multiplierFor(selections))}</strong></span></button>}</div></section>}
      </div>
    </div>
  );
}

/* The event page has no pregame variant of this panel to document: before
   kickoff the aside holds the slip, and the entries panel only takes the column
   once the game is running. Pregame entries live in the portfolio, which is
   where that state is catalogued. */
/* Every market settles and reads differently, so one of them is not a stand-in
   for the others: a moneyline or a spread takes the box score and has no rail to
   run, a total takes both, a player prop takes only the rail. A combo is a
   bundle of markets and so has no market of its own. */
const ENTRY_SHAPES = [
  { key: "moneyline", label: "Moneyline" },
  { key: "spread", label: "Spread" },
  { key: "total", label: "Total" },
  { key: "prop", label: "Player prop" },
  { key: "combo", label: "Combo" },
] as const;

/* The same two lists as plain objects, so the mobile review bar can drive them
   through useSpecimenUrlState without the specimen and the toolbar keeping two
   different spellings of the same set. */
const ENTRY_SHAPE_OPTIONS = ENTRY_SHAPES.map((item) => ({ key: item.key as string, label: item.label }));
const ENTRY_COUNT_OPTIONS = [{ key: "single", label: "1 entry" }, { key: "multiple", label: "Multiple entries" }];

function SportsEntryStateSpecimen({ game, reviewState }: { game: Game; reviewState?: string }) {
  const [localState, setLocalState] = useState<"live" | SettledEntryOutcome>("live");
  const [shapeState, setShape] = useSpecimenUrlState("entryMarket", ENTRY_SHAPE_OPTIONS);
  const [countState, setEntryCount] = useSpecimenUrlState("entryCount", ENTRY_COUNT_OPTIONS);
  const shape = shapeState.key as (typeof ENTRY_SHAPES)[number]["key"];
  const entryCount = countState.key;
  const combo = shape === "combo";
  const requested = reviewState === "won" || reviewState === "lost" || reviewState === "void" || reviewState === "partial" || reviewState === "live" ? reviewState : localState;
  /* Recalculated is a combo outcome: it is what is left when one pick of several
     voids. A single with a voided pick is simply void, so the state cannot be
     reached from here and the tab goes with it. */
  const state = !combo && requested === "partial" ? "void" : requested;
  const pick = (group: string) => game.selections.filter((selection) => selection.group === group).slice(0, 1);
  /* The prop has to be one the fixture can actually run: a prop whose stat has
     no pattern to read gets no rail, and because a prop earns no box score
     either, the card would be a title over a bare label - which documents
     nothing. Falls back to the first prop so the tab is never empty. */
  const railProp = game.props.find((item) => !item.suspended && liveSelectionProgress(item, game)) ?? game.props[0];
  const selections = combo
    ? [...pick("moneyline"), ...game.props.slice(0, 2)]
    : shape === "prop" ? [railProp].filter(Boolean)
    : pick(shape);
  const multiplier = multiplierFor(selections);
  const outcome = state === "live" ? undefined : state;
  const entries = sportsEntriesFor(game, { selections, stake: 10, multiplier, payout: 10 * multiplier }, outcome, entryCount === "multiple");
  return (
    <div className="phaseActualComponent phaseActualComponent--entry">
      <div className="phaseStateTabs" role="tablist" aria-label="Entry market">
        {ENTRY_SHAPE_OPTIONS.map((item) => <button key={item.key} type="button" role="tab" aria-selected={shape === item.key} onClick={() => setShape(item)}>{item.label}</button>)}
      </div>
      <div className="phaseStateTabs" role="tablist" aria-label="Entry lifecycle state">
        {(["live", "won", "lost", "void", "partial"] as const).filter((item) => combo || item !== "partial").map((item) => <button key={item} type="button" role="tab" aria-selected={state === item} onClick={() => setLocalState(item)}>{item === "live" ? "Live" : item}</button>)}
      </div>
      <div className="phaseStateTabs phaseEntryCountTabs" role="tablist" aria-label="Number of entries">
        {ENTRY_COUNT_OPTIONS.map((item) => <button key={item.key} type="button" role="tab" aria-selected={entryCount === item.key} onClick={() => setEntryCount(item)}>{item.label}</button>)}
      </div>
      {/* Both counts render the shipping panel. The single case used to render
          SportsLiveEntry/SportsSettledEntry, which the event page stopped using
          when the entries panel replaced them - so the card documented a
          component that no longer existed in the product. One entry is the same
          panel holding one card. */}
      <SportsEntriesPanel game={game} entries={entryCount === "multiple" ? entries : entries.slice(0, 1)} />
    </div>
  );
}

// The portfolio ships as a standalone prototype that the in-context page loads
// in a frame, so these specimens frame the same document rather than redrawing
// its cards in React. A hand-built copy is a second implementation that can only
// drift, and it did: it still described roster contests as prop parlays and knew
// nothing of the market entries that make up most of the phase-3 portfolio.
type PortfolioReviewViewport = "desktop" | "responsive" | "mobile";

const PORTFOLIO_VIEWPORT_OPTIONS: { key: PortfolioReviewViewport; label: string }[] = [
  { key: "desktop", label: "Desktop" },
  { key: "responsive", label: "Responsive · 768px" },
  { key: "mobile", label: "Mobile · 390px" },
];

function PortfolioSpecimenFrame({ specimen, label, mobile = false, reviewViewport, comboSize, legCount, phase = 3 }: { specimen: string; label: string; mobile?: boolean; reviewViewport?: PortfolioReviewViewport; comboSize?: number; legCount?: number; phase?: number }) {
  const [height, setHeight] = useState(220);
  const frameRef = useRef<HTMLIFrameElement>(null);
  // The mobile catalogue is itself rendered in an iframe. Its URL is already
  // mobile, but the nested portfolio frame needs the flag again so it does not
  // fall back to its desktop-width document while the review is mounted.
  const isMobileReview = reviewViewport
    ? reviewViewport === "mobile"
    : typeof window !== "undefined" && (
      mobile || new URLSearchParams(window.location.search).get("viewport") === "mobile"
    );
  const frameViewport = reviewViewport ?? (mobile ? "mobile" : null);
  /* The sheet's own document is sized by the height it reports back, so a `vh`
     cap inside it would be circular - it would measure the frame it is asking
     for. The phone frame's height is only knowable out here, so the 92vh the
     real bottom sheet takes is resolved here and passed in. */
  const sheetMax = typeof window !== "undefined" && isMobileReview ? Math.round(window.innerHeight * 0.92) : 0;
  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.source !== frameRef.current?.contentWindow) return;
      const data = event.data as { type?: string; height?: number };
      if (data?.type === "portfolio-specimen-height" && data.height) setHeight(data.height);
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);
  return (
    <iframe
      ref={frameRef}
      className={frameViewport ? `portfolioSpecimenFrame portfolioSpecimenFrame--${frameViewport}` : "portfolioSpecimenFrame"}
      style={{ height }}
      src={`/portfolio/index.html?embed&phase=${phase}&specimen=${encodeURIComponent(specimen)}${isMobileReview ? `&viewport=mobile&sheetMax=${sheetMax}` : reviewViewport ? `&viewport=${reviewViewport}` : ""}${comboSize ? `&comboSize=${comboSize}` : ""}${legCount ? `&legCount=${legCount}` : ""}`}
      title={label}
    />
  );
}

// The mobile review viewport re-mounts the whole components page inside a
// 390px frame built from the current URL. URL-backed review controls preserve
// a copied review link; each specimen also keeps its own state controls visible
// in the frame so desktop and mobile documentation expose the same states.
function useSpecimenUrlState<T extends { key: string }>(param: string, states: T[], aliases: Record<string, string> = {}) {
  const [state, setState] = useState(() => {
    if (typeof window === "undefined") return states[0];
    const rawRequested = new URLSearchParams(window.location.search).get(param);
    const requested = rawRequested ? aliases[rawRequested] ?? rawRequested : null;
    return states.find((item) => item.key === requested) ?? states[0];
  });
  const select = (next: T) => {
    setState(next);
    if (typeof window === "undefined") return;
    const url = new URL(window.location.href);
    url.searchParams.set(param, next.key);
    window.history.replaceState({}, "", url.toString());
  };
  return [state, select] as const;
}

function usePortfolioPickCountUrlState<T extends { key: string }>(param: string, states: T[], defaultKey: string, legacyParam?: string) {
  const [state, setState] = useState(() => {
    const fallback = states.find((item) => item.key === defaultKey) ?? states[0];
    if (typeof window === "undefined") return fallback;
    const params = new URLSearchParams(window.location.search);
    const requested = params.get(param) ?? (legacyParam ? params.get(legacyParam) : null);
    return states.find((item) => item.key === requested) ?? fallback;
  });
  const select = (next: T) => {
    setState(next);
    if (typeof window === "undefined") return;
    const url = new URL(window.location.href);
    url.searchParams.set(param, next.key);
    if (legacyParam) url.searchParams.delete(legacyParam);
    window.history.replaceState({}, "", url.toString());
  };
  return [state, select] as const;
}

type ScenarioDomainTabOption = { key: string; label: string };

function ScenarioDomainTabs<T extends ScenarioDomainTabOption>({ ariaLabel, options, value, onChange, tabIdPrefix, panelId, className = "" }: {
  ariaLabel: string;
  options: T[];
  value: T;
  onChange: (next: T) => void;
  tabIdPrefix: string;
  panelId: string | ((item: T) => string);
  className?: string;
}) {
  const tabIdFor = (item: T) => `${tabIdPrefix}-tab-${item.key}`;
  const panelIdFor = (item: T) => typeof panelId === "function" ? panelId(item) : panelId;
  const onKeyDown = (event: ReactKeyboardEvent<HTMLButtonElement>, index: number) => {
    let nextIndex = index;
    if (event.key === "ArrowRight") nextIndex = (index + 1) % options.length;
    else if (event.key === "ArrowLeft") nextIndex = (index - 1 + options.length) % options.length;
    else if (event.key === "Home") nextIndex = 0;
    else if (event.key === "End") nextIndex = options.length - 1;
    else return;
    event.preventDefault();
    const next = options[nextIndex];
    onChange(next);
    if (typeof window !== "undefined") window.requestAnimationFrame(() => {
      const nextTab = document.getElementById(tabIdFor(next));
      nextTab?.focus({ preventScroll: true });
      const tablist = nextTab?.parentElement;
      if (!nextTab || !tablist) return;
      const left = nextTab.offsetLeft;
      const right = left + nextTab.offsetWidth;
      if (left < tablist.scrollLeft) tablist.scrollLeft = left;
      else if (right > tablist.scrollLeft + tablist.clientWidth) tablist.scrollLeft = right - tablist.clientWidth;
    });
  };
  return <div className={`phaseStateTabs scenarioDomainTabs${className ? ` ${className}` : ""}`} role="tablist" aria-label={ariaLabel}>{options.map((item, index) => <button key={item.key} type="button" id={tabIdFor(item)} role="tab" aria-selected={value.key === item.key} aria-controls={panelIdFor(item)} tabIndex={value.key === item.key ? 0 : -1} onClick={() => onChange(item)} onKeyDown={(event) => onKeyDown(event, index)}>{item.label}</button>)}</div>;
}

type ScenarioDomainOption<Key extends string = string> = { key: Key; label: string; note: string };
type EntriesDocumentationOption = ScenarioDomainOption & { controlLabel?: string };

type EntriesDomainKey = "sports" | "mentions" | "crypto" | "culture";
type EntriesDomainOption = EntriesDocumentationOption & { key: EntriesDomainKey };

const ENTRIES_DOMAIN_OPTIONS: EntriesDomainOption[] = [
  { key: "sports", label: "Sports", note: "Core markets, event props, player props, and combos each show the evidence appropriate to that market." },
  { key: "mentions", label: "Mentions", note: "Yes/No is the submitted prediction; Mentioned/Not mentioned is the factual phrase result." },
  { key: "crypto", label: "Crypto", note: "Single-asset and complete three-asset entries retain their direction inside one or multiple timed windows." },
  { key: "culture", label: "Culture", note: "Binary and independently resolving multi-outcome entries retain their Yes/No selections and official factual results." },
];

const ENTRIES_VIEWPORT_OPTIONS: EntriesDocumentationOption[] = [
  { key: "both", label: "Desktop + mobile", note: "Review both product contexts against the same fixture and result." },
  { key: "desktop", label: "Desktop only", note: "The event-page rail that replaces the slip once entries can be tracked." },
  { key: "mobile", label: "Mobile only", note: "The phone treatment used in the event activity flow or My entries tab." },
];

const ENTRIES_COUNT_OPTIONS: EntriesDocumentationOption[] = [
  { key: "1", label: "1 entry", note: "No maximum." },
  { key: "none", label: "No entries", note: "Documents whether the product omits the destination or renders a deliberate empty state." },
];

const ENTRIES_COUNT_URL_ALIASES: Record<string, string> = { single: "1", multiple: "2" };
const ENTRIES_SPORTS_COUNT_URL_ALIASES: Record<string, string> = { ...ENTRIES_COUNT_URL_ALIASES, multiple: "4" };

function entriesCountNumber(count: string) {
  const parsed = Number.parseInt(count, 10);
  return Number.isSafeInteger(parsed) ? Math.max(1, parsed) : 1;
}

function entriesCountOption(count: string): EntriesDocumentationOption {
  if (count === "none") return ENTRIES_COUNT_OPTIONS[1];
  const value = entriesCountNumber(count);
  return {
    key: String(value),
    label: `${value} ${value === 1 ? "entry" : "entries"}`,
    note: "No maximum.",
  };
}

function useEntriesCountUrlState(param: string, aliases: Record<string, string> = {}) {
  const [state, setState] = useState<EntriesDocumentationOption>(() => {
    if (typeof window === "undefined") return ENTRIES_COUNT_OPTIONS[0];
    const rawRequested = new URLSearchParams(window.location.search).get(param);
    const requested = rawRequested ? aliases[rawRequested] ?? rawRequested : "1";
    return entriesCountOption(requested);
  });
  const select = (next: EntriesDocumentationOption) => {
    setState(next);
    if (typeof window === "undefined") return;
    const url = new URL(window.location.href);
    url.searchParams.set(param, next.key);
    window.history.replaceState({}, "", url.toString());
  };
  return [state, select] as const;
}

const ENTRIES_SPORTS_TYPES: EntriesDocumentationOption[] = [
  { key: "moneyline", label: "Moneyline / Winner", note: "A core result market. The event score is its evidence, so it has no numerical progress rail." },
  { key: "spread", label: "Spread / Puck line", note: "A margin market. The selection folds into the card header and settles from the official score." },
  { key: "total-over", label: "Game total · Over", note: "Tracks the live combined score toward the selected Over line." },
  { key: "total-under", label: "Game total · Under", note: "Tracks how much remains before the selected Under line is exceeded." },
  { key: "game-prop", label: "Game prop", note: "An event-level proposition, demonstrated with a measurable first-half total." },
  { key: "player-prop", label: "Player prop", note: "A named player and statistic with live and settled numerical evidence." },
  { key: "combo", label: "Multi-pick combo", note: "One entry containing core markets and props, with a result for every leg." },
];

const ENTRIES_SPORTS_STATES: EntriesDocumentationOption[] = [
  { key: "live", label: "Live · picks in play", controlLabel: "Live", note: "No final entry result. Measurable picks show current value and distance to the line." },
  { key: "won", label: "Won · all picks hit", controlLabel: "Won", note: "Every pick resolves as a hit and the returned payout becomes the primary financial result." },
  { key: "lost", label: "Lost · pick missed", controlLabel: "Lost", note: "The missed pick is visible beneath the Lost entry result; the return is zero." },
  { key: "void", label: "Voided · stake returned", controlLabel: "Voided", note: "Every affected pick is void and the original stake is returned." },
  { key: "partial", label: "1 pick voided · recalculated", controlLabel: "Recalculated", note: "Combo only. Valid picks keep their results while one voided pick is removed from the payout." },
];

const ENTRIES_SPORTS_LEG_COUNTS: EntriesDocumentationOption[] = Array.from({ length: 9 }, (_, index) => {
  const count = index + 1;
  return {
    key: String(count),
    label: `${count} ${count === 1 ? "leg" : "legs"}`,
    note: count === 1 ? "One pick in this entry." : `${count} picks in one combo. Nine legs is the maximum per entry.`,
  };
});

function entriesSportsLegNumber(value: string) {
  const parsed = Number.parseInt(value, 10);
  return Number.isInteger(parsed) ? Math.min(9, Math.max(1, parsed)) : 1;
}

const ENTRIES_MENTIONS_SIDES: EntriesDocumentationOption[] = [
  { key: "yes", label: "Yes", note: "Predict that the selected phrase will be mentioned." },
  { key: "no", label: "No", note: "Predict that the selected phrase will not be mentioned." },
];

const ENTRIES_MENTIONS_LEG_COUNTS: EntriesDocumentationOption[] = Array.from({ length: 9 }, (_, index) => {
  const count = index + 1;
  return {
    key: String(count),
    label: `${count} ${count === 1 ? "leg" : "legs"}`,
    note: count === 1
      ? "One phrase prediction. Choose its submitted Yes or No side."
      : `${count} phrase predictions in one multi-term entry; every phrase keeps its own submitted side.`,
  };
});

function entriesMentionLegNumber(value: string) {
  const parsed = Number.parseInt(value, 10);
  return Number.isInteger(parsed) ? Math.min(9, Math.max(1, parsed)) : 1;
}

const ENTRIES_MENTIONS_STATES: EntriesDocumentationOption[] = [
  { key: "live", label: "Live · listening", controlLabel: "Live", note: "The call is underway. Phrase legs remain In play until the transcript supplies evidence." },
  { key: "pending", label: "Closed · results pending", controlLabel: "Pending", note: "The call ended. Clear phrase facts remain visible; one ambiguous phrase is Under review, so the entry stays Pending." },
  { key: "won", label: "Won · prediction matched", controlLabel: "Won", note: "The entry wins because every Yes/No prediction matches its Mentioned/Not mentioned fact." },
  { key: "lost", label: "Lost · prediction missed", controlLabel: "Lost", note: "At least one Yes/No prediction differs from the phrase's factual result." },
];

const ENTRIES_CRYPTO_TYPES: EntriesDocumentationOption[] = [
  { key: "single-single", label: "Single asset · 1 window", note: "One Up/Down prediction for one asset in one timed price window." },
  { key: "single-multiple", label: "Single asset · Multiple windows", note: "The same asset carries an independent direction and result in each timed window." },
  { key: "multi-single", label: "BTC + ETH + SOL · 1 window", note: "The valid multi-asset entry contains all three assets in one window." },
  { key: "multi-multiple", label: "BTC + ETH + SOL · Multiple windows", note: "Every window contains a complete three-asset set; directions and results stay grouped by time." },
];

const ENTRIES_CRYPTO_STATES: EntriesDocumentationOption[] = [
  { key: "in-play", label: "In play · live/upcoming", controlLabel: "In play", note: "The active window carries a live indicator and later windows remain upcoming." },
  { key: "settling", label: "Settling · price verification", controlLabel: "Settling", note: "Closed directions are frozen while the reference close is verified." },
  { key: "won", label: "Won · all directions correct", controlLabel: "Won", note: "Every resolved window is correct and the card promotes the final payout." },
  { key: "lost", label: "Lost · direction wrong", controlLabel: "Lost", note: "At least one resolved direction is wrong; the affected window and asset chip identify why." },
  { key: "early-loss", label: "Lost early · later windows continue", controlLabel: "Lost early", note: "A wrong resolved direction decides the entry while later windows remain visible for the record." },
  { key: "data-gap", label: "Data gap · result unknown", controlLabel: "Data gap", note: "Exceptional provider state. The row remains unresolved and is never relabelled Won or Lost." },
];

const ENTRIES_CULTURE_TYPES: EntriesDocumentationOption[] = [
  { key: "binary", label: "Binary market", note: "One Yes/No prediction tied to one declared real-world outcome." },
  { key: "multi-outcome", label: "Multi-outcome market", note: "Several independently resolving outcomes from the same culture event, each retaining its own Yes/No side." },
];

const ENTRIES_CULTURE_STATES: EntriesDocumentationOption[] = [
  { key: "active", label: "Active · market open", controlLabel: "Active", note: "The outcome is unresolved. The submitted side remains visible and each selected outcome is labelled Open." },
  { key: "won", label: "Won · predictions matched", controlLabel: "Won", note: "Every selected Yes/No side matches the official factual result." },
  { key: "lost", label: "Lost · prediction missed", controlLabel: "Lost", note: "At least one selected side differs from the official factual result; every outcome fact remains visible." },
];

const ENTRIES_COVERAGE_MATRIX = [
  { domain: "Sports", domainKey: "sports", market: "Moneyline / Winner", type: "moneyline", target: "entries-scenarios", evidence: "Official score and winner", results: "In play · Hit · Miss · Void", desktop: "Event rail", mobile: "My entries tab" },
  { domain: "Sports", domainKey: "sports", market: "Spread / Puck line", type: "spread", target: "entries-scenarios", evidence: "Official score and margin", results: "In play · Hit · Miss · Void", desktop: "Event rail", mobile: "My entries tab" },
  { domain: "Sports", domainKey: "sports", market: "Game total · Over", type: "total-over", target: "entries-scenarios", evidence: "Live/final combined score rail", results: "In play · Hit · Miss · Void", desktop: "Event rail", mobile: "My entries tab" },
  { domain: "Sports", domainKey: "sports", market: "Game total · Under", type: "total-under", target: "entries-scenarios", evidence: "Live/final combined score rail", results: "In play · Hit · Miss · Void", desktop: "Event rail", mobile: "My entries tab" },
  { domain: "Sports", domainKey: "sports", market: "Game prop", type: "game-prop", target: "entries-scenarios", evidence: "Event metric when measurable", results: "In play · Hit · Miss · Void", desktop: "Event rail", mobile: "My entries tab" },
  { domain: "Sports", domainKey: "sports", market: "Player prop", type: "player-prop", target: "entries-scenarios", evidence: "Player-stat progress rail", results: "In play · Hit · Miss · Void", desktop: "Event rail", mobile: "My entries tab" },
  { domain: "Sports", domainKey: "sports", market: "Multi-pick combo", type: "combo", target: "entries-scenarios", evidence: "Per-pick marks and rails", results: "All hit · Mixed hit/miss · Partial/full void", desktop: "Event rail", mobile: "My entries tab" },
  { domain: "Mentions", domainKey: "mentions", market: "Single term · Yes", type: "single-yes", target: "entries-scenarios", evidence: "Mentioned / Not mentioned / Under review", results: "Live · Pending · Won · Lost", desktop: "Activity rail", mobile: "Activity flow" },
  { domain: "Mentions", domainKey: "mentions", market: "Single term · No", type: "single-no", target: "entries-scenarios", evidence: "Mentioned / Not mentioned / Under review", results: "Live · Pending · Won · Lost", desktop: "Activity rail", mobile: "Activity flow" },
  { domain: "Mentions", domainKey: "mentions", market: "Multi-term combo", type: "combo", target: "entries-scenarios", evidence: "Known facts plus phrase-specific review", results: "All match · Mixed match/miss · Pending", desktop: "Activity rail", mobile: "Activity flow" },
  { domain: "Crypto", domainKey: "crypto", market: "Single asset · 1 window", type: "single-single", target: "entries-scenarios", evidence: "Open/close direction by window", results: "Live · Upcoming · Correct · Wrong · Settling", desktop: "Market panel", mobile: "My entries tab" },
  { domain: "Crypto", domainKey: "crypto", market: "Single asset · Multiple windows", type: "single-multiple", target: "entries-scenarios", evidence: "Open/close direction by window", results: "Live · Upcoming · Correct · Wrong · Settling", desktop: "Market panel", mobile: "My entries tab" },
  { domain: "Crypto", domainKey: "crypto", market: "BTC + ETH + SOL · 1 window", type: "multi-single", target: "entries-scenarios", evidence: "Per-asset direction inside each window", results: "All correct · Mixed correct/wrong · Settling", desktop: "Market panel", mobile: "My entries tab" },
  { domain: "Crypto", domainKey: "crypto", market: "BTC + ETH + SOL · Multiple windows", type: "multi-multiple", target: "entries-scenarios", evidence: "Per-asset direction inside each window", results: "All correct · Mixed correct/wrong · Early loss", desktop: "Market panel", mobile: "My entries tab" },
  { domain: "Culture", domainKey: "culture", market: "Binary market", type: "binary", target: "entries-scenarios", evidence: "Declared source and one factual Yes/No outcome", results: "Active/Open · Won/Lost · Resolved Yes/No", desktop: "Event rail", mobile: "Event flow" },
  { domain: "Culture", domainKey: "culture", market: "Multi-outcome market", type: "multi-outcome", target: "entries-scenarios", evidence: "One independent factual Yes/No result per selected outcome", results: "Active/Open · Won/Lost · Resolved Yes/No", desktop: "Event rail", mobile: "Event flow" },
] as const;

function EntriesScenarioSelect({ label, options, value, onChange }: { label: string; options: EntriesDocumentationOption[]; value: EntriesDocumentationOption; onChange: (next: EntriesDocumentationOption) => void }) {
  return <label className="entriesScenarioControl"><span>{label}</span><select value={value.key} onChange={(event) => onChange(options.find((item) => item.key === event.target.value) ?? options[0])}>{options.map((item) => <option key={item.key} value={item.key}>{item.label}</option>)}</select><small>{value.note}</small></label>;
}

function EntriesScenarioToggle({ id, label, options, value, onChange }: { id: string; label: string; options: EntriesDocumentationOption[]; value: EntriesDocumentationOption; onChange: (next: EntriesDocumentationOption) => void }) {
  const labelId = `${id}-label`;
  const noteId = `${id}-note`;
  return <div className="entriesScenarioControl entriesScenarioToggleControl">
    <span id={labelId}>{label}</span>
    <div className="entriesScenarioToggle" role="group" aria-labelledby={labelId} aria-describedby={noteId} data-option-count={options.length}>
      {options.map((item) => <button key={item.key} type="button" aria-label={item.label} aria-pressed={value.key === item.key} title={item.label} onClick={() => onChange(item)}>{item.controlLabel ?? item.label}</button>)}
    </div>
    <small id={noteId}>{value.note}</small>
  </div>;
}

function SportsEntryLegCountControl({ id, value, onChange }: { id: string; value: EntriesDocumentationOption; onChange: (next: EntriesDocumentationOption) => void }) {
  const count = entriesSportsLegNumber(value.key);
  const noteId = `${id}-note`;
  const selectLegCount = (nextCount: number) => {
    const next = ENTRIES_SPORTS_LEG_COUNTS.find((item) => item.key === String(nextCount));
    if (next) onChange(next);
  };
  return <div className="entriesScenarioControl entriesCountControl entriesLegCountControl">
    <div className="entriesCountControl__head"><label htmlFor={id}>Leg count</label><output htmlFor={id}>{count} {count === 1 ? "leg" : "legs"}</output></div>
    <div className="entriesCountControl__range">
      <input id={id} type="range" min="1" max="9" step="1" value={count} aria-valuetext={`${count} ${count === 1 ? "leg" : "legs"}, 9 maximum`} aria-describedby={noteId} onChange={(event) => selectLegCount(Number(event.target.value))} />
      <div className="entriesCountControl__ticks" aria-hidden="true">{ENTRIES_SPORTS_LEG_COUNTS.map((item) => <span key={item.key}>{item.key}</span>)}</div>
    </div>
    <small id={noteId}>{value.note}</small>
  </div>;
}

function MentionsEntryCompositionControl({ id, side, legCount, onSideChange, onLegCountChange }: { id: string; side: EntriesDocumentationOption; legCount: EntriesDocumentationOption; onSideChange: (next: EntriesDocumentationOption) => void; onLegCountChange: (next: EntriesDocumentationOption) => void }) {
  const count = entriesMentionLegNumber(legCount.key);
  const single = count === 1;
  const noteId = `${id}-note`;
  const sideLabelId = `${id}-side-label`;
  const selectLegCount = (nextCount: number) => {
    const next = ENTRIES_MENTIONS_LEG_COUNTS.find((item) => item.key === String(nextCount));
    if (next) onLegCountChange(next);
  };
  return <div className="entriesScenarioControl entriesCountControl entriesMentionCompositionControl">
    <div className="entriesCountControl__head"><label htmlFor={id}>Leg count</label><output htmlFor={id}>{count} {count === 1 ? "leg" : "legs"}</output></div>
    <div className="entriesCountControl__range">
      <input id={id} type="range" min="1" max="9" step="1" value={count} aria-valuetext={`${count} ${count === 1 ? "leg" : "legs"}`} aria-describedby={noteId} onChange={(event) => selectLegCount(Number(event.target.value))} />
      <div className="entriesCountControl__ticks" aria-hidden="true">{ENTRIES_MENTIONS_LEG_COUNTS.map((item) => <span key={item.key}>{item.key}</span>)}</div>
    </div>
    {single ? <div className="entriesMentionCompositionControl__side">
      <span id={sideLabelId}>Prediction side</span>
      <div className="entriesScenarioToggle" role="group" aria-labelledby={sideLabelId} data-option-count="2">
        {ENTRIES_MENTIONS_SIDES.map((item) => <button key={item.key} type="button" aria-label={item.note} aria-pressed={side.key === item.key} onClick={() => onSideChange(item)}>{item.label}</button>)}
      </div>
    </div> : <div className="entriesMentionCompositionControl__mixed"><span>Sides</span><strong>Per phrase</strong></div>}
    <small id={noteId}>{legCount.note}</small>
  </div>;
}

function EntriesCountControl({ id, value, onChange }: { id: string; value: EntriesDocumentationOption; onChange: (next: EntriesDocumentationOption) => void }) {
  const empty = value.key === "none";
  const count = entriesCountNumber(value.key);
  const noteId = `${id}-note`;
  const selectCount = (nextCount: number) => {
    if (Number.isSafeInteger(nextCount) && nextCount >= 1) onChange(entriesCountOption(String(nextCount)));
  };
  const toggleEmpty = () => {
    onChange(empty ? ENTRIES_COUNT_OPTIONS[0] : ENTRIES_COUNT_OPTIONS[1]);
  };
  return <div className={`entriesScenarioControl entriesCountControl${empty ? " entriesCountControl--empty" : ""}`}>
    <div className="entriesCountControl__head"><label htmlFor={id}>Entry count</label><output htmlFor={id}>{empty ? "No entries" : `${count} ${count === 1 ? "entry" : "entries"}`}</output></div>
    <div className="entriesCountControl__stepper">
      <button type="button" aria-label="Decrease entry count" disabled={empty || count <= 1} onClick={() => selectCount(count - 1)}>−</button>
      <input id={id} type="number" min="1" step="1" value={count} disabled={empty} inputMode="numeric" aria-valuetext={`${count} ${count === 1 ? "entry" : "entries"}, no maximum`} aria-describedby={noteId} onChange={(event) => selectCount(Number(event.target.value))} />
      <button type="button" aria-label="Increase entry count" disabled={empty} onClick={() => selectCount(count + 1)}>+</button>
    </div>
    <button type="button" className="entriesCountControl__emptyToggle" aria-pressed={empty} onClick={toggleEmpty}><span aria-hidden="true" />No entries</button>
    <small id={noteId}>{value.note}</small>
  </div>;
}

function EntriesScenarioOmitted({ domain, mobile }: { domain: EntriesDomainKey; mobile: boolean }) {
  const copy = domain === "crypto"
    ? mobile
      ? ["Empty state", "The Crypto My entries tab remains available and offers Make an entry."]
      : ["Panel omitted", "Crypto adds the desktop My entries panel only after the first submission."]
    : domain === "culture"
      ? mobile
        ? ["Panel omitted", "The Culture event flow continues without an empty My entries block when nothing has been submitted."]
        : ["Panel omitted", "The Culture event rail continues with its slip and chat without an empty entries card."]
    : mobile
      ? ["Destination omitted", `${domain === "sports" ? "Sports" : "Mentions"} does not add an empty My entries destination when there is nothing to track.`]
      : ["Panel omitted", `The ${domain === "sports" ? "sports event" : "Mention activity"} rail continues without an empty entries card.`];
  return <div className="entriesScenarioOmitted"><span>{copy[0]}</span><strong>No submitted entries</strong><p>{copy[1]}</p></div>;
}

function EntriesScenarioPair({ viewport, desktopLabel = "Desktop event rail", mobileLabel = "Mobile My entries tab", renderDesktop, renderMobile }: { viewport: string; desktopLabel?: string; mobileLabel?: string; renderDesktop: () => ReactNode; renderMobile: () => ReactNode }) {
  return <div className={`entriesScenarioPair entriesScenarioPair--${viewport}`}>
    {(viewport === "both" || viewport === "desktop") && <article className="entriesScenarioPane entriesScenarioPane--desktop"><header><span>{desktopLabel}</span><strong>Production rail treatment</strong></header><div className="entriesScenarioPane__frame entriesScenarioSurface entriesScenarioSurface--desktop">{renderDesktop()}</div></article>}
    {(viewport === "both" || viewport === "mobile") && <article className="entriesScenarioPane entriesScenarioPane--mobile"><header><span>{mobileLabel}</span><strong>390px product treatment</strong></header><div className="entriesScenarioPane__frame entriesScenarioSurface entriesScenarioSurface--mobile">{renderMobile()}</div></article>}
  </div>;
}

function sportsEntrySelectionsForDocumentation(game: Game, type: string, legCount: number): Selection[] {
  const pick = (group: string, label?: RegExp) => game.selections.find((selection) => selection.group === group && (!label || label.test(selection.label)));
  const playerProp = game.props.find((selection) => Boolean(liveSelectionProgress(selection, game))) ?? game.props[0];
  const gameProp = s("entries-doc-game-prop", game.id, game.league, "game-prop-first-half-total", game.league === "NHL" ? "Over 2.5" : "Over 24.5", game.league === "NHL" ? "First-period total goals" : "First-half total points", 1.88);
  const primary = type === "moneyline" ? pick("moneyline")
    : type === "spread" || type === "combo" ? pick("spread")
      : type === "total-over" ? pick("total", /^Over/i)
        : type === "total-under" ? pick("total", /^Under/i)
          : type === "game-prop" ? gameProp
            : playerProp;
  const normalizedLegCount = entriesSportsLegNumber(String(legCount));
  if (normalizedLegCount === 1) return [primary].filter(Boolean) as Selection[];
  const secondaryCore = type === "total-over" || type === "total-under" ? pick("spread") : pick("total", /^Under/i);
  const documentationProps = [
    ...game.props,
    s("entries-doc-burrow-touchdowns", game.id, game.league, "Burrow pass TDs", "Over 1.5", "Joe Burrow passing touchdowns", 1.72, "CIN"),
    s("entries-doc-lamar-passing", game.id, game.league, "Lamar pass yards", "Over 229.5", "Lamar Jackson passing yards", 1.85, "BAL"),
    s("entries-doc-andrews-receptions", game.id, game.league, "Andrews receptions", "Over 4.5", "Mark Andrews receptions", 1.8, "BAL"),
  ];
  const uniqueSelections = [primary, secondaryCore, gameProp, ...documentationProps].filter((selection): selection is Selection => Boolean(selection)).filter((selection, index, selections) => selections.findIndex((item) => item.id === selection.id) === index);
  return uniqueSelections.slice(0, normalizedLegCount);
}

function SportsEntriesScenarioSpecimen({ type, legCount, state, count, mobile }: { type: string; legCount: number; state: string; count: string; mobile: boolean }) {
  if (count === "none") return <EntriesScenarioOmitted domain="sports" mobile={mobile} />;
  const game = GAMES.find((item) => item.id === "bal-cin") ?? GAMES.find((item) => item.league === "NFL") ?? GAMES[0];
  const selections = sportsEntrySelectionsForDocumentation(game, type, legCount);
  const multiplier = multiplierFor(selections);
  const normalizedState: "live" | SettledEntryOutcome = state === "won" || state === "lost" || state === "void" || state === "partial" ? state : "live";
  const outcome = normalizedState === "live" ? undefined : normalizedState;
  const submittedCount = entriesCountNumber(count);
  const placedLabels = ["Placed before kickoff", "Placed this morning", "Placed yesterday", "Placed Friday"];
  const entries: SportsEntry[] = Array.from({ length: submittedCount }, (_, index) => {
    const stake = [10, 25, 5, 15][index % 4];
    return {
      id: `entries-doc-sports-${type}-${index + 1}`,
      selections,
      stake,
      multiplier,
      payout: stake * multiplier,
      placed: placedLabels[index % placedLabels.length],
      outcome,
    };
  });
  return <SportsEntriesPanel game={game} entries={entries} />;
}

function mentionEntryForDocumentation(market: DetailMarket, side: TradeSide, legCount: number, state: string, id: string, offset = 0): MarketEntry {
  const settled = state === "won" || state === "lost";
  const pending = state === "pending";
  const shouldWin = state === "won";
  const contracts = market.contracts;
  const contractWithResult = (side: TradeSide, resultMatches: boolean, start: number) => contracts.find((contract, index) => index >= start && ((mentionSettledSide(contract) === side) === resultMatches))
    ?? contracts.find((contract) => (mentionSettledSide(contract) === side) === resultMatches)
    ?? contracts[0];
  let selections: TradeSelection[];
  if (legCount === 1) {
    const contract = settled ? contractWithResult(side, shouldWin, offset) : contracts[offset % contracts.length];
    selections = [{ marketId: market.id, contractId: contract.id, side }];
  } else {
    const selectedContracts = Array.from({ length: Math.min(legCount, contracts.length) }, (_, index) => contracts[(offset + index) % contracts.length]);
    selections = selectedContracts.map((contract, index) => {
      const result = mentionSettledSide(contract);
      const matches = !settled || shouldWin || index < selectedContracts.length - 1;
      const liveSide: TradeSide = index % 2 === 0 ? side : side === "yes" ? "no" : "yes";
      const pendingSide = index < selectedContracts.length - 1 ? result : liveSide;
      return { marketId: market.id, contractId: contract.id, side: settled ? (matches ? result : result === "yes" ? "no" : "yes") : pending ? pendingSide : liveSide };
    });
  }
  const mentionPhraseResults = pending
    ? Object.fromEntries(selections.map((selection, index) => {
      const contract = contracts.find((item) => item.id === selection.contractId);
      const result: MentionPhraseResult = index === selections.length - 1 ? "Under review" : contract ? mentionPhraseFact(contract) : "Pending certification";
      return [selection.contractId, result];
    }))
    : undefined;
  return { id: `${market.id}-${id}`, marketId: market.id, category: "Mention", selections, stake: legCount > 1 ? 10 : 25, mentionPhraseResults };
}

function MentionsEntriesScenarioSpecimen({ side, legCount, state, count, mobile }: { side: TradeSide; legCount: number; state: string; count: string; mobile: boolean }) {
  if (count === "none") return <EntriesScenarioOmitted domain="mentions" mobile={mobile} />;
  const source = DETAIL_MARKETS.find((item) => item.id === "earnings-datadog-terms") ?? DETAIL_MARKETS.find((item) => item.category === "Mention")!;
  const lifecycle: MarketLifecycle = state === "pending" ? "closed" : state === "won" || state === "lost" ? "resolved" : "live";
  const documentationContracts: BinaryContract[] = [
    ...source.contracts,
    { id: "ddog-cloud-security", label: "Cloud security", chance: 58, yes: 1.72, no: 2.38, volume: "$6K" },
    { id: "ddog-enterprise", label: "Enterprise", chance: 55, yes: 1.82, no: 2.22, volume: "$5K" },
    { id: "ddog-ai-agents", label: "AI agents", chance: 52, yes: 1.92, no: 2.08, volume: "$5K" },
  ].slice(0, 9);
  const market: DetailMarket = { ...source, lifecycle, contracts: documentationContracts };
  const entries = Array.from({ length: entriesCountNumber(count) }, (_, index) => mentionEntryForDocumentation(market, side, legCount, state, `entry-${index + 1}`, index % Math.max(1, market.contracts.length)));
  return <MentionEntriesPanel market={market} entries={entries} />;
}

function cultureEntryForDocumentation(market: DetailMarket, state: string, id: string, offset = 0): MarketEntry {
  const contractCount = market.id === "more-awards-winners" ? Math.min(3, market.contracts.length) : 1;
  const contracts = Array.from({ length: contractCount }, (_, index) => market.contracts[(offset + index) % market.contracts.length]);
  const settled = state === "won" || state === "lost";
  const selections = contracts.map((contract, index) => {
    const officialSide = marketSettledSide(contract);
    const matches = !settled || state === "won" || index < contracts.length - 1;
    return { marketId: market.id, contractId: contract.id, side: matches ? officialSide : officialSide === "yes" ? "no" : "yes" } as TradeSelection;
  });
  return { id: `${market.id}-${id}`, marketId: market.id, category: "More", selections, stake: market.id === "more-awards-winners" ? 10 : 20 };
}

function CultureEntriesScenarioSpecimen({ type, state, count, mobile }: { type: string; state: string; count: string; mobile: boolean }) {
  if (count === "none") return <EntriesScenarioOmitted domain="culture" mobile={mobile} />;
  const marketId = type === "multi-outcome" ? "more-awards-winners" : "more-bieber-baby";
  const source = DETAIL_MARKETS.find((item) => item.id === marketId)!;
  const lifecycle: MarketLifecycle = state === "active" ? "scheduled" : "resolved";
  const market: DetailMarket = { ...source, lifecycle };
  const entries = Array.from({ length: entriesCountNumber(count) }, (_, index) => cultureEntryForDocumentation(market, state, `entry-${index + 1}`, index % Math.max(1, market.contracts.length)));
  return <MarketEntriesPanel market={market} entries={entries} />;
}

type CryptoDocumentationWindow = { startMin: number; label: string; picks: Record<string, "up" | "down"> };
type CryptoDocumentationEntry = { id: string; placedAt: number; placedAtMin: number; intervalMin: number; stake: number; useBonus: boolean; legCount: number; multiplier: number; payout: number; windows: CryptoDocumentationWindow[] };

function cryptoWindowsForDocumentation(type: string, offset = 0): CryptoDocumentationWindow[] {
  const start = 600 + offset * 15;
  const multiAsset = type.startsWith("multi-");
  const multipleWindows = type.endsWith("-multiple");
  const picks = multiAsset ? { btc: "up", eth: "down", sol: "up" } as const : { btc: "up" } as const;
  const timeLabel = (startMin: number) => {
    const clock = (minutes: number) => {
      const hour24 = Math.floor(minutes / 60) % 24;
      const minute = minutes % 60;
      const hour = hour24 % 12 || 12;
      return `${hour}:${String(minute).padStart(2, "0")}${hour24 >= 12 ? "pm" : "am"}`;
    };
    return `${clock(startMin)}–${clock(startMin + 5)}`;
  };
  const windows: CryptoDocumentationWindow[] = [{ startMin: start, label: timeLabel(start), picks: { ...picks } }];
  if (multipleWindows) windows.push({ startMin: start + 5, label: timeLabel(start + 5), picks: multiAsset ? { btc: "down", eth: "up", sol: "down" } : { btc: "down" } });
  return windows;
}

function cryptoEntryForDocumentation(type: string, id: string, offset = 0): CryptoDocumentationEntry {
  const windows = cryptoWindowsForDocumentation(type, offset);
  const legCount = windows.reduce((total, window) => total + Object.keys(window.picks).length, 0);
  const multiplier = Math.pow(1.5, legCount);
  return { id, placedAt: 0, placedAtMin: 597 + offset * 15, intervalMin: 5, stake: 10, useBonus: false, legCount, multiplier, payout: 10 * multiplier, windows };
}

function cryptoResolutionForDocumentation(entry: CryptoDocumentationEntry, state: string, active = true) {
  const resolutionWindows = entry.windows.map((window, index) => {
    let windowState = "resolved";
    if (state === "in-play") windowState = active && index === 0 ? "live" : "upcoming";
    if (state === "settling") windowState = index === entry.windows.length - 1 ? "settling" : "resolved";
    if (state === "early-loss") windowState = index === 0 ? "resolved" : index === 1 ? "live" : "upcoming";
    if (state === "data-gap") windowState = "unknown";
    const assetIds = Object.keys(window.picks);
    const legs = Object.fromEntries(assetIds.map((assetId, assetIndex) => {
      const wrong = (state === "lost" && index === entry.windows.length - 1 && assetIndex === 0) || (state === "early-loss" && index === 0 && assetIndex === 0);
      const result = windowState === "resolved" ? (wrong ? "wrong" : "correct") : "pending";
      return [assetId, result];
    }));
    return { startMin: window.startMin, state: windowState, legs };
  });
  const status = state === "won" ? "won" : state === "lost" || state === "early-loss" ? "lost" : state === "settling" ? "settling" : "in play";
  return { status, windows: resolutionWindows, legsCorrect: 0, legsTotal: entry.legCount, nextCloseSecs: state === "in-play" ? 180 : null };
}

function CryptoEntriesScenarioSpecimen({ type, state, count, mobile }: { type: string; state: string; count: string; mobile: boolean }) {
  if (count === "none" && !mobile) return <EntriesScenarioOmitted domain="crypto" mobile={false} />;
  const entries = count === "none" ? [] : Array.from({ length: entriesCountNumber(count) }, (_, index) => cryptoEntryForDocumentation(type, `crypto-doc-${index + 1}`, index));
  const resolutions = entries.map((entry, index) => cryptoResolutionForDocumentation(entry, state, index === 0));
  const inPlayCount = resolutions.filter((resolution) => resolution.status === "in play" || resolution.status === "settling").length;
  const liveWindowId = state === "early-loss"
    ? entries[0]?.windows[1]?.startMin ?? null
    : state === "in-play"
      ? entries[0]?.windows[0]?.startMin ?? null
      : null;
  return <CryptoEntriesList entries={entries} resolutions={resolutions} liveWindowId={liveWindowId} title={mobile ? undefined : "My entries"} badgeCount={mobile ? 0 : inPlayCount} bare={mobile} onStartPredicting={mobile && count === "none" ? () => {} : undefined} />;
}

function SharedEntriesScenarioDocumentation() {
  const [domain, setDomain] = useSpecimenUrlState("entriesDomain", ENTRIES_DOMAIN_OPTIONS);
  const [viewport, setViewport] = useSpecimenUrlState("entriesViewport", ENTRIES_VIEWPORT_OPTIONS);
  const [sportsType, setSportsType] = useSpecimenUrlState("entriesSportsType", ENTRIES_SPORTS_TYPES);
  const [sportsLegCount, setSportsLegCount] = useSpecimenUrlState("entriesSportsLegs", ENTRIES_SPORTS_LEG_COUNTS);
  const [sportsState, setSportsState] = useSpecimenUrlState("entriesSportsState", ENTRIES_SPORTS_STATES);
  const [sportsCount, setSportsCount] = useEntriesCountUrlState("entriesSportsCount", ENTRIES_SPORTS_COUNT_URL_ALIASES);
  const [mentionsSide, setMentionsSide] = useSpecimenUrlState("entriesMentionsSide", ENTRIES_MENTIONS_SIDES);
  const [mentionsLegCount, setMentionsLegCount] = useSpecimenUrlState("entriesMentionsLegs", ENTRIES_MENTIONS_LEG_COUNTS);
  const [mentionsState, setMentionsState] = useSpecimenUrlState("entriesMentionsState", ENTRIES_MENTIONS_STATES);
  const [mentionsCount, setMentionsCount] = useEntriesCountUrlState("entriesMentionsCount", ENTRIES_COUNT_URL_ALIASES);
  const [cryptoType, setCryptoType] = useSpecimenUrlState("entriesCryptoType", ENTRIES_CRYPTO_TYPES);
  const [cryptoState, setCryptoState] = useSpecimenUrlState("entriesCryptoState", ENTRIES_CRYPTO_STATES);
  const [cryptoCount, setCryptoCount] = useEntriesCountUrlState("entriesCryptoCount", ENTRIES_COUNT_URL_ALIASES);
  const [cultureType, setCultureType] = useSpecimenUrlState("entriesCultureType", ENTRIES_CULTURE_TYPES);
  const [cultureState, setCultureState] = useSpecimenUrlState("entriesCultureState", ENTRIES_CULTURE_STATES);
  const [cultureCount, setCultureCount] = useEntriesCountUrlState("entriesCultureCount", ENTRIES_COUNT_URL_ALIASES);
  const shownSportsLegCount = sportsType.key === "combo" && entriesSportsLegNumber(sportsLegCount.key) === 1 ? ENTRIES_SPORTS_LEG_COUNTS[2] : sportsLegCount;
  const sportsStateOptions = entriesSportsLegNumber(shownSportsLegCount.key) > 1 ? ENTRIES_SPORTS_STATES : ENTRIES_SPORTS_STATES.filter((item) => item.key !== "partial");
  const shownSportsState = sportsStateOptions.find((item) => item.key === sportsState.key) ?? sportsStateOptions.find((item) => item.key === "void") ?? sportsStateOptions[0];
  const cryptoStateOptions = cryptoType.key.endsWith("-multiple") ? ENTRIES_CRYPTO_STATES : ENTRIES_CRYPTO_STATES.filter((item) => item.key !== "early-loss");
  const shownCryptoState = cryptoStateOptions.find((item) => item.key === cryptoState.key) ?? cryptoStateOptions.find((item) => item.key === "lost") ?? cryptoStateOptions[0];
  const mentionsCoverageType = entriesMentionLegNumber(mentionsLegCount.key) > 1 ? "combo" : `single-${mentionsSide.key}`;
  const shownViewport = viewport.key as "both" | "desktop" | "mobile";
  const selectSportsType = (next: EntriesDocumentationOption) => {
    setSportsType(next);
    if (next.key === "combo" && entriesSportsLegNumber(sportsLegCount.key) === 1) setSportsLegCount(ENTRIES_SPORTS_LEG_COUNTS[2]);
    if (next.key !== "combo" && entriesSportsLegNumber(sportsLegCount.key) > 1) setSportsLegCount(ENTRIES_SPORTS_LEG_COUNTS[0]);
  };
  const selectSportsLegCount = (next: EntriesDocumentationOption) => {
    setSportsLegCount(next);
    const nextCount = entriesSportsLegNumber(next.key);
    if (nextCount > 1 && sportsType.key !== "combo") setSportsType(ENTRIES_SPORTS_TYPES.find((item) => item.key === "combo") ?? ENTRIES_SPORTS_TYPES[0]);
    if (nextCount === 1 && sportsType.key === "combo") setSportsType(ENTRIES_SPORTS_TYPES.find((item) => item.key === "moneyline") ?? ENTRIES_SPORTS_TYPES[0]);
  };
  const openEntriesCoverageScenario = (row: (typeof ENTRIES_COVERAGE_MATRIX)[number]) => {
    const nextDomain = ENTRIES_DOMAIN_OPTIONS.find((item) => item.key === row.domainKey);
    const route = row.domainKey === "sports"
      ? { options: ENTRIES_SPORTS_TYPES, select: setSportsType, param: "entriesSportsType" }
      : row.domainKey === "crypto"
        ? { options: ENTRIES_CRYPTO_TYPES, select: setCryptoType, param: "entriesCryptoType" }
        : row.domainKey === "culture"
          ? { options: ENTRIES_CULTURE_TYPES, select: setCultureType, param: "entriesCultureType" }
          : null;
    const nextType = route?.options.find((item) => item.key === row.type);
    if (!nextDomain || (row.domainKey !== "mentions" && (!route || !nextType))) return;
    setDomain(nextDomain);
    if (row.domainKey === "mentions") {
      setMentionsSide(ENTRIES_MENTIONS_SIDES.find((item) => item.key === (row.type === "single-no" ? "no" : "yes")) ?? ENTRIES_MENTIONS_SIDES[0]);
      setMentionsLegCount(ENTRIES_MENTIONS_LEG_COUNTS.find((item) => item.key === (row.type === "combo" ? "3" : "1")) ?? ENTRIES_MENTIONS_LEG_COUNTS[0]);
    } else {
      route!.select(nextType!);
    }
    const oneEntryCount = ENTRIES_COUNT_OPTIONS.find((item) => item.key === "1") ?? ENTRIES_COUNT_OPTIONS[0];
    if (row.domainKey === "sports") {
      setSportsLegCount(ENTRIES_SPORTS_LEG_COUNTS.find((item) => item.key === (row.type === "combo" ? "3" : "1")) ?? ENTRIES_SPORTS_LEG_COUNTS[0]);
      if (sportsCount.key === "none") setSportsCount(oneEntryCount);
      if (row.type !== "combo" && sportsState.key === "partial") setSportsState(ENTRIES_SPORTS_STATES.find((item) => item.key === "void") ?? ENTRIES_SPORTS_STATES[0]);
    } else if (row.domainKey === "mentions") {
      if (mentionsCount.key === "none") setMentionsCount(oneEntryCount);
    } else if (row.domainKey === "crypto") {
      if (cryptoCount.key === "none") setCryptoCount(oneEntryCount);
      if (!row.type.endsWith("-multiple") && cryptoState.key === "early-loss") setCryptoState(ENTRIES_CRYPTO_STATES.find((item) => item.key === "lost") ?? ENTRIES_CRYPTO_STATES[0]);
    } else {
      if (cultureCount.key === "none") setCultureCount(oneEntryCount);
    }
    if (typeof window === "undefined") return;
    const url = new URL(window.location.href);
    url.searchParams.set("entriesDomain", row.domainKey);
    if (row.domainKey === "mentions") {
      url.searchParams.set("entriesMentionsSide", row.type === "single-no" ? "no" : "yes");
      url.searchParams.set("entriesMentionsLegs", row.type === "combo" ? "3" : "1");
    } else {
      url.searchParams.set(route!.param, row.type);
    }
    if (row.domainKey === "sports") {
      url.searchParams.set("entriesSportsLegs", row.type === "combo" ? "3" : "1");
      if (sportsCount.key === "none") url.searchParams.set("entriesSportsCount", "1");
      if (row.type !== "combo" && sportsState.key === "partial") url.searchParams.set("entriesSportsState", "void");
    } else if (row.domainKey === "mentions") {
      if (mentionsCount.key === "none") url.searchParams.set("entriesMentionsCount", "1");
    } else if (row.domainKey === "crypto") {
      if (cryptoCount.key === "none") url.searchParams.set("entriesCryptoCount", "1");
      if (!row.type.endsWith("-multiple") && cryptoState.key === "early-loss") url.searchParams.set("entriesCryptoState", "lost");
    } else {
      if (cultureCount.key === "none") url.searchParams.set("entriesCultureCount", "1");
    }
    url.hash = row.target;
    window.history.replaceState({}, "", url.toString());
    window.requestAnimationFrame(() => {
      const section = document.getElementById(row.target);
      section?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
      document.getElementById(`entries-domain-tab-${row.domainKey}`)?.focus({ preventScroll: true });
    });
  };
  return <main className="phaseSpecimen slipScenarioPage entriesScenarioPage">
    <header className="phaseSpecimenHeader"><span>Shared system · event tracking</span><h1>My entries scenarios</h1></header>
    <div className="portfolioAuditViewport entriesScenarioViewport"><span>Surfaces shown</span><div className="phaseStateTabs" role="tablist" aria-label="My entries review surfaces">{ENTRIES_VIEWPORT_OPTIONS.map((item) => <button key={item.key} type="button" role="tab" aria-selected={viewport.key === item.key} onClick={() => setViewport(item)}>{item.label}</button>)}</div></div>
    <section className="slipScenarioSection" id="entries-scenarios" aria-label="Entry scenarios">
      <div className="entriesScenarioControls">
        <ScenarioDomainTabs ariaLabel="Entry scenario domains" options={ENTRIES_DOMAIN_OPTIONS} value={domain} onChange={setDomain} tabIdPrefix="entries-domain" panelId="entries-scenarios-panel" className="entriesScenarioDomainTabs" />
        {domain.key === "sports" ? <><EntriesScenarioSelect label="Market type" options={ENTRIES_SPORTS_TYPES} value={sportsType} onChange={selectSportsType} /><SportsEntryLegCountControl id="entries-sports-legs" value={shownSportsLegCount} onChange={selectSportsLegCount} /><EntriesScenarioToggle id="entries-sports-result" label="Entry and pick result" options={sportsStateOptions} value={shownSportsState} onChange={setSportsState} /><EntriesCountControl id="entries-sports-count" value={sportsCount} onChange={setSportsCount} /></> : domain.key === "mentions" ? <><MentionsEntryCompositionControl id="entries-mentions-legs" side={mentionsSide} legCount={mentionsLegCount} onSideChange={setMentionsSide} onLegCountChange={setMentionsLegCount} /><EntriesScenarioToggle id="entries-mentions-result" label="Call and entry result" options={ENTRIES_MENTIONS_STATES} value={mentionsState} onChange={setMentionsState} /><EntriesCountControl id="entries-mentions-count" value={mentionsCount} onChange={setMentionsCount} /></> : domain.key === "crypto" ? <><EntriesScenarioSelect label="Asset and window composition" options={ENTRIES_CRYPTO_TYPES} value={cryptoType} onChange={setCryptoType} /><EntriesScenarioToggle id="entries-crypto-result" label="Entry and direction result" options={cryptoStateOptions} value={shownCryptoState} onChange={setCryptoState} /><EntriesCountControl id="entries-crypto-count" value={cryptoCount} onChange={setCryptoCount} /></> : <><EntriesScenarioSelect label="Market composition" options={ENTRIES_CULTURE_TYPES} value={cultureType} onChange={setCultureType} /><EntriesScenarioToggle id="entries-culture-result" label="Entry and outcome result" options={ENTRIES_CULTURE_STATES} value={cultureState} onChange={setCultureState} /><EntriesCountControl id="entries-culture-count" value={cultureCount} onChange={setCultureCount} /></>}
      </div>
      <div className="scenarioDomainPanel entriesScenarioDomainPanel" id="entries-scenarios-panel" role="tabpanel" aria-labelledby={`entries-domain-tab-${domain.key}`}>
        {domain.key === "sports" ? <>
          <EntriesScenarioPair viewport={shownViewport} renderDesktop={() => <SportsEntriesScenarioSpecimen type={sportsType.key} legCount={entriesSportsLegNumber(shownSportsLegCount.key)} state={shownSportsState.key} count={sportsCount.key} mobile={false} />} renderMobile={() => <SportsEntriesScenarioSpecimen type={sportsType.key} legCount={entriesSportsLegNumber(shownSportsLegCount.key)} state={shownSportsState.key} count={sportsCount.key} mobile />} />
        </> : domain.key === "mentions" ? <>
          <EntriesScenarioPair viewport={shownViewport} desktopLabel="Desktop activity rail" mobileLabel="Mobile activity flow" renderDesktop={() => <MentionsEntriesScenarioSpecimen side={mentionsSide.key as TradeSide} legCount={entriesMentionLegNumber(mentionsLegCount.key)} state={mentionsState.key} count={mentionsCount.key} mobile={false} />} renderMobile={() => <MentionsEntriesScenarioSpecimen side={mentionsSide.key as TradeSide} legCount={entriesMentionLegNumber(mentionsLegCount.key)} state={mentionsState.key} count={mentionsCount.key} mobile />} />
        </> : domain.key === "crypto" ? <>
          <EntriesScenarioPair viewport={shownViewport} desktopLabel="Desktop market panel" renderDesktop={() => <CryptoEntriesScenarioSpecimen type={cryptoType.key} state={shownCryptoState.key} count={cryptoCount.key} mobile={false} />} renderMobile={() => <CryptoEntriesScenarioSpecimen type={cryptoType.key} state={shownCryptoState.key} count={cryptoCount.key} mobile />} />
        </> : <>
          <EntriesScenarioPair viewport={shownViewport} desktopLabel="Desktop event rail" mobileLabel="Mobile event flow" renderDesktop={() => <CultureEntriesScenarioSpecimen type={cultureType.key} state={cultureState.key} count={cultureCount.key} mobile={false} />} renderMobile={() => <CultureEntriesScenarioSpecimen type={cultureType.key} state={cultureState.key} count={cultureCount.key} mobile />} />
        </>}
      </div>
    </section>
    <section className="slipScenarioSection" id="entries-coverage"><div className="slipScenarioSection__head"><span>01</span><div><h2>Market-type coverage</h2><p>Select any row to activate its domain and exact market in the shared scenario panel. Every submitted shape is paired with the evidence that proves whether its pick hit, missed, voided, or remains unresolved.</p></div></div><div className="slipScenarioTableWrap"><table className="slipScenarioTable entriesScenarioTable"><thead><tr><th>Domain</th><th>Market type</th><th>Pick evidence</th><th>Required results</th><th>Desktop</th><th>Mobile</th></tr></thead><tbody>{ENTRIES_COVERAGE_MATRIX.map((row) => {
      const activeType = row.domainKey === "sports" ? sportsType.key : row.domainKey === "mentions" ? mentionsCoverageType : row.domainKey === "crypto" ? cryptoType.key : cultureType.key;
      const active = domain.key === row.domainKey && activeType === row.type;
      return <tr key={`${row.domain}-${row.market}`} className={active ? "slipScenarioTable__row entriesScenarioTable__row entriesScenarioTable__row--active" : "slipScenarioTable__row entriesScenarioTable__row"} onClick={() => openEntriesCoverageScenario(row)}><td>{row.domain}</td><th scope="row"><button type="button" aria-pressed={active} onClick={(event) => { event.stopPropagation(); openEntriesCoverageScenario(row); }}><span>{row.market}</span><LibraryIcon name="ArrowRight" /></button></th><td>{row.evidence}</td><td>{row.results}</td><td>{row.desktop}</td><td>{row.mobile}</td></tr>;
    })}</tbody></table></div></section>
  </main>;
}

/* An entry is a lifecycle, not a bag of states, so the catalogue is read in
   moves: pick the shape, then, for a single, pick the market and walk it from
   before kickoff to settlement.

   The market axis is the one that was missing. Every market settles differently
   and shows differently - a moneyline and a spread take the box score and have
   no rail to run, a total takes both, a player prop takes only the rail - so a
   single moneyline is not a stand-in for a single prop, and a reviewer asking
   "what does a settled total look like" should not have to know which fixture
   happens to be one.

   A combo has no market axis: it is a bundle of them by definition. It also has
   no pregame state, because the combo fixture is a game already running, and it
   cannot push - a voided pick comes back recalculated instead.

   NBA and NHL fixtures stay out - they belong to the phases that launch those
   leagues. */
type PortfolioEntryState = { key: string; label: string; market?: string };

const PORTFOLIO_MARKETS = [
  { key: "moneyline", label: "Moneyline" },
  { key: "spread", label: "Spread" },
  { key: "total", label: "Total" },
  { key: "prop", label: "Player prop" },
];

const PORTFOLIO_ENTRY_TYPES: Array<{ key: string; label: string; byMarket?: boolean; states: PortfolioEntryState[] }> = [
  {
    key: "single",
    label: "Single",
    byMarket: true,
    /* Ordered market by market, each running pregame → live → settled, so the
       row reads as one entry's life rather than a bag of fixtures. Where a
       market settles more than one way the outcomes sit side by side. */
    states: [
      { key: "phi-ml-pre", label: "Pregame", market: "moneyline" },
      { key: "phi-ml-delayed", label: "Delayed", market: "moneyline" },
      { key: "phi-ml-suspended", label: "Game suspended", market: "moneyline" },
      { key: "phi-ml-rescheduled", label: "Rescheduled • carries", market: "moneyline" },
      { key: "phi-ml-postponed", label: "Postponed", market: "moneyline" },
      { key: "phi-ml-settlement-pending", label: "Settlement pending", market: "moneyline" },
      { key: "phi-stat-correction", label: "Stat corrected", market: "moneyline" },
      { key: "phi-ml-no-contest", label: "No contest • refunded", market: "moneyline" },
      { key: "phi-ml-forfeit", label: "Final • forfeit", market: "moneyline" },
      { key: "phi-ml-canceled", label: "Canceled • refunded", market: "moneyline" },
      { key: "chiefs-winner-single", label: "Live", market: "moneyline" },
      { key: "chiefs-winner-resolved", label: "Won", market: "moneyline" },
      { key: "sf-spread-pre", label: "Pregame", market: "spread" },
      { key: "kc-spread-single", label: "Live", market: "spread" },
      { key: "chiefs-spread-push", label: "Push", market: "spread" },
      { key: "sf-total-under", label: "Pregame", market: "total" },
      { key: "kc-total-single", label: "Live", market: "total" },
      { key: "min-total-won", label: "Won", market: "total" },
      { key: "phi-atd-pre", label: "Pregame", market: "prop" },
      { key: "cook-rush-under", label: "Live", market: "prop" },
      { key: "kelce-rec-under", label: "Missed", market: "prop" },
      { key: "kelce-receptions-void", label: "Void", market: "prop" },
    ],
  },
  {
    key: "combo",
    label: "Combo",
    states: [
      { key: "sgp-kc-buf", label: "Live" },
      { key: "sgp-buf-kc-won", label: "Won" },
      { key: "sgp-cross-lost", label: "Lost" },
      { key: "sgp-recalc", label: "1 pick voided" },
      /* The void rule has two ends: one leg goes and the rest reprice, or every
         leg goes and the stake comes back. Both are here because only the pair
         shows where the line between them sits. */
      { key: "sgp-kelce-void", label: "Refunded" },
    ],
  },
];

const PORTFOLIO_ENTRY_STATES = PORTFOLIO_ENTRY_TYPES.flatMap((type) => type.states);

const portfolioEntryType = (state: PortfolioEntryState) =>
  PORTFOLIO_ENTRY_TYPES.find((type) => type.states.includes(state)) ?? PORTFOLIO_ENTRY_TYPES[0];

/* Both portfolio specimens take the same rows: the card and the panel are two
   views of one entry, and a state worth seeing on one is worth seeing on the
   other. The panel is where most of the differences land - the box score, the
   dropped Picks and Returned columns, the settled date - so it needs the whole
   spread rather than a sample of it. */
function PortfolioEntryTabs({ state, onSelect }: { state: PortfolioEntryState; onSelect: (next: PortfolioEntryState) => void }) {
  const type = portfolioEntryType(state);
  const market = state.market ?? PORTFOLIO_MARKETS[0].key;
  const lifecycle = type.byMarket ? type.states.filter((item) => item.market === market) : type.states;
  return (
    <>
      <div className="phaseStateTabs" role="tablist" aria-label="Entry type">
        {PORTFOLIO_ENTRY_TYPES.map((item) => (
          <button key={item.key} type="button" role="tab" aria-selected={type.key === item.key} onClick={() => onSelect(item.states[0])}>{item.label}</button>
        ))}
      </div>
      {type.byMarket && <div className="phaseStateTabs" role="tablist" aria-label="Market">
        {PORTFOLIO_MARKETS.map((item) => {
          /* Switching market holds the point in the lifecycle you were looking
             at, so you can compare the same moment across markets. It falls back
             to the first state only when that market cannot reach it - nothing
             settles as a push except a spread. */
          const cells = type.states.filter((entry) => entry.market === item.key);
          const held = cells.find((entry) => entry.label === state.label) ?? cells[0];
          return <button key={item.key} type="button" role="tab" aria-selected={market === item.key} onClick={() => held && onSelect(held)}>{item.label}</button>;
        })}
      </div>}
      <div className="phaseStateTabs" role="tablist" aria-label={type.byMarket ? "Lifecycle state" : `${type.label} lifecycle state`}>
        {lifecycle.map((item) => (
          <button key={item.key} type="button" role="tab" aria-selected={state.key === item.key} onClick={() => onSelect(item)}>{item.label}</button>
        ))}
      </div>
    </>
  );
}

/* The combo is the only entry whose size is a variable, so the control appears
   for it alone. 2 to 9 because nine is what one NFL fixture can supply without
   two picks conflicting - the same ceiling the Slip specimen uses. */
const COMBO_SIZE_KEYS = new Set(["sgp-kc-buf"]);

/* Held as options rather than a number so the size travels in the URL like
   every other specimen state, which is what lets the mobile review bar drive it
   from outside the phone frame. */
const COMBO_SIZE_OPTIONS = Array.from({ length: 8 }, (_, index) => ({ key: String(index + 2), label: String(index + 2) }));
const SLIP_EMPTY_PICK_OPTION = { key: "0", label: "0" };
const SLIP_ONE_PICK_OPTION = { key: "1", label: "1" };
const SLIP_PICK_COUNT_OPTIONS = [SLIP_EMPTY_PICK_OPTION, SLIP_ONE_PICK_OPTION, ...COMBO_SIZE_OPTIONS];

function ComboSizeTabs({ size, onChange }: { size: string; onChange: (next: { key: string; label: string }) => void }) {
  return (
    <div className="phaseStateTabs" role="tablist" aria-label="Picks in the combo">
      {COMBO_SIZE_OPTIONS.map((item) => (
        <button key={item.key} type="button" role="tab" aria-selected={size === item.key} onClick={() => onChange(item)}>{item.label}</button>
      ))}
    </div>
  );
}

function SportsPortfolioCardsSpecimen() {
  const [state, setState] = useSpecimenUrlState("portfolioCard", PORTFOLIO_ENTRY_STATES);
  const [comboSize, setComboSize] = useSpecimenUrlState("comboSize", COMBO_SIZE_OPTIONS);
  const sizeable = COMBO_SIZE_KEYS.has(state.key);
  return (
    <div className="phaseActualComponent sportsPortfolioSpecimen">
      <div className="sportsPortfolioSpecimen__controls">
        <PortfolioEntryTabs state={state} onSelect={setState} />
        {sizeable && <ComboSizeTabs size={comboSize.key} onChange={setComboSize} />}
      </div>
      <PortfolioSpecimenFrame specimen={state.key} label={`Portfolio ${portfolioEntryType(state).label.toLowerCase()} entry, ${state.label}`} comboSize={sizeable ? Number(comboSize.key) : undefined} />
    </div>
  );
}

function SportsPortfolioSidepanelSpecimen() {
  const [state, setState] = useSpecimenUrlState("portfolioPanel", PORTFOLIO_ENTRY_STATES);
  const [comboSize, setComboSize] = useSpecimenUrlState("comboSize", COMBO_SIZE_OPTIONS);
  const sizeable = COMBO_SIZE_KEYS.has(state.key);
  return (
    <div className="phaseActualComponent sportsPortfolioSidepanelSpecimen">
      <div className="sportsPortfolioSpecimen__controls">
        <PortfolioEntryTabs state={state} onSelect={setState} />
        {sizeable && <ComboSizeTabs size={comboSize.key} onChange={setComboSize} />}
      </div>
      <PortfolioSpecimenFrame specimen={`panel:${state.key}`} label={`Portfolio ${portfolioEntryType(state).label.toLowerCase()} detail panel, ${state.label}`} mobile comboSize={sizeable ? Number(comboSize.key) : undefined} />
    </div>
  );
}

const EARNINGS_PORTFOLIO_STATES = [
  { key: "ulta", label: "Scheduled" },
  { key: "ulta-live", label: "Live" },
  { key: "ulta-closed", label: "Closed" },
  { key: "ulta-won", label: "Won" },
  { key: "ulta-lost", label: "Lost" },
  { key: "ulta-void", label: "Void" },
];

function EarningsPortfolioStateTabs({ state, onSelect }: { state: typeof EARNINGS_PORTFOLIO_STATES[number]; onSelect: (next: typeof EARNINGS_PORTFOLIO_STATES[number]) => void }) {
  return <div className="phaseStateTabs" role="tablist" aria-label="Earnings entry state">{EARNINGS_PORTFOLIO_STATES.map((item) => <button key={item.key} type="button" role="tab" aria-selected={state.key === item.key} onClick={() => onSelect(item)}>{item.label}</button>)}</div>;
}

function EarningsPortfolioCardsSpecimen() {
  const [state, setState] = useSpecimenUrlState("earningsPortfolioCard", EARNINGS_PORTFOLIO_STATES);
  return <div className="phaseActualComponent sportsPortfolioSpecimen">
    <div className="sportsPortfolioSpecimen__controls"><EarningsPortfolioStateTabs state={state} onSelect={setState} /></div>
    <PortfolioSpecimenFrame specimen={state.key} phase={3} label={`Earnings Portfolio entry, ${state.label}`} />
  </div>;
}

function EarningsPortfolioDetailSpecimen() {
  const [state, setState] = useSpecimenUrlState("earningsPortfolioPanel", EARNINGS_PORTFOLIO_STATES);
  return <div className="phaseActualComponent sportsPortfolioSidepanelSpecimen">
    <div className="sportsPortfolioSpecimen__controls"><EarningsPortfolioStateTabs state={state} onSelect={setState} /></div>
    <PortfolioSpecimenFrame specimen={`panel:${state.key}`} phase={3} label={`Earnings Portfolio detail, ${state.label}`} mobile />
  </div>;
}

function PhaseReferralSpecimen({ inviteCount }: { inviteCount?: number }) {
  return <div className="phaseActualComponent phaseActualComponent--account"><AccountReferralRow inviteCount={inviteCount} onOpen={() => {}} /></div>;
}

function PhaseAccountAddressSpecimen() {
  const [copied, setCopied] = useState(false);
  const resetTimer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(resetTimer.current), []);
  return (
    <div className="phaseActualComponent phaseActualComponent--account">
      <AccountAddressRow copied={copied} onCopy={() => { setCopied(true); window.clearTimeout(resetTimer.current); resetTimer.current = window.setTimeout(() => setCopied(false), 1800); }} />
    </div>
  );
}

function PhaseStreaksBannerSpecimen() {
  const [loggedOut, setLoggedOut] = useState(() => typeof window !== "undefined" && new URLSearchParams(window.location.search).get("streaksAuth") === "logged-out");
  return (
    <div className="phaseActualComponent phaseActualComponent--page phaseActualComponent--streaks">
      <div className="phaseStateTabs" role="tablist" aria-label="Streaks banner state">
        {([false, true] as const).map((value) => <button key={String(value)} type="button" role="tab" aria-selected={loggedOut === value} onClick={() => setLoggedOut(value)}>{value ? "Logged out" : "Logged in"}</button>)}
      </div>
      <HomeStreaksBanner isLoggedOut={loggedOut} />
    </div>
  );
}

function PhaseContestDirectoryRowSpecimen() {
  const [state, setState] = useState<ContestLobbyState>("open");
  const contest = CONTEST_LOBBY_ITEMS.find((item) => item.state === state)!;
  return (
    <div className={`phaseActualComponent phaseActualComponent--directory-row contestDirectory contestDirectory--${state}`}>
      {/* Exact in-context composition: the lifecycle tabs live inside the
          column header, whose labels change per lifecycle state. */}
      <div className="contestDirectory__columns">
        <ContestStateTabs state={state} onChange={setState} />
        {state === "settled" ? <><span>Winner</span><span>Prize pool</span><span /></> : <><span>Type</span><span>Prize pool</span><span>Entries</span>{state === "open" && <span>Locks in</span>}<span /></>}
      </div>
      <div className="contestDirectory__rows"><ContestDirectoryRow contest={contest} isLoggedOut={false} state={state} /></div>
    </div>
  );
}

function PhaseContestFeaturedSpecimen({ featuredSet, card, showActions = true }: { featuredSet: FeaturedContestSet; card: FeaturedContestCardVariant; showActions?: boolean }) {
  return (
    <div className="phaseActualComponent phaseActualComponent--contest-card">
      <ContestFeaturedCards featuredSet={featuredSet} card={card} showActions={showActions} />
    </div>
  );
}

const FEATURED_CONTEST_COMPONENT_VARIANTS: Array<{ card: FeaturedContestCardVariant; featuredSet: FeaturedContestSet; label: string }> = [
  { card: "core-roster", featuredSet: "core", label: "Roster" },
  { card: "core-survivor", featuredSet: "core", label: "Survivor" },
  { card: "crypto-prediction", featuredSet: "crypto", label: "BTC prediction" },
  { card: "crypto-outcast", featuredSet: "crypto", label: "Outcast" },
  { card: "culture-tweet", featuredSet: "culture", label: "Tweet wars" },
  { card: "culture-mentions", featuredSet: "culture", label: "Lineups" },
];

function PhaseFeaturedContestCardSpecimen() {
  /* URL-backed state keeps a copied mobile review link on the same card view.
     The frame also exposes this specimen's controls, matching desktop review. */
  const [variant, setVariant] = useSpecimenUrlState("contestVariant", FEATURED_CONTEST_COMPONENT_VARIANTS.map((item) => ({ key: item.card })));
  const [view, setView] = useSpecimenUrlState("contestCardView", [{ key: "single" }, { key: "grid" }]);
  const current = FEATURED_CONTEST_COMPONENT_VARIANTS.find((item) => item.card === variant.key) ?? FEATURED_CONTEST_COMPONENT_VARIANTS[0];
  const isGrid = view.key === "grid";
  return (
    <div className={`phaseActualComponent phaseActualComponent--contest-card${isGrid ? " phaseActualComponent--contest-card-grid" : ""}`}>
      <div className="phaseStateControls">
        <div className="phaseStateTabs phaseStateTabs--display" role="tablist" aria-label="Featured contest card display">
          <button type="button" role="tab" aria-selected={!isGrid} onClick={() => setView({ key: "single" })}>One card</button>
          <button type="button" role="tab" aria-selected={isGrid} onClick={() => setView({ key: "grid" })}>All cards</button>
        </div>
        {!isGrid && <div className="phaseStateTabs phaseStateTabs--variants" role="tablist" aria-label="Featured contest card variant">
          {FEATURED_CONTEST_COMPONENT_VARIANTS.map((item) => <button key={item.card} type="button" role="tab" aria-selected={variant.key === item.card} onClick={() => setVariant({ key: item.card })}>{item.label}</button>)}
        </div>}
      </div>
      {isGrid ? <div className="phaseFeaturedContestGrid" aria-label="All Featured contest card variants">
        {FEATURED_CONTEST_COMPONENT_VARIANTS.map((item) => <ContestFeaturedCards key={item.card} featuredSet={item.featuredSet} card={item.card} />)}
      </div> : <ContestFeaturedCards featuredSet={current.featuredSet} card={current.card} />}
    </div>
  );
}

function PhaseHomeMatchupSpecimen() {
  const [selected, setSelected] = useState<Selection[]>([]);
  const game = gamesByStart(GAMES.filter((item) => item.league === "NFL"))[0];
  const toggle = (selection: Selection) => setSelected((current) => nextSportsSelection(current, selection));
  return (
    <div className="phaseActualComponent phaseActualComponent--home-matchup">
      <div className="phaseStateTabs" role="tablist" aria-label="Matchup selection state">
        <button type="button" role="tab" aria-selected={selected.length === 0} onClick={() => setSelected([])}>Unselected</button>
        <button type="button" role="tab" aria-selected={selected.length > 0} onClick={() => setSelected(game ? homeFirstMoneylines(game).slice(0, 1) : [])}>Selected</button>
      </div>
      {game ? <HomeMatchupCard game={game} onOpenGame={() => {}} onSelect={toggle} selected={selected} /> : null}
    </div>
  );
}

function PhaseHomeLeaderboardSpecimen() {
  return <div className="phaseActualComponent phaseActualComponent--leaderboard"><HomeLeaderboardModule /></div>;
}

function PhaseSettingsProfileSpecimen() {
  const [state, setState] = useState<"default" | "edited" | "invalid" | "saved">("default");
  const [displayName, setDisplayName] = useState("gambloor");
  const [savedName, setSavedName] = useState("gambloor");
  const [saved, setSaved] = useState(false);
  const [handle, setHandle] = useState("gambloor");
  const dirty = displayName.trim() !== savedName;
  const chooseState = (next: typeof state) => { setState(next); setSaved(next === "saved"); setSavedName("gambloor"); setDisplayName(next === "edited" ? "Gambloor Picks" : next === "invalid" ? "" : "gambloor"); };
  return (
    <div className="phaseActualComponent phaseActualComponent--settings">
      <div className="phaseStateTabs" role="tablist" aria-label="Profile editor state">{(["default", "edited", "invalid", "saved"] as const).map((item) => <button key={item} type="button" role="tab" aria-selected={state === item} onClick={() => chooseState(item)}>{item}</button>)}</div>
      <SettingsProfileCard
        displayName={displayName}
        handle={handle}
        saved={saved}
        saveDisabled={!dirty || !displayName.trim()}
        onDisplayNameChange={(value) => { setDisplayName(value); setSaved(false); }}
        onHandleChange={setHandle}
        onSave={() => { if (!dirty || !displayName.trim()) return; setSavedName(displayName.trim()); setDisplayName(displayName.trim()); setSaved(true); }}
      />
    </div>
  );
}

function PhaseSettingsConnectedAccountSpecimen() {
  const [state, setState] = useState<"disconnected" | "connecting" | "connected">("disconnected");
  return <div className="phaseActualComponent phaseActualComponent--settings"><div className="phaseStateTabs" role="tablist" aria-label="Connected account state">{(["disconnected", "connecting", "connected"] as const).map((item) => <button key={item} type="button" role="tab" aria-selected={state === item} onClick={() => setState(item)}>{item}</button>)}</div><SettingsConnectedAccountRow handle="gambloor" connected={state === "connected"} busy={state === "connecting"} onToggle={() => setState((current) => current === "connected" ? "disconnected" : "connected")} /></div>;
}

const NOTIFICATION_STATE_TAB_LABELS: Record<NotificationDemoState, string> = { default: "Off", granted: "On", "denied-browser": "Blocked (tab)", "denied-app": "Blocked (app)", install: "Not installed" };

function PhaseSettingsNotificationSpecimen() {
  const [state, setState] = useState<NotificationDemoState>("default");
  const push = NOTIFICATION_DEMO_STATES[state];
  return <div className="phaseActualComponent phaseActualComponent--settings"><div className="phaseStateTabs" role="tablist" aria-label="Notification state">{(Object.keys(NOTIFICATION_DEMO_STATES) as NotificationDemoState[]).map((item) => <button key={item} type="button" role="tab" aria-selected={state === item} onClick={() => setState(item)}>{NOTIFICATION_STATE_TAB_LABELS[item]}</button>)}</div><SettingsNotificationRow status={push.status} standalone={push.standalone} onToggle={() => setState((current) => current === "granted" ? "default" : "granted")} /></div>;
}

function PhaseSettingsAccountFieldSpecimen({ variant }: { variant: "email" | "address" }) {
  const [copied, setCopied] = useState(false);
  return <div className="phaseActualComponent phaseActualComponent--settings"><SettingsAccountField variant={variant} copied={copied} onCopy={() => setCopied(true)} /></div>;
}

function PhaseSettingsHandleDialogSpecimen() {
  const [state, setState] = useState<"default" | "invalid" | "valid">("default");
  const [value, setValue] = useState("gambloor");
  const chooseState = (next: typeof state) => { setState(next); setValue(next === "invalid" ? "ab" : next === "valid" ? "gambloor_picks" : "gambloor"); };
  return <div className="phaseActualComponent phaseActualComponent--settings-dialog"><div className="phaseStateTabs" role="tablist" aria-label="Handle dialog state">{(["default", "invalid", "valid"] as const).map((item) => <button key={item} type="button" role="tab" aria-selected={state === item} onClick={() => chooseState(item)}>{item}</button>)}</div><SettingsHandleDialog value={value} onChange={setValue} onCancel={() => chooseState("default")} onSave={() => {}} /></div>;
}

function PhaseCommunityPickCardSpecimen() {
  const [state, setState] = useState<"collapsed" | "expanded" | "copied" | "no-reactions">("collapsed");
  const [following, setFollowing] = useState(false);
  const [selected, setSelected] = useState<Selection[]>([]);
  const copySelections = (selections: Selection[]) => setSelected((current) => selections.reduce((next, selection) => next.some((item) => item.id === selection.id) ? next : nextSportsSelection(next, selection), current));
  const entry = FOLLOW_FEED.find((item) => item.id === (state === "no-reactions" ? "feed-mcdavid" : "feed-hurts"))!;
  const chooseState = (next: typeof state) => { const nextEntry = FOLLOW_FEED.find((item) => item.id === (next === "no-reactions" ? "feed-mcdavid" : "feed-hurts"))!; setState(next); setSelected(next === "copied" ? nextEntry.selectionIds.map((id) => BY_ID.get(id)).filter(Boolean) as Selection[] : []); };
  return <div className="phaseActualComponent phaseActualComponent--community-card">
    <div className="phaseStateTabs" role="tablist" aria-label="Community pick state">{(["collapsed", "expanded", "copied", "no-reactions"] as const).map((item) => <button key={item} type="button" role="tab" aria-selected={state === item} onClick={() => chooseState(item)}>{item.replaceAll("-", " ")}</button>)}</div>
    <CommunityPickCard key={state} entry={entry} following={following} onToggleFollow={() => setFollowing((value) => !value)} onOpenProfile={() => {}} onCopySelections={copySelections} selected={selected} initialExpanded={state === "expanded"} />
  </div>;
}

function PhaseCommunityEmptySpecimen() {
  return <div className="phaseActualComponent phaseActualComponent--community-card"><CommunityFeedEmpty onDiscoverPeople={() => {}} /></div>;
}

function PhasePortfolioFollowSpecimen() {
  const profile = personFor("bobcombos");
  const [following, setFollowing] = useState(false);
  return <div className="phaseActualComponent phaseActualComponent--portfolio-follow"><PortfolioProfileFollowBar profile={profile} following={following} onToggleFollow={() => setFollowing((value) => !value)} /></div>;
}

/* A specimen catalogues the section as it launches, so availability resolves
   against the section's launch phase rather than the phase being reviewed.
   Phase 3 is the multi-term earnings-call shape; standalone and count-threshold
   mention markets stay behind the wider Phase 11 taxonomy. */
const SECTION_LAUNCH_PHASE: Record<"mentions" | "more", number> = { mentions: 3, more: 11 };
const MARKET_HEADER_LIFECYCLES: Record<"mentions" | "more", readonly MarketLifecycle[]> = {
  // An earnings call itself is never "suspended". Feed or pricing problems are
  // operational availability states and stay documented on outcomes and slips.
  mentions: ["scheduled", "live", "closed", "resolved"],
  more: ["scheduled", "live", "suspended", "closed", "resolved"],
};
const MARKET_OUTCOME_LIFECYCLES: Record<"mentions" | "more", readonly MarketLifecycle[]> = {
  mentions: ["scheduled", "live", "closed", "resolved"],
  more: ["scheduled", "live", "suspended", "closed", "resolved"],
};

function phaseMarketFor(section: "mentions" | "more", variant: "single" | "multi" = "single") {
  const markets = DETAIL_MARKETS
    .filter((market) => marketAvailable(market, SECTION_LAUNCH_PHASE[section]))
    .filter((market) => section === "mentions" ? market.category === "Mention" : market.category === "More");
  return markets.find((market) => variant === "multi" ? market.contracts.length > 1 : market.contracts.length === 1) ?? markets[0] ?? DETAIL_MARKETS[0];
}

function PhaseMarketCardSpecimen({ section, variant }: { section: "mentions" | "more"; variant: "single" | "multi" }) {
  const market = phaseMarketFor(section, variant);
  return <div className={`phaseActualComponent phaseActualComponent--market-card phaseActualComponent--market-card-${section}`}>{section === "mentions" ? <MentionMarketCard market={market} onOpen={() => {}} /> : <CollectionMarketCard market={market} onOpen={() => {}} />}</div>;
}

function PhaseMarketHeaderSpecimen({ section }: { section: "mentions" | "more" }) {
  const [state, setState] = useState<MarketLifecycle>("scheduled");
  const market = { ...phaseMarketFor(section, "multi"), lifecycle: state };
  return <div className="phaseActualComponent phaseActualComponent--market-main">
    <div className="phaseStateTabs" role="tablist" aria-label="Market lifecycle">{MARKET_HEADER_LIFECYCLES[section].map((item) => <button key={item} type="button" role="tab" aria-selected={state === item} onClick={() => setState(item)}>{item}</button>)}</div>
    <MarketDetailHeader market={market} demoPhase={SECTION_LAUNCH_PHASE[section]} />
  </div>;
}

function PhaseMentionLiveAudioSpecimen() {
  return <div className="phaseActualComponent phaseActualComponent--market-main"><MentionLiveAudio /></div>;
}

function PhaseMarketChartSpecimen({ section, variant }: { section: "mentions" | "more"; variant: "single" | "multi" }) {
  const market = phaseMarketFor(section, variant);
  const contract = market.contracts[0];
  return <div className="phaseActualComponent phaseActualComponent--market-main">{variant === "multi" ? <MultiOddsLineChart marketId={market.id} contracts={market.contracts} /> : <OddsLineChart marketId={`${market.id}-${contract.id}`} chance={contract.chance} label={contract.label} />}</div>;
}

function PhaseMarketContractRowSpecimen({ section }: { section: "mentions" | "more" }) {
  const [state, setState] = useState<MarketLifecycle>("scheduled");
  const market = { ...phaseMarketFor(section, "multi"), lifecycle: state };
  const [mentioned, setMentioned] = useState(false);
  const contract = section === "mentions" && state === "resolved"
    ? market.contracts.find((item) => mentionSettledSide(item) === (mentioned ? "yes" : "no")) ?? market.contracts[0]
    : market.contracts[0];
  const [selection, setSelection] = useState<TradeSelection | null>(null);
  const showMentionVariant = section === "mentions" && (state === "live" || state === "resolved");
  return <div className="phaseActualComponent phaseActualComponent--market-main">
    <div className="phaseStateTabs" role="tablist" aria-label="Outcome lifecycle">{MARKET_OUTCOME_LIFECYCLES[section].map((item) => <button key={item} type="button" role="tab" aria-selected={state === item} onClick={() => { setState(item); setSelection(null); }}>{item}</button>)}</div>
    {showMentionVariant && <div className="phaseStateTabs phaseStateTabs--variants" role="tablist" aria-label={state === "live" ? "Live mention state" : "Resolved mention result"}>
      <button type="button" role="tab" aria-selected={!mentioned} onClick={() => setMentioned(false)}>{state === "live" ? "Not mentioned yet" : "Not mentioned"}</button>
      <button type="button" role="tab" aria-selected={mentioned} onClick={() => setMentioned(true)}>Mentioned</button>
    </div>}
    <div className="contractRows"><MarketContractRow market={market} contract={contract} selection={selection} onTrade={(marketId, contractId, side) => setSelection({ marketId, contractId, side })} said={state === "live" && mentioned} /></div>
  </div>;
}

function PhaseMarketInfoSpecimen({ section }: { section: "mentions" | "more" }) {
  const [activeTab, setActiveTab] = useState<"rules" | "context">("rules");
  return <div className="phaseActualComponent phaseActualComponent--market-main"><MarketInfoPanel market={phaseMarketFor(section, section === "mentions" ? "multi" : "single")} activeTab={activeTab} onChange={setActiveTab} /></div>;
}

function PhaseRelatedMarketSpecimen({ section }: { section: "mentions" | "more" }) {
  return <div className="phaseActualComponent phaseActualComponent--market-main"><section className="relatedMarkets"><div><RelatedMarketRow market={phaseMarketFor(section, section === "mentions" ? "multi" : "single")} onOpen={() => {}} /></div></section></div>;
}

function PhaseSlipSpecimen({ section }: { section: "mentions" | "more" }) {
  // Mention slips answer whether a specific term was said. Keep this specimen
  // on a phrase outcome, rather than borrowing a count-threshold market.
  const market = section === "mentions"
    ? DETAIL_MARKETS.find((item) => item.id === "earnings-datadog-terms") ?? phaseMarketFor(section, "multi")
    : phaseMarketFor(section, "single");
  const selectedContract = section === "mentions"
    ? market.contracts.find((contract) => contract.id === "ddog-bits") ?? market.contracts[0]
    : market.contracts[0];
  const [state, setState] = useState<"empty" | "selected" | "logged-out" | "zero-stake" | TradeTicketState>("selected");
  const [selection, setSelection] = useState<TradeSelection | null>({ marketId: market.id, contractId: selectedContract.id, side: "yes" });
  const [stake, setStake] = useState(10);
  const chooseState = (next: typeof state) => { setState(next); setSelection(next === "empty" ? null : { marketId: market.id, contractId: selectedContract.id, side: "yes" }); setStake(next === "zero-stake" ? 0 : 10); };
  const ticketState: TradeTicketState = state === "selected" || state === "empty" || state === "logged-out" || state === "zero-stake" ? "ready" : state;
  return (
    <div className="phaseActualComponent phaseActualComponent--trade-ticket">
      <div className="phaseStateTabs" role="tablist" aria-label="Slip state">{(["empty", "selected", "logged-out", "zero-stake", "price-changed", "unavailable", "suspended", "submitting", "success"] as const).map((item) => <button key={item} type="button" role="tab" aria-selected={state === item} onClick={() => chooseState(item)}>{section === "mentions" && item === "suspended" ? "temporarily unavailable" : item.replaceAll("-", " ")}</button>)}</div>
      <div className="phaseMentionSlipSpecimen__sheet mobileSheet" role="dialog" aria-label="Slip">
        <MobileSheetHandle onDismiss={() => {}} />
        <MarketSlip market={market} selections={selection ? [selection] : []} stake={stake} setStake={setStake} authState={state === "logged-out" ? "logged-out" : "logged-in"} state={ticketState} onAuth={() => {}} onClear={() => chooseState("empty")} onRemove={() => chooseState("empty")} onSubmit={() => setState("success")} />
      </div>
    </div>
  );
}

type MentionSlipScenarioState = "empty" | "ready" | "logged-out" | "zero-stake" | TradeTicketState;

const MENTION_SLIP_SCENARIO_STATES: Array<{ id: MentionSlipScenarioState; label: string }> = [
  { id: "empty", label: "Empty" },
  { id: "ready", label: "Ready" },
  { id: "logged-out", label: "Logged out" },
  { id: "zero-stake", label: "No stake" },
  { id: "price-changed", label: "Price changed" },
  { id: "repricing", label: "Repricing" },
  { id: "unavailable", label: "Price unavailable" },
  { id: "suspended", label: "Temporarily unavailable" },
  { id: "submitting", label: "Submitting" },
  { id: "success", label: "Submitted" },
];

const MENTION_SLIP_SCENARIO_EXTRA_CONTRACTS: BinaryContract[] = [
  { id: "ddog-platform", label: "Platform", chance: 77, yes: 1.30, no: 4.35, volume: "$6K" },
  { id: "ddog-enterprise", label: "Enterprise", chance: 72, yes: 1.39, no: 3.57, volume: "$6K" },
  { id: "ddog-llm", label: "Large language model", chance: 58, yes: 1.72, no: 2.38, volume: "$5K" },
];

function MentionsSlipScenarioSpecimen({ initialState = "ready", initialCount = 1, focused = false, mobilePreview = false }: { initialState?: MentionSlipScenarioState; initialCount?: number; focused?: boolean; mobilePreview?: boolean } = {}) {
  const sourceMarket = DETAIL_MARKETS.find((item) => item.id === "earnings-datadog-terms") ?? DETAIL_MARKETS.find((item) => item.category === "Mention")!;
  const market = { ...sourceMarket, contracts: [...sourceMarket.contracts, ...MENTION_SLIP_SCENARIO_EXTRA_CONTRACTS] };
  const allSelections = market.contracts.map((contract) => ({ marketId: market.id, contractId: contract.id, side: "yes" as TradeSide }));
  const [scenarioState, setScenarioState] = useState<MentionSlipScenarioState>(initialState);
  const [selections, setSelections] = useState<TradeSelection[]>(initialState === "empty" ? [] : allSelections.slice(0, Math.max(1, Math.min(initialCount, allSelections.length))));
  const [stake, setStake] = useState(initialState === "zero-stake" ? 0 : 10);
  const [mobileExpanded, setMobileExpanded] = useState(false);
  const ticketState: TradeTicketState = scenarioState === "empty" || scenarioState === "ready" || scenarioState === "logged-out" || scenarioState === "zero-stake" ? "ready" : scenarioState;
  const chooseState = (next: MentionSlipScenarioState) => {
    setScenarioState(next);
    setSelections(next === "empty" ? [] : selections.length ? selections : allSelections.slice(0, 1));
    setStake(next === "zero-stake" ? 0 : 10);
  };
  const chooseCount = (count: number) => {
    setSelections(allSelections.slice(0, count));
    setScenarioState(count === 0 ? "empty" : scenarioState === "empty" ? "ready" : scenarioState);
  };
  const remove = (contractId: string) => setSelections((current) => current.filter((selection) => selection.contractId !== contractId));
  const multiplier = selections.reduce((total, selection) => {
    const contract = market.contracts.find((item) => item.id === selection.contractId);
    return total * (contract ? contract[selection.side] : 1);
  }, 1);
  const sheetExpanded = mobileExpanded || scenarioState === "submitting";
  const renderSlip = () => <MarketSlip market={market} selections={selections} stake={stake} setStake={setStake} authState={scenarioState === "logged-out" ? "logged-out" : "logged-in"} state={ticketState} onAuth={() => {}} onClear={() => chooseCount(0)} onRemove={remove} onSubmit={() => setScenarioState("success")} />;
  const renderMobileLauncher = () => <button type="button" className={`mobileSlipBar mobileSlipBar--ready phaseMobileSlipBar${scenarioState === "price-changed" ? " mobileSlipBar--priceChanged" : ""}${scenarioState === "repricing" ? " mobileSlipBar--repricing" : ""}`} aria-label="Open mention slip" aria-expanded="false" aria-busy={scenarioState === "repricing"} onClick={() => setMobileExpanded(true)}>
    <span className="mobileSlipCount"><SlipCountTicker count={selections.length} /></span>
    {scenarioState === "repricing"
      ? <span className="mobileSlipRepricing"><strong><i aria-hidden="true" />Checking price</strong><small>Updating your prediction</small></span>
      : <span><strong>{selections.length === 1 ? "Pick" : "Picks"}</strong><small>{selections.length ? `$${stake} pays $${(stake * multiplier).toFixed(2)}` : "Add a selection to begin"}</small></span>}
    <LibraryIcon name="CaretDown" className="mobileSlipArrow" rotate={180} />
    {scenarioState === "price-changed" && <span className="srOnly" role="status" aria-live="polite">Price changed. Open the slip to accept the updated price.</span>}
    {scenarioState === "repricing" && <span className="srOnly" role="status" aria-live="polite">Checking the updated prediction price.</span>}
  </button>;
  if (focused && mobilePreview) return <div className="slipScenarioMobileStage slipScenarioFocusedRenderer">
    {sheetExpanded ? <div className="phaseMentionSlipSpecimen__sheet mobileSheet" role="dialog" aria-label="Mention slip"><MobileSheetHandle onDismiss={() => setMobileExpanded(false)} />{renderSlip()}</div> : renderMobileLauncher()}
  </div>;
  if (focused) return <div className="phaseActualComponent phaseActualComponent--trade-ticket slipScenarioFocusedRenderer">{renderSlip()}</div>;
  return (
    <div className="phaseSlipComparison phaseMentionScenario">
      <div className="slipScenarioControlGroup slipScenarioControlGroup--state">
        <span className="phaseStateControlGroup__label">Scenario state</span>
        <div className="phaseStateTabs" role="tablist" aria-label="Mention slip state">
          {MENTION_SLIP_SCENARIO_STATES.map((item) => <button key={item.id} type="button" role="tab" aria-selected={scenarioState === item.id} onClick={() => chooseState(item.id)}>{item.label}</button>)}
        </div>
      </div>
      <div className="phaseStateControlGroup">
        <span className="phaseStateControlGroup__label">Leg count</span>
        <div className="phaseStateTabs" role="tablist" aria-label="Leg count">
          {SLIP_PICK_COUNT_OPTIONS.map((item) => <button key={item.key} type="button" role="tab" aria-selected={selections.length === Number(item.key)} onClick={() => chooseCount(Number(item.key))}>{item.label}</button>)}
        </div>
      </div>
      <div className="slipScenarioVariants">
        <section><h3>Desktop embedded panel</h3><div className="phaseActualComponent phaseActualComponent--trade-ticket">{renderSlip()}</div></section>
        <section><h3>Mobile floating bar and bottom sheet</h3><div className="slipScenarioMobileStage">
          {sheetExpanded ? <div className="phaseMentionSlipSpecimen__sheet mobileSheet" role="dialog" aria-label="Mention slip"><MobileSheetHandle onDismiss={() => setMobileExpanded(false)} />{renderSlip()}</div> : renderMobileLauncher()}
        </div></section>
      </div>
    </div>
  );
}

type CultureSlipScenarioState = "empty" | "ready" | "logged-out" | "zero-stake" | TradeTicketState;

const CULTURE_SLIP_SCENARIO_STATES: Array<{ id: CultureSlipScenarioState; label: string }> = [
  { id: "empty", label: "Empty" },
  { id: "ready", label: "Ready" },
  { id: "logged-out", label: "Logged out" },
  { id: "zero-stake", label: "No stake" },
  { id: "price-changed", label: "Price changed" },
  { id: "repricing", label: "Repricing" },
  { id: "unavailable", label: "Price unavailable" },
  { id: "submitting", label: "Submitting" },
  { id: "success", label: "Submitted" },
];

function CultureSlipScenarioSpecimen({ initialState = "ready", initialCount = 1, marketId = "more-bieber-baby", focused = false, mobilePreview = false }: { initialState?: CultureSlipScenarioState; initialCount?: number; marketId?: string; focused?: boolean; mobilePreview?: boolean } = {}) {
  const market = DETAIL_MARKETS.find((item) => item.id === marketId) ?? DETAIL_MARKETS.find((item) => item.id === "more-bieber-baby")!;
  const allSelections = market.contracts.map((contract) => ({ marketId: market.id, contractId: contract.id, side: "yes" as TradeSide }));
  const [scenarioState, setScenarioState] = useState<CultureSlipScenarioState>(initialState);
  const [selections, setSelections] = useState<TradeSelection[]>(initialState === "empty" ? [] : allSelections.slice(0, Math.max(1, Math.min(initialCount, allSelections.length))));
  const [stake, setStake] = useState(initialState === "zero-stake" ? 0 : 10);
  const [mobileExpanded, setMobileExpanded] = useState(false);
  const ticketState: TradeTicketState = scenarioState === "empty" || scenarioState === "ready" || scenarioState === "logged-out" || scenarioState === "zero-stake" ? "ready" : scenarioState;
  const chooseState = (next: CultureSlipScenarioState) => {
    setScenarioState(next);
    setSelections(next === "empty" ? [] : selections.length ? selections : allSelections.slice(0, 1));
    setStake(next === "zero-stake" ? 0 : 10);
  };
  const chooseCount = (count: number) => {
    setSelections(allSelections.slice(0, count));
    setScenarioState(count === 0 ? "empty" : scenarioState === "empty" ? "ready" : scenarioState);
  };
  const remove = (contractId: string) => setSelections((current) => current.filter((selection) => selection.contractId !== contractId));
  const multiplier = selections.reduce((total, selection) => {
    const contract = market.contracts.find((item) => item.id === selection.contractId);
    return total * (contract ? contract[selection.side] : 1);
  }, 1);
  const sheetExpanded = mobileExpanded || scenarioState === "submitting";
  const renderSlip = () => <MarketSlip market={market} selections={selections} stake={stake} setStake={setStake} authState={scenarioState === "logged-out" ? "logged-out" : "logged-in"} state={ticketState} onAuth={() => {}} onClear={() => chooseCount(0)} onRemove={remove} onSubmit={() => setScenarioState("success")} />;
  const launcher = <button type="button" className={`mobileSlipBar mobileSlipBar--ready phaseMobileSlipBar${scenarioState === "price-changed" ? " mobileSlipBar--priceChanged" : ""}${scenarioState === "repricing" ? " mobileSlipBar--repricing" : ""}`} aria-label="Open culture slip" aria-expanded={sheetExpanded} aria-busy={scenarioState === "repricing"} onClick={() => setMobileExpanded(true)}><span className="mobileSlipCount"><SlipCountTicker count={selections.length} /></span><span><strong>{selections.length === 1 ? "Pick" : "Picks"}</strong><small>{selections.length ? `$${stake} pays $${(stake * multiplier).toFixed(2)}` : "Add a selection to begin"}</small></span><LibraryIcon name="CaretDown" className="mobileSlipArrow" rotate={180} /></button>;
  if (focused && mobilePreview) return <div className="slipScenarioMobileStage slipScenarioFocusedRenderer">{sheetExpanded ? <div className="phaseMentionSlipSpecimen__sheet mobileSheet" role="dialog" aria-label="Culture slip"><MobileSheetHandle onDismiss={() => setMobileExpanded(false)} />{renderSlip()}</div> : launcher}</div>;
  if (focused) return <div className="phaseActualComponent phaseActualComponent--trade-ticket slipScenarioFocusedRenderer">{renderSlip()}</div>;
  return <div className="phaseSlipComparison phaseCultureScenario">
    <div className="slipScenarioControlGroup slipScenarioControlGroup--state"><span className="phaseStateControlGroup__label">Scenario state</span><div className="phaseStateTabs" role="tablist" aria-label="Culture slip state">{CULTURE_SLIP_SCENARIO_STATES.map((item) => <button key={item.id} type="button" role="tab" aria-selected={scenarioState === item.id} onClick={() => chooseState(item.id)}>{item.label}</button>)}</div></div>
    <div className="phaseStateControlGroup"><span className="phaseStateControlGroup__label">Leg count</span><div className="phaseStateTabs" role="tablist" aria-label="Leg count">{SLIP_PICK_COUNT_OPTIONS.filter((item) => Number(item.key) <= allSelections.length).map((item) => <button key={item.key} type="button" role="tab" aria-selected={selections.length === Number(item.key)} onClick={() => chooseCount(Number(item.key))}>{item.label}</button>)}</div></div>
    <div className="slipScenarioVariants"><section><h3>Desktop embedded panel</h3><div className="phaseActualComponent phaseActualComponent--trade-ticket">{renderSlip()}</div></section><section><h3>Mobile floating bar and bottom sheet</h3><div className="slipScenarioMobileStage">{sheetExpanded ? <div className="phaseMentionSlipSpecimen__sheet mobileSheet" role="dialog" aria-label="Culture slip"><MobileSheetHandle onDismiss={() => setMobileExpanded(false)} />{renderSlip()}</div> : launcher}</div></section></div>
  </div>;
}

type PortfolioAuditOption = {
  key: string;
  specimen: string;
  label: string;
  note: string;
  groupKey?: string;
  groupLabel?: string;
  choiceLabel?: string;
  auditKind?: "crypto" | "culture";
  lifecycle?: "active" | "settling" | "won" | "lost" | "voided";
  composition?: "single-window" | "multi-window";
};

const PORTFOLIO_AUDIT_SPORTS: PortfolioAuditOption[] = [
  { key: "nfl-single-pregame", specimen: "phi-ml-pre", label: "NFL moneyline · Pregame", groupKey: "moneyline", groupLabel: "Moneyline", choiceLabel: "Pregame", note: "Card shows the scheduled matchup and potential payout; detail carries the full pick definition and pregame timing." },
  { key: "nfl-single-live", specimen: "chiefs-winner-single", label: "NFL moneyline · Live", groupKey: "moneyline", groupLabel: "Moneyline", choiceLabel: "Live", note: "Card adds live score/status. Detail adds the box score and only the progress treatment that is meaningful for the market." },
  { key: "nfl-single-won", specimen: "chiefs-winner-resolved", label: "NFL moneyline · Won", groupKey: "moneyline", groupLabel: "Moneyline", choiceLabel: "Won", note: "Resolved card leads with the return; detail explains the official result and settlement." },
  { key: "nfl-single-lost", specimen: "ravens-winner-lost", label: "NFL moneyline · Lost", groupKey: "moneyline", groupLabel: "Moneyline", choiceLabel: "Lost", note: "The card names the settled loss without implying a refund; detail anchors the result to the official final score." },

  { key: "nfl-spread-pregame", specimen: "sf-spread-pre", label: "NFL spread · Pregame", groupKey: "spread", groupLabel: "Spread / puck line", choiceLabel: "NFL · Pregame", note: "The scheduled card carries the selected line and matchup time without implying live progress." },
  { key: "nfl-spread-live", specimen: "kc-spread-single", label: "NFL spread · Live", groupKey: "spread", groupLabel: "Spread / puck line", choiceLabel: "NFL · Live", note: "A live spread keeps the official score and selected line together without showing a premature result rail." },
  { key: "nfl-single-push", specimen: "chiefs-spread-push", label: "NFL spread · Push", groupKey: "spread", groupLabel: "Spread / puck line", choiceLabel: "NFL · Push", note: "The stake is returned. The detail explains that the final margin landed exactly on the spread." },
  { key: "nhl-single", specimen: "nhl-spread-single", label: "NHL puck line · Pregame", groupKey: "spread", groupLabel: "Spread / puck line", choiceLabel: "NHL · Pregame", note: "Uses the shared entry contract with hockey-specific puck-line, score, and status context." },

  { key: "nfl-total-pregame", specimen: "sf-total-under", label: "NFL total · Pregame", groupKey: "total", groupLabel: "Full-game total", choiceLabel: "NFL · Pregame", note: "The scheduled total keeps its Over/Under side, line, matchup, and potential payout visible." },
  { key: "nfl-total-live", specimen: "kc-total-single", label: "NFL total · Live", groupKey: "total", groupLabel: "Full-game total", choiceLabel: "NFL · Live", note: "A live total may show numeric score progress while the final Over/Under result remains unsettled." },
  { key: "nfl-total-won", specimen: "min-total-won", label: "NFL total · Won", groupKey: "total", groupLabel: "Full-game total", choiceLabel: "NFL · Won", note: "The settled total pairs the official final score with the winning Over selection and return." },
  { key: "nba-single", specimen: "nba-total-single", label: "NBA total · Pregame", groupKey: "total", groupLabel: "Full-game total", choiceLabel: "NBA · Pregame", note: "Uses the shared entry contract with basketball scoring and period context." },

  { key: "nfl-game-prop-pregame", specimen: "first-half-total-pre", label: "NFL game prop · Pregame", groupKey: "game-prop", groupLabel: "Game props", choiceLabel: "First-half total · Pregame", note: "An event-level prop stays distinct from the full-game total and settles from first-half scoring evidence." },

  { key: "nfl-prop-pregame", specimen: "phi-atd-pre", label: "NFL player prop · Pregame", groupKey: "player-prop", groupLabel: "Player props", choiceLabel: "Anytime TD · Pregame", note: "A scheduled anytime-touchdown selection shows the player, matchup, and potential payout without a progress treatment." },
  { key: "nfl-prop-live-atd", specimen: "kelce-atd-single", label: "NFL player prop · Live touchdown", groupKey: "player-prop", groupLabel: "Player props", choiceLabel: "Anytime TD · Live", note: "The touchdown prop stays live until the player scores or the market can no longer win." },
  { key: "nfl-prop-live-passing", specimen: "mahomes-passing-single", label: "NFL player prop · Live passing yards", groupKey: "player-prop", groupLabel: "Player props", choiceLabel: "Passing yards · Live", note: "A countable passing-yards prop can show current progress toward the selected threshold." },
  { key: "nfl-prop-live-under", specimen: "cook-rush-under", label: "NFL player prop · Live rushing under", groupKey: "player-prop", groupLabel: "Player props", choiceLabel: "Rushing yards · Under", note: "An Under is a ceiling, not a target; it stays active only while the final result can still change." },
  { key: "nfl-prop-lost", specimen: "kelce-rec-under", label: "NFL player prop · Lost", groupKey: "player-prop", groupLabel: "Player props", choiceLabel: "Receptions · Lost", note: "A live Under that has already crossed its line settles as lost instead of continuing to look in play." },
  { key: "nfl-single-void", specimen: "kelce-receptions-void", label: "NFL player prop · Void", groupKey: "player-prop", groupLabel: "Player props", choiceLabel: "Receptions · Void", note: "The stake is returned and the reason is explicit; a void is never styled as a loss." },

  { key: "nfl-combo-live", specimen: "sgp-kc-buf", label: "NFL combo · Live", groupKey: "combo", groupLabel: "Combo", choiceLabel: "Live", note: "The card summarizes one combined entry; detail preserves every pick and its individual live state, including dense 9-pick examples." },
  { key: "nfl-combo-won", specimen: "sgp-buf-kc-won", label: "NFL combo · Won", groupKey: "combo", groupLabel: "Combo", choiceLabel: "Won", note: "All legs resolve together and the combined return remains the primary result." },
  { key: "nfl-combo-lost", specimen: "sgp-cross-lost", label: "NFL combo · Lost", groupKey: "combo", groupLabel: "Combo", choiceLabel: "Lost", note: "Detail makes hit and miss outcomes scannable so the losing leg is unambiguous." },
  { key: "nfl-combo-recalc", specimen: "sgp-recalc", label: "NFL combo · One pick voided", groupKey: "combo", groupLabel: "Combo", choiceLabel: "One pick voided", note: "Remove the voided leg from the multiplier and explain the recalculated payout." },
  { key: "nfl-combo-refund", specimen: "sgp-kelce-void", label: "NFL combo · Fully voided", groupKey: "combo", groupLabel: "Combo", choiceLabel: "Fully voided", note: "When every leg voids, return the full stake instead of showing a recalculated win." },

  { key: "nfl-delayed", specimen: "phi-ml-delayed", label: "NFL operation · Delayed", groupKey: "operations", groupLabel: "Operations", choiceLabel: "Delayed", note: "The entry remains active while the new or pending start time is communicated." },
  { key: "nfl-suspended", specimen: "phi-ml-suspended", label: "NFL operation · Game suspended", groupKey: "operations", groupLabel: "Operations", choiceLabel: "Game suspended", note: "Preserve score, quarter, and clock. Existing entries remain active while new picks are unavailable." },
  { key: "nfl-rescheduled", specimen: "phi-ml-rescheduled", label: "NFL operation · Rescheduled", groupKey: "operations", groupLabel: "Operations", choiceLabel: "Rescheduled", note: "Show the new date and whether the original pick carries over." },
  { key: "nfl-postponed", specimen: "phi-ml-postponed", label: "NFL operation · Postponed", groupKey: "operations", groupLabel: "Operations", choiceLabel: "Postponed", note: "Keep the entry active until an official schedule or settlement decision is available." },
  { key: "nfl-settlement", specimen: "phi-ml-settlement-pending", label: "NFL operation · Settlement pending", groupKey: "operations", groupLabel: "Operations", choiceLabel: "Settlement pending", note: "The scoreboard is final, but Portfolio stays active until the result is certified." },
  { key: "nfl-correction", specimen: "phi-stat-correction", label: "NFL operation · Stat corrected", groupKey: "operations", groupLabel: "Operations", choiceLabel: "Stat corrected", note: "Show the recalculated return and explain which official correction affected the entry." },
  { key: "nfl-no-contest", specimen: "phi-ml-no-contest", label: "NFL operation · No contest", groupKey: "operations", groupLabel: "Operations", choiceLabel: "No contest", note: "Affected picks void and the stake returns." },
  { key: "nfl-forfeit", specimen: "phi-ml-forfeit", label: "NFL operation · Forfeit", groupKey: "operations", groupLabel: "Operations", choiceLabel: "Forfeit", note: "Settle from explicit market rules rather than treating every market like a normal final." },
  { key: "nfl-canceled", specimen: "phi-ml-canceled", label: "NFL operation · Canceled", groupKey: "operations", groupLabel: "Operations", choiceLabel: "Canceled", note: "Close the entry, identify the refund, and do not leave it looking live." },
];

const PORTFOLIO_AUDIT_MENTIONS: PortfolioAuditOption[] = [
  { key: "mentions-scheduled", specimen: "ulta", label: "Mentions · Scheduled", groupKey: "mentions", groupLabel: "Mentions", choiceLabel: "Scheduled", note: "Card summarizes the phrase bundle and scheduled call; detail lists each Yes/No prediction." },
  { key: "mentions-live", specimen: "ulta-live", label: "Mentions · Live", groupKey: "mentions", groupLabel: "Mentions", choiceLabel: "Live", note: "Keep the entry active and distinguish phrases already mentioned from those still being monitored." },
  { key: "mentions-closed", specimen: "ulta-closed", label: "Mentions · Closed, settlement pending", groupKey: "mentions", groupLabel: "Mentions", choiceLabel: "Closed / pending", note: "The call has ended but results are not final; Portfolio remains active and clearly says settlement is pending." },
  { key: "mentions-won", specimen: "ulta-won", label: "Mentions · Won", groupKey: "mentions", groupLabel: "Mentions", choiceLabel: "Won", note: "Every Yes/No prediction matches the factual Mentioned / Not mentioned phrase result, so the combined entry pays." },
  { key: "mentions-lost", specimen: "ulta-lost", label: "Mentions · Lost", groupKey: "mentions", groupLabel: "Mentions", choiceLabel: "Lost", note: "At least one prediction disagrees with the factual phrase result, so the combined entry loses without implying a refund." },
  { key: "mentions-void", specimen: "ulta-void", label: "Mentions · Void", groupKey: "mentions", groupLabel: "Mentions", choiceLabel: "Void", note: "No phrase is treated as Mentioned or Not mentioned when the source is invalidated; every pick voids and the stake is returned." },
];

const PORTFOLIO_AUDIT_CONTESTS: PortfolioAuditOption[] = [
  { key: "contest-scheduled-one", specimen: "roster-nfl-sched-1", label: "Contest · Scheduled · 1 entry", groupKey: "one", groupLabel: "1 entry", choiceLabel: "Scheduled", note: "Card shows lock time, amount, and prize context; detail shows the submitted roster." },
  { key: "contest-live-one", specimen: "roster-nba-live-1", label: "Contest · Live · 1 entry", groupKey: "one", groupLabel: "1 entry", choiceLabel: "Live", note: "Card reports live rank/progress; detail explains the active roster and scoring." },
  { key: "contest-resolved-one", specimen: "roster-nba-res-1", label: "Contest · Resolved · 1 entry", groupKey: "one", groupLabel: "1 entry", choiceLabel: "Resolved", note: "Card leads with final placement or prize; detail shows the final roster result." },
  { key: "contest-scheduled-multi", specimen: "roster-nfl-sched-2", label: "Contest · Scheduled · Multiple entries", groupKey: "multiple", groupLabel: "Multiple entries", choiceLabel: "Scheduled", note: "Entry count stays visible and detail provides an entry switcher without duplicating cards." },
  { key: "contest-live-multi", specimen: "roster-nba-live-3", label: "Contest · Live · Multiple entries", groupKey: "multiple", groupLabel: "Multiple entries", choiceLabel: "Live", note: "Detail preserves the selected entry and makes switching among entries explicit." },
  { key: "contest-resolved-multi", specimen: "roster-nba-res-2", label: "Contest · Resolved · Multiple entries", groupKey: "multiple", groupLabel: "Multiple entries", choiceLabel: "Resolved", note: "Each submitted entry has its own result while the contest remains one Portfolio object." },
];

const PORTFOLIO_AUDIT_CRYPTO: PortfolioAuditOption[] = (["single-window", "multi-window"] as const).flatMap((composition) =>
  (["active", "settling", "won", "lost", "voided"] as const).map((lifecycle) => ({
    key: `crypto-${composition}-${lifecycle}`,
    specimen: `crypto-${composition}-${lifecycle}`,
    label: `Crypto · ${composition === "single-window" ? "Single window" : "Multiple windows"} · ${lifecycle[0].toUpperCase()}${lifecycle.slice(1)}`,
    groupKey: composition,
    groupLabel: composition === "single-window" ? "Single window" : "Multiple windows",
    choiceLabel: `${lifecycle[0].toUpperCase()}${lifecycle.slice(1)}`,
    note: lifecycle === "active"
      ? "Preserve each asset direction and timed-window boundary while the position is active."
      : lifecycle === "settling"
        ? "Freeze submitted directions while the reference prices are verified; do not imply a win or loss yet."
        : lifecycle === "voided"
          ? "Name the unavailable price window and return the affected stake without styling the entry as lost."
          : `Show the official closing-price outcome for every ${composition === "single-window" ? "asset" : "window"} and the final ${lifecycle} result.`,
    auditKind: "crypto" as const,
    lifecycle,
    composition,
  })),
);

const PORTFOLIO_AUDIT_CULTURE: PortfolioAuditOption[] = [
  { key: "culture-binary-active", specimen: "culture-bieber-active", label: "Culture · Binary · Open", groupKey: "binary", groupLabel: "Binary", choiceLabel: "Open", note: "The shipping card and panel preserve a Yes selection without inventing a date for an event whose timing is unknown." },
  { key: "culture-binary-resolved", specimen: "culture-bieber-won", label: "Culture · Binary · Resolved", groupKey: "binary", groupLabel: "Binary", choiceLabel: "Resolved", note: "The shipping resolved entry reports the confirmed real-world outcome and settled return." },
  { key: "culture-awards-active", specimen: "culture-awards-active", label: "Culture · Multi-outcome · Open", groupKey: "multi-outcome", groupLabel: "Multi-outcome", choiceLabel: "Open", note: "Independent Yes/No selections remain attached to the fixed awards ceremony." },
  { key: "culture-awards-resolved", specimen: "culture-awards-won", label: "Culture · Multi-outcome · Resolved", groupKey: "multi-outcome", groupLabel: "Multi-outcome", choiceLabel: "Resolved", note: "Every selected side is paired with its official award result in the shipping panel." },
];

const PORTFOLIO_SCENARIO_AUDIT = [
  { family: "Sports single", coverage: "Moneyline, spread/puck line, total, game prop, player prop; pregame, live, won, lost, push, void", desktop: "Summary card → right sidepanel", responsive: "Reflowed card → right sidepanel", mobile: "Summary card → bottom sheet", rule: "Market-specific detail: score for moneyline/spread, score + total for totals, progress only for countable props." },
  { family: "Sports operations", coverage: "Delayed, suspended, rescheduled, postponed, canceled, pending, corrected, no contest, forfeit", desktop: "Status remains visible in card and panel", responsive: "Same status in reflowed card and panel", mobile: "Same status and explanation in sheet", rule: "Event state and settlement state are separate; never infer a payout from Final alone." },
  { family: "Sports combo", coverage: "2–9 picks, live, won, lost, partial void, full refund", desktop: "Compact card; full leg list in panel", responsive: "Stacked card; full leg list in panel", mobile: "Compact card; scrollable sheet", rule: "One entry owns many legs. A void can reprice the combo or refund it when no valid legs remain." },
  { family: "Mentions", coverage: "Scheduled, live, closed/pending, resolved", desktop: "Phrase bundle card → right sidepanel", responsive: "Reflowed phrase card → right sidepanel", mobile: "Phrase bundle card → bottom sheet", rule: "Results are Mentioned / Not mentioned by phrase; operational unavailability is not an earnings-call lifecycle." },
  { family: "Crypto", coverage: "Single- and multi-window entries; active, settling, won, lost, voided", desktop: "Window summary card → right sidepanel", responsive: "Reflowed window card → right sidepanel", mobile: "Window summary card → bottom sheet", rule: "Every asset direction stays attached to its timed window; settling freezes terms and voids return affected stake." },
  { family: "Culture", coverage: "Binary and multi-outcome; open and resolved", desktop: "Shipping Culture card → right sidepanel", responsive: "Reflowed Culture card → right sidepanel", mobile: "Shipping Culture card → bottom sheet", rule: "Selections remain Yes/No; official results use market-specific facts, and unknown event timing is omitted." },
  { family: "Contest", coverage: "Scheduled, live, resolved; one or multiple entries", desktop: "Contest card → right sidepanel with entry switcher", responsive: "Reflowed card → sidepanel with entry switcher", mobile: "Contest card → bottom sheet with entry switcher", rule: "A contest is one Portfolio object; multiple submissions are entries within its detail, not duplicate portfolio cards." },
] as const;

type PortfolioPickCountOption = { key: string; label: string };
const PORTFOLIO_SPORTS_PICK_COUNT_OPTIONS: PortfolioPickCountOption[] = COMBO_SIZE_OPTIONS;
const PORTFOLIO_MENTIONS_PICK_COUNT_OPTIONS: PortfolioPickCountOption[] = Array.from(
  { length: 9 },
  (_, index) => ({ key: String(index + 1), label: String(index + 1) }),
);

function PortfolioAuditButtonGroup({ label, options, value, onChange, descriptionId }: { label: string; options: { key: string; label: string; option: PortfolioAuditOption }[]; value: string; onChange: (next: PortfolioAuditOption) => void; descriptionId?: string }) {
  return <fieldset className="portfolioAuditPicker__group" aria-describedby={descriptionId}><legend>{label}</legend><div className="portfolioAuditPicker__buttons">{options.map((item) => <button key={item.key} type="button" aria-pressed={item.key === value} onClick={() => onChange(item.option)}>{item.label}</button>)}</div></fieldset>;
}

function PortfolioPickCountControl({ domain, options, value, onChange }: { domain: string; options: PortfolioPickCountOption[]; value: PortfolioPickCountOption; onChange: (next: PortfolioPickCountOption) => void }) {
  const count = Number(value.key);
  return <fieldset className="portfolioAuditPicker__group portfolioAuditPicker__count">
    <legend>Picks in entry</legend>
    <div className="portfolioAuditPicker__buttons">{options.map((item) => <button key={item.key} type="button" aria-pressed={item.key === value.key} onClick={() => onChange(item)}>{item.label}</button>)}</div>
    <output className="srOnly" aria-live="polite">{count}-pick {domain} entry shown</output>
  </fieldset>;
}

function PortfolioAuditPicker({ label, groupLegend, choiceLegend, options, value, onChange, pickCount, pickCountOptions, onPickCountChange }: { label: string; groupLegend: string; choiceLegend: string; options: PortfolioAuditOption[]; value: PortfolioAuditOption; onChange: (next: PortfolioAuditOption) => void; pickCount?: PortfolioPickCountOption; pickCountOptions?: PortfolioPickCountOption[]; onPickCountChange?: (next: PortfolioPickCountOption) => void }) {
  const noteId = `portfolio-${label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-note`;
  const groups = options.reduce<{ key: string; label: string; options: PortfolioAuditOption[] }[]>((result, option) => {
    const key = option.groupKey ?? "all";
    const existing = result.find((group) => group.key === key);
    if (existing) existing.options.push(option);
    else result.push({ key, label: option.groupLabel ?? label, options: [option] });
    return result;
  }, []);
  const activeGroup = groups.find((group) => group.key === (value.groupKey ?? "all")) ?? groups[0];
  return <div className="portfolioAuditPicker" role="group" aria-label={label}>
    <span className="portfolioAuditPicker__label">{label}</span>
    {groups.length > 1 ? <PortfolioAuditButtonGroup label={groupLegend} options={groups.map((group) => ({ key: group.key, label: group.label, option: group.options[0] }))} value={activeGroup.key} onChange={onChange} /> : null}
    {pickCount && pickCountOptions && onPickCountChange ? <PortfolioPickCountControl domain={label.replace(" scenario", "")} options={pickCountOptions} value={pickCount} onChange={onPickCountChange} /> : null}
    <PortfolioAuditButtonGroup label={choiceLegend} options={activeGroup.options.map((option) => ({ key: option.key, label: option.choiceLabel ?? option.label, option }))} value={value.key} onChange={onChange} descriptionId={noteId} />
    <p className="portfolioAuditPicker__note" id={noteId}>{value.note}</p>
  </div>;
}

function SportsPortfolioAuditPicker({ options, value, onChange, pickCount, onPickCountChange }: { options: PortfolioAuditOption[]; value: PortfolioAuditOption; onChange: (next: PortfolioAuditOption) => void; pickCount: PortfolioPickCountOption; onPickCountChange: (next: PortfolioPickCountOption) => void }) {
  const entryTypeFor = (option: PortfolioAuditOption) => option.groupKey === "combo" ? "combo" : option.groupKey === "operations" ? "operations" : "single";
  const scenarioStageFor = (option: PortfolioAuditOption) => {
    const text = `${option.choiceLabel ?? ""} ${option.label}`.toLowerCase();
    return ["pregame", "live", "won", "lost", "push", "void", "pending", "resolved"].find((stage) => text.includes(stage)) ?? null;
  };
  const currentStage = scenarioStageFor(value);
  const preferredOption = (candidates: PortfolioAuditOption[]) => candidates.find((option) => currentStage && scenarioStageFor(option) === currentStage) ?? candidates[0];
  const entryTypes = [
    { key: "single", label: "Single" },
    { key: "combo", label: "Combo" },
    { key: "operations", label: "Operations" },
  ];
  const entryType = entryTypeFor(value);
  const singleGroups = options.filter((option) => entryTypeFor(option) === "single").reduce<{ key: string; label: string; options: PortfolioAuditOption[] }[]>((result, option) => {
    const key = option.groupKey ?? "single";
    const existing = result.find((group) => group.key === key);
    if (existing) existing.options.push(option);
    else result.push({ key, label: option.groupLabel ?? option.label, options: [option] });
    return result;
  }, []);
  const activeSingleGroup = singleGroups.find((group) => group.key === value.groupKey) ?? singleGroups[0];
  const activeOptions = entryType === "single" ? activeSingleGroup.options : options.filter((option) => entryTypeFor(option) === entryType);
  return <div className="portfolioAuditPicker portfolioAuditPicker--sports" role="group" aria-label="Sports scenario">
    <span className="portfolioAuditPicker__label">Sports scenario</span>
    <PortfolioAuditButtonGroup label="Scenario family" options={entryTypes.map((item) => { const candidates = options.filter((option) => entryTypeFor(option) === item.key); return { ...item, option: preferredOption(candidates) }; })} value={entryType} onChange={onChange} />
    {entryType === "single" ? <PortfolioAuditButtonGroup label="Selection type" options={singleGroups.map((group) => ({ key: group.key, label: group.label, option: preferredOption(group.options) }))} value={activeSingleGroup.key} onChange={onChange} /> : null}
    {entryType === "combo" ? <PortfolioPickCountControl domain="Sports combo" options={PORTFOLIO_SPORTS_PICK_COUNT_OPTIONS} value={pickCount} onChange={onPickCountChange} /> : null}
    <PortfolioAuditButtonGroup label={entryType === "operations" ? "Operational state" : "Lifecycle or example"} options={activeOptions.map((option) => ({ key: option.key, label: option.choiceLabel ?? option.label, option }))} value={value.key} onChange={onChange} descriptionId="portfolio-sports-scenario-note" />
    <p className="portfolioAuditPicker__note" id="portfolio-sports-scenario-note">{value.note}</p>
  </div>;
}

function PortfolioAuditPair({ option, viewport, phase, legCount }: { option: PortfolioAuditOption; viewport: PortfolioReviewViewport; phase: number; legCount?: number }) {
  const mobile = viewport === "mobile";
  const responsive = viewport === "responsive";
  const detailSurface = mobile ? "Mobile bottom sheet" : responsive ? "Responsive sidepanel" : "Desktop sidepanel";
  if (option.auditKind) return <div className={`portfolioAuditPair portfolioAuditPair--${viewport}`}>
    <article className="portfolioAuditPane"><header><span>Portfolio card</span></header><div className="portfolioAuditPane__frame"><PortfolioLifecycleAuditSpecimen option={option} detail={false} mobile={mobile} /></div></article>
    <article className="portfolioAuditPane"><header><span>{detailSurface}</span><strong>Inspect and understand</strong></header><div className="portfolioAuditPane__frame"><PortfolioLifecycleAuditSpecimen option={option} detail mobile={mobile} /></div></article>
  </div>;
  return <div className={`portfolioAuditPair portfolioAuditPair--${viewport}`}>
    <article className="portfolioAuditPane"><header><span>Portfolio card</span></header><div className="portfolioAuditPane__frame"><PortfolioSpecimenFrame specimen={option.specimen} phase={Math.max(phase, FINAL_DEMO_PHASE)} label={`${option.label} Portfolio card`} reviewViewport={viewport} legCount={legCount} /></div></article>
    <article className="portfolioAuditPane"><header><span>{detailSurface}</span><strong>Inspect and understand</strong></header><div className="portfolioAuditPane__frame"><PortfolioSpecimenFrame specimen={`panel:${option.specimen}`} phase={Math.max(phase, FINAL_DEMO_PHASE)} label={`${option.label} ${mobile ? "bottom sheet" : "sidepanel"}`} reviewViewport={viewport} legCount={legCount} /></div></article>
  </div>;
}

function PortfolioLifecycleAuditSpecimen({ option, detail, mobile }: { option: PortfolioAuditOption; detail: boolean; mobile: boolean }) {
  const lifecycle = option.lifecycle ?? "active";
  const resolved = lifecycle === "won" || lifecycle === "lost" || lifecycle === "voided";
  const status = lifecycle === "active" ? "Active" : lifecycle === "settling" ? "Settling" : lifecycle === "voided" ? "Voided" : lifecycle === "won" ? "Won" : "Lost";
  const title = option.composition === "multi-window" ? "BTC + ETH · 3 windows" : "BTC · 10:00–10:05";
  const rows = option.composition === "multi-window"
    ? ["10:00–10:05 · BTC Up", "10:05–10:10 · ETH Down", "10:10–10:15 · BTC Up"]
    : ["BTC Up · 10:00–10:05"];
  const message = lifecycle === "settling" ? "Reference prices are being verified. Submitted terms are locked." : lifecycle === "voided" ? "Reference price unavailable. Affected stake returned." : lifecycle === "lost" ? "Official results confirmed this entry lost." : lifecycle === "won" ? "Official results confirmed this entry won." : "Timed windows are still active.";
  return <div className={`portfolioLifecycleAudit${detail ? " portfolioLifecycleAudit--detail" : ""}${mobile && detail ? " portfolioLifecycleAudit--sheet" : ""}`}>
    {mobile && detail ? <span className="sheetHandle" aria-hidden="true" /> : null}
    <header><span className={`portfolioLifecycleAudit__icon portfolioLifecycleAudit__icon--${option.auditKind}`}>₿</span><div><strong>{title}</strong><small>Crypto position</small></div><b data-state={lifecycle}>{status}</b></header>
    <div className="portfolioLifecycleAudit__metrics"><span><strong>{option.composition === "multi-window" ? "3" : "1"}</strong><small>Windows</small></span><span><strong>{lifecycle === "voided" ? "$10" : "3.2x"}</strong><small>{lifecycle === "voided" ? "Returned" : "Multiplier"}</small></span>{resolved ? <span><strong>{lifecycle === "won" ? "$32" : lifecycle === "voided" ? "$10" : "$0"}</strong><small>{lifecycle === "won" ? "Won" : lifecycle === "voided" ? "Refunded" : "Return"}</small></span> : null}</div>
    {detail ? <><div className="portfolioLifecycleAudit__rows">{rows.map((row) => <div key={row}><span>{row}</span><strong>{lifecycle === "settling" ? "Pending" : lifecycle === "voided" ? "Void" : lifecycle === "lost" ? "Miss" : lifecycle === "won" ? "Hit" : "Live"}</strong></div>)}</div><p>{message}</p></> : <p>{message}</p>}
  </div>;
}

type PortfolioDomainKey = "sports" | "mentions" | "crypto" | "culture" | "contests";
const PORTFOLIO_DOMAIN_OPTIONS: ScenarioDomainOption<PortfolioDomainKey>[] = [
  { key: "sports", label: "Sports", note: "Singles, combos, league variants, and operational exceptions use one Portfolio card-and-detail contract." },
  { key: "mentions", label: "Mentions", note: "Phrase bundles retain their scheduled, live, settlement-pending, and resolved evidence inside the shared Portfolio shell." },
  { key: "crypto", label: "Crypto", note: "Single- and multi-window entries preserve every timed direction through active, settling, won, lost, and voided states." },
  { key: "culture", label: "Culture", note: "Binary and independently resolving multi-outcome entries use the shipping Portfolio card and detail renderer with market-specific facts." },
  { key: "contests", label: "Contests", note: "One Portfolio object owns one or multiple submissions, with entry switching contained inside its shared detail surface." },
];

function SharedPortfolioScenarioDocumentation({ phase }: { phase: number }) {
  const [domain, setDomain] = useSpecimenUrlState("portfolioDomain", PORTFOLIO_DOMAIN_OPTIONS);
  const [viewport, setViewport] = useSpecimenUrlState("portfolioViewport", PORTFOLIO_VIEWPORT_OPTIONS);
  const [sports, setSports] = useSpecimenUrlState("portfolioSports", PORTFOLIO_AUDIT_SPORTS);
  const [sportsPickCount, setSportsPickCount] = usePortfolioPickCountUrlState("portfolioSportsPicks", PORTFOLIO_SPORTS_PICK_COUNT_OPTIONS, "2", "comboSize");
  const [mentions, setMentions] = useSpecimenUrlState("portfolioMentions", PORTFOLIO_AUDIT_MENTIONS);
  const [mentionsPickCount, setMentionsPickCount] = usePortfolioPickCountUrlState("portfolioMentionsPicks", PORTFOLIO_MENTIONS_PICK_COUNT_OPTIONS, "8");
  const [crypto, setCrypto] = useSpecimenUrlState("portfolioCrypto", PORTFOLIO_AUDIT_CRYPTO);
  const [culture, setCulture] = useSpecimenUrlState("portfolioCulture", PORTFOLIO_AUDIT_CULTURE);
  const [contests, setContests] = useSpecimenUrlState("portfolioContests", PORTFOLIO_AUDIT_CONTESTS);
  const activeDomain = {
    sports: { label: "Sports scenario", groupLegend: "Selection type", choiceLegend: "Lifecycle or example", options: PORTFOLIO_AUDIT_SPORTS, value: sports, onChange: setSports },
    mentions: { label: "Mentions scenario", groupLegend: "Entry type", choiceLegend: "Lifecycle", options: PORTFOLIO_AUDIT_MENTIONS, value: mentions, onChange: setMentions },
    crypto: { label: "Crypto scenario", groupLegend: "Window structure", choiceLegend: "Lifecycle", options: PORTFOLIO_AUDIT_CRYPTO, value: crypto, onChange: setCrypto },
    culture: { label: "Culture scenario", groupLegend: "Market type", choiceLegend: "Lifecycle", options: PORTFOLIO_AUDIT_CULTURE, value: culture, onChange: setCulture },
    contests: { label: "Contest scenario", groupLegend: "Entry count", choiceLegend: "Lifecycle", options: PORTFOLIO_AUDIT_CONTESTS, value: contests, onChange: setContests },
  }[domain.key];
  const activeLegCount = domain.key === "mentions"
    ? Number(mentionsPickCount.key)
    : domain.key === "sports" && sports.groupKey === "combo"
      ? Number(sportsPickCount.key)
      : undefined;
  return <main className="phaseSpecimen slipScenarioPage portfolioScenarioPage">
    <header className="phaseSpecimenHeader"><span>Shared system · all launched verticals</span><h1>Portfolio scenarios</h1><p>A single contract for summary cards and entry details across sports, Mentions, Crypto, Culture, and contests. Each lifecycle is reviewed at desktop, responsive, and mobile widths.</p></header>
    <nav className="slipScenarioNav" aria-label="Portfolio scenario sections"><a href="#portfolio-scenarios">Portfolio scenarios</a><a href="#portfolio-coverage">Coverage</a></nav>
    <div className="portfolioAuditViewport"><span>Review viewport</span><div className="phaseStateTabs" role="group" aria-label="Portfolio review viewport">{PORTFOLIO_VIEWPORT_OPTIONS.map((item) => <button key={item.key} type="button" aria-pressed={viewport.key === item.key} onClick={() => setViewport(item)}>{item.label}</button>)}</div></div>
    <section className="slipScenarioSection" id="portfolio-scenarios">
      <ScenarioDomainTabs ariaLabel="Portfolio scenario domains" options={PORTFOLIO_DOMAIN_OPTIONS} value={domain} onChange={setDomain} tabIdPrefix="portfolio-domain" panelId="portfolio-scenarios-panel" />
      <div className="scenarioDomainPanel" id="portfolio-scenarios-panel" role="tabpanel" aria-labelledby={`portfolio-domain-tab-${domain.key}`}>
        <div className="scenarioDomainIntro"><strong>{domain.label} Portfolio</strong><p>{domain.note}</p></div>
        {domain.key === "sports"
          ? <SportsPortfolioAuditPicker options={PORTFOLIO_AUDIT_SPORTS} value={sports} onChange={setSports} pickCount={sportsPickCount} onPickCountChange={setSportsPickCount} />
          : <PortfolioAuditPicker label={activeDomain.label} groupLegend={activeDomain.groupLegend} choiceLegend={activeDomain.choiceLegend} options={activeDomain.options} value={activeDomain.value} onChange={activeDomain.onChange} pickCount={domain.key === "mentions" ? mentionsPickCount : undefined} pickCountOptions={domain.key === "mentions" ? PORTFOLIO_MENTIONS_PICK_COUNT_OPTIONS : undefined} onPickCountChange={domain.key === "mentions" ? setMentionsPickCount : undefined} />}
        <PortfolioAuditPair option={activeDomain.value} viewport={viewport.key} phase={phase} legCount={activeLegCount} />
      </div>
    </section>
    <section className="slipScenarioSection" id="portfolio-coverage"><div className="slipScenarioSection__head"><span>01</span><div><h2>Coverage matrix</h2><p>Every distinct entry shape, lifecycle, operational exception, and responsive destination is represented.</p></div></div><div className="slipScenarioTableWrap"><table className="slipScenarioTable"><thead><tr><th>Family</th><th>Coverage</th><th>Desktop</th><th>Responsive · 768px</th><th>Mobile</th><th>System rule</th></tr></thead><tbody>{PORTFOLIO_SCENARIO_AUDIT.map((row) => <tr key={row.family}><th scope="row">{row.family}</th><td>{row.coverage}</td><td>{row.desktop}</td><td>{row.responsive}</td><td>{row.mobile}</td><td>{row.rule}</td></tr>)}</tbody></table></div></section>
    <footer className="slipScenarioFooter">Reviewing from phase {phase}. Portfolio is shared infrastructure; domain composition and settlement rules remain owned by their source phases.</footer>
  </main>;
}

type CryptoSlipDocState = "empty" | "ready" | "partial" | "no-stake" | "submitting" | "submitted" | "settling" | "lost";

const CRYPTO_SLIP_WINDOWS = [
  { id: "10:00", label: "10:00–10:05", picks: [["BTC", "Up"], ["ETH", "Down"], ["SOL", "Up"]] },
  { id: "10:05", label: "10:05–10:10", picks: [["BTC", "Down"]] },
  { id: "10:10", label: "10:10–10:15", picks: [["BTC", "Up"], ["ETH", "Up"], ["SOL", "Down"]] },
] as const;

function CryptoSlipScenarioSpecimen({ initialState = "ready", initialWindowCount = 1, singleAsset = false, focused = false, mobilePreview = false }: { initialState?: CryptoSlipDocState; initialWindowCount?: number; singleAsset?: boolean; focused?: boolean; mobilePreview?: boolean } = {}) {
  const [state, setState] = useState<CryptoSlipDocState>(initialState);
  const [windowCount, setWindowCount] = useState(initialWindowCount);
  const [mobileExpanded, setMobileExpanded] = useState(true);
  const [removedWindowIds, setRemovedWindowIds] = useState<string[]>([]);
  const [selectionOverrides, setSelectionOverrides] = useState<Record<string, Record<string, "up" | "down">>>({});
  const [openMobileWindowId, setOpenMobileWindowId] = useState<string | null>(null);
  const [stakeAmount, setStakeAmount] = useState(10);
  const [useBonus, setUseBonus] = useState(true);
  const baseWindows = state === "empty" ? [] : state === "partial"
    ? [{ ...CRYPTO_SLIP_WINDOWS[0], picks: CRYPTO_SLIP_WINDOWS[0].picks.slice(0, 2) }]
    : singleAsset ? [CRYPTO_SLIP_WINDOWS[1]]
    : CRYPTO_SLIP_WINDOWS.slice(0, windowCount);
  const windows = baseWindows
    .filter((window) => !removedWindowIds.includes(window.id))
    .map((window) => ({
      ...window,
      selections: {
        ...Object.fromEntries(window.picks.map(([asset, direction]) => [asset.toLowerCase(), direction.toLowerCase()])),
        ...selectionOverrides[window.id],
      } as Record<string, "up" | "down">,
    }));
  const legCount = windows.reduce((total, window) => total + Object.keys(window.selections).length, 0);
  const multiplier = legCount ? Math.pow(1.5, legCount) : 0;
  const stake = state === "no-stake" ? 0 : stakeAmount;
  const payout = stake * multiplier;
  const isReceipt = state === "submitted" || state === "settling" || state === "lost";
  const resetWindowEdits = () => {
    setRemovedWindowIds([]);
    setSelectionOverrides({});
    setOpenMobileWindowId(null);
  };
  const removeWindow = (windowId: string) => {
    setRemovedWindowIds((current) => current.includes(windowId) ? current : [...current, windowId]);
    setOpenMobileWindowId((current) => current === windowId ? null : current);
  };
  const toggleDirection = (windowId: string, assetId: string, direction: "up" | "down") => {
    setSelectionOverrides((current) => ({
      ...current,
      [windowId]: { ...current[windowId], [assetId]: direction },
    }));
  };
  const addWindow = () => {
    if (state === "empty") {
      setState("ready");
      setWindowCount(1);
      resetWindowEdits();
      return;
    }
    if (removedWindowIds.length) {
      setRemovedWindowIds((current) => current.slice(0, -1));
      return;
    }
    setWindowCount((current) => Math.min(3, current + 1));
  };
  const editStake = (value: number) => {
    setStakeAmount(Math.max(0, value));
    if (state === "no-stake" && value > 0) setState("ready");
  };

  const slip = (mobile = false) => <div className={`cryptoSlipDoc${mobile ? " cryptoSlipDoc--mobile" : ""}`}>
    <header><strong>{windows.length ? `${windows.length} ${windows.length === 1 ? "window" : "windows"}` : "Your prediction"}</strong>{windows.length > 1 && !isReceipt ? <button type="button" onClick={() => setRemovedWindowIds(windows.map((window) => window.id))}>Clear all</button> : null}</header>
    <div className="cryptoSlipDoc__scrollArea">
      {windows.length === 0 ? <div className="cryptoSlipDoc__empty"><strong>Add an Up or Down prediction</strong><span>Choose one asset or all three assets in a timed window.</span></div> : <div className="cryptoSlipDoc__windows">
        {windows.map((window) => mobile ? <CryptoWindowSummary
          key={window.id}
          title={window.label}
          closesLabel={state === "settling" ? "settling" : null}
          selections={window.selections}
          isLive={false}
          hint={false}
          onRemove={isReceipt ? undefined : () => removeWindow(window.id)}
          open={!isReceipt && openMobileWindowId === window.id}
          onOpen={() => setOpenMobileWindowId(window.id)}
          onClose={() => setOpenMobileWindowId(null)}
        /> : <fieldset className="cryptoSlipSourceGroup" disabled={isReceipt} key={window.id}>
          <CryptoWindowGroup
            title={window.label}
            selections={window.selections}
            assetIds={["btc", "eth", "sol"]}
            large={false}
            isLive={false}
            onToggle={(assetId: string, direction: "up" | "down") => toggleDirection(window.id, assetId, direction)}
            onRemove={isReceipt ? undefined : () => removeWindow(window.id)}
          />
        </fieldset>)}
      </div>}
      {state === "partial" ? <div className="cryptoSlipDoc__warning" role="alert"><strong>Choose 1 asset or all 3</strong><span>A two-asset window cannot be submitted.</span></div> : null}
      {state === "settling" ? <div className="cryptoSlipDoc__notice"><strong>Settling latest window</strong><span>The entry is frozen while the closing prices are verified.</span></div> : null}
      {state === "lost" ? <div className="cryptoSlipDoc__notice cryptoSlipDoc__notice--lost"><strong>Entry lost</strong><span>One resolved direction missed. Remaining windows continue to resolve for the record.</span></div> : null}
      {!isReceipt && windows.length < 3 ? <button className="cryptoSlipDoc__addWindow" type="button" onClick={addWindow}><img src={cryptoAssetUrl(cryptoPlusIcon)} alt="" /><span>{windows.length ? "Add more selections" : "Add a window"}</span></button> : null}
    </div>
    {windows.length ? <footer>
      <div className="cryptoSlipDoc__totals"><strong>≈{multiplier.toFixed(2)}x</strong><span><strong>${stake} pays ~${payout.toFixed(2)}</strong><img src={cryptoAssetUrl(cryptoGearIcon)} alt="" /></span></div>
      {isReceipt ? <div className="cryptoSlipDoc__receipt"><strong>{state === "submitted" ? "Submitted" : state === "settling" ? "Entry in progress" : "Resolved"}</strong><button type="button">Share</button></div> : <><div className="cryptoSlipDoc__stake"><div><button type="button" onClick={() => editStake(stake + 5)}>+$5</button><button type="button" onClick={() => editStake(stake + 10)}>+$10</button><button type="button" onClick={() => editStake(stake + 15)}>+$15</button></div><label><span>$</span><input type="text" inputMode="numeric" aria-label="Stake amount" value={stake} onChange={(event) => editStake(Number.parseInt(event.target.value.replace(/[^0-9]/g, ""), 10) || 0)} /></label></div><div className="cryptoSlipDoc__bonus"><span><img src={cryptoAssetUrl(cryptoCoinsIcon)} alt="" />Use bonus credits · $23 available</span><button type="button" role="switch" aria-checked={useBonus} onClick={() => setUseBonus((current) => !current)}><i /></button></div><div className="cryptoSlipDoc__submitGroup"><button className="cryptoSlipDoc__submit" type="button" disabled={state === "partial" || state === "no-stake" || state === "submitting"}>{state === "submitting" ? "Submitting…" : "Submit entry"}</button>{!mobile ? <small>Profit paid out as withdrawable USDC</small> : null}</div></>}
    </footer> : null}
  </div>;

  const launcher = <button className="cryptoSlipLauncher" type="button" aria-expanded={mobileExpanded} onClick={() => setMobileExpanded((value) => !value)}><span>{windows.length}</span><span><strong>{windows.length ? "Windows" : "Add a selection"}</strong>{legCount ? <small>${stake} pays ~${payout.toFixed(2)}</small> : null}</span><img src={cryptoAssetUrl(cryptoCaretDown)} alt="" /></button>;

  if (focused && mobilePreview) return <div className="slipScenarioMobileStage cryptoSlipMobileStage slipScenarioFocusedRenderer">{mobileExpanded ? <div className="cryptoSlipDoc__sheet"><span className="sheetHandle" />{slip(true)}</div> : null}{launcher}</div>;
  if (focused) return <div className="cryptoSlipSpecimen slipScenarioFocusedRenderer">{slip()}</div>;

  return <div className="cryptoSlipSpecimen">
    <div className="slipScenarioControlGroup slipScenarioControlGroup--state"><span className="phaseStateControlGroup__label">Scenario state</span><div className="phaseStateTabs" role="tablist" aria-label="Crypto slip state">{(["empty", "ready", "partial", "no-stake", "submitting", "submitted", "settling", "lost"] as const).map((item) => <button key={item} type="button" role="tab" aria-selected={state === item} onClick={() => { setState(item); resetWindowEdits(); }}>{item.replace("-", " ")}</button>)}</div></div>
    <div className="cryptoSlipSpecimen__count"><span>Timed windows</span>{[1, 2, 3].map((count) => <button key={count} type="button" aria-pressed={windowCount === count} onClick={() => { setWindowCount(count); resetWindowEdits(); if (state === "empty" || state === "partial") setState("ready"); }}>{count}</button>)}</div>
    <div className="slipScenarioVariants">
      <section><h3>Desktop rail</h3>{slip()}</section>
      <section><h3>Mobile launcher + bottom sheet</h3><div className="slipScenarioMobileStage cryptoSlipMobileStage">{mobileExpanded ? <div className="cryptoSlipDoc__sheet"><span className="sheetHandle" />{slip(true)}</div> : null}{launcher}</div></section>
    </div>
  </div>;
}

type CrossVerticalScenario = "sports-mentions" | "mentions-crypto" | "culture-sports" | "crypto-sports";

const CROSS_VERTICAL_SCENARIOS = {
  "sports-mentions": { current: "Sports", attempted: "Mentions", attemptedPick: "AI · Yes" },
  "mentions-crypto": { current: "Mentions", attempted: "Crypto", attemptedPick: "BTC Up · 10:00–10:05" },
  "culture-sports": { current: "Culture", attempted: "Sports", attemptedPick: "Chiefs moneyline" },
  "crypto-sports": { current: "Crypto", attempted: "Sports", attemptedPick: "49ers moneyline" },
} as const;

function CrossVerticalSlipSpecimen({ game }: { game: Game }) {
  const [scenario, setScenario] = useState<CrossVerticalScenario>("sports-mentions");
  const data = CROSS_VERTICAL_SCENARIOS[scenario];
  const currentSlip = data.current === "Sports"
    ? <SportsSlipVariantsSpecimen game={game} reviewState="normal" reviewPicks="2" focused />
    : data.current === "Mentions"
      ? <MentionsSlipScenarioSpecimen initialState="ready" initialCount={2} focused />
      : data.current === "Culture"
        ? <CultureSlipScenarioSpecimen initialState="ready" initialCount={1} focused />
        : <CryptoSlipScenarioSpecimen initialState="ready" initialWindowCount={1} focused />;
  return <div className="crossVerticalSpecimen">
    <div className="phaseStateTabs" role="tablist" aria-label="Cross-vertical attempt">
      {(Object.keys(CROSS_VERTICAL_SCENARIOS) as CrossVerticalScenario[]).map((key) => <button key={key} type="button" role="tab" aria-selected={scenario === key} onClick={() => setScenario(key)}>{key.replace("-", " + ")}</button>)}
    </div>
    <div className="crossVerticalSpecimen__stage">
      <section className="crossVerticalSpecimen__current">
        <header><strong>Current {data.current} slip</strong><span>Preserved</span></header>
        {currentSlip}
      </section>
      <section className="crossVerticalSpecimen__decision">
        <div className="crossVerticalSpecimen__attempt"><span>Attempted selection</span><strong>{data.attemptedPick}</strong><small>{data.attempted}</small></div>
        <div className="crossVerticalSpecimen__resolution">
          <SlipProviderNotice tone="warning" title="These picks need separate slips" body={`${data.current} and ${data.attempted} picks can’t be combined.`} />
          <button type="button">Start {data.attempted} slip</button>
        </div>
      </section>
    </div>
  </div>;
}

type SlipRecoveryState = "stale" | "disconnected" | "reconnecting" | "session-expired" | "unknown-submit";

const SLIP_RECOVERY_STATES: Record<SlipRecoveryState, { title: string; detail: string; action: string; tone: string }> = {
  stale: { title: "Prices may be out of date", detail: "Selections and stake are preserved while fresh prices are requested.", action: "Refresh prices", tone: "warning" },
  disconnected: { title: "You’re offline", detail: "The 3-pick slip stays on this device. Submission remains unavailable until the connection returns.", action: "Retry connection", tone: "warning" },
  reconnecting: { title: "Reconnecting…", detail: "Keep the slip visible and lock editing only while current availability and prices are restored.", action: "Checking connection", tone: "progress" },
  "session-expired": { title: "Sign in to continue", detail: "The populated slip is preserved through authentication and restored after sign-in.", action: "Sign in", tone: "warning" },
  "unknown-submit": { title: "Checking submission result", detail: "The request may have completed. Do not submit again while the receipt is being recovered.", action: "Checking result…", tone: "critical" },
};

function SlipRecoverySpecimen() {
  const [state, setState] = useState<SlipRecoveryState>("unknown-submit");
  const recovery = SLIP_RECOVERY_STATES[state];
  return <div className="slipRecoverySpecimen">
    <div className="phaseStateTabs" role="tablist" aria-label="Slip recovery state">{(Object.keys(SLIP_RECOVERY_STATES) as SlipRecoveryState[]).map((item) => <button key={item} type="button" role="tab" aria-selected={state === item} onClick={() => setState(item)}>{item.replaceAll("-", " ")}</button>)}</div>
    <article className="slipRecoveryCard" data-tone={recovery.tone}><header><strong>3 picks</strong><span>$10 stake preserved</span></header><div className="slipRecoveryCard__selection"><span>PHI @ SF</span><strong>5.8x</strong></div><div className="slipRecoveryCard__message" role="status" aria-live="polite"><strong>{recovery.title}</strong><span>{recovery.detail}</span></div><button type="button" disabled={state === "reconnecting" || state === "unknown-submit"}>{recovery.action}</button>{state === "unknown-submit" ? <small>Submission key: LS-8F42 · retries reuse this key instead of creating a second entry.</small> : null}</article>
  </div>;
}

type SlipEligibilityState = "insufficient" | "minimum" | "maximum" | "bonus" | "location" | "kyc" | "responsible-play";

const SLIP_ELIGIBILITY_STATES: Record<SlipEligibilityState, { title: string; detail: string; action: string }> = {
  insufficient: { title: "Not enough balance", detail: "$7 available · $10 stake. Keep the picks and offer a deposit path.", action: "Add funds" },
  minimum: { title: "Minimum stake is $1", detail: "Show the rule beside the stake field and keep submission disabled.", action: "Set stake to $1" },
  maximum: { title: "Maximum stake is $500", detail: "Do not silently clamp the value; explain the allowed maximum.", action: "Set stake to $500" },
  bonus: { title: "Bonus credits not eligible", detail: "This market cannot use bonus credits. Cash balance and picks remain unchanged.", action: "Use cash balance" },
  location: { title: "Location verification required", detail: "Preserve the slip while location is checked. Do not imply the entry was submitted.", action: "Verify location" },
  kyc: { title: "Identity verification required", detail: "Preserve the slip and route to the required verification step.", action: "Verify identity" },
  "responsible-play": { title: "Play limit reached", detail: "Block further stake and provide the account-limit destination without urgency language.", action: "View limits" },
};

function SlipEligibilitySpecimen() {
  const [state, setState] = useState<SlipEligibilityState>("insufficient");
  const gate = SLIP_ELIGIBILITY_STATES[state];
  return <div className="slipEligibilitySpecimen">
    <div className="phaseStateTabs" role="tablist" aria-label="Account and eligibility state">{(Object.keys(SLIP_ELIGIBILITY_STATES) as SlipEligibilityState[]).map((item) => <button key={item} type="button" role="tab" aria-selected={state === item} onClick={() => setState(item)}>{item.replaceAll("-", " ")}</button>)}</div>
    <article className="slipEligibilityCard"><span className="slipEligibilityCard__eyebrow">Submission blocked · picks preserved</span><strong>{gate.title}</strong><p>{gate.detail}</p><div><span><small>Stake</small><b>$10</b></span><span><small>Potential payout</small><b>$58.00</b></span></div><button type="button">{gate.action}</button></article>
  </div>;
}

type WalletFundingScenario =
  | "no-funds"
  | "no-picks"
  | "no-credits"
  | "credits-available"
  | "credits-off"
  | "credit-funded"
  | "mixed-funded"
  | "insufficient-picks"
  | "credits-expiring"
  | "cash-funded"
  | "below-minimum"
  | "payout-cap"
  | "no-quote"
  | "cash-shortfall"
  | "submitting"
  | "submitted";

type WalletFundingFixture = {
  label: string;
  note: string;
  cash: number;
  credits: number;
  legs: number;
  stake: number;
  useCredits: boolean;
  creditCap?: number;
  expiring?: boolean;
  noQuote?: boolean;
  stage?: "editing" | "submitting" | "submitted";
};

const WALLET_FUNDING_FIXTURES: Record<WalletFundingScenario, WalletFundingFixture> = {
  "no-funds": { label: "No funds", note: "No cash or credits. The funding action replaces submission and the credit control stays hidden.", cash: 0, credits: 0, legs: 3, stake: 0, useCredits: false },
  "no-picks": { label: "No picks", note: "The slip is empty. Funding controls wait until the first selection is added.", cash: 48.08, credits: 23, legs: 0, stake: 0, useCredits: true },
  "no-credits": { label: "No bonus credits", note: "Cash is available, but a zero credit balance removes the bonus control entirely.", cash: 48.08, credits: 0, legs: 3, stake: 0, useCredits: false },
  "credits-available": { label: "Credits available · no stake", note: "Credits are selected and available; entering a stake reveals the profit-only payout treatment.", cash: 48.08, credits: 23, legs: 3, stake: 0, useCredits: true },
  "credits-off": { label: "Bonus credits toggled off", note: "Credits remain visible, but cash funds the entry and the normal payout calculation returns.", cash: 48.08, credits: 23, legs: 3, stake: 0, useCredits: false },
  "credit-funded": { label: "Credit-funded entry", note: "The entire $23 stake uses credits and the receipt preserves that funding source.", cash: 48.08, credits: 100, legs: 3, stake: 23, useCredits: true },
  "mixed-funded": { label: "Credits + cash", note: "Credits fund first up to the $50 fixture cap; cash covers the remaining $25 and both portions are disclosed.", cash: 48.08, credits: 100, legs: 3, stake: 75, useCredits: true, creditCap: 50 },
  "insufficient-picks": { label: "Not enough picks for credits", note: "Credits require three picks in this fixture. The blocked-looking action remains a working nudge back to selection.", cash: 48.08, credits: 100, legs: 1, stake: 25, useCredits: true },
  "credits-expiring": { label: "Credits expiring", note: "Expiry changes the supporting message, not the validity of an otherwise cash-funded entry.", cash: 48.08, credits: 23, legs: 3, stake: 0, useCredits: false, expiring: true },
  "cash-funded": { label: "Cash-funded entry", note: "Credits are available but off. Cash uses the ordinary multiplier and submit language.", cash: 48.08, credits: 23, legs: 3, stake: 40, useCredits: false },
  "below-minimum": { label: "Below minimum wager", note: "Keep the entered amount visible, explain the $1 minimum beside it, and disable submission.", cash: 48.08, credits: 23, legs: 3, stake: 0.5, useCredits: false },
  "payout-cap": { label: "Payout exceeds maximum", note: "Do not clamp or erase the stake. Explain the $999,999.99 payout cap and keep submission disabled.", cash: 300000, credits: 0, legs: 3, stake: 250000, useCredits: false },
  "no-quote": { label: "No quote", note: "Preserve picks and stake while the quote retries; a recovered quote restores the same configured entry.", cash: 48.08, credits: 23, legs: 3, stake: 10, useCredits: false, noQuote: true },
  "cash-shortfall": { label: "Insufficient cash top-up", note: "Credits apply first, then the exact remaining cash shortfall becomes the funding action.", cash: 20, credits: 23, legs: 3, stake: 60, useCredits: true },
  "submitting": { label: "Submitting", note: "Funding, stake, and picks lock while the request is in flight so a second entry cannot be created.", cash: 48.08, credits: 100, legs: 3, stake: 23, useCredits: true, stage: "submitting" },
  "submitted": { label: "Submitted receipt", note: "The receipt persists the funding source alongside wager, multiplier, and potential return.", cash: 48.08, credits: 100, legs: 3, stake: 23, useCredits: true, stage: "submitted" },
};

const WALLET_FUNDING_SCENARIO_ORDER = Object.keys(WALLET_FUNDING_FIXTURES) as WalletFundingScenario[];

const WALLET_AUDIT_SCENARIOS: Partial<Record<string, WalletFundingScenario>> = {
  "No funds": "no-funds",
  "Insufficient balance": "cash-shortfall",
  "No bonus credits": "no-credits",
  "Bonus credits available": "credits-available",
  "Bonus credits off": "credits-off",
  "Credit-funded entry": "credit-funded",
  "Credits + cash": "mixed-funded",
  "Credit pick minimum": "insufficient-picks",
  "Credits expiring": "credits-expiring",
  "Cash-funded entry": "cash-funded",
  "Minimum wager": "below-minimum",
  "Payout exceeds maximum": "payout-cap",
  "No quote": "no-quote",
};

const WALLET_FUNDING_DOMAIN_COPY = {
  sports: { selection: "KC @ BUF · Chiefs", detail: "Game winner" },
  mentions: { selection: "Datadog Q2 call · AI · Yes", detail: "Mention prediction" },
  culture: { selection: "Bieber baby gender · Yes", detail: "Culture market" },
  crypto: { selection: "10:00–10:05 · BTC Up", detail: "Price window" },
} as const;

function WalletFundingSlip({ fixture, domain = "sports", compact = false }: { fixture: WalletFundingFixture; domain?: keyof typeof WALLET_FUNDING_DOMAIN_COPY; compact?: boolean }) {
  const [cash, setCash] = useState(fixture.cash);
  const [credits] = useState(fixture.credits);
  const [legs, setLegs] = useState(fixture.legs);
  const [stake, setStake] = useState(fixture.stake);
  const [useCredits, setUseCredits] = useState(fixture.useCredits && fixture.credits > 0);
  const [quoteUnavailable, setQuoteUnavailable] = useState(Boolean(fixture.noQuote));
  const [submission, setSubmission] = useState<"editing" | "submitting" | "submitted">(fixture.stage ?? "editing");
  const [showCreditInfo, setShowCreditInfo] = useState(false);
  const submitTimer = useRef<number | null>(null);
  useEffect(() => () => {
    if (submitTimer.current !== null) window.clearTimeout(submitTimer.current);
  }, []);

  const creditCap = fixture.creditCap ?? 50;
  const multiplier = legs <= 0 ? 0 : legs === 1 ? 1.67 : legs === 2 ? 2.78 : legs === 3 ? 5.06 : 7.35;
  const creditCapacity = useCredits ? Math.min(credits, creditCap) : 0;
  const creditUsed = Math.min(stake, creditCapacity);
  const cashUsed = Math.max(0, stake - creditUsed);
  const shortfall = Math.max(0, cashUsed - cash);
  const creditReturn = creditUsed * Math.max(0, multiplier - 1);
  const cashReturn = cashUsed * multiplier;
  const payout = creditReturn + cashReturn;
  const displayMultiplier = stake > 0 ? payout / stake : useCredits && credits > 0 ? Math.max(0, multiplier - 1) : multiplier;
  const noFunds = cash <= 0 && credits <= 0;
  const noPicks = legs <= 0;
  const insufficientPicks = useCredits && credits > 0 && stake > 0 && legs < 3;
  const belowMinimum = stake > 0 && stake < 1;
  const exceedsPayoutCap = payout > 999999.99;
  const valid = !noFunds && !noPicks && stake >= 1 && !insufficientPicks && !belowMinimum && !exceedsPayoutCap && !quoteUnavailable && shortfall <= 0;
  const fundingLabel = creditUsed > 0 && cashUsed > 0 ? "Bonus credits + cash" : creditUsed > 0 ? "Bonus credits" : "Cash";
  const copy = WALLET_FUNDING_DOMAIN_COPY[domain];

  if (submission === "submitted") {
    return <article className={`walletFundingCard walletFundingReceipt${compact ? " walletFundingCard--compact" : ""}`}>
      <header><span className="walletFundingReceipt__mark"><LibraryIcon name="Check" /></span><div><strong>Submitted</strong><small>{domain === "crypto" ? `${legs} legs` : `${legs} picks`} · {fundingLabel}</small></div></header>
      <dl><div><dt>Wager</dt><dd>${stake.toFixed(2)}</dd></div><div><dt>Multiplier</dt><dd>{useCredits ? "≈" : ""}{displayMultiplier.toFixed(2)}x</dd></div><div><dt>To win</dt><dd>${payout.toFixed(2)}</dd></div><div><dt>Funding</dt><dd>{fundingLabel}</dd></div></dl>
      <div className="walletFundingReceipt__actions"><button type="button">Download</button><button type="button">Copy image</button><button type="button">Post on X</button></div>
      <button type="button" className="walletFundingReceipt__done" onClick={() => { setSubmission("editing"); setStake(0); }}>Done</button>
    </article>;
  }

  const primaryLabel = submission === "submitting"
    ? "Submitting"
    : noFunds
      ? "Add funds to make an entry"
      : noPicks
        ? "Add a selection"
        : insufficientPicks
          ? "Add more selections to use credits"
          : quoteUnavailable
            ? "Try quote again"
            : shortfall > 0
              ? `Deposit funds · $${shortfall.toFixed(2)} short`
              : creditUsed > 0 && cashUsed <= 0
                ? "Submit using bonus credits"
                : "Submit entry";
  const primaryDisabled = submission === "submitting" || (!valid && !noFunds && !noPicks && !insufficientPicks && !quoteUnavailable && shortfall <= 0);

  const handlePrimary = () => {
    if (noFunds) { setCash(48.08); return; }
    if (noPicks) { setLegs(1); return; }
    if (insufficientPicks) { setLegs(3); return; }
    if (quoteUnavailable) { setQuoteUnavailable(false); return; }
    if (shortfall > 0) { setCash((value) => value + shortfall); return; }
    if (!valid) return;
    setSubmission("submitting");
    submitTimer.current = window.setTimeout(() => {
      submitTimer.current = null;
      setSubmission("submitted");
    }, 1200);
  };

  return <article className={`walletFundingCard${compact ? " walletFundingCard--compact" : ""}${submission === "submitting" ? " walletFundingCard--busy" : ""}`}>
    <header className="walletFundingCard__head"><strong>{domain === "crypto" ? `${legs} ${legs === 1 ? "leg" : "legs"}` : `${legs} ${legs === 1 ? "pick" : "picks"}`}</strong>{legs > 1 ? <button type="button" onClick={() => { setLegs(0); setStake(0); }}>Clear all</button> : null}</header>
    {noPicks ? <button type="button" className="walletFundingCard__add" onClick={() => setLegs(1)}><LibraryIcon name="Plus" />Add a selection</button> : <>
      <div className="walletFundingCard__selection"><span><strong>{copy.selection}</strong><small>{copy.detail}</small></span><strong>{multiplier.toFixed(2)}x</strong></div>
      {legs > 1 ? <div className="walletFundingCard__more"><span>+{legs - 1} more {domain === "crypto" ? "legs" : "picks"}</span><small>Same configured entry</small></div> : null}
    </>}
    {insufficientPicks ? <button type="button" className="walletFundingCard__pickNudge" onClick={() => setLegs(3)}><LibraryIcon name="Plus" />Add {3 - legs} {3 - legs === 1 ? "selection" : "selections"} to use bonus credits</button> : null}
    {!noPicks ? <div className="walletFundingCard__totals"><strong>{useCredits && credits > 0 ? "≈" : ""}{displayMultiplier.toFixed(2)}x</strong><span>${stake.toFixed(2)} pays <strong>~${payout.toFixed(2)}</strong></span></div> : null}
    {!noPicks ? <div className="walletFundingCard__stake"><div>{[5, 10, 15].map((amount) => <button key={amount} type="button" onClick={() => setStake((value) => Number((value + amount).toFixed(2)))}>+${amount}</button>)}</div><label><span>$</span><input aria-label="Stake amount" inputMode="decimal" value={stake || ""} onChange={(event) => setStake(Math.max(0, Number(event.target.value.replace(/[^\d.]/g, "")) || 0))} /></label></div> : null}
    {credits > 0 && !noPicks ? <div className="walletFundingCard__bonus"><span><img src="/assets/icons/CoinsBonus.svg" alt="" /><span>Use bonus credits<small>${credits.toFixed(0)} {fixture.expiring ? "expiring soon" : "available"}</small></span><button type="button" className="walletFundingCard__info" aria-expanded={showCreditInfo} onClick={() => setShowCreditInfo((value) => !value)} aria-label="About bonus credits">i</button></span><button type="button" role="switch" aria-label="Use bonus credits" aria-checked={useCredits} className={useCredits ? "slipSwitch slipSwitch--on" : "slipSwitch"} onClick={() => setUseCredits((value) => !value)}><span className="slipSwitch__knob" /></button>{showCreditInfo ? <div className="walletFundingCard__creditInfo" role="status"><strong>Markets-only bonus credits</strong><span>If you win, credit profit pays out as withdrawable USDC. Fixture expiry: June 28 at 11:28pm EST.</span></div> : null}</div> : null}
    {creditUsed > 0 && !noPicks ? <div className="walletFundingCard__funding"><div><span>Bonus credits</span><strong>${creditUsed.toFixed(2)}</strong></div>{cashUsed > 0 ? <div><span>Cash</span><strong>${cashUsed.toFixed(2)}</strong></div> : null}<small>If you win, your credit profit pays out as withdrawable USDC.</small></div> : null}
    {fixture.expiring ? <div className="walletFundingCard__notice" data-tone="warning"><strong>Bonus credits expire soon</strong><span>Expiry is informational and does not change this cash calculation.</span></div> : null}
    {belowMinimum ? <div className="walletFundingCard__notice" data-tone="error"><strong>Minimum wager is $1</strong><span>Keep the entered amount available for correction.</span></div> : null}
    {exceedsPayoutCap ? <div className="walletFundingCard__notice" data-tone="error"><strong>Exceeds maximum payout of $999,999.99</strong><span>Reduce the stake; the prototype does not silently clamp it.</span></div> : null}
    {quoteUnavailable ? <div className="walletFundingCard__notice" data-tone="warning"><strong>No quote available</strong><span>Try again in a few seconds. Picks, funding, and stake stay unchanged.</span></div> : null}
    {shortfall > 0 ? <div className="walletFundingCard__notice" data-tone="error"><strong>${shortfall.toFixed(2)} more cash required</strong><span>Credits have already been applied up to the available balance and fixture cap.</span></div> : null}
    {!noPicks ? <button type="button" className={`walletFundingCard__primary${submission === "submitting" ? " walletFundingCard__primary--loading" : ""}`} disabled={primaryDisabled} aria-busy={submission === "submitting"} onClick={handlePrimary}>{submission === "submitting" ? <><span className="buttonSpinner" aria-hidden="true" />Submitting</> : primaryLabel}</button> : null}
  </article>;
}

function WalletFundingScenarioSpecimen({ initialScenario = "credits-available", compact = false, domain = "sports" }: { initialScenario?: WalletFundingScenario; compact?: boolean; domain?: keyof typeof WALLET_FUNDING_DOMAIN_COPY }) {
  const [scenario, setScenario] = useState<WalletFundingScenario>(initialScenario);
  const fixture = WALLET_FUNDING_FIXTURES[scenario];
  return <div className={`walletFundingSpecimen${compact ? " walletFundingSpecimen--compact" : ""}`}>
    {!compact ? <div className="walletFundingSpecimen__controls"><label><span>Funding scenario</span><select value={scenario} onChange={(event) => setScenario(event.target.value as WalletFundingScenario)}>{WALLET_FUNDING_SCENARIO_ORDER.map((item) => <option value={item} key={item}>{WALLET_FUNDING_FIXTURES[item].label}</option>)}</select><small>{fixture.note}</small></label><aside><strong>Fixture policy</strong><p>The earlier wallet review used a $50 credit cap, three-pick credit minimum, $1 minimum wager, and $999,999.99 payout cap. These values are adjustable product policy; the visible behavior is the shared contract.</p></aside></div> : null}
    <WalletFundingSlip key={`${scenario}-${domain}`} fixture={fixture} domain={domain} compact={compact} />
  </div>;
}

const SLIP_ACCESSIBILITY_AUDIT = [
  { surface: "Live entry progress", announcement: "Announce meaningful state changes once; do not announce every simulated tick.", keyboard: "No focus movement for passive updates.", motion: "No pulsing marker in settled states; throttle live motion." },
  { surface: "Live audio", announcement: "Announce confirmed phrase updates after a complete phrase, not word by word.", keyboard: "Playback controls retain logical order.", motion: "Reduced motion removes auto-scrolling and animated emphasis." },
  { surface: "Odds or payout change", announcement: "Announce old and new values only when the user’s configured slip changes.", keyboard: "Acceptance action is reachable and clearly named.", motion: "Replace flashes with a persistent change label." },
  { surface: "Mobile bottom sheet", announcement: "Name the dialog and its pick count when opened.", keyboard: "Trap focus, support dismissal, and return focus to the launcher.", motion: "Reduced motion uses a direct appearance instead of a slide." },
  { surface: "Submission result unknown", announcement: "Announce that verification is in progress and duplicate submission is blocked.", keyboard: "Disabled submit is not the only explanation; recovery status stays readable.", motion: "Use a static progress label when reduced motion is enabled." },
] as const;

function SlipAccessibilityMatrix() {
  return <div className="slipAccessibilityMatrix"><table><thead><tr><th>Surface</th><th>Live announcement</th><th>Focus and keyboard</th><th>Reduced motion</th></tr></thead><tbody>{SLIP_ACCESSIBILITY_AUDIT.map((row) => <tr key={row.surface}><th scope="row">{row.surface}</th><td>{row.announcement}</td><td>{row.keyboard}</td><td>{row.motion}</td></tr>)}</tbody></table></div>;
}

const SLIP_SCENARIO_AUDIT_BASE = [
  { category: "Composition", scenario: "Empty", sports: "Yes", mentions: "Yes", crypto: "Yes", behavior: "Show an empty prompt; do not render stake or payout totals." },
  { category: "Composition", scenario: "One pick", sports: "Yes", mentions: "Yes", crypto: "1 asset", behavior: "Use a singular count, omit Clear all, do not add a divider below the only selection, and allow Add more selections as a nudge when another pick is available." },
  { category: "Composition", scenario: "Multiple picks", sports: "2–9", mentions: "2–all", crypto: "1–3 windows", behavior: "Show a plural count, Clear all, removal, combined multiplier, and a scrollable selection region when needed. Omit the Add more nudge once the slip has multiple picks." },
  { category: "Composition", scenario: "All available selected", sports: "N/A", mentions: "Yes", crypto: "3 windows max", behavior: "Keep the Add more nudge absent when the current context has no remaining selections." },
  { category: "Composition", scenario: "Grouped selections", sports: "By matchup", mentions: "By earnings call", crypto: "By timed window", behavior: "Preserve the domain grouping in the editable slip, receipt, and entry snapshot." },
  { category: "Rules", scenario: "Cross-group combo", sports: "One matchup", mentions: "One call", crypto: "Across windows", behavior: "Sports and Mentions stay inside their source event. Crypto intentionally combines supported timed windows." },
  { category: "Rules", scenario: "Mutually exclusive picks", sports: "Cannot combine", mentions: "Replace side", crypto: "Replace direction", behavior: "Use a conflict only when both picks cannot coexist; otherwise replace the prior Yes/No or Up/Down selection." },
  { category: "Rules", scenario: "Partial timed-window combo", sports: "N/A", mentions: "N/A", crypto: "Invalid", behavior: "A crypto window may contain one asset or the complete BTC + ETH + SOL set, never two of three." },
  { category: "Rules", scenario: "Maximum composition", sports: "9 picks", mentions: "All phrases", crypto: "3 windows", behavior: "Stop adding at the product limit and remove the Add more action." },
  { category: "Rules", scenario: "Mixed vertical attempt", sports: "Separate slip", mentions: "Separate slip", crypto: "Separate slip", behavior: "Do not combine picks across verticals. Preserve the existing slip, reject the attempted pick, and offer to start a separate domain slip." },
  { category: "Account", scenario: "Logged out", sports: "Yes", mentions: "Yes", crypto: "Yes", behavior: "Preserve the configured slip and route the primary action through account creation." },
  { category: "Account", scenario: "Session expired", sports: "Yes", mentions: "Yes", crypto: "Yes", behavior: "Preserve the populated slip through authentication and restore it after sign-in." },
  { category: "Eligibility", scenario: "Insufficient balance", sports: "Yes", mentions: "Yes", crypto: "Yes", behavior: "Keep picks and stake visible, disable submission, and provide the deposit path." },
  { category: "Eligibility", scenario: "Location / identity restriction", sports: "Yes", mentions: "Yes", crypto: "Yes", behavior: "Preserve the slip while verification completes; clearly distinguish blocked from submitted." },
  { category: "Eligibility", scenario: "Responsible-play limit", sports: "Yes", mentions: "Yes", crypto: "Yes", behavior: "Block further stake and link to limits without using urgency or loss-chasing language." },
  { category: "Funding", scenario: "No funds", sports: "Yes", mentions: "Yes", crypto: "Yes", behavior: "Hide the bonus-credit control when both balances are zero and replace submission with the approved add-funds path." },
  { category: "Stake", scenario: "No stake", sports: "Yes", mentions: "Yes", crypto: "Yes", behavior: "Keep the slip editable and disable submission until an amount is entered." },
  { category: "Stake", scenario: "Minimum wager", sports: "Yes", mentions: "Yes", crypto: "Yes", behavior: "Keep a sub-minimum amount visible, identify the $1 fixture minimum beside the field, and disable submission without silently correcting it." },
  { category: "Stake", scenario: "Payout exceeds maximum", sports: "Yes", mentions: "Yes", crypto: "Yes", behavior: "Preserve the entered stake, state the $999,999.99 fixture payout cap, and require the user to reduce the amount." },
  { category: "Funding", scenario: "No bonus credits", sports: "Yes", mentions: "Yes", crypto: "Yes", behavior: "When the credit balance is zero, remove the bonus-credit row and keep the ordinary cash flow intact." },
  { category: "Funding", scenario: "Bonus credits available", sports: "Yes", mentions: "Yes", crypto: "Yes", behavior: "Show the available balance, funding switch, and profit-only payout explanation before submission." },
  { category: "Funding", scenario: "Bonus credits off", sports: "Yes", mentions: "Yes", crypto: "Yes", behavior: "Keep credits visible but restore an otherwise valid cash calculation when the switch is off." },
  { category: "Funding", scenario: "Credit-funded entry", sports: "Yes", mentions: "Yes", crypto: "Yes", behavior: "Use credits for the full eligible stake, calculate only the credit profit as return, and persist the funding source into confirmation." },
  { category: "Funding", scenario: "Credits + cash", sports: "Policy", mentions: "Policy", crypto: "Policy", behavior: "When mixed funding is permitted, apply credits first, disclose both allocations, and calculate each portion with its own return rule." },
  { category: "Funding", scenario: "Credit pick minimum", sports: "Policy", mentions: "Policy", crypto: "Policy", behavior: "When credits require more picks than cash, block credit submission but keep the add-selection nudge actionable." },
  { category: "Funding", scenario: "Credits expiring", sports: "Yes", mentions: "Yes", crypto: "Yes", behavior: "Show the expiry warning and exact date in supporting information without invalidating an otherwise eligible entry." },
  { category: "Funding", scenario: "Cash-funded entry", sports: "Yes", mentions: "Yes", crypto: "Yes", behavior: "Use the standard multiplier and payout calculation, ordinary submit copy, and a cash funding label in confirmation." },
  { category: "Pricing", scenario: "Price changed", sports: "Yes", mentions: "Yes", crypto: "Yes", behavior: "Call out the new price and require explicit acceptance before submission." },
  { category: "Pricing", scenario: "Repricing", sports: "Yes", mentions: "Yes", crypto: "Closing feed", behavior: "Show checking-price feedback in the expanded slip and collapsed launcher; never present a stale payout as final." },
  { category: "Pricing", scenario: "No quote", sports: "Yes", mentions: "Yes", crypto: "Yes", behavior: "Preserve picks, funding, and stake while requesting a fresh quote; a recovered quote restores the same configured entry." },
  { category: "Availability", scenario: "Price unavailable", sports: "Yes", mentions: "Yes", crypto: "Yes", behavior: "Disable submission and offer a retry-oriented explanation." },
  { category: "Availability", scenario: "Market unavailable", sports: "Market suspended", mentions: "Temporarily unavailable", crypto: "Window unavailable", behavior: "Keep the selection visible, block submission, and use domain-appropriate language rather than mislabeling event lifecycle." },
  { category: "Recovery", scenario: "Stale / disconnected data", sports: "Yes", mentions: "Yes", crypto: "Yes", behavior: "Preserve picks and stake, label stale values, and block submission until current availability and prices return." },
  { category: "Recovery", scenario: "Reconnecting", sports: "Yes", mentions: "Yes", crypto: "Yes", behavior: "Keep the slip visible while restoring current prices; avoid clearing or recreating selections." },
  { category: "Recovery", scenario: "Submission result unknown", sports: "Yes", mentions: "Yes", crypto: "Yes", behavior: "Lock repeat submission, recover by idempotency key, and show a receipt or retry only after the original result is known." },
  { category: "Submission", scenario: "Submitting", sports: "Yes", mentions: "Yes", crypto: "Yes", behavior: "Keep the mobile sheet expanded, show in-action progress, and prevent duplicate submission." },
  { category: "Submission", scenario: "Submitted", sports: "Yes", mentions: "Yes", crypto: "Yes", behavior: "Replace editing controls with an immutable receipt and sharing state." },
  { category: "Settlement", scenario: "Awaiting settlement", sports: "Pending", mentions: "Call closed", crypto: "Window settling", behavior: "Freeze the submitted terms, keep the entry active, and say what result is still being verified." },
  { category: "Settlement", scenario: "Early combo loss", sports: "Rule-dependent", mentions: "Rule-dependent", crypto: "Yes", behavior: "Crypto may mark the combo lost when one resolved direction misses while later windows continue resolving for the record." },
  { category: "Interaction", scenario: "Remove a pick", sports: "Yes", mentions: "Yes", crypto: "Window card", behavior: "Pointer surfaces use a remove control; coarse-pointer mobile surfaces support swipe to delete. Crypto removes the timed-window card." },
  { category: "Responsive", scenario: "Desktop embedded / floating", sports: "Both", mentions: "Embedded", crypto: "Rail", behavior: "Use the same content contract inside the product-appropriate desktop container." },
  { category: "Responsive", scenario: "Mobile collapsed / expanded", sports: "Bar + sheet", mentions: "Bar + sheet", crypto: "Bar + sheet", behavior: "Collapsed state summarizes count and payout; expanded state is a bottom sheet with a drag handle." },
] as const;

const CULTURE_SLIP_SCENARIO_COVERAGE: Record<string, string> = {
  "Multiple picks": "2–all outcomes",
  "All available selected": "Yes",
  "Grouped selections": "By event",
  "Cross-group combo": "One event",
  "Partial timed-window combo": "N/A",
  "Maximum composition": "All outcomes",
  "Market unavailable": "Market unavailable",
  "Awaiting settlement": "Event resolving",
  "Early combo loss": "Rule-dependent",
  "Desktop embedded / floating": "Embedded",
  "Mobile collapsed / expanded": "Bar + sheet",
};

const SLIP_SCENARIO_AUDIT = SLIP_SCENARIO_AUDIT_BASE.map((row) => ({
  ...row,
  culture: CULTURE_SLIP_SCENARIO_COVERAGE[row.scenario] ?? row.mentions,
}));

type SlipScenarioAuditRow = (typeof SLIP_SCENARIO_AUDIT)[number];
type SlipScenarioDomain = "sports" | "mentions" | "culture" | "crypto";

const SLIP_SCENARIO_DOMAIN_LABELS: Record<SlipScenarioDomain, string> = {
  sports: "Sports",
  mentions: "Mentions",
  culture: "Culture",
  crypto: "Crypto",
};

const SHARED_SCENARIO_EXAMPLES = new Set<string>([
  "Mixed vertical attempt",
  "Session expired",
  "Insufficient balance",
  "Location / identity restriction",
  "Responsible-play limit",
  "Stale / disconnected data",
  "Reconnecting",
  "Submission result unknown",
]);

function scenarioUsesSharedExample(row: SlipScenarioAuditRow, domain: SlipScenarioDomain) {
  if (SHARED_SCENARIO_EXAMPLES.has(row.scenario)) return true;
  if (domain === "crypto" && ["Logged out", "Price changed", "Repricing", "Price unavailable", "Market unavailable"].includes(row.scenario)) return true;
  if (domain !== "crypto" && ["Awaiting settlement", "Early combo loss"].includes(row.scenario)) return true;
  return false;
}

function sharedScenarioAction(scenario: string) {
  if (scenario === "Mixed vertical attempt") return "Start separate slip";
  if (scenario === "Logged out") return "Sign up to submit";
  if (scenario === "Session expired") return "Sign in";
  if (scenario === "Insufficient balance") return "Add funds";
  if (scenario === "Location / identity restriction") return "Verify eligibility";
  if (scenario === "Responsible-play limit") return "View limits";
  if (scenario === "Price changed") return "Accept new price";
  if (scenario === "Price unavailable" || scenario === "Market unavailable") return "View alternatives";
  if (scenario === "Stale / disconnected data") return "Refresh prices";
  if (scenario === "Awaiting settlement" || scenario === "Early combo loss") return "View entry";
  return "Checking…";
}

function SharedSlipScenarioExample({ row, domain }: { row: SlipScenarioAuditRow; domain: SlipScenarioDomain }) {
  const domainLabel = SLIP_SCENARIO_DOMAIN_LABELS[domain];
  const selection = domain === "sports" ? "PHI @ SF · 3 picks" : domain === "mentions" ? "Datadog Q2 call · 3 picks" : domain === "culture" ? "Bieber baby gender · Yes" : "10:00–10:15 · 2 windows";
  const disabled = ["Repricing", "Reconnecting", "Submission result unknown", "Awaiting settlement", "Early combo loss"].includes(row.scenario);
  return <div className="slipScenarioSharedCard">
    <header><strong>{domainLabel} slip</strong><span>{row[domain]}</span></header>
    <div className="slipScenarioSharedCard__selection"><span>{selection}</span><strong>5.8x</strong></div>
    <div className="slipScenarioSharedCard__message" role="status"><strong>{row.scenario}</strong><span>{row.behavior}</span></div>
    <button type="button" disabled={disabled}>{sharedScenarioAction(row.scenario)}</button>
  </div>;
}

function sportsScenarioConfig(scenario: string): { state: SlipSpecimenState; picks: string } {
  if (scenario === "Empty") return { state: "empty", picks: "0" };
  if (scenario === "One pick") return { state: "normal", picks: "1" };
  if (scenario === "Multiple picks" || scenario === "Grouped selections") return { state: "normal", picks: "4" };
  if (scenario === "Maximum composition") return { state: "normal", picks: "9" };
  if (scenario === "Mutually exclusive picks") return { state: "cannot-combine", picks: "2" };
  if (scenario === "Logged out") return { state: "logged-out", picks: "2" };
  if (scenario === "No stake") return { state: "zero-stake", picks: "2" };
  if (scenario === "Price changed") return { state: "price-changed", picks: "2" };
  if (scenario === "Repricing") return { state: "repricing", picks: "2" };
  if (scenario === "Price unavailable") return { state: "price-unavailable", picks: "2" };
  if (scenario === "Market unavailable") return { state: "suspended", picks: "2" };
  if (scenario === "Submitting") return { state: "submitting", picks: "2" };
  if (scenario === "Submitted") return { state: "success", picks: "2" };
  return { state: "normal", picks: "3" };
}

function mentionsScenarioConfig(scenario: string): { state: MentionSlipScenarioState; count: number } {
  if (scenario === "Empty") return { state: "empty", count: 0 };
  if (scenario === "One pick" || scenario === "Mutually exclusive picks") return { state: "ready", count: 1 };
  if (scenario === "Multiple picks" || scenario === "Grouped selections" || scenario === "Cross-group combo" || scenario === "Remove a pick") return { state: "ready", count: 3 };
  if (scenario === "All available selected" || scenario === "Maximum composition") return { state: "ready", count: Number.MAX_SAFE_INTEGER };
  if (scenario === "Logged out") return { state: "logged-out", count: 2 };
  if (scenario === "No stake") return { state: "zero-stake", count: 2 };
  if (scenario === "Price changed") return { state: "price-changed", count: 2 };
  if (scenario === "Repricing") return { state: "repricing", count: 2 };
  if (scenario === "Price unavailable") return { state: "unavailable", count: 2 };
  if (scenario === "Market unavailable") return { state: "suspended", count: 2 };
  if (scenario === "Submitting") return { state: "submitting", count: 2 };
  if (scenario === "Submitted") return { state: "success", count: 2 };
  return { state: "ready", count: 2 };
}

function cryptoScenarioConfig(scenario: string): { state: CryptoSlipDocState; windows: number; singleAsset: boolean } {
  if (scenario === "Empty") return { state: "empty", windows: 0, singleAsset: false };
  if (scenario === "One pick" || scenario === "Mutually exclusive picks") return { state: "ready", windows: 1, singleAsset: true };
  if (scenario === "Partial timed-window combo") return { state: "partial", windows: 1, singleAsset: false };
  if (scenario === "All available selected" || scenario === "Maximum composition" || scenario === "Cross-group combo") return { state: "ready", windows: 3, singleAsset: false };
  if (scenario === "No stake") return { state: "no-stake", windows: 2, singleAsset: false };
  if (scenario === "Submitting") return { state: "submitting", windows: 2, singleAsset: false };
  if (scenario === "Submitted") return { state: "submitted", windows: 2, singleAsset: false };
  if (scenario === "Awaiting settlement") return { state: "settling", windows: 2, singleAsset: false };
  if (scenario === "Early combo loss") return { state: "lost", windows: 2, singleAsset: false };
  return { state: "ready", windows: scenario === "Multiple picks" || scenario === "Grouped selections" || scenario === "Remove a pick" ? 2 : 1, singleAsset: false };
}

function cultureScenarioConfig(scenario: string): { state: CultureSlipScenarioState; count: number; marketId: string } {
  const multi = ["Multiple picks", "All available selected", "Grouped selections", "Maximum composition", "Remove a pick"].includes(scenario);
  const marketId = multi ? "more-awards-winners" : "more-bieber-baby";
  if (scenario === "Empty") return { state: "empty", count: 0, marketId };
  if (scenario === "No stake") return { state: "zero-stake", count: 1, marketId };
  if (scenario === "Logged out") return { state: "logged-out", count: 1, marketId };
  if (scenario === "Price changed") return { state: "price-changed", count: 1, marketId };
  if (scenario === "Repricing") return { state: "repricing", count: 1, marketId };
  if (scenario === "Price unavailable" || scenario === "No quote") return { state: "unavailable", count: 1, marketId };
  if (scenario === "Submitting") return { state: "submitting", count: multi ? 2 : 1, marketId };
  if (scenario === "Submitted") return { state: "success", count: multi ? 2 : 1, marketId };
  return { state: "ready", count: multi ? 2 : 1, marketId };
}

function SlipScenarioDomainExample({ row, domain, game }: { row: SlipScenarioAuditRow; domain: SlipScenarioDomain; game: Game }) {
  const domainLabel = SLIP_SCENARIO_DOMAIN_LABELS[domain];
  const mobilePreview = row.scenario === "Mobile collapsed / expanded";
  const walletScenario = WALLET_AUDIT_SCENARIOS[row.scenario];
  let renderer: ReactNode;
  if (walletScenario) {
    renderer = <WalletFundingScenarioSpecimen initialScenario={walletScenario} compact domain={domain} />;
  } else if (scenarioUsesSharedExample(row, domain)) {
    renderer = <SharedSlipScenarioExample row={row} domain={domain} />;
  } else if (domain === "sports") {
    const config = sportsScenarioConfig(row.scenario);
    renderer = <SportsSlipVariantsSpecimen game={game} reviewState={config.state} reviewPicks={config.picks} mobilePreview={mobilePreview} focused />;
  } else if (domain === "mentions") {
    const config = mentionsScenarioConfig(row.scenario);
    renderer = <MentionsSlipScenarioSpecimen initialState={config.state} initialCount={config.count} mobilePreview={mobilePreview} focused />;
  } else if (domain === "culture") {
    const config = cultureScenarioConfig(row.scenario);
    renderer = <CultureSlipScenarioSpecimen initialState={config.state} initialCount={config.count} marketId={config.marketId} mobilePreview={mobilePreview} focused />;
  } else {
    const config = cryptoScenarioConfig(row.scenario);
    renderer = <CryptoSlipScenarioSpecimen initialState={config.state} initialWindowCount={config.windows} singleAsset={config.singleAsset} mobilePreview={mobilePreview} focused />;
  }
  return <article className="slipScenarioExampleCard">
    <header><div><span>{domainLabel}</span><strong>{row.scenario}</strong></div><small>{row[domain]}</small></header>
    <div className="slipScenarioExampleCard__renderer">{renderer}</div>
  </article>;
}

function SlipScenarioExamples({ row, game, onClose, id }: { row: SlipScenarioAuditRow; game: Game; onClose: () => void; id: string }) {
  const domains = (Object.keys(SLIP_SCENARIO_DOMAIN_LABELS) as SlipScenarioDomain[]).filter((domain) => row[domain] !== "N/A");
  return <section className="slipScenarioExamples" id={id} aria-label={`${row.scenario} examples`}>
    <header><div><span>{row.category}</span><h3>{row.scenario} examples</h3><p>{row.behavior}</p></div><button type="button" onClick={onClose} aria-label={`Close ${row.scenario} examples`}><LibraryIcon name="X" /></button></header>
    <div className="slipScenarioExamples__grid">{domains.map((domain) => <SlipScenarioDomainExample key={domain} row={row} domain={domain} game={game} />)}</div>
  </section>;
}

type SlipDomainKey = "sports" | "mentions" | "culture" | "crypto";
const SLIP_DOMAIN_OPTIONS: ScenarioDomainOption<SlipDomainKey>[] = [
  { key: "sports", label: "Sports", note: "One shared slip renderer covers empty through nine-pick composition, pricing, availability, account gates, submission, and responsive containers." },
  { key: "mentions", label: "Mentions", note: "The shared slip anatomy retains phrase-specific Yes/No replacement, operational availability language, and earnings-call grouping." },
  { key: "culture", label: "Culture", note: "Binary and multi-outcome culture markets retain the shared Yes/No slip anatomy, including unknown event timing and factual resolution states." },
  { key: "crypto", label: "Crypto", note: "Timed windows retain one-asset or complete three-asset composition, Up/Down replacement, settlement, and window-card behavior." },
];

function SharedSlipScenarioDocumentation({ phase }: { phase: number }) {
  const game = GAMES.find((item) => item.id === "kc-buf") ?? GAMES[0];
  const [domain, setDomain] = useSpecimenUrlState("slipDomain", SLIP_DOMAIN_OPTIONS);
  const [selectedScenario, setSelectedScenario] = useState<string | null>(null);
  return (
    <main className="phaseSpecimen slipScenarioPage">
      <header className="phaseSpecimenHeader"><span>Shared system · master contract</span><h1>Slip scenarios</h1><p>One audit surface for the complete Sports, Mentions, Culture, and Crypto slip contract. Each distinct behavior is rendered once below; the matrix separates universal rules from intentional domain exceptions.</p></header>
      <nav className="slipScenarioNav" aria-label="Slip scenario sections"><a href="#slip-scenarios">Slip scenarios</a><a href="#slip-composition">Composition</a><a href="#slip-recovery">Recovery</a><a href="#slip-eligibility">Eligibility</a><a href="#slip-funding">Funding</a><a href="#slip-accessibility">Accessibility</a><a href="#slip-messaging">Messaging</a><a href="#slip-coverage">Coverage</a></nav>
      <section className="slipScenarioSection" id="slip-scenarios">
        <div className="slipScenarioControlGroup slipScenarioControlGroup--domain"><span className="phaseStateControlGroup__label">Domain</span><ScenarioDomainTabs ariaLabel="Slip scenario domains" options={SLIP_DOMAIN_OPTIONS} value={domain} onChange={setDomain} tabIdPrefix="slip-domain" panelId="slip-scenarios-panel" /></div>
        <div className="scenarioDomainPanel" id="slip-scenarios-panel" role="tabpanel" aria-labelledby={`slip-domain-tab-${domain.key}`}>
          {SLIP_DOMAIN_OPTIONS.map((item) => <div className="scenarioDomainContent" key={item.key} hidden={domain.key !== item.key}>
            {item.key === "sports" ? <SportsSlipVariantsSpecimen game={game} /> : item.key === "mentions" ? <MentionsSlipScenarioSpecimen /> : item.key === "culture" ? <CultureSlipScenarioSpecimen /> : <CryptoSlipScenarioSpecimen />}
          </div>)}
        </div>
      </section>
      <section className="slipScenarioSection" id="slip-composition"><div className="slipScenarioSection__head"><span>02</span><div><h2>Separate slips by market</h2><p>When a pick belongs in another market, keep the current slip and start a separate one.</p></div></div><CrossVerticalSlipSpecimen game={game} /></section>
      <section className="slipScenarioSection" id="slip-recovery"><div className="slipScenarioSection__head"><span>03</span><div><h2>Connection and submission recovery</h2><p>Stale data, disconnection, authentication expiry, and unknown submission results preserve the user’s configured entry while preventing duplicate action.</p></div></div><SlipRecoverySpecimen /></section>
      <section className="slipScenarioSection" id="slip-eligibility"><div className="slipScenarioSection__head"><span>04</span><div><h2>Account, stake, and eligibility gates</h2><p>These states are included when applicable to product scope. They preserve picks and give one direct remediation path.</p></div></div><SlipEligibilitySpecimen /></section>
      <section className="slipScenarioSection" id="slip-funding"><div className="slipScenarioSection__head"><span>05</span><div><h2>Wallet funding and bonus credits</h2><p>Review every funding state carried forward from the earlier wallet slip: zero funds, hidden and available credits, credit-only and mixed funding, pick minimums, expiry, shortfall, quote recovery, limits, submission, and receipt persistence.</p></div></div><WalletFundingScenarioSpecimen /></section>
      <section className="slipScenarioSection" id="slip-accessibility"><div className="slipScenarioSection__head"><span>06</span><div><h2>Accessibility verification</h2><p>Live updates remain understandable without excess announcements, sheets manage focus, and every animated behavior has a reduced-motion equivalent.</p></div></div><SlipAccessibilityMatrix /></section>
      <section className="slipScenarioSection" id="slip-messaging"><div className="slipScenarioSection__head"><span>07</span><div><h2>Warnings and domain language</h2><p>Messages name the rule once, explain the next action, and stay adjacent to the affected selections.</p></div></div><SportsSlipWarningsSpecimen /><div className="slipMentionLanguage"><h3>Domain language exceptions</h3><dl><div><dt>Mentions</dt><dd>Use “Temporarily unavailable,” hide Add more when all phrases are selected, and replace the Yes/No side without a conflict.</dd></div><div><dt>Crypto composition</dt><dd>Say “Choose 1 asset or all 3.” A two-asset timed window is incomplete, not a generic cannot-combine error.</dd></div><div><dt>Crypto settlement</dt><dd>Use “Settling window” while closing prices are verified. Preserve the submitted directions, window range, stake, and multiplier.</dd></div></dl></div></section>
      <section className="slipScenarioSection" id="slip-coverage"><div className="slipScenarioSection__head"><span>08</span><div><h2>Coverage matrix</h2><p>Select any scenario to open rendered examples for each applicable domain. “All scenarios” means every distinct product behavior, not every redundant permutation of the same state.</p></div></div>
        <div className="slipScenarioTableWrap"><table className="slipScenarioTable"><thead><tr><th>Category</th><th>Scenario</th><th>Sports</th><th>Mentions</th><th>Culture</th><th>Crypto</th><th>Expected behavior</th></tr></thead><tbody>{SLIP_SCENARIO_AUDIT.map((row) => {
          const rowKey = `${row.category}-${row.scenario}`;
          const examplesId = `slip-scenario-${rowKey.toLowerCase().replaceAll(/[^a-z0-9]+/g, "-")}`;
          const expanded = selectedScenario === rowKey;
          return <Fragment key={rowKey}>
            <tr className={expanded ? "slipScenarioTable__row slipScenarioTable__row--expanded" : "slipScenarioTable__row"} onClick={() => setSelectedScenario(expanded ? null : rowKey)}>
              <td>{row.category}</td><th scope="row"><button type="button" aria-expanded={expanded} aria-controls={examplesId} onClick={(event) => { event.stopPropagation(); setSelectedScenario(expanded ? null : rowKey); }}><span>{row.scenario}</span><LibraryIcon name="CaretDown" rotate={expanded ? 180 : 0} /></button></th><td>{row.sports}</td><td>{row.mentions}</td><td>{row.culture}</td><td>{row.crypto}</td><td>{row.behavior}</td>
            </tr>
            {expanded && <tr className="slipScenarioTable__examples"><td colSpan={7}><SlipScenarioExamples row={row} game={game} onClose={() => setSelectedScenario(null)} id={examplesId} /></td></tr>}
          </Fragment>;
        })}</tbody></table></div>
      </section>
      <footer className="slipScenarioFooter">Reviewing from phase {phase}. The shell is shared; Sports, Mentions, Culture, and Crypto composition and settlement rules remain owned by their source domains.</footer>
    </main>
  );
}

// See TradeTicket above: this lets an already-open development preview recover
// from the previous component name without bringing that terminology back.
const PhaseTradeTicketSpecimen = PhaseSlipSpecimen;

function PhaseSearchRowsSpecimen({ mode }: { mode: "suggested" | "profile" | "league" | "contest" | "market" | "topic" | "highlighted" }) {
  const [following, setFollowing] = useState<string[]>([]);
  const toggle = (handle: string) => setFollowing((current) => current.includes(handle) ? current.filter((item) => item !== handle) : [...current, handle]);
  if (mode === "suggested") return <div className="phaseActualComponent phaseActualComponent--search"><p className="globalSearchMenu__label">Suggested searches</p>{QUICK_SEARCH_RESULTS.filter((result) => result.kind !== "Profile").map((result) => <SearchOption key={result.id} result={result} onSelect={() => {}} following={following} onToggleFollow={toggle} />)}</div>;
  if (mode === "profile") return <div className="phaseActualComponent phaseActualComponent--search"><p className="globalSearchMenu__label">Profiles</p>{GLOBAL_SEARCH_RESULTS.filter((result) => result.kind === "Profile").map((result) => <SearchOption key={result.id} result={result} onSelect={() => {}} following={following} onToggleFollow={toggle} />)}</div>;
  const groupedKind: SearchResult["kind"] | null = mode === "league" ? "League" : mode === "contest" ? "Contest" : mode === "market" ? "Market" : mode === "topic" ? "Topic" : null;
  if (groupedKind) return <div className="phaseActualComponent phaseActualComponent--search"><p className="globalSearchMenu__label">{SEARCH_KIND_LABEL[groupedKind]}</p>{GLOBAL_SEARCH_RESULTS.filter((result) => result.kind === groupedKind).map((result) => <SearchOption key={result.id} result={result} onSelect={() => {}} following={following} onToggleFollow={toggle} />)}</div>;
  const result = GLOBAL_SEARCH_RESULTS.find((item) => item.id === "search-buf-kc") ?? GLOBAL_SEARCH_RESULTS[0];
  return <div className="phaseActualComponent phaseActualComponent--search"><SearchOption result={result} onSelect={() => {}} following={following} onToggleFollow={toggle} selected={mode === "highlighted"} /></div>;
}

const PHASE_SEARCH_RECENT_IDS = ["search-buf-kc", "search-nba", "search-daily-btc", "search-crypto"];

function PhaseRecentSearchesSpecimen() {
  const recentResults = PHASE_SEARCH_RECENT_IDS
    .map((id) => GLOBAL_SEARCH_RESULTS.find((result) => result.id === id))
    .filter((result): result is SearchResult => Boolean(result));
  const suggestions = QUICK_SEARCH_RESULTS.filter((result) => result.kind !== "Profile" && !PHASE_SEARCH_RECENT_IDS.includes(result.id));
  return <div className="phaseActualComponent phaseActualComponent--search">
    <p className="globalSearchMenu__label">Recent searches</p>
    {recentResults.map((result) => <SearchOption key={result.id} result={result} onSelect={() => {}} />)}
    <p className="globalSearchMenu__label">Suggested searches</p>
    {suggestions.map((result) => <SearchOption key={result.id} result={result} onSelect={() => {}} />)}
  </div>;
}

function PhaseSearchRecoverySpecimen() {
  return <div className="phaseActualComponent phaseActualComponent--search">
    <GlobalSearchEmptyState />
    <p className="globalSearchMenu__label">Suggested searches</p>
    {QUICK_SEARCH_RESULTS.filter((result) => result.kind !== "Profile").slice(0, 3).map((result) => <SearchOption key={result.id} result={result} onSelect={() => {}} />)}
  </div>;
}

type PhaseSearchFieldState = "default" | "focused" | "typeahead" | "query";

function PhaseSearchFieldSpecimen({ state }: { state: PhaseSearchFieldState }) {
  const initialValue = state === "typeahead" ? "pass" : state === "query" ? "Buffalo at Kansas City" : "";
  const [value, setValue] = useState(initialValue);
  const [open, setOpen] = useState(state !== "default");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (state !== "default") inputRef.current?.focus();
  }, [state]);

  const showTypeahead = state === "typeahead" && value === "pass";
  return (
    <div className="phaseActualComponent phaseActualComponent--search" data-search-state={state}>
      <GlobalSearchField
        inputRef={inputRef}
        value={value}
        typeaheadSuffix={showTypeahead ? "ing yards" : undefined}
        typeaheadLabel={showTypeahead ? "Passing yards" : undefined}
        open={open}
        onOpen={() => setOpen(true)}
        onChange={setValue}
        onClose={() => { setOpen(false); setValue(""); }}
        onSubmit={() => {}}
      />
    </div>
  );
}

function PhasePlayerSearchResultSpecimen({ reviewState }: { reviewState?: string } = {}) {
  const [localState, setLocalState] = useState<"available" | "questionable" | "out">("available");
  const state = ["available", "questionable", "out"].includes(reviewState ?? "") ? reviewState as "available" | "questionable" | "out" : localState;
  const target = state === "questionable" ? { name: "Christian McCaffrey", team: "SF" } : state === "out" ? { name: "Matt Milano", team: "BUF" } : { name: "Patrick Mahomes", team: "KC" };
  const result = playerSearchResultFor(target);
  return <div className="phaseActualComponent phaseActualComponent--search">
    <div className="phaseStateTabs" role="tablist" aria-label="Player search result state">{(["available", "questionable", "out"] as const).map((item) => <button key={item} type="button" role="tab" aria-selected={state === item} onClick={() => setLocalState(item)}>{item}</button>)}</div>
    <p className="globalSearchMenu__label">Players</p>
    <SearchOption result={result} onSelect={() => {}} />
  </div>;
}

function PhaseAggregateSearchOptionsSpecimen() {
  const gameMarkets = AGGREGATE_SEARCH_DEFINITIONS.filter((definition) => definition.group);
  const playerProps = AGGREGATE_SEARCH_DEFINITIONS.filter((definition) => definition.metric);
  return <div className="phaseActualComponent phaseActualComponent--search">
    <p className="globalSearchMenu__label">Game markets</p>
    {gameMarkets.map((definition) => <AggregateSearchOption key={definition.id} definition={definition} onSelect={() => {}} />)}
    <p className="globalSearchMenu__label">Player props</p>
    {playerProps.map((definition) => <AggregateSearchOption key={definition.id} definition={definition} onSelect={() => {}} />)}
  </div>;
}

function PhaseAdvancedSearchRecoverySpecimen({ reviewState }: { reviewState?: string } = {}) {
  const [localState, setLocalState] = useState<"player-out" | "team-no-game">("player-out");
  const state = ["player-out", "team-no-game"].includes(reviewState ?? "") ? reviewState as "player-out" | "team-no-game" : localState;
  const recommended = teamSearchResultForGame(GAMES[0], "recommended");
  const notice = state === "player-out"
    ? { title: "Matt Milano is out", body: "Hamstring. You can still explore Buffalo at Kansas City." }
    : { title: "No Ravens games are currently listed", body: "Here’s another upcoming game you can explore instead." };
  return <div className="phaseActualComponent phaseActualComponent--search">
    <div className="phaseStateTabs" role="tablist" aria-label="Advanced search recovery state">{(["player-out", "team-no-game"] as const).map((item) => <button key={item} type="button" role="tab" aria-selected={state === item} onClick={() => setLocalState(item)}>{item.replaceAll("-", " ")}</button>)}</div>
    <GlobalSearchNotice title={notice.title} body={notice.body} />
    <p className="globalSearchMenu__label">Recommended game</p>
    <SearchOption result={recommended} onSelect={() => {}} />
  </div>;
}

function PhasePlayerIdentitySpecimen({ reviewState }: { reviewState?: string } = {}) {
  const [localState, setLocalState] = useState<"available" | "questionable" | "out">("available");
  const state = ["available", "questionable", "out"].includes(reviewState ?? "") ? reviewState as "available" | "questionable" | "out" : localState;
  const target = state === "questionable" ? { name: "Christian McCaffrey", team: "SF" } : state === "out" ? { name: "Matt Milano", team: "BUF" } : { name: "Patrick Mahomes", team: "KC" };
  return <div className="phaseActualComponent phaseActualComponent--advanced-search"><div className="phaseStateTabs" role="tablist" aria-label="Player identity state">{(["available", "questionable", "out"] as const).map((item) => <button key={item} type="button" role="tab" aria-selected={state === item} onClick={() => setLocalState(item)}>{item}</button>)}</div><PlayerSearchIdentityHeader target={target} /></div>;
}

function PhasePlayerMatchupSpecimen({ reviewState }: { reviewState?: string } = {}) {
  const [localState, setLocalState] = useState<"next-matchup" | "no-matchup">("next-matchup");
  const state = ["next-matchup", "no-matchup"].includes(reviewState ?? "") ? reviewState as "next-matchup" | "no-matchup" : localState;
  const game = GAMES.find((item) => item.id === "kc-buf")!;
  return <div className="phaseActualComponent phaseActualComponent--advanced-search"><div className="phaseStateTabs" role="tablist" aria-label="Player matchup state">{(["next-matchup", "no-matchup"] as const).map((item) => <button key={item} type="button" role="tab" aria-selected={state === item} onClick={() => setLocalState(item)}>{item.replaceAll("-", " ")}</button>)}</div>{state === "next-matchup" ? <section className="aggregateSearchGroup"><SearchMatchupHeader game={game} prefix="Next: " onOpenGame={() => {}} /></section> : <PlayerNoUpcomingMatchup teamName="Chiefs" />}</div>;
}

function PhasePlayerPropsSpecimen({ reviewState }: { reviewState?: string } = {}) {
  const [selected, setSelected] = useState<Selection[]>([]);
  const [localState, setLocalState] = useState<"available" | "selected" | "out" | "not-open">("available");
  const state = ["available", "selected", "out", "not-open"].includes(reviewState ?? "") ? reviewState as "available" | "selected" | "out" | "not-open" : localState;
  const toggle = (selection: Selection) => setSelected((current) => current.some((item) => item.id === selection.id) ? current.filter((item) => item.id !== selection.id) : [...current, selection]);
  const target = state === "out" ? { name: "Matt Milano", team: "BUF" } : state === "not-open" ? { name: "Isiah Pacheco", team: "KC" } : { name: "Patrick Mahomes", team: "KC" };
  const chooseState = (next: typeof state) => { setLocalState(next); const prop = GAMES.find((game) => game.id === "kc-buf")?.props.find((selection) => playerMetric(selection).player === "Patrick Mahomes"); setSelected(next === "selected" && prop ? [propMilestones(prop)[0]] : []); };
  useEffect(() => { if (reviewState) chooseState(state); }, [reviewState, state]);
  return <div className="phaseActualComponent phaseActualComponent--advanced-search"><div className="phaseStateTabs" role="tablist" aria-label="Player props state">{(["available", "selected", "out", "not-open"] as const).map((item) => <button key={item} type="button" role="tab" aria-selected={state === item} onClick={() => chooseState(item)}>{item.replaceAll("-", " ")}</button>)}</div><PlayerPropsPanel target={target} games={GAMES} selections={selected} reasonFor={() => ""} onSelect={toggle} /></div>;
}

function PhaseAggregateSearchHeaderSpecimen({ reviewState }: { reviewState?: string } = {}) {
  const [localState, setLocalState] = useState<"winner" | "player-prop" | "empty">("player-prop");
  const state = ["winner", "player-prop", "empty"].includes(reviewState ?? "") ? reviewState as "winner" | "player-prop" | "empty" : localState;
  const definition = state === "winner" ? AGGREGATE_SEARCH_DEFINITIONS[0] : AGGREGATE_SEARCH_DEFINITIONS[4];
  const groups = state === "empty" ? [] : GAMES.map((game) => ({ game, selections: aggregateSelectionsForGame(game, definition) })).filter((group) => group.selections.length > 0);
  const optionCount = groups.reduce((count, group) => definition.group ? count + group.selections.length : count + group.selections.reduce((total, selection) => total + propMilestones(selection).filter((milestone) => !milestone.suspended).length, 0), 0);
  return <div className="phaseActualComponent phaseActualComponent--advanced-search"><div className="phaseStateTabs" role="tablist" aria-label="Aggregate summary state">{(["winner", "player-prop", "empty"] as const).map((item) => <button key={item} type="button" role="tab" aria-selected={state === item} onClick={() => setLocalState(item)}>{item.replaceAll("-", " ")}</button>)}</div><AggregateSearchHeader definition={definition} optionCount={optionCount} groupCount={groups.length} /></div>;
}

function PhaseAggregateSearchGroupSpecimen({ reviewState }: { reviewState?: string } = {}) {
  const [localState, setLocalState] = useState<"winner" | "player-prop" | "selected">("player-prop");
  const state = ["winner", "player-prop", "selected"].includes(reviewState ?? "") ? reviewState as "winner" | "player-prop" | "selected" : localState;
  const [selected, setSelected] = useState<Selection[]>([]);
  const definition = state === "winner" ? AGGREGATE_SEARCH_DEFINITIONS[0] : AGGREGATE_SEARCH_DEFINITIONS[4];
  const game = GAMES.find((item) => aggregateSelectionsForGame(item, definition).length > 0)!;
  const gameSelections = aggregateSelectionsForGame(game, definition);
  const chooseState = (next: typeof state) => { setLocalState(next); const first = aggregateSelectionsForGame(game, next === "winner" ? AGGREGATE_SEARCH_DEFINITIONS[0] : AGGREGATE_SEARCH_DEFINITIONS[4])[0]; setSelected(next === "selected" && first ? [propMilestones(first)[0]] : []); };
  useEffect(() => { if (reviewState) chooseState(state); }, [reviewState, state]);
  const toggle = (selection: Selection) => setSelected((current) => current.some((item) => item.id === selection.id) ? current.filter((item) => item.id !== selection.id) : [...current, selection]);
  return <div className="phaseActualComponent phaseActualComponent--advanced-search"><div className="phaseStateTabs" role="tablist" aria-label="Aggregate result group state">{(["winner", "player-prop", "selected"] as const).map((item) => <button key={item} type="button" role="tab" aria-selected={state === item} onClick={() => chooseState(item)}>{item.replaceAll("-", " ")}</button>)}</div><AggregateSearchGameGroup definition={definition} game={game} gameSelections={gameSelections} selections={selected} reasonFor={() => ""} onSelect={toggle} onOpenGame={() => {}} /></div>;
}

function PhaseAggregateSearchEmptySpecimen() {
  return <div className="phaseActualComponent phaseActualComponent--advanced-search"><AggregateSearchEmpty definition={AGGREGATE_SEARCH_DEFINITIONS[4]} /></div>;
}

function PhaseTeamSearchSpecimen({ reviewState }: { reviewState?: string } = {}) {
  const [localState, setLocalState] = useState<"next-matchup" | "recommended-alternative">("next-matchup");
  const state = ["next-matchup", "recommended-alternative"].includes(reviewState ?? "") ? reviewState as "next-matchup" | "recommended-alternative" : localState;
  const game = GAMES.find((item) => item.id === (state === "next-matchup" ? "kc-buf" : "sf-phi"))!;
  const result = teamSearchResultForGame(game, state === "next-matchup" ? "scheduled" : "recommended", state === "next-matchup" ? "KC" : undefined);
  return <div className="phaseActualComponent phaseActualComponent--search"><div className="phaseStateTabs" role="tablist" aria-label="Team search state">{(["next-matchup", "recommended-alternative"] as const).map((item) => <button key={item} type="button" role="tab" aria-selected={state === item} onClick={() => setLocalState(item)}>{item.replaceAll("-", " ")}</button>)}</div><SearchOption result={result} onSelect={() => {}} /></div>;
}

function PhasePickBackUpContestSpecimen() {
  const [state, setState] = useState<PickBackUpContestState>("live");
  return <div className="phaseActualComponent phaseActualComponent--pickup-card">
    <div className="phaseStateTabs" role="tablist" aria-label="Contest pickup state">{(["live", "settled"] as const).map((item) => <button key={item} type="button" role="tab" aria-selected={state === item} onClick={() => setState(item)}>{item}</button>)}</div>
    <PickBackUpContestCard state={state} onOpen={() => {}} />
  </div>;
}

function PhasePickBackUpPositionSpecimen() {
  const [state, setState] = useState<PickBackUpPositionState>("live");
  return <div className="phaseActualComponent phaseActualComponent--pickup-card">
    <div className="phaseStateTabs" role="tablist" aria-label="Position pickup state">{(["live", "closed", "won", "lost"] as const).map((item) => <button key={item} type="button" role="tab" aria-selected={state === item} onClick={() => setState(item)}>{item}</button>)}</div>
    <PickBackUpPositionCard state={state} onOpen={() => {}} />
  </div>;
}

function PhasePickBackUpSportsSpecimen() {
  const [selected, setSelected] = useState<Selection[]>([]);
  const toggle = (selection: Selection) => setSelected((current) => current.some((item) => item.id === selection.id) ? current.filter((item) => item.id !== selection.id) : [...current, selection]);
  const matchup = GAMES.find((game) => game.id === "kc-buf")!;
  return <div className="phaseActualComponent phaseActualComponent--pickup-card"><PickBackUpSportsCard matchup={matchup} selected={selected} onSelect={toggle} onOpen={() => {}} /></div>;
}

function PhasePickBackUpLoggedOutSpecimen() {
  return <div className="phaseActualComponent phaseActualComponent--pickup-card"><PickBackUpLoggedOutCard onSignIn={() => {}} /></div>;
}

type WinnerCategoryReview = "sports" | "mentions" | "crypto";

const WINNER_CATEGORY_OPTIONS: Array<{ key: WinnerCategoryReview; label: string }> = [
  { key: "sports", label: "Sports" },
  { key: "mentions", label: "Mentions" },
  { key: "crypto", label: "Crypto" },
];

const PHASE_MENTION_SINGLE_WINNER: MarketWinner = {
  kind: "market",
  handle: "linewatcher",
  when: "Aug 12, 2026",
  marketId: "mention-earnings-words",
  result: "Cash • Yes",
  stake: 12,
  payout: 27,
};

function cryptoActivityWindows(id: string): CryptoWinnerWindow[] {
  const activity = CRYPTO_ACTIVITY_SEED.find((item) => item.id === id);
  return (activity?.parlay?.windows ?? []) as CryptoWinnerWindow[];
}

const PHASE_CRYPTO_SINGLE_WINNER: MarketWinner = {
  kind: "market",
  handle: "kai_btc",
  when: "Aug 9, 2026",
  result: "BTC price up",
  cryptoWindows: cryptoActivityWindows("a2"),
  stake: 10,
  payout: 15,
};

const PHASE_CRYPTO_COMBO_WINNER: MarketWinner = {
  kind: "market",
  handle: "kai_btc",
  when: "Aug 8, 2026",
  result: "3-window crypto combo",
  cryptoWindows: cryptoActivityWindows("a3"),
  stake: 76,
  payout: 2910,
};

function phaseWinnerForReview(category: WinnerCategoryReview, variant: "combo" | "single") {
  return category === "sports"
    ? RECENT_WINNERS.find(
      (item): item is MarketWinner => item.kind === "market" && GAMES.find((game) => game.id === item.gameId)?.league === "NFL" && (variant === "combo" ? Boolean(item.picks?.length) : !item.picks?.length),
    )
    : category === "mentions"
      ? variant === "combo"
        ? RECENT_WINNERS.find((item): item is MarketWinner => item.kind === "market" && Boolean(item.picks?.length) && DETAIL_MARKETS.find((market) => market.id === item.marketId)?.category === "Mention")
        : PHASE_MENTION_SINGLE_WINNER
      : variant === "combo"
        ? PHASE_CRYPTO_COMBO_WINNER
        : PHASE_CRYPTO_SINGLE_WINNER;
}

function PhaseWinnerCardSpecimen({ variant, category }: { variant: "combo" | "single"; category: WinnerCategoryReview }) {
  const winner = phaseWinnerForReview(category, variant);
  if (!winner) return null;
  return <div className="phaseActualComponent phaseActualComponent--winner-card"><SportsWinnerCard winner={winner} games={GAMES} /></div>;
}

function PhaseWinnerModalSpecimen({ category }: { category: WinnerCategoryReview }) {
  const [open, setOpen] = useState(true);
  const winner = phaseWinnerForReview(category, "combo");
  if (!winner) return null;
  return <div className="phaseActualComponent phaseActualComponent--winner-modal">
    <button type="button" className="secondaryButton" onClick={() => setOpen(true)}>Open winner detail modal</button>
    {open && <WinnerEntryModal winner={winner} games={GAMES} onClose={() => setOpen(false)} />}
  </div>;
}

function flattenPhaseComponentNodes(node: ReactNode): ReactNode[] {
  return Children.toArray(node).flatMap((child) => {
    if (isValidElement<{ children?: ReactNode }>(child) && child.type === Fragment) {
      return flattenPhaseComponentNodes(child.props.children);
    }
    return [child];
  });
}

function PhaseAnalyticsCard({ recommendation }: { recommendation: PhaseAnalyticsRecommendation }) {
  return (
    <article className="phaseComponentCard phaseComponentCard--actual phaseComponentCard--wide phaseAnalyticsCard">
      <strong>Analytics &amp; metrics</strong>
      <p className="phaseAnalyticsObjective">{recommendation.objective}</p>
      <div className="phaseAnalyticsLayout">
        <section className="phaseAnalyticsSection" aria-labelledby="phase-analytics-events">
          <h2 id="phase-analytics-events">Recommended events</h2>
          <div className="phaseAnalyticsEvents">
            {recommendation.events.map((event) => (
              <div className="phaseAnalyticsEvent" key={event.name}>
                <code>{event.name}</code>
                <span>{event.trigger}</span>
              </div>
            ))}
          </div>
        </section>
        <section className="phaseAnalyticsSection" aria-labelledby="phase-analytics-success">
          <h2 id="phase-analytics-success">Success metrics</h2>
          <ul className="phaseAnalyticsList">{recommendation.successMetrics.map((metric) => <li key={metric}>{metric}</li>)}</ul>
        </section>
      </div>
    </article>
  );
}

function PhaseComponentSpecimen({ phase, embedded = false }: { phase: number; embedded?: boolean }) {
  const [activeComponentIndex, setActiveComponentIndex] = useState(() => {
    if (typeof window === "undefined") return 0;
    const index = Number(new URLSearchParams(window.location.search).get("component"));
    return Number.isInteger(index) && index >= 0 ? index : 0;
  });
  const [reviewViewport, setReviewViewport] = useState<ComponentReviewViewport>(() => {
    if (typeof window === "undefined") return "desktop";
    return readComponentReviewViewport(new URLSearchParams(window.location.search).get("viewport"));
  });
  const [streaksReviewLoggedOut, setStreaksReviewLoggedOut] = useState(() => {
    if (typeof window === "undefined") return false;
    return new URLSearchParams(window.location.search).get("streaksAuth") === "logged-out";
  });
  const [scoreboardReviewState, setScoreboardReviewState] = useState<SportsDemoGameState>(() => {
    if (typeof window === "undefined") return "pregame";
    const requested = new URLSearchParams(window.location.search).get("scoreboardState");
    return SPORTS_DEMO_GAME_STATES.some((state) => state.id === requested) ? requested as SportsDemoGameState : "pregame";
  });
  const [heroReviewVariant, setHeroReviewVariant] = useState<"full" | "no-combos" | "one-game">(() => {
    if (typeof window === "undefined") return "full";
    const requested = new URLSearchParams(window.location.search).get("heroVariant");
    return requested === "no-combos" || requested === "one-game" ? requested : "full";
  });
  const [phaseThreeReviewState, setPhaseThreeReviewState] = useState(() => {
    if (typeof window === "undefined") return "";
    return new URLSearchParams(window.location.search).get("componentState") ?? "";
  });
  const [contestCardReviewView, setContestCardReviewView] = useState<"single" | "grid">(() => {
    if (typeof window === "undefined") return "single";
    return new URLSearchParams(window.location.search).get("contestCardView") === "grid" ? "grid" : "single";
  });
  const [contestCardReviewVariant, setContestCardReviewVariant] = useState<FeaturedContestCardVariant>(() => {
    if (typeof window === "undefined") return "core-roster";
    const requested = new URLSearchParams(window.location.search).get("contestVariant");
    return FEATURED_CONTEST_COMPONENT_VARIANTS.some((item) => item.card === requested)
      ? requested as FeaturedContestCardVariant
      : "core-roster";
  });
  /* The phone frame is a clean product preview, so its own state controls are
     hidden inside it - which left the portfolio and entry specimens with no
     controls at all on mobile, and those are the specimens whose whole point is
     the state you pick. These mirror the controls out into the review bar. They
     reach the frame through the URL rather than a prop: the specimen inside
     already reads these params, and componentReviewUrl carries whatever is on
     the address bar into the iframe src. */
  const [portfolioCardReview, setPortfolioCardReview] = useSpecimenUrlState("portfolioCard", PORTFOLIO_ENTRY_STATES);
  const [portfolioPanelReview, setPortfolioPanelReview] = useSpecimenUrlState("portfolioPanel", PORTFOLIO_ENTRY_STATES);
  const [comboSizeReview, setComboSizeReview] = useSpecimenUrlState("comboSize", COMBO_SIZE_OPTIONS);
  const [slipPicksReview, setSlipPicksReview] = useSpecimenUrlState("slipPicks", SLIP_PICK_COUNT_OPTIONS);
  const [entryShapeReview, setEntryShapeReview] = useSpecimenUrlState("entryMarket", ENTRY_SHAPE_OPTIONS);
  const [entryCountReview, setEntryCountReview] = useSpecimenUrlState("entryCount", ENTRY_COUNT_OPTIONS);
  const [winnerCategoryReview, setWinnerCategoryReview] = useSpecimenUrlState("winnerCategory", WINNER_CATEGORY_OPTIONS);
  const [linkCopied, setLinkCopied] = useState(false);
  const current = DEMO_PHASES.find((item) => item.id === phase) ?? DEMO_PHASES[phase];
  const isNhlPhase = phase === 8;
  const isNbaPhase = phase === 10;
  const specimenGameId = isNbaPhase ? "okc-bos" : isNhlPhase ? "nyr-tor" : "sf-phi";
  const specimenGame = GAMES.find((game) => game.id === specimenGameId) ?? GAMES[0];
  const specimenPrebuilt = PREBUILTS[specimenGame.league].find((prebuilt) => prebuilt.gameId === specimenGame.id) ?? PREBUILTS[specimenGame.league][0];

  const nflComponents = (
    <>
      <article className="phaseComponentCard phaseComponentCard--actual phaseComponentCard--wide">
        <strong>Featured combos &amp; matchups block</strong><p className="phaseComponentSurfaces"><span>Surfaces</span>NFL lobby, top of page above View all matchups (desktop and mobile). Its only surface — Home’s league rows use a different renderer.</p>
        <SportsHeroBlockSpecimen league={specimenGame.league} reviewState={isFramedComponentReview(reviewViewport) ? phaseThreeReviewState : undefined} />
        <small>The exact composed lobby hero: one featured combo beside the matchup rail (up to three games), sharing one height so the stacked matchup cards split the combo’s vertical space with their selectors pinned to the bottom edge.</small>
      </article>
      <article className="phaseComponentCard phaseComponentCard--actual phaseComponentCard--wide">
        <strong>Compact matchup card</strong><p className="phaseComponentSurfaces"><span>Surfaces</span>NFL lobby, the matchup rail inside the hero block (desktop and mobile; three cards, two between 721 and 900px).</p>
        <SportsCompactMatchupSpecimen game={specimenGame} reviewState={isFramedComponentReview(reviewViewport) ? phaseThreeReviewState : undefined} />
        <small>Uses the exact Featured-matchups compact card: stacked team rows, schedule metadata, and bottom-pinned moneyline selectors. The card body navigates; the selectors add to the slip.</small>
      </article>
      <article className="phaseComponentCard phaseComponentCard--actual phaseComponentCard--wide">
        <strong>Featured combo card</strong><p className="phaseComponentSurfaces"><span>Surfaces</span>NFL lobby hero (desktop and mobile) · Markets All topics league rows, phase 5 · Home league rows, phase 5.</p>
        <div className="phaseActualComponent phaseActualComponent--combo"><HomeComboCard prebuilt={specimenPrebuilt} onAdd={() => {}} /></div>
        <small>Uses the exact featured-combo renderer, selections, copy, and calculated multiplier shown in context.</small>
      </article>
      <article className="phaseComponentCard phaseComponentCard--actual phaseComponentCard--wide">
        <strong>Event scoreboard header</strong><p className="phaseComponentSurfaces"><span>Surfaces</span>Event page hero, above the mobile section tabs, in every game state (desktop and mobile).</p>
        <SportsScoreboardSpecimen game={specimenGame} state={scoreboardReviewState} onStateChange={setScoreboardReviewState} />
        <small>Review ordinary and exceptional event states together: delayed, suspended, rescheduled, settlement pending, stat correction, no contest, forfeit, postponed, and canceled. Each state preserves or suppresses score and probability anatomy according to its real lifecycle consequence.</small>
      </article>
      <article className="phaseComponentCard phaseComponentCard--actual phaseComponentCard--wide">
        <strong>Matchup stats overlay</strong><p className="phaseComponentSurfaces"><span>Surfaces</span>Event page, inside the scoreboard hero’s centre column, pregame only (desktop and mobile). Nested inside the Event scoreboard header.</p>
        <SportsMatchupStatsSpecimen game={specimenGame} reviewState={isFramedComponentReview(reviewViewport) ? phaseThreeReviewState : undefined} />
        <small>The exact Matchup stats trigger and popover from the scoreboard: open it to inspect the team switcher, L5 record, head-to-head record, and dated game log for both teams.</small>
      </article>
      <article className="phaseComponentCard phaseComponentCard--actual phaseComponentCard--wide">
        <strong>Matchup market card</strong><p className="phaseComponentSurfaces"><span>Surfaces</span>NFL lobby, View all matchups › Games tab (desktop and mobile). The event page builds its own market table and does not use this card.</p>
        <SportsGameCardSpecimen game={specimenGame} reviewState={isFramedComponentReview(reviewViewport) ? phaseThreeReviewState : undefined} />
        <small>Uses the exact market-card renderer, market selectors, and More picks event-page destination shown in the league lobby.</small>
      </article>
      <article className="phaseComponentCard phaseComponentCard--actual phaseComponentCard--wide">
        <strong>Alternate lines editor</strong><p className="phaseComponentSurfaces"><span>Surfaces</span>Event page Markets section, inside the View alt lines disclosure, pregame only (desktop scroll, mobile Markets tab).</p>
        <SportsAltLinesSpecimen game={specimenGame} reviewState={isFramedComponentReview(reviewViewport) ? phaseThreeReviewState : undefined} />
        <small>Uses the exact spread and total alt-line editors from the event page, sharing the event’s line/price model. Stepping a line reprices both sides; alternate lines block their standard-market counterparts.</small>
      </article>
      <article className="phaseComponentCard phaseComponentCard--actual phaseComponentCard--wide">
        <strong>Player prop row and L5</strong><p className="phaseComponentSurfaces"><span>Surfaces</span>Event page All props, pregame (desktop and mobile) · Event page Key player props, pregame (desktop only, dropped below 900px) · NFL lobby › Player props tab inside the spotlight card · Search player and market results, phase 13.</p>
        <SportsPropSpecimen game={specimenGame} reviewState={isFramedComponentReview(reviewViewport) ? phaseThreeReviewState : undefined} />
        <small>Uses the exact player-prop milestone renderer, L5 data, scroll fades, and selectable thresholds shown in context.</small>
      </article>
      <article className="phaseComponentCard phaseComponentCard--actual phaseComponentCard--wide">
        <strong>Prop spotlight card</strong><p className="phaseComponentSurfaces"><span>Surfaces</span>NFL lobby, View all matchups › Player props tab (desktop and mobile).</p>
        <SportsPropSpotlightSpecimen game={specimenGame} reviewState={isFramedComponentReview(reviewViewport) ? phaseThreeReviewState : undefined} />
        <small>Uses the exact Player-props spotlight: matchup header, up to six featured prop rows, and the View props disclosure. Switch between the desktop accordion’s expanded and collapsed states.</small>
      </article>
      <article className="phaseComponentCard phaseComponentCard--actual phaseComponentCard--wide">
        <strong>Lineups &amp; injuries accordion</strong><p className="phaseComponentSurfaces"><span>Surfaces</span>Event page Info section, in every game state (desktop scroll, mobile Info tab). Hidden entirely when neither club has a report.</p>
        <SportsLineupsSpecimen game={specimenGame} reviewState={isFramedComponentReview(reviewViewport) ? phaseThreeReviewState : undefined} />
        <small>Uses the exact event-page disclosure, team tabs, projected lineup, and injury report. Open it to inspect both teams.</small>
      </article>
      <article className="phaseComponentCard phaseComponentCard--actual phaseComponentCard--wide"><strong>Slip</strong><p className="phaseComponentSurfaces"><span>Surfaces</span>Event page aside, pregame (desktop only) · floating drawer and collapsed launcher on every page but the event page (desktop only) · slip bar and bottom sheet on every page (mobile only).</p><SportsSlipVariantsSpecimen game={specimenGame} reviewState={isFramedComponentReview(reviewViewport) ? phaseThreeReviewState : undefined} reviewPicks={isFramedComponentReview(reviewViewport) ? slipPicksReview.key : undefined} mobilePreview={reviewViewport === "mobile"} /><small>One slip component with embedded-panel and floating-drawer variants. The shared renderer exposes its entry states; the overlay variant adds the translucent blurred surface, minimize caret, and hover-to-remove behavior.</small></article>
      <article className="phaseComponentCard phaseComponentCard--actual phaseComponentCard--wide"><strong>Slip warnings</strong><p className="phaseComponentSurfaces"><span>Surfaces</span>Inside the slip, so every slip surface (desktop and mobile) · market detail slip, phase 4 (desktop rail, mobile sheet), which raises three of these five and never the two about combo composition.</p><SportsSlipWarningsSpecimen /><small>Every provider message the slip can raise, rendered through the same component the slip uses. They are all warnings, and all carry one mark: a message exists only while submission is blocked, so when there is nothing left to do there is no message. The <code>status</code> tone the component still supports is unused here and reserved for a message that does not block.</small></article>
      <article className="phaseComponentCard phaseComponentCard--actual phaseComponentCard--wide"><strong>Event page entry panel</strong><p className="phaseComponentSurfaces"><span>Surfaces</span>Event page aside once the game is running (desktop only) · Event page Entry tab, live and final (mobile only). It replaces the slip in that column at kickoff.</p><SportsEntryStateSpecimen game={specimenGame} reviewState={isFramedComponentReview(reviewViewport) ? phaseThreeReviewState : undefined} /><small>The entries panel that takes the aside once a game is running. Walk a single on any market - moneyline, spread, total, player prop - or a combo through live, won, lost and void; a combo adds the 1 pick voided state. Pregame has no variant here: the slip holds that column until kickoff.</small></article>
      <article className="phaseComponentCard phaseComponentCard--actual phaseComponentCard--wide"><strong>NFL portfolio cards</strong><p className="phaseComponentSurfaces"><span>Surfaces</span>Portfolio, Active and Resolved tabs (desktop and mobile).</p><SportsPortfolioCardsSpecimen /><small>Every market-entry card Portfolio shows: a single from before kickoff to settlement, and a combo at any size from 2 to 9 picks.</small></article>
      <article className="phaseComponentCard phaseComponentCard--actual phaseComponentCard--wide"><strong>NFL portfolio sidepanel</strong><p className="phaseComponentSurfaces"><span>Surfaces</span>Portfolio entry detail, opened from a card’s Details action (desktop right-hand panel, mobile bottom sheet below 600px).</p><SportsPortfolioSidepanelSpecimen /><small>The same market entries as detail panels, where the differences show: the box score a core-market pick earns and the columns a settled entry drops.</small></article>
    </>
  );

  const leagueName = isNhlPhase ? "NHL" : "NBA";
  const leagueDeltaComponents = (
    <>
      <article className="phaseComponentCard phaseComponentCard--actual phaseComponentCard--wide">
        <strong>{leagueName} matchup card</strong>
        <div className="phaseActualComponent"><HomeMatchupCard game={specimenGame} onOpenGame={() => {}} /></div>
        <small>{isNhlPhase ? "Different from NFL: three-part hockey records, NHL coverage metadata, and hockey team labels." : "Different from NFL: basketball records, NBA coverage metadata, and basketball team labels."}</small>
      </article>
      <article className="phaseComponentCard phaseComponentCard--actual phaseComponentCard--wide">
        <strong>{leagueName} market card</strong>
        <SportsGameCardSpecimen game={specimenGame} reviewState={isFramedComponentReview(reviewViewport) ? phaseThreeReviewState : undefined} />
        <small>{isNhlPhase ? "Different from NFL: puck-line pricing, hockey totals, and NHL-specific expanded markets." : "Different from NFL: basketball spreads, game totals, and NBA-specific expanded markets."}</small>
      </article>
      <article className="phaseComponentCard phaseComponentCard--actual phaseComponentCard--wide">
        <strong>{leagueName} player prop and L5</strong>
        <SportsPropSpecimen game={specimenGame} reviewState={isFramedComponentReview(reviewViewport) ? phaseThreeReviewState : undefined} />
        <small>{isNhlPhase ? "Different from NFL: shots, goals, points, and goalie-save metrics with their hockey thresholds." : "Different from NFL: points, rebounds, assists, and three-pointer metrics with their basketball thresholds."}</small>
      </article>
      <article className="phaseComponentCard phaseComponentCard--actual phaseComponentCard--wide">
        <strong>{leagueName} lineups and injuries</strong>
        <SportsLineupsSpecimen game={specimenGame} reviewState={isFramedComponentReview(reviewViewport) ? phaseThreeReviewState : undefined} />
        <small>{isNhlPhase ? "Different from NFL: projected top units, goalie context, and hockey injury statuses." : "Different from NFL: projected starters, basketball positions, and NBA injury statuses."}</small>
      </article>
      <article className="phaseComponentCard phaseComponentCard--actual phaseComponentCard--wide">
        <strong>{leagueName} scoreboard states</strong>
        <SportsScoreboardSpecimen game={specimenGame} state={scoreboardReviewState} onStateChange={setScoreboardReviewState} />
        <small>{isNhlPhase ? "Complete NHL coverage: pregame, even strength, power play, multiple penalties, empty net, intermission, regular/playoff overtime, shootout, final variants, exceptional events, and expanded/collapsed responsive hierarchy. NHL never inherits football possession or timeout bars." : "Complete NBA coverage: pregame, live, low shot clock, bonus, period breaks, halftime, OT/2OT, final variants, exceptional events, and expanded/collapsed responsive hierarchy. NBA uses basketball possession and numeric timeouts, never football possession art or timeout bars."}</small>
      </article>
      <article className="phaseComponentCard phaseComponentCard--actual phaseComponentCard--wide">
        <strong>{leagueName} slip states</strong>
        <SportsSlipSpecimen game={specimenGame} providerStates />
        <small>{isNhlPhase ? "Acceptance coverage for NHL-compatible picks, hockey market copy, pricing changes, unavailable markets, suspension, repricing, authentication, and submission." : "Acceptance coverage for NBA-compatible picks, basketball market copy, pricing changes, unavailable markets, suspension, repricing, authentication, and submission."}</small>
      </article>
      <article className="phaseComponentCard phaseComponentCard--actual phaseComponentCard--wide">
        <strong>{leagueName} live and settled entry states</strong>
        <SportsEntryStateSpecimen game={specimenGame} reviewState={isFramedComponentReview(reviewViewport) ? phaseThreeReviewState : undefined} />
        <small>{isNhlPhase ? "Acceptance coverage for NHL live progress plus won, lost, void, and recalculated Portfolio lifecycle outcomes using hockey results." : "Acceptance coverage for NBA live progress plus won, lost, void, and recalculated Portfolio lifecycle outcomes using basketball results."}</small>
      </article>
    </>
  );

  const actualCard = (title: string, body: ReactNode, note: string) => {
    void note;
    return (
      <article className="phaseComponentCard phaseComponentCard--actual phaseComponentCard--wide">
        <strong>{title}</strong>
        {body}
      </article>
    );
  };

  const content = phase === 1 ? <>
    {actualCard("Streaks banner", <PhaseStreaksBannerSpecimen />, "The exact responsive Streaks banner used at the top of the contest lobby, in its logged-in progress state and logged-out start state.")}
    {actualCard("Featured contest card", <PhaseFeaturedContestCardSpecimen />, "All Featured contest card variants.")}
    {actualCard("Contest directory row", <PhaseContestDirectoryRowSpecimen />, "One shared directory-row renderer with Open, Live, Settled, logged-in, and logged-out states, shown under the exact lifecycle-dependent column header and embedded lifecycle tabs used in context.")}
  </> : phase === 2 ? <>
    {actualCard("Invite row • positive count", <PhaseReferralSpecimen inviteCount={3} />, "The same AccountReferralRow instance used by the account sidepanel; the count is rendered in the leading white badge. Zero, missing, and unavailable counts hide the badge without reserving space: behavior-only states, demonstrated in context.")}
    {actualCard("Address copy row", <PhaseAccountAddressSpecimen />, "The preserved full-row address copy target from the account sidepanel: the entire row is the button, and the trailing icon confirms the copy before resetting.")}
  </> : phase === 4 ? nflComponents : [8, 10].includes(phase) ? leagueDeltaComponents : phase === 6 ? <>
    {actualCard("Matchup discovery card", <PhaseHomeMatchupSpecimen />, "The exact league-preview matchup card that first surfaces on the combined Markets lobby in this phase, with unselected and selected market states.")}
    {actualCard("Combo winner card", <PhaseWinnerCardSpecimen variant="combo" category={winnerCategoryReview.key} />, "The shared multi-pick winner card with Sports, Mentions, and Crypto fixtures.")}
    {actualCard("Single winner card", <PhaseWinnerCardSpecimen variant="single" category={winnerCategoryReview.key} />, "The shared single-market winner card with Sports, Mentions, and Crypto fixtures.")}
    {actualCard("Winner detail modal", <PhaseWinnerModalSpecimen key={winnerCategoryReview.key} category={winnerCategoryReview.key} />, "The shared full-entry modal opened from winner cards, with Sports, Mentions, and Crypto fixtures.")}
  </> : phase === 5 ? <>
    {actualCard("Featured contest card • roster • action-free", <PhaseContestFeaturedSpecimen featuredSet="core" card="core-roster" showActions={false} />, "The action-free roster variant of the shared Featured contest card assembled on Home.")}
    {actualCard("Featured contest card • survivor • action-free", <PhaseContestFeaturedSpecimen featuredSet="core" card="core-survivor" showActions={false} />, "The action-free survivor variant of the shared Featured contest card assembled on Home.")}
    {actualCard("Deposit Match offer", <div className="phaseActualComponent phaseActualComponent--page"><HomeDepositOffer /></div>, "The exact standalone Home deposit offer, including its artwork and primary action.")}
    {actualCard("Refer & Earn banner", <div className="phaseActualComponent phaseActualComponent--page"><HomeReferralBanner /></div>, "The exact standalone Home referral banner and clipboard feedback state.")}
    {actualCard("Tabbed leaderboard contest", <PhaseHomeLeaderboardSpecimen />, "The shared Home leaderboard module with PnL and Combo contest conditions, condition-specific columns, responsive labels, and compact mobile metrics.")}
  </> : phase === 7 ? <>
    {actualCard("Profile editor", <PhaseSettingsProfileSpecimen />, "The profile image, display-name field, handle action, validation, and save state used on Settings.")}
    {actualCard("Connected account row", <PhaseSettingsConnectedAccountSpecimen />, "The shared connected-account row in its disconnected and connected states.")}
    {actualCard("Notification preference row", <PhaseSettingsNotificationSpecimen />, "The shared notification preference row and switch interaction.")}
    {actualCard("Read-only account field", <PhaseSettingsAccountFieldSpecimen variant="email" />, "The locked account-field variant used for immutable account details.")}
    {actualCard("Copyable account field", <PhaseSettingsAccountFieldSpecimen variant="address" />, "The copyable account-field variant and copied feedback state.")}
    {actualCard("Change-handle dialog", <PhaseSettingsHandleDialogSpecimen />, "The exact handle-editing dialog card, validation, and actions used over Settings.")}
  </> : phase === 3 ? <>
    {actualCard("Earnings market card", <PhaseMarketCardSpecimen section="mentions" variant="multi" />, "The exact multi-term company earnings-call card used at launch. Standalone and count-threshold Mention cards arrive with the wider taxonomy in Phase 11.")}
    {actualCard("Earnings detail header", <PhaseMarketHeaderSpecimen section="mentions" />, "The company identity, call timing, title, and description molecule used atop an earnings market.")}
    {actualCard("Embedded live audio", <PhaseMentionLiveAudioSpecimen />, "The shipping live-call panel that replaces the odds chart while an earnings call is running, including elapsed time, mute state, and waveform activity.")}
    {actualCard("Earnings odds chart", <PhaseMarketChartSpecimen section="mentions" variant="multi" />, "The interactive multi-line history and term legend for one earnings call.")}
    {actualCard("Earnings outcome row", <PhaseMarketContractRowSpecimen section="mentions" />, "The selectable Yes and No outcome row for a word or phrase on the call.")}
    {actualCard("Rules panel", <PhaseMarketInfoSpecimen section="mentions" />, "The exact-match resolution rules and company investor-relations source used on an earnings market.")}
    {actualCard("Related market row", <PhaseRelatedMarketSpecimen section="mentions" />, "The compact related-market navigation row.")}
    {actualCard("Slip", <PhaseSlipSpecimen section="mentions" />, "The shared entry slip with empty and selected states.")}
    {actualCard("Earnings Portfolio card", <EarningsPortfolioCardsSpecimen />, "The shipping Portfolio entry card across scheduled, live, closed, won, lost, and void states, launched with the earnings market rather than added later.")}
    {actualCard("Earnings Portfolio detail", <EarningsPortfolioDetailSpecimen />, "The shipping entry detail: a desktop sidepanel and mobile bottom sheet for the same scheduled, live, closed, won, lost, and void earnings entry.")}
  </> : phase === 9 ? <>
    {actualCard("Portfolio profile follow control", <PhasePortfolioFollowSpecimen />, "The visitor-profile identity bar and shared Follow/Following control used above another user’s portfolio.")}
    {actualCard("Community pick card", <PhaseCommunityPickCardSpecimen />, "The shared card in collapsed, expanded, copied-to-slip, and no-reaction states.")}
    {actualCard("Community feed empty state", <PhaseCommunityEmptySpecimen />, "The shared recovery state shown when the user follows no profiles.")}
  </> : phase === 11 ? <>
    {actualCard("Binary culture market card", <PhaseMarketCardSpecimen section="more" variant="single" />, "The exact binary card used in the Novel and culture market collection.")}
    {actualCard("Multi-outcome culture market card", <PhaseMarketCardSpecimen section="more" variant="multi" />, "The exact multiple-outcome collection card and overflow state.")}
  </> : phase === 12 ? <>
    {actualCard("Search input • default", <PhaseSearchFieldSpecimen state="default" />, "The resting global search field before it receives focus.")}
    {actualCard("Search input • focused", <PhaseSearchFieldSpecimen state="focused" />, "The empty field with active focus and the close control available.")}
    {actualCard("Search input • query entered", <PhaseSearchFieldSpecimen state="query" />, "A completed query with the clear control and submission behavior available.")}
    {actualCard("Recent search history", <PhaseRecentSearchesSpecimen />, "The full four-item history limit, newest-first result treatment, and deduped suggestions used in the overlay.")}
    {actualCard("Suggested searches", <PhaseSearchRowsSpecimen mode="suggested" />, "The complete shipping suggestion group: league, topic, contest, and market results rendered together as they appear in the search overlay.")}
    {actualCard("League results", <PhaseSearchRowsSpecimen mode="league" />, "Every Phase 12 league result from the shipping search index.")}
    {actualCard("Contest results", <PhaseSearchRowsSpecimen mode="contest" />, "Every Phase 12 contest result from the shipping search index.")}
    {actualCard("Market results", <PhaseSearchRowsSpecimen mode="market" />, "Every Phase 12 market result from the shipping search index, across sports, Crypto, Mentions, and Culture.")}
    {actualCard("Topic results", <PhaseSearchRowsSpecimen mode="topic" />, "Every Phase 12 topic result from the shipping search index.")}
    {actualCard("Keyboard focus state", <PhaseSearchRowsSpecimen mode="highlighted" />, "The selected option state used during keyboard review. Tab moves through results, Enter opens the destination, and Escape closes Search.")}
    {actualCard("Search empty-state recovery", <PhaseSearchRecoverySpecimen />, "The no-exact-match message and the real suggested destinations that keep the search flow moving.")}
  </> : phase === 13 ? <>
    {actualCard("Search input • predictive completion", <PhaseSearchFieldSpecimen state="typeahead" />, "A partial advanced query with the same Tab and Arrow Right completion behavior used in context.")}
    {actualCard("Player search result", <PhasePlayerSearchResultSpecimen reviewState={isFramedComponentReview(reviewViewport) ? phaseThreeReviewState : undefined} />, "The actual search-result row for available, questionable, and out players, including status and open-option counts.")}
    {actualCard("Profile results and follow states", <PhaseSearchRowsSpecimen mode="profile" />, "Every indexed profile result using the exact SearchOption and FollowButton from global search.")}
    {actualCard("Team search matchup result", <PhaseTeamSearchSpecimen reviewState={isFramedComponentReview(reviewViewport) ? phaseThreeReviewState : undefined} />, "The shared result row for a team’s next matchup and the recommended-game recovery state.")}
    {actualCard("Unavailable search recovery", <PhaseAdvancedSearchRecoverySpecimen reviewState={isFramedComponentReview(reviewViewport) ? phaseThreeReviewState : undefined} />, "The exact notice and recommended-game pattern used for an out player or a team with no listed game.")}
    {actualCard("Search-all-markets results", <PhaseAggregateSearchOptionsSpecimen />, "Every supported aggregate game-market and player-prop query with live matchup and option counts.")}
    {actualCard("Player identity and injury status", <PhasePlayerIdentitySpecimen reviewState={isFramedComponentReview(reviewViewport) ? phaseThreeReviewState : undefined} />, "The shared player identity header in available, questionable, and out states.")}
    {actualCard("Player next-matchup summary", <PhasePlayerMatchupSpecimen reviewState={isFramedComponentReview(reviewViewport) ? phaseThreeReviewState : undefined} />, "The shared matchup header and no-upcoming-matchup recovery state.")}
    {actualCard("Player available-props panel", <PhasePlayerPropsSpecimen reviewState={isFramedComponentReview(reviewViewport) ? phaseThreeReviewState : undefined} />, "The shared props panel with available, selected, out, and not-yet-open states.")}
    {actualCard("Aggregate results summary", <PhaseAggregateSearchHeaderSpecimen reviewState={isFramedComponentReview(reviewViewport) ? phaseThreeReviewState : undefined} />, "The shared results heading for winner, player-prop, and empty queries.")}
    {actualCard("Aggregate matchup group", <PhaseAggregateSearchGroupSpecimen reviewState={isFramedComponentReview(reviewViewport) ? phaseThreeReviewState : undefined} />, "The shared matchup group for game markets and player-prop milestones, including a selected state.")}
    {actualCard("Aggregate results empty state", <PhaseAggregateSearchEmptySpecimen />, "The shared recovery molecule shown when no open markets match the query.")}
  </> : phase === 14 ? <>
    {actualCard("Popular player card", <SportsPopularPlayersSpecimen league="NFL" />, "The exact selectable Popular players specimen used on Home and the sports market lobby.")}
    {actualCard("Hot streak card", <SportsHotStreaksSpecimen league="NFL" />, "The exact selectable Hot streak specimen used on Home and the sports market lobby.")}
  </> : phase === 15 ? <>
    {actualCard("Contest pickup card", <PhasePickBackUpContestSpecimen />, "The shared personalized contest card in live and settled states.")}
    {actualCard("Crypto position pickup card", <PhasePickBackUpPositionSpecimen />, "The shared position card in live, closed, won, and lost states.")}
    {actualCard("Recently viewed matchup card", <PhasePickBackUpSportsSpecimen />, "The shared sports pickup card with unselected and selected market actions.")}
    {actualCard("Logged-out alternative", <PhasePickBackUpLoggedOutSpecimen />, "The explicit signed-out recovery state. It replaces personalized activity with a sign-in action and does not expose account history.")}
  </> : null;

  const analyticsRecommendation = PHASE_ANALYTICS[phase];
  const componentCards = [
    ...flattenPhaseComponentNodes(content),
    ...(analyticsRecommendation ? [<PhaseAnalyticsCard key={`phase-${phase}-analytics`} recommendation={analyticsRecommendation} />] : []),
  ];
  const selectedComponentIndex = Math.min(activeComponentIndex, Math.max(componentCards.length - 1, 0));
  const streaksReviewAuth = phase === 1 && selectedComponentIndex === 0 ? (streaksReviewLoggedOut ? "logged-out" : "logged-in") : undefined;
  const componentLabels = componentCards.map((card, index) => {
    if (!isValidElement<{ children?: ReactNode }>(card)) return `Component ${index + 1}`;
    if (card.type === PhaseAnalyticsCard) return "Analytics & metrics";
    const title = Children.toArray(card.props.children).find(
      (child) => isValidElement<{ children?: ReactNode }>(child) && child.type === "strong",
    );
    if (!isValidElement<{ children?: ReactNode }>(title)) return `Component ${index + 1}`;
    const label = Children.toArray(title.props.children)
      .filter((child): child is string | number => typeof child === "string" || typeof child === "number")
      .join("");
    return label || `Component ${index + 1}`;
  });
  /* Lifted out of the card the same way its title is, because the mobile
     viewport renders only the phone frame - the card node itself never reaches
     the outer page there, so without this the Surfaces line would be desktop
     documentation only. */
  const componentSurfaces = componentCards.map((card) => {
    if (!isValidElement<{ children?: ReactNode }>(card)) return "";
    const line = Children.toArray(card.props.children).find(
      (child) => isValidElement<{ className?: string }>(child) && child.props?.className === "phaseComponentSurfaces",
    );
    if (!isValidElement<{ children?: ReactNode }>(line)) return "";
    return Children.toArray(line.props.children)
      .filter((child): child is string | number => typeof child === "string" || typeof child === "number")
      .join("");
  });
  const isScoreboardReview = componentLabels[selectedComponentIndex]?.toLowerCase().includes("scoreboard") ?? false;
  const isHeroBlockReview = phase === 4 && selectedComponentIndex === 0;
  const isFeaturedContestCardReview = phase === 1 && selectedComponentIndex === 1;
  /* Matched on the label rather than the index. The index map below already
     drifted once when a card was inserted ahead of it, and these three are the
     cards whose controls the phone frame hides, so a silent miss here means a
     specimen with no controls at all on mobile. Matching the label also picks up
     the NHL and NBA entry cards, which are the same specimen. */
  const componentLabel = componentLabels[selectedComponentIndex]?.toLowerCase() ?? "";
  const isWinnerCardReview = phase === 6 && ["combo winner card", "single winner card", "winner detail modal"].includes(componentLabel);
  // A mobile overlay must be reviewable at first glance. Its product behavior
  // remains bottom-anchored, but the catalogue gives it a shorter phone stage
  // so the sheet is visible without asking a reviewer to scroll past blank
  // viewport space.
  const isSlipReview = componentLabel === "slip" || componentLabel.endsWith("slip states");
  const isBottomSheetReview = componentLabel === "matchup stats overlay" || isSlipReview;
  const isEntryPanelReview = componentLabel.includes("live and settled entry");
  const isPortfolioCardReview = componentLabel === "nfl portfolio cards";
  const isPortfolioPanelReview = componentLabel === "nfl portfolio sidepanel";
  const portfolioReviewState = isPortfolioCardReview ? portfolioCardReview : portfolioPanelReview;
  const selectPortfolioReview = isPortfolioCardReview ? setPortfolioCardReview : setPortfolioPanelReview;
  const portfolioReviewType = portfolioEntryType(portfolioReviewState);
  const phaseThreeStateOptions = phase === 4 ? ({
    0: [{ key: "empty", label: "Empty" }, { key: "combo-added", label: "Combo added" }],
    1: [{ key: "default", label: "Default" }, { key: "selected", label: "Selected" }],
    4: [{ key: "open", label: "Open" }, { key: "closed", label: "Closed" }],
    5: [{ key: "default", label: "Default" }, { key: "selected", label: "Selected" }, { key: "suspended", label: "Suspended" }],
    6: [{ key: "default", label: "Default" }, { key: "alternate", label: "Alternate line" }, { key: "selected", label: "Selected" }],
    7: [{ key: "default", label: "Default" }, { key: "selected", label: "Selected" }, { key: "suspended", label: "Suspended" }],
    8: [{ key: "expanded", label: "Expanded" }, { key: "collapsed", label: "Collapsed" }],
    9: [{ key: "projected", label: "Projected" }, { key: "confirmed", label: "Confirmed" }],
    10: SLIP_SPECIMEN_STATES.map((state) => ({ key: state.id, label: state.label })),
    /* 12, not 11: Slip warnings was inserted at 11 and these options went on
       pointing at it, so the entry card's lifecycle buttons rendered over a
       specimen that has no lifecycle and the entry card got none. */
    12: [{ key: "live", label: "Live" }, { key: "won", label: "Won" }, { key: "lost", label: "Lost" }, { key: "void", label: "Void" }, { key: "partial", label: "Partial" }],
  }[selectedComponentIndex] ?? []) : phase === 13 ? ({
    1: [{ key: "available", label: "Available" }, { key: "questionable", label: "Questionable" }, { key: "out", label: "Out" }],
    3: [{ key: "next-matchup", label: "Next matchup" }, { key: "recommended-alternative", label: "Recommended alternative" }],
    4: [{ key: "player-out", label: "Player out" }, { key: "team-no-game", label: "Team has no game" }],
    6: [{ key: "available", label: "Available" }, { key: "questionable", label: "Questionable" }, { key: "out", label: "Out" }],
    7: [{ key: "next-matchup", label: "Next matchup" }, { key: "no-matchup", label: "No matchup" }],
    8: [{ key: "available", label: "Available" }, { key: "selected", label: "Selected" }, { key: "out", label: "Out" }, { key: "not-open", label: "Not open" }],
    9: [{ key: "winner", label: "Winner" }, { key: "player-prop", label: "Player prop" }, { key: "empty", label: "Empty" }],
    10: [{ key: "winner", label: "Winner" }, { key: "player-prop", label: "Player prop" }, { key: "selected", label: "Selected" }],
  }[selectedComponentIndex] ?? []) : [];
  const phaseThreeStateForReview = phaseThreeStateOptions.some((state) => state.key === phaseThreeReviewState)
    ? phaseThreeReviewState
    : phaseThreeStateOptions[0]?.key;

  useEffect(() => {
    if (embedded || typeof window === "undefined") return;
    const url = componentReviewUrl(phase, selectedComponentIndex, reviewViewport, false, streaksReviewAuth, isScoreboardReview ? scoreboardReviewState : undefined, isHeroBlockReview ? heroReviewVariant : undefined, isFeaturedContestCardReview ? contestCardReviewView : undefined, isFeaturedContestCardReview ? contestCardReviewVariant : undefined, phaseThreeStateForReview);
    if (url) window.history.replaceState({}, "", url);
  }, [embedded, phase, reviewViewport, selectedComponentIndex, streaksReviewAuth, isScoreboardReview, scoreboardReviewState, isHeroBlockReview, heroReviewVariant, isFeaturedContestCardReview, contestCardReviewView, contestCardReviewVariant, phaseThreeStateForReview]);

  const copyReviewLink = async () => {
    const url = componentReviewUrl(phase, selectedComponentIndex, reviewViewport, false, streaksReviewAuth, isScoreboardReview ? scoreboardReviewState : undefined, isHeroBlockReview ? heroReviewVariant : undefined, isFeaturedContestCardReview ? contestCardReviewView : undefined, isFeaturedContestCardReview ? contestCardReviewVariant : undefined, phaseThreeStateForReview);
    if (!url) return;
    try {
      if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(url);
      else window.prompt("Copy component review link", url);
      setLinkCopied(true);
      window.setTimeout(() => setLinkCopied(false), 1800);
    } catch {
      window.prompt("Copy component review link", url);
    }
  };

  const handleComponentTabKeyDown = (event: ReactKeyboardEvent<HTMLButtonElement>, index: number) => {
    let nextIndex = index;
    if (event.key === "ArrowRight") nextIndex = (index + 1) % componentCards.length;
    else if (event.key === "ArrowLeft") nextIndex = (index - 1 + componentCards.length) % componentCards.length;
    else if (event.key === "Home") nextIndex = 0;
    else if (event.key === "End") nextIndex = componentCards.length - 1;
    else return;

    event.preventDefault();
    setActiveComponentIndex(nextIndex);
    const tabs = event.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>('[role="tab"]');
    requestAnimationFrame(() => tabs?.[nextIndex]?.focus());
  };

  if (embedded) {
    return (
      <section className="phaseSpecimen phaseSpecimen--componentReviewEmbed" aria-label={`${current.name} mobile component review`}>
        <div className="phaseSpecimen__grid phaseSpecimen__grid--components phaseSpecimen__grid--single">
          {componentCards[selectedComponentIndex] ?? null}
        </div>
      </section>
    );
  }

  return (
    <section className="phaseSpecimen" aria-labelledby="phase-component-title">
      <header>
        <span>Phase {phase}.a • Components</span>
        <h1 id="phase-component-title">{[8, 10].includes(phase) ? `${current.name}: differences from NFL` : `${current.name} components`}</h1>
      </header>
      <div className="phaseComponentBrowser">
        <div className="phaseComponentTabs" role="tablist" aria-label={`${current.name} components`}>
          {componentLabels.map((label, index) => (
            <button
              key={`${index}-${label}`}
              id={`phase-${phase}-component-tab-${index}`}
              type="button"
              role="tab"
              aria-selected={selectedComponentIndex === index}
              aria-controls={`phase-${phase}-component-panel`}
              tabIndex={selectedComponentIndex === index ? 0 : -1}
              onClick={() => setActiveComponentIndex(index)}
              onKeyDown={(event) => handleComponentTabKeyDown(event, index)}
            >
              <span>{String(index + 1).padStart(2, "0")}</span>
              {label}
            </button>
          ))}
        </div>
        <div className="phaseComponentReviewToolbar">
          <div className="phaseComponentReviewViewport" role="group" aria-label="Review viewport">
            <span>Review viewport</span>
            <button type="button" aria-pressed={reviewViewport === "desktop"} onClick={() => setReviewViewport("desktop")}>Desktop</button>
            <button type="button" aria-pressed={reviewViewport === "responsive"} onClick={() => setReviewViewport("responsive")}>Responsive • 768px</button>
            <button type="button" aria-pressed={reviewViewport === "mobile"} onClick={() => setReviewViewport("mobile")}>Mobile • 390px</button>
            {isFramedComponentReview(reviewViewport) && phase === 1 && selectedComponentIndex === 0 && <>
              <span className="phaseComponentReviewStateLabel">Banner state</span>
              <button type="button" aria-pressed={!streaksReviewLoggedOut} onClick={() => setStreaksReviewLoggedOut(false)}>Logged in</button>
              <button type="button" aria-pressed={streaksReviewLoggedOut} onClick={() => setStreaksReviewLoggedOut(true)}>Logged out</button>
            </>}
            {isFramedComponentReview(reviewViewport) && isScoreboardReview && <>
              <span className="phaseComponentReviewStateLabel">Scoreboard state</span>
              {sportsDemoStatesForLeague(sportsLeagueForPhase(phase)).map((state) => (
                <button key={state.id} type="button" aria-pressed={scoreboardReviewState === state.id} onClick={() => setScoreboardReviewState(state.id)}>
                  {state.label}
                </button>
              ))}
            </>}
            {isFramedComponentReview(reviewViewport) && isHeroBlockReview && <>
              <span className="phaseComponentReviewStateLabel">Block variant</span>
              {([[
                "full", "Combo + Matchups",
              ], [
                "no-combos", "No Combo",
              ], [
                "one-game", "1 Matchup",
              ]] as const).map(([value, label]) => (
                <button key={value} type="button" aria-pressed={heroReviewVariant === value} onClick={() => setHeroReviewVariant(value)}>{label}</button>
              ))}
            </>}
            {isFramedComponentReview(reviewViewport) && phaseThreeStateOptions.length > 0 && <>
              <span className="phaseComponentReviewStateLabel">Component state</span>
              {phaseThreeStateOptions.map((state) => (
                <button key={state.key} type="button" aria-pressed={phaseThreeStateForReview === state.key} onClick={() => {
                  setPhaseThreeReviewState(state.key);
                  if (isSlipReview && state.key === "empty") setSlipPicksReview(SLIP_EMPTY_PICK_OPTION);
                  else if (isSlipReview && slipPicksReview.key === "0") setSlipPicksReview(COMBO_SIZE_OPTIONS[0]);
                }}>{state.label}</button>
              ))}
            </>}
            {isFramedComponentReview(reviewViewport) && isSlipReview && <>
              <span className="phaseComponentReviewStateLabel">Picks</span>
              {(phaseThreeStateForReview === "empty" ? [SLIP_EMPTY_PICK_OPTION] : COMBO_SIZE_OPTIONS).map((item) => (
                <button key={item.key} type="button" aria-pressed={slipPicksReview.key === item.key} onClick={() => setSlipPicksReview(item)}>{item.label}</button>
              ))}
            </>}
            {isWinnerCardReview && <div className="phaseComponentReviewContestControls">
              <div className="phaseComponentReviewControlRow">
                <span>Market type</span>
                <div className="phaseComponentReviewControlTabs" role="group" aria-label="Winner market type">
                  {WINNER_CATEGORY_OPTIONS.map((item) => (
                    <button key={item.key} type="button" aria-pressed={winnerCategoryReview.key === item.key} onClick={() => setWinnerCategoryReview(item)}>{item.label}</button>
                  ))}
                </div>
              </div>
            </div>}
            {isFramedComponentReview(reviewViewport) && (isPortfolioCardReview || isPortfolioPanelReview) && <>
              <div className="phaseComponentReviewContestControls">
                <div className="phaseComponentReviewControlRow">
                  <span>Entry type</span>
                  <div className="phaseComponentReviewControlTabs" role="group" aria-label="Entry type">
                    {PORTFOLIO_ENTRY_TYPES.map((item) => (
                      <button key={item.key} type="button" aria-pressed={portfolioReviewType.key === item.key} onClick={() => selectPortfolioReview(item.states[0])}>{item.label}</button>
                    ))}
                  </div>
                </div>
                {portfolioReviewType.byMarket && <div className="phaseComponentReviewControlRow">
                  <span>Market</span>
                  <div className="phaseComponentReviewControlTabs" role="group" aria-label="Market">
                    {PORTFOLIO_MARKETS.map((item) => {
                      const cells = portfolioReviewType.states.filter((entry) => entry.market === item.key);
                      const held = cells.find((entry) => entry.label === portfolioReviewState.label) ?? cells[0];
                      return <button key={item.key} type="button" aria-pressed={(portfolioReviewState.market ?? PORTFOLIO_MARKETS[0].key) === item.key} onClick={() => held && selectPortfolioReview(held)}>{item.label}</button>;
                    })}
                  </div>
                </div>}
                <div className="phaseComponentReviewControlRow">
                  <span>State</span>
                  <div className="phaseComponentReviewControlTabs" role="group" aria-label="Lifecycle state">
                    {(portfolioReviewType.byMarket
                      ? portfolioReviewType.states.filter((entry) => entry.market === (portfolioReviewState.market ?? PORTFOLIO_MARKETS[0].key))
                      : portfolioReviewType.states).map((item) => (
                      <button key={item.key} type="button" aria-pressed={portfolioReviewState.key === item.key} onClick={() => selectPortfolioReview(item)}>{item.label}</button>
                    ))}
                  </div>
                </div>
                {COMBO_SIZE_KEYS.has(portfolioReviewState.key) && <div className="phaseComponentReviewControlRow">
                  <span>Picks</span>
                  <div className="phaseComponentReviewControlTabs" role="group" aria-label="Picks in the combo">
                    {COMBO_SIZE_OPTIONS.map((item) => (
                      <button key={item.key} type="button" aria-pressed={comboSizeReview.key === item.key} onClick={() => setComboSizeReview(item)}>{item.label}</button>
                    ))}
                  </div>
                </div>}
              </div>
            </>}
            {isFramedComponentReview(reviewViewport) && isEntryPanelReview && <>
              <div className="phaseComponentReviewContestControls">
                <div className="phaseComponentReviewControlRow">
                  <span>Market</span>
                  <div className="phaseComponentReviewControlTabs" role="group" aria-label="Entry market">
                    {ENTRY_SHAPE_OPTIONS.map((item) => (
                      <button key={item.key} type="button" aria-pressed={entryShapeReview.key === item.key} onClick={() => setEntryShapeReview(item)}>{item.label}</button>
                    ))}
                  </div>
                </div>
                <div className="phaseComponentReviewControlRow">
                  <span>Entries</span>
                  <div className="phaseComponentReviewControlTabs" role="group" aria-label="Number of entries">
                    {ENTRY_COUNT_OPTIONS.map((item) => (
                      <button key={item.key} type="button" aria-pressed={entryCountReview.key === item.key} onClick={() => setEntryCountReview(item)}>{item.label}</button>
                    ))}
                  </div>
                </div>
              </div>
            </>}
            {isFramedComponentReview(reviewViewport) && isFeaturedContestCardReview && <>
              <div className="phaseComponentReviewContestControls">
                <div className="phaseComponentReviewControlRow">
                  <span>Featured cards</span>
                  <div className="phaseComponentReviewControlTabs" role="group" aria-label="Featured contest card display">
                    <button type="button" aria-pressed={contestCardReviewView === "single"} onClick={() => setContestCardReviewView("single")}>One card</button>
                    <button type="button" aria-pressed={contestCardReviewView === "grid"} onClick={() => setContestCardReviewView("grid")}>All cards</button>
                  </div>
                </div>
                {contestCardReviewView === "single" && <div className="phaseComponentReviewControlRow">
                  <span>Variant</span>
                  <div className="phaseComponentReviewControlTabs" role="group" aria-label="Featured contest card variant">
                    {FEATURED_CONTEST_COMPONENT_VARIANTS.map((item) => (
                      <button key={item.card} type="button" aria-pressed={contestCardReviewVariant === item.card} onClick={() => setContestCardReviewVariant(item.card)}>{item.label}</button>
                    ))}
                  </div>
                </div>}
              </div>
            </>}
          </div>
          <button type="button" className="phaseComponentReviewLink" onClick={() => void copyReviewLink()}>{linkCopied ? "Link copied" : "Copy review link"}</button>
        </div>
        {isFramedComponentReview(reviewViewport) && componentSurfaces[selectedComponentIndex] && (
          <p className="phaseComponentSurfaces"><span>Surfaces</span>{componentSurfaces[selectedComponentIndex]}</p>
        )}
        {isFramedComponentReview(reviewViewport) ? (
          <div
            className={`phaseComponentMobileFrame${reviewViewport === "responsive" ? " phaseComponentMobileFrame--responsive" : ""}${isBottomSheetReview ? " phaseComponentMobileFrame--bottomSheet" : ""}`}
            id={`phase-${phase}-component-panel`}
            role="tabpanel"
            aria-labelledby={`phase-${phase}-component-tab-${selectedComponentIndex}`}
          >
            <iframe
              key={`${reviewViewport}-${phase}-${selectedComponentIndex}-${streaksReviewAuth ?? "default"}-${isScoreboardReview ? scoreboardReviewState : "default"}-${isHeroBlockReview ? heroReviewVariant : "default"}-${isFeaturedContestCardReview ? contestCardReviewView : "default"}-${isFeaturedContestCardReview ? contestCardReviewVariant : "default"}-${phaseThreeStateForReview ?? "default"}-${portfolioCardReview.key}-${portfolioPanelReview.key}-${comboSizeReview.key}-${entryShapeReview.key}-${entryCountReview.key}-${slipPicksReview.key}-${winnerCategoryReview.key}`}
              src={componentReviewUrl(phase, selectedComponentIndex, reviewViewport, true, streaksReviewAuth, isScoreboardReview ? scoreboardReviewState : undefined, isHeroBlockReview ? heroReviewVariant : undefined, isFeaturedContestCardReview ? contestCardReviewView : undefined, isFeaturedContestCardReview ? contestCardReviewVariant : undefined, phaseThreeStateForReview)}
              title={`${componentLabels[selectedComponentIndex]} ${reviewViewport} review`}
            />
          </div>
        ) : (
          <div
            key={`${phase}-${selectedComponentIndex}`}
            className="phaseComponentPanel"
            id={`phase-${phase}-component-panel`}
            role="tabpanel"
            aria-labelledby={`phase-${phase}-component-tab-${selectedComponentIndex}`}
          >
            <div className="phaseSpecimen__grid phaseSpecimen__grid--components phaseSpecimen__grid--single">
              {componentCards[selectedComponentIndex] ?? null}
            </div>
          </div>
        )}
        <footer className="phaseComponentPagination">
          <span>{selectedComponentIndex + 1} of {componentCards.length}</span>
          <div>
            <button
              type="button"
              disabled={selectedComponentIndex === 0}
              onClick={() => setActiveComponentIndex((index) => Math.max(index - 1, 0))}
            >
              <LibraryIcon name="ArrowRight" rotate={180} /> Previous component
            </button>
            <button
              type="button"
              disabled={selectedComponentIndex === componentCards.length - 1}
              onClick={() => setActiveComponentIndex((index) => Math.min(index + 1, componentCards.length - 1))}
            >
              Next component <LibraryIcon name="ArrowRight" />
            </button>
          </div>
        </footer>
      </div>
    </section>
  );
}

function SportsWinnerCard({ winner, games, onOpen }: { winner: MarketWinner; games: Game[]; onOpen?: () => void }) {
  const person = personFor(winner.handle);
  const game = games.find((item) => item.id === winner.gameId) ?? GAMES.find((item) => item.id === winner.gameId);
  const market = winner.marketId ? DETAIL_MARKETS.find((item) => item.id === winner.marketId) : undefined;
  const context = game ? `${game.home.abbr} @ ${game.away.abbr}` : market?.topic ?? winner.result;
  const cryptoWindows = winner.cryptoWindows ?? [];
  return (
    <article
      className={onOpen ? "winnerCard winnerCard--interactive" : "winnerCard"}
      role={onOpen ? "button" : undefined}
      tabIndex={onOpen ? 0 : undefined}
      aria-label={onOpen ? `Open ${winner.result}` : undefined}
      onClick={onOpen}
      onKeyDown={(event) => {
        if (onOpen && (event.key === "Enter" || event.key === " ")) {
          event.preventDefault();
          onOpen();
        }
      }}
    >
      <div className="winnerCard__top">
        <div className="winnerCard__who winnerCard__who--static">
          <span className="winnerAvatar"><img src={person.avatar} alt="" /></span>
          <span className="winnerCard__id"><strong>{person.name}</strong><small>@{person.handle} • {winner.when}</small></span>
        </div>
        <div className="winnerCard__foot winnerCard__foot--corner">
          <span className="winnerCard__amount"><strong>${winner.payout}</strong><small>${winner.stake} → ${winner.payout}</small></span>
        </div>
      </div>
      <div className="winnerCard__what">
        <strong>{context}</strong>
        {cryptoWindows.length > 0
          ? <WinnerCryptoChips windows={cryptoWindows} />
          : <WinnerPickChips picks={winner.picks} fallback={winner.result} />}
      </div>
    </article>
  );
}

function WinnerEntryModal({ winner, games, onClose }: { winner: MarketWinner; games: Game[]; onClose: () => void }) {
  const person = personFor(winner.handle);
  const game = games.find((item) => item.id === winner.gameId) ?? GAMES.find((item) => item.id === winner.gameId);
  const market = winner.marketId ? DETAIL_MARKETS.find((item) => item.id === winner.marketId) : undefined;
  const context = game ? `${game.home.abbr} @ ${game.away.abbr}` : market?.topic ?? winner.result;
  const cryptoPicks = (winner.cryptoWindows ?? []).flatMap((window) => Object.entries(window.picks).map(([asset, direction]) => `${window.label} • ${asset.toUpperCase()} price ${direction}`));
  const picks = cryptoPicks.length ? cryptoPicks : winner.picks?.length ? winner.picks : [winner.result];
  const sportsSelections = game ? (winner.selectionIds ?? []).map((id) => BY_ID.get(id)).filter((selection): selection is Selection => Boolean(selection)) : [];
  const pickCount = sportsSelections.length || picks.length;
  const multiplier = winner.stake > 0 ? winner.payout / winner.stake : 0;

  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [onClose]);

  return <div className="dialogLayer" role="presentation">
    <button type="button" className="dialogScrim winnerEntryModal__scrim" aria-label="Close full entry" onClick={onClose} />
    <section className="winnerEntryModal" role="dialog" aria-modal="true" aria-labelledby="winner-entry-title">
      <div className="winnerEntryModal__head">
        <h2 id="winner-entry-title">{winner.result}</h2>
        <button type="button" className="winnerEntryModal__close" aria-label="Close full entry" onClick={onClose}><LibraryIcon name="X" /></button>
      </div>
      <div className="winnerEntryModal__summary">
        <span><small>Multiplier</small><strong>{formatMultiplier(multiplier, 1)}</strong></span>
        <span><small>Payout</small><strong>{formatGroupedEntryAmount(winner.payout)}</strong></span>
      </div>
      <div className="winnerEntryModal__person"><span className="winnerAvatar"><img src={person.avatar} alt="" /></span><span><strong>{person.name}</strong><small>@{person.handle} • {winner.when}</small></span></div>
      <div className="winnerEntryModal__context"><strong>{context}</strong><span>{pickCount} {pickCount === 1 ? "pick" : "picks"}</span></div>
      {game && sportsSelections.length > 0 ? <>
        <div className="sportsLiveEntry__listHead winnerEntryModal__listHead"><span>Your picks</span><span>Result</span></div>
        <div className="sportsLiveEntry__picks winnerEntryModal__settledPicks">
          {sportsSelections.map((selection) => <SportsSettledPickRow key={selection.id} selection={selection} game={game} />)}
        </div>
      </> : <ol className="winnerEntryModal__picks">{picks.map((pick) => <li key={pick}>{pick}</li>)}</ol>}
    </section>
  </div>;
}

function RecentSportsWins({ games, mixedCategories = false }: { games: Game[]; mixedCategories?: boolean }) {
  const [openWinner, setOpenWinner] = useState<MarketWinner | null>(null);
  const allMarketWinners = RECENT_WINNERS.filter((winner): winner is MarketWinner => winner.kind === "market");
  const isMentionWinner = (winner: MarketWinner) => Boolean(winner.marketId && DETAIL_MARKETS.some((market) => market.id === winner.marketId && market.category === "Mention"));
  const sportsWinners = allMarketWinners.filter((winner) => games.some((game) => game.id === winner.gameId));
  const mentionWinner = allMarketWinners.find(isMentionWinner);
  const mixedCategoryWinners = [sportsWinners[0], mentionWinner, PHASE_CRYPTO_SINGLE_WINNER].filter((winner): winner is MarketWinner => Boolean(winner));
  const marketWinners = (mixedCategories ? mixedCategoryWinners : sportsWinners).slice(0, 3);
  if (marketWinners.length === 0) return null;
  return (
    <section className="recentWins" aria-labelledby="recent-wins-title">
      <div className="recentWins__head">
        <h2 id="recent-wins-title">Recent winners</h2>
        <button className="sectionArrowLink">View leaderboard <LibraryIcon name="ArrowRight" /></button>
      </div>
      <div className="winnersGrid">
        {marketWinners.map((winner) => <SportsWinnerCard key={`${winner.handle}-${winner.when}`} winner={winner} games={games} onOpen={() => setOpenWinner(winner)} />)}
      </div>
      {openWinner && <WinnerEntryModal winner={openWinner} games={games} onClose={() => setOpenWinner(null)} />}
    </section>
  );
}

// Six player lines with the most action across the open slate. Ranked from a
// stable hash of the selection id so the order is deterministic per fixture
// rather than random on each render, and capped at one line per player so six
// cards mean six players.
function PopularPlayers({
  games,
  slip,
  reasonFor,
  onSelect,
  onViewAll,
  surface,
}: {
  games: Game[];
  slip: Selection[];
  reasonFor: (selection: Selection) => string;
  onSelect: (selection: Selection) => void;
  onViewAll: () => void;
  surface: "home" | "markets";
}) {
  const lines = useMemo(() => {
    const best = new Map<string, { selection: Selection; metric: PlayerMetric; backers: number }>();
    for (const game of games) {
      for (const selection of game.props) {
        if (selection.suspended) continue;
        const metric = playerMetric(selection);
        const player = metric.player.trim();
        if (!player) continue;
        const backers = 240 + (stableHash(selection.id) % 2600);
        const existing = best.get(player);
        if (!existing || backers > existing.backers) best.set(player, { selection, metric, backers });
      }
    }
    return [...best.values()].sort((a, b) => b.backers - a.backers).slice(0, 6);
  }, [games]);

  if (lines.length < 6) return null;

  return (
    <section className={`popularPlayers popularPlayers--${surface}`} aria-labelledby="popular-players-title">
      <div className="recentWins__head">
        <div>
          <h2 id="popular-players-title">Popular players</h2>
          <p>The player lines with the most action right now</p>
        </div>
        <button className="sectionArrowLink" onClick={onViewAll}>All player props <LibraryIcon name="ArrowRight" /></button>
      </div>
      <div className="popularPlayersGrid">
        {lines.map(({ selection, metric, backers }) => {
          const team = selection.team ? TEAM[selection.team] : undefined;
          return (
            <article className="popularPlayerCard" key={selection.id}>
              <div className="popularPlayerCard__head">
                {team && <TeamChip team={team} size="sm" />}
                <div className="popularPlayerCard__who">
                  <strong title={metric.player}>{metric.player}</strong>
                  <span>{metric.label}</span>
                </div>
              </div>
              <span className="popularPlayerCard__backers communityProof__avatars" aria-label={`${backers.toLocaleString()} backing this line`}>
                {PROFILE_AVATARS.slice(0, 3).map((avatar) => <span key={avatar}><img src={avatar} alt="" /></span>)}
              </span>
              <MarketButton
                selection={selection}
                selected={slip.some((item) => item.id === selection.id)}
                reason={reasonFor(selection)}
                onSelect={onSelect}
              />
            </article>
          );
        })}
      </div>
    </section>
  );
}

function PlayerHotStreaks({
  games,
  slip,
  reasonFor,
  onSelect,
  onViewAll,
}: {
  games: Game[];
  slip: Selection[];
  reasonFor: (selection: Selection) => string;
  onSelect: (selection: Selection) => void;
  onViewAll: () => void;
}) {
  const streaks = useMemo(() => {
    const best = new Map<string, { selection: Selection; metric: PlayerMetric; hits: number; avg: number; ratio: number }>();
    for (const game of games) {
      for (const selection of game.props) {
        const metric = playerMetric(selection);
        // Only "clear the line" markets read as a hot streak (skip Unders).
        if (!metric.binary && !/^over/i.test(selection.label)) continue;
        const log = playerLastFive(selection);
        const hits = log.filter((entry) => entry.hit).length;
        if (hits < 4) continue;
        const playedLog = log.filter((entry) => !entry.dnp);
        const avg = Math.round(playedLog.reduce((sum, entry) => sum + entry.value, 0) / Math.max(playedLog.length, 1));
        const ratio = metric.threshold ? avg / metric.threshold : hits;
        const player = metric.player.trim();
        const existing = best.get(player);
        if (!existing || hits > existing.hits || (hits === existing.hits && ratio > existing.ratio)) {
          best.set(player, { selection, metric, hits, avg, ratio });
        }
      }
    }
    return [...best.values()]
      .sort((a, b) => b.hits - a.hits || b.ratio - a.ratio)
      .slice(0, 8);
  }, [games]);

  if (streaks.length < 3) return null;

  return (
    <section className="hotStreaks" aria-labelledby="hot-streaks-title">
      <div className="recentWins__head">
        <div>
          <h2 id="hot-streaks-title">On a hot streak</h2>
          <p>Players clearing their line in 4 of their last 5 games</p>
        </div>
        <button className="sectionArrowLink" onClick={onViewAll}>All player props <LibraryIcon name="ArrowRight" /></button>
      </div>
      <div className="hotStreaksRail">
        {streaks.map(({ selection, metric, hits, avg }) => {
          const team = selection.team ? TEAM[selection.team] : undefined;
          const player = metric.player.trim();
          return (
            <article className="hotStreakCard" key={selection.id}>
              <div className="hotStreakCard__head">
                {team && <TeamChip team={team} size="sm" />}
                <div className="hotStreakCard__who">
                  <strong title={player}>{player}</strong>
                  <span>{metric.label}</span>
                </div>
                <span className="hotStreakCard__streak" aria-label={`Cleared ${hits} of last 5`}>
                  <strong>{hits}<small>/5</small></strong>
                  <small>L5 cleared</small>
                </span>
              </div>
              {!metric.binary && (
                <p className="hotStreakCard__stat">Averaging <strong>{avg}{metric.unit ? ` ${metric.unit}` : ""}</strong> • line {metric.threshold}</p>
              )}
              <PlayerLastFive selection={selection} />
              <MarketButton
                selection={selection}
                selected={slip.some((item) => item.id === selection.id)}
                reason={reasonFor(selection)}
                onSelect={onSelect}
              />
            </article>
          );
        })}
      </div>
    </section>
  );
}

function FooterHat() {
  const prompts = [
    {
      title: "We want to hear from you",
      copy: "Longshot is new and building out in the open. If you have strong opinions, let’s talk.",
      action: "Book a call with the founders",
      icon: "/assets/icons/CalendarBlank.svg",
    },
    {
      title: "What’s on your mind?",
      copy: "Tell us what’s working, what’s\u00a0broken, or what you wish existed.",
      action: "Take a 2 minute survey",
      icon: null,
    },
  ];

  return (
    <section className="footerHat" aria-label="Contact and feedback">
      <div className="footerHat__inner">
        {prompts.map((prompt) => (
          <article className="footerHat__prompt" key={prompt.title}>
            <div className="footerHat__copy"><h2>{prompt.title}</h2><p>{prompt.copy}</p></div>
            <button>{prompt.icon && <img src={prompt.icon} alt="" aria-hidden="true" />}{prompt.action}{!prompt.icon && <LibraryIcon name="ArrowRight" />}</button>
          </article>
        ))}
      </div>
    </section>
  );
}

function LobbyFooter({ demoPhase, mentionMarketsAvailable, onNavigate, onMarketSection }: { demoPhase: number; mentionMarketsAvailable: boolean; onNavigate: (item: string) => void; onMarketSection: (section: MarketSection) => void }) {
  const columns = [
    { title: "Contests", links: [
      { label: "All contests", minPhase: 1, action: () => onNavigate("Contests") },
      { label: "Streaks", minPhase: 1 },
    ] },
    { title: "Markets", links: [
      { label: "All markets", minPhase: 3, action: () => onNavigate("Markets") },
      { label: demoPhase === 4 ? "NFL" : "Sports", minPhase: 4, action: () => onMarketSection("sports") },
      { label: "Crypto", minPhase: 0, action: () => onMarketSection("crypto") },
      ...(mentionMarketsAvailable ? [{ label: mentionSectionLabel(demoPhase), minPhase: 3, action: () => onMarketSection("mentions") }] : []),
      { label: "Misc", minPhase: 11, action: () => onMarketSection("more") },
    ] },
    { title: "Platform", links: [
      { label: "Portfolio", minPhase: 0, action: () => onNavigate("Portfolio") },
      { label: "Leaderboard", minPhase: 0 },
      { label: "Vault", minPhase: 0 },
      { label: "Refer & Earn", minPhase: 0 },
    ] },
    { title: "Resources", links: [{ label: "Docs", minPhase: 0 }] },
  ];
  return (
    <footer className="lobbyFooter">
      <div className="lobbyFooter__inner">
        <div className="lobbyFooter__top">
          <div className="lobbyFooter__brand">
            <div className="lobbyFooter__brandIntro"><span className="lobbyFooter__wordmark" aria-label="Longshot">longshot</span><p>Some shots are worth taking.</p></div>
            <a className="lobbyFooter__social" href="https://x.com/longshot" target="_blank" rel="noreferrer" aria-label="Longshot on X"><img src="/assets/icons/x-longshot.svg" alt="" /><span>@longshot</span></a>
          </div>
          <div className="lobbyFooter__columns">
            {columns.map((column) => (
              <div className="lobbyFooter__column" key={column.title}>
                <strong>{column.title}</strong>
                {column.links.filter((link) => demoPhase >= link.minPhase).map((link) => <button key={link.label} onClick={link.action}>{link.label}</button>)}
              </div>
            ))}
          </div>
        </div>
        <div className="lobbyFooter__bottom"><span>© Longshot 2026. All rights reserved.</span><button>Terms of Service</button><button>Privacy Policy</button></div>
      </div>
    </footer>
  );
}
