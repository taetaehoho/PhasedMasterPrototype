import type {
  CanonicalEntryQuery,
  CryptoScenarioRoute,
  EntryComparisonGroup,
  EntryDomain,
  EntryIntent,
  EntryRegistryValidation,
  EntryScenarioDefinition,
  EntryScenarioRoute,
  EntrySurface,
  FinancialMode,
  SurfaceExpectation,
} from "./model";

export const ENTRY_DOMAINS: EntryDomain[] = ["sports", "mentions", "crypto", "culture"];
export const ENTRY_SURFACES: EntrySurface[] = ["desktop", "mobile"];
export const ENTRY_COUNT_EQUIVALENCE_CLASSES = ["none", "1", "4", "9", "12"] as const;

export const ENTRY_MARKET_SHAPES = {
  sports: ["moneyline", "spread", "total-over", "total-under", "game-prop", "player-prop", "combo"],
  mentions: ["single-yes", "single-no", "combo"],
  crypto: ["single-single", "single-multiple", "multi-single", "multi-multiple"],
  culture: ["binary", "multi-outcome"],
} as const;

export const ENTRY_LEGACY_QUERY_KEYS = [
  "entriesDomain", "entriesViewport",
  "entriesSportsType", "entriesSportsLegs", "entriesSportsState", "entriesSportsCount",
  "entriesMentionsSide", "entriesMentionsLegs", "entriesMentionsState", "entriesMentionsCount",
  "entriesCryptoType", "entriesCryptoState", "entriesCryptoCount",
  "entriesCultureType", "entriesCultureState", "entriesCultureCount",
] as const;

export const ENTRY_EVIDENCE_OPTIONS = {
  sports: [
    { key: "in-play", label: "In play", states: ["live"], shapes: ["single"] },
    { key: "all-unresolved", label: "Every pick unresolved", states: ["live"], shapes: ["combo"] },
    { key: "mixed-hit-in-play", label: "Hit + in play", states: ["live"], shapes: ["combo"] },
    { key: "all-hit", label: "Every pick hit", states: ["won"], shapes: ["single", "combo"] },
    { key: "miss-with-retained-facts", label: "Miss + remaining facts", states: ["lost"], shapes: ["single", "combo"] },
    { key: "all-void", label: "Every pick void", states: ["void"], shapes: ["single", "combo"] },
    { key: "one-void-valid", label: "One void + valid picks", states: ["partial"], shapes: ["combo"] },
  ],
  mentions: [
    { key: "no-facts", label: "No transcript facts", states: ["upcoming"] },
    { key: "all-unresolved", label: "Every phrase unresolved", states: ["live"] },
    { key: "confirmed-and-unresolved", label: "Confirmed + unresolved", states: ["live"] },
    { key: "one-under-review", label: "One phrase under review", states: ["pending"] },
    { key: "pending-certification", label: "Pending certification", states: ["pending"] },
    { key: "all-match", label: "Every prediction matches", states: ["won"] },
    { key: "miss-with-retained-facts", label: "Miss + remaining facts", states: ["lost"] },
    { key: "all-void", label: "Every selection void", states: ["void"] },
    { key: "one-void-valid", label: "One void + valid selections", states: ["partial"], shapes: ["combo"] },
  ],
  crypto: [
    { key: "live-upcoming", label: "Live + upcoming windows", states: ["in-play"] },
    { key: "settling", label: "Closed, awaiting verification", states: ["settling"] },
    { key: "all-correct", label: "Every direction correct", states: ["won"] },
    { key: "wrong", label: "Wrong direction", states: ["lost"] },
    { key: "wrong-with-later-windows", label: "Wrong + later windows", states: ["early-loss"] },
    { key: "missing-resolution-data", label: "Resolution data missing", states: ["data-gap"] },
  ],
  culture: [
    { key: "open", label: "Open factual outcomes", states: ["active"] },
    { key: "all-match", label: "Every selection matches", states: ["won"] },
    { key: "mixed-factual-outcomes", label: "Mixed factual outcomes", states: ["lost"] },
    { key: "all-void", label: "Every selection void", states: ["void"] },
    { key: "one-void-valid", label: "One void + valid selections", states: ["partial"], shapes: ["multi-outcome"] },
  ],
} as const;

