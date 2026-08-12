import type { PortfolioContractBlock, PortfolioDomain, PortfolioReviewScenario } from "./model";

const CORE_BLOCKS: PortfolioContractBlock[] = ["identity", "status", "metrics"];
const SHIPPING_BLOCKS: PortfolioContractBlock[] = [...CORE_BLOCKS, "actions"];

function scenarioExpectations(scenario: Pick<PortfolioReviewScenario, "archetype" | "domain" | "axes">, includesShippingActions = true): PortfolioReviewScenario["expectations"] {
  const lifecycle = scenario.axes.lifecycle.toLowerCase();
  const isRefund = /void|push|cancel|no contest/.test(lifecycle);
  const financialMeaning = scenario.archetype === "contest-entry"
    ? "not-applicable"
    : scenario.archetype === "streak-entry"
      ? /won|completed/.test(lifecycle)
        ? "won"
        : lifecycle === "active"
          ? "potential-payout"
          : "not-applicable"
    : /partial|one pick|corrected/.test(lifecycle)
      ? "recalculated"
    : isRefund
      ? "refund"
      : /lost|incorrect/.test(lifecycle)
        ? "lost"
        : /won|resolved|completed|forfeit/.test(lifecycle)
          ? "won"
          : "potential-payout";
  const categoryBlocks: PortfolioContractBlock[] = scenario.archetype === "contest-entry"
    ? ["contest-roster", ...(scenario.axes.entryCount === "multiple" ? ["contest-entry-switcher"] : [])]
    : scenario.archetype === "streak-entry"
      ? ["streak-progress", "streak-history"]
      : scenario.domain === "crypto"
        ? ["window-groups"]
        : scenario.domain === "mentions"
          ? ["phrase-evidence"]
          : scenario.domain === "culture"
            ? ["outcome-evidence"]
            : ["pick-list"];
  const prohibitedBlocks: PortfolioContractBlock[] = scenario.archetype === "market-entry"
    ? ["contest-roster", "streak-history"]
    : scenario.archetype === "contest-entry"
      ? ["phrase-evidence", "window-groups", "streak-history", ...(scenario.axes.entryCount === "one" ? ["contest-entry-switcher"] : [])]
      : ["contest-roster", "phrase-evidence", "window-groups"];
  return { requiredBlocks: [...(includesShippingActions ? SHIPPING_BLOCKS : CORE_BLOCKS), ...categoryBlocks], prohibitedBlocks, financialMeaning };
}

const shipping = (
  scenario: Omit<PortfolioReviewScenario, "archetype" | "provenance" | "parityGroups" | "expectations" | "legacyStateIds" | "viewports"> &
    Partial<Pick<PortfolioReviewScenario, "archetype" | "parityGroups" | "legacyStateIds">>,
): PortfolioReviewScenario => ({
  archetype: scenario.archetype ?? "market-entry",
  provenance: "shipping",
  parityGroups: [],
  expectations: scenarioExpectations({ archetype: scenario.archetype ?? "market-entry", domain: scenario.domain, axes: scenario.axes }),
  legacyStateIds: [scenario.id],
  viewports: ["desktop", "responsive", "mobile"],
  ...scenario,
});

const localAudit = (
  scenario: Omit<PortfolioReviewScenario, "archetype" | "provenance" | "parityGroups" | "expectations" | "legacyStateIds" | "viewports" | "reviewKind"> &
    Partial<Pick<PortfolioReviewScenario, "archetype" | "parityGroups" | "legacyStateIds">>,
): PortfolioReviewScenario => ({
  archetype: scenario.archetype ?? "market-entry",
  provenance: "local-audit",
  parityGroups: [],
  expectations: scenarioExpectations({ archetype: scenario.archetype ?? "market-entry", domain: scenario.domain, axes: scenario.axes }, false),
  legacyStateIds: [scenario.id],
  viewports: ["desktop", "responsive", "mobile"],
  reviewKind: "local-crypto",
  ...scenario,
});

const sports = (id: string, fixture: string, family: string, groupLabel: string, choiceLabel: string, note: string): PortfolioReviewScenario => shipping({
  id, fixture, domain: "sports", groupLabel, choiceLabel, label: `Sports · ${groupLabel} · ${choiceLabel}`,
  axes: { family, market: family === "single" ? groupLabel : undefined, lifecycle: choiceLabel.toLowerCase(), pickCount: family === "combo" ? { min: 2, max: 9 } : undefined },
  parityGroups: family === "combo" ? ["market-multi-entry"] : ["market-single-entry"], note,
});

