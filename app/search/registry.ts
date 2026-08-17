import type {
  SearchAlias,
  SearchCoverageSummary,
  SearchEntityCandidate,
  SearchEntityKind,
  SearchRegistryValidation,
  SearchResult,
} from "./model";

export const SEARCH_FOUNDATION_KINDS: SearchEntityKind[] = ["League", "Event", "Market", "Contest", "Topic"];
export const SEARCH_ADVANCED_KINDS: SearchEntityKind[] = ["Team", "Player", "Profile", "Concept"];
export const SEARCH_KIND_ORDER: SearchEntityKind[] = ["Player", "Event", "Team", "League", "Market", "Contest", "Profile", "Topic", "Concept"];

export function normalizeSearchText(value: string) {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/&/g, " and ")
    .replace(/[^a-zA-Z0-9@]+/g, " ")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");
}

const lifecycleWeight = (result: SearchEntityCandidate) => {
  if (result.lifecycle === "live") return 3;
  if (result.lifecycle === "open" || result.lifecycle === undefined) return 2;
  if (result.lifecycle === "closed" || result.lifecycle === "unavailable") return 1;
  return 0;
};

const aliasMatch = (aliases: SearchAlias[], query: string, predicate: (value: string) => boolean) =>
  aliases.find((alias) => predicate(normalizeSearchText(alias.value)));

function rankCandidate(candidate: SearchEntityCandidate, query: string): SearchResult | null {
  const normalizedTitle = normalizeSearchText(candidate.title);
  const normalizedQuery = normalizeSearchText(query);
  if (!normalizedQuery) return null;

  let score = 0;
  let matchedAlias: SearchAlias | undefined;
  if (normalizedTitle === normalizedQuery) score = 600;
  else if ((matchedAlias = aliasMatch(candidate.aliases, normalizedQuery, (alias) => alias === normalizedQuery))) score = 550;
  else if (normalizedTitle.startsWith(normalizedQuery)) score = 500;
  else if ((matchedAlias = aliasMatch(candidate.aliases, normalizedQuery, (alias) => alias.startsWith(normalizedQuery)))) score = 450;
  else if (normalizedTitle.includes(normalizedQuery)) score = 400;
  else if ((matchedAlias = aliasMatch(candidate.aliases, normalizedQuery, (alias) => alias.includes(normalizedQuery)))) score = 350;
  else {
    const tokens = normalizedQuery.split(" ");
    const haystack = [normalizedTitle, ...candidate.aliases.map((alias) => normalizeSearchText(alias.value))].join(" ");
    if (tokens.every((token) => haystack.includes(token))) {
      score = 300;
      matchedAlias = candidate.aliases.find((alias) => tokens.some((token) => normalizeSearchText(alias.value).includes(token)));
    }
  }
  if (!score) return null;
  return { ...candidate, score: score + lifecycleWeight(candidate), matchedAlias };
}

export function indexedSearchEntities(candidates: SearchEntityCandidate[], phase: number) {
  return candidates.filter((candidate) => candidate.coverageStatus === "indexed" && candidate.introducedInPhase <= phase);
}

export function findSearchResults(candidates: SearchEntityCandidate[], query: string, phase: number) {
  const normalizedQuery = normalizeSearchText(query);
  return indexedSearchEntities(candidates, phase)
    .map((candidate) => rankCandidate(candidate, query))
    .filter((result): result is SearchResult => Boolean(result))
    .sort((left, right) => {
      const leftExactTitle = normalizeSearchText(left.title) === normalizedQuery;
      const rightExactTitle = normalizeSearchText(right.title) === normalizedQuery;
      if (leftExactTitle !== rightExactTitle) return Number(rightExactTitle) - Number(leftExactTitle);
      if (left.kind === "Player" && right.kind === "Player" && left.actionable !== right.actionable) {
        return Number(right.actionable) - Number(left.actionable);
      }
      return right.score - left.score || SEARCH_KIND_ORDER.indexOf(left.kind) - SEARCH_KIND_ORDER.indexOf(right.kind) || left.title.localeCompare(right.title);
    });
}

export function groupSearchResults(results: SearchResult[], perKind = 4, query = "") {
  const normalizedQuery = normalizeSearchText(query);
  const lifecycleIntent = /\b(open|live|settled|resolved|results?)\b/.test(normalizedQuery);
  const exactTitleKinds = new Set(results
    .filter((result) => normalizeSearchText(result.title) === normalizedQuery)
    .map((result) => result.kind));
  const kindOrder = [
    ...SEARCH_KIND_ORDER.filter((kind) => exactTitleKinds.has(kind)),
    ...SEARCH_KIND_ORDER.filter((kind) => !exactTitleKinds.has(kind)),
  ];
  return kindOrder
    .map((kind) => {
      const kindResults = results.filter((result) => result.kind === kind);
      const deduped = kind === "Contest" && !lifecycleIntent
        ? kindResults.filter((result, index, rows) => rows.findIndex((candidate) => normalizeSearchText(candidate.title) === normalizeSearchText(result.title)) === index)
        : kindResults;
      return { kind, results: deduped.slice(0, perKind) };
    })
    .filter((group) => group.results.length > 0);
}

export function summarizeSearchCoverage(candidates: SearchEntityCandidate[], phase: number): SearchCoverageSummary {
  const rows = candidates.filter((candidate) => candidate.introducedInPhase <= phase);
  return {
    eligible: rows.filter((candidate) => candidate.coverageStatus !== "excluded").length,
    indexed: rows.filter((candidate) => candidate.coverageStatus === "indexed").length,
    aliases: rows.filter((candidate) => candidate.coverageStatus === "indexed").reduce((count, candidate) => count + candidate.aliases.length, 0),
    historical: rows.filter((candidate) => ["closed", "resolved", "settled"].includes(candidate.lifecycle ?? "")).length,
    excluded: rows.filter((candidate) => candidate.coverageStatus === "excluded").length,
    missing: rows.filter((candidate) => candidate.coverageStatus === "missing").length,
  };
}

export function validateSearchRegistry(candidates: SearchEntityCandidate[]): SearchRegistryValidation {
  const errors: string[] = [];
  const ids = new Set<string>();
  for (const candidate of candidates) {
    if (ids.has(candidate.id)) errors.push(`Duplicate search candidate ID: ${candidate.id}`);
    ids.add(candidate.id);
    if (candidate.coverageStatus === "indexed" && !candidate.destination) errors.push(`${candidate.id} is indexed without a destination`);
    if (candidate.coverageStatus !== "indexed" && !candidate.exclusionReason) errors.push(`${candidate.id} is ${candidate.coverageStatus} without a reason`);
    if (["closed", "resolved", "settled"].includes(candidate.lifecycle ?? "") && candidate.actionable) errors.push(`${candidate.id} is historical but actionable`);
    if (candidate.aliases.some((alias) => !normalizeSearchText(alias.value))) errors.push(`${candidate.id} has an empty alias`);
  }
  return { valid: errors.length === 0, errors };
}