const financialModeFor = (intent: EntryIntent): FinancialMode => {
  if (intent.lifecycle === "empty") return "not-applicable";
  if (intent.outcome === "won") return "settled";
  if (intent.outcome === "lost") return "zero";
  if (intent.outcome === "voided") return "returned";
  if (intent.outcome === "recalculated") return "recalculated";
  return "potential";
};

const surfaceExpectations = (domain: EntryDomain, intent: EntryIntent): Record<EntrySurface, SurfaceExpectation> => {
  const empty = intent.lifecycle === "empty";
  return {
    desktop: {
      availability: "supported",
      heading: empty ? "omitted" : "shown",
      emptyBehavior: empty ? "omitted" : "not-applicable",
      financialMode: financialModeFor(intent),
      pickEvidenceRequired: !empty,
    },
    mobile: {
      availability: "supported",
      heading: "omitted",
      emptyBehavior: empty ? domain === "crypto" ? "recovery" : "omitted" : "not-applicable",
      financialMode: financialModeFor(intent),
      pickEvidenceRequired: !empty,
    },
  };
};

const stateIntent = (domain: EntryDomain, state: string, evidence: string): EntryIntent => {
  if (state === "no-entries") return { lifecycle: "empty", outcome: null };
  if (state === "upcoming") return { lifecycle: "upcoming", outcome: "unresolved" };
  if (state === "live" || state === "in-play" || state === "active") return { lifecycle: "live", outcome: "unresolved", condition: evidence.includes("mixed") ? "mixed-evidence" : undefined };
  if (state === "pending" || state === "settling") return { lifecycle: "pending", outcome: "unresolved", condition: evidence === "pending-certification" ? "pending-certification" : evidence === "one-under-review" ? "under-review" : undefined };
  if (state === "won") return { lifecycle: "settled", outcome: "won" };
  if (state === "lost") return { lifecycle: "settled", outcome: "lost" };
  if (state === "early-loss") return { lifecycle: "settled", outcome: "lost", condition: "early-loss" };
  if (state === "data-gap") return { lifecycle: "pending", outcome: "unresolved", condition: "data-gap" };
  if (state === "void") return { lifecycle: "settled", outcome: "voided", condition: "all-void" };
  return { lifecycle: "settled", outcome: "recalculated" };
};

const titleCase = (value: string) => value.split("-").map((part) => part ? `${part[0].toUpperCase()}${part.slice(1)}` : part).join(" ");

const routeLabel = (route: EntryScenarioRoute) => {
  if (route.state === "no-entries") return `${titleCase(route.domain)} · No entries`;
  if (route.domain === "sports") return `Sports · ${titleCase(route.market)} · ${titleCase(route.state)} · ${titleCase(route.evidence)}`;
  if (route.domain === "mentions") return `Mentions · ${route.picks === 1 ? `Single ${route.side.toUpperCase()}` : `${route.picks} phrase combo`} · ${titleCase(route.state)} · ${titleCase(route.evidence)}`;
  if (route.domain === "crypto") return `Crypto · ${titleCase(route.composition)} · ${titleCase(route.state)}`;
  return `Culture · ${titleCase(route.composition)} · ${titleCase(route.state)}`;
};

const scenarioId = (route: EntryScenarioRoute) => {
  if (route.state === "no-entries") return `${route.domain}.no-entries`;
  if (route.domain === "sports") return `sports.${route.market}.${route.picks}p.${route.state}.${route.evidence}`;
  if (route.domain === "mentions") return `mentions.${route.picks === 1 ? `single-${route.side}` : `${route.picks}p-combo-${route.side}`}.${route.state}.${route.evidence}`;
  if (route.domain === "crypto") return `crypto.${route.composition}.${route.state}.${route.evidence}`;
  return `culture.${route.composition}.${route.state}.${route.evidence}`;
};

