export type PortfolioShippingTemplateClassification =
  | "count-variant"
  | "phase-gated"
  | "shared-partial"
  | "decision-required-gap";

export type PortfolioShippingTemplateReachability =
  | "literal-data-panel"
  | "literal-open-panel"
  | "template-only";

export type PortfolioShippingTemplateException = {
  key: string;
  classification: PortfolioShippingTemplateClassification;
  reachability: PortfolioShippingTemplateReachability;
  relatedScenarioId?: string;
  minimumPhase?: number;
  mechanic?: "roster" | "daily-mentions" | "btc-closest-price" | "tweet-wars" | "outcast";
  rationale: string;
};

/*
 * Reverse-closure inventory for detail templates that intentionally do not map
 * one-to-one to a shipping Portfolio registry record. This list is descriptive,
 * not an alternate scenario registry: adding an item here does not make it a
 * documented scenario or approve a product decision.
 */
export const PORTFOLIO_SHIPPING_TEMPLATE_EXCEPTIONS = [
  {
    key: "sgp-kc-buf-9",
    classification: "count-variant",
    reachability: "literal-data-panel",
    relatedScenarioId: "nfl-combo-live",
    rationale: "Authored nine-pick source for the registered 2–9-pick live Sports combo.",
  },
  {
    key: "sgp-kc-buf-8",
    classification: "count-variant",
    reachability: "literal-data-panel",
    relatedScenarioId: "nfl-combo-live",
    rationale: "Authored eight-pick presentation of the registered 2–9-pick live Sports combo.",
  },
  {
    key: "sgp-bos-okc-won",
    classification: "phase-gated",
    reachability: "literal-data-panel",
    minimumPhase: 15,
    rationale: "Later NBA Portfolio fixture gated to Phase 15; it is not Phase 0 registry scope.",
  },

  {
    key: "roster-x-live-1",
    classification: "shared-partial",
    reachability: "literal-data-panel",
    relatedScenarioId: "contest-live-one",
    mechanic: "roster",
    rationale: "Category-specific X roster content for an already registered one-entry/live contract cell.",
  },
  {
    key: "roster-x-live-2",
    classification: "shared-partial",
    reachability: "literal-data-panel",
    relatedScenarioId: "contest-live-multi",
    mechanic: "roster",
    rationale: "Category-specific X roster content for an already registered multiple-entry/live contract cell.",
  },
  {
    key: "roster-x-res-1",
    classification: "shared-partial",
    reachability: "literal-open-panel",
    relatedScenarioId: "contest-lost-one",
    mechanic: "roster",
    rationale: "Category-specific X roster content for an already registered one-entry/lost contract cell.",
  },
  {
    key: "roster-x-res-2",
    classification: "shared-partial",
    reachability: "literal-open-panel",
    relatedScenarioId: "contest-won-multi",
    mechanic: "roster",
    rationale: "Category-specific X roster content for an already registered multiple-entry/won contract cell.",
  },
  {
    key: "roster-nfl-res-1",
    classification: "shared-partial",
    reachability: "literal-open-panel",
    relatedScenarioId: "contest-resolved-one",
    mechanic: "roster",
    rationale: "Category-specific NFL roster content for an already registered one-entry/won contract cell.",
  },
  {
    key: "roster-nfl-res-2",
    classification: "shared-partial",
    reachability: "literal-open-panel",
    relatedScenarioId: "contest-resolved-multi",
    mechanic: "roster",
    rationale: "Category-specific NFL roster content for an already registered multiple-entry/lost contract cell.",
  },
  {
    key: "roster-golf-sched-1",
    classification: "shared-partial",
    reachability: "literal-data-panel",
    relatedScenarioId: "contest-scheduled-one",
    mechanic: "roster",
    rationale: "Category-specific Golf roster content for an already registered one-entry/scheduled contract cell.",
  },
  {
    key: "roster-golf-sched-3",
    classification: "shared-partial",
    reachability: "literal-data-panel",
    relatedScenarioId: "contest-scheduled-multi",
    mechanic: "roster",
    rationale: "Category-specific Golf roster content for an already registered multiple-entry/scheduled contract cell.",
  },
  {
    key: "roster-golf-res-1",
    classification: "shared-partial",
    reachability: "literal-open-panel",
    relatedScenarioId: "contest-lost-one",
    mechanic: "roster",
    rationale: "Category-specific Golf roster content for an already registered one-entry/lost contract cell.",
  },
  {
    key: "roster-golf-res-3",
    classification: "shared-partial",
    reachability: "literal-open-panel",
    relatedScenarioId: "contest-won-multi",
    mechanic: "roster",
    rationale: "Category-specific Golf roster content for an already registered multiple-entry/won contract cell.",
  },

  {
    key: "nba-live",
    classification: "decision-required-gap",
    reachability: "literal-data-panel",
    mechanic: "daily-mentions",
    rationale: "Distinct live ranked-contest mechanic; the generic roster contract cannot document its phrase evidence safely.",
  },
  {
    key: "nba-sched",
    classification: "decision-required-gap",
    reachability: "literal-data-panel",
    mechanic: "daily-mentions",
    rationale: "Distinct scheduled ranked-contest mechanic; the generic roster contract cannot document its phrase evidence safely.",
  },
  {
    key: "contest",
    classification: "decision-required-gap",
    reachability: "literal-open-panel",
    mechanic: "daily-mentions",
    rationale: "Distinct out-of-money Daily Mention result requiring a mechanic-specific contract.",
  },
  {
    key: "contest-result",
    classification: "decision-required-gap",
    reachability: "literal-open-panel",
    mechanic: "daily-mentions",
    rationale: "Distinct winning Daily Mention result requiring a mechanic-specific contract.",
  },
  {
    key: "btc-guess-sched",
    classification: "decision-required-gap",
    reachability: "literal-data-panel",
    mechanic: "btc-closest-price",
    rationale: "Free closest-price contest needs position, prize-pool, and timing semantics outside the current generic contract.",
  },
  {
    key: "btc-guess",
    classification: "decision-required-gap",
    reachability: "literal-open-panel",
    mechanic: "btc-closest-price",
    rationale: "Resolved closest-price grading needs mechanic-specific position and prize semantics.",
  },
  {
    key: "xpers-sched",
    classification: "decision-required-gap",
    reachability: "literal-data-panel",
    mechanic: "tweet-wars",
    rationale: "Scheduled matchup predictions need a Tweet-wars evidence contract rather than a roster alias.",
  },
  {
    key: "x-personality-live",
    classification: "decision-required-gap",
    reachability: "template-only",
    mechanic: "tweet-wars",
    rationale: "A complete live detail exists without a shipping card hook; wiring and taxonomy require an explicit decision.",
  },
  {
    key: "x-personality",
    classification: "decision-required-gap",
    reachability: "literal-open-panel",
    mechanic: "tweet-wars",
    rationale: "Resolved matchup counts and tiebreaker evidence require a Tweet-wars-specific contract.",
  },
  {
    key: "outcast-sched-1",
    classification: "decision-required-gap",
    reachability: "literal-data-panel",
    mechanic: "outcast",
    rationale: "One-entry Outcast risk and payout semantics are not represented by the generic contest contract.",
  },
  {
    key: "outcast-sched-3",
    classification: "decision-required-gap",
    reachability: "literal-data-panel",
    mechanic: "outcast",
    rationale: "Three-entry Outcast risk and aggregate financial semantics require an explicit model decision.",
  },
  {
    key: "outcast-1",
    classification: "decision-required-gap",
    reachability: "literal-open-panel",
    mechanic: "outcast",
    rationale: "Three safe resolved entries require Outcast-specific aggregate and per-entry financial semantics.",
  },
  {
    key: "outcast-2",
    classification: "decision-required-gap",
    reachability: "literal-open-panel",
    mechanic: "outcast",
    rationale: "A mixed safe/outcast result requires Outcast-specific aggregate net semantics.",
  },
  {
    key: "outcast-3",
    classification: "decision-required-gap",
    reachability: "literal-open-panel",
    mechanic: "outcast",
    rationale: "One safe terminal entry requires Outcast-specific payout semantics.",
  },
  {
    key: "outcast-4",
    classification: "decision-required-gap",
    reachability: "literal-open-panel",
    mechanic: "outcast",
    rationale: "One terminal outcast entry requires Outcast-specific loss semantics.",
  },
] as const satisfies readonly PortfolioShippingTemplateException[];
