import type {
  PortfolioContractBlock,
  PortfolioDomain,
  PortfolioLifecyclePhase,
  PortfolioLifecycleShapeRequirement,
  PortfolioResultCompletenessRow,
  PortfolioResultRequirement,
  PortfolioResultShapeRequirement,
  PortfolioReviewScenario,
  PortfolioTerminalResult,
} from "./model";

const CORE_BLOCKS: PortfolioContractBlock[] = ["identity", "status", "metrics"];
const SHIPPING_BLOCKS: PortfolioContractBlock[] = [...CORE_BLOCKS, "actions"];

function scenarioExpectations(scenario: Pick<PortfolioReviewScenario, "archetype" | "domain" | "axes" | "result">, includesShippingActions = true): PortfolioReviewScenario["expectations"] {
  const lifecycle = scenario.axes.lifecycle.toLowerCase();
  const isRefund = /void|push|cancel|no contest/.test(lifecycle);
  const explicitMarketResult = scenario.archetype === "market-entry" && scenario.result
    ? scenario.result === "voided" ? "refund" : scenario.result
    : undefined;
  const financialMeaning = scenario.archetype === "contest-entry"
    ? "not-applicable"
    : scenario.archetype === "streak-entry"
      ? /won|completed/.test(lifecycle)
        ? "won"
        : lifecycle === "active"
          ? "potential-payout"
          : "not-applicable"
    : explicitMarketResult ?? (/corrected.*won/.test(lifecycle)
      ? "won"
      : /corrected.*lost/.test(lifecycle)
        ? "lost"
        : /partial|one pick|corrected/.test(lifecycle)
      ? "recalculated"
    : isRefund
      ? "refund"
      : /lost|incorrect/.test(lifecycle)
        ? "lost"
        : /won|resolved|completed/.test(lifecycle)
          ? "won"
          : "potential-payout");
  const categoryBlocks: PortfolioContractBlock[] = scenario.archetype === "contest-entry"
    ? ["contest-roster", ...(scenario.axes.entryCount === "multiple" ? (["contest-entry-switcher"] as PortfolioContractBlock[]) : [])]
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
      ? ["phrase-evidence", "window-groups", "streak-history", ...(scenario.axes.entryCount === "one" ? (["contest-entry-switcher"] as PortfolioContractBlock[]) : [])]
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
  expectations: scenarioExpectations({ archetype: scenario.archetype ?? "market-entry", domain: scenario.domain, axes: scenario.axes, result: scenario.result }),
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
  expectations: scenarioExpectations({ archetype: scenario.archetype ?? "market-entry", domain: scenario.domain, axes: scenario.axes, result: scenario.result }, false),
  legacyStateIds: [scenario.id],
  viewports: ["desktop", "responsive", "mobile"],
  reviewKind: "local-crypto",
  ...scenario,
});

const SPORTS_CONSERVED_LIFECYCLES: Record<string, string> = {
  "sf-spread-pre": "nfl · pregame",
  "kc-spread-single": "nfl · live",
  "chiefs-spread-push": "nfl · push",
  "sf-total-under": "nfl · pregame",
  "kc-total-single": "nfl · live",
  "min-total-won": "nfl · won",
  "first-half-total-pre": "first-half total · pregame",
  "first-half-total-live": "first-half total · live",
  "first-half-total-won": "first-half total · won",
  "first-half-total-lost": "first-half total · lost",
  "phi-atd-pre": "anytime td · pregame",
  "cook-rush-under": "rushing yards · under",
  "kelce-rec-under": "receptions · lost",
  "kelce-receptions-void": "receptions · void",
  "sgp-recalc": "one pick voided",
  "sgp-kelce-void": "fully voided",
  "phi-ml-rescheduled": "rescheduled",
  "phi-ml-no-contest": "no contest",
  "phi-ml-canceled": "canceled",
  "phi-stat-correction": "stat corrected",
};

