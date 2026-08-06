"use client";

import { Children, Fragment, createContext, isValidElement, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent as ReactKeyboardEvent, type MouseEvent as ReactMouseEvent, type PointerEvent as ReactPointerEvent, type ReactNode, type RefObject } from "react";
import { createPortal } from "react-dom";
import CryptoModule from "./crypto/components/CryptoModule.jsx";
import CryptoMarketExperience from "./crypto/full/App.jsx";

type LeagueId = "NFL" | "NBA" | "NHL";
const LEAGUES: LeagueId[] = ["NFL", "NHL", "NBA"];
type ViewId = "games" | "props";
type MarketSection = "all" | "crypto" | "sports" | "mentions" | "more";
type AppPage = "Home" | "Contests" | "Markets" | "Portfolio" | "Settings";
type DetailCategory = "Crypto" | "Mention" | "More";
type TradeSide = "yes" | "no";
type MarketLifecycle = "scheduled" | "live" | "suspended" | "closed" | "resolved";
type TradeTicketState = "ready" | "submitting" | "success" | "price-changed" | "unavailable" | "suspended";
type SportsDemoGameState = "pregame" | "live" | "final";
type SportsDemoEntryState = "none" | "placed";
type SportsDemoAuthState = "logged-in" | "logged-out";
type InviteDemoState = "has-invites" | "no-invites";
type SlipDemoState = "normal" | "cannot-combine" | "price-unavailable" | "price-changed" | "suspended" | "repricing";
type PhaseFiveMentionState = "none" | "one" | "two" | "overflow";
type SlipSpecimenState = "empty" | SlipDemoState | "logged-out" | "zero-stake" | "submitting" | "success";
type DemoSection = "components" | "context";
type ComponentReviewViewport = "desktop" | "mobile";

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
  { id: "none", label: "None", count: 0, summary: "No live Mention markets; the crypto chart uses the full row." },
  { id: "one", label: "One", count: 1, summary: "One live Mention market occupies the right-hand rail." },
  { id: "two", label: "Two", count: 2, summary: "Two live Mention markets share the right-hand rail." },
  { id: "overflow", label: "3+ overflow", count: 3, summary: "The first two markets use the rail; the third becomes overflow below the chart." },
];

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
  { id: 0, name: "Universal foundations", summary: "Only system tokens, responsive shell rules, accessibility, and universal interaction primitives are demonstrated here." },
  { id: 1, name: "Contest lobby UI refresh (denser UI)", summary: "The existing contest lobby adopts the denser shared cards, filters, and state styling." },
  { id: 2, name: "Referral invite count sidepanel card", summary: "The existing side panel adds a referral invite count that disappears at zero or when unavailable." },
  { id: 3, name: "NFL market launch • Sep 9", summary: "The 2026 NFL regular season starts September 9. NFL discovery, events, slip support, and NFL Portfolio states launch as one vertical slice." },
  { id: 4, name: "Earnings-call markets", summary: "Earnings-call cards, detail, slip, settlement, related markets, and Portfolio states launch together. The wider mention category follows later." },
  { id: 5, name: "Recent winners section", summary: "Market-only winner cards launch on Markets before Search and Community Picks." },
  { id: 6, name: "Home Lobby", summary: "Home is introduced, becomes the default route, and assembles the core product modules." },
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
  const section = params.get("section") === "components" && phase < FINAL_DEMO_PHASE ? "components" as const : "context" as const;
  return { phase, section, embedded: params.get("embed") === "component-review" };
}