export const PORTFOLIO_SPORTS_SCENARIOS: PortfolioReviewScenario[] = [
  sports("nfl-single-pregame", "phi-ml-pre", "single", "Moneyline", "Pregame", "Scheduled matchup, potential payout, full pick definition, and pregame timing."),
  sports("nfl-single-live", "chiefs-winner-single", "single", "Moneyline", "Live", "Live score and status with only market-relevant progress."),
  sports("nfl-single-won", "chiefs-winner-resolved", "single", "Moneyline", "Won", "Official result, settlement, and return."),
  sports("nfl-single-lost", "ravens-winner-lost", "single", "Moneyline", "Lost", "Settled loss anchored to the official final score."),
  sports("nfl-spread-pregame", "sf-spread-pre", "single", "Spread / puck line", "NFL · Pregame", "Scheduled line and matchup time without live progress."),
  sports("nfl-spread-live", "kc-spread-single", "single", "Spread / puck line", "NFL · Live", "Official score and selected line without a provisional win rail."),
  sports("nfl-single-push", "chiefs-spread-push", "single", "Spread / puck line", "NFL · Push", "Returned stake and an explanation of the final margin."),
  sports("nhl-single", "nhl-spread-single", "single", "Spread / puck line", "NHL · Pregame", "Shared entry contract with hockey-specific puck-line language."),
  sports("nfl-total-pregame", "sf-total-under", "single", "Full-game total", "NFL · Pregame", "Scheduled Over/Under side, line, matchup, and potential payout."),
  sports("nfl-total-live", "kc-total-single", "single", "Full-game total", "NFL · Live", "Numeric score progress while the result remains unsettled."),
  sports("nfl-total-won", "min-total-won", "single", "Full-game total", "NFL · Won", "Official final score, winning side, and return."),
  sports("nba-single", "nba-total-single", "single", "Full-game total", "NBA · Pregame", "Shared entry contract with basketball scoring and period context."),
  sports("nfl-game-prop-pregame", "first-half-total-pre", "single", "Game props", "First-half total · Pregame", "Event-level prop that settles from first-half evidence."),
  sports("nfl-prop-pregame", "phi-atd-pre", "single", "Player props", "Anytime TD · Pregame", "Scheduled player, matchup, and payout without progress."),
  sports("nfl-prop-live-atd", "kelce-atd-single", "single", "Player props", "Anytime TD · Live", "Remains live until the player scores or the market can no longer win."),
  sports("nfl-prop-live-passing", "mahomes-passing-single", "single", "Player props", "Passing yards · Live", "Countable progress toward the selected threshold."),
  sports("nfl-prop-live-under", "cook-rush-under", "single", "Player props", "Rushing yards · Under", "An Under remains active only while its result can change."),
  sports("nfl-prop-lost", "kelce-rec-under", "single", "Player props", "Receptions · Lost", "An Under that crossed its line settles as lost."),
  sports("nfl-single-void", "kelce-receptions-void", "single", "Player props", "Receptions · Void", "Returned stake and an explicit void reason."),
  sports("nfl-combo-live", "sgp-kc-buf", "combo", "Combo", "Live", "One combined entry with every pick and individual live state."),
  sports("nfl-combo-won", "sgp-buf-kc-won", "combo", "Combo", "Won", "All legs resolve together and the combined return leads."),
  sports("nfl-combo-lost", "sgp-cross-lost", "combo", "Combo", "Lost", "Hit and miss outcomes make the losing leg unambiguous."),
  sports("nfl-combo-recalc", "sgp-recalc", "combo", "Combo", "One pick voided", "Remove the voided leg and explain the recalculated payout."),
  sports("nfl-combo-refund", "sgp-kelce-void", "combo", "Combo", "Fully voided", "Return the full stake when no valid legs remain."),
  sports("nfl-delayed", "phi-ml-delayed", "operations", "Operations", "Delayed", "The entry remains active while timing is communicated."),
  sports("nfl-suspended", "phi-ml-suspended", "operations", "Operations", "Game suspended", "Preserve score, period, and clock while new picks are unavailable."),
  sports("nfl-rescheduled", "phi-ml-rescheduled", "operations", "Operations", "Rescheduled", "Show the new date and whether the pick carries over."),
  sports("nfl-postponed", "phi-ml-postponed", "operations", "Operations", "Postponed", "Keep active until an official schedule or settlement decision."),
  sports("nfl-settlement", "phi-ml-settlement-pending", "operations", "Operations", "Settlement pending", "The scoreboard is final while Portfolio remains active pending certification."),
  sports("nfl-correction", "phi-stat-correction", "operations", "Operations", "Stat corrected", "Explain the official correction and recalculated return."),
  sports("nfl-no-contest", "phi-ml-no-contest", "operations", "Operations", "No contest", "Void affected picks and return the stake."),
  sports("nfl-forfeit", "phi-ml-forfeit", "operations", "Operations", "Forfeit", "Settle from explicit market rules rather than an ordinary final."),
  sports("nfl-canceled", "phi-ml-canceled", "operations", "Operations", "Canceled", "Close the entry and identify the refund."),
];