const sports = (id: string, fixture: string, family: string, groupLabel: string, choiceLabel: string, note: string): PortfolioReviewScenario => shipping({
  id, fixture, domain: "sports", groupLabel, choiceLabel, label: `Sports · ${groupLabel} · ${choiceLabel}`,
  axes: { family, market: family === "single" ? groupLabel : undefined, lifecycle: SPORTS_CONSERVED_LIFECYCLES[fixture] ?? choiceLabel.toLowerCase(), pickCount: family === "combo" ? { min: 2, max: 9 } : undefined },
  parityGroups: family === "combo" ? ["market-multi-entry"] : ["market-single-entry"], note,
});

export const PORTFOLIO_SPORTS_SCENARIOS: PortfolioReviewScenario[] = [
  sports("nfl-single-pregame", "phi-ml-pre", "single", "Moneyline", "Pregame", "Scheduled matchup, potential payout, full pick definition, and pregame timing."),
  sports("nfl-single-live", "chiefs-winner-single", "single", "Moneyline", "Live", "Live score and status with only market-relevant progress."),
  sports("nfl-single-won", "chiefs-winner-resolved", "single", "Moneyline", "Won", "Official result, settlement, and return."),
  sports("nfl-single-lost", "ravens-winner-lost", "single", "Moneyline", "Lost", "Settled loss anchored to the official final score."),
  sports("nfl-spread-pregame", "sf-spread-pre", "single", "Spread / puck line", "Pregame", "Scheduled line and matchup time without live progress."),
  sports("nfl-spread-live", "kc-spread-single", "single", "Spread / puck line", "Live", "Official score and selected line without a provisional win rail."),
  sports("nfl-spread-won", "eagles-spread-won", "single", "Spread / puck line", "Won", "Official final score, selected spread, winning margin, and return."),
  sports("nfl-spread-lost", "niners-spread-lost", "single", "Spread / puck line", "Lost", "Official final score and selected spread make the losing margin explicit."),
  sports("nfl-spread-correction-won", "phi-spread-correction-won", "single", "Spread / puck line", "Corrected to Won", "An official score correction changes the spread result from lost to won."),
  sports("nfl-spread-correction-lost", "phi-spread-correction-lost", "single", "Spread / puck line", "Corrected to Lost", "An official score correction changes the spread result from won to lost."),
  sports("nfl-single-push", "chiefs-spread-push", "single", "Spread / puck line", "Push", "Returned stake and an explanation of the final margin."),
  sports("nhl-single", "nhl-spread-single", "single", "Spread / puck line", "NHL · Pregame", "Shared entry contract with hockey-specific puck-line language."),
  sports("nfl-total-pregame", "sf-total-under", "single", "Full-game total", "Pregame", "Scheduled Over/Under side, line, matchup, and potential payout."),
  sports("nfl-total-live", "kc-total-single", "single", "Full-game total", "Live", "Numeric score progress while the result remains unsettled."),
  sports("nfl-total-won", "min-total-won", "single", "Full-game total", "Won", "Official final score, winning side, and return."),
  sports("nfl-total-lost", "sf-total-lost", "single", "Full-game total", "Lost", "Official final score and combined points make the losing total explicit."),
  sports("nfl-total-correction-won", "phi-total-correction-won", "single", "Full-game total", "Corrected to Won", "An official scoring correction moves the combined total over the selected line."),
  sports("nfl-total-correction-lost", "phi-total-correction-lost", "single", "Full-game total", "Corrected to Lost", "An official scoring correction moves the combined total below the selected line."),
  sports("nba-single", "nba-total-single", "single", "Full-game total", "NBA · Pregame", "Shared entry contract with basketball scoring and period context."),
  sports("nfl-game-prop-pregame", "first-half-total-pre", "single", "Game props", "Pregame", "Event-level prop that settles from first-half evidence."),
  sports("nfl-game-prop-live", "first-half-total-live", "single", "Game props", "Live", "First-half score and clock show live progress without using full-game evidence."),
  sports("nfl-game-prop-won", "first-half-total-won", "single", "Game props", "Won", "The halftime score proves the event-level prop won and shows the return."),
  sports("nfl-game-prop-lost", "first-half-total-lost", "single", "Game props", "Lost", "The halftime score proves the event-level prop lost without a zero-return column."),
  sports("nfl-game-prop-correction-won", "phi-game-prop-correction-won", "single", "Game props", "Corrected to Won", "A corrected halftime score changes the event-level prop from lost to won."),
  sports("nfl-game-prop-correction-lost", "phi-game-prop-correction-lost", "single", "Game props", "Corrected to Lost", "A corrected halftime score changes the event-level prop from won to lost."),
  sports("nfl-prop-pregame", "phi-atd-pre", "single", "Player props", "Pregame", "Scheduled player, matchup, and payout without progress."),
  sports("nfl-prop-live-atd", "kelce-atd-single", "single", "Player props", "Anytime TD · Live", "Remains live until the player scores or the market can no longer win."),
  sports("nfl-prop-live-passing", "mahomes-passing-single", "single", "Player props", "Passing yards · Live", "Countable progress toward the selected threshold."),
  sports("nfl-prop-live-under", "cook-rush-under", "single", "Player props", "Live", "An Under remains active only while its result can change."),
  sports("nfl-prop-lost", "kelce-rec-under", "single", "Player props", "Lost", "An Under that crossed its line settles as lost."),
  sports("nfl-prop-won", "brown-atd-won", "single", "Player props", "Anytime TD · Won", "The recorded touchdown proves the selected player prop won and shows the return."),
  sports("nfl-prop-correction-won", "phi-prop-correction-won", "single", "Player props", "Corrected to Won", "An official player-stat correction changes the selected prop from lost to won."),
  sports("nfl-single-void", "kelce-receptions-void", "single", "Player props", "Void", "Returned stake and an explicit void reason."),
  sports("nfl-combo-pregame", "sgp-phi-sf-pre", "combo", "Combo", "Pregame", "Supplemental Phase 0 regression fixture with an authored composition; it does not redefine the Phase 6 live-combo count control."),
  sports("nfl-combo-live", "sgp-kc-buf", "combo", "Combo", "Live", "One combined entry with every pick and individual live state."),
  sports("nfl-combo-won", "sgp-buf-kc-won", "combo", "Combo", "Won", "All legs resolve together and the combined return leads."),
  sports("nfl-combo-lost", "sgp-cross-lost", "combo", "Combo", "Lost", "Hit and miss outcomes make the losing leg unambiguous."),
  sports("nfl-combo-recalc", "sgp-recalc", "combo", "Combo", "1 pick voided", "Remove the voided leg and explain the recalculated payout."),
  sports("nfl-combo-refund", "sgp-kelce-void", "combo", "Combo", "Refunded", "Return the full stake when no valid legs remain."),
  sports("nfl-delayed", "phi-ml-delayed", "operations", "Operations", "Delayed", "The entry remains active while timing is communicated."),
  sports("nfl-suspended", "phi-ml-suspended", "operations", "Operations", "Game suspended", "Preserve score, period, and clock while new picks are unavailable."),
  sports("nfl-rescheduled", "phi-ml-rescheduled", "operations", "Operations", "Rescheduled • carries", "Show the new date and whether the pick carries over."),
  sports("nfl-postponed", "phi-ml-postponed", "operations", "Operations", "Postponed", "Keep active until an official schedule or settlement decision."),
  sports("nfl-settlement", "phi-ml-settlement-pending", "operations", "Operations", "Settlement pending", "The scoreboard is final while Portfolio remains active pending certification."),
  sports("nfl-correction", "phi-stat-correction", "operations", "Operations", "Corrected to Lost", "Explain the official correction and recalculated return."),
  sports("nfl-no-contest", "phi-ml-no-contest", "operations", "Operations", "No contest • refunded", "Void affected picks and return the stake."),
  sports("nfl-canceled", "phi-ml-canceled", "operations", "Operations", "Canceled • refunded", "Close the entry and identify the refund."),
];