function componentReviewUrl(phase: number, component: number, viewport: ComponentReviewViewport, embedded = false, streaksAuth?: "logged-in" | "logged-out", scoreboardState?: SportsDemoGameState, heroVariant?: "full" | "no-combos" | "one-game", contestCardView?: "single" | "grid", contestVariant?: FeaturedContestCardVariant) {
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
  3: {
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
  5: {
    objective: "Measure whether recent-winner proof builds useful engagement with markets and people.",
    events: [
      { name: "winner_card_impression", trigger: "A single or combo winner card is visible." },
      { name: "winner_card_opened", trigger: "A winner card is opened." },
      { name: "winner_profile_opened", trigger: "The winner’s profile is opened." },
      { name: "winner_market_opened", trigger: "A market or pick is opened from the card." },
      { name: "leaderboard_opened", trigger: "View leaderboard is selected." },
    ],
    properties: ["winner_card_type", "market_count", "payout_bucket", "profile_id", "viewport"],
    successMetrics: ["Winner-card engagement rate", "Profile click-through rate", "Market click-through rate", "Leaderboard click-through rate"],
    guardrails: ["Stale or unavailable destination rate", "Payout-data mismatch rate", "Duplicate impression rate"],
  },
  6: {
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
  4: {
    objective: "Measure discovery and trading for earnings-call markets.",
    events: [
      { name: "mention_market_impression", trigger: "A mention-market card is visible." },
      { name: "mention_market_opened", trigger: "A mention-market detail is opened." },
      { name: "mention_outcome_selected", trigger: "A term or Yes / No outcome is selected." },
      { name: "mention_trade_submitted", trigger: "The mention-market trade is accepted." },
      { name: "mention_trade_error_viewed", trigger: "Price-change, unavailable, suspended, or validation feedback appears." },
      { name: "mention_lifecycle_viewed", trigger: "A live, closed, or resolved market state is viewed." },
    ],
    properties: ["market_id", "event_type", "event_date", "schedule_density", "term_count", "lifecycle_state", "outcome_id", "ticket_state", "resolution_source", "viewport"],
    successMetrics: ["Collection card click-through rate", "Detail → selection rate", "Selection → trade conversion", "Earnings-call market engagement", "Volume per market"],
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
      { name: "culture_trade_error_viewed", trigger: "A trade ticket error or lifecycle block appears." },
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
  const displayTime = time
    .replace(/\s+CT$/, "")
    .replace(/\s+(AM|PM)$/, (_, meridiem: string) => meridiem.toLowerCase());
  return isSameDayEvent(day) ? displayTime : `${shortDay(day)} • ${displayTime}`;
}

function isSameDayEvent(day: string) {
  const today = new Date();
  const gameDate = new Date(`${day}, ${today.getFullYear()} 12:00:00`);
  return !Number.isNaN(gameDate.getTime())
    && gameDate.getMonth() === today.getMonth()
    && gameDate.getDate() === today.getDate();
}

function CoverageMeta({ coverage }: { coverage: string }) {
  const parts = coverage.split(" • ");
  const weather = parts.at(-1);
  const weatherIcon = weather === "Clear"
    ? "clear"
    : weather === "Light wind"
      ? "wind"
      : null;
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
  closes: string;
  volume: string;
  identity?: { symbol: string; name: string; color: string };
  image?: { src: string; alt: string };
  contracts: BinaryContract[];
  /* The phase this market becomes available. Phase 4 launches earnings calls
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
  { id: "search-ai-mentions", kind: "Market", title: "Nebius earnings-call mentions", meta: "Nebius Q2 2026 • Aug 12 • 8:00 AM ET", keywords: "nebius cash gigawatt meta nvidia mentioned mentions earnings call stat stats discrete value", destination: "mention-earnings-words" },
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
  { id: "more-bieber-baby", category: "More", topic: "Culture", title: "Will Justin Bieber’s next child be a boy?", meta: "Resolves Dec 31", left: { label: "Yes", odds: "1.74x" }, right: { label: "No", odds: "2.06x" }, image: "/assets/markets/baby-clothes-unsplash.jpg", imageAlt: "Baby clothes and shoes arranged on a blanket" },
  { id: "mention-earnings-words", category: "Mention", topic: "Technology", title: "What will Nebius say during its Q2 earnings call?", meta: "Nebius Q2 2026 • Aug 12 • 8:00 AM ET", left: { label: "Cash", odds: "1.09x" }, right: { label: "Gigawatt", odds: "1.10x" }, image: "/assets/markets/mention-tech-unsplash.jpg", imageAlt: "Team joining a business video conference", selectionChips: ["Cash", "Gigawatt", "Meta"], remainingSelections: 5 },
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
    description: "Trade whether Nebius leadership mentions key AI infrastructure, cloud, and data-center terms during the call.",
    closes: "Aug 12 • 8:00 AM ET",
    volume: "$59K volume",
    identity: { symbol: "NBIS", name: "Nebius Group N.V.", color: "#ffe900" },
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
    description: "Trade whether Datadog leadership says key observability, AI, and consumption terms during the call.",
    closes: "Aug 11 • 8:00 AM ET",
    volume: "$48K volume",
    identity: { symbol: "DDOG", name: "Datadog", color: "#b18cff" },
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
    description: "Trade whether Constellation leadership says key nuclear, grid, and data-center terms during the call.",
    closes: "Aug 11 • 7:30 AM ET",
    volume: "$37K volume",
    identity: { symbol: "CEG", name: "Constellation Energy", color: "#5ad0c0" },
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
    category: "Mention",
    topic: "ConocoPhillips Q2 2026 earnings call",
    tag: "Energy",
    title: "Will “buyback” be said 5 or more times on the ConocoPhillips call?",
    description: "Every qualifying mention during the scheduled earnings call counts.",
    closes: "Aug 11 • 7:00 AM ET",
    volume: "$54K volume",
    identity: { symbol: "COP", name: "ConocoPhillips", color: "#ff8a5c" },
    contracts: [{ id: "cop-buyback-5", label: "5 or more mentions", chance: 63, yes: 1.59, no: 2.70, volume: "$54K" }],
    rules: ["Count spoken uses of “buyback” by a ConocoPhillips representative during the Q2 2026 earnings call.", "Prepared remarks and the question-and-answer period both qualify.", "Analyst and operator usage does not count toward the total."],
    context: "The term was used seven times on the previous quarterly call.",
    resolutionSource: "ConocoPhillips investor relations",
  },
  {
    id: "earnings-parker-tariff",
    category: "Mention",
    topic: "Parker-Hannifin Q2 2026 earnings call",
    tag: "Industrials",
    title: "Will “tariff” be said 3 or more times on the Parker-Hannifin call?",
    description: "Every qualifying mention during the scheduled earnings call counts.",
    closes: "Aug 11 • 8:30 AM ET",
    volume: "$29K volume",
    identity: { symbol: "PH", name: "Parker-Hannifin", color: "#7ec8ff" },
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
    description: "A year-end call on the couple’s next birth announcement.",
    closes: "Dec 31 • 11:59 PM CT",
    volume: "$730K volume",
    image: { src: "/assets/markets/baby-clothes-unsplash.jpg", alt: "Baby clothes and shoes arranged on a blanket" },
    contracts: [{ id: "bieber-boy", label: "Next child is a boy", chance: 57, yes: 1.74, no: 2.06, volume: "$730K" }],
    rules: ["Resolves Yes if Justin and Hailey Bieber publicly confirm the birth of a boy before the deadline.", "Pregnancy announcements alone do not qualify.", "Credible reporting must be confirmed by the family or a representative."],
    context: "The market closes at year-end unless a qualifying birth is confirmed sooner.",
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
  // Yardage milestones such as 75+ and 250+ become sportsbook-style H/L
  // anchors at 74.5 and 249.5 so neither side can push on a whole number.
  const base = /yards/i.test(metric.label) && Number.isInteger(metric.threshold)
    ? metric.threshold - 0.5
    : metric.threshold;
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

function MatchupFormStats({ game, variant = "card", team, defaultOpen = false }: { game: Game; variant?: "card" | "detail" | "team"; team?: Team; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  const [activeTeam, setActiveTeam] = useState(team?.abbr ?? game.home.abbr);
  const [popoverPosition, setPopoverPosition] = useState<{ top: number; left: number } | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const cancelClose = () => { if (closeTimer.current) { clearTimeout(closeTimer.current); closeTimer.current = null; } };
  const scheduleClose = () => { cancelClose(); closeTimer.current = setTimeout(() => setOpen(false), 180); };
  useEffect(() => () => { if (closeTimer.current) clearTimeout(closeTimer.current); }, []);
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
    const close = (event: PointerEvent) => { if (rootRef.current && !rootRef.current.contains(event.target as Node) && !popoverRef.current?.contains(event.target as Node)) setOpen(false); };
    const escape = (event: KeyboardEvent) => { if (event.key === "Escape") setOpen(false); };
    const closeOnScroll = () => setOpen(false);
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", escape);
    window.addEventListener("scroll", closeOnScroll, true);
    return () => { document.removeEventListener("pointerdown", close); document.removeEventListener("keydown", escape); window.removeEventListener("scroll", closeOnScroll, true); };
  }, [open]);

  const openStats = (team: Team, event: ReactMouseEvent) => {
    event.stopPropagation();
    const rect = event.currentTarget.getBoundingClientRect();
    const halfPopover = 221;
    setPopoverPosition(window.innerWidth > 720 ? { top: rect.bottom + 8, left: Math.min(window.innerWidth - halfPopover - 16, Math.max(halfPopover + 16, rect.left + rect.width / 2)) } : null);
    setActiveTeam(team.abbr);
    setOpen(true);
  };

  return (
    <div className={`matchupFormStats matchupFormStats--${variant}`} ref={rootRef} onClick={(event) => event.stopPropagation()}>
      {variant === "team" ? (
        <button type="button" className="matchupFormStats__summary matchupFormStats__summary--team" aria-expanded={open} onClick={(event) => openStats(team ?? game.home, event)}><img src="/assets/icons/ChartBar.svg" alt="" /><span>{teamWins === 5 ? "Won last 5 games" : <>Won last <span className="matchupFormStats__recordLink">{teamWins}/5 games</span></>}</span></button>
      ) : variant === "detail" ? (
        <button type="button" className="matchupFormStats__view" aria-expanded={open} onMouseEnter={(event) => { cancelClose(); openStats(active, event); }} onMouseLeave={scheduleClose} onFocus={(event) => openStats(active, event)} onBlur={scheduleClose} onClick={(event) => openStats(active, event)}><img src="/assets/icons/ChartBar.svg" alt="" />Matchup stats</button>
      ) : (<>
        <button type="button" className="matchupFormStats__summary" onClick={(event) => openStats(game.home, event)}>Won {homeGames.filter((item) => item.won).length} of last 5</button>
        <button type="button" className="matchupFormStats__view" aria-expanded={open} onClick={(event) => openStats(active, event)}><img src="/assets/icons/ChartBar.svg" alt="" />Matchup stats</button>
        <button type="button" className="matchupFormStats__summary matchupFormStats__summary--right" onClick={(event) => openStats(game.away, event)}>Won {awayGames.filter((item) => item.won).length} of last 5</button>
      </>)}
      {open && typeof document !== "undefined" && createPortal(<>
        <button type="button" className="sportsStatsBackdrop" aria-label="Close matchup stats" onClick={(event) => { event.stopPropagation(); setOpen(false); }} />
        <div ref={popoverRef} className="matchupFormStats__popover" role="dialog" aria-label={`${active.city} recent form`} onMouseEnter={cancelClose} onMouseLeave={scheduleClose} style={popoverPosition ? { position: "fixed", top: popoverPosition.top, left: popoverPosition.left, transform: "translateX(-50%)" } : undefined}>
          <div className={activeTeam === game.away.abbr ? "matchupFormStats__tabs matchupFormStats__tabs--second" : "matchupFormStats__tabs"} role="tablist" aria-label="Teams" style={{ "--stats-tab-color": active.color } as CSSProperties}>
            {[game.home, game.away].map((team) => <button key={team.abbr} type="button" role="tab" aria-selected={activeTeam === team.abbr} className={activeTeam === team.abbr ? "matchupFormStats__tab matchupFormStats__tab--active" : "matchupFormStats__tab"} style={activeTeam === team.abbr ? { color: team.ink } : undefined} onClick={(event) => { event.stopPropagation(); setActiveTeam(team.abbr); }}>{team.abbr}</button>)}
          </div>
          <div className="matchupFormStats__head"><strong>L5 • {wins}-{5 - wins}</strong><span>{splitWins}-{5 - splitWins} vs {opponent.abbr}</span></div>
          <div className="matchupFormStats__rows">
            {activeGames.map((item) => <div key={`${item.opponent}-${item.date}`}><span>{item.venue} {item.opponent}</span><strong className={item.won ? "matchupFormStats__win" : undefined}>{item.result}</strong><time>{item.date}</time></div>)}
          </div>
        </div>
      </>, document.body)}
    </div>
  );
}

function PlayerLastFive({ selection }: { selection: Selection }) {
  const [open, setOpen] = useState(false);
  // Anchored by bottom edge rather than top: the popover opens upward and its
  // height is not known until it renders.
  const [popoverPosition, setPopoverPosition] = useState<{ bottom: number; left: number } | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const cancelClose = () => { if (closeTimer.current) { clearTimeout(closeTimer.current); closeTimer.current = null; } };
  const scheduleClose = () => { cancelClose(); closeTimer.current = setTimeout(() => setOpen(false), 180); };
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
    const close = (event: PointerEvent) => { if (rootRef.current && !rootRef.current.contains(event.target as Node) && !popoverRef.current?.contains(event.target as Node)) setOpen(false); };
    const escape = (event: KeyboardEvent) => { if (event.key === "Escape") setOpen(false); };
    // Fixed positioning is measured once, so any scroll detaches it from the
    // trigger — close instead of tracking.
    const closeOnScroll = () => setOpen(false);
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
    setOpen(true);
  };

  const formatValue = (value: number) => metric.binary ? (value ? "Hit" : "Miss") : `${value}${metric.unit ? ` ${metric.unit}` : ""}`;
  const formatAverage = () => metric.binary ? `${hits}/${playedGames.length}` : Number.isInteger(average) ? String(average) : average.toFixed(1);
  return (
    <div className="playerLastFive" ref={rootRef} onMouseLeave={scheduleClose}>
      <button type="button" className="playerLastFive__trigger" aria-expanded={open} aria-label={`${metric.player}, last five average ${formatAverage()}${metric.unit ? ` ${metric.unit}` : ""}`} onMouseEnter={(event) => openHistory(event.currentTarget)} onFocus={(event) => openHistory(event.currentTarget)} onBlur={scheduleClose} onClick={(event) => open ? setOpen(false) : openHistory(event.currentTarget)}>
        <span>L5 {formatAverage()} avg</span>
        <span className="playerLastFive__bars" aria-hidden="true">{games.map((game, index) => <i key={`${game.date}-${index}`} className={game.dnp ? "playerLastFive__bar playerLastFive__bar--dnp" : game.value === 0 ? "playerLastFive__bar playerLastFive__bar--empty" : "playerLastFive__bar"} style={{ height: game.dnp || game.value === 0 ? undefined : `${Math.max(6, Math.min(20, 4 + Math.round((game.value / max) * 16)))}px` }} />)}</span>
      </button>
      {open && typeof document !== "undefined" && createPortal(<>
        <button type="button" className="sportsStatsBackdrop" aria-label="Close player history" onClick={() => setOpen(false)} />
        <div
          ref={popoverRef}
          className="playerLastFive__popover"
          role="dialog"
          aria-label={`${metric.player} last five ${metric.label.toLowerCase()}`}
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

function GameTeamsDiagonal({ game }: { game: Game }) {
  return (
    <span className="slipGamePair" aria-hidden="true">
      <TeamChip team={game.home} size="sm" />
      <TeamChip team={game.away} size="sm" />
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
            <HomeComboCard prebuilt={featuredPrebuilt} onAdd={onAddPrebuilt} showTopMultiplier={!showMatchupRail} />
          </div>
        </div>}

        {showMatchupRail && <aside className="upcomingRail" aria-label="Featured matchups">
          <div className="compactGameList">
            {games.slice(0, 3).map((game) => (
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
        {/* Caret, not an arrow: this control expands the card in place. Navigation
            to the event page lives on the matchup identity beside it. */}
        <button type="button" className="sectionArrowLink propSpotlight__toggle" aria-expanded={expanded} aria-controls={`prop-spotlight-${game.id}`} onClick={onExpand}>{expanded ? "Hide props" : "View props"} <LibraryIcon name="CaretDown" className="propSpotlight__caret" /></button>
      </div>
      <div className="propSpotlight__body" id={`prop-spotlight-${game.id}`} aria-hidden={!expanded}>
        <div className="propMilestoneList propMilestoneList--spotlight">
          {featuredProps.slice(0, 6).map((selection) => (
            <PropMilestoneRow key={selection.id} selection={selection} selections={selections} reasonFor={reasonFor} onSelect={onSelect} shapeAware={altTreatment} altView={altView} onOpenGame={onOpenGame} />
          ))}
        </div>
      </div>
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

function HomeComboCard({ prebuilt, onAdd, showTopMultiplier = false }: { prebuilt: Prebuilt; onAdd: (prebuilt: Prebuilt) => void; showTopMultiplier?: boolean }) {
  const game = GAMES.find((item) => item.id === prebuilt.gameId);
  if (!game) return null;

  const legs = prebuilt.legIds.map((id) => BY_ID.get(id)).filter(Boolean) as Selection[];
  const multiplier = multiplierFor(legs);
  const payout = `$10 → $${(10 * multiplier).toFixed(0)}`;

  return (
    <article className="homeParlayCard" data-token-inspector-label="Combo card" data-token-inspector="Surface: --color-surface-base; Radius: --radius-24; Padding: --space-24; Border/shadow: none">
      <div className="homeParlayCard__top">
        <div className="homeParlayCard__matchup"><MatchupVisual game={game} /></div>
        {showTopMultiplier && <span className="homeParlayCard__topPayout"><strong className="homeParlayCard__multiplier">{formatMultiplier(multiplier, 1)}</strong><small>{payout}</small></span>}
      </div>
      <h3>{prebuilt.title}</h3>
      <p>{prebuilt.reason}</p>
      <div className="homeParlayLegs">
        {legs.map((leg) => <span key={leg.id}>{parlayLegCopy(leg)}</span>)}
      </div>
      <div className={`homeParlayCard__foot${showTopMultiplier ? " homeParlayCard__foot--addOnly" : ""}`}>
        {!showTopMultiplier && <span className="homeParlayCard__payout"><strong className="homeParlayCard__multiplier">{formatMultiplier(multiplier, 1)}</strong><small>{payout}</small></span>}
        <button type="button" className="homeParlayCard__add" onClick={() => onAdd(prebuilt)} aria-label={`Add ${prebuilt.title} to slip`}>
          <img src="/assets/icons/Plus.svg" alt="" aria-hidden="true" />
        </button>
      </div>
    </article>
  );
}

function SlipCountTicker({ count }: { count: number }) {
  const previousCount = useRef(count);
  const [outgoingCount, setOutgoingCount] = useState<number | null>(null);
  const [direction, setDirection] = useState<"up" | "down">("up");
  const [isTicking, setIsTicking] = useState(false);

  useEffect(() => {
    const previous = previousCount.current;
    if (previous === count) return;

    previousCount.current = count;
    setOutgoingCount(previous);
    setDirection(count > previous ? "up" : "down");
    setIsTicking(true);
    const timer = window.setTimeout(() => {
      setOutgoingCount(null);
      setIsTicking(false);
    }, 180);
    return () => window.clearTimeout(timer);
  }, [count]);

  return <span className={`slipCountTicker slipCountTicker--${direction}${isTicking ? " is-ticking" : ""}`} aria-live="polite" aria-atomic="true">
    {outgoingCount !== null && <span className="slipCountTicker__outgoing" aria-hidden="true">{outgoingCount}</span>}
    <span className="slipCountTicker__current" key={count}>{count}</span>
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
  const [tradeSelection, setTradeSelection] = useState<TradeSelection | null>(null);
  const [tradeStake, setTradeStake] = useState(10);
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
  const [phaseFiveMentionState, setPhaseFiveMentionState] = useState<PhaseFiveMentionState>("two");
  const [featuredContestSet, setFeaturedContestSet] = useState<FeaturedContestSet>("crypto-culture");
  const [demoPhase, setDemoPhase] = useState(FINAL_DEMO_PHASE);
  const [demoSection, setDemoSection] = useState<DemoSection>("context");
  const [isComponentReviewEmbed, setIsComponentReviewEmbed] = useState(false);
  const [componentReviewRouteResolved, setComponentReviewRouteResolved] = useState(false);
  const [demoControlsVisible, setDemoControlsVisible] = useState(true);
  const [demoControlsMinimized, setDemoControlsMinimized] = useState(false);

  useEffect(() => {
    setRecentSearchIds(readRecentSearchIds());
  }, []);

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      const data = event.data as { type?: string; open?: boolean };
      if (data?.type === "portfolio-panel-visibility") setPortfolioPanelOpen(Boolean(data.open));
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
    if (demoSection === "components" && demoPhase < FINAL_DEMO_PHASE) {
      url.searchParams.set("section", "components");
      return window.history.replaceState({}, "", url);
    }
    url.searchParams.delete("section");
    url.searchParams.delete("component");
    url.searchParams.delete("viewport");
    url.searchParams.delete("embed");
    window.history.replaceState({}, "", url);
  }, [componentReviewRouteResolved, demoPhase, demoSection, isComponentReviewEmbed]);

  const availableLeagues = LEAGUES.filter((league) => league === "NFL" ? demoPhase >= 3 : league === "NHL" ? demoPhase >= 8 : demoPhase >= 10);
  const games = useMemo(() => gamesByStart(GAMES.filter((game) => selectedLeagues.includes(game.league) && availableLeagues.includes(game.league))), [selectedLeagues, demoPhase]);

  // Desktop accordion for the Player props spotlights: one card expanded at a
  // time, switched by clicking a card's header. Mobile keeps every card
  // expanded (the collapse styles live behind a min-width media query).
  const [activeSpotlightIndex, setActiveSpotlightIndex] = useState(0);
  useEffect(() => { setActiveSpotlightIndex(0); }, [view, games]);
  const prebuilts = useMemo(() => selectedLeagues
    .flatMap((item) => PREBUILTS[item])
    .sort((a, b) => {
      const firstGame = GAMES.find((game) => game.id === a.gameId);
      const secondGame = GAMES.find((game) => game.id === b.gameId);
      return (firstGame ? gameStartValue(firstGame) : Number.MAX_SAFE_INTEGER)
        - (secondGame ? gameStartValue(secondGame) : Number.MAX_SAFE_INTEGER);
    }), [selectedLeagues]);
  const detailMarket = DETAIL_MARKETS.find((market) => market.id === detailMarketId);
  const sportsDetailGame = GAMES.find((game) => game.id === sportsDetailGameId);
  const tradeContract = detailMarket?.contracts.find((contract) => contract.id === tradeSelection?.contractId);
  const tradeMultiplier = tradeContract && tradeSelection ? tradeContract[tradeSelection.side] : 0;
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
  const playerEventResults: SearchResult[] = matchedPlayers.map(({ player, team, game, detail, status }) => {
    const teamIdentity = TEAM[team];
    const playerProps = game?.props.filter((selection) => playerMetric(selection).player === player) ?? [];
    const availableOptions = playerProps.reduce((count, selection) => count + propMilestones(selection).filter((option) => !option.suspended).length, 0);
    const availabilityCopy = status ? `${status}${detail ? ` • ${detail}` : ""}` : "Available";
    return {
      id: `search-player-${team.toLowerCase()}-${player.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
      kind: "Player",
      title: player,
      meta: `${teamIdentity.abbr} ${teamIdentity.name} • ${availabilityCopy} • ${availableOptions} available ${availableOptions === 1 ? "option" : "options"}`,
      keywords: `${player} ${teamIdentity.city} ${teamIdentity.name} ${teamIdentity.abbr} ${game?.league ?? ""} player props injury status next matchup`,
      player: { name: player, team },
    };
  });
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
  const sportsDetailShowsSlip = Boolean(sportsDetailGame) && !(
    (isLoggedOut && sportsDemoGameState !== "pregame")
    || (sportsDemoEntryState === "placed" && sportsDemoGameState !== "pregame")
  );
  const slipVisibleAndExpanded = isMobileViewport
    ? mobileSlipOpen && slip.length > 0
    : sportsDetailShowsSlip || (!sportsDetailGame && desktopSlipOpen && slip.length > 0);
  const primaryNavItems = [
    ...(demoPhase >= 6 ? ["Home"] : []),
    ...(isLoggedOut
      ? ["Contests", "Markets", "Leaderboard"]
      : ["Contests", "Markets", "Portfolio", "Leaderboard"]),
  ]
    .filter((item) => {
      if (demoPhase < 1) return false;
      if (item === "Home") return demoPhase >= 6;
      return item !== "Portfolio" || !isLoggedOut;
    });
  // Keep the Markets treatment stable through Phase 7. Phase 8 is the first
  // point with the wider sports navigation that warrants a different top nav.
  const usesPhaseFourMarketNav = demoPhase >= 3 && demoPhase <= 7;
  const showNavMarketSections = usesPhaseFourMarketNav && activePage === "Markets" && !detailMarket && !sportsDetailGame && !activeAggregateSearch;
  const mobileDrawerItems = [
    { label: "Contests", active: activePage === "Contests", onSelect: () => navigatePrimary("Contests") },
    // Markets categories are children of one destination, so the drawer groups
    // them under an eyebrow rather than repeating "… Markets" per row. Mirrors
    // the desktop Markets link and its available NFL/Crypto/Earnings sub-links.
    {
      group: "Markets",
      items: [
        ...(demoPhase >= 3
          ? [{
              label: "NFL",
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
          label: "Crypto",
          active: activePage === "Markets" && marketSection === "crypto",
          onSelect: () => {
            setActivePage("Markets");
            setMarketSection("crypto");
            setDetailMarketId(null);
            setSportsDetailGameId(null);
            setTradeSelection(null);
            setDrawerOpen(false);
            window.scrollTo({ top: 0, behavior: "smooth" });
          },
        },
        ...(demoPhase >= 4
          ? [{
              label: mentionSectionLabel(demoPhase),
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
    { label: "Leaderboard", active: false, onSelect: () => setDrawerOpen(false) },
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

  // Adding a pick opens the sheet on mobile. On desktop the slip stays collapsed
  // to its launcher: the lobby is a browsing surface, so expanding the drawer
  // over the slate interrupts picking. The event page already behaved this way.
  const openEntry = () => {
    if (typeof window !== "undefined" && window.innerWidth <= 900) setMobileSlipOpen(true);
  };

  const clearEntry = () => {
    setSlip([]);
    setSlipDemoState("normal");
    setSubmitted(false);
    setSportsDemoEntryState("none");
    setDesktopSlipOpen(false);
    setMobileSlipOpen(false);
  };

  const removeSelection = (id: string) => {
    setSlip((items) => items.filter((item) => item.id !== id));
    if (slip.length === 1) {
      setDesktopSlipOpen(false);
      setMobileSlipOpen(false);
    }
  };

  const addSelection = (selection: Selection) => {
    if (selection.suspended) return;
    if (slip.some((item) => item.id === selection.id)) {
      setSlip((items) => items.filter((item) => item.id !== selection.id));
      if (slip.length === 1) setDesktopSlipOpen(false);
      return;
    }
    const milestoneToReplace = slip.find(
      (item) =>
        item.gameId === selection.gameId &&
        item.group === selection.group &&
        item.detail === selection.detail &&
        selection.blockedWith?.includes(item.id),
    );
    if (milestoneToReplace) {
      setSlip((items) => items.map((item) => item.id === milestoneToReplace.id ? selection : item));
      setSubmitted(false);
      openEntry();
      return;
    }
    const blocked = slip.find(
      (item) =>
        item.gameId === selection.gameId &&
        (item.group === selection.group || item.blockedWith?.includes(selection.id) || selection.blockedWith?.includes(item.id)),
    );
    if (blocked) {
      setSlip((items) => items.map((item) => item.id === blocked.id ? selection : item));
      setSubmitted(false);
      openEntry();
      return;
    }
    setSlip((items) => [...items, selection]);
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
  // Phase 5 introduces the combined Markets view, including the crypto chart
  // and the adjacent live-Mention rail.
  useEffect(() => {
    if ((demoPhase === 3 || demoPhase === 4) && marketSection === "all") {
      setMarketSection("sports");
      setSelectedLeagues(["NFL"]);
    }
  }, [demoPhase, marketSection]);

  const selectMarketSection = (section: MarketSection) => {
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
    setTradeSelection(null);
    setMobileTradeOpen(false);
    setMarketSection(section);
  };

  const openDetailMarket = (id: string, prefill?: { contractId: string; side: TradeSide }) => {
    const market = DETAIL_MARKETS.find((item) => item.id === id);
    if (!market) return;
    setActivePage("Markets");
    setAggregateSearchId(null);
    setPlayerSearchTarget(null);
    clearEntry();
    setMarketSection(market.category === "Crypto" ? "crypto" : market.category === "Mention" ? "mentions" : "more");
    setSportsDetailGameId(null);
    setDetailMarketId(id);
    setTradeSelection(prefill ? { marketId: id, contractId: prefill.contractId, side: prefill.side } : null);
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
    setTradeSelection(null);
    setPropCategory("Featured");
    setSportsDemoGameState("pregame");
    setSportsDemoEntryState("none");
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
    setActivePage("Markets");
    setMarketSection("sports");
    setSelectedLeagues([game.league]);
    setDetailMarketId(null);
    setSportsDetailGameId(game.id);
    setTradeSelection(null);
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

  const submitSportsEntry = () => {
    if (isLoggedOut) {
      setSportsDemoAuthState("logged-in");
      return;
    }
    setSlipDemoState("normal");
    setSubmitted(true);
    setSportsDemoEntryState("placed");
  };

  const selectSportsDemoAuthState = (state: SportsDemoAuthState) => {
    setSportsDemoAuthState(state);
    setDrawerOpen(false);
    if (state === "logged-out") {
      setSlipDemoState("normal");
      setSportsDemoEntryState("none");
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
    setTradeSelection({ marketId, contractId, side });
    if (window.innerWidth <= 900) setMobileTradeOpen(true);
  };

  const openProfile = (profile: Person) => {
    clearEntry();
    setAggregateSearchId(null);
    setPlayerSearchTarget(null);
    setPortfolioProfile(profile);
    setActivePage("Portfolio");
    setDetailMarketId(null);
    setSportsDetailGameId(null);
    setTradeSelection(null);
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
      setTradeSelection(null);
      setDrawerOpen(false);
      setPlayerSearchTarget(result.player);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else if (result.kind === "Profile" && result.profile) {
      clearEntry();
      setPortfolioProfile(result.profile);
      setActivePage("Portfolio");
      setDetailMarketId(null);
      setSportsDetailGameId(null);
      setTradeSelection(null);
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
    setTradeSelection(null);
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
      setTradeSelection(null);
      setDrawerOpen(false);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    if (item === "Markets") {
      setActivePage("Markets");
      setMarketSection("all");
      setDetailMarketId(null);
      setSportsDetailGameId(null);
      setTradeSelection(null);
      setDrawerOpen(false);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    if (item === "Contests") {
      clearEntry();
      setActivePage("Contests");
      setDetailMarketId(null);
      setSportsDetailGameId(null);
      setTradeSelection(null);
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
      setTradeSelection(null);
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
    setTradeSelection(null);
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
    setTradeSelection(null);
    setDrawerOpen(false);
    clearEntry();

    if (nextPhase === 3 || nextPhase === 8 || nextPhase === 10) {
      const league = nextPhase === 3 ? "NFL" : nextPhase === 8 ? "NHL" : "NBA";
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
    } else if (nextPhase === 4) {
      setActivePage("Markets");
      setMarketSection("mentions");
    } else if (nextPhase === 5) {
      setActivePage("Markets");
      setMarketSection("all");
    } else if (nextPhase === 6) {
      setActivePage("Home");
    } else if (nextPhase === 7) {
      setActivePage("Settings");
    } else if (nextPhase === 9) {
      setActivePage("Home");
    } else if (nextPhase === 11) {
      const market = DETAIL_MARKETS.find((item) => item.category === "More" || item.category === "Culture") ?? DETAIL_MARKETS[0];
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
    setTradeSelection(null);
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

  // Component subpages (phase 0 foundations and every n.a catalog) review
  // components in isolation, so the product nav stays out of frame; the demo
  // controls remain the way back to the in-context views.
  const isComponentCatalogView = demoPhase === 0 || (demoSection === "components" && demoPhase < FINAL_DEMO_PHASE);

  return (
    <JerseyNumbersContext.Provider value={showJerseyNumbers}>
    <div className={isComponentReviewEmbed ? "appShell appShell--componentReviewEmbed" : isComponentCatalogView ? "appShell appShell--componentCatalog" : "appShell"}>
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
                if (item !== "Markets" || !usesPhaseFourMarketNav) return <Fragment key={item}>{link}</Fragment>;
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
                      <button role="tab" tabIndex={showNavMarketSections ? 0 : -1} aria-selected={marketSection === "sports"} className={marketSection === "sports" ? "navSubLink navSubLink--active" : "navSubLink"} onClick={() => { selectMarketSection("sports"); setSelectedLeagues(["NFL"]); }}>NFL</button>
                      <button role="tab" tabIndex={showNavMarketSections ? 0 : -1} aria-selected={marketSection === "crypto"} className={marketSection === "crypto" ? "navSubLink navSubLink--active" : "navSubLink"} onClick={() => selectMarketSection("crypto")}>Crypto</button>
                      {demoPhase >= 4 && <button role="tab" tabIndex={showNavMarketSections ? 0 : -1} aria-selected={marketSection === "mentions"} className={marketSection === "mentions" ? "navSubLink navSubLink--active" : "navSubLink"} onClick={() => selectMarketSection("mentions")}>{mentionSectionLabel(demoPhase)}</button>}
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
                <button className="avatar" aria-label="Account" aria-expanded={accountOpen && !accountClosing} onClick={() => { setAccountTab("account"); setAccountClosing(false); setAccountOpen(true); }}><span className="avatar__initial">G</span><span className="avatar__status" /></button>
              </>
            )}
          </div>
        </div>
      </header>}

      {drawerOpen && !isComponentReviewEmbed && (
        <nav className="mobileDrawer mobileDrawer--open" aria-label="Mobile navigation">
          <div className="mobileDrawer__inner">
            {mobileDrawerItems.map((item) => ("group" in item ? (
              <div className="drawerGroup" key={item.group}>
                <span className="drawerGroup__eyebrow">{item.group}</span>
                {item.items.map((child) => (
                  <button key={child.label} className={child.active ? "drawerSubLink drawerSubLink--active" : "drawerSubLink"} onClick={child.onSelect}>{child.label}</button>
                ))}
              </div>
            ) : (
              <button key={item.label} className={item.active ? "drawerLink drawerLink--active" : "drawerLink"} onClick={item.onSelect}>{item.label}</button>
            )))}
            {isLoggedOut && <div className="drawerAuthActions"><button onClick={() => selectSportsDemoAuthState("logged-in")}>Log in</button><button onClick={() => selectSportsDemoAuthState("logged-in")}>Sign up</button></div>}
          </div>
        </nav>
      )}

      <main className={activePage === "Home" ? "page homePage" : activePage === "Contests" ? "page contestsPage" : activePage === "Portfolio" ? "portfolioPage" : activePage === "Settings" ? "page settingsPage" : "page lobbyPage"}>
        {demoPhase === 0 ? (
          <DemoPhaseSpecimen />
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
          <SettingsPage />
        ) : <>
        {!activeAggregateSearch && <h1 className="srOnly">{marketSection === "all" ? "Markets" : `${marketSection.slice(0, 1).toUpperCase()}${marketSection.slice(1)} markets`}</h1>}
        {/* At phases 3–7 the market filters live inline in the top
            nav on desktop; this standalone row stays for mobile (and returns
            everywhere once more sections exist). */}
        {/* Phase 3 ships NFL only, so a topic row offering NFL and Crypto is a
            choice between one real destination and one that is not part of the
            phase. It returns from phase 4, where Mentions makes it a real
            choice. */}
        {demoPhase !== 3 && !detailMarket && !sportsDetailGame && !activeAggregateSearch && (
        <div className={usesPhaseFourMarketNav ? "marketNavigation marketNavigation--phase3" : "marketNavigation"} data-ds-node="2307:443">
          <div className="marketPrimaryRow">
            <div className="marketSectionTabs" role="tablist" aria-label="Market categories">
              {demoPhase > 4 && <div className={marketSection === "all" ? "marketTopicBubble marketTopicBubble--active" : "marketTopicBubble"}>
                <button role="tab" aria-selected={marketSection === "all"} className="marketTopicButton" onClick={() => selectMarketSection("all")}>All topics</button>
              </div>}
              {demoPhase >= 3 && demoPhase < 8 && (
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
                ["mentions", mentionSectionLabel(demoPhase), 4],
                ["more", "More", 11],
              ] as [MarketSection, string, number][]).filter(([, , phase]) => demoPhase >= phase).map(([id, label]) => (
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
        ) : detailMarket ? (
          <GenericMarketDetail market={detailMarket} selection={tradeSelection} stake={tradeStake} setStake={setTradeStake} detailTab={detailTab} setDetailTab={setDetailTab} authState={sportsDemoAuthState} onAuth={() => selectSportsDemoAuthState("logged-in")} onTrade={chooseTrade} onClearTrade={() => setTradeSelection(null)} onBack={() => { setDetailMarketId(null); setTradeSelection(null); setMobileTradeOpen(false); }} onOpenRelated={openDetailMarket} demoPhase={demoPhase} />
        ) : sportsDetailGame ? (
          <div className="matchupDetailPage">
          <div className="matchupBreadcrumb">
            <button className="backButton" onClick={() => setSportsDetailGameId(null)}><LibraryIcon name="ArrowRight" className="backButton__arrow" rotate={180} /> Back to {sportsDetailGame.league} markets</button>
            <SharePageMenu className="matchupShare" title={`${sportsDetailGame.home.city} ${sportsDetailGame.home.name} @ ${sportsDetailGame.away.city} ${sportsDetailGame.away.name}`} />
          </div>
          <div className="sportsDetailLayout">
            <SportsMatchupDetail altTreatment={altTreatment} game={sportsDetailGame} category={propCategory} setCategory={setPropCategory} slip={slip} onSelect={addSelection} lockedReason={isLocked} onAddPrebuilt={addPrebuilt} authState={sportsDemoAuthState} onAuth={() => selectSportsDemoAuthState("logged-in")} gameState={sportsDemoGameState} showEntry={sportsDemoEntryState === "placed"} stake={stake} multiplier={slipMultiplier} payout={payout} />
            <aside className="sportsDetailSlip desktopSlip" aria-label="Slip">
              {isLoggedOut && sportsDemoGameState !== "pregame" ? <LoggedOutSportsRail gameState={sportsDemoGameState} onAuth={() => selectSportsDemoAuthState("logged-in")} /> : sportsDemoEntryState === "placed" && sportsDemoGameState !== "pregame" ? <SportsEntriesPanel game={sportsDetailGame} entries={sportsEntriesFor(sportsDetailGame, slip, stake, slipMultiplier, payout, sportsDemoGameState === "final" ? "won" : undefined)} onOpenPortfolio={() => { setSportsDetailGameId(null); setActivePage("Portfolio"); }} /> : <Slip selections={slip} game={sportsDetailGame} stake={stake} setStake={setStake} onRemove={removeSelection} onClear={clearEntry} multiplier={displayedSlipMultiplier} payout={displayedPayout} submitted={submitted} authState={sportsDemoAuthState} demoState={slipDemoState} onAuth={() => selectSportsDemoAuthState("logged-in")} onSubmit={submitSportsEntry} />}
            </aside>
          </div>
          </div>
        ) : marketSection === "all" ? (
          <AllMarketsLobby demoPhase={demoPhase} phaseFiveMentionState={phaseFiveMentionState} onOpenCrypto={() => selectMarketSection("crypto")} onOpenSportsLeague={openSportsLeague} onOpenMarket={openDetailMarket} onOpenSportsGame={(id) => { const game = GAMES.find((item) => item.id === id); if (game) openSportsDetail(game); }} onAddPrebuilt={addPrebuilt} />
        ) : marketSection === "crypto" ? (
          <CryptoMarketExperience />
        ) : marketSection === "mentions" ? (
          <MarketCollectionLobby section="mentions" markets={DETAIL_MARKETS.filter((market) => market.category === "Mention" && marketAvailable(market, demoPhase))} onOpenMarket={openDetailMarket} demoPhase={demoPhase} />
        ) : marketSection === "more" ? (
          <MarketCollectionLobby section="more" markets={DETAIL_MARKETS.filter((market) => market.category === "More")} onOpenMarket={openDetailMarket} />
        ) : <>
        <SportsHeroBlock games={games} prebuilts={prebuilts} selected={slip} reasonFor={isLocked} onSelect={addSelection} onAddPrebuilt={addPrebuilt} onOpenGame={openSportsDetail} />

        {demoPhase >= 5 && <RecentSportsWins games={games} />}

        <PlayerHotStreaks games={games} slip={slip} reasonFor={isLocked} onSelect={addSelection} onViewAll={() => setView("props")} />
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
                  {altTreatment && view === "props" && <div className={altView === "twoSided" ? "viewTabs viewTabs--surface viewTabs--second" : "viewTabs viewTabs--surface"} role="tablist" aria-label="Prop surface">
                    <button role="tab" aria-selected={altView === "milestones"} className={altView === "milestones" ? "viewTab viewTab--active" : "viewTab"} onClick={() => setAltView("milestones")}>Milestones</button>
                    <button role="tab" aria-selected={altView === "twoSided"} className={altView === "twoSided" ? "viewTab viewTab--active" : "viewTab"} onClick={() => setAltView("twoSided")}>O/U</button>
                  </div>}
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
                      expanded={spotlightIndex === activeSpotlightIndex}
                      // Toggles: -1 collapses every card, so an open spotlight can be closed again.
                      onExpand={() => setActiveSpotlightIndex(spotlightIndex === activeSpotlightIndex ? -1 : spotlightIndex)}
                    />
                  ))}
                </div>
              )}
        </section>
        </>}
        </>}
      </main>

      {demoPhase >= 1 && demoSection === "context" && activePage !== "Portfolio" && activePage !== "Settings" && <><FooterHat /><LobbyFooter demoPhase={demoPhase} onNavigate={navigatePrimary} onMarketSection={selectMarketSection} /></>}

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
            onSubmit={() => { setSlipDemoState("normal"); setSubmitted(true); }}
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

      {slip.length > 0 && !(sportsDetailGame && sportsDemoGameState !== "pregame" && sportsDemoEntryState === "placed") && <button className="mobileSlipBar mobileSlipBar--ready" onClick={() => setMobileSlipOpen(true)} aria-label="Open slip">
        <span className="mobileSlipCount"><SlipCountTicker count={slip.length} /></span>
        <span><strong>{`${formatMultiplier(displayedSlipMultiplier, 1)} combo`}</strong><small>{`$${stake} pays $${displayedPayout.toFixed(2)}`}</small></span>
        <LibraryIcon name="CaretDown" className="mobileSlipArrow" rotate={180} />
      </button>}

      {mobileSlipOpen && (
        <div className="sheetLayer" role="presentation">
          <button className="sheetScrim" aria-label="Close slip" onClick={() => setMobileSlipOpen(false)} />
          <div className="mobileSheet" role="dialog" aria-modal="true" aria-label="Slip">
            <div className="sheetHandle" />
            <button className="sheetClose" aria-label="Close" onClick={() => setMobileSlipOpen(false)}><LibraryIcon name="X" /></button>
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
              onSubmit={() => { setSlipDemoState("normal"); setSubmitted(true); }}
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

      {accountOpen && <AccountPanel tab={accountTab} closing={accountClosing} showReferrals={demoPhase >= 2} inviteCount={demoPhase >= 2 && inviteDemoState === "has-invites" ? 3 : undefined} onTab={setAccountTab} onClose={() => setAccountClosing(true)} onDismissed={() => { setAccountOpen(false); setAccountClosing(false); }} onSettings={openSettings} onPortfolio={() => navigatePrimary("Portfolio")} onReferrals={() => { setAccountOpen(false); setAccountClosing(false); window.location.assign("/reference/referrals/full/referral-prototype.html?screen=s3"); }} />}

      {!isComponentReviewEmbed && <SportsDemoControls phase={demoPhase} phases={DEMO_PHASES} section={demoSection} activePage={activePage} authState={sportsDemoAuthState} inviteState={inviteDemoState} gameState={sportsDemoGameState} entryState={sportsDemoEntryState} slipState={slipDemoState} phaseFiveMentionState={phaseFiveMentionState} featuredContestSet={featuredContestSet} showContestVariants={activePage === "Contests"} showInviteState={accountOpen} showSlipState={slipVisibleAndExpanded} showSportsStates={demoSection === "context" && Boolean(sportsDetailGame)} altTreatment={altTreatment} onAltTreatment={setAltTreatment} jerseyNumbers={showJerseyNumbers} onJerseyNumbers={setShowJerseyNumbers} visible={demoControlsVisible} minimized={demoControlsMinimized} onPhase={selectDemoPhase} onSection={selectDemoSection} onSurface={(surface) => { if (surface === "portfolio") { setSearchOpen(false); setDetailMarketId(null); setSportsDetailGameId(null); setPortfolioProfile(undefined); setActivePage("Portfolio"); window.scrollTo({ top: 0, behavior: "smooth" }); } else { selectDemoPhase(demoPhase); } }} onAuthState={selectSportsDemoAuthState} onInviteState={setInviteDemoState} onGameState={selectSportsDemoGameState} onEntryState={setSportsDemoEntryState} onSlipState={selectSlipDemoState} onPhaseFiveMentionState={setPhaseFiveMentionState} onFeaturedContestSet={setFeaturedContestSet} onMinimize={() => setDemoControlsMinimized((value) => !value)} onClose={() => setDemoControlsVisible(false)} onOpen={() => setDemoControlsVisible(true)} />}

      {detailMarket && tradeSelection && tradeContract && (
        <button className="mobileTradeBar" onClick={() => setMobileTradeOpen(true)} aria-label="Open trade ticket">
          <span className={`tradeSideBadge tradeSideBadge--${tradeSelection.side}`}>{tradeSelection.side === "yes" ? "Yes" : "No"}</span>
          <span><strong>{tradeContract.label}</strong><small>{formatMultiplier(tradeMultiplier)} • ${tradeStake} pays ~${(tradeStake * tradeMultiplier).toFixed(2)}</small></span>
          <LibraryIcon name="ArrowUp" />
        </button>
      )}

      {detailMarket && mobileTradeOpen && (
        <div className="sheetLayer" role="presentation">
          <button className="sheetScrim" aria-label="Close trade ticket" onClick={() => setMobileTradeOpen(false)} />
          <div className="mobileSheet mobileTradeSheet" role="dialog" aria-modal="true" aria-label="Trade ticket">
            <div className="sheetHandle" />
            <button className="sheetClose" aria-label="Close" onClick={() => setMobileTradeOpen(false)}><LibraryIcon name="X" /></button>
            <TradeTicket market={detailMarket} selection={tradeSelection} stake={tradeStake} setStake={setTradeStake} authState={sportsDemoAuthState} onAuth={() => selectSportsDemoAuthState("logged-in")} onTrade={chooseTrade} onClear={() => setTradeSelection(null)} />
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
      data-token-inspector="Default: --color-surface-subtle; Hover: --color-surface-inset; Selected: --color-text-primary (inverse); Disabled: --color-surface-strong"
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

function PropMilestoneRow({ selection, selections, reasonFor, onSelect, compact = false, shapeAware = false, altView, onOpenGame }: { selection: Selection; selections: Selection[]; reasonFor: (selection: Selection) => string; onSelect: (selection: Selection) => void; compact?: boolean; shapeAware?: boolean; altView?: AltView; onOpenGame?: () => void }) {
  const team = selection.team ? TEAM[selection.team] : undefined;
  const metric = playerMetric(selection);
  const profile = PLAYER_PROFILES[metric.player];
  const showJerseyNumbers = useContext(JerseyNumbersContext);
  const milestones = propMilestones(selection);
  const railRef = useRef<HTMLDivElement>(null);
  const [railEdges, setRailEdges] = useState({ left: false, right: true });
  const updateRailEdges = () => {
    const rail = railRef.current;
    if (!rail) return;
    setRailEdges({ left: rail.scrollLeft > 2, right: rail.scrollLeft + rail.clientWidth < rail.scrollWidth - 2 });
  };
  useEffect(() => {
    const rail = railRef.current;
    if (!rail) return;
    updateRailEdges();
    const observer = new ResizeObserver(updateRailEdges);
    observer.observe(rail);
    return () => observer.disconnect();
  }, [milestones.length]);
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
            <button
              key={milestone.id}
              className={`propMilestoneButton ${selected ? "propMilestoneButton--selected" : ""} ${locked ? "propMilestoneButton--locked" : ""} ${milestone.suspended ? "propMilestoneButton--suspended" : ""}`}
              onClick={() => onSelect(milestone)}
              disabled={locked}
              title={unavailableReason || `${milestone.label} ${formatMultiplier(milestone.multiplier)}`}
              aria-pressed={selected}
              aria-label={`${selection.detail}, ${milestone.label}, ${formatMultiplier(milestone.multiplier).replace("x", " times")}${unavailableReason ? `, ${unavailableReason}` : ""}`}
            >
              {locked ? <><LibraryIcon name="LockSimple" /><span className="srOnly">{unavailableReason}</span></> : <><span>{milestone.label}</span><strong>{formatMultiplier(milestone.multiplier)}</strong></>}
            </button>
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
  onDoneRef.current = onDone;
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
function useShareCard(selections: Selection[], stake: number, payout: number, game?: Game) {
  const [toast, setToast] = useState("");
  const cardRef = useRef<HTMLDivElement | null>(null);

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
    const text = encodeURIComponent(`${selections.length}-pick ${matchup}combo locked in on @longshot. $${stake.toFixed(2)} to win $${payout.toFixed(2)}. Some shots are worth taking →`);
    const url = encodeURIComponent(`https://longshot.bet/r/${SHARE_REFERRAL}`);
    window.open(`https://x.com/intent/post?text=${text}&url=${url}`, "_blank", "noopener,noreferrer");
  }, [makeBlob, selections.length, stake, payout, game]);

  return { cardRef, toast, setToast, download, copyLink, postX };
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

function Slip({
  selections,
  game,
  stake,
  setStake,
  onRemove,
  onClear,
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
  const hintPlayedRef = useRef(false);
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
  const { cardRef, toast, setToast, download, copyLink, postX } = useShareCard(selections, stake, payout, game);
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
    return (
      <div className="slip slip--success" data-token-inspector-label="Slip success state" data-token-inspector="Surface: --color-surface-raised; Radius: --radius-24; CTA: --color-action-primary-bg">
        <span className="slipSuccess__check" aria-hidden="true"><img src="/assets/icons/CheckFat.svg" alt="" /></span>
        <h2>Submitted</h2>
        <div className="slipSuccess__details">
          <div><span>Wager</span><span>${stake.toFixed(2)}</span></div>
          <div><span>Multiplier</span><span>{formatMultiplier(multiplier)}</span></div>
          <div><span>To win</span><span>${payout.toFixed(2)}</span></div>
        </div>
        <div className="slipSuccess__share">
          <p>Share your entry</p>
          <div>
            <button type="button" onClick={() => void download()}><span className="slipSuccess__disc"><img src="/assets/icons/DownloadSimple.svg" alt="" /></span>Download</button>
            <button type="button" onClick={() => void copyLink()}><span className="slipSuccess__disc"><img src="/assets/icons/Link.svg" alt="" /></span>Copy link</button>
            <button type="button" onClick={() => void postX()}><span className="slipSuccess__disc"><img src="/assets/icons/XLogo.svg" alt="" /></span>Post on X</button>
          </div>
        </div>
        <button className="primaryButton" onClick={onClear}>Done</button>
        {/* Off-screen 1200×675 capture target — laid out rather than hidden so
            html-to-image can rasterize it. */}
        <div className="slipShareCapture" aria-hidden="true">
          <div className="slipShareCard" ref={cardRef}><span>Share card</span></div>
        </div>
        <SlipToast message={toast} onDone={() => setToast("")} />
      </div>
    );
  }
  const selectedIds = new Set(selections.map((selection) => selection.id));
  // The pair that actually clashes, so the conflict message can name both picks
  // instead of restating the general rule.
  const conflictPair = selections.reduce<{ pick: Selection; against: Selection } | null>((found, selection) => {
    if (found) return found;
    const blockedId = selection.blockedWith?.find((id) => selectedIds.has(id));
    const against = blockedId ? selections.find((item) => item.id === blockedId) : undefined;
    return against ? { pick: selection, against } : null;
  }, null);
  const affectedSelection = selections.at(-1);
  // One message covers both triggers — a real blockedWith clash and the demo's
  // forced cannot-combine state — since they describe the same condition. It
  // falls back to the last pick when the demo state has no data conflict behind it.
  const showsConflict = Boolean(conflictPair) || demoState === "cannot-combine";
  const conflictPick = conflictPair?.pick ?? affectedSelection;
  const conflictAgainst = conflictPair?.against ?? selections.find((selection) => selection.id !== conflictPick?.id);
  const blocksSubmission = showsConflict || demoState === "price-unavailable" || demoState === "suspended" || demoState === "repricing";
  const priceChangeAccepted = demoState === "price-changed" && acceptedPriceState === demoState;
  const needsPriceAcceptance = demoState === "price-changed" && !priceChangeAccepted;
  // Repricing and submitting are the same thing to the footer: work is in flight
  // and the button is the one place that says so. Logged out, the button is a
  // sign-up prompt and no provider work is running behind it.
  const isBusy = submitting || (authState === "logged-in" && demoState === "repricing");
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
        <div><h2>{selections.length ? `${selections.length} ${selections.length === 1 ? "pick" : "picks"}` : "0 predictions"}</h2></div>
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
          {game && (
            <div className="slipGame">
              <span><strong>{game.home.abbr} @ {game.away.abbr}</strong><small>{shortDay(game.day)} • {shortTime(game.time)}</small></span>
            </div>
          )}
          <div className="slipLegs">
            {renderedSelections.map((selection) => {
              const isAffected = affectedSelection?.id === selection.id;
              // The message says "remove it above", so the leg it points at is
              // the same one the message names.
              const isConflicting = showsConflict && conflictPick?.id === selection.id;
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
                    {selection.team ? <TeamChip team={TEAM[selection.team]} size="sm" /> : game ? <GameTeamsDiagonal game={game} /> : <span className="slipTeamPlaceholder" aria-hidden="true" />}
                    {/* Selection first and emphasized; the market/prop it came from
                        reads as the quiet label beneath it. */}
                    <span><strong>{selection.label}</strong><small>{selection.detail === "Winner" ? "Game winner" : selection.detail}</small>{isConflicting && <em>Conflicts with another pick</em>}{isSuspended && <span className="srOnly">Temporarily suspended</span>}</span>
                    {/* A suspended leg has no price to show, so it carries the
                        same lock a suspended selector does. A conflicting leg
                        keeps its multiplier: the pick is priced, the combination
                        is what fails. */}
                    {isSuspended ? <LibraryIcon name="LockSimple" /> : <strong>{formatMultiplier(selection.multiplier)}</strong>}
                    {/* Swipe replaces this control on touch, so rendering both
                        would give the same leg two remove affordances. */}
                    {!swipeEnabled && <button onClick={() => onRemove(selection.id)} aria-label={`Remove ${selection.label}`}><LibraryIcon name="X" /></button>}
                  </div>
              </SlipLegSwipe>
            )})}
          </div>
          {/* No actions here: the conflicting leg is already called out in the
              list above and carries its own remove control, so repeating it as
              a button under the message is a second place to do the same thing. */}
          {showsConflict && <div className="slipProviderState" role="alert">
            <strong>These picks can’t be combined</strong>
            <p>{conflictPick
              ? <>{conflictPick.label} conflicts with {conflictAgainst?.label ?? "another pick in this combo"}. Remove one to continue.</>
              : "Picks that conflict or are closely related can’t be combined."}</p>
          </div>}
          {demoState === "price-unavailable" && <div className="slipProviderState" role="alert">
            <strong>Price unavailable</strong>
            <p>We couldn’t price this combo. Try again shortly.</p>
          </div>}
          {demoState === "price-changed" && <div className="slipProviderState" role="status">
            <strong>{priceChangeAccepted ? "New price accepted" : "Your price changed"}</strong>
            <p>{priceChangeAccepted ? "Ready to submit at the updated payout." : "Accept the new multiplier to submit."}</p>
          </div>}
          {demoState === "suspended" && affectedSelection && <div className="slipProviderState" role="alert">
            <strong>Market suspended</strong>
            <p>You can submit once pricing reopens.</p>
          </div>}
        </>
      )}
      <div className="slipFooter">
        {selections.length > 0 && <div className={demoState === "price-changed" ? "payoutRow payoutRow--changed" : "payoutRow"}><strong>{formatMultiplier(multiplier, 1)}</strong><span>${stake} pays <strong>~${payout.toFixed(2)}</strong></span></div>}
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
        {/* pointer-events:none rather than `disabled` while submitting, so the
            button keeps its filled treatment through the spinner dwell.
            Accepting a new price is a confirmation of someone else's change
            rather than the entry itself, so it takes the secondary treatment and
            leaves the filled button for the submit that follows it. */}
        <button
          className={isBusy ? "primaryButton primaryButton--loading" : needsPriceAcceptance ? "secondaryButton" : "primaryButton"}
          disabled={!selections.length || stake <= 0 || (authState === "logged-in" && blocksSubmission)}
          aria-busy={isBusy}
          onClick={handlePrimaryAction}
        >{isBusy ? <><span className="buttonSpinner" aria-hidden="true" />{submitting ? "Submitting" : submitLabel}</> : submitLabel}</button>
        {/* Repricing and submitting resolve on their own, so the only signal is
            the button's spinner. aria-busy does not announce, so the polite live
            region carries it (Market And Provider Lifecycle States). */}
        <span className="srOnly" role="status" aria-live="polite">{isBusy ? (submitting ? "Submitting your entry" : "Checking combo price") : ""}</span>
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
  return (
    <div className="featuredMarketCard" role="button" tabIndex={0} onClick={() => onOpenMarket(market.id)} onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); onOpenMarket(market.id); } }}>
      <span className="featuredMarketCard__top">
        <span className={market.image ? "featuredMarketCard__visual featuredMarketCard__visual--image" : "featuredMarketCard__visual"}>{market.image ? <img src={market.image.src} alt="" loading="lazy" /> : <TopicIcon topic={market.tag ?? market.topic} />}</span>
        <span className="featuredMarketCard__category"><TopicIcon topic={market.tag ?? market.topic} />{market.tag ?? market.topic}</span>
      </span>
      <span className="featuredMarketCard__copy">
        <strong>{market.title}</strong>
        <small>{market.tag ? `${market.topic} • ${market.closes}` : market.closes}</small>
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
    .filter((market) => market.category === "Mention" ? demoPhase >= 4 : market.category === "More" || market.category === "Culture" ? demoPhase >= 11 : true);

  if (markets.length === 0) return null;

  return (
    <aside className="featuredMarketRail" aria-labelledby="featured-market-rail-title">
      <header className="featuredMarketRail__head">
        <h2 id="featured-market-rail-title">Featured markets</h2>
        <p>Tech, launches, and what gets said.</p>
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

type Winner =
  | { kind: "market"; handle: string; when: string; gameId?: string; marketId?: string; result: string; picks?: string[]; stake: number; payout: number }
  | { kind: "contest"; handle: string; when: string; contest: string; place: string; picks?: string[]; stake: number; payout: number };

type MarketWinner = Extract<Winner, { kind: "market" }>;

const RECENT_WINNERS: Winner[] = [
  { kind: "market", handle: "fourthandlong", when: "Aug 6, 2026", gameId: "kc-buf", result: "9-leg same-game combo", picks: ["Chiefs to win", "Game total over 47.5", "Mahomes 275+ pass yds", "Kelce 6+ receptions", "Allen 265+ pass yds", "Allen 50+ rush yds", "Shakir 50+ receiving yds", "Chiefs -3.5", "Cook 65+ rush yds"], stake: 10, payout: 1248 },
  { kind: "market", handle: "linewatcher", when: "Aug 12, 2026", marketId: "mention-earnings-words", result: "2 winning mention markets", picks: ["Cash • Yes", "Gigawatt • Yes"], stake: 20, payout: 128 },
  { kind: "market", handle: "bobcombos", when: "Aug 11, 2026", marketId: "earnings-datadog-terms", result: "3 winning mention markets", picks: ["AI • Yes", "Observability • Yes", "Bits AI • Yes"], stake: 15, payout: 102 },
  { kind: "contest", handle: "combopapi", when: "Aug 6, 2026", contest: "Basketball Daily Roster", place: "1st of 44", picks: ["Gilgeous-Alexander", "Jokić", "Tatum", "Booker", "Brunson"], stake: 5, payout: 250 },
  { kind: "market", handle: "linewatcher", when: "Aug 5, 2026", gameId: "okc-bos", result: "Thunder to win", stake: 25, payout: 61 },
  { kind: "contest", handle: "pho_guy", when: "Aug 5, 2026", contest: "NBA 7-Day Survivor", place: "Survived day 7", stake: 2, payout: 120 },
  { kind: "market", handle: "northstar", when: "Aug 5, 2026", gameId: "sf-phi", result: "49ers to win", stake: 15, payout: 42 },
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

function RecentWinners({ following, onToggleFollow, onOpenProfile, onViewLeaderboard, demoPhase }: { following: string[]; onToggleFollow: (handle: string) => void; onOpenProfile: (profile: Person) => void; onViewLeaderboard: () => void; demoPhase: number }) {
  const winners = RECENT_WINNERS.filter((winner) => {
    if (winner.kind !== "market") return true;
    const game = GAMES.find((item) => item.id === winner.gameId);
    return !game || (game.league === "NFL" ? demoPhase >= 3 : game.league === "NHL" ? demoPhase >= 8 : demoPhase >= 10);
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
  return <div className="tailFadeEmpty"><strong>You&rsquo;re not following anyone yet</strong><p>Follow sharp players from recent winners or search to see their entries here.</p><button type="button" className="secondaryButton" onClick={onDiscoverPeople}>Find people to follow</button></div>;
}

function CommunityPickCard({ entry, onOpenProfile, onSelect, selected, initialExpanded = false }: { entry: FeedEntry; onOpenProfile: (profile: Person) => void; onSelect: (selection: Selection) => void; selected: Selection[]; initialExpanded?: boolean }) {
  const [expanded, setExpanded] = useState(initialExpanded);
  const person = personFor(entry.handle);
  const legs = entry.selectionIds.map((id) => BY_ID.get(id)).filter(Boolean) as Selection[];
  if (!legs.length) return null;
  const isParlay = legs.length > 1;
  const isTailed = legs.every((leg) => selected.some((item) => item.id === leg.id));
  const visibleLegs = expanded ? legs : legs.slice(0, 3);
  const hiddenCount = legs.length - visibleLegs.length;
  const copyAll = () => legs.forEach((leg) => { if (!selected.some((item) => item.id === leg.id)) onSelect(leg); });
  return (
    <article className="feedCard">
      <header className="feedCard__head">
        <button type="button" className="feedCard__who" onClick={() => onOpenProfile(person)}><span className="feedAvatar"><img src={person.avatar} alt="" /></span><span className="feedCard__id"><strong>{person.name}</strong><small>@{person.handle} • {entry.when}</small></span></button>
        <SharePageMenu title={`${person.name}'s ${isParlay ? "parlay" : "pick"}`} className="feedShareMenu feedShareMenu--header" />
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

function TailFadeFeed({ following, onToggleFollow, onOpenProfile, onSelect, selected, onDiscoverPeople }: { following: string[]; onToggleFollow: (handle: string) => void; onOpenProfile: (profile: Person) => void; onSelect: (selection: Selection) => void; selected: Selection[]; onDiscoverPeople: () => void }) {
  const entries = FOLLOW_FEED.filter((entry) => following.includes(entry.handle));
  return (
    <section className="homeSection tailFadeSection" aria-labelledby="home-tailfade-title">
      <div className="recentWins__head">
        <div>
          <span id="home-tailfade-title" role="heading" aria-level={2}>Community picks</span>
          <p>Live entries from the people you follow</p>
        </div>
      </div>
      {entries.length === 0 ? (
        <CommunityFeedEmpty onDiscoverPeople={onDiscoverPeople} />
      ) : (
        <div className="tailFadeList">
          {entries.map((entry) => <CommunityPickCard key={entry.id} entry={entry} onOpenProfile={onOpenProfile} onSelect={onSelect} selected={selected} />)}
        </div>
      )}
    </section>
  );
}

function SettingsProfileCard({ displayName, handle, saved, saveDisabled, onDisplayNameChange, onHandleChange, onSave }: { displayName: string; handle: string; saved: boolean; saveDisabled: boolean; onDisplayNameChange: (value: string) => void; onHandleChange: (value: string) => void; onSave: () => void }) {
  const [handleDraft, setHandleDraft] = useState(handle);
  const normalizedHandle = handleDraft.trim().replace(/^@/, "");
  const handleIsValid = normalizedHandle.length >= 3;
  const handleHasChange = normalizedHandle !== handle;
  const saveHandle = () => {
    if (!handleIsValid || !handleHasChange) return;
    onHandleChange(normalizedHandle);
    setHandleDraft(normalizedHandle);
  };
  return (
    <div className="settingsProfileCard">
      <button type="button" className="settingsAvatar" aria-label="Change profile picture">
        <span className="settingsAvatar__fallback">G</span>
        <span className="settingsAvatar__edit">Edit</span>
      </button>
      <div className="settingsProfileFields">
        <label className="settingsField">
          <span>Display name <small>{displayName.length}/50</small></span>
          <input value={displayName} maxLength={50} onChange={(event) => onDisplayNameChange(event.target.value)} />
        </label>
        <div className="settingsField">
          <span>Unique handle</span>
          <div className="settingsHandleInput settingsHandleInput--inline">
            <span>@</span>
            <input aria-label="Unique handle" value={handleDraft} maxLength={20} onChange={(event) => setHandleDraft(event.target.value.replace(/[^a-zA-Z0-9_]/g, ""))} />
            {handleIsValid && <span className="settingsHandleValid" aria-label="Handle available">✓</span>}
          </div>
          {handleHasChange && <div className="settingsHandleActions"><button type="button" className="settingsPrimaryButton" disabled={!handleIsValid} onClick={saveHandle}>Save handle</button><button type="button" className="settingsTertiaryButton" onClick={() => setHandleDraft(handle)}>Cancel</button></div>}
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
  return (
    <div className="settingsPreferenceRow">
      <span className="settingsRowIcon settingsRowIcon--x" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none"><path d="M13.9 10.47L21.35 2H19.59L13.12 9.35L7.96 2H2L9.81 13.12L2 22H3.76L10.59 14.25L16.04 22H22L13.9 10.47ZM11.48 13.22L10.69 12.11L4.39 3.3H7.11L12.19 10.41L12.98 11.52L19.59 20.76H16.87L11.48 13.22Z" fill="currentColor" /></svg></span>
      <span className="settingsRowCopy"><strong>{connected ? `@${handle}` : "X account"}</strong><small>{connected ? "Connected to your Longshot profile" : "Connect your account to show your X identity."}</small></span>
      <button type="button" className={connected ? "settingsTertiaryButton" : "settingsSecondaryButton"} disabled={busy} onClick={onToggle}>{busy ? "Connecting…" : connected ? "Disconnect" : "Connect X"}</button>
    </div>
  );
}

function SettingsNotificationRow({ enabled, onToggle }: { enabled: boolean; onToggle: () => void }) {
  return (
    <div className="settingsPreferenceRow">
      <span className="settingsRowIcon" style={{ WebkitMaskImage: "url(/assets/icons/Notification.svg)", maskImage: "url(/assets/icons/Notification.svg)" }} aria-hidden="true" />
      <span className="settingsRowCopy"><strong>Push notifications</strong><small>{enabled ? "Updates are sent to this device." : "Get entry, market, and account updates on this device."}</small></span>
      <button type="button" role="switch" aria-checked={enabled} className={enabled ? "settingsSwitch settingsSwitch--on" : "settingsSwitch"} onClick={onToggle}><span /></button>
    </div>
  );
}

function SettingsAnonymousModeRow({ enabled, onToggle }: { enabled: boolean; onToggle: () => void }) {
  return (
    <div className="settingsPreferenceRow">
      <span className="settingsRowIcon settingsRowIcon--anonymous" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none"><path d="M5 10.25h14l-1.4-4.5H6.4L5 10.25Zm1.5 1.75h11a3.5 3.5 0 0 1-3.5 3.5h-4A3.5 3.5 0 0 1 6.5 12Zm1.75 1.25a1.25 1.25 0 1 0 0 2.5 1.25 1.25 0 0 0 0-2.5Zm7.5 0a1.25 1.25 0 1 0 0 2.5 1.25 1.25 0 0 0 0-2.5ZM9.5 17h5l1 2H8.5l1-2Z" fill="currentColor" /></svg></span>
      <span className="settingsRowCopy"><strong>Anonymous mode</strong><small>Hide your wallet address from the quoting party. Fees will double.</small></span>
      <button type="button" role="switch" aria-checked={enabled} className={enabled ? "settingsSwitch settingsSwitch--on" : "settingsSwitch"} onClick={onToggle}><span /></button>
    </div>
  );
}

function SettingsAccountField({ variant, copied = false, onCopy }: { variant: "email" | "address"; copied?: boolean; onCopy?: () => void }) {
  const isAddress = variant === "address";
  return (
    <div className="settingsField">
      <span>{isAddress ? "Deposit address" : "Email address"}</span>
      {isAddress ? <div className="settingsReadout settingsReadout--readonly">
        <strong>0x195e96dF49Dc9E57cc9d60Ef842f6933Aa065eD3</strong>
        <button type="button" className="settingsCopyButton" aria-label="Copy deposit address" onClick={onCopy}><img src={copied ? "/assets/icons/Check.svg" : "/assets/icons/CopySimple.svg"} alt="" /><span>{copied ? "Copied" : "Copy"}</span></button>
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

function SettingsPage() {
  const [displayName, setDisplayName] = useState("gambloor");
  const [savedDisplayName, setSavedDisplayName] = useState("gambloor");
  const [handle, setHandle] = useState("gambloor");
  const [pushEnabled, setPushEnabled] = useState(false);
  const [anonymousMode, setAnonymousMode] = useState(false);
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
        <div className="settingsSection__heading"><h2 id="settings-profile-title">Profile</h2><p>Choose how you appear across Longshot.</p></div>
        <SettingsProfileCard displayName={displayName} handle={handle} saved={saved} saveDisabled={!dirty || !displayName.trim()} onDisplayNameChange={(value) => { setDisplayName(value); setSaved(false); }} onHandleChange={setHandle} onSave={saveProfile} />
      </section>

      <section className="settingsSection" aria-labelledby="settings-notifications-title">
        <div className="settingsSection__heading"><h2 id="settings-notifications-title">Notifications</h2></div>
        <SettingsNotificationRow enabled={pushEnabled} onToggle={() => setPushEnabled((value) => !value)} />
      </section>

      <section className="settingsSection" aria-labelledby="settings-trading-title">
        <div className="settingsSection__heading"><h2 id="settings-trading-title">Trading</h2></div>
        <SettingsAnonymousModeRow enabled={anonymousMode} onToggle={() => setAnonymousMode((value) => !value)} />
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

function AccountPanel({ tab, closing, showReferrals, inviteCount, onTab, onClose, onDismissed, onSettings, onPortfolio, onReferrals }: { tab: "notifications" | "account"; closing: boolean; showReferrals: boolean; inviteCount?: number; onTab: (tab: "notifications" | "account") => void; onClose: () => void; onDismissed: () => void; onSettings: () => void; onPortfolio: () => void; onReferrals: () => void }) {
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
              <span className="accountProfile__avatar accountProfile__avatar--fallback">G</span>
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

const HOME_LEADERBOARD_ROWS = [
  { rank: "01", name: "Username_123", entryCount: "44", pnl: "+$4,823", payout: "$2,500" },
  { rank: "02", name: "Username_123", entryCount: "41", pnl: "+$4,102", payout: "$1,500" },
  { rank: "03", name: "Username_123", entryCount: "44", pnl: "+$3,847", payout: "$500" },
  { rank: "04", name: "Username_123", entryCount: "38", pnl: "+$3,290", payout: "$100" },
  { rank: "05", name: "Username_123", entryCount: "36", pnl: "+$2,976", payout: "$100" },
];

type HomeLeaderboardRowData = (typeof HOME_LEADERBOARD_ROWS)[number];

function HomeLeaderboardRow({ leader, index }: { leader: HomeLeaderboardRowData; index: number }) {
  return <div className="lb-row"><div className="lb-row__left"><span className="lb-row__rank">{leader.rank}</span><div className="lb-row__identity"><span className="leaderboardAvatar"><img src={PROFILE_AVATARS[index % PROFILE_AVATARS.length]} alt="" /></span><span className="lb-row__name">{leader.name}</span></div></div><div className="lb-row__right"><span className="lb-row__cell">{leader.entryCount}</span><span className="lb-row__cell">{leader.pnl}</span><span className="lb-row__cell">{leader.payout}</span></div></div>;
}

function HomeLeaderboard() {
  return (
    <button type="button" className="home-lb" aria-label="Open weekly leaderboard">
      <div className="home-lb__head">
        <div className="home-lb__titles"><p className="home-lb__title"><span className="home-lb__title-desktop">Weekly leaderboard contest</span><span className="home-lb__title-mobile">Leaderboard contest</span></p><p className="home-lb__subtitle"><span className="home-lb__subtitle-desktop">Top 10 prediction market PnL split an additional $5,000</span><span className="home-lb__subtitle-mobile">Top 10 weekly PnLs split an extra $5,000</span></p></div>
        <span className="home-lb__link"><span>Full leaderboard</span><LibraryIcon name="ArrowRight" className="link-arrow" /></span>
      </div>
      <div className="home-lb__table">
        <div className="lb-toolbar lb-toolbar--preview"><span className="lb-cols__cell lb-cols__cell--rank">Rank</span><div className="lb-toolbar__spacer" /><div className="lb-cols"><span className="lb-cols__cell">Entry count</span><span className="lb-cols__cell">Weekly PnL</span><span className="lb-cols__cell">Projected winnings</span></div></div>
        <div className="lb-rows">{HOME_LEADERBOARD_ROWS.map((leader, index) => <Fragment key={`${leader.rank}-${index}`}><HomeLeaderboardRow leader={leader} index={index} />{index < HOME_LEADERBOARD_ROWS.length - 1 && <hr className="lb-divider" />}</Fragment>)}</div>
      </div>
    </button>
  );
}

function HomeMarketsFeature({ onOpenCrypto, onOpenMarket, demoPhase }: { onOpenCrypto: () => void; onOpenMarket: (id: string) => void; demoPhase: number }) {
  const hasFeaturedMarketRail = demoPhase >= 4;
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
  selected: Selection[];
  demoPhase: number;
}) {
  return (
    <div className="homeOverview">
      {!isLoggedOut && demoPhase >= 15 && <PickBackUpSection onOpenActivity={onOpenActivity} onOpenContests={onOpenContests} onOpenCrypto={onOpenCrypto} onOpenSportsGame={onOpenSportsGame} onSelect={onSelect} selected={selected} />}

      {demoPhase >= 6 && <HomeFeaturedContests onOpenContests={onOpenContests} />}

      {demoPhase >= 6 && <SportsLeaguePreview league="NFL" surface="home" onOpenLeague={() => onOpenSports()} onOpenGame={onOpenSportsGame} onAddPrebuilt={onAddPrebuilt} onSelect={onSelect} selected={selected} />}

      {demoPhase >= 14 && <PopularPlayers games={GAMES.filter((game) => game.league === "NFL")} slip={selected} reasonFor={() => ""} onSelect={onSelect} onViewAll={() => onOpenSports()} surface="home" />}

      {demoPhase >= 9 ? (
        <RecentWinners following={following} onToggleFollow={onToggleFollow} onOpenProfile={onOpenProfile} onViewLeaderboard={onOpenContests} demoPhase={demoPhase} />
      ) : demoPhase >= 6 ? (
        <RecentSportsWins games={GAMES.filter((game) => game.league === "NFL")} />
      ) : null}

      {demoPhase >= 6 && <HomeDepositOffer />}

      {demoPhase >= 10 && <SportsLeaguePreview league="NBA" surface="home" onOpenLeague={() => onOpenSports()} onOpenGame={onOpenSportsGame} onAddPrebuilt={onAddPrebuilt} onSelect={onSelect} selected={selected} />}

      {demoPhase >= 9 && <TailFadeFeed following={following} onToggleFollow={onToggleFollow} onOpenProfile={onOpenProfile} onSelect={onSelect} selected={selected} onDiscoverPeople={onDiscoverPeople} />}

      {demoPhase >= 6 && <HomeMarketsFeature onOpenCrypto={onOpenCrypto} onOpenMarket={onOpenMarket} demoPhase={demoPhase} />}

      {!isLoggedOut && demoPhase >= 6 && <HomeReferralBanner />}

      {demoPhase >= 6 && <HomeLeaderboard />}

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
        {parlay && <HomeComboCard prebuilt={parlay} onAdd={onAddPrebuilt} showTopMultiplier={featuredGames.length === 1} />}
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

function AllMarketsLobby({ demoPhase, phaseFiveMentionState, onOpenCrypto, onOpenSportsLeague, onOpenMarket, onOpenSportsGame, onAddPrebuilt }: { demoPhase: number; phaseFiveMentionState: PhaseFiveMentionState; onOpenCrypto: () => void; onOpenSportsLeague: (league: LeagueId) => void; onOpenMarket: (id: string) => void; onOpenSportsGame: (id: string) => void; onAddPrebuilt: (prebuilt: Prebuilt) => void }) {
  const launchedLeagues = LEAGUES.filter((league) => league === "NFL" ? demoPhase >= 3 : league === "NHL" ? demoPhase >= 8 : demoPhase >= 10);
  const liveMentionCount = PHASE_FIVE_MENTION_STATES.find((state) => state.id === phaseFiveMentionState)?.count ?? 0;
  const liveMentionMarkets = demoPhase >= 4 ? MIXED_MARKETS.filter((market) => market.category === "Mention").slice(0, liveMentionCount) : [];
  const railMentionMarkets = liveMentionMarkets.slice(0, 2);
  const overflowMentionMarkets = liveMentionMarkets.slice(2);
  const launchedMixedMarkets = MIXED_MARKETS.filter((market) => {
    if (market.category === "Mention") return false;
    if (demoPhase < 11) return false;
    return market.category !== "Sports" || demoPhase >= 3;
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
        {railMentionMarkets.length > 0 && <aside className={railMentionMarkets.length === 1 ? "liveMentionRail liveMentionRail--one" : "liveMentionRail liveMentionRail--two"} aria-label="Live Mention markets">
          {railMentionMarkets.map((market) => <MixedMarketCard key={market.id} market={market} onOpenMarket={onOpenMarket} onOpenSportsGame={onOpenSportsGame} />)}
        </aside>}
      </section>

      {overflowMentionMarkets.length > 0 && <section className="mixedMarketSection mixedMarketSection--mentionOverflow" aria-labelledby="more-live-mentions-title">
        <div className="marketListHead"><div><h2 id="more-live-mentions-title">More live Mention markets</h2><p>Additional live markets continue below the featured chart.</p></div></div>
        <div className="mixedMarketRows">{overflowMentionMarkets.map((market) => <MixedMarketCard key={market.id} market={market} onOpenMarket={onOpenMarket} onOpenSportsGame={onOpenSportsGame} />)}</div>
      </section>}

      {demoPhase >= 5 && <RecentSportsWins games={GAMES.filter((game) => launchedLeagues.includes(game.league))} />}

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
      <section className="lobbyIntro" aria-labelledby="crypto-markets-title">
        <h2 id="crypto-markets-title">Crypto markets</h2>
        <p>Choose a coin, then pick up or down.</p>
      </section>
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
    return <span className="detailIdentity" style={{ backgroundColor: market.identity.color }}>{market.identity.symbol}</span>;
  }
  return <span className={`detailIdentity detailIdentity--${market.category.toLowerCase()}`}>{market.category === "Mention" ? "“”" : "•••"}</span>;
}

function MentionMarketCard({ market, onOpen }: { market: DetailMarket; onOpen: () => void }) {
  return (
    <button className="mentionCollectionCard" onClick={onOpen}>
      <span className="mentionCollectionCard__top">
        <DetailIdentity market={market} />
        <span className="marketTopicTag"><TopicIcon topic={market.tag ?? market.topic} /><span>{market.tag ?? market.topic}</span></span>
      </span>
      <span className="mentionCollectionCard__copy"><strong>{market.title}</strong><small>{market.topic} • {market.closes}</small></span>
      <span className="mentionCollectionCard__options">
        {market.contracts.slice(0, 3).map((contract) => (
          <span className="mentionCollectionCard__option" key={contract.id}>
            {contract.label.split(/\s+(or)\s+/i).map((part, index) => <span className={part.toLowerCase() === "or" ? "mentionCollectionCard__or" : undefined} key={`${contract.id}-${index}`}>{part}</span>)}
          </span>
        ))}
        {market.contracts.length > 3 ? <small>+{market.contracts.length - 3} more</small> : null}
      </span>
    </button>
  );
}

function CollectionMarketCard({ market, onOpen }: { market: DetailMarket; onOpen: () => void }) {
  return (
    <button className="collectionCard" onClick={onOpen}>
      <div className="collectionCard__head"><DetailIdentity market={market} /><span className="marketTopicTag"><TopicIcon topic={market.tag ?? market.topic} /><span>{market.tag ?? market.topic}</span></span></div>
      <h3>{market.title}</h3>
      <p>{market.description}</p>
      <small className="collectionCard__date">{market.closes}</small>
      <div className="collectionContractPreview">
        {market.contracts.length === 1 ? <><span><small>Yes</small><strong>{formatMultiplier(market.contracts[0].yes)}</strong></span><span><small>No</small><strong>{formatMultiplier(market.contracts[0].no)}</strong></span></> : market.contracts.slice(0, 3).map((contract) => <span key={contract.id}><small>{contract.label}</small><strong>{formatMultiplier(contract.yes)}</strong></span>)}
      </div>
      {market.contracts.length > 3 ? <div className="collectionCard__foot"><span>+{market.contracts.length - 3} more</span></div> : null}
    </button>
  );
}

function MarketCollectionLobby({ section, markets, onOpenMarket, demoPhase = FINAL_DEMO_PHASE }: { section: "mentions" | "more"; markets: DetailMarket[]; onOpenMarket: (id: string) => void; demoPhase?: number }) {
  const isMentions = section === "mentions";
  /* Earnings calls are the whole surface until the category widens, so the
     heading names them rather than the broader category above them. */
  const earningsOnly = isMentions && demoPhase < MENTION_SECTION_WIDENS_AT;
  return (
    <>
      <section className="lobbyIntro" aria-labelledby={`${section}-markets-title`}>
        <h2 id={`${section}-markets-title`}>{earningsOnly ? "Earnings markets" : isMentions ? "Mention markets" : "More markets"}</h2>
        <p>{earningsOnly ? "Words and topics from scheduled calls." : isMentions ? "Words and topics from scheduled events." : "Culture, weather, awards, and more."}</p>
      </section>
      <section className="collectionGrid" aria-label={`${isMentions ? "Mention" : "More"} market collection`}>
        {markets.map((market) => isMentions ? <MentionMarketCard key={market.id} market={market} onOpen={() => onOpenMarket(market.id)} /> : <CollectionMarketCard key={market.id} market={market} onOpen={() => onOpenMarket(market.id)} />)}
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

function buildSportsFinalProbabilityHistory(gameId: string, pregameAwayChance: number, finalAwayChance: number) {
  const history = buildSportsProbabilityHistory(`${gameId}-final`, pregameAwayChance);
  const closingPoints = 12;
  return history.map((point, index) => {
    if (index < history.length - closingPoints) return point;
    const progress = (index - (history.length - closingPoints)) / (closingPoints - 1);
    const eased = 1 - (1 - progress) ** 2;
    return point + (finalAwayChance - point) * eased;
  });
}

type DemoGameScores = { homeScore: number; awayScore: number };

function useDemoGameScores(game: Game, gameState: SportsDemoGameState): DemoGameScores {
  const isLive = gameState === "live";
  const isFinal = gameState === "final";
  const live = liveGameState(game);
  const final = finalGameState(game);
  // Demo simulation: a shared score source keeps every live presentation of a
  // game (scoreboard, probability chart, and labels) on the same beat.
  const [scoreBumps, setScoreBumps] = useState({ home: 0, away: 0, step: 0 });

  useEffect(() => {
    if (!isLive) {
      setScoreBumps({ home: 0, away: 0, step: 0 });
      return undefined;
    }
    const id = window.setInterval(() => {
      setScoreBumps((current) => {
        const step = current.step + 1;
        const points = step % 3 === 0 ? 7 : 3;
        return step % 2 === 0
          ? { ...current, step, away: current.away + points }
          : { ...current, step, home: current.home + points };
      });
    }, 9000);
    return () => window.clearInterval(id);
  }, [game.id, isLive]);

  if (isFinal) return { homeScore: final.homeScore, awayScore: final.awayScore };
  return { homeScore: live.homeScore + scoreBumps.home, awayScore: live.awayScore + scoreBumps.away };
}

function SportsProbabilityChart({ game, gameState = "pregame", scores }: { game: Game; gameState?: SportsDemoGameState; scores?: DemoGameScores }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const introDoneRef = useRef(false);
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);
  const isLive = gameState === "live";
  const isFinal = gameState === "final";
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
    () => isFinal ? buildSportsFinalProbabilityHistory(game.id, pregameAwayChance, finalAwayChance) : buildSportsProbabilityHistory(game.id, awayChance),
    [game.id, pregameAwayChance, finalAwayChance, awayChance, isFinal],
  );
  const series = useMemo(() => [
    { team: game.home, chance: homeChance, history: awayHistory.map((point) => 100 - point) },
    { team: game.away, chance: awayChance, history: awayHistory },
  ], [game.away, game.home, awayChance, homeChance, awayHistory]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const draw = (progress = 1) => {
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
      const left = 8;
      // Every state reserves a right gutter so endpoint labels sit beyond the
      // dot instead of overlapping the probability line.
      const right = gameState === "final" ? 92 : 78;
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
      context.rect(0, 0, revealX, bounds.height);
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
        context.fillStyle = team.chartColor;
        context.globalAlpha = endAlpha;
        context.beginPath();
        context.arc(endX, pointY, 5, 0, Math.PI * 2);
        context.fill();
        context.globalAlpha = endAlpha * 0.14;
        context.beginPath();
        context.arc(endX, pointY, 12, 0, Math.PI * 2);
        context.fill();
        context.globalAlpha = endAlpha;
        context.font = "600 12px Inter, sans-serif";
        const endLabel = `${team.abbr} ${chance}%`;
        const endLabelX = endX + 16;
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
        const isPregamePoint = gameState !== "pregame" && chartProgress < pregameShare;
        const gameProgress = gameState === "pregame" ? 0 : Math.max(0, Math.min(1, (chartProgress - pregameShare) / (1 - pregameShare)));
        const periodCount = game.league === "NHL" ? 3 : 4;
        const periodSeconds = game.league === "NBA" ? 12 * 60 : game.league === "NHL" ? 20 * 60 : 15 * 60;
        const elapsedSeconds = Math.min(periodCount * periodSeconds, Math.round(gameProgress * periodCount * periodSeconds));
        const periodNumber = Math.min(periodCount, Math.floor(elapsedSeconds / periodSeconds) + 1);
        const secondsRemaining = gameProgress >= 1 ? 0 : periodSeconds - (elapsedSeconds % periodSeconds);
        const clockLabel = `${Math.floor(secondsRemaining / 60)}:${String(secondsRemaining % 60).padStart(2, "0")}`;
        const scoreAtPoint = `${game.home.abbr} ${Math.round(targetHomeScore * gameProgress)}–${Math.round(targetAwayScore * gameProgress)} ${game.away.abbr}`;
        const pregameTimeLabel = game.time.replace(" AM", "am").replace(" PM", "pm");
        const dateLabel = gameState === "pregame"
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
    const prefersReducedMotion = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (introDoneRef.current || prefersReducedMotion || hoverIndex !== null) {
      introDoneRef.current = true;
      draw(1);
    } else {
      const duration = 700;
      let startTime = 0;
      const step = (time: number) => {
        if (!startTime) startTime = time;
        const t = Math.min(1, (time - startTime) / duration);
        const eased = 1 - Math.pow(1 - t, 3);
        draw(eased);
        if (t < 1) {
          raf = requestAnimationFrame(step);
        } else {
          introDoneRef.current = true;
        }
      };
      raf = requestAnimationFrame(step);
    }
    const observer = new ResizeObserver(() => draw(1));
    observer.observe(canvas);
    return () => { observer.disconnect(); if (raf) cancelAnimationFrame(raf); };
  }, [series, hoverIndex]);

  return (
    <section className={`sportsProbabilityChart sportsProbabilityChart--${gameState}`} aria-label={`${game.home.abbr} win probability`}>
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
            const ratio = Math.max(0, Math.min(1, (event.clientX - bounds.left - 6) / Math.max(1, bounds.width - 84)));
            setHoverIndex(Math.round(ratio * (series[0].history.length - 1)));
          }}
          onPointerDown={(event) => {
            const bounds = event.currentTarget.getBoundingClientRect();
            const ratio = Math.max(0, Math.min(1, (event.clientX - bounds.left - 6) / Math.max(1, bounds.width - 84)));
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

function OddsLineChart({ marketId, chance, label }: { marketId: string; chance: number; label: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const history = useMemo(() => buildOddsHistory(marketId, chance), [marketId, chance]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const draw = () => {
      const bounds = canvas.getBoundingClientRect();
      const density = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(bounds.width * density));
      canvas.height = Math.max(1, Math.round(bounds.height * density));
      const context = canvas.getContext("2d");
      if (!context) return;
      context.setTransform(density, 0, 0, density, 0, 0);
      context.clearRect(0, 0, bounds.width, bounds.height);
      const tokens = getComputedStyle(canvas);
      const divider = tokens.getPropertyValue("--color-divider-default").trim() || "#24262d";
      const line = tokens.getPropertyValue("--color-icon-secondary").trim() || "#8f98a4";
      const padding = 8;
      const width = Math.max(1, bounds.width - padding * 2);
      const height = Math.max(1, bounds.height - padding * 2);

      context.strokeStyle = divider;
      context.lineWidth = 1;
      [25, 50, 75].forEach((level) => {
        const y = padding + height * (1 - level / 100);
        context.beginPath();
        context.moveTo(padding, y);
        context.lineTo(padding + width, y);
        context.stroke();
      });

      context.strokeStyle = line;
      context.lineWidth = 2.5;
      context.lineCap = "round";
      context.lineJoin = "round";
      // Midpoint quadratic smoothing, matching the sports win-probability chart.
      const points = history.map((point, index) => ({
        x: padding + (index / (history.length - 1)) * width,
        y: padding + height * (1 - point / 100),
      }));
      context.beginPath();
      context.moveTo(points[0].x, points[0].y);
      for (let i = 0; i < points.length - 1; i += 1) {
        const midX = (points[i].x + points[i + 1].x) / 2;
        const midY = (points[i].y + points[i + 1].y) / 2;
        context.quadraticCurveTo(points[i].x, points[i].y, midX, midY);
      }
      const lastPoint = points[points.length - 1];
      context.quadraticCurveTo(lastPoint.x, lastPoint.y, lastPoint.x, lastPoint.y);
      context.stroke();

      const endY = padding + height * (1 - chance / 100);
      context.fillStyle = line;
      context.beginPath();
      context.arc(padding + width, endY, 4.5, 0, Math.PI * 2);
      context.fill();
    };
    draw();
    const observer = new ResizeObserver(draw);
    observer.observe(canvas);
    return () => observer.disconnect();
  }, [history, chance]);

  return (
    <section className="oddsLineChart" aria-label={`${label} odds history`}>
      <div className="oddsChartHeader">
        <span><strong>{label}</strong><small>Odds, last 30 days</small></span>
        <span><strong>{chance}%</strong><small>Current chance</small></span>
      </div>
      <div className="oddsPlot">
        <div className="oddsYAxis" aria-hidden="true">{[75, 50, 25].map((level) => <span key={level} style={{ top: `${100 - level}%` }}>{level}%</span>)}</div>
        <canvas ref={canvasRef} className="oddsCanvas" role="img" aria-label={`${label} moved over the last 30 days and is now ${chance} percent`} />
      </div>
      <div className="oddsChartScale"><span>30 days ago</span><span>Today</span></div>
    </section>
  );
}

const MULTI_LINE_TOKENS = [
  "--color-text-primary",
  "--color-text-secondary",
  "--color-text-tertiary",
  "--color-icon-disabled",
  "--color-border-default",
];

function MultiOddsLineChart({ marketId, contracts, highlightId = null }: { marketId: string; contracts: BinaryContract[]; highlightId?: string | null }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);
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
    const draw = () => {
      const bounds = canvas.getBoundingClientRect();
      const density = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(bounds.width * density));
      canvas.height = Math.max(1, Math.round(bounds.height * density));
      const context = canvas.getContext("2d");
      if (!context) return;
      context.setTransform(density, 0, 0, density, 0, 0);
      context.clearRect(0, 0, bounds.width, bounds.height);
      const tokens = getComputedStyle(canvas);
      const divider = tokens.getPropertyValue("--color-divider-default").trim() || "#2a2d32";
      const border = tokens.getPropertyValue("--color-border-default").trim() || "#3a3d41";
      const surface = tokens.getPropertyValue("--color-surface-base").trim() || "#111215";
      const text = tokens.getPropertyValue("--color-text-secondary").trim() || "#a8b0bc";
      const colors = MULTI_LINE_TOKENS.map((token) => tokens.getPropertyValue(token).trim()).filter(Boolean);
      const padding = 8;
      const width = Math.max(1, bounds.width - padding * 2);
      const height = Math.max(1, bounds.height - padding * 2);

      context.strokeStyle = divider;
      context.lineWidth = 1;
      [25, 50, 75].forEach((level) => {
        const y = padding + height * (1 - level / 100);
        context.beginPath();
        context.moveTo(padding, y);
        context.lineTo(padding + width, y);
        context.stroke();
      });

      // Draw the highlighted series last so it sits above the rest.
      const order = series
        .map((entry, seriesIndex) => ({ entry, seriesIndex }))
        .sort((a, b) => Number(a.entry.contract.id === highlightId) - Number(b.entry.contract.id === highlightId));
      order.forEach(({ entry: { contract, history }, seriesIndex }) => {
        const color = colors[seriesIndex % colors.length] || "#79f373";
        const isDimmed = highlightId !== null && contract.id !== highlightId;
        const isHighlighted = highlightId !== null && contract.id === highlightId;
        context.globalAlpha = isDimmed ? 0.2 : 1;
        context.strokeStyle = color;
        context.lineWidth = isHighlighted ? 3.25 : 2.25;
        context.lineCap = "round";
        context.lineJoin = "round";
        // Smooth the line with midpoint quadratic curves, matching the sports
        // win-probability chart, so the series read as clean trends.
        const points = history.map((point, pointIndex) => ({
          x: padding + (pointIndex / (history.length - 1)) * width,
          y: padding + height * (1 - point / 100),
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
        const endY = padding + height * (1 - contract.chance / 100);
        context.fillStyle = color;
        context.beginPath();
        context.arc(padding + width, endY, isHighlighted ? 5 : 4, 0, Math.PI * 2);
        context.fill();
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
          color: colors[seriesIndex % colors.length] || "#79f373",
          label: `${contract.label} ${history[pointIndex].toFixed(1)}%`,
          pointY: padding + height * (1 - history[pointIndex] / 100),
          displayY: padding + height * (1 - history[pointIndex] / 100),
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
    draw();
    const observer = new ResizeObserver(draw);
    observer.observe(canvas);
    return () => observer.disconnect();
  }, [series, hoverIndex, highlightId]);

  return (
    <section className="oddsLineChart oddsLineChart--multi" aria-label="Outcome odds history">
      <div className="multiOddsLegend">
        {topContracts.map((contract, index) => (
          <span key={contract.id}>
            <i style={{ background: `var(${MULTI_LINE_TOKENS[index % MULTI_LINE_TOKENS.length]})` }} />
            <span>{contract.label}</span>
            <strong>{contract.chance}%</strong>
          </span>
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
      <div className="oddsChartScale"><span>30 days ago</span><span>Today</span></div>
    </section>
  );
}

function MarketDetailHeader({ market, demoPhase = FINAL_DEMO_PHASE }: { market: DetailMarket; demoPhase?: number }) {
  const lifecycle = market.lifecycle ?? "scheduled";
  /* While the surface is earnings-only the category prefix says nothing the
     topic has not already said - "Mention • Nebius Q2 2026 earnings call". It
     returns once the category widens and topics stop all being calls. */
  const earningsOnly = market.category === "Mention" && demoPhase < MENTION_SECTION_WIDENS_AT;
  return <header className="detailHeader"><DetailIdentity market={market} /><div><span>{earningsOnly ? market.topic : `${market.category} • ${market.topic}`}</span><h2>{market.title}</h2><p>{market.description}</p>{market.lifecycle && <em className={`marketLifecycle marketLifecycle--${lifecycle}`}>{lifecycle}</em>}</div></header>;
}

function MarketContractRow({ market, contract, selection, onTrade, onHover }: { market: DetailMarket; contract: BinaryContract; selection: TradeSelection | null; onTrade: (marketId: string, contractId: string, side: TradeSide) => void; onHover?: (contractId: string | null) => void }) {
  const lifecycle = market.lifecycle ?? "scheduled";
  const locked = lifecycle === "suspended" || lifecycle === "closed" || lifecycle === "resolved";
  return (
    <article className={`contractRow contractRow--${lifecycle}`} onMouseEnter={() => onHover?.(contract.id)} onMouseLeave={() => onHover?.(null)}>
      <span className="contractCopy"><strong>{contract.label}</strong><small>{contract.volume} volume</small></span>
      <strong className="contractChance">{contract.chance}%</strong>
      <div className="contractActions">
        <button disabled={locked} className={`contractAction contractAction--yes ${selection?.contractId === contract.id && selection.side === "yes" ? "contractAction--selected" : ""}`} aria-pressed={selection?.contractId === contract.id && selection.side === "yes"} onClick={() => onTrade(market.id, contract.id, "yes")}><span>{lifecycle === "resolved" ? "Won" : "Yes"}</span> <strong>{formatMultiplier(contract.yes)}</strong></button>
        <button disabled={locked} className={`contractAction contractAction--no ${selection?.contractId === contract.id && selection.side === "no" ? "contractAction--selected" : ""}`} aria-pressed={selection?.contractId === contract.id && selection.side === "no"} onClick={() => onTrade(market.id, contract.id, "no")}><span>{lifecycle === "resolved" ? "Lost" : "No"}</span> <strong>{formatMultiplier(contract.no)}</strong></button>
      </div>
    </article>
  );
}

function MarketInfoPanel({ market, activeTab, onChange }: { market: DetailMarket; activeTab: "rules" | "context"; onChange: (tab: "rules" | "context") => void }) {
  return (
    <section className="rulesSection" aria-labelledby="rules-title">
      <div className="rulesTabs" role="tablist" aria-label="Market information">
        <button role="tab" aria-selected={activeTab === "rules"} className={activeTab === "rules" ? "rulesTab rulesTab--active" : "rulesTab"} onClick={() => onChange("rules")}>Rules</button>
        <button role="tab" aria-selected={activeTab === "context"} className={activeTab === "context" ? "rulesTab rulesTab--active" : "rulesTab"} onClick={() => onChange("context")}>Market context</button>
      </div>
      {activeTab === "rules" ? <div key={activeTab} className="rulesContent tabPanelMotion"><h2 id="rules-title">How this market resolves</h2>{market.rules.map((rule) => <p key={rule}>{rule}</p>)}<div className="resolutionSource"><span>Resolution source</span>{market.resolutionSource === "Longshot" ? <span className="resolutionSource__logo" role="img" aria-label="Longshot" style={{ WebkitMaskImage: "url(/assets/longshot-logo.svg)", maskImage: "url(/assets/longshot-logo.svg)" }} /> : <strong>{market.resolutionSource}</strong>}</div></div> : <div key={activeTab} className="rulesContent tabPanelMotion"><h2 id="rules-title">Market context</h2><p>{market.context}</p></div>}
    </section>
  );
}

function RelatedMarketRow({ market, onOpen }: { market: DetailMarket; onOpen: () => void }) {
  return <button onClick={onOpen}><DetailIdentity market={market} /><span><strong>{market.title}</strong><small>{market.closes}</small></span><LibraryIcon name="ArrowRight" /></button>;
}

/* A market is available once its phase has landed. Phase 4 ships earnings calls
   only, so the press-conference and policy-address mention markets carry
   minPhase 11 and must be filtered wherever a market can be reached - the
   lobby, the featured rail, browse rows, related markets, and the specimen
   fixtures. Missing one lets a phase-4 viewer reach phase-11 inventory. */
const marketAvailable = (market: DetailMarket, phase: number) => market.minPhase === undefined || phase >= market.minPhase;

/* Phase 4 launches earnings calls only, so the surface says Earnings. It widens
   to Mentions at the phase that adds the press conference and policy address -
   the label names what is actually in it rather than the category it will
   eventually cover. */
const MENTION_SECTION_WIDENS_AT = 11;
const mentionSectionLabel = (phase: number) => (phase >= MENTION_SECTION_WIDENS_AT ? "Mentions" : "Earnings");

function GenericMarketDetail({ market, selection, stake, setStake, detailTab, setDetailTab, authState, onAuth, onTrade, onClearTrade, onBack, onOpenRelated, demoPhase = FINAL_DEMO_PHASE }: { market: DetailMarket; selection: TradeSelection | null; stake: number; setStake: (stake: number) => void; detailTab: "rules" | "context"; setDetailTab: (tab: "rules" | "context") => void; authState: SportsDemoAuthState; onAuth: () => void; onTrade: (marketId: string, contractId: string, side: TradeSide) => void; onClearTrade: () => void; onBack: () => void; onOpenRelated: (id: string) => void; demoPhase?: number }) {
  const firstContract = market.contracts[0];
  const chartContract = market.contracts.find((contract) => contract.id === selection?.contractId) ?? firstContract;
  const related = DETAIL_MARKETS.filter((item) => item.category === market.category && item.id !== market.id && marketAvailable(item, demoPhase)).slice(0, 3);
  const [hoveredContractId, setHoveredContractId] = useState<string | null>(null);
  return (
    <div className="detailLayout">
      <div className="matchupBreadcrumb">
        <button className="backButton" onClick={onBack}><LibraryIcon name="ArrowRight" className="backButton__arrow" rotate={180} /> Back to {market.category === "Mention" ? mentionSectionLabel(demoPhase).toLowerCase() : market.category.toLowerCase()} markets</button>
        <SharePageMenu className="matchupShare" title={market.title} />
      </div>
      <div className="detailMain">
        <MarketDetailHeader market={market} demoPhase={demoPhase} />
        <div className="detailMeta"><span>{market.closes}</span></div>

        {market.contracts.length > 2 ? <MultiOddsLineChart marketId={market.id} contracts={market.contracts} highlightId={hoveredContractId} /> : <OddsLineChart marketId={`${market.id}-${chartContract.id}`} chance={chartContract.chance} label={chartContract.label} />}

        <section id="market-outcomes" className="contractSection" aria-labelledby="contracts-title">
          <div className="marketListHead"><div><h2 id="contracts-title">{market.category === "Mention" ? "Mentions" : market.contracts.length === 1 ? "Outcome" : "Outcomes"}</h2><p>{market.category === "Mention" ? "Select which terms will be said." : market.contracts.length === 1 ? "Choose Yes or No." : "Choose one."}</p></div></div>
          <div className="contractRows">
            {market.contracts.map((contract) => <MarketContractRow key={contract.id} market={market} contract={contract} selection={selection} onTrade={onTrade} onHover={setHoveredContractId} />)}
          </div>
        </section>

        <MarketInfoPanel market={market} activeTab={detailTab} onChange={setDetailTab} />

        {related.length > 0 && <section className="relatedMarkets" aria-labelledby="related-title"><div className="marketListHead"><div><h2 id="related-title">Related markets</h2></div></div><div>{related.map((item) => <RelatedMarketRow key={item.id} market={item} onOpen={() => onOpenRelated(item.id)} />)}</div></section>}
      </div>
      <aside className="detailTradeRail" aria-label="Trade ticket"><TradeTicket market={market} selection={selection} stake={stake} setStake={setStake} authState={authState} onAuth={onAuth} onTrade={onTrade} onClear={onClearTrade} /></aside>
    </div>
  );
}

function TradeTicket({ market, selection, stake, setStake, authState, onAuth, onTrade, onClear, state = "ready", onSubmit }: { market: DetailMarket; selection: TradeSelection | null; stake: number; setStake: (stake: number) => void; authState: SportsDemoAuthState; onAuth: () => void; onTrade: (marketId: string, contractId: string, side: TradeSide) => void; onClear: () => void; state?: TradeTicketState; onSubmit?: () => void }) {
  const contract = market.contracts.find((item) => item.id === selection?.contractId);
  const multiplier = contract && selection ? contract[selection.side] : 0;
  const isEmpty = !contract || !selection;
  if (state === "success" && !isEmpty) return <div className="slip tradeTicket slip--success"><h2>Entry placed</h2><p>Your prediction is in.</p><div className="successPayout"><span>Potential payout</span><strong>${(stake * multiplier).toFixed(2)}</strong></div><button className="primaryButton" onClick={onClear}>Place another</button></div>;
  const blocked = state === "submitting" || state === "unavailable" || state === "suspended";
  const submitLabel = authState === "logged-out" ? "Sign up to submit entry" : state === "submitting" ? "Submitting…" : state === "unavailable" ? "Price unavailable" : state === "suspended" ? "Market suspended" : state === "price-changed" ? "Accept updated price" : "Submit entry";
  return (
    <div className={isEmpty ? "slip tradeTicket slip--empty" : "slip tradeTicket"} data-token-inspector-label="Market slip" data-token-inspector="Shared slip shell: --color-surface-base; Radius: --radius-24; Padding: --space-20; Border/shadow: none">
      <header className="slip__head"><h2>{isEmpty ? "0 predictions" : "1 prediction"}</h2></header>
      {isEmpty ? <div className="emptySlip"><button className="emptySlipAdd" type="button" onClick={() => document.getElementById("market-outcomes")?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" })}><LibraryIcon name="Plus" />Add a selection</button></div> : <>
        <div className="ticketPrediction">
          <div className="ticketPrediction__head"><span>{market.title}</span><button onClick={onClear} aria-label={`Remove ${contract!.label}`}><LibraryIcon name="X" /></button></div>
          <strong>{contract!.label}</strong>
          <div className="tradeSideTabs"><button className={selection!.side === "yes" ? "tradeSideTab tradeSideTab--yes tradeSideTab--active" : "tradeSideTab tradeSideTab--yes"} onClick={() => onTrade(market.id, contract!.id, "yes")}>Yes {formatMultiplier(contract!.yes)}</button><button className={selection!.side === "no" ? "tradeSideTab tradeSideTab--no tradeSideTab--active" : "tradeSideTab tradeSideTab--no"} onClick={() => onTrade(market.id, contract!.id, "no")}>No {formatMultiplier(contract!.no)}</button></div>
        </div>
        <p className="tradeRule"><img src="/assets/icons/LockSimple.svg" alt="" />Choosing another answer replaces this one.</p>
        {state === "price-changed" && <div className="slipProviderState" role="status"><strong>Your price changed</strong><p>Accept the new price to submit.</p></div>}
        {state === "unavailable" && <div className="slipProviderState" role="alert"><strong>Price unavailable</strong><p>Try again shortly.</p></div>}
        {state === "suspended" && <div className="slipProviderState" role="alert"><strong>Market suspended</strong><p>You can submit once trading resumes.</p></div>}
      </>}
      <div className="slipFooter">
        {!isEmpty && <div className="payoutRow"><strong>{formatMultiplier(multiplier)}</strong><span>${stake} pays <strong>~${(stake * multiplier).toFixed(2)}</strong></span></div>}
        <div className="stakeRow">
          <div className="quickAdds">{[5, 10, 15].map((amount) => <button key={amount} onClick={() => setStake(stake + amount)}>+${amount}</button>)}</div>
          <label className="stakeInput"><span>$</span><input aria-label="Trade amount" inputMode="numeric" value={stake} onChange={(event) => setStake(Math.max(0, Number(event.target.value.replace(/\D/g, "")) || 0))} /></label>
        </div>
        {!isEmpty && authState === "logged-out" && <p className="slipAuthNote">Create an account to submit this prediction and track its result.</p>}
        {/* Same rule as the sports slip: the in-flight spinner lives in the
            button that is doing the work, not in a card above it. */}
        <button className={state === "submitting" ? "primaryButton primaryButton--loading" : "primaryButton"} disabled={isEmpty || stake <= 0 || blocked} aria-busy={state === "submitting"} onClick={authState === "logged-out" ? onAuth : onSubmit}>{state === "submitting" ? <><span className="buttonSpinner" aria-hidden="true" />{submitLabel}</> : submitLabel}</button>
        <span className="srOnly" role="status" aria-live="polite">{state === "submitting" ? "Submitting your prediction" : ""}</span>
      </div>
    </div>
  );
}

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
  possession: string;
  situation?: string;
  downDistance?: string;
  fieldPosition?: string;
  homeTimeouts: number;
  awayTimeouts: number;
};

function liveGameState(game: Game): LiveGameState {
  if (game.league === "NBA") return { awayScore: 91, homeScore: 94, period: "4th quarter", clock: "6:18", possession: game.home.abbr, homeTimeouts: 3, awayTimeouts: 2 };
  if (game.league === "NHL") return { awayScore: 2, homeScore: 3, period: "3rd period", clock: "11:04", possession: game.away.abbr, situation: "Power play", homeTimeouts: 1, awayTimeouts: 1 };
  return { awayScore: 17, homeScore: 20, period: "3rd quarter", clock: "8:42", possession: game.home.abbr, downDistance: "2nd & 7", fieldPosition: `${game.away.abbr} 34`, homeTimeouts: 2, awayTimeouts: 3 };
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

function LineupsAndInjuries({ game }: { game: Game; confirmed: boolean }) {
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
        <span>
          <h2 id="availability-title">Lineups &amp; injuries</h2>
        </span>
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
            <div className="availabilityLineup">
              {report.lineup.map(([position, player]) => (
                <div className="availabilityRow" key={`${activeTeam.abbr}-${player}`}>
                  <span className="availabilityBubble">{position}</span>
                  <strong>{player}{PLAYER_PROFILES[player]?.number ? <small> • #{PLAYER_PROFILES[player].number}</small> : null}</strong>
                </div>
              ))}
            </div>
            <div className="injuryReport">
              <h3>Injury report</h3>
              {report.injuries.map(([player, detail, status]) => (
                <div className="injuryReport__row" key={`${activeTeam.abbr}-${player}`}>
                  <span><strong>{player}</strong><small>{detail}</small></span>
                  <em className={`availabilityStatus availabilityStatus--${status.toLowerCase().replace(/[^a-z]+/g, "-")}`}>{status}</em>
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

// Shared by the event page and the Phase 3 component specimen so the alt-line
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

function SportsScoreboard({ game, gameState, scores }: { game: Game; gameState: SportsDemoGameState; scores?: DemoGameScores }) {
  const isLive = gameState === "live";
  const isFinal = gameState === "final";
  const live = liveGameState(game);
  const final = finalGameState(game);
  const homeScore = scores?.homeScore ?? (isFinal ? final.homeScore : live.homeScore);
  const awayScore = scores?.awayScore ?? (isFinal ? final.awayScore : live.awayScore);

  return (
    <div className={isLive || isFinal ? "matchupScoreboard matchupScoreboard--active" : "matchupScoreboard"} aria-label={isFinal ? `Final score, ${game.home.name} ${homeScore}, ${game.away.name} ${awayScore}` : isLive ? `Live score, ${game.home.name} ${homeScore}, ${game.away.name} ${awayScore}` : undefined}>
      <h2 className="srOnly">{game.home.city} {game.home.name} @ {game.away.city} {game.away.name}</h2>
      <div className="scoreboardTeam scoreboardTeam--away">
        <TeamChip team={game.home} size="lg" />
        <span className="scoreboardTeam__copy">
          <span className="scoreboardTeam__name"><strong>{game.home.name}</strong>{isLive && <PossessionMark game={game} team={game.home} live={live} />}</span>
          {!isLive && !isFinal && <em>{game.home.record}</em>}
          {isLive && <em className="scoreboardTeam__situation"><TimeoutIndicator timeouts={live.homeTimeouts} /></em>}
        </span>
        {(isLive || isFinal) && <b className="scoreboardTeam__score"><span key={homeScore} className="scoreTick">{homeScore}</span></b>}
      </div>
      <div className={isLive || isFinal ? "scoreboardCenter scoreboardCenter--active" : "scoreboardCenter"}>
        {isLive || isFinal ? <strong>{isFinal ? "Final" : live.clock}</strong> : <strong className={isSameDayEvent(game.day) ? "scoreboardCenter__schedule scoreboardCenter__schedule--time" : "scoreboardCenter__schedule scoreboardCenter__schedule--dated"}>{gameScheduleLabel(game.day, game.time)}</strong>}
        {isLive && <span className="scoreboardCenter__state">{live.period}</span>}
        {!isLive && !isFinal && <small><CoverageMeta coverage={game.coverage} /></small>}
        {isLive && live.downDistance && <div className="scoreboardCenter__meta"><span>{live.downDistance}{live.fieldPosition ? ` • ${live.fieldPosition}` : ""}</span></div>}
        {!isLive && !isFinal && <MatchupFormStats game={game} variant="detail" />}
      </div>
      <div className="scoreboardTeam scoreboardTeam--home">
        <TeamChip team={game.away} size="lg" />
        <span className="scoreboardTeam__copy">
          <span className="scoreboardTeam__name"><strong>{game.away.name}</strong>{isLive && <PossessionMark game={game} team={game.away} live={live} />}</span>
          {!isLive && !isFinal && <em>{game.away.record}</em>}
          {isLive && <em className="scoreboardTeam__situation"><TimeoutIndicator timeouts={live.awayTimeouts} /></em>}
        </span>
        {(isLive || isFinal) && <b className="scoreboardTeam__score"><span key={awayScore} className="scoreTick">{awayScore}</span></b>}
      </div>
      {(isLive || isFinal) && (
        <div className="scoreboardMobileScoreline" aria-hidden="true">
          <b><span key={homeScore} className="scoreTick">{homeScore}</span></b>
          <span className="scoreboardMobileScoreline__state">
            <strong>{isFinal ? "Final" : live.clock}</strong>
            {isLive && <small>{live.period}</small>}
            {isLive && live.downDistance && <span className="scoreboardMobileScoreline__meta">{live.downDistance}{live.fieldPosition ? ` • ${live.fieldPosition}` : ""}</span>}
          </span>
          <b><span key={awayScore} className="scoreTick">{awayScore}</span></b>
        </div>
      )}
    </div>
  );
}

function SportsMatchupDetail({ game, category, setCategory, slip, onSelect, lockedReason, onAddPrebuilt, authState, onAuth, gameState, showEntry, stake, multiplier, payout, altTreatment = false }: { game: Game; category: string; setCategory: (category: string) => void; slip: Selection[]; onSelect: (selection: Selection) => void; lockedReason: (selection: Selection) => string; onAddPrebuilt: (prebuilt: Prebuilt) => void; authState: SportsDemoAuthState; onAuth: () => void; gameState: SportsDemoGameState; showEntry: boolean; stake: number; multiplier: number; payout: number; altTreatment?: boolean }) {
  const isLive = gameState === "live";
  const isFinal = gameState === "final";
  const demoScores = useDemoGameScores(game, gameState);
  // One surface mode for both prop sections on the event page.
  const [altView, setAltView] = useState<AltView>("milestones");
  const [mobileSection, setMobileSection] = useState("markets");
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
  const halfTotal = game.league === "NHL" ? 1.5 : Math.floor(baseTotal / 2) + .5;
  const homeTeamTotal = game.league === "NHL" ? 3.5 : Math.floor(baseTotal / 2 + 2) + .5;
  const awayTeamTotal = game.league === "NHL" ? 2.5 : Math.floor(baseTotal / 2 - 2) + .5;
  const gamePropRows = [
    gamePropPair("highest-scoring-segment", game.league === "NHL" ? "Highest-scoring period" : "Highest-scoring half", game.league === "NHL" ? "1st period" : "1st half", game.league === "NHL" ? "2nd or 3rd period" : "2nd half", 1.94, 1.88),
    gamePropPair("first-segment-total", game.league === "NHL" ? "First-period total goals" : "First-half total points", `Over ${halfTotal.toFixed(1)}`, `Under ${halfTotal.toFixed(1)}`, 1.88, 1.94),
    gamePropPair("home-team-total", `${game.home.city} team total ${game.league === "NHL" ? "goals" : "points"}`, `Over ${homeTeamTotal.toFixed(1)}`, `Under ${homeTeamTotal.toFixed(1)}`, 1.86, 1.96, game.home.abbr),
    gamePropPair("away-team-total", `${game.away.city} team total ${game.league === "NHL" ? "goals" : "points"}`, `Over ${awayTeamTotal.toFixed(1)}`, `Under ${awayTeamTotal.toFixed(1)}`, 1.92, 1.88, game.away.abbr),
  ];
  const reasonFor = (selection: Selection) => isFinal ? "Market settled" : isLive ? "Pregame market closed" : lockedReason(selection);
  const selectedFor = (selection: Selection) => gameState === "pregame" && slip.some((item) => item.id === selection.id);
  // Mobile splits the page into tabbed sections rather than one long scroll,
  // following the roster-contest build's .mobile-section-tabs. The set is built
  // from the sections that actually render, so a live game does not offer a
  // Markets tab that closed at kickoff. The hero stays above the tabs: the
  // scoreboard is the page's identity, not one of its sections.
  const eventSections = [
    ...(gameState === "pregame" ? [{ key: "markets", label: "Markets" }, { key: "props", label: "Props" }] : [{ key: "markets", label: "Entry" }]),
    { key: "chat", label: "Chat" },
    { key: "info", label: "Info" },
  ];
  const activeEventSection = eventSections.some((item) => item.key === mobileSection) ? mobileSection : eventSections[0].key;

  return (
    <div className="matchupDetail" data-event-section={activeEventSection}>
      <header className="matchupDetailHero" style={{ "--home-tint": game.home.color, "--away-tint": game.away.color } as CSSProperties}>
        <SportsScoreboard game={game} gameState={gameState} scores={demoScores} />
        <SportsProbabilityChart game={game} gameState={gameState} scores={demoScores} />
      </header>

      <nav className="eventSectionTabs" aria-label="Event sections">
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
            </button>
          ))}
        </div>
      </nav>

      <div className="eventSection" data-section="info"><LineupsAndInjuries game={game} confirmed={isLive || isFinal} /></div>

      {gameState !== "pregame" && <div className="eventSection" data-section="markets"><div className="sportsLiveEntryMobile">{authState === "logged-out" ? <LoggedOutSportsRail gameState={gameState} onAuth={onAuth} /> : showEntry ? <SportsEntriesPanel game={game} entries={sportsEntriesFor(game, slip, stake, multiplier, payout, isFinal ? "won" : undefined)} /> : null}</div></div>}

      {gameState === "pregame" && <div className="eventSection" data-section="markets"><section id="event-first-markets" className="majorMarkets" aria-label="Major markets"><div className="marketTableWrap"><div className="marketTable"><div className="marketTable__labels"><span></span><span>Winner</span><span>Spread</span><span>Total</span></div>{rows.map((team, rowIndex) => <div className="marketRow" key={team.abbr}><div className="teamRow"><TeamChip team={team} size="md" /><span><strong>{team.city}</strong><small>{team.record}</small></span></div>{groups.map((group) => { const groupSelections = cells(group); const selection = group === "total" ? groupSelections[rowIndex] : groupSelections.find((item) => item.team === team.key)!; const spread = selection.label.match(/[+-]\d+(?:\.\d+)?/); return <MarketButton key={selection.id} selection={selection} selected={selectedFor(selection)} reason={reasonFor(selection)} onSelect={onSelect} displayLabel={group === "spread" && spread ? `${team.abbr} ${spread[0]}` : undefined} />; })}</div>)}</div></div><button className="altLinesToggle" type="button" aria-expanded={altLinesOpen} aria-controls="event-alt-lines" onClick={() => setAltLinesOpen((open) => !open)}><span>{altLinesOpen ? "Hide alt lines" : "View alt lines"}</span></button><div id="event-alt-lines" className={altLinesOpen ? "altLinesDisclosure altLinesDisclosure--open" : "altLinesDisclosure"}><div className="altLinesDisclosure__inner"><div className="altLinesPanel"><AltLineEditor label="Spread" values={spreadLines} activeIndex={spreadLineIndex} onChange={setSpreadLineIndex} formatValue={formatLine} selections={altSpreadSelections} selectedFor={selectedFor} reasonFor={reasonFor} onSelect={onSelect} /><AltLineEditor label="Total" values={totalLines} activeIndex={totalLineIndex} onChange={setTotalLineIndex} formatValue={(line) => line.toFixed(1)} selections={altTotalSelections} selectedFor={selectedFor} reasonFor={reasonFor} onSelect={onSelect} /></div></div></div></section></div>}

      {gameState === "pregame" && <div className="eventSection" data-section="props"><section className="keyProps" aria-labelledby="key-props-title"><div className="lobbySectionHeader"><div><h2 id="key-props-title">Key player props</h2></div></div><div className="propMilestoneList">{keyProps.map((selection) => <PropMilestoneRow key={selection.id} selection={selection} selections={slip} reasonFor={reasonFor} onSelect={onSelect} shapeAware={altTreatment} altView="milestones" />)}</div></section></div>}

      {gameState === "pregame" && <div className="eventSection" data-section="props"><section className="allPropsSection" aria-labelledby="all-props-title"><div className="marketListHead"><div><h2 id="all-props-title">All props</h2></div></div><div className="allPropsFilters"><div className="propCategoryRail" role="tablist" aria-label="Prop categories">{categories.map((item) => <button key={item} role="tab" aria-selected={activeCategory === item} className={activeCategory === item ? "propCategoryTab propCategoryTab--active" : "propCategoryTab"} onClick={() => setCategory(item)}>{item}</button>)}</div>{altViewControl}</div>{activeCategory === "Game props" ? <div key={activeCategory} className="gamePropList tabPanelMotion">{gamePropRows.map((row) => <article className="gamePropRow" key={row.key}><div className="gamePropRow__label">{row.team && <TeamChip team={TEAM[row.team]} size="sm" />}<strong>{row.title}</strong></div><div className="gamePropRow__markets">{row.selections.map((selection) => <MarketButton key={selection.id} selection={selectedFor(selection)} reason={reasonFor(selection)} onSelect={onSelect} />)}</div></article>)}</div> : <div key={activeCategory} className="propMilestoneList matchupPropGrid tabPanelMotion">{filteredProps.map((selection) => <PropMilestoneRow key={selection.id} selection={selection} selections={slip} reasonFor={reasonFor} onSelect={onSelect} shapeAware={altTreatment} altView={altView} />)}</div>}</section></div>}

      <div className="sportsRulesLayout">
      <div className="eventSection" data-section="chat"><SportsEventChat game={game} authState={authState} onAuth={onAuth} /></div>
      <div className="eventSection" data-section="info">
      <section className="sportsRules" aria-labelledby="sports-rules-title">
        <div className="marketListHead"><div><h2 id="sports-rules-title">Rules</h2></div></div>
        <div className="sportsRulesList">
          <details className="sportsRuleDisclosure" open>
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
                <p>Suspended markets cannot be selected. A postponed or canceled game follows the settlement window listed for that market.</p>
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

function SportsEventChat({ game, authState, onAuth }: { game: Game; authState: SportsDemoAuthState; onAuth: () => void }) {
  const [draft, setDraft] = useState("");
  const [sent, setSent] = useState<EventChatMessage[]>([]);
  const [replyTo, setReplyTo] = useState<string | null>(null);
  const [picker, setPicker] = useState<"emoji" | "gif" | null>(null);
  const [reactions, setReactions] = useState<Record<number, Record<string, number>>>({ 0: { "👀": 2 }, 1: { "👍": 3 } });
  const feedRef = useRef<HTMLDivElement>(null);
  const isLoggedOut = authState === "logged-out";
  const messages = [...EVENT_CHAT_MESSAGES, ...sent];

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
  };

  const react = (index: number, emoji: string) => {
    setReactions((current) => ({
      ...current,
      [index]: { ...current[index], [emoji]: (current[index]?.[emoji] ?? 0) + 1 },
    }));
  };

  return (
    <section className="eventChat" aria-labelledby="event-chat-title">
      <div className="marketListHead">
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
              <div className="eventChatPicker eventChatPicker--emoji" aria-label="Choose an emoji">
                {["😂", "🔥", "👀", "👍", "😮", "🏈"].map((emoji) => <button type="button" key={emoji} onClick={() => { setDraft((value) => `${value}${emoji}`); setPicker(null); }}>{emoji}</button>)}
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

function liveSelectionProgress(selection: Selection, game: Game) {
  const text = `${selection.detail} ${selection.label}`.toLowerCase();
  const live = liveGameState(game);
  if (selection.group === "moneyline") {
    const selectedHome = selection.team === game.home.abbr;
    const selectedScore = selectedHome ? live.homeScore : live.awayScore;
    const opponentScore = selectedHome ? live.awayScore : live.homeScore;
    return selectedScore > opponentScore ? `Leading ${selectedScore}–${opponentScore}` : `Trailing ${selectedScore}–${opponentScore}`;
  }
  if (selection.group === "spread") return `${live.homeScore}–${live.awayScore} live score`;
  if (selection.group === "total") return `${live.awayScore + live.homeScore} ${selection.league === "NHL" ? "goals" : "points"} so far`;
  if (text.includes("passing yard")) return "214 yards";
  if (text.includes("rushing yard")) return "38 yards";
  if (text.includes("receiving yard")) return "47 yards";
  if (text.includes("reception")) return "5 receptions";
  if (text.includes("touchdown")) return "1 touchdown";
  if (text.includes("point")) return "21 points";
  if (text.includes("rebound")) return "8 rebounds";
  if (text.includes("assist")) return "6 assists";
  if (text.includes("shot")) return "3 shots";
  if (text.includes("save")) return "22 saves";
  return "In play";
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
function sportsEntriesFor(game: Game, slip: Selection[], stake: number, multiplier: number, payout: number, outcome?: SettledEntryOutcome): SportsEntry[] {
  const entries: SportsEntry[] = [];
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
  if (slip.length) {
    entries.push({ id: "current", selections: slip, stake, multiplier, payout, placed: "Placed before kickoff", outcome });
  }
  return entries.reverse();
}

function SportsEntryCard({ game, entry }: { game: Game; entry: SportsEntry }) {
  const settled = Boolean(entry.outcome);
  const outcome = entry.outcome ?? "won";
  const displayedPayout = !settled ? entry.payout : outcome === "lost" ? 0 : outcome === "void" ? entry.stake : outcome === "partial" ? entry.payout * .72 : entry.payout;
  const isCombo = entry.selections.length > 1;
  const title = isCombo ? `${entry.selections.length}-pick combo` : entry.selections[0]?.detail ?? "Entry";
  const pill = !settled ? null : outcome === "won" ? "Won" : outcome === "lost" ? "Lost" : outcome === "void" ? "Void" : "Recalculated";
  return (
    <article className="entryCard">
      <div className="entryCard__head">
        <div className="entryCard__ident">
          <MatchupVisual game={game} />
          <span className="entryCard__copy">
            <strong>{title}</strong>
            <small>{entry.placed}</small>
          </span>
        </div>
        <div className="entryCard__stats">
          <span className="entryCard__statLine">
            {pill && <span className="entryCard__pill">{pill}</span>}
            <strong>{formatMultiplier(entry.multiplier, 1)}</strong>
          </span>
          <span className="entryCard__payout">${entry.stake.toFixed(2)} <i aria-hidden="true">&rarr;</i> ${displayedPayout.toFixed(2)}</span>
        </div>
      </div>
      <div className="entryCard__legs">
        {entry.selections.map((selection, index) => {
          const lostLeg = settled && outcome === "lost" && index === entry.selections.length - 1;
          const voidLeg = settled && outcome !== "won" && outcome !== "lost" && index === entry.selections.length - 1;
          const mark = !settled ? <i className="liveStatusDot" /> : <span className="entryCard__mark"><LibraryIcon name={lostLeg ? "X" : voidLeg ? "Minus" : "Check"} /></span>;
          const result = !settled
            ? liveSelectionProgress(selection, game)
            : lostLeg ? "Pick lost" : voidLeg ? "Pick void" : settledPickValue(selection, game);
          return (
            <div className="entryCard__leg" key={selection.id}>
              {mark}
              <span className="entryCard__legCopy"><strong>{selection.label}</strong><small>{selection.detail === "Winner" ? "Game winner" : selection.detail}</small></span>
              <span className="entryCard__legResult">{result}</span>
            </div>
          );
        })}
      </div>
    </article>
  );
}

function SportsEntriesPanel({ game, entries, onOpenPortfolio }: { game: Game; entries: SportsEntry[]; onOpenPortfolio?: () => void }) {
  return (
    <section className="entriesPanel" aria-label="My entries">
      <div className="entriesPanel__head">
        <h2>My entries</h2>
        {entries.length > 0 && <span className="entriesPanel__count">{entries.length}</span>}
      </div>
      {entries.length === 0 ? (
        <div className="entriesPanel__empty">
          <strong>No entries yet</strong>
          <p>Submit a pick and it will show up here to track.</p>
        </div>
      ) : (
        <div className="entriesPanel__list">
          {entries.map((entry) => <SportsEntryCard key={entry.id} game={game} entry={entry} />)}
          <p className="entriesPanel__footnote">Older entries can be found in {onOpenPortfolio ? <button type="button" onClick={onOpenPortfolio}>your portfolio</button> : <span>your portfolio</span>}</p>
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
        {selections.map((selection) => (
          <div className="sportsLivePick" key={selection.id}>
            {selection.team ? <TeamChip team={TEAM[selection.team]} size="sm" /> : <GameTeamsDiagonal game={game} />}
            <span><strong>{selection.detail}</strong><small>{selection.label}</small></span>
            <span className="sportsLivePick__progress">{liveSelectionProgress(selection, game)}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

const SETTLED_PICK_VALUES: Record<string, string> = {
  "kc-ml": "Kansas City won 27–24",
  "kc-over": "51 total points",
  "mahomes-275": "286 passing yards",
  "kelce-6rec": "7 receptions",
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
  return "Pick settled correctly";
}

type SettledEntryOutcome = "won" | "lost" | "void" | "partial";

function SportsSettledEntry({ game, selections, stake, multiplier, payout, outcome = "won" }: { game: Game; selections: Selection[]; stake: number; multiplier: number; payout: number; outcome?: SettledEntryOutcome }) {
  const displayedPayout = outcome === "lost" ? 0 : outcome === "void" ? stake : outcome === "partial" ? payout * .72 : payout;
  const profit = displayedPayout - stake;
  const summary = outcome === "lost" ? `${Math.max(0, selections.length - 1)} of ${selections.length} picks correct` : outcome === "void" ? "All picks void • stake returned" : outcome === "partial" ? `${Math.max(0, selections.length - 1)} correct • 1 void` : `${selections.length} of ${selections.length} picks correct`;
  const status = outcome === "won" ? "Settled • won" : outcome === "lost" ? "Settled • lost" : outcome === "void" ? "Settled • void" : "Settled • recalculated";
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
        {selections.map((selection, index) => (
          <div className="sportsLivePick sportsSettledPick" key={selection.id}>
            {selection.team ? <TeamChip team={TEAM[selection.team]} size="sm" /> : <GameTeamsDiagonal game={game} />}
            <span><strong>{selection.detail}</strong><small>{selection.label}</small></span>
            <span className="sportsLivePick__progress sportsSettledPick__result"><i aria-hidden="true">{outcome === "lost" && index === selections.length - 1 ? <LibraryIcon name="X" /> : outcome !== "won" && index === selections.length - 1 ? <LibraryIcon name="Minus" /> : <LibraryIcon name="Check" />}</i>{outcome === "lost" && index === selections.length - 1 ? "Pick lost" : outcome !== "won" && index === selections.length - 1 ? "Pick void" : settledPickValue(selection, game)}</span>
          </div>
        ))}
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

function SportsDemoControls({ phase, phases, section, activePage, authState, inviteState, gameState, entryState, slipState, phaseFiveMentionState, featuredContestSet, showContestVariants, showInviteState, showSlipState, showSportsStates, altTreatment, onAltTreatment, jerseyNumbers, onJerseyNumbers, visible, minimized, onPhase, onSection, onSurface, onAuthState, onInviteState, onGameState, onEntryState, onSlipState, onPhaseFiveMentionState, onFeaturedContestSet, onMinimize, onClose, onOpen }: { phase: number; phases: DemoPhase[]; section: DemoSection; activePage: AppPage; authState: SportsDemoAuthState; inviteState: InviteDemoState; gameState: SportsDemoGameState; entryState: SportsDemoEntryState; slipState: SlipDemoState; phaseFiveMentionState: PhaseFiveMentionState; featuredContestSet: FeaturedContestSet; showContestVariants: boolean; showInviteState: boolean; showSlipState: boolean; showSportsStates: boolean; altTreatment: boolean; onAltTreatment: (value: boolean) => void; jerseyNumbers: boolean; onJerseyNumbers: (value: boolean) => void; visible: boolean; minimized: boolean; onPhase: (phase: number) => void; onSection: (section: DemoSection) => void; onSurface: (surface: "markets" | "portfolio") => void; onAuthState: (state: SportsDemoAuthState) => void; onInviteState: (state: InviteDemoState) => void; onGameState: (state: SportsDemoGameState) => void; onEntryState: (state: SportsDemoEntryState) => void; onSlipState: (state: SlipDemoState) => void; onPhaseFiveMentionState: (state: PhaseFiveMentionState) => void; onFeaturedContestSet: (set: FeaturedContestSet) => void; onMinimize: () => void; onClose: () => void; onOpen: () => void }) {
  if (!visible) return <button className="sportsDemoFab" onClick={onOpen}>Demo</button>;
  const currentPhase = phases.find((item) => item.id === phase) ?? phases.at(-1)!;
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
        {phase > 0 && phase < FINAL_DEMO_PHASE && <div className="sportsDemoControls__row"><span>Phase section</span><div><button aria-pressed={section === "components"} onClick={() => onSection("components")}>a • Components</button><button aria-pressed={section === "context"} onClick={() => onSection("context")}>b • In context</button></div></div>}
        {section === "context" && phase === 5 && <div className="sportsDemoControls__scenario">
          <label htmlFor="demo-phase-five-mentions">Live Mention markets</label>
          <div className="mentionMarketSlider">
            <div className="mentionMarketSlider__value"><output htmlFor="demo-phase-five-mentions">{currentPhaseFiveMentionState.label}</output><span>{currentPhaseFiveMentionState.count} live</span></div>
            <input
              id="demo-phase-five-mentions"
              type="range"
              min="0"
              max={PHASE_FIVE_MENTION_STATES.length - 1}
              step="1"
              value={phaseFiveMentionIndex}
              aria-valuetext={`${currentPhaseFiveMentionState.label}: ${currentPhaseFiveMentionState.count} live Mention markets`}
              onChange={(event) => onPhaseFiveMentionState(PHASE_FIVE_MENTION_STATES[Number(event.target.value)]?.id ?? "none")}
            />
            <div className="mentionMarketSlider__labels" aria-hidden="true">
              {PHASE_FIVE_MENTION_STATES.map((state) => <span key={state.id}>{state.label}</span>)}
            </div>
          </div>
          <p>{currentPhaseFiveMentionState.summary}</p>
        </div>}
        {section === "context" && phase === 1 && showContestVariants && <div className="sportsDemoControls__row"><span>Featured cards</span><div>{FEATURED_CONTEST_SETS.map(([value, label]) => <button key={value} aria-pressed={featuredContestSet === value} onClick={() => onFeaturedContestSet(value)}>{label}</button>)}</div></div>}
        {section === "context" && [3, 13].includes(phase) && <div className="sportsDemoControls__row"><span>Jersey numbers</span><div><button aria-pressed={jerseyNumbers} onClick={() => onJerseyNumbers(true)}>Show</button><button aria-pressed={!jerseyNumbers} onClick={() => onJerseyNumbers(false)}>Hide</button></div></div>}
        {section === "context" && phase === 13 && <div className="sportsDemoControls__row"><span>Alt treatment</span><div><button aria-pressed={!altTreatment} onClick={() => onAltTreatment(false)}>Current</button><button aria-pressed={altTreatment} onClick={() => onAltTreatment(true)}>Shape-aware</button></div></div>}
        {section === "context" && [3, 7, 8, 10, 11].includes(phase) && <div className="sportsDemoControls__row"><span>Surface</span><div><button aria-pressed={activePage === "Markets"} onClick={() => onSurface("markets")}>Markets</button><button aria-pressed={activePage === "Portfolio"} onClick={() => onSurface("portfolio")}>Portfolio</button></div></div>}
        {section === "context" && phase >= 3 && showSlipState && <div className="sportsDemoControls__scenario">
          <label htmlFor="demo-slip-state">NFL slip state</label>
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
        {showSportsStates && <div className="sportsDemoControls__row"><span>Game</span><div>{(["pregame", "live", "final"] as SportsDemoGameState[]).map((state) => <button key={state} aria-pressed={gameState === state} onClick={() => onGameState(state)}>{state === "pregame" ? "Pregame" : state === "live" ? "Live" : "Final"}</button>)}</div></div>}
        {showSportsStates && authState === "logged-in" && <div className="sportsDemoControls__row"><span>Entry</span><div>{(["none", "placed"] as SportsDemoEntryState[]).map((state) => <button key={state} aria-pressed={entryState === state} onClick={() => onEntryState(state)}>{state === "none" ? "No entry" : "Placed"}</button>)}</div></div>}
      </div>
    </aside>
  );
}

function DemoPhaseSpecimen() {
  const [selectedTab, setSelectedTab] = useState("Open");
  const [expanded, setExpanded] = useState(false);

  return (
    <section className="phaseSpecimen" aria-labelledby="phase-specimen-title">
      <header><span>Phase 0 • Universal foundations</span><h1 id="phase-specimen-title">System behavior before product UI</h1><p>This phase validates only tokens, typography, responsive shell rules, focus, motion, and universal controls. Product components appear in the phase that introduces them.</p></header>
      <div className="phaseSpecimen__grid">
        <article className="phaseTokenCard"><strong>Surface hierarchy</strong><div className="phaseSwatches"><i /><i /><i /><i /></div><small>Canvas • base • raised • strong</small></article>
        <article className="phaseTokenCard"><strong>Type roles</strong><h2>Steradian heading</h2><p>Inter supports dense product information and controls.</p></article>
        <article className="phaseTokenCard"><strong>Spacing and shape</strong><div className="phaseShapeRow"><i /><i /><i /></div><small>8px rhythm • controlled radii • pill controls</small></article>
        <article className="phaseTokenCard"><strong>Motion and focus</strong><button type="button" className="phaseFocusButton">Focus or hover me</button><small>Shared easing with visible keyboard focus.</small></article>
      </div>
      <div className="phaseSpecimen__stack">
        <div className="phasePrimitiveRow"><span>Buttons</span><button type="button" className="phaseSystemButton phaseSystemButton--primary">Primary</button><button type="button" className="phaseSystemButton phaseSystemButton--secondary">Secondary</button><button type="button" className="phaseSystemButton phaseSystemButton--disabled" disabled>Disabled</button></div>
        <div className="phasePrimitiveRow"><span>Tabs</span><div className="phaseTabs">{["Open", "Live", "Settled"].map((tab) => <button key={tab} aria-pressed={selectedTab === tab} onClick={() => setSelectedTab(tab)}>{tab}</button>)}</div></div>
        <div className="phasePrimitiveRow"><span>Directional action</span><button className="sectionArrowLink">View destination <LibraryIcon name="ArrowRight" /></button></div>
        <div className="phaseAccordion"><button aria-expanded={expanded} onClick={() => setExpanded((value) => !value)}><span>Accordion motion</span><img src="/assets/icons/CaretDown.svg" alt="" /></button><div className={expanded ? "phaseAccordion__body phaseAccordion__body--open" : "phaseAccordion__body"}><div><p>Content expands with controlled height, opacity, and caret rotation.</p></div></div></div>
      </div>
    </section>
  );
}

function SportsScoreboardSpecimen({ game, state, onStateChange }: { game: Game; state?: SportsDemoGameState; onStateChange?: (state: SportsDemoGameState) => void }) {
  const [localGameState, setLocalGameState] = useState<SportsDemoGameState>("pregame");
  const gameState = state ?? localGameState;
  const setGameState = onStateChange ?? setLocalGameState;
  const demoScores = useDemoGameScores(game, gameState);
  return (
    <div className="phaseActualComponent">
      <div className="phaseStateTabs" role="tablist" aria-label="Scoreboard state">
        {(["pregame", "live", "final"] as SportsDemoGameState[]).map((state) => (
          <button key={state} type="button" role="tab" aria-selected={gameState === state} onClick={() => setGameState(state)}>
            {state === "pregame" ? "Pregame" : state === "live" ? "Live" : "Final"}
          </button>
        ))}
      </div>
      <header key={gameState} className="matchupDetailHero phaseScoreboardSpecimen tabPanelMotion" style={{ "--home-tint": game.home.color, "--away-tint": game.away.color } as CSSProperties}>
        <SportsScoreboard game={game} gameState={gameState} scores={demoScores} />
        <SportsProbabilityChart game={game} gameState={gameState} scores={demoScores} />
      </header>
    </div>
  );
}

function SportsGameCardSpecimen({ game }: { game: Game }) {
  const [state, setState] = useState<"default" | "selected" | "suspended">("default");
  const [selections, setSelections] = useState<Selection[]>([]);
  const toggleSelection = (selection: Selection) => setSelections((current) => current.some((item) => item.id === selection.id) ? current.filter((item) => item.id !== selection.id) : [...current, selection]);
  const chooseState = (next: typeof state) => { setState(next); setSelections(next === "selected" ? game.selections.slice(0, 1) : []); };
  // Suspension is a property of the market, not of the caller: MarketButton locks
  // on selection.suspended and treats lockedReason as the message for a market
  // that is already locked. The specimen suspends the fixture so it exercises the
  // product's own locked path rather than passing a reason nothing reads.
  const specimenGame = state === "suspended"
    ? { ...game, selections: game.selections.map((selection) => ({ ...selection, suspended: true })) }
    : game;
  return <div className="phaseActualComponent phaseActualComponent--page"><div className="phaseStateTabs" role="tablist" aria-label="Market selector state">{(["default", "selected", "suspended"] as const).map((item) => <button key={item} type="button" role="tab" aria-selected={state === item} onClick={() => chooseState(item)}>{item}</button>)}</div><GameCard game={specimenGame} slip={selections} onSelect={toggleSelection} lockedReason={(selection) => selection.suspended ? "Market temporarily unavailable" : ""} onOpenGame={() => {}} /></div>;
}

function SportsPropSpecimen({ game }: { game: Game }) {
  const [state, setState] = useState<"default" | "selected" | "suspended">("default");
  const [selections, setSelections] = useState<Selection[]>([]);
  const selection = game.props[0];
  if (!selection) return null;
  const toggleSelection = (next: Selection) => setSelections((current) => current.some((item) => item.id === next.id) ? current.filter((item) => item.id !== next.id) : [...current, next]);
  const chooseState = (next: typeof state) => { setState(next); setSelections(next === "selected" ? [propMilestones(selection)[0]] : []); };
  // Same contract as the market card: the milestones lock on their own suspended
  // flag, which propMilestones inherits from the prop it expands.
  const specimenSelection = state === "suspended" ? { ...selection, suspended: true } : selection;
  return <div className="phaseActualComponent phaseActualComponent--page"><div className="phaseStateTabs" role="tablist" aria-label="Player prop state">{(["default", "selected", "suspended"] as const).map((item) => <button key={item} type="button" role="tab" aria-selected={state === item} onClick={() => chooseState(item)}>{item}</button>)}</div><PropMilestoneRow selection={specimenSelection} selections={selections} reasonFor={(milestone) => milestone.suspended ? "Market temporarily unavailable" : ""} onSelect={toggleSelection} /></div>;
}

function SportsLineupsSpecimen({ game }: { game: Game }) {
  const [confirmed, setConfirmed] = useState(false);
  return <div className="phaseActualComponent phaseActualComponent--event-main"><div className="phaseStateTabs" role="tablist" aria-label="Lineup state">{([false, true] as const).map((item) => <button key={String(item)} type="button" role="tab" aria-selected={confirmed === item} onClick={() => setConfirmed(item)}>{item ? "Confirmed" : "Projected"}</button>)}</div><LineupsAndInjuries game={game} confirmed={confirmed} /></div>;
}

// Market selectors on matchup cards are either-or: picking one side replaces
// the other side of the same market, mirroring the product slip's rule.
function toggleEitherOr(current: Selection[], selection: Selection) {
  if (current.some((item) => item.id === selection.id)) return current.filter((item) => item.id !== selection.id);
  return [...current.filter((item) => !(item.gameId === selection.gameId && item.group === selection.group)), selection];
}

function SportsHeroBlockSpecimen({ league }: { league: LeagueId }) {
  const [variant, setVariant] = useState<"full" | "no-combos" | "one-game">(() => {
    if (typeof window === "undefined") return "full";
    const requested = new URLSearchParams(window.location.search).get("heroVariant");
    return requested === "no-combos" || requested === "one-game" ? requested : "full";
  });
  const [selected, setSelected] = useState<Selection[]>([]);
  const toggleSelection = (selection: Selection) => setSelected((current) => toggleEitherOr(current, selection));
  const leagueGames = gamesByStart(GAMES.filter((game) => game.league === league));
  const games = variant === "one-game" ? leagueGames.slice(0, 1) : leagueGames;
  const prebuilts = variant === "no-combos" ? [] : PREBUILTS[league];
  return (
    <div className="phaseActualComponent phaseActualComponent--page">
      <div className="phaseStateTabs" role="tablist" aria-label="Hero block variant">
        {([
          ["full", "Combo + matchups"],
          ["no-combos", "No combo"],
          ["one-game", "1 matchup"],
        ] as const).map(([value, label]) => <button key={value} type="button" role="tab" aria-selected={variant === value} onClick={() => setVariant(value)}>{label}</button>)}
      </div>
      <SportsHeroBlock key={variant} games={games} prebuilts={prebuilts} selected={selected} reasonFor={() => ""} onSelect={toggleSelection} onAddPrebuilt={() => {}} onOpenGame={() => {}} />
    </div>
  );
}

function SportsMatchupStatsSpecimen({ game }: { game: Game }) {
  return <div className="phaseActualComponent phaseActualComponent--compact"><MatchupFormStats game={game} variant="detail" defaultOpen /></div>;
}

function SportsCompactMatchupSpecimen({ game }: { game: Game }) {
  const [selected, setSelected] = useState<Selection[]>([]);
  const toggleSelection = (selection: Selection) => setSelected((current) => toggleEitherOr(current, selection));
  return <div className="phaseActualComponent phaseActualComponent--compact-matchup"><div className="compactGameList"><CompactMatchupCard game={game} selected={selected} reasonFor={() => ""} onSelect={toggleSelection} onOpen={() => {}} /></div></div>;
}

function SportsPropSpotlightSpecimen({ game }: { game: Game }) {
  const [expanded, setExpanded] = useState(true);
  const [selected, setSelected] = useState<Selection[]>([]);
  const toggleSelection = (selection: Selection) => setSelected((current) => current.some((item) => item.id === selection.id) ? current.filter((item) => item.id !== selection.id) : [...current, selection]);
  return (
    <div className="phaseActualComponent phaseActualComponent--page">
      <div className="phaseStateTabs" role="tablist" aria-label="Spotlight state">
        {([true, false] as const).map((value) => <button key={String(value)} type="button" role="tab" aria-selected={expanded === value} onClick={() => setExpanded(value)}>{value ? "Expanded" : "Collapsed"}</button>)}
      </div>
      <PropSpotlightCard game={game} selections={selected} reasonFor={() => ""} onSelect={toggleSelection} onOpenGame={() => {}} expanded={expanded} onExpand={() => setExpanded((value) => !value)} />
    </div>
  );
}

function SportsHotStreaksSpecimen({ league }: { league: LeagueId }) {
  const [selected, setSelected] = useState<Selection[]>([]);
  const toggleSelection = (selection: Selection) => setSelected((current) => current.some((item) => item.id === selection.id) ? current.filter((item) => item.id !== selection.id) : [...current, selection]);
  return <div className="phaseActualComponent phaseActualComponent--page"><PlayerHotStreaks games={GAMES.filter((game) => game.league === league)} slip={selected} reasonFor={() => ""} onSelect={toggleSelection} onViewAll={() => {}} /></div>;
}

function SportsAltLinesSpecimen({ game }: { game: Game }) {
  const [spreadIndex, setSpreadIndex] = useState(2);
  const [totalIndex, setTotalIndex] = useState(2);
  const [selected, setSelected] = useState<Selection[]>([]);
  const model = altLinesModelFor(game);
  const selectedFor = (selection: Selection) => selected.some((item) => item.id === selection.id);
  const toggleSelection = (selection: Selection) => setSelected((current) => current.some((item) => item.id === selection.id) ? [] : [selection]);
  return (
    <div className="phaseActualComponent phaseActualComponent--event-main">
      <div className="altLinesPanel">
        <AltLineEditor label="Spread" values={model.spreadLines} activeIndex={spreadIndex} onChange={(index) => { setSpreadIndex(index); setSelected([]); }} formatValue={model.formatLine} selections={model.altSpreadSelectionsAt(spreadIndex)} selectedFor={selectedFor} reasonFor={() => ""} onSelect={toggleSelection} />
        <AltLineEditor label="Total" values={model.totalLines} activeIndex={totalIndex} onChange={(index) => { setTotalIndex(index); setSelected([]); }} formatValue={(line) => line.toFixed(1)} selections={model.altTotalSelectionsAt(totalIndex)} selectedFor={selectedFor} reasonFor={() => ""} onSelect={toggleSelection} />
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

function SportsSlipVariantsSpecimen({ game }: { game: Game }) {
  const moneylineSelections = game.selections.filter((selection) => selection.group === "moneyline");
  const readySelections = [moneylineSelections[0], game.selections.find((selection) => selection.group === "total")].filter(Boolean) as Selection[];
  const conflictingSelections = moneylineSelections.slice(0, 2);
  const [selections, setSelections] = useState<Selection[]>(readySelections);
  const [stake, setStake] = useState(10);
  const [specimenState, setSpecimenState] = useState<SlipSpecimenState>("normal");
  const [drawerExpanded, setDrawerExpanded] = useState(true);
  const [mobileExpanded, setMobileExpanded] = useState(false);
  const demoState = SLIP_DEMO_STATES.some((state) => state.id === specimenState) ? specimenState as SlipDemoState : "normal";
  const chooseState = (next: SlipSpecimenState) => {
    setSpecimenState(next);
    setSelections(next === "empty" ? [] : next === "cannot-combine" ? conflictingSelections : readySelections);
    setStake(next === "zero-stake" ? 0 : 10);
  };
  const renderSlip = (floating = false) => {
    const multiplier = multiplierFor(selections);
    return <Slip selections={selections} game={game} stake={stake} setStake={setStake} onRemove={(id) => setSelections((current) => current.filter((selection) => selection.id !== id))} onClear={() => chooseState("empty")} multiplier={multiplier} payout={stake * multiplier} submitted={specimenState === "success"} authState={specimenState === "logged-out" ? "logged-out" : "logged-in"} demoState={demoState} onAuth={() => {}} onSubmit={() => setSpecimenState("success")} floating={floating} forceSubmitting={specimenState === "submitting"} />;
  };
  return (
    <div className="phaseSlipComparison">
      <div className="phaseStateTabs" role="tablist" aria-label="Slip state">
        {SLIP_SPECIMEN_STATES.map((state) => <button key={state.id} type="button" role="tab" aria-selected={specimenState === state.id} onClick={() => chooseState(state.id)}>{state.label}</button>)}
      </div>
      <div className="phaseSlipVariants">
        <section className="phaseSlipEmbedded"><h3>Embedded panel</h3>
          <div className="phaseActualComponent phaseActualComponent--slip phaseSlipDesktopOnly">{renderSlip()}</div>
          <div className="phaseActualComponent phaseActualComponent--slip phaseSlipMobileOnly">
            {mobileExpanded ? (
              <div className="phaseMobileSlipSheet">
                <button type="button" className="desktopEntryClose" aria-label="Minimize slip" aria-expanded="true" onClick={() => setMobileExpanded(false)}><LibraryIcon name="CaretDown" /></button>
                {renderSlip(true)}
              </div>
            ) : (
              <button type="button" className="phaseSlipLauncher phaseMobileSlipLauncher" aria-label="Expand slip" aria-expanded="false" onClick={() => setMobileExpanded(true)}>
                <span>{selections.length} {selections.length === 1 ? "pick" : "picks"}</span>
                <strong>{selections.length ? `${formatMultiplier(multiplierFor(selections))} combo` : "Add picks"}</strong>
                <LibraryIcon name="CaretDown" rotate={180} />
              </button>
            )}
          </div>
        </section>
        <section><h3>Floating drawer overlay</h3><div className="phaseActualComponent phaseActualComponent--slipDrawer">{drawerExpanded ? <div className="desktopEntryDrawer" aria-label="Slip"><button type="button" className="desktopEntryClose" aria-label="Minimize slip" aria-expanded="true" onClick={() => setDrawerExpanded(false)}><LibraryIcon name="CaretDown" /></button>{renderSlip(true)}</div> : <button type="button" className="phaseSlipLauncher" aria-label="Expand slip" aria-expanded="false" onClick={() => setDrawerExpanded(true)}><span>{selections.length} {selections.length === 1 ? "pick" : "picks"}</span><strong>{formatMultiplier(multiplierFor(selections))}</strong><LibraryIcon name="CaretDown" rotate={180} /></button>}</div></section>
      </div>
    </div>
  );
}

function SportsEntryStateSpecimen({ game }: { game: Game }) {
  const [state, setState] = useState<"live" | SettledEntryOutcome>("live");
  const [entryCount, setEntryCount] = useState<"single" | "multiple">("single");
  const selections = [...game.selections.filter((selection) => selection.group === "moneyline").slice(0, 1), ...game.props.slice(0, 2)];
  const multiplier = multiplierFor(selections);
  const outcome = state === "live" ? undefined : state;
  const entries = sportsEntriesFor(game, selections, 10, multiplier, 10 * multiplier, outcome);
  return (
    <div className="phaseActualComponent phaseActualComponent--entry">
      <div className="phaseStateTabs" role="tablist" aria-label="Entry lifecycle state">
        {(["live", "won", "lost", "void", "partial"] as const).map((item) => <button key={item} type="button" role="tab" aria-selected={state === item} onClick={() => setState(item)}>{item === "live" ? "Live" : item}</button>)}
      </div>
      <div className="phaseStateTabs phaseEntryCountTabs" role="tablist" aria-label="Number of entries">
        <button type="button" role="tab" aria-selected={entryCount === "single"} onClick={() => setEntryCount("single")}>1 entry</button>
        <button type="button" role="tab" aria-selected={entryCount === "multiple"} onClick={() => setEntryCount("multiple")}>Multiple entries</button>
      </div>
      {entryCount === "multiple" ? (
        <SportsEntriesPanel game={game} entries={entries} />
      ) : state === "live" ? (
        <SportsLiveEntry game={game} selections={selections} stake={10} multiplier={multiplier} payout={10 * multiplier} />
      ) : (
        <SportsSettledEntry game={game} selections={selections} stake={10} multiplier={multiplier} payout={10 * multiplier} outcome={state} />
      )}
    </div>
  );
}

// The portfolio ships as a standalone prototype that the in-context page loads
// in a frame, so these specimens frame the same document rather than redrawing
// its cards in React. A hand-built copy is a second implementation that can only
// drift, and it did: it still described roster contests as prop parlays and knew
// nothing of the market entries that make up most of the phase-3 portfolio.
function PortfolioSpecimenFrame({ specimen, label, mobile = false }: { specimen: string; label: string; mobile?: boolean }) {
  const [height, setHeight] = useState(220);
  const frameRef = useRef<HTMLIFrameElement>(null);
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
      className={mobile ? "portfolioSpecimenFrame portfolioSpecimenFrame--mobile" : "portfolioSpecimenFrame"}
      style={{ height }}
      src={`/portfolio/index.html?embed&phase=3&specimen=${encodeURIComponent(specimen)}`}
      title={label}
    />
  );
}

// The mobile review viewport re-mounts the whole components page inside a
// 390px frame built from the current URL, so a specimen state held only in
// React state could never be inspected there. Threading it through the URL is
// the same mechanism heroVariant and scoreboardState already use, and it makes
// "Copy review link" land on the state you were looking at.
function useSpecimenUrlState<T extends { key: string }>(param: string, states: T[]) {
  const [state, setState] = useState(() => {
    if (typeof window === "undefined") return states[0];
    const requested = new URLSearchParams(window.location.search).get(param);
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

const PORTFOLIO_CARD_STATES = [
  { key: "sgp-kc-buf", label: "Combo" },
  { key: "chiefs-winner-single", label: "Single" },
  { key: "phi-atd-pre", label: "Pregame" },
  { key: "chiefs-winner-resolved", label: "Won" },
  { key: "chiefs-spread-push", label: "Push" },
  { key: "kelce-receptions-void", label: "Void" },
  { key: "roster-nfl-sched-1", label: "Contest" },
  { key: "roster-nfl-sched-2", label: "Contest x2" },
];

function SportsPortfolioCardsSpecimen() {
  const [state, setState] = useSpecimenUrlState("portfolioCard", PORTFOLIO_CARD_STATES);
  return (
    <div className="phaseActualComponent sportsPortfolioSpecimen">
      <div className="sportsPortfolioSpecimen__controls">
        <div className="phaseStateTabs" role="tablist" aria-label="Portfolio entry state">
          {PORTFOLIO_CARD_STATES.map((item) => (
            <button key={item.key} type="button" role="tab" aria-selected={state.key === item.key} onClick={() => setState(item)}>{item.label}</button>
          ))}
        </div>
      </div>
      <PortfolioSpecimenFrame specimen={state.key} label={`Portfolio ${state.label} entry`} />
    </div>
  );
}

const PORTFOLIO_PANEL_STATES = [
  { key: "sgp-kc-buf", label: "Combo" },
  { key: "chiefs-winner-single", label: "Single" },
  { key: "chiefs-winner-resolved", label: "Won" },
  { key: "kelce-receptions-void", label: "Void" },
  { key: "roster-nfl-sched-1", label: "Contest" },
  { key: "roster-nfl-sched-2", label: "Contest x2" },
];

function SportsPortfolioSidepanelSpecimen() {
  const [state, setState] = useSpecimenUrlState("portfolioPanel", PORTFOLIO_PANEL_STATES);
  return (
    <div className="phaseActualComponent sportsPortfolioSidepanelSpecimen">
      <div className="sportsPortfolioSpecimen__controls">
        <div className="phaseStateTabs" role="tablist" aria-label="Sidepanel entry state">
          {PORTFOLIO_PANEL_STATES.map((item) => (
            <button key={item.key} type="button" role="tab" aria-selected={state.key === item.key} onClick={() => setState(item)}>{item.label}</button>
          ))}
        </div>
      </div>
      <PortfolioSpecimenFrame specimen={`panel:${state.key}`} label={`Portfolio ${state.label} detail panel`} mobile />
    </div>
  );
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
  const [loggedOut, setLoggedOut] = useState(false);
  useLayoutEffect(() => {
    if (typeof window === "undefined") return;
    setLoggedOut(new URLSearchParams(window.location.search).get("streaksAuth") === "logged-out");
  }, []);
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
  /* The mobile review frame re-mounts this page from the current URL and hides
     the state controls, so a view held only in React could never be inspected
     at 390px - the frame always showed one card. Threading it through the URL
     is the mechanism heroVariant and portfolioCard already use. */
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
  const toggle = (selection: Selection) => setSelected((current) => toggleEitherOr(current, selection));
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

function PhaseHomeLeaderboardRowSpecimen() {
  return <div className="phaseActualComponent phaseActualComponent--leaderboard-row"><HomeLeaderboardRow leader={HOME_LEADERBOARD_ROWS[0]} index={0} /></div>;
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

function PhaseSettingsNotificationSpecimen() {
  const [enabled, setEnabled] = useState(false);
  return <div className="phaseActualComponent phaseActualComponent--settings"><div className="phaseStateTabs" role="tablist" aria-label="Notification state">{([false, true] as const).map((item) => <button key={String(item)} type="button" role="tab" aria-selected={enabled === item} onClick={() => setEnabled(item)}>{item ? "On" : "Off"}</button>)}</div><SettingsNotificationRow enabled={enabled} onToggle={() => setEnabled((value) => !value)} /></div>;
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
  const [selected, setSelected] = useState<Selection[]>([]);
  const toggleSelection = (selection: Selection) => setSelected((current) => current.some((item) => item.id === selection.id) ? current.filter((item) => item.id !== selection.id) : [...current, selection]);
  const entry = FOLLOW_FEED.find((item) => item.id === (state === "no-reactions" ? "feed-mcdavid" : "feed-hurts"))!;
  const chooseState = (next: typeof state) => { const nextEntry = FOLLOW_FEED.find((item) => item.id === (next === "no-reactions" ? "feed-mcdavid" : "feed-hurts"))!; setState(next); setSelected(next === "copied" ? nextEntry.selectionIds.map((id) => BY_ID.get(id)).filter(Boolean) as Selection[] : []); };
  return <div className="phaseActualComponent phaseActualComponent--community-card">
    <div className="phaseStateTabs" role="tablist" aria-label="Community pick state">{(["collapsed", "expanded", "copied", "no-reactions"] as const).map((item) => <button key={item} type="button" role="tab" aria-selected={state === item} onClick={() => chooseState(item)}>{item.replaceAll("-", " ")}</button>)}</div>
    <CommunityPickCard key={state} entry={entry} onOpenProfile={() => {}} onSelect={toggleSelection} selected={selected} initialExpanded={state === "expanded"} />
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
   Without this the phase-4 single-term card specimen picked the Fed press
   conference, which does not arrive until phase 11. */
const SECTION_LAUNCH_PHASE: Record<"mentions" | "more", number> = { mentions: 4, more: 11 };

function phaseMarketFor(section: "mentions" | "more", variant: "single" | "multi" = "single") {
  const markets = DETAIL_MARKETS
    .filter((market) => marketAvailable(market, SECTION_LAUNCH_PHASE[section]))
    .filter((market) => section === "mentions" ? market.category === "Mention" : market.category === "More" || market.category === "Culture");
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
    <div className="phaseStateTabs" role="tablist" aria-label="Market lifecycle">{(["scheduled", "live", "suspended", "closed", "resolved"] as const).map((item) => <button key={item} type="button" role="tab" aria-selected={state === item} onClick={() => setState(item)}>{item}</button>)}</div>
    <MarketDetailHeader market={market} demoPhase={SECTION_LAUNCH_PHASE[section]} />
  </div>;
}

function PhaseMarketChartSpecimen({ section, variant }: { section: "mentions" | "more"; variant: "single" | "multi" }) {
  const market = phaseMarketFor(section, variant);
  const contract = market.contracts[0];
  return <div className="phaseActualComponent phaseActualComponent--market-main">{variant === "multi" ? <MultiOddsLineChart marketId={market.id} contracts={market.contracts} /> : <OddsLineChart marketId={`${market.id}-${contract.id}`} chance={contract.chance} label={contract.label} />}</div>;
}

function PhaseMarketContractRowSpecimen({ section }: { section: "mentions" | "more" }) {
  const [state, setState] = useState<MarketLifecycle>("scheduled");
  const market = { ...phaseMarketFor(section, "multi"), lifecycle: state };
  const contract = market.contracts[0];
  const [selection, setSelection] = useState<TradeSelection | null>(null);
  return <div className="phaseActualComponent phaseActualComponent--market-main">
    <div className="phaseStateTabs" role="tablist" aria-label="Outcome state">{(["scheduled", "live", "suspended", "closed", "resolved"] as const).map((item) => <button key={item} type="button" role="tab" aria-selected={state === item} onClick={() => { setState(item); setSelection(null); }}>{item}</button>)}</div>
    <div className="contractRows"><MarketContractRow market={market} contract={contract} selection={selection} onTrade={(marketId, contractId, side) => setSelection({ marketId, contractId, side })} /></div>
  </div>;
}

function PhaseMarketInfoSpecimen({ section }: { section: "mentions" | "more" }) {
  const [activeTab, setActiveTab] = useState<"rules" | "context">("rules");
  return <div className="phaseActualComponent phaseActualComponent--market-main"><MarketInfoPanel market={phaseMarketFor(section, "single")} activeTab={activeTab} onChange={setActiveTab} /></div>;
}

function PhaseRelatedMarketSpecimen({ section }: { section: "mentions" | "more" }) {
  return <div className="phaseActualComponent phaseActualComponent--market-main"><section className="relatedMarkets"><div><RelatedMarketRow market={phaseMarketFor(section, "single")} onOpen={() => {}} /></div></section></div>;
}

function PhaseTradeTicketSpecimen({ section }: { section: "mentions" | "more" }) {
  const market = phaseMarketFor(section, "single");
  const [state, setState] = useState<"empty" | "selected" | "logged-out" | "zero-stake" | TradeTicketState>("selected");
  const [selection, setSelection] = useState<TradeSelection | null>({ marketId: market.id, contractId: market.contracts[0].id, side: "yes" });
  const [stake, setStake] = useState(10);
  const chooseState = (next: typeof state) => { setState(next); setSelection(next === "empty" ? null : { marketId: market.id, contractId: market.contracts[0].id, side: "yes" }); setStake(next === "zero-stake" ? 0 : 10); };
  const ticketState: TradeTicketState = state === "selected" || state === "empty" || state === "logged-out" || state === "zero-stake" ? "ready" : state;
  return (
    <div className="phaseActualComponent phaseActualComponent--trade-ticket">
      <div className="phaseStateTabs" role="tablist" aria-label="Trade ticket state">{(["empty", "selected", "logged-out", "zero-stake", "price-changed", "unavailable", "suspended", "submitting", "success"] as const).map((item) => <button key={item} type="button" role="tab" aria-selected={state === item} onClick={() => chooseState(item)}>{item.replaceAll("-", " ")}</button>)}</div>
      <TradeTicket market={market} selection={selection} stake={stake} setStake={setStake} authState={state === "logged-out" ? "logged-out" : "logged-in"} state={ticketState} onAuth={() => {}} onTrade={(marketId, contractId, side) => setSelection({ marketId, contractId, side })} onClear={() => chooseState("empty")} onSubmit={() => setState("success")} />
    </div>
  );
}

function PhaseSearchRowsSpecimen({ mode }: { mode: "recent" | "suggested" | "aggregate" | "profile" | "league" | "contest" | "market" | "highlighted" }) {
  const [following, setFollowing] = useState<string[]>([]);
  const toggle = (handle: string) => setFollowing((current) => current.includes(handle) ? current.filter((item) => item !== handle) : [...current, handle]);
  if (mode === "aggregate") return <div className="phaseActualComponent phaseActualComponent--search"><AggregateSearchOption definition={AGGREGATE_SEARCH_DEFINITIONS[4]} onSelect={() => {}} /></div>;
  const id = mode === "profile" ? "search-fourth" : mode === "league" ? "search-nfl" : mode === "contest" ? "search-streaks" : mode === "market" || mode === "highlighted" || mode === "recent" ? "search-buf-kc" : "search-crypto";
  const result = GLOBAL_SEARCH_RESULTS.find((item) => item.id === id) ?? GLOBAL_SEARCH_RESULTS[0];
  return <div className="phaseActualComponent phaseActualComponent--search"><SearchOption result={result} onSelect={() => {}} following={following} onToggleFollow={toggle} selected={mode === "highlighted"} /></div>;
}

type PhaseSearchFieldState = "default" | "focused" | "typeahead" | "query";

function PhaseSearchFieldSpecimen({ state }: { state: PhaseSearchFieldState }) {
  const initialValue = state === "typeahead" ? "patri" : state === "query" ? "Patrick Mahomes" : "";
  const [value, setValue] = useState(initialValue);
  const [open, setOpen] = useState(state !== "default");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (state !== "default") inputRef.current?.focus();
  }, [state]);

  const showTypeahead = state === "typeahead" && value === "patri";
  return (
    <div className="phaseActualComponent phaseActualComponent--search" data-search-state={state}>
      <GlobalSearchField
        inputRef={inputRef}
        value={value}
        typeaheadSuffix={showTypeahead ? "ck Mahomes" : undefined}
        typeaheadLabel={showTypeahead ? "Patrick Mahomes" : undefined}
        open={open}
        onOpen={() => setOpen(true)}
        onChange={setValue}
        onClose={() => { setOpen(false); setValue(""); }}
        onSubmit={() => {}}
      />
    </div>
  );
}

function PhasePlayerIdentitySpecimen() {
  const [state, setState] = useState<"available" | "questionable" | "out">("available");
  const target = state === "questionable" ? { name: "Christian McCaffrey", team: "SF" } : state === "out" ? { name: "Matt Milano", team: "BUF" } : { name: "Patrick Mahomes", team: "KC" };
  return <div className="phaseActualComponent phaseActualComponent--advanced-search"><div className="phaseStateTabs" role="tablist" aria-label="Player identity state">{(["available", "questionable", "out"] as const).map((item) => <button key={item} type="button" role="tab" aria-selected={state === item} onClick={() => setState(item)}>{item}</button>)}</div><PlayerSearchIdentityHeader target={target} /></div>;
}

function PhasePlayerMatchupSpecimen() {
  const [state, setState] = useState<"next-matchup" | "no-matchup">("next-matchup");
  const game = GAMES.find((item) => item.id === "kc-buf")!;
  return <div className="phaseActualComponent phaseActualComponent--advanced-search"><div className="phaseStateTabs" role="tablist" aria-label="Player matchup state">{(["next-matchup", "no-matchup"] as const).map((item) => <button key={item} type="button" role="tab" aria-selected={state === item} onClick={() => setState(item)}>{item.replaceAll("-", " ")}</button>)}</div>{state === "next-matchup" ? <section className="aggregateSearchGroup"><SearchMatchupHeader game={game} prefix="Next: " onOpenGame={() => {}} /></section> : <PlayerNoUpcomingMatchup teamName="Chiefs" />}</div>;
}

function PhasePlayerPropsSpecimen() {
  const [selected, setSelected] = useState<Selection[]>([]);
  const [state, setState] = useState<"available" | "selected" | "out" | "not-open">("available");
  const toggle = (selection: Selection) => setSelected((current) => current.some((item) => item.id === selection.id) ? current.filter((item) => item.id !== selection.id) : [...current, selection]);
  const target = state === "out" ? { name: "Matt Milano", team: "BUF" } : state === "not-open" ? { name: "Isiah Pacheco", team: "KC" } : { name: "Patrick Mahomes", team: "KC" };
  const chooseState = (next: typeof state) => { setState(next); const prop = GAMES.find((game) => game.id === "kc-buf")?.props.find((selection) => playerMetric(selection).player === "Patrick Mahomes"); setSelected(next === "selected" && prop ? [propMilestones(prop)[0]] : []); };
  return <div className="phaseActualComponent phaseActualComponent--advanced-search"><div className="phaseStateTabs" role="tablist" aria-label="Player props state">{(["available", "selected", "out", "not-open"] as const).map((item) => <button key={item} type="button" role="tab" aria-selected={state === item} onClick={() => chooseState(item)}>{item.replaceAll("-", " ")}</button>)}</div><PlayerPropsPanel target={target} games={GAMES} selections={selected} reasonFor={() => ""} onSelect={toggle} /></div>;
}

function PhaseAggregateSearchHeaderSpecimen() {
  const [state, setState] = useState<"winner" | "player-prop" | "empty">("player-prop");
  const definition = state === "winner" ? AGGREGATE_SEARCH_DEFINITIONS[0] : AGGREGATE_SEARCH_DEFINITIONS[4];
  const groups = state === "empty" ? [] : GAMES.map((game) => ({ game, selections: aggregateSelectionsForGame(game, definition) })).filter((group) => group.selections.length > 0);
  const optionCount = groups.reduce((count, group) => definition.group ? count + group.selections.length : count + group.selections.reduce((total, selection) => total + propMilestones(selection).filter((milestone) => !milestone.suspended).length, 0), 0);
  return <div className="phaseActualComponent phaseActualComponent--advanced-search"><div className="phaseStateTabs" role="tablist" aria-label="Aggregate summary state">{(["winner", "player-prop", "empty"] as const).map((item) => <button key={item} type="button" role="tab" aria-selected={state === item} onClick={() => setState(item)}>{item.replaceAll("-", " ")}</button>)}</div><AggregateSearchHeader definition={definition} optionCount={optionCount} groupCount={groups.length} /></div>;
}

function PhaseAggregateSearchGroupSpecimen() {
  const [state, setState] = useState<"winner" | "player-prop" | "selected">("player-prop");
  const [selected, setSelected] = useState<Selection[]>([]);
  const definition = state === "winner" ? AGGREGATE_SEARCH_DEFINITIONS[0] : AGGREGATE_SEARCH_DEFINITIONS[4];
  const game = GAMES.find((item) => aggregateSelectionsForGame(item, definition).length > 0)!;
  const gameSelections = aggregateSelectionsForGame(game, definition);
  const chooseState = (next: typeof state) => { setState(next); const first = aggregateSelectionsForGame(game, next === "winner" ? AGGREGATE_SEARCH_DEFINITIONS[0] : AGGREGATE_SEARCH_DEFINITIONS[4])[0]; setSelected(next === "selected" && first ? [propMilestones(first)[0]] : []); };
  const toggle = (selection: Selection) => setSelected((current) => current.some((item) => item.id === selection.id) ? current.filter((item) => item.id !== selection.id) : [...current, selection]);
  return <div className="phaseActualComponent phaseActualComponent--advanced-search"><div className="phaseStateTabs" role="tablist" aria-label="Aggregate result group state">{(["winner", "player-prop", "selected"] as const).map((item) => <button key={item} type="button" role="tab" aria-selected={state === item} onClick={() => chooseState(item)}>{item.replaceAll("-", " ")}</button>)}</div><AggregateSearchGameGroup definition={definition} game={game} gameSelections={gameSelections} selections={selected} reasonFor={() => ""} onSelect={toggle} onOpenGame={() => {}} /></div>;
}

function PhaseAggregateSearchEmptySpecimen() {
  return <div className="phaseActualComponent phaseActualComponent--advanced-search"><AggregateSearchEmpty definition={AGGREGATE_SEARCH_DEFINITIONS[4]} /></div>;
}

function PhaseTeamSearchSpecimen() {
  const [state, setState] = useState<"next-matchup" | "recommended-alternative">("next-matchup");
  const game = GAMES.find((item) => item.id === (state === "next-matchup" ? "kc-buf" : "sf-phi"))!;
  const result = teamSearchResultForGame(game, state === "next-matchup" ? "scheduled" : "recommended", state === "next-matchup" ? "KC" : undefined);
  return <div className="phaseActualComponent phaseActualComponent--search"><div className="phaseStateTabs" role="tablist" aria-label="Team search state">{(["next-matchup", "recommended-alternative"] as const).map((item) => <button key={item} type="button" role="tab" aria-selected={state === item} onClick={() => setState(item)}>{item.replaceAll("-", " ")}</button>)}</div><SearchOption result={result} onSelect={() => {}} /></div>;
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

function PhaseSportsWinnerCardSpecimen({ variant }: { variant: "combo" | "single" }) {
  const winner = RECENT_WINNERS.find(
    (item): item is MarketWinner => item.kind === "market" && GAMES.find((game) => game.id === item.gameId)?.league === "NFL" && (variant === "combo" ? Boolean(item.picks?.length) : !item.picks?.length),
  );
  if (!winner) return null;
  return <div className="phaseActualComponent phaseActualComponent--winner-card"><SportsWinnerCard winner={winner} games={GAMES} /></div>;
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
    return new URLSearchParams(window.location.search).get("viewport") === "mobile" ? "mobile" : "desktop";
  });
  const [streaksReviewLoggedOut, setStreaksReviewLoggedOut] = useState(() => {
    if (typeof window === "undefined") return false;
    return new URLSearchParams(window.location.search).get("streaksAuth") === "logged-out";
  });
  const [scoreboardReviewState, setScoreboardReviewState] = useState<SportsDemoGameState>(() => {
    if (typeof window === "undefined") return "pregame";
    const requested = new URLSearchParams(window.location.search).get("scoreboardState");
    return requested === "live" || requested === "final" ? requested : "pregame";
  });
  const [heroReviewVariant, setHeroReviewVariant] = useState<"full" | "no-combos" | "one-game">(() => {
    if (typeof window === "undefined") return "full";
    const requested = new URLSearchParams(window.location.search).get("heroVariant");
    return requested === "no-combos" || requested === "one-game" ? requested : "full";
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
  const [linkCopied, setLinkCopied] = useState(false);
  const current = DEMO_PHASES.find((item) => item.id === phase) ?? DEMO_PHASES[phase];
  const isNhlPhase = phase === 8;
  const isNbaPhase = phase === 10;
  const specimenGameId = isNbaPhase ? "okc-bos" : isNhlPhase ? "nyr-tor" : "kc-buf";
  const specimenGame = GAMES.find((game) => game.id === specimenGameId) ?? GAMES[0];
  const specimenPrebuilt = PREBUILTS[specimenGame.league].find((prebuilt) => prebuilt.gameId === specimenGame.id) ?? PREBUILTS[specimenGame.league][0];

  const nflComponents = (
    <>
      <article className="phaseComponentCard phaseComponentCard--actual phaseComponentCard--wide">
        <strong>Featured combos &amp; matchups block</strong>
        <SportsHeroBlockSpecimen league={specimenGame.league} />
        <small>The exact composed lobby hero: one featured combo beside the matchup rail (up to three games), sharing one height so the stacked matchup cards split the combo’s vertical space with their selectors pinned to the bottom edge.</small>
      </article>
      <article className="phaseComponentCard phaseComponentCard--actual phaseComponentCard--wide">
        <strong>Compact matchup card</strong>
        <SportsCompactMatchupSpecimen game={specimenGame} />
        <small>Uses the exact Featured-matchups compact card: stacked team rows, schedule metadata, and bottom-pinned moneyline selectors. The card body navigates; the selectors add to the slip.</small>
      </article>
      <article className="phaseComponentCard phaseComponentCard--actual phaseComponentCard--wide">
        <strong>Featured combo card</strong>
        <div className="phaseActualComponent phaseActualComponent--combo"><HomeComboCard prebuilt={specimenPrebuilt} onAdd={() => {}} /></div>
        <small>Uses the exact featured-combo renderer, selections, copy, and calculated multiplier shown in context.</small>
      </article>
      <article className="phaseComponentCard phaseComponentCard--actual phaseComponentCard--wide">
        <strong>Event scoreboard header</strong>
        <SportsScoreboardSpecimen game={specimenGame} state={scoreboardReviewState} onStateChange={setScoreboardReviewState} />
        <small>Switch among pregame, live, and final. This is the same scoreboard and probability-chart renderer used on the event page.</small>
      </article>
      <article className="phaseComponentCard phaseComponentCard--actual phaseComponentCard--wide">
        <strong>Matchup stats overlay</strong>
        <SportsMatchupStatsSpecimen game={specimenGame} />
        <small>The exact Matchup stats trigger and popover from the scoreboard: open it to inspect the team switcher, L5 record, head-to-head record, and dated game log for both teams.</small>
      </article>
      <article className="phaseComponentCard phaseComponentCard--actual phaseComponentCard--wide">
        <strong>Matchup market card</strong>
        <SportsGameCardSpecimen game={specimenGame} />
        <small>Uses the exact market-card renderer, market selectors, and More picks event-page destination shown in the league lobby.</small>
      </article>
      <article className="phaseComponentCard phaseComponentCard--actual phaseComponentCard--wide">
        <strong>Alternate lines editor</strong>
        <SportsAltLinesSpecimen game={specimenGame} />
        <small>Uses the exact spread and total alt-line editors from the event page, sharing the event’s line/price model. Stepping a line reprices both sides; alternate lines block their standard-market counterparts.</small>
      </article>
      <article className="phaseComponentCard phaseComponentCard--actual phaseComponentCard--wide">
        <strong>Player prop row and L5</strong>
        <SportsPropSpecimen game={specimenGame} />
        <small>Uses the exact player-prop milestone renderer, L5 data, scroll fades, and selectable thresholds shown in context.</small>
      </article>
      <article className="phaseComponentCard phaseComponentCard--actual phaseComponentCard--wide">
        <strong>Prop spotlight card</strong>
        <SportsPropSpotlightSpecimen game={specimenGame} />
        <small>Uses the exact Player-props spotlight: matchup header, up to six featured prop rows, and the View props disclosure. Switch between the desktop accordion’s expanded and collapsed states.</small>
      </article>
      <article className="phaseComponentCard phaseComponentCard--actual phaseComponentCard--wide">
        <strong>Lineups &amp; injuries accordion</strong>
        <SportsLineupsSpecimen game={specimenGame} />
        <small>Uses the exact event-page disclosure, team tabs, projected lineup, and injury report. Open it to inspect both teams.</small>
      </article>
      <article className="phaseComponentCard phaseComponentCard--actual phaseComponentCard--wide"><strong>Slip</strong><SportsSlipVariantsSpecimen game={specimenGame} /><small>One slip component with embedded-panel and floating-drawer variants. The shared renderer exposes its entry states; the overlay variant adds the translucent blurred surface, minimize caret, and hover-to-remove behavior.</small></article>
      <article className="phaseComponentCard phaseComponentCard--actual phaseComponentCard--wide"><strong>Live and settled entry</strong><SportsEntryStateSpecimen game={specimenGame} /><small>Switch between the actual live-entry and settled-entry renderers used beside the event page after an entry is placed.</small></article>
      <article className="phaseComponentCard phaseComponentCard--actual phaseComponentCard--wide"><strong>NFL portfolio cards</strong><SportsPortfolioCardsSpecimen /><small>Scheduled and resolved NFL Weekly Roster cards, including the single-entry and multi-entry treatments used in Portfolio.</small></article>
      <article className="phaseComponentCard phaseComponentCard--actual phaseComponentCard--wide"><strong>NFL portfolio sidepanel</strong><SportsPortfolioSidepanelSpecimen /><small>The corresponding entry-detail sidepanel states, including entry switching for multi-entry contests.</small></article>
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
        <SportsGameCardSpecimen game={specimenGame} />
        <small>{isNhlPhase ? "Different from NFL: puck-line pricing, hockey totals, and NHL-specific expanded markets." : "Different from NFL: basketball spreads, game totals, and NBA-specific expanded markets."}</small>
      </article>
      <article className="phaseComponentCard phaseComponentCard--actual phaseComponentCard--wide">
        <strong>{leagueName} player prop and L5</strong>
        <SportsPropSpecimen game={specimenGame} />
        <small>{isNhlPhase ? "Different from NFL: shots, goals, points, and goalie-save metrics with their hockey thresholds." : "Different from NFL: points, rebounds, assists, and three-pointer metrics with their basketball thresholds."}</small>
      </article>
      <article className="phaseComponentCard phaseComponentCard--actual phaseComponentCard--wide">
        <strong>{leagueName} lineups and injuries</strong>
        <SportsLineupsSpecimen game={specimenGame} />
        <small>{isNhlPhase ? "Different from NFL: projected top units, goalie context, and hockey injury statuses." : "Different from NFL: projected starters, basketball positions, and NBA injury statuses."}</small>
      </article>
      <article className="phaseComponentCard phaseComponentCard--actual phaseComponentCard--wide">
        <strong>{leagueName} scoreboard states</strong>
        <SportsScoreboardSpecimen game={specimenGame} state={scoreboardReviewState} onStateChange={setScoreboardReviewState} />
        <small>{isNhlPhase ? "Different from NFL: period, clock, and power-play situation language." : "Different from NFL: quarter, clock, possession, and basketball score scale."}</small>
      </article>
      <article className="phaseComponentCard phaseComponentCard--actual phaseComponentCard--wide">
        <strong>{leagueName} slip states</strong>
        <SportsSlipSpecimen game={specimenGame} providerStates />
        <small>{isNhlPhase ? "Acceptance coverage for NHL-compatible picks, hockey market copy, pricing changes, unavailable markets, suspension, repricing, authentication, and submission." : "Acceptance coverage for NBA-compatible picks, basketball market copy, pricing changes, unavailable markets, suspension, repricing, authentication, and submission."}</small>
      </article>
      <article className="phaseComponentCard phaseComponentCard--actual phaseComponentCard--wide">
        <strong>{leagueName} live and settled entry states</strong>
        <SportsEntryStateSpecimen game={specimenGame} />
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
    {actualCard("Invite row • positive count", <PhaseReferralSpecimen inviteCount={3} />, "The same AccountReferralRow instance used by the account sidepanel; the count is rendered in the leading white badge. Zero, missing, and unavailable counts hide the badge without reserving space — behavior-only states, demonstrated in context.")}
    {actualCard("Address copy row", <PhaseAccountAddressSpecimen />, "The preserved full-row address copy target from the account sidepanel: the entire row is the button, and the trailing icon confirms the copy before resetting.")}
  </> : phase === 3 ? nflComponents : [8, 10].includes(phase) ? leagueDeltaComponents : phase === 5 ? <>
    {actualCard("Matchup discovery card", <PhaseHomeMatchupSpecimen />, "The exact league-preview matchup card that first surfaces on the combined Markets lobby in this phase, with unselected and selected market states.")}
    {actualCard("Combo winner card", <PhaseSportsWinnerCardSpecimen variant="combo" />, "The exact multi-pick winner card used in the Recent winners section.")}
    {actualCard("Single winner card", <PhaseSportsWinnerCardSpecimen variant="single" />, "The exact single-market winner card used in the Recent winners section.")}
  </> : phase === 6 ? <>
    {actualCard("Featured contest card • roster • action-free", <PhaseContestFeaturedSpecimen featuredSet="core" card="core-roster" showActions={false} />, "The action-free roster variant of the shared Featured contest card assembled on Home.")}
    {actualCard("Featured contest card • survivor • action-free", <PhaseContestFeaturedSpecimen featuredSet="core" card="core-survivor" showActions={false} />, "The action-free survivor variant of the shared Featured contest card assembled on Home.")}
    {actualCard("Deposit Match offer", <div className="phaseActualComponent phaseActualComponent--page"><HomeDepositOffer /></div>, "The exact standalone Home deposit offer, including its artwork and primary action.")}
    {actualCard("Refer & Earn banner", <div className="phaseActualComponent phaseActualComponent--page"><HomeReferralBanner /></div>, "The exact standalone Home referral banner and clipboard feedback state.")}
    {actualCard("Leaderboard row", <PhaseHomeLeaderboardRowSpecimen />, "The exact leaderboard row renderer used inside the compact Home leaderboard.")}
  </> : phase === 7 ? <>
    {actualCard("Profile editor", <PhaseSettingsProfileSpecimen />, "The profile image, display-name field, handle action, validation, and save state used on Settings.")}
    {actualCard("Connected account row", <PhaseSettingsConnectedAccountSpecimen />, "The shared connected-account row in its disconnected and connected states.")}
    {actualCard("Notification preference row", <PhaseSettingsNotificationSpecimen />, "The shared notification preference row and switch interaction.")}
    {actualCard("Read-only account field", <PhaseSettingsAccountFieldSpecimen variant="email" />, "The locked account-field variant used for immutable account details.")}
    {actualCard("Copyable account field", <PhaseSettingsAccountFieldSpecimen variant="address" />, "The copyable account-field variant and copied feedback state.")}
    {actualCard("Change-handle dialog", <PhaseSettingsHandleDialogSpecimen />, "The exact handle-editing dialog card, validation, and actions used over Settings.")}
  </> : phase === 4 ? <>
    {actualCard("Single-term mention card", <PhaseMarketCardSpecimen section="mentions" variant="single" />, "The exact one-term card used in the Mention market collection.")}
    {actualCard("Multi-term mention card", <PhaseMarketCardSpecimen section="mentions" variant="multi" />, "The exact multiple-term card and overflow count used in the Mention market collection.")}
    {actualCard("Market detail header", <PhaseMarketHeaderSpecimen section="mentions" />, "The identity, category, title, and description molecule used atop a Mention market.")}
    {actualCard("Binary odds chart", <PhaseMarketChartSpecimen section="mentions" variant="single" />, "The interactive single-outcome odds-history chart.")}
    {actualCard("Multi-outcome odds chart", <PhaseMarketChartSpecimen section="mentions" variant="multi" />, "The interactive multi-line odds-history chart and legend.")}
    {actualCard("Mention outcome row", <PhaseMarketContractRowSpecimen section="mentions" />, "The selectable Yes and No outcome row used in the detail page.")}
    {actualCard("Rules and context panel", <PhaseMarketInfoSpecimen section="mentions" />, "The tabbed resolution-rules and market-context molecule.")}
    {actualCard("Related market row", <PhaseRelatedMarketSpecimen section="mentions" />, "The compact related-market navigation row.")}
    {actualCard("Trade ticket", <PhaseTradeTicketSpecimen section="mentions" />, "The shared trade ticket with empty and selected states.")}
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
    {actualCard("Search input • typeahead", <PhaseSearchFieldSpecimen state="typeahead" />, "A partial player query with the same keyboard-accepting typeahead suggestion used in context.")}
    {actualCard("Search input • query entered", <PhaseSearchFieldSpecimen state="query" />, "A completed query with the clear control and submission behavior available.")}
    {actualCard("Recent search result", <PhaseSearchRowsSpecimen mode="recent" />, "The exact SearchOption renderer used inside the global search overlay.")}
    {actualCard("Suggested topic result", <PhaseSearchRowsSpecimen mode="suggested" />, "The exact SearchOption renderer used for suggested searches.")}
    {actualCard("League result", <PhaseSearchRowsSpecimen mode="league" />, "The shared league result row and destination behavior.")}
    {actualCard("Contest result", <PhaseSearchRowsSpecimen mode="contest" />, "The shared contest result row and destination behavior.")}
    {actualCard("Market result", <PhaseSearchRowsSpecimen mode="market" />, "The shared market result row and destination behavior.")}
    {actualCard("Keyboard-highlighted result", <PhaseSearchRowsSpecimen mode="highlighted" />, "The selected option state used during keyboard navigation.")}
    {actualCard("Search-all-markets result", <PhaseSearchRowsSpecimen mode="aggregate" />, "The exact AggregateSearchOption renderer with live matchup and option counts.")}
    {actualCard("Search empty-state recovery", <div className="phaseActualComponent phaseActualComponent--search"><GlobalSearchEmptyState /></div>, "The exact no-results recovery state used by the search overlay.")}
  </> : phase === 13 ? <>
    {actualCard("Profile search result and follow state", <PhaseSearchRowsSpecimen mode="profile" />, "The exact profile SearchOption and FollowButton used in global search.")}
    {actualCard("Team search matchup result", <PhaseTeamSearchSpecimen />, "The shared result row for a team’s next matchup and the recommended-game recovery state.")}
    {actualCard("Player identity and injury status", <PhasePlayerIdentitySpecimen />, "The shared player identity header in available, questionable, and out states.")}
    {actualCard("Player next-matchup summary", <PhasePlayerMatchupSpecimen />, "The shared matchup header and no-upcoming-matchup recovery state.")}
    {actualCard("Player available-props panel", <PhasePlayerPropsSpecimen />, "The shared props panel with available, selected, out, and not-yet-open states.")}
    {actualCard("Aggregate results summary", <PhaseAggregateSearchHeaderSpecimen />, "The shared results heading for winner, player-prop, and empty queries.")}
    {actualCard("Aggregate matchup group", <PhaseAggregateSearchGroupSpecimen />, "The shared matchup group for game markets and player-prop milestones, including a selected state.")}
    {actualCard("Aggregate results empty state", <PhaseAggregateSearchEmptySpecimen />, "The shared recovery molecule shown when no open markets match the query.")}
  </> : phase === 15 ? <>
    {actualCard("Contest pickup card", <PhasePickBackUpContestSpecimen />, "The shared personalized contest card in live and settled states.")}
    {actualCard("Crypto position pickup card", <PhasePickBackUpPositionSpecimen />, "The shared position card in live, closed, won, and lost states.")}
    {actualCard("Recently viewed matchup card", <PhasePickBackUpSportsSpecimen />, "The shared sports pickup card with unselected and selected market actions.")}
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
  const isScoreboardReview = componentLabels[selectedComponentIndex]?.toLowerCase().includes("scoreboard") ?? false;
  const isHeroBlockReview = phase === 3 && selectedComponentIndex === 0;
  const isFeaturedContestCardReview = phase === 1 && selectedComponentIndex === 1;

  // Component state is initially rendered on the server, where the URL is not
  // available. Reconcile the requested specimen and viewport before paint so
  // a mobile review never falls back to component zero at desktop size.
  useLayoutEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const requestedIndex = Number(params.get("component"));
    if (Number.isInteger(requestedIndex) && requestedIndex >= 0) {
      setActiveComponentIndex(requestedIndex);
    }
    setReviewViewport(params.get("viewport") === "mobile" ? "mobile" : "desktop");
    const requestedHeroVariant = params.get("heroVariant");
    setHeroReviewVariant(requestedHeroVariant === "no-combos" || requestedHeroVariant === "one-game" ? requestedHeroVariant : "full");
    setContestCardReviewView(params.get("contestCardView") === "grid" ? "grid" : "single");
    const requestedContestVariant = params.get("contestVariant");
    setContestCardReviewVariant(FEATURED_CONTEST_COMPONENT_VARIANTS.some((item) => item.card === requestedContestVariant)
      ? requestedContestVariant as FeaturedContestCardVariant
      : "core-roster");
  }, []);

  useEffect(() => {
    if (embedded || typeof window === "undefined") return;
    const url = componentReviewUrl(phase, selectedComponentIndex, reviewViewport, false, streaksReviewAuth, isScoreboardReview ? scoreboardReviewState : undefined, isHeroBlockReview ? heroReviewVariant : undefined, isFeaturedContestCardReview ? contestCardReviewView : undefined, isFeaturedContestCardReview ? contestCardReviewVariant : undefined);
    if (url) window.history.replaceState({}, "", url);
  }, [embedded, phase, reviewViewport, selectedComponentIndex, streaksReviewAuth, isScoreboardReview, scoreboardReviewState, isHeroBlockReview, heroReviewVariant, isFeaturedContestCardReview, contestCardReviewView, contestCardReviewVariant]);

  const copyReviewLink = async () => {
    const url = componentReviewUrl(phase, selectedComponentIndex, reviewViewport, false, streaksReviewAuth, isScoreboardReview ? scoreboardReviewState : undefined, isHeroBlockReview ? heroReviewVariant : undefined, isFeaturedContestCardReview ? contestCardReviewView : undefined, isFeaturedContestCardReview ? contestCardReviewVariant : undefined);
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
            <button type="button" aria-pressed={reviewViewport === "mobile"} onClick={() => setReviewViewport("mobile")}>Mobile • 390px</button>
            {reviewViewport === "mobile" && phase === 1 && selectedComponentIndex === 0 && <>
              <span className="phaseComponentReviewStateLabel">Banner state</span>
              <button type="button" aria-pressed={!streaksReviewLoggedOut} onClick={() => setStreaksReviewLoggedOut(false)}>Logged in</button>
              <button type="button" aria-pressed={streaksReviewLoggedOut} onClick={() => setStreaksReviewLoggedOut(true)}>Logged out</button>
            </>}
            {reviewViewport === "mobile" && isScoreboardReview && <>
              <span className="phaseComponentReviewStateLabel">Scoreboard state</span>
              {(["pregame", "live", "final"] as SportsDemoGameState[]).map((state) => (
                <button key={state} type="button" aria-pressed={scoreboardReviewState === state} onClick={() => setScoreboardReviewState(state)}>
                  {state === "pregame" ? "Pregame" : state === "live" ? "Live" : "Settled"}
                </button>
              ))}
            </>}
            {reviewViewport === "mobile" && isHeroBlockReview && <>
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
            {reviewViewport === "mobile" && isFeaturedContestCardReview && <>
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
        {reviewViewport === "mobile" ? (
          <div
            className="phaseComponentMobileFrame"
            id={`phase-${phase}-component-panel`}
            role="tabpanel"
            aria-labelledby={`phase-${phase}-component-tab-${selectedComponentIndex}`}
          >
            <iframe
              key={`${phase}-${selectedComponentIndex}-${streaksReviewAuth ?? "default"}-${isScoreboardReview ? scoreboardReviewState : "default"}-${isHeroBlockReview ? heroReviewVariant : "default"}-${isFeaturedContestCardReview ? contestCardReviewView : "default"}-${isFeaturedContestCardReview ? contestCardReviewVariant : "default"}`}
              src={componentReviewUrl(phase, selectedComponentIndex, "mobile", true, streaksReviewAuth, isScoreboardReview ? scoreboardReviewState : undefined, isHeroBlockReview ? heroReviewVariant : undefined, isFeaturedContestCardReview ? contestCardReviewView : undefined, isFeaturedContestCardReview ? contestCardReviewVariant : undefined)}
              title={`${componentLabels[selectedComponentIndex]} mobile review`}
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
      </div>
      <div className="winnerCard__what">
        <strong>{context}</strong>
        <WinnerPickChips picks={winner.picks} fallback={winner.result} />
      </div>
      <div className="winnerCard__foot">
        <span className="winnerCard__amount"><strong>${winner.payout}</strong><small>${winner.stake} → ${winner.payout}</small></span>
      </div>
    </article>
  );
}

function WinnerEntryModal({ winner, games, onClose }: { winner: MarketWinner; games: Game[]; onClose: () => void }) {
  const person = personFor(winner.handle);
  const game = games.find((item) => item.id === winner.gameId) ?? GAMES.find((item) => item.id === winner.gameId);
  const market = winner.marketId ? DETAIL_MARKETS.find((item) => item.id === winner.marketId) : undefined;
  const context = game ? `${game.home.abbr} @ ${game.away.abbr}` : market?.topic ?? winner.result;
  const picks = winner.picks?.length ? winner.picks : [winner.result];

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
        <div><p>Recent winner</p><h2 id="winner-entry-title">{winner.result}</h2></div>
        <button type="button" className="winnerEntryModal__close" aria-label="Close full entry" onClick={onClose}><LibraryIcon name="X" /></button>
      </div>
      <div className="winnerEntryModal__person"><span className="winnerAvatar"><img src={person.avatar} alt="" /></span><span><strong>{person.name}</strong><small>@{person.handle} • {winner.when}</small></span></div>
      <div className="winnerEntryModal__context"><strong>{context}</strong><span>{picks.length} picks</span></div>
      <ol className="winnerEntryModal__picks">{picks.map((pick) => <li key={pick}>{pick}</li>)}</ol>
      <div className="winnerEntryModal__payout"><span><small>Stake</small><strong>${winner.stake}</strong></span><span><small>Payout</small><strong>${winner.payout}</strong></span></div>
    </section>
  </div>;
}

function RecentSportsWins({ games }: { games: Game[] }) {
  const [openWinner, setOpenWinner] = useState<MarketWinner | null>(null);
  const marketWinners = RECENT_WINNERS.filter(
    (winner): winner is MarketWinner => winner.kind === "market" && (
      games.some((game) => game.id === winner.gameId)
      || (winner.marketId ? DETAIL_MARKETS.some((market) => market.id === winner.marketId && market.category === "Mention") : false)
    ),
  ).slice(0, 3);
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
      copy: "Tell us what’s working, what’s broken, or what you wish existed.",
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

function LobbyFooter({ demoPhase, onNavigate, onMarketSection }: { demoPhase: number; onNavigate: (item: string) => void; onMarketSection: (section: MarketSection) => void }) {
  const columns = [
    { title: "Contests", links: [
      { label: "All contests", minPhase: 1, action: () => onNavigate("Contests") },
      { label: "Streaks", minPhase: 1 },
    ] },
    { title: "Markets", links: [
      { label: "All markets", minPhase: 3, action: () => onNavigate("Markets") },
      { label: demoPhase === 3 ? "NFL" : "Sports", minPhase: 3, action: () => onMarketSection("sports") },
      { label: "Crypto", minPhase: 0, action: () => onMarketSection("crypto") },
      { label: mentionSectionLabel(demoPhase), minPhase: 4, action: () => onMarketSection("mentions") },
      { label: "Culture & more", minPhase: 11, action: () => onMarketSection("more") },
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
