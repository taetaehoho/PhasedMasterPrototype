export type PortfolioMentionComposition = "single" | "multiple";

export const PORTFOLIO_MENTION_SINGLE_ACTIVE_ID = "mentions-single-active";
export const PORTFOLIO_MENTION_SCHEDULED_ID = "mentions-scheduled";
export const PORTFOLIO_MENTION_PARTIAL_VOID_ID = "mentions-partial-void";
export const PORTFOLIO_MENTION_VOID_ID = "mentions-void";

export type PortfolioMentionControlState = {
  scenarioId: string;
  pickCount: number;
  composition: PortfolioMentionComposition;
};

export function normalizePortfolioMentionPickCount(requested: number) {
  if (!Number.isInteger(requested)) return 1;
  return Math.min(9, Math.max(1, requested));
}

export function portfolioMentionComposition(pickCount: number): PortfolioMentionComposition {
  return normalizePortfolioMentionPickCount(pickCount) === 1 ? "single" : "multiple";
}

export function normalizePortfolioMentionControlState(
  scenarioId: string,
  requestedPickCount: number,
): PortfolioMentionControlState {
  let pickCount = normalizePortfolioMentionPickCount(requestedPickCount);
  let normalizedScenarioId = scenarioId;

  // The standalone Nvidia fixture is authored as exactly one selection.
  if (normalizedScenarioId === PORTFOLIO_MENTION_SINGLE_ACTIVE_ID) pickCount = 1;

  // Scheduled is one customer-facing lifecycle backed by two shipping fixtures:
  // Nvidia for a single selection and Ulta for multiple selections.
  if (normalizedScenarioId === PORTFOLIO_MENTION_SCHEDULED_ID && pickCount === 1) {
    normalizedScenarioId = PORTFOLIO_MENTION_SINGLE_ACTIVE_ID;
  }

  // A one-pick entry cannot be partially voided: voiding its only pick voids
  // the whole entry. Keep the partial-void scenario available at 2–9 picks.
  if (normalizedScenarioId === PORTFOLIO_MENTION_PARTIAL_VOID_ID && pickCount === 1) {
    normalizedScenarioId = PORTFOLIO_MENTION_VOID_ID;
  }

  return {
    scenarioId: normalizedScenarioId,
    pickCount,
    composition: portfolioMentionComposition(pickCount),
  };
}

export function portfolioMentionScenarioIsCompatible(scenarioId: string, pickCount: number) {
  const normalizedCount = normalizePortfolioMentionPickCount(pickCount);
  if (scenarioId === PORTFOLIO_MENTION_SINGLE_ACTIVE_ID) return normalizedCount === 1;
  if (scenarioId === PORTFOLIO_MENTION_SCHEDULED_ID) return normalizedCount >= 2;
  if (scenarioId === PORTFOLIO_MENTION_PARTIAL_VOID_ID) return normalizedCount >= 2;
  return true;
}

export function changePortfolioMentionComposition({
  scenarioId,
  requestedPickCount,
  composition,
  lastMultiplePickCount = 2,
}: {
  scenarioId: string;
  requestedPickCount: number;
  composition: PortfolioMentionComposition;
  lastMultiplePickCount?: number;
}): PortfolioMentionControlState {
  if (composition === "single") {
    const nextScenarioId = scenarioId === PORTFOLIO_MENTION_SCHEDULED_ID
      ? PORTFOLIO_MENTION_SINGLE_ACTIVE_ID
      : scenarioId;
    return normalizePortfolioMentionControlState(nextScenarioId, 1);
  }

  const nextPickCount = requestedPickCount >= 2
    ? normalizePortfolioMentionPickCount(requestedPickCount)
    : Math.max(2, normalizePortfolioMentionPickCount(lastMultiplePickCount));
  const nextScenarioId = scenarioId === PORTFOLIO_MENTION_SINGLE_ACTIVE_ID
    ? PORTFOLIO_MENTION_SCHEDULED_ID
    : scenarioId;
  return normalizePortfolioMentionControlState(nextScenarioId, nextPickCount);
}