const marketScenario = (domain: PortfolioDomain, id: string, fixture: string, groupLabel: string, choiceLabel: string, note: string, axes: PortfolioReviewScenario["axes"]): PortfolioReviewScenario => shipping({
  id, fixture, domain, groupLabel, choiceLabel, label: `${domain === "mentions" ? "Mentions" : domain === "culture" ? "Culture / general" : domain} · ${groupLabel} · ${choiceLabel}`,
  axes, parityGroups: [choiceLabel.toLowerCase().includes("won") || choiceLabel === "Resolved" ? "settled-win" : choiceLabel.toLowerCase().includes("lost") ? "settled-loss" : "market-entry"], note,
});

export const PORTFOLIO_MENTION_SCENARIOS: PortfolioReviewScenario[] = [
  marketScenario("mentions", "mentions-single-active", "nvidia-ai-mention-single", "Single selection", "Active", "Shipping single-entry anatomy with Multiplier, Amount, and Payout.", { family: "single", composition: "single", lifecycle: "active", pickCount: { min: 1, max: 1 } }),
  marketScenario("mentions", "mentions-scheduled", "ulta", "Multiple selections", "Scheduled", "Scheduled call and submitted Yes/No predictions.", { family: "multiple", composition: "multiple", lifecycle: "scheduled", pickCount: { min: 1, max: 9 } }),
  marketScenario("mentions", "mentions-live", "ulta-live", "Multiple selections", "Live", "Mentioned and listening facts remain distinct.", { family: "multiple", composition: "multiple", lifecycle: "live", pickCount: { min: 1, max: 9 } }),
  marketScenario("mentions", "mentions-closed", "ulta-closed", "Multiple selections", "Closed / pending", "The call ended while settlement remains pending.", { family: "multiple", composition: "multiple", lifecycle: "pending-resolution", pickCount: { min: 1, max: 9 } }),
  marketScenario("mentions", "mentions-won", "ulta-won", "Multiple selections", "Won", "Every prediction matches its factual phrase result.", { family: "multiple", composition: "multiple", lifecycle: "won", pickCount: { min: 1, max: 9 } }),
  marketScenario("mentions", "mentions-lost", "ulta-lost", "Multiple selections", "Lost", "At least one prediction disagrees with its phrase result.", { family: "multiple", composition: "multiple", lifecycle: "lost", pickCount: { min: 1, max: 9 } }),
  marketScenario("mentions", "mentions-partial-void", "ulta-partial-void", "Multiple selections", "One selection voided", "Void one uncertifiable prediction and recalculate the entry.", { family: "multiple", composition: "multiple", lifecycle: "partial-void", pickCount: { min: 1, max: 9 } }),
  marketScenario("mentions", "mentions-void", "ulta-void", "Multiple selections", "Full entry void", "Invalidate phrase facts, void all picks, and return the stake.", { family: "multiple", composition: "multiple", lifecycle: "voided", pickCount: { min: 1, max: 9 } }),
];