const compareGroupsFor = (route: EntryScenarioRoute): string[] => {
  if (route.state === "no-entries") return ["no-entries-desktop", "no-entries-mobile"];
  if (route.state === "won") return ["won-all-required-picks-correct"];
  if (route.state === "lost") return ["lost-cause-retained"];
  if (route.state === "early-loss") return ["lost-with-later-unresolved-evidence"];
  if (route.state === "void") return ["void-stake-returned"];
  if (route.state === "partial") return ["recalculated-one-pick-voided"];
  if (route.state === "data-gap") return ["exceptional-data-gap"];
  if (route.state === "pending" && route.evidence === "pending-certification") return ["pending-certification"];
  if ((route.state === "pending" && route.evidence === "one-under-review") || route.state === "settling") return ["pending-under-review"];
  if ((route.state === "live" || route.state === "in-play" || route.state === "active") && ["in-play", "all-unresolved", "live-upcoming", "open"].includes(route.evidence)) return ["live-all-unresolved"];
  if (route.state === "live" && (route.evidence.includes("confirmed") || route.evidence.includes("mixed"))) return ["live-mixed-confirmed-and-unresolved"];
  if (route.state === "upcoming") return ["upcoming-no-evidence"];
  return [];
};

const defineScenario = (route: EntryScenarioRoute): EntryScenarioDefinition => {
  const evidence = route.state === "no-entries" ? "no entries" : route.evidence;
  const intent = stateIntent(route.domain, route.state, evidence);
  const id = scenarioId(route);
  const shape = route.state === "no-entries"
    ? ""
    : route.domain === "sports"
      ? route.market
      : route.domain === "mentions"
        ? route.picks === 1 ? route.side : "combo"
        : route.composition;
  return {
    id,
    title: routeLabel(route),
    domain: route.domain,
    intent,
    route,
    aliases: [id.replaceAll(".", " "), routeLabel(route)],
    searchTerms: [
      route.domain,
      route.state,
      evidence,
      intent.lifecycle,
      intent.outcome ?? "no outcome",
      intent.condition ?? "",
      shape,
      intent.outcome === "voided" ? "void refunded returned" : "",
      intent.lifecycle === "pending" ? "pending settling under review" : "",
      intent.lifecycle === "empty" ? "empty omitted no entries recovery" : "",
      intent.outcome === "lost" ? "miss wrong not mentioned" : "",
    ].filter(Boolean),
    compareGroups: compareGroupsFor(route),
    expectedBySurface: surfaceExpectations(route.domain, intent),
    documentation: {
      summary: routeLabel(route),
      rationale: "Preserves the domain renderer while making entry-level meaning and pick-level evidence independently discoverable.",
      owner: route.domain === "sports" ? "SportsEntriesPanel" : route.domain === "mentions" ? "MentionEntriesPanel" : route.domain === "crypto" ? "EntriesList / LiveEntryCard" : "MarketEntriesPanel / MarketEntryCard",
      sourceFixture: `${route.domain}EntryForDocumentation`,
      relatedScenarios: [],
    },
  };
};

const sportsScenarios = (): EntryScenarioDefinition[] => {
  const scenarios: EntryScenarioDefinition[] = [];
  for (const market of ENTRY_MARKET_SHAPES.sports) {
    if (market !== "combo") {
      for (const [state, evidence] of [["live", "in-play"], ["won", "all-hit"], ["lost", "miss-with-retained-facts"], ["void", "all-void"]] as const) {
        scenarios.push(defineScenario({ domain: "sports", market, picks: 1, state, evidence }));
      }
      continue;
    }
    for (let picks = 2; picks <= 9; picks += 1) {
      for (const evidence of ["all-unresolved", "mixed-hit-in-play"] as const) scenarios.push(defineScenario({ domain: "sports", market, picks, state: "live", evidence }));
      scenarios.push(defineScenario({ domain: "sports", market, picks, state: "won", evidence: "all-hit" }));
      scenarios.push(defineScenario({ domain: "sports", market, picks, state: "lost", evidence: "miss-with-retained-facts" }));
      scenarios.push(defineScenario({ domain: "sports", market, picks, state: "void", evidence: "all-void" }));
      scenarios.push(defineScenario({ domain: "sports", market, picks, state: "partial", evidence: "one-void-valid" }));
    }
  }
  return scenarios;
};