const marketScenario = (domain: PortfolioDomain, id: string, fixture: string, groupLabel: string, choiceLabel: string, note: string, axes: PortfolioReviewScenario["axes"], result?: PortfolioTerminalResult): PortfolioReviewScenario => shipping({
  id, fixture, domain, groupLabel, choiceLabel, label: `${domain === "mentions" ? "Mentions" : domain === "culture" ? "Culture / general" : domain} · ${groupLabel} · ${choiceLabel}`,
  axes, result, parityGroups: [result === "won" ? "settled-win" : result === "lost" ? "settled-loss" : result === "voided" ? "market-voided" : choiceLabel.toLowerCase().includes("won") || choiceLabel === "Resolved" ? "settled-win" : choiceLabel.toLowerCase().includes("lost") ? "settled-loss" : "market-entry"], note,
});

export const PORTFOLIO_MENTION_SCENARIOS: PortfolioReviewScenario[] = [
  marketScenario("mentions", "mentions-single-active", "nvidia-ai-mention-single", "Single selection", "Scheduled", "Scheduled call with one submitted Yes/No prediction.", { family: "single", composition: "single", lifecycle: "active", pickCount: { min: 1, max: 1 } }),
  marketScenario("mentions", "mentions-scheduled", "ulta", "Multiple selections", "Scheduled", "Scheduled call with multiple submitted Yes/No predictions.", { family: "multiple", composition: "multiple", lifecycle: "scheduled", pickCount: { min: 1, max: 9 } }),
  marketScenario("mentions", "mentions-live", "ulta-live", "Multiple selections", "Live", "Confirmed Mentioned facts remain distinct from unresolved phrases.", { family: "multiple", composition: "multiple", lifecycle: "live", pickCount: { min: 1, max: 9 } }),
  marketScenario("mentions", "mentions-closed", "ulta-closed", "Multiple selections", "Closed / pending", "The call ended while settlement remains pending.", { family: "multiple", composition: "multiple", lifecycle: "pending-resolution", pickCount: { min: 1, max: 9 } }),
  marketScenario("mentions", "mentions-won", "ulta-won", "Multiple selections", "Won", "Every prediction matches its factual phrase result.", { family: "multiple", composition: "multiple", lifecycle: "won", pickCount: { min: 1, max: 9 } }),
  marketScenario("mentions", "mentions-lost", "ulta-lost", "Multiple selections", "Lost", "At least one prediction disagrees with its phrase result.", { family: "multiple", composition: "multiple", lifecycle: "lost", pickCount: { min: 1, max: 9 } }),
  marketScenario("mentions", "mentions-partial-void", "ulta-partial-void", "Multiple selections", "One selection voided", "Void one uncertifiable prediction and recalculate the entry.", { family: "multiple", composition: "multiple", lifecycle: "partial-void", pickCount: { min: 1, max: 9 } }),
  marketScenario("mentions", "mentions-void", "ulta-void", "Multiple selections", "Full entry void", "Invalidate phrase facts, void all picks, and return the stake.", { family: "multiple", composition: "multiple", lifecycle: "voided", pickCount: { min: 1, max: 9 } }),
];