export const PORTFOLIO_CONTEST_SCENARIOS: PortfolioReviewScenario[] = [
  ["contest-scheduled-one", "roster-nfl-sched-1", "1 entry", "Scheduled", "one"],
  ["contest-live-one", "roster-nba-live-1", "1 entry", "Live", "one"],
  ["contest-resolved-one", "roster-nba-res-1", "1 entry", "Resolved", "one"],
  ["contest-scheduled-multi", "roster-nfl-sched-2", "Multiple entries", "Scheduled", "multiple"],
  ["contest-live-multi", "roster-nba-live-3", "Multiple entries", "Live", "multiple"],
  ["contest-resolved-multi", "roster-nba-res-2", "Multiple entries", "Resolved", "multiple"],
].map(([id, fixture, groupLabel, choiceLabel, entryCount]) => shipping({
  id, fixture, domain: "contests", archetype: "contest-entry", groupLabel, choiceLabel,
  label: `Contest · ${choiceLabel} · ${groupLabel}`, axes: { family: "contest", lifecycle: choiceLabel.toLowerCase(), entryCount: entryCount as "one" | "multiple" },
  parityGroups: entryCount === "multiple" ? ["contest-entry", "contest-multiple-entry"] : ["contest-entry"], note: "One Portfolio object preserves contest identity, roster, rank, prize context, and selected entry.",
}));

const CRYPTO_SHIPPING_FIXTURES: Partial<Record<`${"single-window" | "multi-window"}-${"active" | "settling" | "won" | "lost" | "voided"}`, string>> = {
  "single-window-active": "btc", "single-window-won": "won", "single-window-lost": "lost",
  "multi-window-active": "multi-parlay", "multi-window-won": "multi-parlay-won",
};

export const PORTFOLIO_CRYPTO_SCENARIOS: PortfolioReviewScenario[] = (["single-window", "multi-window"] as const).flatMap((composition) =>
  (["active", "settling", "won", "lost", "voided"] as const).map((lifecycle) => {
    const fixture = CRYPTO_SHIPPING_FIXTURES[`${composition}-${lifecycle}`];
    const scenario = { id: `crypto-${composition}-${lifecycle}`, fixture: fixture ?? `crypto-${composition}-${lifecycle}`, domain: "crypto" as const,
        groupLabel: composition === "single-window" ? "Single window" : "Multiple windows", choiceLabel: lifecycle[0].toUpperCase() + lifecycle.slice(1),
        label: `Crypto · ${composition === "single-window" ? "Single window" : "Multiple windows"} · ${lifecycle[0].toUpperCase()}${lifecycle.slice(1)}`,
        axes: { family: "crypto", composition, lifecycle }, parityGroups: [lifecycle === "settling" ? "pending-resolution" : `market-${lifecycle}`],
        note: lifecycle === "settling" ? "Freeze submitted directions while reference prices are verified." : lifecycle === "voided" ? "Return affected stake without styling the entry as lost." : "Preserve every asset direction and timed-window boundary.",
      lifecycle,
      composition,
    };
    return fixture ? shipping(scenario) : localAudit(scenario);
  }),
);

export const PORTFOLIO_CULTURE_SCENARIOS: PortfolioReviewScenario[] = [
  marketScenario("culture", "general-binary-no-active", "ai-launch-no-single", "Standalone Yes / No", "Open · No", "Selected No proposition with shared financial metrics.", { family: "general-binary", composition: "binary", lifecycle: "active" }),
  marketScenario("culture", "culture-binary-active", "culture-bieber-active", "Binary", "Open", "Preserve the Yes selection without inventing timing.", { family: "binary", composition: "binary", lifecycle: "active" }),
  marketScenario("culture", "culture-binary-resolved", "culture-bieber-won", "Binary", "Resolved", "Factual outcome and settled return.", { family: "binary", composition: "binary", lifecycle: "resolved" }),
  marketScenario("culture", "culture-awards-active", "culture-awards-active", "Multi-outcome", "Open", "Independent Yes/No selections remain attached to the event.", { family: "multi-outcome", composition: "multi-outcome", lifecycle: "active" }),
  marketScenario("culture", "culture-awards-resolved", "culture-awards-won", "Multi-outcome", "Resolved", "Every selected side is paired with its official result.", { family: "multi-outcome", composition: "multi-outcome", lifecycle: "resolved" }),
];