const mentionsScenarios = (): EntryScenarioDefinition[] => {
  const scenarios: EntryScenarioDefinition[] = [];
  for (const side of ["yes", "no"] as const) {
    for (const [state, evidence] of [["upcoming", "no-facts"], ["live", "all-unresolved"], ["live", "confirmed-and-unresolved"], ["pending", "one-under-review"], ["pending", "pending-certification"], ["won", "all-match"], ["lost", "miss-with-retained-facts"]] as const) {
      scenarios.push(defineScenario({ domain: "mentions", side, picks: 1, state, evidence }));
    }
    scenarios.push(defineScenario({ domain: "mentions", side, picks: 1, state: "void", evidence: "all-void" }));
  }
  for (let picks = 2; picks <= 9; picks += 1) {
    for (const side of ["yes", "no"] as const) {
      for (const [state, evidence] of [["upcoming", "no-facts"], ["live", "all-unresolved"], ["live", "confirmed-and-unresolved"], ["pending", "one-under-review"], ["pending", "pending-certification"], ["won", "all-match"], ["lost", "miss-with-retained-facts"]] as const) {
        scenarios.push(defineScenario({ domain: "mentions", side, picks, state, evidence }));
      }
      scenarios.push(defineScenario({ domain: "mentions", side, picks, state: "void", evidence: "all-void" }));
      scenarios.push(defineScenario({ domain: "mentions", side, picks, state: "partial", evidence: "one-void-valid" }));
    }
  }
  return scenarios;
};

const cryptoScenarios = (): EntryScenarioDefinition[] => {
  const scenarios: EntryScenarioDefinition[] = [];
  for (const composition of ENTRY_MARKET_SHAPES.crypto) {
    const states: Array<[CryptoScenarioRoute["state"], CryptoScenarioRoute["evidence"]]> = [
      ["in-play", "live-upcoming"], ["settling", "settling"], ["won", "all-correct"], ["lost", "wrong"], ["data-gap", "missing-resolution-data"],
    ];
    if (composition.endsWith("-multiple")) states.push(["early-loss", "wrong-with-later-windows"]);
    for (const [state, evidence] of states) scenarios.push(defineScenario({ domain: "crypto", composition, state, evidence }));
  }
  return scenarios;
};

const cultureScenarios = (): EntryScenarioDefinition[] => {
  const scenarios: EntryScenarioDefinition[] = [];
  for (const composition of ENTRY_MARKET_SHAPES.culture) {
    for (const [state, evidence] of [["active", "open"], ["won", "all-match"], ["lost", "mixed-factual-outcomes"]] as const) {
      scenarios.push(defineScenario({ domain: "culture", composition, state, evidence }));
    }
    scenarios.push(defineScenario({ domain: "culture", composition, state: "void", evidence: "all-void" }));
    if (composition === "multi-outcome") scenarios.push(defineScenario({ domain: "culture", composition, state: "partial", evidence: "one-void-valid" }));
  }
  return scenarios;
};

export const ENTRY_SCENARIOS: EntryScenarioDefinition[] = [
  ...sportsScenarios(), ...mentionsScenarios(), ...cryptoScenarios(), ...cultureScenarios(),
  ...ENTRY_DOMAINS.map((domain) => defineScenario({ domain, state: "no-entries" })),
];

export const ENTRY_SCENARIO_BY_ID = new Map(ENTRY_SCENARIOS.map((scenario) => [scenario.id, scenario]));

const domainScenario = (domain: EntryDomain, group: string) => {
  const candidates = ENTRY_SCENARIOS.filter((scenario) => scenario.domain === domain && scenario.compareGroups.includes(group));
  const preferred = candidates.find((scenario) => {
    const route = scenario.route;
    if (route.state === "no-entries") return true;
    if (route.domain === "sports" || route.domain === "mentions") return route.picks === 3;
    if (route.domain === "crypto") return route.composition === "multi-multiple";
    return route.composition === "multi-outcome";
  });
  return (preferred ?? candidates[0])?.id;
};

const compareDomain = (domain: EntryDomain, group: string, classification: "shared" | "intentional" | "unsupported", rationale?: string) => ({
  classification,
  scenarioId: classification === "unsupported" ? undefined : domainScenario(domain, group),
  rationale,
});