export const PORTFOLIO_CONTEST_SCENARIOS: PortfolioReviewScenario[] = ([
  ["contest-scheduled-one", "roster-nfl-sched-1", "1 entry", "Scheduled", "one", "scheduled", undefined],
  ["contest-live-one", "roster-nba-live-1", "1 entry", "Live", "one", "live", undefined],
  ["contest-resolved-one", "roster-nba-res-1", "1 entry", "Won", "one", "resolved", "won"],
  ["contest-lost-one", "roster-nba-res-lost-1", "1 entry", "Out of money", "one", "resolved", "lost"],
  ["contest-scheduled-multi", "roster-nfl-sched-2", "Multiple entries", "Scheduled", "multiple", "scheduled", undefined],
  ["contest-live-multi", "roster-nba-live-3", "Multiple entries", "Live", "multiple", "live", undefined],
  ["contest-resolved-multi", "roster-nba-res-2", "Multiple entries", "Out of money", "multiple", "resolved", "lost"],
  ["contest-won-multi", "roster-nba-res-won-2", "Multiple entries", "Won", "multiple", "resolved", "won"],
] as const).map(([id, fixture, groupLabel, choiceLabel, entryCount, lifecycle, result]) => shipping({
  id, fixture, domain: "contests", archetype: "contest-entry", groupLabel, choiceLabel, result: result as PortfolioTerminalResult | undefined,
  label: `Contest · ${choiceLabel} · ${groupLabel}`, axes: { family: "contest", lifecycle, entryCount: entryCount as "one" | "multiple" },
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
  marketScenario("culture", "general-binary-no-won", "ai-launch-no-won", "Standalone Yes / No", "Won · No", "The selected No proposition is paired with the factual outcome and settled return.", { family: "general-binary", composition: "binary", lifecycle: "resolved" }, "won"),
  marketScenario("culture", "general-binary-no-lost", "ai-launch-no-lost", "Standalone Yes / No", "Lost · No", "The selected No proposition is paired with the contrary factual outcome and settled loss.", { family: "general-binary", composition: "binary", lifecycle: "resolved" }, "lost"),
  marketScenario("culture", "general-binary-no-void", "ai-launch-no-void", "Standalone Yes / No", "Void / refunded · No", "The selected No proposition is voided and the stake is refunded.", { family: "general-binary", composition: "binary", lifecycle: "voided" }, "voided"),
  marketScenario("culture", "culture-binary-active", "culture-bieber-active", "Binary", "Open", "Preserve the Yes selection without inventing timing.", { family: "binary", composition: "binary", lifecycle: "active" }),
  marketScenario("culture", "culture-binary-resolved", "culture-bieber-won", "Binary", "Won", "Factual outcome and settled return.", { family: "binary", composition: "binary", lifecycle: "resolved" }, "won"),
  marketScenario("culture", "culture-binary-lost", "culture-bieber-lost", "Binary", "Lost", "Factual outcome and settled loss remain explicit.", { family: "binary", composition: "binary", lifecycle: "resolved" }, "lost"),
  marketScenario("culture", "culture-binary-void", "culture-bieber-void", "Binary", "Void / refunded", "No factual outcome is declared; the selection is voided and the stake is refunded.", { family: "binary", composition: "binary", lifecycle: "voided" }, "voided"),
  marketScenario("culture", "culture-awards-active", "culture-awards-active", "Multi-outcome", "Open", "Independent Yes/No selections remain attached to the event.", { family: "multi-outcome", composition: "multi-outcome", lifecycle: "active" }),
  marketScenario("culture", "culture-awards-resolved", "culture-awards-won", "Multi-outcome", "Won", "Every selected side is paired with its official result.", { family: "multi-outcome", composition: "multi-outcome", lifecycle: "resolved" }, "won"),
  marketScenario("culture", "culture-awards-lost", "culture-awards-lost", "Multi-outcome", "Lost", "Every selected side is paired with its official result and settled loss.", { family: "multi-outcome", composition: "multi-outcome", lifecycle: "resolved" }, "lost"),
  marketScenario("culture", "culture-awards-partial-void", "culture-awards-partial-void", "Multi-outcome", "Won · one selection voided", "One selection is voided while the remaining valid selections settle the entry.", { family: "multi-outcome", composition: "multi-outcome", lifecycle: "resolved" }, "won"),
  marketScenario("culture", "culture-awards-void", "culture-awards-void", "Multi-outcome", "Full entry void", "No official results are declared; every selection is voided and the full stake is refunded.", { family: "multi-outcome", composition: "multi-outcome", lifecycle: "voided" }, "voided"),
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

const PORTFOLIO_DOMAIN_LABELS: Record<PortfolioDomain, string> = {
  sports: "Sports",
  mentions: "Mentions",
  crypto: "Crypto",
  culture: "Culture / general",
  contests: "Contests",
  streaks: "Streaks",
};

export const PORTFOLIO_RESULT_REQUIREMENTS: Record<PortfolioDomain, Record<PortfolioTerminalResult, PortfolioResultRequirement>> = {
  sports: { won: "required", lost: "required", voided: "required" },
  mentions: { won: "required", lost: "required", voided: "required" },
  crypto: { won: "required", lost: "required", voided: "required" },
  culture: { won: "required", lost: "required", voided: "required" },
  contests: { won: "required", lost: "required", voided: "decision-required" },
  streaks: { won: "required", lost: "required", voided: "not-applicable" },
};

export const PORTFOLIO_RESULT_SHAPE_REQUIREMENTS: PortfolioResultShapeRequirement[] = [
  { domain: "sports", label: "Moneyline", axes: { family: "single", market: "Moneyline" }, requiredResults: ["won", "lost"] },
  { domain: "sports", label: "Spread / puck line", axes: { family: "single", market: "Spread / puck line" }, requiredResults: ["won", "lost"] },
  { domain: "sports", label: "Full-game total", axes: { family: "single", market: "Full-game total" }, requiredResults: ["won", "lost"] },
  { domain: "sports", label: "Game props", axes: { family: "single", market: "Game props" }, requiredResults: ["won", "lost"] },
  { domain: "sports", label: "Player props", axes: { family: "single", market: "Player props" }, requiredResults: ["won", "lost"] },
  { domain: "sports", label: "Combo", axes: { family: "combo" }, requiredResults: ["won", "lost", "voided"] },
  // The terminal Mentions fixtures are count-parameterized from one through nine
  // submitted picks. Requiring the multiple family here therefore covers both
  // the one-pick and multi-pick presentations without inventing duplicate IDs.
  { domain: "mentions", label: "1–9 selections", axes: { family: "multiple" }, requiredResults: ["won", "lost", "voided"] },
  { domain: "crypto", label: "Single window", axes: { composition: "single-window" }, requiredResults: ["won", "lost", "voided"] },
  { domain: "crypto", label: "Multiple windows", axes: { composition: "multi-window" }, requiredResults: ["won", "lost", "voided"] },
  { domain: "culture", label: "Standalone Yes / No", axes: { family: "general-binary" }, requiredResults: ["won", "lost", "voided"] },
  { domain: "culture", label: "Binary", axes: { family: "binary" }, requiredResults: ["won", "lost", "voided"] },
  { domain: "culture", label: "Multi-outcome", axes: { family: "multi-outcome" }, requiredResults: ["won", "lost", "voided"] },
  { domain: "contests", label: "1 entry", axes: { entryCount: "one" }, requiredResults: ["won", "lost"] },
  { domain: "contests", label: "Multiple entries", axes: { entryCount: "multiple" }, requiredResults: ["won", "lost"] },
  { domain: "streaks", label: "Resolved streak", axes: { family: "resolved" }, requiredResults: ["won", "lost"] },
];

export const PORTFOLIO_LIFECYCLE_SHAPE_REQUIREMENTS: PortfolioLifecycleShapeRequirement[] = [
  ...["Moneyline", "Spread / puck line", "Full-game total", "Game props", "Player props"].map((market) => ({
    domain: "sports" as const,
    label: market,
    axes: { family: "single", market },
    requiredLifecycles: ["pregame", "live"] as PortfolioLifecyclePhase[],
  })),
  { domain: "sports", label: "Combo", axes: { family: "combo" }, requiredLifecycles: ["pregame", "live"] },
];

const PORTFOLIO_RESULT_NOTES: Partial<Record<PortfolioDomain, Partial<Record<PortfolioTerminalResult, string>>>> = {
  contests: { voided: "Product decision: define contest cancellation and refund treatment before adding a state." },
  streaks: { voided: "Entry-level void is not applicable; a voided pick keeps the streak active." },
};

function portfolioScenarioResult(scenario: PortfolioReviewScenario): PortfolioTerminalResult | undefined {
  if (scenario.result) return scenario.result;
  const lifecycle = scenario.axes.lifecycle.trim().toLowerCase();
  if (lifecycle === "resolved") return undefined;
  if (/\bwon\b|completed/.test(lifecycle)) return "won";
  if (/\blost\b|incorrect/.test(lifecycle)) return "lost";
  if (scenario.expectations.financialMeaning === "refund") return "voided";
  return undefined;
}

function portfolioResultLabelMatches(result: PortfolioTerminalResult, label: string) {
  const normalized = label.trim().toLowerCase();
  if (result === "won") return /\bwon\b/.test(normalized);
  if (result === "lost") return /\blost\b|out of money/.test(normalized);
  return /\bvoid|refund|returned/.test(normalized);
}

function portfolioLifecyclePhase(scenario: PortfolioReviewScenario): PortfolioLifecyclePhase | undefined {
  const lifecycle = scenario.axes.lifecycle.trim().toLowerCase();
  if (/\bpregame\b/.test(lifecycle)) return "pregame";
  if (/\blive\b/.test(lifecycle)) return "live";
  return undefined;
}

export function validatePortfolioLifecycleCompleteness(scenarios: readonly PortfolioReviewScenario[] = PORTFOLIO_SCENARIOS) {
  const errors: string[] = [];
  for (const requirement of PORTFOLIO_LIFECYCLE_SHAPE_REQUIREMENTS) {
    const shapeScenarios = scenarios.filter((scenario) => scenario.domain === requirement.domain && !scenario.axes.lifecycle.toLowerCase().includes("corrected") && Object.entries(requirement.axes).every(([axis, value]) => scenario.axes[axis as keyof typeof requirement.axes] === value));
    for (const lifecycle of requirement.requiredLifecycles) {
      if (!shapeScenarios.some((scenario) => portfolioLifecyclePhase(scenario) === lifecycle)) {
        errors.push(`Missing required Portfolio lifecycle: ${requirement.domain} · ${requirement.label} · ${lifecycle}`);
      }
    }
  }
  return errors;
}

export const PORTFOLIO_RESULT_COMPLETENESS_MATRIX: PortfolioResultCompletenessRow[] = (Object.keys(PORTFOLIO_SCENARIOS_BY_DOMAIN) as PortfolioDomain[]).map((domain) => {
  const scenarios = PORTFOLIO_SCENARIOS_BY_DOMAIN[domain];
  const results = Object.fromEntries((["won", "lost", "voided"] as PortfolioTerminalResult[]).map((result) => {
    const requirement = PORTFOLIO_RESULT_REQUIREMENTS[domain][result];
    const scenarioIds = scenarios.filter((scenario) => portfolioScenarioResult(scenario) === result).map((scenario) => scenario.id);
    const status = requirement === "required"
      ? scenarioIds.length ? "covered" : "missing"
      : requirement;
    return [result, { requirement, status, scenarioIds, note: PORTFOLIO_RESULT_NOTES[domain]?.[result] }];
  })) as PortfolioResultCompletenessRow["results"];
  return { domain, label: PORTFOLIO_DOMAIN_LABELS[domain], results };
});

export const PORTFOLIO_COVERAGE_FAMILIES = [
  { family: "Sports single", domain: "sports", coverage: "Pregame, live, won, lost, push, void", rule: "Use market-specific evidence; progress appears only when meaningful." },
  { family: "Sports operations", domain: "sports", coverage: "Delayed, suspended, rescheduled, postponed, canceled, pending, corrected, no contest", rule: "Event and settlement state remain separate." },
  { family: "Sports combo", domain: "sports", coverage: "Phase 6 Live exposes 2–9 picks; other fixtures retain authored composition", rule: "One entry owns all picks; voids reprice or refund." },
  { family: "Mentions", domain: "mentions", coverage: "Single/multiple; scheduled, live, closed, won, lost, partial/full void", rule: "Phrase facts remain separate from financial result." },
  { family: "Crypto", domain: "crypto", coverage: "Single/multi-window; active, settling, won, lost, voided", rule: "Directions remain attached to timed windows." },
  { family: "Culture", domain: "culture", coverage: "Standalone, binary, multi-outcome; open, won, lost", rule: "Use factual Yes/No outcomes and omit unknown timing." },
  { family: "Contest", domain: "contests", coverage: "Scheduled, live, won, out of money; one/multiple entries", rule: "One Portfolio object owns its submitted entries." },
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

export function validatePortfolioResultCompleteness(scenarios: readonly PortfolioReviewScenario[] = PORTFOLIO_SCENARIOS) {
  const errors: string[] = [];
  for (const requirement of PORTFOLIO_RESULT_SHAPE_REQUIREMENTS) {
    const shapeScenarios = scenarios.filter((scenario) => scenario.domain === requirement.domain && !scenario.axes.lifecycle.toLowerCase().includes("corrected") && Object.entries(requirement.axes).every(([axis, value]) => scenario.axes[axis as keyof typeof requirement.axes] === value));
    for (const result of requirement.requiredResults) {
      if (!shapeScenarios.some((scenario) => portfolioScenarioResult(scenario) === result)) {
        errors.push(`Missing required Portfolio result: ${requirement.domain} · ${requirement.label} · ${result}`);
      }
    }
  }
  for (const scenario of scenarios) {
    const lifecycle = scenario.axes.lifecycle.trim().toLowerCase();
    const result = portfolioScenarioResult(scenario);
    if (lifecycle === "resolved") {
      if (!scenario.result) errors.push(`Generic resolved lifecycle needs explicit result metadata: ${scenario.id}`);
      if (scenario.choiceLabel.trim().toLowerCase() === "resolved") errors.push(`Generic resolved lifecycle needs a customer result label: ${scenario.id}`);
    }
    if (scenario.result && !portfolioResultLabelMatches(scenario.result, scenario.choiceLabel)) {
      errors.push(`Portfolio result label drift: ${scenario.id} · ${scenario.result} · ${scenario.choiceLabel}`);
    }
    if (scenario.archetype === "market-entry" && result) {
      const expectedFinancialMeaning = result === "voided" ? "refund" : result;
      if (scenario.expectations.financialMeaning !== expectedFinancialMeaning) {
        errors.push(`Rendered financial result drift: ${scenario.id} · ${result} · ${scenario.expectations.financialMeaning}`);
      }
    }
  }
  return errors;
}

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
    if (!scenario.viewports?.includes("desktop") || !scenario.viewports.includes("responsive") || !scenario.viewports.includes("mobile")) {
      errors.push(`Incomplete viewport coverage: ${scenario.id}`);
    }
    if (scenario.axes.pickCount && scenario.axes.pickCount.min < 1) errors.push(`Invalid zero-pick range: ${scenario.id}`);
    if (scenario.provenance === "local-audit" && !scenario.reviewKind) errors.push(`Unlabelled local audit: ${scenario.id}`);
  }
  for (const domain of Object.keys(PORTFOLIO_SCENARIOS_BY_DOMAIN) as PortfolioDomain[]) {
    if (!PORTFOLIO_SCENARIOS_BY_DOMAIN[domain].length) errors.push(`Empty domain: ${domain}`);
  }
  errors.push(...validatePortfolioLifecycleCompleteness());
  errors.push(...validatePortfolioResultCompleteness());
  return errors;
}

export const PORTFOLIO_REGISTRY_ERRORS = validatePortfolioRegistry();
if (PORTFOLIO_REGISTRY_ERRORS.length) {
  throw new Error(`Invalid Portfolio registry:\n${PORTFOLIO_REGISTRY_ERRORS.join("\n")}`);
}