export const PORTFOLIO_STREAK_SCENARIOS: PortfolioReviewScenario[] = [
  ["streak-ready", "streak", "Active streak", "Ready", "active"],
  ["streak-voided", "streak-voided", "Active streak", "Voided pick", "active"],
  ["streak-pending", "streak-pending", "Active streak", "Pending pick", "active"],
  ["streak-completed", "streak-done", "Resolved streak", "Completed 25/25", "won"],
  ["streak-expired", "streak-expired", "Resolved streak", "Time expired", "expired"],
  ["streak-ended", "streak-ended", "Resolved streak", "Incorrect pick", "lost"],
].map(([id, fixture, groupLabel, choiceLabel, lifecycle]) => shipping({
  id, fixture, domain: "streaks", archetype: "streak-entry", groupLabel, choiceLabel,
  label: `Streaks · ${choiceLabel}`, axes: { family: groupLabel === "Active streak" ? "active" : "resolved", lifecycle },
  parityGroups: ["streak-entry", lifecycle === "active" ? "active-entry" : `streak-${lifecycle}`],
  note: lifecycle === "active" ? "Preserve progress, current pick, history, and the next valid action." : "Preserve the terminal reason, final progress, reward when applicable, and complete history.",
}));

export const PORTFOLIO_SCENARIOS: PortfolioReviewScenario[] = [
  ...PORTFOLIO_SPORTS_SCENARIOS,
  ...PORTFOLIO_MENTION_SCENARIOS,
  ...PORTFOLIO_CRYPTO_SCENARIOS,
  ...PORTFOLIO_CULTURE_SCENARIOS,
  ...PORTFOLIO_CONTEST_SCENARIOS,
  ...PORTFOLIO_STREAK_SCENARIOS,
];

export const PORTFOLIO_SCENARIOS_BY_DOMAIN: Record<PortfolioDomain, PortfolioReviewScenario[]> = {
  sports: PORTFOLIO_SPORTS_SCENARIOS,
  mentions: PORTFOLIO_MENTION_SCENARIOS,
  crypto: PORTFOLIO_CRYPTO_SCENARIOS,
  culture: PORTFOLIO_CULTURE_SCENARIOS,
  contests: PORTFOLIO_CONTEST_SCENARIOS,
  streaks: PORTFOLIO_STREAK_SCENARIOS,
};

export const PORTFOLIO_COVERAGE_FAMILIES = [
  { family: "Sports single", domain: "sports", coverage: "Pregame, live, won, lost, push, void", rule: "Use market-specific evidence; progress appears only when meaningful." },
  { family: "Sports operations", domain: "sports", coverage: "Delayed, suspended, rescheduled, postponed, canceled, pending, corrected, no contest, forfeit", rule: "Event and settlement state remain separate." },
  { family: "Sports combo", domain: "sports", coverage: "2–9 picks; live, won, lost, partial void, full refund", rule: "One entry owns all picks; voids reprice or refund." },
  { family: "Mentions", domain: "mentions", coverage: "Single/multiple; scheduled, live, closed, won, lost, partial/full void", rule: "Phrase facts remain separate from financial result." },
  { family: "Crypto", domain: "crypto", coverage: "Single/multi-window; active, settling, won, lost, voided", rule: "Directions remain attached to timed windows." },
  { family: "Culture", domain: "culture", coverage: "Standalone, binary, multi-outcome; open and resolved", rule: "Use factual Yes/No outcomes and omit unknown timing." },
  { family: "Contest", domain: "contests", coverage: "Scheduled, live, resolved; one/multiple entries", rule: "One Portfolio object owns its submitted entries." },
  { family: "Streaks", domain: "streaks", coverage: "Ready, voided, pending, completed, expired, incorrect", rule: "Preserve progress, history, terminal reason, reward, and next action." },
] as const;