export const ENTRY_COMPARISON_GROUPS: EntryComparisonGroup[] = [
  {
    id: "upcoming-no-evidence", label: "Upcoming · no evidence yet", description: "The entry is locked before the source event begins.", invariant: "Submitted selections remain visible without manufacturing result evidence.",
    domains: {
      sports: compareDomain("sports", "upcoming-no-evidence", "unsupported", "The current My Entries review does not expose a pregame Sports entry state."),
      mentions: compareDomain("mentions", "upcoming-no-evidence", "intentional", "Mentions explicitly distinguishes a scheduled call from a live call."),
      crypto: compareDomain("crypto", "upcoming-no-evidence", "unsupported", "Upcoming Crypto windows appear inside an In play entry rather than as an entry-level state."),
      culture: compareDomain("culture", "upcoming-no-evidence", "unsupported", "Culture uses the broader Active/Open treatment."),
    },
  },
  {
    id: "live-all-unresolved", label: "Live · all evidence unresolved", description: "An active entry before any required fact has settled.", invariant: "Potential financial treatment remains visible and no unresolved pick is presented as final.",
    domains: {
      sports: compareDomain("sports", "live-all-unresolved", "shared"),
      mentions: compareDomain("mentions", "live-all-unresolved", "shared"),
      crypto: compareDomain("crypto", "live-all-unresolved", "intentional", "Crypto groups unresolved directions by timed window."),
      culture: compareDomain("culture", "live-all-unresolved", "intentional", "Culture calls unresolved factual outcomes Open."),
    },
  },
  {
    id: "pending-under-review", label: "Pending · evidence under review", description: "The source event ended, but official evidence is still being verified.", invariant: "Pending is never presented as Lost and known facts remain visible.",
    domains: {
      sports: compareDomain("sports", "pending-under-review", "unsupported", "The current Sports review surface has no independently selectable Pending state."),
      mentions: compareDomain("mentions", "pending-under-review", "shared"),
      crypto: compareDomain("crypto", "pending-under-review", "intentional", "Crypto uses Settling for oracle verification."),
      culture: compareDomain("culture", "pending-under-review", "unsupported", "Culture does not ship a pending certification state."),
    },
  },
  {
    id: "live-mixed-confirmed-and-unresolved", label: "Live · confirmed and unresolved evidence", description: "Some evidence is already known while the entry remains active.", invariant: "Known facts and unresolved picks coexist without prematurely settling the entry.",
    domains: {
      sports: compareDomain("sports", "live-mixed-confirmed-and-unresolved", "shared"),
      mentions: compareDomain("mentions", "live-mixed-confirmed-and-unresolved", "intentional", "Mentions shows confirmed phrase facts without a redundant live phrase label."),
      crypto: compareDomain("crypto", "live-mixed-confirmed-and-unresolved", "unsupported", "The canonical Crypto In play fixture compares timed live/upcoming windows instead."),
      culture: compareDomain("culture", "live-mixed-confirmed-and-unresolved", "unsupported", "Culture does not expose partial live factual confirmation."),
    },
  },
  {
    id: "pending-certification", label: "Pending · source-wide certification", description: "The source cannot yet certify phrase evidence.", invariant: "The evidence failure is explicit and the entry remains unresolved.",
    domains: {
      sports: compareDomain("sports", "pending-certification", "unsupported"),
      mentions: compareDomain("mentions", "pending-certification", "intentional", "Pending certification is a Mention source-wide fallback, distinct from phrase review."),
      crypto: compareDomain("crypto", "pending-certification", "unsupported", "Crypto uses Data gap for missing oracle resolution data."),
      culture: compareDomain("culture", "pending-certification", "unsupported"),
    },
  },
  {
    id: "won-all-required-picks-correct", label: "Won · every required pick correct", description: "The entry is officially won.", invariant: "The result leads the card and the financial line represents a settled return.",
    domains: Object.fromEntries(ENTRY_DOMAINS.map((domain) => [domain, compareDomain(domain, "won-all-required-picks-correct", domain === "sports" ? "shared" : "intentional", domain === "sports" ? undefined : "Domain-specific evidence terminology is retained.")])) as EntryComparisonGroup["domains"],
  },
  {
    id: "lost-cause-retained", label: "Lost · cause retained", description: "At least one required prediction is officially wrong.", invariant: "The losing cause and all remaining pick facts stay visible; return treatment is zero where shown.",
    domains: Object.fromEntries(ENTRY_DOMAINS.map((domain) => [domain, compareDomain(domain, "lost-cause-retained", domain === "sports" ? "shared" : "intentional", domain === "sports" ? undefined : "Domain-specific evidence terminology is retained.")])) as EntryComparisonGroup["domains"],
  },
  {
    id: "lost-with-later-unresolved-evidence", label: "Lost early · later evidence retained", description: "An early wrong result decides the entry while later windows remain active.", invariant: "Terminal entry outcome does not erase unresolved evidence.",
    domains: {
      sports: compareDomain("sports", "lost-with-later-unresolved-evidence", "unsupported", "The Sports fixture retains pending facts in Lost but has no timed-window early-loss state."),
      mentions: compareDomain("mentions", "lost-with-later-unresolved-evidence", "unsupported", "Mentions retains phrase facts but has no timed-window early-loss state."),
      crypto: compareDomain("crypto", "lost-with-later-unresolved-evidence", "intentional", "This is a Crypto multiple-window settlement condition."),
      culture: compareDomain("culture", "lost-with-later-unresolved-evidence", "unsupported", "Culture outcomes do not use timed windows."),
    },
  },
  {
    id: "void-stake-returned", label: "Void · stake returned", description: "No active pick remains.", invariant: "The stake is returned, a zero win is not shown, and the unused multiplier is omitted.",
    domains: {
      sports: compareDomain("sports", "void-stake-returned", "shared"),
      mentions: compareDomain("mentions", "void-stake-returned", "unsupported", "No generic Mention Void state ships today."),
      crypto: compareDomain("crypto", "void-stake-returned", "unsupported", "The shipping Crypto resolver has no Void result."),
      culture: compareDomain("culture", "void-stake-returned", "unsupported", "No generic Culture Void state ships today."),
    },
  },
  {
    id: "recalculated-one-pick-voided", label: "Recalculated · one pick voided", description: "A combo retains valid picks after one void.", invariant: "The voided pick remains visible and financial values use the revised multiplier.",
    domains: {
      sports: compareDomain("sports", "recalculated-one-pick-voided", "shared"),
      mentions: compareDomain("mentions", "recalculated-one-pick-voided", "unsupported"),
      crypto: compareDomain("crypto", "recalculated-one-pick-voided", "unsupported"),
      culture: compareDomain("culture", "recalculated-one-pick-voided", "unsupported"),
    },
  },
  {
    id: "exceptional-data-gap", label: "Exceptional · data gap", description: "Resolution data is absent.", invariant: "The entry stays unresolved and is never inferred Lost.",
    domains: {
      sports: compareDomain("sports", "exceptional-data-gap", "unsupported"),
      mentions: compareDomain("mentions", "exceptional-data-gap", "unsupported", "Mentions uses Pending certification for its source-wide failure."),
      crypto: compareDomain("crypto", "exceptional-data-gap", "intentional"),
      culture: compareDomain("culture", "exceptional-data-gap", "unsupported"),
    },
  },
  {
    id: "no-entries-mobile", label: "No entries · mobile", description: "The customer has no submitted entries.", invariant: "Omission and recovery behavior follow the shipping navigation contract.",
    domains: {
      sports: compareDomain("sports", "no-entries-mobile", "shared"),
      mentions: compareDomain("mentions", "no-entries-mobile", "shared"),
      crypto: compareDomain("crypto", "no-entries-mobile", "intentional", "Crypto keeps a persistent tab and renders a recovery action."),
      culture: compareDomain("culture", "no-entries-mobile", "shared"),
    },
  },
  {
    id: "no-entries-desktop", label: "No entries · desktop", description: "The desktop event or market has no submitted entries.", invariant: "The My Entries panel is omitted and the surrounding rail remains available.",
    domains: {
      sports: compareDomain("sports", "no-entries-desktop", "shared"),
      mentions: compareDomain("mentions", "no-entries-desktop", "shared"),
      crypto: compareDomain("crypto", "no-entries-desktop", "shared"),
      culture: compareDomain("culture", "no-entries-desktop", "shared"),
    },
  },
];

export const entryEvidenceOptions = (domain: EntryDomain, state: string, shape?: string) => ENTRY_EVIDENCE_OPTIONS[domain].filter((option) => {
  if (!(option.states as readonly string[]).includes(state)) return false;
  if (domain !== "sports" || !("shapes" in option)) return true;
  return (option.shapes as readonly string[]).includes(shape === "combo" ? "combo" : "single");
});

export const entryScenarioQuery = (scenario: EntryScenarioDefinition, viewport: "both" | "desktop" | "mobile" = "both"): CanonicalEntryQuery => {
  const route = scenario.route;
  const query: CanonicalEntryQuery = { entriesDomain: scenario.domain, entriesViewport: viewport };
  if (route.state === "no-entries") {
    const prefix = route.domain === "sports" ? "Sports" : route.domain === "mentions" ? "Mentions" : route.domain === "crypto" ? "Crypto" : "Culture";
    query[`entries${prefix}Count`] = "none";
    return query;
  }
  if (route.domain === "sports") Object.assign(query, { entriesSportsType: route.market, entriesSportsLegs: String(route.picks), entriesSportsState: route.state, entriesSportsEvidence: route.evidence, entriesSportsCount: "1" });
  if (route.domain === "mentions") Object.assign(query, { entriesMentionsSide: route.side, entriesMentionsLegs: String(route.picks), entriesMentionsState: route.state, entriesMentionsEvidence: route.evidence, entriesMentionsCount: "1" });
  if (route.domain === "crypto") Object.assign(query, { entriesCryptoType: route.composition, entriesCryptoState: route.state, entriesCryptoEvidence: route.evidence, entriesCryptoCount: "1" });
  if (route.domain === "culture") Object.assign(query, { entriesCultureType: route.composition, entriesCultureState: route.state, entriesCultureEvidence: route.evidence, entriesCultureCount: "1" });
  return query;
};