export const PORTFOLIO_PARITY_CONTRACTS: Record<string, {
  archetype?: PortfolioReviewScenario["archetype"];
  requiredBlocks?: PortfolioContractBlock[];
  financialMeaning?: PortfolioReviewScenario["expectations"]["financialMeaning"];
}> = {
  "market-single-entry": { archetype: "market-entry", requiredBlocks: SHIPPING_BLOCKS },
  "market-multi-entry": { archetype: "market-entry", requiredBlocks: [...SHIPPING_BLOCKS, "pick-list"] },
  "market-entry": { archetype: "market-entry", requiredBlocks: SHIPPING_BLOCKS },
  "market-active": { archetype: "market-entry", financialMeaning: "potential-payout" },
  "market-won": { archetype: "market-entry", financialMeaning: "won" },
  "market-lost": { archetype: "market-entry", financialMeaning: "lost" },
  "market-voided": { archetype: "market-entry", financialMeaning: "refund" },
  "settled-win": { archetype: "market-entry", financialMeaning: "won" },
  "settled-loss": { archetype: "market-entry", financialMeaning: "lost" },
  "pending-resolution": { archetype: "market-entry", financialMeaning: "potential-payout" },
  "contest-entry": { archetype: "contest-entry", requiredBlocks: [...SHIPPING_BLOCKS, "contest-roster"], financialMeaning: "not-applicable" },
  "contest-multiple-entry": { archetype: "contest-entry", requiredBlocks: ["contest-entry-switcher"], financialMeaning: "not-applicable" },
  "streak-entry": { archetype: "streak-entry", requiredBlocks: [...SHIPPING_BLOCKS, "streak-progress", "streak-history"] },
  "active-entry": { archetype: "streak-entry", financialMeaning: "potential-payout" },
  "streak-won": { archetype: "streak-entry", financialMeaning: "won" },
  "streak-lost": { archetype: "streak-entry", financialMeaning: "not-applicable" },
  "streak-expired": { archetype: "streak-entry", financialMeaning: "not-applicable" },
};

export function validatePortfolioRegistry() {
  const errors: string[] = [];
  const ids = new Set<string>();
  for (const scenario of PORTFOLIO_SCENARIOS) {
    if (ids.has(scenario.id)) errors.push(`Duplicate scenario id: ${scenario.id}`);
    ids.add(scenario.id);
    if (!scenario.fixture) errors.push(`Missing fixture: ${scenario.id}`);
    if (!scenario.legacyStateIds.length) errors.push(`Missing conservation mapping: ${scenario.id}`);
    if (!scenario.parityGroups.length) errors.push(`Missing parity group: ${scenario.id}`);
    if (!scenario.expectations.requiredBlocks.length) errors.push(`Missing required blocks: ${scenario.id}`);
    if (!scenario.expectations.prohibitedBlocks.length) errors.push(`Missing prohibited blocks: ${scenario.id}`);
    for (const block of scenario.expectations.requiredBlocks) {
      if (scenario.expectations.prohibitedBlocks.includes(block)) errors.push(`Required/prohibited block collision: ${scenario.id} · ${block}`);
    }
    for (const group of scenario.parityGroups) {
      const contract = PORTFOLIO_PARITY_CONTRACTS[group];
      if (!contract) {
        errors.push(`Unknown parity group: ${scenario.id} · ${group}`);
        continue;
      }
      if (contract.archetype && contract.archetype !== scenario.archetype) errors.push(`Parity archetype drift: ${scenario.id} · ${group}`);
      if (contract.financialMeaning && contract.financialMeaning !== scenario.expectations.financialMeaning) errors.push(`Parity financial drift: ${scenario.id} · ${group}`);
      for (const block of contract.requiredBlocks ?? []) {
        if (!scenario.expectations.requiredBlocks.includes(block)) errors.push(`Parity block drift: ${scenario.id} · ${group} · ${block}`);
      }
    }
    if (!scenario.viewports.includes("desktop") || !scenario.viewports.includes("responsive") || !scenario.viewports.includes("mobile")) {
      errors.push(`Incomplete viewport coverage: ${scenario.id}`);
    }
    if (scenario.axes.pickCount && scenario.axes.pickCount.min < 1) errors.push(`Invalid zero-pick range: ${scenario.id}`);
    if (scenario.provenance === "local-audit" && !scenario.reviewKind) errors.push(`Unlabelled local audit: ${scenario.id}`);
  }
  for (const domain of Object.keys(PORTFOLIO_SCENARIOS_BY_DOMAIN) as PortfolioDomain[]) {
    if (!PORTFOLIO_SCENARIOS_BY_DOMAIN[domain].length) errors.push(`Empty domain: ${domain}`);
  }
  return errors;
}

export const PORTFOLIO_REGISTRY_ERRORS = validatePortfolioRegistry();
if (PORTFOLIO_REGISTRY_ERRORS.length) {
  throw new Error(`Invalid Portfolio registry:\n${PORTFOLIO_REGISTRY_ERRORS.join("\n")}`);
}