const valid = (value: string | null, values: readonly string[]) => Boolean(value && values.includes(value));
const positiveCount = (value: string | null) => value === "none" || Boolean(value && /^\d+$/.test(value) && Number(value) > 0);

export function canonicalizeEntrySearchParams(input: URLSearchParams) {
  const params = new URLSearchParams(input);
  const reasons: string[] = [];
  const normalize = (key: string, values: readonly string[], fallback: string) => {
    const requested = params.get(key);
    if (requested !== null && !valid(requested, values)) {
      params.set(key, fallback);
      reasons.push(`${key}:${requested}→${fallback}`);
    }
  };
  normalize("entriesDomain", ENTRY_DOMAINS, "sports");
  normalize("entriesViewport", ["both", "desktop", "mobile"], "both");
  normalize("entriesMode", ["review", "compare"], "review");
  normalize("entriesCompare", ENTRY_COMPARISON_GROUPS.map((group) => group.id), ENTRY_COMPARISON_GROUPS[0].id);
  normalize("entriesSportsType", ENTRY_MARKET_SHAPES.sports, "moneyline");
  normalize("entriesSportsState", ["live", "won", "lost", "void", "partial"], "live");
  normalize("entriesMentionsSide", ["yes", "no"], "yes");
  normalize("entriesMentionsState", ["upcoming", "live", "pending", "won", "lost", "void", "partial"], "upcoming");
  normalize("entriesCryptoType", ENTRY_MARKET_SHAPES.crypto, "single-single");
  normalize("entriesCryptoState", ["in-play", "settling", "won", "lost", "early-loss", "data-gap"], "in-play");
  normalize("entriesCultureType", ENTRY_MARKET_SHAPES.culture, "binary");
  normalize("entriesCultureState", ["active", "won", "lost", "void", "partial"], "active");
  for (const [key, maximum] of [["entriesSportsLegs", 9], ["entriesMentionsLegs", 9]] as const) {
    const value = params.get(key);
    if (value !== null && (!/^\d+$/.test(value) || Number(value) < 1 || Number(value) > maximum)) {
      params.set(key, "1");
      reasons.push(`${key}:${value}→1`);
    }
  }
  for (const key of ["entriesSportsCount", "entriesMentionsCount", "entriesCryptoCount", "entriesCultureCount"]) {
    const value = params.get(key);
    if (value === "single" || value === "multiple") {
      params.set(key, value === "single" ? "1" : key === "entriesSportsCount" ? "4" : "2");
      reasons.push(`${key}:${value}→${params.get(key)}`);
    } else if (value !== null && !positiveCount(value)) {
      params.set(key, "1");
      reasons.push(`${key}:${value}→1`);
    }
  }
  const sportsType = params.get("entriesSportsType") ?? "moneyline";
  const sportsLegs = Number(params.get("entriesSportsLegs") ?? "1");
  if (sportsType === "combo" && sportsLegs === 1) {
    params.set("entriesSportsLegs", "3");
    reasons.push("entriesSportsLegs:1→3");
  } else if (sportsType !== "combo" && sportsLegs > 1) {
    params.set("entriesSportsLegs", "1");
    reasons.push(`entriesSportsLegs:${sportsLegs}→1`);
  }
  if (sportsType !== "combo" && params.get("entriesSportsState") === "partial") {
    params.set("entriesSportsState", "void");
    reasons.push("entriesSportsState:partial→void");
  }
  const cryptoType = params.get("entriesCryptoType") ?? "single-single";
  if (!cryptoType.endsWith("-multiple") && params.get("entriesCryptoState") === "early-loss") {
    params.set("entriesCryptoState", "lost");
    reasons.push("entriesCryptoState:early-loss→lost");
  }
  for (const [domain, key, state, shape] of [
    ["sports", "entriesSportsEvidence", params.get("entriesSportsState") ?? "live", sportsType === "combo" ? "combo" : "single"],
    ["mentions", "entriesMentionsEvidence", params.get("entriesMentionsState") ?? "upcoming", undefined],
    ["crypto", "entriesCryptoEvidence", params.get("entriesCryptoState") ?? "in-play", undefined],
    ["culture", "entriesCultureEvidence", params.get("entriesCultureState") ?? "active", undefined],
  ] as const) {
    const requested = params.get(key);
    const options = entryEvidenceOptions(domain, state, shape);
    if (requested !== null && !options.some((option) => option.key === requested)) {
      params.set(key, options[0]?.key ?? "");
      reasons.push(`${key}:${requested}→${options[0]?.key ?? ""}`);
    }
  }
  return { params, changed: reasons.length > 0, reasons };
}

export const findEntryScenarios = (query: string, limit = 24) => {
  const terms = query.toLocaleLowerCase().trim().split(/\s+/).filter(Boolean);
  if (terms.length === 0) return ENTRY_SCENARIOS.slice(0, limit);
  return ENTRY_SCENARIOS.map((scenario) => {
    const haystack = [scenario.title, scenario.id, ...scenario.aliases, ...scenario.searchTerms].join(" ").toLocaleLowerCase();
    const matched = terms.filter((term) => haystack.includes(term)).length;
    return { scenario, score: matched * 10 + (scenario.title.toLocaleLowerCase().includes(query.toLocaleLowerCase()) ? 5 : 0) };
  }).filter(({ score }) => score > 0).sort((a, b) => b.score - a.score || a.scenario.title.localeCompare(b.scenario.title)).slice(0, limit).map(({ scenario }) => scenario);
};

export function validateEntryRegistry(): EntryRegistryValidation {
  const errors: string[] = [];
  const ids = new Set<string>();
  for (const scenario of ENTRY_SCENARIOS) {
    if (ids.has(scenario.id)) errors.push(`Duplicate scenario id: ${scenario.id}`);
    ids.add(scenario.id);
    if (scenario.domain !== scenario.route.domain) errors.push(`Domain mismatch: ${scenario.id}`);
    for (const surface of ENTRY_SURFACES) if (!scenario.expectedBySurface[surface]) errors.push(`Missing ${surface} expectation: ${scenario.id}`);
    if (scenario.intent.lifecycle !== "empty" && scenario.searchTerms.length === 0) errors.push(`Missing search terms: ${scenario.id}`);
  }
  for (const domain of ENTRY_DOMAINS) if (!ENTRY_SCENARIOS.some((scenario) => scenario.domain === domain)) errors.push(`Missing domain: ${domain}`);
  for (const group of ENTRY_COMPARISON_GROUPS) {
    for (const domain of ENTRY_DOMAINS) {
      const mapping = group.domains[domain];
      if (!mapping) errors.push(`Missing ${domain} classification: ${group.id}`);
      if (mapping?.classification !== "unsupported" && !mapping.scenarioId) errors.push(`Missing ${domain} representative: ${group.id}`);
      if (mapping?.scenarioId && !ids.has(mapping.scenarioId)) errors.push(`Unknown representative ${mapping.scenarioId}: ${group.id}`);
    }
  }
  for (const shape of Object.values(ENTRY_MARKET_SHAPES).flat()) if (!ENTRY_SCENARIOS.some((scenario) => scenario.id.includes(shape))) errors.push(`Missing market shape: ${shape}`);
  return { valid: errors.length === 0, errors };
}

const registryValidation = validateEntryRegistry();
if (!registryValidation.valid) throw new Error(`Invalid My Entries scenario registry:\n${registryValidation.errors.join("\n")}`);
