import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readdir, readFile } from "node:fs/promises";
import { stripTypeScriptTypes } from "node:module";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const read = (path) => readFile(new URL(`../${path}`, import.meta.url), "utf8");
const repositoryRoot = fileURLToPath(new URL("../", import.meta.url));
const DOCUMENTATION_SCAN_IGNORES = new Set([
  ".claude", ".git", ".next", ".vinext", ".wrangler", "coverage", "dist", "node_modules", "out", "outputs", "work",
]);

const portfolioMarkdownSources = async () => {
  const matches = [];
  const pending = [repositoryRoot];
  while (pending.length) {
    const directory = pending.pop();
    for (const entry of await readdir(directory, { withFileTypes: true })) {
      if (entry.isDirectory()) {
        if (!DOCUMENTATION_SCAN_IGNORES.has(entry.name)) pending.push(join(directory, entry.name));
        continue;
      }
      if (!entry.isFile() || !entry.name.endsWith(".md")) continue;
      const absolutePath = join(directory, entry.name);
      if (/\bportfolio\b/i.test(await readFile(absolutePath, "utf8"))) {
        matches.push(relative(repositoryRoot, absolutePath));
      }
    }
  }
  return matches.sort();
};

const normalizedMarkdown = (source) => source.replaceAll("\r\n", "\n").replace(/[ \t]+$/gm, "").trim();
const protectedDocumentationContent = (source, selection) => {
  const normalized = normalizedMarkdown(source);
  if (selection === "entire-file") return normalized;
  assert.equal(selection, "portfolio-blocks", `unknown documentation protection selection: ${selection}`);
  return normalized.split(/\n\s*\n/).filter((block) => /\bportfolio\b/i.test(block)).join("\n\n");
};

const PROTECTED_SCENARIO_DIGEST = "767b8ec9155964fbcf97338367770af204decd768ed7c542c81d19080f075778";
const PROTECTED_REVIEW_SEMANTICS_DIGEST = "377ea8fb1bd042474fb96f16904997ca520a7c0812afc19f298dadb0b92820a2";
const PROTECTED_DOCUMENTATION_DIGEST = "5b701efd05ba01ae87f67f3b6c699f766bc3de5a50fcc4181eb010fbc29abafa";
const PLACEHOLDER_APPROVAL = /^(?:tbd|todo|pending|product[ -]?owner|unknown|n\/a)$/i;

const canonicalJson = (value) => {
  if (Array.isArray(value)) return `[${value.map(canonicalJson).join(",")}]`;
  if (value && typeof value === "object") {
    return `{${Object.keys(value).sort().map((key) => `${JSON.stringify(key)}:${canonicalJson(value[key])}`).join(",")}}`;
  }
  return JSON.stringify(value);
};

const sameMapping = (left, right) => canonicalJson(left) === canonicalJson(right);
const expectedChangeType = (before, after) => {
  if (after === undefined) return "retire";
  if (!sameMapping(before.mapping.slice(0, 3), after.mapping.slice(0, 3))) return "remap";
  if (before.mapping[3] !== after.mapping[3]) return "provenance-change";
  return "semantic-change";
};

const normalizedSemanticContract = (scenario) => ({
  axes: JSON.parse(JSON.stringify(scenario.axes)),
  parityGroups: [...scenario.parityGroups].sort(),
  expectations: {
    requiredBlocks: [...scenario.expectations.requiredBlocks].sort(),
    prohibitedBlocks: [...scenario.expectations.prohibitedBlocks].sort(),
    financialMeaning: scenario.expectations.financialMeaning,
  },
  viewports: [...scenario.viewports].sort(),
  legacyStateIds: [...scenario.legacyStateIds].sort(),
  reviewKind: scenario.reviewKind ?? null,
  rendererLifecycle: scenario.lifecycle ?? null,
  rendererComposition: scenario.composition ?? null,
});

const scenarioBaselineRecord = (scenario) => ({
  mapping: [scenario.domain, scenario.archetype, scenario.fixture, scenario.provenance],
  semanticContract: normalizedSemanticContract(scenario),
});

const protectedReviewSemantics = (scenario) => ({
  label: scenario.label,
  groupLabel: scenario.groupLabel,
  choiceLabel: scenario.choiceLabel,
  result: scenario.result ?? null,
});

const assertBaselineGovernance = ({ baseline, protection, conservation }) => {
  assert.equal(baseline.schemaVersion, 3, "the live baseline must use the governed semantic schema");
  assert.equal(protection.schemaVersion, 2, "the approval ledger schema changed without a validator update");

  const protectedDigest = createHash("sha256").update(canonicalJson(protection.protectedScenarios)).digest("hex");
  assert.equal(protectedDigest, PROTECTED_SCENARIO_DIGEST, "the immutable 68-state protection snapshot changed; restore it and record an approved exception instead");
  assert.equal(Object.keys(protection.protectedScenarios).length, 68);

  const changesByScenario = new Map();
  for (const change of protection.approvedChanges) {
    assert.match(change.decisionId ?? "", /^PORT-D\d{3}$/, "an approved change needs a stable PORT-D### decision ID");
    assert.ok(!changesByScenario.has(change.scenarioId), `${change.scenarioId} has more than one active approval record`);
    changesByScenario.set(change.scenarioId, change);
  }

  const usedApprovals = new Set();
  for (const [scenarioId, protectedMapping] of Object.entries(protection.protectedScenarios)) {
    const currentMapping = baseline.scenarios[scenarioId];
    if (sameMapping(currentMapping, protectedMapping)) continue;

    const approval = changesByScenario.get(scenarioId);
    assert.ok(approval, `${scenarioId} changed without an explicit product-owner approval record`);
    assert.equal(approval.status, "approved", `${approval.decisionId} is not approved`);
    assert.equal(approval.changeType, expectedChangeType(protectedMapping, currentMapping), `${approval.decisionId} describes the wrong change type`);
    assert.deepEqual(approval.from, protectedMapping, `${approval.decisionId} must retain the protected before mapping`);
    assert.deepEqual(approval.to, currentMapping ?? null, `${approval.decisionId} does not approve the live baseline mapping`);
    assert.match(approval.approvedOn ?? "", /^\d{4}-\d{2}-\d{2}$/, `${approval.decisionId} needs an ISO approval date`);
    assert.ok((approval.approvedBy ?? "").trim().length >= 3 && !PLACEHOLDER_APPROVAL.test(approval.approvedBy.trim()), `${approval.decisionId} needs the approving product owner's name`);
    assert.ok((approval.approvalReference ?? "").trim().length >= 3 && !PLACEHOLDER_APPROVAL.test(approval.approvalReference.trim()), `${approval.decisionId} needs traceable approval evidence`);
    assert.ok((approval.rationale ?? "").trim().length >= 20, `${approval.decisionId} needs a meaningful rationale`);
    assert.match(conservation, new RegExp(`\\|\\s*${approval.decisionId}\\s*\\|[^\\n]*\\|\\s*Approved\\s*\\|`, "i"), `${approval.decisionId} must also be recorded as Approved in the conservation ledger`);
    usedApprovals.add(approval.decisionId);
  }

  for (const [scenarioId, record] of Object.entries(baseline.scenarios)) {
    if (Object.hasOwn(protection.protectedScenarios, scenarioId)) continue;
    assert.ok(Array.isArray(record.mapping) && record.mapping.length === 4, `${scenarioId} needs a complete baseline mapping`);
    assert.ok(record.semanticContract?.axes && record.semanticContract?.expectations, `${scenarioId} needs a complete semantic contract`);
    const addition = baseline.additionDocumentation?.[scenarioId];
    assert.ok(addition, `${scenarioId} is an addition and needs additionDocumentation`);
    assert.match(addition.addedOn ?? "", /^\d{4}-\d{2}-\d{2}$/, `${scenarioId} needs an ISO addition date`);
    assert.match(addition.documentedIn ?? "", /^docs\/handoff\/(?!.*\.\.)[^\s]+\.md$/, `${scenarioId} needs a safe handoff-document path`);
    assert.ok((addition.summary ?? "").trim().length >= 20, `${scenarioId} needs a meaningful addition summary`);
  }

  for (const scenarioId of Object.keys(baseline.additionDocumentation ?? {})) {
    assert.ok(Object.hasOwn(baseline.scenarios, scenarioId), `${scenarioId} has orphaned addition documentation`);
    assert.ok(!Object.hasOwn(protection.protectedScenarios, scenarioId), `${scenarioId} is already protected and must not be described as an addition`);
  }

  assert.deepEqual([...usedApprovals].sort(), protection.approvedChanges.map(({ decisionId }) => decisionId).sort(), "the approval ledger contains a stale or unused decision");
};

const registryModule = (async () => {
  const source = await read("app/portfolio/registry.ts");
  const javascript = stripTypeScriptTypes(source, { mode: "transform" });
  return import(`data:text/javascript;base64,${Buffer.from(javascript).toString("base64")}`);
})();

const localAuditModule = (async () => {
  const source = await read("app/portfolio/local-audit.ts");
  const javascript = stripTypeScriptTypes(source, { mode: "transform" });
  return import(`data:text/javascript;base64,${Buffer.from(javascript).toString("base64")}`);
})();

const controlInvariantsModule = (async () => {
  const source = await read("app/portfolio/control-invariants.ts");
  const javascript = stripTypeScriptTypes(source, { mode: "transform" });
  return import(`data:text/javascript;base64,${Buffer.from(javascript).toString("base64")}`);
})();

const shippingTemplateClassificationModule = (async () => {
  const source = await read("app/portfolio/shipping-template-classification.ts");
  const javascript = stripTypeScriptTypes(source, { mode: "transform" });
  return import(`data:text/javascript;base64,${Buffer.from(javascript).toString("base64")}`);
})();

const escapeRegExp = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

function portfolioTemplateKeys(portfolio) {
  const declaration = "const TPL = {";
  const declarationAt = portfolio.indexOf(declaration);
  assert.notEqual(declarationAt, -1, "shipping detail template registry must remain present");
  const openAt = portfolio.indexOf("{", declarationAt);
  const closeAt = matchingBrace(portfolio, openAt);
  assert.notEqual(closeAt, -1, "shipping detail template registry must remain parseable");
  const source = portfolio.slice(openAt + 1, closeAt);
  const keys = [];
  let depth = 0;
  let quote = null;
  let lineComment = false;
  let blockComment = false;
  for (let index = 0; index < source.length; index += 1) {
    const char = source[index];
    const next = source[index + 1];
    if (lineComment) {
      if (char === "\n") lineComment = false;
      continue;
    }
    if (blockComment) {
      if (char === "*" && next === "/") {
        blockComment = false;
        index += 1;
      }
      continue;
    }
    if (quote) {
      if (char === "\\") index += 1;
      else if (char === quote) quote = null;
      continue;
    }
    if (char === "/" && next === "/") {
      lineComment = true;
      index += 1;
      continue;
    }
    if (char === "/" && next === "*") {
      blockComment = true;
      index += 1;
      continue;
    }
    if (char === "'" || char === '"' || char === "`") {
      quote = char;
      continue;
    }
    if (char === "{") depth += 1;
    if (char === "}") depth -= 1;
    if (char !== "\n" || depth !== 0) continue;
    const key = /^\s*(?:['"]([^'"]+)['"]|([A-Za-z0-9_-]+))\s*:\s*\{/.exec(source.slice(index + 1))?.slice(1).find(Boolean);
    if (key) keys.push(key);
  }
  return new Set(keys);
}

const literalDataPanelKeys = (portfolio) => new Set(
  [...portfolio.matchAll(/\bdata-panel="([^"]+)"/g)].map((match) => match[1]).filter((key) => !key.includes("${")),
);

const literalOpenPanelKeys = (portfolio) => new Set(
  [...portfolio.matchAll(/\bopenPanel\((['"])([^'"]+)\1\)/g)].map((match) => match[2]),
);

function matchingBrace(source, openAt) {
  let depth = 0;
  let quote = null;
  let lineComment = false;
  let blockComment = false;
  for (let index = openAt; index < source.length; index += 1) {
    const char = source[index];
    const next = source[index + 1];
    if (lineComment) {
      if (char === "\n") lineComment = false;
      continue;
    }
    if (blockComment) {
      if (char === "*" && next === "/") {
        blockComment = false;
        index += 1;
      }
      continue;
    }
    if (quote) {
      if (char === "\\") index += 1;
      else if (char === quote) quote = null;
      continue;
    }
    if (char === "/" && next === "/") {
      lineComment = true;
      index += 1;
      continue;
    }
    if (char === "/" && next === "*") {
      blockComment = true;
      index += 1;
      continue;
    }
    if (char === "'" || char === '"' || char === "`") {
      quote = char;
      continue;
    }
    if (char === "{") depth += 1;
    if (char === "}" && --depth === 0) return index;
  }
  return -1;
}

function detailFixtureSource(portfolio, fixture) {
  const templateStart = portfolio.indexOf("const TPL = {");
  assert.notEqual(templateStart, -1, "shipping detail template registry must remain present");
  const key = escapeRegExp(fixture);
  const match = new RegExp(`(?:^|\\n)\\s*(?:['\"]${key}['\"]|${key})\\s*:\\s*\\{`, "m").exec(portfolio.slice(templateStart));
  assert.ok(match, `missing detail source for ${fixture}`);
  const start = templateStart + match.index + match[0].lastIndexOf("{");
  const end = matchingBrace(portfolio, start);
  assert.notEqual(end, -1, `unterminated detail source for ${fixture}`);
  return portfolio.slice(start, end + 1);
}

function cardFixtureSource(portfolio, fixture) {
  const match = new RegExp(`<div\\b(?=[^>]*class="[^"]*\\bcard\\b)(?=[^>]*data-panel="${escapeRegExp(fixture)}")[^>]*>`, "i").exec(portfolio);
  assert.ok(match, `missing in-context card source for ${fixture}`);
  const tags = /<div\b[^>]*>|<\/div\s*>/gi;
  tags.lastIndex = match.index;
  let depth = 0;
  for (let tag = tags.exec(portfolio); tag; tag = tags.exec(portfolio)) {
    depth += /^<div\b/i.test(tag[0]) ? 1 : -1;
    if (depth === 0) return { source: portfolio.slice(match.index, tags.lastIndex), index: match.index };
  }
  assert.fail(`unterminated in-context card source for ${fixture}`);
}

/* This observer derives evidence from the shipping card markup and the TPL
   fields consumed by openPanel; it never copies the registry's expectations.
   It proves structural/semantic wiring, while pixel-level layout remains a
   browser-review responsibility. */
function observedShippingFixture(portfolio, scenario) {
  const card = cardFixtureSource(portfolio, scenario.fixture);
  const detail = detailFixtureSource(portfolio, scenario.fixture);
  const blocks = new Set();
  const detailKind = /\bkind\s*:\s*['"](active|resolved)['"]/.exec(detail)?.[1];
  const resolvedScreen = portfolio.indexOf('id="screen-resolved"');
  const cardKind = card.index > resolvedScreen ? "resolved" : "active";
  const hasRows = /\b(?:rows|entryTabs)\s*:/.test(detail);
  const hasDetailProgress = /\bstreakNav\s*:\s*true/.test(detail) || /\bmetrics\s*:/.test(detail);

  if (/class="[^"]*\b(?:fid|sr-identity)\b/.test(card.source) && /\bbrand\s*:/.test(detail)) blocks.add("identity");
  if (detailKind && detailKind === cardKind) blocks.add("status");
  if (/class="[^"]*\b(?:metric|sr-dots)\b/.test(card.source) && hasDetailProgress) blocks.add("metrics");
  if (/<button\b/.test(card.source) && /\bcta\s*:/.test(detail)) blocks.add("actions");

  if (hasRows && /\blistType\s*:\s*['"]mentions['"]/.test(detail)) blocks.add("pick-list");
  if (hasRows && /\b(?:mention|mentioned|listening|earnings[ -]call|call record|phrase result)\b/i.test(detail)) blocks.add("phrase-evidence");
  if (hasRows && /(?:\bOfficial result\b|official outcome|official confirmation|ceremony|(?:^|[ '\"])(?:Yes|No)(?:\b|\s*['"]))/im.test(detail)) blocks.add("outcome-evidence");
  if (hasRows && /(?:\bPrize pool\b|\bBest position\b|\bPosition\b)[\s\S]*(?:\bTier\s*\d\b|\bTiebreaker\b|\bQB\s*•|\bFavorites\s*•)/i.test(detail)) blocks.add("contest-roster");
  if (/\bentryTabs\s*:/.test(detail)) blocks.add("contest-entry-switcher");
  if (hasRows && /\blistType\s*:\s*['"](?:legs|mwindows)['"]/.test(detail)) blocks.add("window-groups");
  if (hasRows && /\blistHead\s*:\s*\[['"]Your predictions['"],\s*['"]Result['"]\]/.test(detail) && /\b(?:pwordmark|PLOGO|PSTREAKS|STREAK_PICKS)\b|\bshareLabel\s*:\s*['"]Streaks['"]/.test(detail)) blocks.add("streak-history");
  if (blocks.has("streak-history") && (/\bstreakNav\s*:\s*true/.test(detail) || /(?:25\/25|in a row|Result)/.test(detail))) blocks.add("streak-progress");

  const fixtureSource = `${card.source}\n${detail}`;
  const contestCustomerResult = blocks.has("contest-roster") && detailKind === "resolved"
    ? /\[\s*['"][^'"]+['"]\s*,\s*['"]Won['"]|\bbrand\s*:\s*pbrand\([^)]*,\s*['"]Won(?:\s*•[^'"]*)?['"]/.test(detail)
      ? "won"
      : /\bOut of money\b|\[\s*['"]\$0(?:\.00)?['"]\s*,\s*['"]Prize['"]|\[\s*['"]-\$[^'"]+['"]\s*,\s*['"]Net result['"]/.test(detail)
        ? "lost"
        : undefined
    : undefined;
  let financialMeaning;
  if (scenario.id === "nfl-correction") financialMeaning = "recalculated";
  else if (blocks.has("contest-roster")) financialMeaning = "not-applicable";
  else if (blocks.has("streak-history")) {
    financialMeaning = /\[\s*['"][^'"]+['"]\s*,\s*['"]Won['"]/.test(detail)
      ? "won"
      : detailKind === "active" ? "potential-payout" : "not-applicable";
  } else if (/recalculat/i.test(fixtureSource)) financialMeaning = "recalculated";
  else if (/\b(?:void|push|refund)/i.test(fixtureSource) && /\bReturned\b|\bRefunded\b/i.test(fixtureSource)) financialMeaning = "refund";
  else if (/\bbrand\s*:[^\n]*['"]Lost['"]|Stat corrected • Lost|\bLost\b[\s\S]*\$0|['"]\$?0(?:\.00)?['"]\s*,\s*['"]Returned['"]/i.test(fixtureSource)) financialMeaning = "lost";
  else if (/\[\s*['"][^'"]+['"]\s*,\s*['"]Won['"]/.test(detail)) financialMeaning = "won";
  else if (detailKind === "active") financialMeaning = "potential-payout";
  else financialMeaning = "not-applicable";

  return { blocks, financialMeaning, contestCustomerResult };
}

test("Portfolio registry matches the locked conservation baseline exactly", async () => {
  const [{ PORTFOLIO_SCENARIOS }, baselineSource, protectionSource, conservation] = await Promise.all([
    registryModule,
    read("docs/handoff/portfolio-scenario-baseline.json"),
    read("docs/handoff/portfolio-state-change-approvals.json"),
    read("docs/handoff/portfolio-state-conservation.md"),
  ]);
  const baseline = JSON.parse(baselineSource);
  const protection = JSON.parse(protectionSource);
  assertBaselineGovernance({ baseline, protection, conservation });

  for (const [scenarioId, addition] of Object.entries(baseline.additionDocumentation)) {
    const documentation = await read(addition.documentedIn);
    assert.match(documentation, new RegExp(`\\b${scenarioId.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`), `${scenarioId} must appear in its declared documentation`);
  }

  const actual = Object.fromEntries(PORTFOLIO_SCENARIOS.map((scenario) => [scenario.id, scenarioBaselineRecord(scenario)]));
  assert.deepEqual(actual, baseline.scenarios, "the runtime registry must match the governed baseline");

  const protectedIds = new Set(Object.keys(protection.protectedScenarios));
  const protectedReview = Object.fromEntries(PORTFOLIO_SCENARIOS.filter(({ id }) => protectedIds.has(id)).map((scenario) => [scenario.id, protectedReviewSemantics(scenario)]));
  const originalProtectedReview = structuredClone(protectedReview);
  Object.assign(originalProtectedReview, {
    "nfl-forfeit": { label: "Sports · Operations · Forfeit", groupLabel: "Operations", choiceLabel: "Forfeit", result: null },
    "mentions-single-active": { label: "Mentions · Single selection · Active", groupLabel: "Single selection", choiceLabel: "Active", result: null },
    "culture-binary-resolved": { label: "Culture / general · Binary · Resolved", groupLabel: "Binary", choiceLabel: "Resolved", result: null },
    "culture-awards-resolved": { label: "Culture / general · Multi-outcome · Resolved", groupLabel: "Multi-outcome", choiceLabel: "Resolved", result: null },
    "contest-resolved-one": { label: "Contest · Resolved · 1 entry", groupLabel: "1 entry", choiceLabel: "Resolved", result: null },
    "contest-resolved-multi": { label: "Contest · Resolved · Multiple entries", groupLabel: "Multiple entries", choiceLabel: "Resolved", result: null },
  });
  const protectedReviewDigest = createHash("sha256").update(canonicalJson(originalProtectedReview)).digest("hex");
  assert.equal(protectedReviewDigest, PROTECTED_REVIEW_SEMANTICS_DIGEST, "an original protected Portfolio result or reviewer label changed outside the explicitly approved normalizations");
  assert.deepEqual(
    protectedReview["mentions-single-active"],
    { label: "Mentions · Single selection · Scheduled", groupLabel: "Single selection", choiceLabel: "Scheduled", result: null },
    "the approved Active-to-Scheduled consolidation must keep the Nvidia fixture while removing the duplicate pre-call label",
  );
  assert.deepEqual(
    Object.fromEntries(["culture-binary-resolved", "culture-awards-resolved", "contest-resolved-one", "contest-resolved-multi"].map((id) => [id, protectedReview[id]])),
    {
      "culture-binary-resolved": { label: "Culture / general · Binary · Won", groupLabel: "Binary", choiceLabel: "Won", result: "won" },
      "culture-awards-resolved": { label: "Culture / general · Multi-outcome · Won", groupLabel: "Multi-outcome", choiceLabel: "Won", result: "won" },
      "contest-resolved-one": { label: "Contest · Won · 1 entry", groupLabel: "1 entry", choiceLabel: "Won", result: "won" },
      "contest-resolved-multi": { label: "Contest · Out of money · Multiple entries", groupLabel: "Multiple entries", choiceLabel: "Out of money", result: "lost" },
    },
    "the explicitly requested Resolved-to-result normalization must remain visible and exact",
  );
});

test("Portfolio baseline governance fails closed for unapproved destructive changes", async () => {
  const [baselineSource, protectionSource, conservation] = await Promise.all([
    read("docs/handoff/portfolio-scenario-baseline.json"),
    read("docs/handoff/portfolio-state-change-approvals.json"),
    read("docs/handoff/portfolio-state-conservation.md"),
  ]);
  const baseline = JSON.parse(baselineSource);
  const protection = JSON.parse(protectionSource);
  const mutate = (update) => {
    const candidate = structuredClone(baseline);
    update(candidate);
    return () => assertBaselineGovernance({ baseline: candidate, protection, conservation });
  };

  assert.throws(mutate((candidate) => delete candidate.scenarios["nfl-single-pregame"]), /changed without an explicit product-owner approval/);
  assert.throws(mutate((candidate) => { candidate.scenarios["nfl-single-pregame"].mapping[2] = "replacement-fixture"; }), /changed without an explicit product-owner approval/);
  assert.throws(mutate((candidate) => { candidate.scenarios["nfl-single-pregame"].mapping[3] = "local-audit"; }), /changed without an explicit product-owner approval/);
  assert.throws(mutate((candidate) => { candidate.scenarios["nfl-combo-live"].semanticContract.axes.pickCount.max = 8; }), /changed without an explicit product-owner approval/);
  assert.throws(mutate((candidate) => { candidate.scenarios["contest-resolved-multi"].semanticContract.axes.entryCount = "one"; }), /changed without an explicit product-owner approval/);
  assert.throws(mutate((candidate) => { candidate.scenarios["crypto-multi-window-lost"].semanticContract.rendererComposition = "single-window"; }), /changed without an explicit product-owner approval/);
  assert.throws(mutate((candidate) => { candidate.scenarios["nfl-single-won"].semanticContract.expectations.financialMeaning = "lost"; }), /changed without an explicit product-owner approval/);
  assert.throws(mutate((candidate) => { candidate.scenarios["new-state"] = structuredClone(candidate.scenarios["nfl-single-pregame"]); }), /needs additionDocumentation/);

  const tamperedProtection = structuredClone(protection);
  tamperedProtection.protectedScenarios["nfl-single-pregame"].mapping[2] = "replacement-fixture";
  assert.throws(() => assertBaselineGovernance({ baseline, protection: tamperedProtection, conservation }), /immutable 68-state protection snapshot changed/);

  const documentedAddition = structuredClone(baseline);
  documentedAddition.scenarios["new-state"] = structuredClone(documentedAddition.scenarios["nfl-single-pregame"]);
  documentedAddition.scenarios["new-state"].mapping[2] = "new-fixture";
  documentedAddition.scenarios["new-state"].semanticContract.legacyStateIds = ["new-state"];
  documentedAddition.additionDocumentation["new-state"] = {
    addedOn: "2026-08-12",
    documentedIn: "docs/handoff/portfolio-scenarios.md",
    summary: "Synthetic coverage proving the documented-addition path.",
  };
  assert.doesNotThrow(() => assertBaselineGovernance({ baseline: documentedAddition, protection, conservation }));

  const approvedRemap = structuredClone(baseline);
  const approvalLedger = structuredClone(protection);
  const before = protection.protectedScenarios["nfl-single-pregame"];
  const after = structuredClone(before);
  after.mapping[2] = "replacement-fixture";
  approvedRemap.scenarios["nfl-single-pregame"] = after;
  approvalLedger.approvedChanges.push({
    decisionId: "PORT-D999",
    scenarioId: "nfl-single-pregame",
    changeType: "remap",
    from: before,
    to: after,
    status: "approved",
    approvedBy: "Example Owner",
    approvedOn: "2026-08-12",
    approvalReference: "TEST-APPROVAL-999",
    rationale: "Synthetic coverage proving the explicit approval path.",
  });
  const conservationWithApproval = `${conservation}\n| PORT-D999 | nfl-single-pregame | Synthetic fixture remap | TEST-APPROVAL-999 | Approved |\n`;
  assert.doesNotThrow(() => assertBaselineGovernance({ baseline: approvedRemap, protection: approvalLedger, conservation: conservationWithApproval }));

  const approvedSemanticChange = structuredClone(baseline);
  const semanticApprovalLedger = structuredClone(protection);
  const semanticBefore = protection.protectedScenarios["nfl-combo-live"];
  const semanticAfter = structuredClone(semanticBefore);
  semanticAfter.semanticContract.axes.pickCount.max = 8;
  approvedSemanticChange.scenarios["nfl-combo-live"] = semanticAfter;
  semanticApprovalLedger.approvedChanges.push({
    decisionId: "PORT-D998",
    scenarioId: "nfl-combo-live",
    changeType: "semantic-change",
    from: semanticBefore,
    to: semanticAfter,
    status: "approved",
    approvedBy: "Example Owner",
    approvedOn: "2026-08-12",
    approvalReference: "TEST-APPROVAL-998",
    rationale: "Synthetic coverage proving the semantic approval path.",
  });
  const conservationWithSemanticApproval = `${conservation}\n| PORT-D998 | nfl-combo-live | Synthetic pick-range change | TEST-APPROVAL-998 | Approved |\n`;
  assert.doesNotThrow(() => assertBaselineGovernance({ baseline: approvedSemanticChange, protection: semanticApprovalLedger, conservation: conservationWithSemanticApproval }));
});

test("Portfolio registry includes every required domain and Streaks state", async () => {
  const [{ PORTFOLIO_SCENARIOS, PORTFOLIO_SCENARIOS_BY_DOMAIN, PORTFOLIO_REGISTRY_ERRORS }, registry] = await Promise.all([registryModule, read("app/portfolio/registry.ts")]);
  assert.equal(PORTFOLIO_SCENARIOS.length, 92, "the live registry must retain 67 protected originals after the approved retirement and all 25 documented additions");
  assert.deepEqual(Object.keys(PORTFOLIO_SCENARIOS_BY_DOMAIN), ["sports", "mentions", "crypto", "culture", "contests", "streaks"]);
  assert.equal(PORTFOLIO_SCENARIOS_BY_DOMAIN.master, undefined, "Master must remain outside the executable domain registry");
  for (const domain of ["sports", "mentions", "crypto", "culture", "contests", "streaks"]) {
    assert.ok(PORTFOLIO_SCENARIOS_BY_DOMAIN[domain]?.length, `${domain} must have a non-optional registry collection`);
  }
  for (const id of ["streak-ready", "streak-voided", "streak-pending", "streak-completed", "streak-expired", "streak-ended"]) {
    assert.match(registry, new RegExp(`"${id}"`));
  }
  assert.match(registry, /if \(ids\.has\(scenario\.id\)\) errors\.push\(`Duplicate scenario id:/);
  assert.match(registry, /Missing conservation mapping/);
  assert.match(registry, /Missing parity group/);
  assert.match(registry, /Incomplete viewport coverage/);
  assert.match(registry, /Invalid zero-pick range/);
  assert.match(registry, /Unlabelled local audit/);
  assert.deepEqual(PORTFOLIO_REGISTRY_ERRORS, [], "the executable registry validator must pass");
});

test("Portfolio result completeness is shape-aware and fails closed", async () => {
  const {
    PORTFOLIO_RESULT_COMPLETENESS_MATRIX,
    PORTFOLIO_RESULT_SHAPE_REQUIREMENTS,
    PORTFOLIO_LIFECYCLE_SHAPE_REQUIREMENTS,
    PORTFOLIO_SCENARIOS,
    validatePortfolioLifecycleCompleteness,
    validatePortfolioResultCompleteness,
  } = await registryModule;

  assert.deepEqual(
    PORTFOLIO_RESULT_SHAPE_REQUIREMENTS.map(({ domain, axes, requiredResults }) =>
      `${domain}:${Object.entries(axes).map(([axis, value]) => `${axis}=${value}`).join(",")}:${requiredResults.join(",")}`),
    [
      "sports:family=single,market=Moneyline:won,lost",
      "sports:family=single,market=Spread / puck line:won,lost",
      "sports:family=single,market=Full-game total:won,lost",
      "sports:family=single,market=Game props:won,lost",
      "sports:family=single,market=Player props:won,lost",
      "sports:family=combo:won,lost,voided",
      "mentions:family=multiple:won,lost,voided",
      "crypto:composition=single-window:won,lost,voided",
      "crypto:composition=multi-window:won,lost,voided",
      "culture:family=general-binary:won,lost,voided",
      "culture:family=binary:won,lost,voided",
      "culture:family=multi-outcome:won,lost,voided",
      "contests:entryCount=one:won,lost",
      "contests:entryCount=multiple:won,lost",
      "streaks:family=resolved:won,lost",
    ],
    "an applicability row must not disappear silently",
  );
  assert.deepEqual(
    PORTFOLIO_RESULT_COMPLETENESS_MATRIX.map(({ domain, results }) => [domain, results.won.status, results.lost.status, results.voided.status]),
    [
      ["sports", "covered", "covered", "covered"],
      ["mentions", "covered", "covered", "covered"],
      ["crypto", "covered", "covered", "covered"],
      ["culture", "covered", "covered", "covered"],
      ["contests", "covered", "covered", "decision-required"],
      ["streaks", "covered", "covered", "not-applicable"],
    ],
  );
  assert.deepEqual(validatePortfolioResultCompleteness(), []);
  assert.equal(PORTFOLIO_LIFECYCLE_SHAPE_REQUIREMENTS.length, 6, "all five Sports single selection types plus Combo need pregame/live requirements");
  assert.deepEqual(validatePortfolioLifecycleCompleteness(), []);

  const withoutLiveGameProp = PORTFOLIO_SCENARIOS.filter(({ id }) => id !== "nfl-game-prop-live");
  assert.match(validatePortfolioLifecycleCompleteness(withoutLiveGameProp).join("\n"), /sports · Game props · live/, "a lifecycle gap for one selection type must not be masked by another Sports market");

  for (const [scenarioId, expectedError] of [
    ["general-binary-no-won", /culture · Standalone Yes \/ No · won/],
    ["general-binary-no-lost", /culture · Standalone Yes \/ No · lost/],
    ["culture-binary-lost", /culture · Binary · lost/],
    ["culture-awards-lost", /culture · Multi-outcome · lost/],
    ["contest-lost-one", /contests · 1 entry · lost/],
    ["contest-won-multi", /contests · Multiple entries · won/],
    ["nfl-spread-won", /sports · Spread \/ puck line · won/],
    ["nfl-spread-lost", /sports · Spread \/ puck line · lost/],
    ["nfl-total-lost", /sports · Full-game total · lost/],
    ["nfl-game-prop-won", /sports · Game props · won/],
    ["nfl-game-prop-lost", /sports · Game props · lost/],
    ["nfl-prop-won", /sports · Player props · won/],
  ]) {
    const withoutRequiredCell = PORTFOLIO_SCENARIOS.filter(({ id }) => id !== scenarioId);
    assert.match(validatePortfolioResultCompleteness(withoutRequiredCell).join("\n"), expectedError, `${scenarioId} must remain a required result cell`);
  }

  const genericResolved = structuredClone(PORTFOLIO_SCENARIOS);
  const genericCulture = genericResolved.find(({ id }) => id === "culture-binary-resolved");
  delete genericCulture.result;
  genericCulture.choiceLabel = "Resolved";
  assert.match(validatePortfolioResultCompleteness(genericResolved).join("\n"), /Generic resolved lifecycle needs explicit result metadata: culture-binary-resolved/);

  const wrongFinancialMeaning = structuredClone(PORTFOLIO_SCENARIOS);
  wrongFinancialMeaning.find(({ id }) => id === "culture-binary-lost").expectations.financialMeaning = "won";
  assert.match(validatePortfolioResultCompleteness(wrongFinancialMeaning).join("\n"), /Rendered financial result drift: culture-binary-lost · lost · won/);
});

test("every shipping scenario has paired in-context card and detail hooks", async () => {
  const { PORTFOLIO_SCENARIOS } = await registryModule;
  const portfolio = await read("public/portfolio/index.html");
  for (const { id, fixture, provenance } of PORTFOLIO_SCENARIOS) {
    if (provenance !== "shipping") continue;
    assert.match(portfolio, new RegExp(`data-panel="${fixture}"`));
    assert.match(portfolio, new RegExp(`['"]?${fixture.replaceAll("-", "[-]?")}['"]?\\s*:`), `${id} must retain a matching shipping detail template`);
  }
});

test("shipping detail templates are reverse-closed against the registry or an explicit classification", async () => {
  const [
    { PORTFOLIO_SCENARIOS },
    { PORTFOLIO_SHIPPING_TEMPLATE_EXCEPTIONS },
    portfolio,
  ] = await Promise.all([
    registryModule,
    shippingTemplateClassificationModule,
    read("public/portfolio/index.html"),
  ]);

  const templates = portfolioTemplateKeys(portfolio);
  const dataPanels = literalDataPanelKeys(portfolio);
  const openPanels = literalOpenPanelKeys(portfolio);
  const shippingScenarios = PORTFOLIO_SCENARIOS.filter(({ provenance }) => provenance === "shipping");
  const shippingFixtures = new Set(shippingScenarios.map(({ fixture }) => fixture));
  const scenariosById = new Map(PORTFOLIO_SCENARIOS.map((scenario) => [scenario.id, scenario]));
  const exceptionsByKey = new Map(PORTFOLIO_SHIPPING_TEMPLATE_EXCEPTIONS.map((exception) => [exception.key, exception]));

  assert.equal(exceptionsByKey.size, PORTFOLIO_SHIPPING_TEMPLATE_EXCEPTIONS.length, "reverse-closure classifications must not repeat a template key");
  assert.deepEqual(
    Object.fromEntries(["count-variant", "phase-gated", "shared-partial", "decision-required-gap"].map((classification) => [
      classification,
      PORTFOLIO_SHIPPING_TEMPLATE_EXCEPTIONS.filter((exception) => exception.classification === classification).length,
    ])),
    { "count-variant": 2, "phase-gated": 1, "shared-partial": 10, "decision-required-gap": 15 },
    "the reviewed reverse-closure inventory changed; classify and review every addition instead of silently widening the exception set",
  );

  const unmatchedTemplates = [...templates].filter((key) => !shippingFixtures.has(key)).sort();
  assert.deepEqual(
    unmatchedTemplates,
    [...exceptionsByKey.keys()].sort(),
    "every TPL-only key must have exactly one reviewed reverse-closure classification",
  );

  assert.deepEqual([...dataPanels].filter((key) => !templates.has(key)).sort(), [], "every literal data-panel hook must resolve to a TPL detail");
  assert.deepEqual([...openPanels].filter((key) => !templates.has(key)).sort(), [], "every literal openPanel hook must resolve to a TPL detail");

  for (const scenario of shippingScenarios) {
    assert.ok(templates.has(scenario.fixture), `${scenario.id} must retain its shipping detail template`);
    assert.ok(dataPanels.has(scenario.fixture), `${scenario.id} must retain its literal in-context card hook`);
    cardFixtureSource(portfolio, scenario.fixture);
    detailFixtureSource(portfolio, scenario.fixture);
  }

  for (const exception of PORTFOLIO_SHIPPING_TEMPLATE_EXCEPTIONS) {
    assert.ok(exception.rationale.trim().length >= 20, `${exception.key} needs a meaningful reverse-closure rationale`);
    const observedReachability = dataPanels.has(exception.key)
      ? "literal-data-panel"
      : openPanels.has(exception.key)
        ? "literal-open-panel"
        : "template-only";
    assert.equal(observedReachability, exception.reachability, `${exception.key} reachability drifted`);

    if (exception.classification === "count-variant" || exception.classification === "shared-partial") {
      const related = scenariosById.get(exception.relatedScenarioId);
      assert.ok(related?.provenance === "shipping", `${exception.key} must point to an existing shipping scenario`);
    }
    if (exception.classification === "phase-gated") {
      assert.ok(Number.isInteger(exception.minimumPhase) && exception.minimumPhase > 0, `${exception.key} needs an explicit minimum phase`);
      const openingTag = cardFixtureSource(portfolio, exception.key).source.match(/^<div\b[^>]*>/)?.[0] ?? "";
      assert.match(openingTag, new RegExp(`\\bdata-min-phase="${exception.minimumPhase}"`), `${exception.key} must retain its declared phase gate`);
    }
    if (exception.classification === "shared-partial") {
      assert.equal(exception.mechanic, "roster", `${exception.key} must remain an explicitly partial roster-category example`);
    }
    if (exception.classification === "decision-required-gap") {
      assert.ok(exception.mechanic, `${exception.key} must name the unresolved contest mechanic`);
      assert.equal(exception.relatedScenarioId, undefined, `${exception.key} must not masquerade as a registered scenario before the product decision`);
    }
  }

  const unreachableTemplates = [...templates].filter((key) => !dataPanels.has(key) && !openPanels.has(key)).sort();
  assert.deepEqual(unreachableTemplates, ["x-personality-live"], "new unreachable templates must fail until explicitly reviewed and classified");
  assert.equal(exceptionsByKey.get("x-personality-live")?.reachability, "template-only");
});

test("shipping card and detail source independently satisfy registry anatomy and financial meaning", async () => {
  const { PORTFOLIO_SCENARIOS } = await registryModule;
  const portfolio = await read("public/portfolio/index.html");
  assert.match(portfolio, /const detailBrand = refundOnlySummary[\s\S]*?: t\.brand;/, "the observed brand field must remain connected to rendered identity");
  assert.match(portfolio, /class="pv-brand">\$\{detailBrand\}/, "the resolved detail brand must remain connected to rendered identity");
  assert.match(portfolio, /const panelMetrics = \(t\.metrics\|\|\[\]\)/, "the observed metrics field must remain connected to rendered metrics");
  assert.match(portfolio, /const activeRows = \(et \? et\[panelEntryTab\]\.rows : t\.rows\)/, "the observed rows must remain connected to rendered evidence");
  assert.match(portfolio, /class="pv-btn \$\{t\.cta\.cls/, "the observed CTA field must remain connected to rendered actions");
  assert.match(portfolio, /const et = t\.entryTabs;/, "the observed entryTabs field must remain connected to the rendered detail switcher");
  assert.match(portfolio, /class="pv-etabs"/, "the multiple-entry detail switcher must remain rendered as interactive anatomy");
  assert.match(portfolio, /key==='sgp-recalc'[\s\S]{0,900}subtitle=`\$\{portfolioPickLabel\(count\)\} • Sep 13`[\s\S]{0,300}Won • recalculated/, "parameterized partial-void combos keep the card subheader concise while preserving settlement meaning in detail");
  assert.doesNotMatch(portfolio, /Vikings @ Dolphins Combo<\/div><div class="fs">Sep 13 • Recalculated/, "the fixed card must not repeat recalculated in its subheader");

  for (const scenario of PORTFOLIO_SCENARIOS) {
    if (scenario.provenance !== "shipping") continue;
    const observed = observedShippingFixture(portfolio, scenario);
    for (const block of scenario.expectations.requiredBlocks) {
      assert.ok(observed.blocks.has(block), `${scenario.id} shipping source is missing required ${block}`);
    }
    for (const block of scenario.expectations.prohibitedBlocks) {
      assert.ok(!observed.blocks.has(block), `${scenario.id} shipping source unexpectedly renders prohibited ${block}`);
    }
    assert.equal(observed.financialMeaning, scenario.expectations.financialMeaning, `${scenario.id} shipping financial meaning drifted`);
    if (scenario.archetype === "contest-entry") {
      assert.equal(
        observed.contestCustomerResult,
        scenario.result,
        `${scenario.id} shipping prize/result evidence drifted from its registered customer result`,
      );
    }
  }
});

test("single-choice anytime-touchdown Portfolio surfaces do not repeat the market label", async () => {
  const portfolio = await read("public/portfolio/index.html");
  for (const [fixture, player] of [
    ["phi-atd-pre", "A.J. Brown"],
    ["kelce-atd-single", "Travis Kelce"],
    ["brown-atd-won", "A.J. Brown"],
  ]) {
    const card = cardFixtureSource(portfolio, fixture).source;
    const detail = detailFixtureSource(portfolio, fixture);
    assert.match(card, /class="ft">Anytime touchdown<\/div>/, `${fixture} card must lead with the market once`);
    assert.match(card, new RegExp(`class="fs">[\\s\\S]*${escapeRegExp(player)}`), `${fixture} card must identify the player in supporting copy`);
    assert.doesNotMatch(card, new RegExp(`class="ft">${escapeRegExp(player)} anytime touchdown`, "i"), `${fixture} card must not combine the repeated market with the player`);
    assert.match(detail, /'Anytime touchdown'/, `${fixture} detail must lead with the market once`);
    assert.match(detail, new RegExp(`label:'${escapeRegExp(player)}'`), `${fixture} detail pick row must be player-only`);
    assert.doesNotMatch(detail, new RegExp(`(?:^|[,{}]\\s*)label:'${escapeRegExp(player)}[^']*anytime`, "i"), `${fixture} detail row must not repeat the market`);
  }
  assert.match(portfolio, /class="optchip">A\.J\. Brown anytime TD<\/span>/, "standalone combo chips must retain touchdown context");
});

test("live player-prop Portfolio support keeps the clock and omits game score", async () => {
  const portfolio = await read("public/portfolio/index.html");
  for (const fixture of ["kelce-atd-single", "mahomes-passing-single", "cook-rush-under"]) {
    const card = cardFixtureSource(portfolio, fixture).source;
    const detail = detailFixtureSource(portfolio, fixture);
    assert.match(card, /Q3 7:12/, `${fixture} card must retain the live game clock`);
    assert.match(detail, /Q3 7:12/, `${fixture} detail must retain the live game clock`);
    assert.doesNotMatch(card, /BUF 17\s*[–-]\s*KC 20/, `${fixture} card must omit game score for a single-player prop`);
    assert.doesNotMatch(detail, /BUF 17\s*[–-]\s*KC 20/, `${fixture} detail must omit game score for a single-player prop`);
  }
});

test("local Crypto audit presentations independently satisfy their registry semantics", async () => {
  const [{ PORTFOLIO_SCENARIOS }, { buildLocalCryptoAuditPresentation }, page] = await Promise.all([
    registryModule,
    localAuditModule,
    read("app/page.tsx"),
  ]);
  const localScenarios = PORTFOLIO_SCENARIOS.filter(({ provenance }) => provenance === "local-audit");
  assert.deepEqual(localScenarios.map(({ id }) => id), [
    "crypto-single-window-settling",
    "crypto-single-window-voided",
    "crypto-multi-window-settling",
    "crypto-multi-window-lost",
    "crypto-multi-window-voided",
  ]);
  assert.match(page, /const presentation = buildLocalCryptoAuditPresentation/);
  assert.match(page, /presentation\.metrics\.map/);
  assert.match(page, /presentation\.rows\.map/);

  for (const scenario of localScenarios) {
    const presentation = buildLocalCryptoAuditPresentation({
      lifecycle: scenario.lifecycle,
      composition: scenario.composition,
    });
    const isMultiAsset = scenario.composition === "multi-window";
    const expectedAmount = isMultiAsset ? "$50" : "$10";
    const expectedWindowCount = isMultiAsset ? 2 : 8;
    const observedBlocks = new Set();
    if (presentation.title && presentation.context) observedBlocks.add("identity");
    if (presentation.status && presentation.statusState) observedBlocks.add("status");
    if (presentation.metrics.length) observedBlocks.add("metrics");
    if (presentation.rows.length && presentation.rows.every(({ label, result }) => label && result)) observedBlocks.add("window-groups");
    if (presentation.actions?.length) observedBlocks.add("actions");

    const metricLabels = presentation.metrics.map(({ label }) => label.toLowerCase());
    const financialMeaning = metricLabels.includes("refunded") ? "refund"
      : metricLabels.includes("won") ? "won"
        : presentation.statusState === "lost" ? "lost"
          : metricLabels.includes("potential payout") ? "potential-payout"
            : "not-applicable";

    for (const block of scenario.expectations.requiredBlocks) {
      assert.ok(observedBlocks.has(block), `${scenario.id} local audit is missing required ${block}`);
    }
    for (const block of scenario.expectations.prohibitedBlocks) {
      assert.ok(!observedBlocks.has(block), `${scenario.id} local audit unexpectedly renders prohibited ${block}`);
    }
    assert.equal(financialMeaning, scenario.expectations.financialMeaning, `${scenario.id} local audit financial meaning drifted`);
    assert.ok(presentation.metrics.some(({ label, value }) => label === "Amount" && value === expectedAmount), `${scenario.id} must retain its submitted amount`);
    assert.ok(presentation.metrics.some(({ label, value }) => label === "Windows" && value === String(expectedWindowCount)), `${scenario.id} must expose its actual window count`);
    assert.equal(presentation.rows.length, expectedWindowCount, `${scenario.id} must render one row per actual window`);
    assert.equal(
      presentation.context,
      isMultiAsset ? "BTC + ETH + SOL · 2 windows" : "Crypto · 8 windows",
      `${scenario.id} must name the actual shipping shape instead of the legacy composition key`,
    );
    for (const { label } of presentation.rows) {
      assert.match(label, /BTC/, `${scenario.id} must retain BTC in every window`);
      if (isMultiAsset) {
        assert.match(label, /ETH/, `${scenario.id} must retain ETH in every multi-asset window`);
        assert.match(label, /SOL/, `${scenario.id} must retain SOL in every multi-asset window`);
      } else {
        assert.doesNotMatch(label, /ETH|SOL/, `${scenario.id} must remain a one-asset fixture`);
      }
    }
    if (scenario.lifecycle === "voided") {
      assert.ok(presentation.metrics.some(({ label, value }) => label === "Refunded" && value === expectedAmount), `${scenario.id} must distinguish the refund from the submitted amount`);
      assert.ok(!presentation.metrics.some(({ label }) => label === "Returned"), `${scenario.id} must not repeat the refund under two labels`);
    }
    if (scenario.lifecycle === "lost") {
      assert.ok(!presentation.metrics.some(({ label, value }) => /return(?:ed)?/i.test(label) && /^\$?0(?:\.00)?$/.test(value)), `${scenario.id} must omit an empty zero-return metric`);
    }
  }
});

test("Mentions controls normalize composition and pick count without inventing or dropping scenarios", async () => {
  const [
    { PORTFOLIO_MENTION_SCENARIOS },
    {
      PORTFOLIO_MENTION_PARTIAL_VOID_ID,
      PORTFOLIO_MENTION_SCHEDULED_ID,
      PORTFOLIO_MENTION_SINGLE_ACTIVE_ID,
      PORTFOLIO_MENTION_VOID_ID,
      changePortfolioMentionComposition,
      normalizePortfolioMentionControlState,
      normalizePortfolioMentionPickCount,
      portfolioMentionComposition,
      portfolioMentionScenarioIsCompatible,
    },
  ] = await Promise.all([registryModule, controlInvariantsModule]);

  const scenariosById = new Map(PORTFOLIO_MENTION_SCENARIOS.map((scenario) => [scenario.id, scenario]));
  const single = scenariosById.get(PORTFOLIO_MENTION_SINGLE_ACTIVE_ID);
  assert.deepEqual(single?.axes.pickCount, { min: 1, max: 1 }, "the protected Nvidia single fixture must remain exactly one pick");
  assert.equal(single?.choiceLabel, "Scheduled", "the one-selection fixture must share the single Scheduled pre-call label instead of exposing Active");
  assert.deepEqual(
    normalizePortfolioMentionControlState(PORTFOLIO_MENTION_SINGLE_ACTIVE_ID, 8),
    { scenarioId: PORTFOLIO_MENTION_SINGLE_ACTIVE_ID, pickCount: 1, composition: "single" },
    "a stale multi-pick URL must not turn the standalone single fixture into an eight-pick entry",
  );
  assert.equal(portfolioMentionScenarioIsCompatible(PORTFOLIO_MENTION_SINGLE_ACTIVE_ID, 1), true);
  assert.equal(portfolioMentionScenarioIsCompatible(PORTFOLIO_MENTION_SINGLE_ACTIVE_ID, 2), false);
  assert.equal(portfolioMentionScenarioIsCompatible(PORTFOLIO_MENTION_SCHEDULED_ID, 1), false);
  assert.deepEqual(
    normalizePortfolioMentionControlState(PORTFOLIO_MENTION_SCHEDULED_ID, 1),
    { scenarioId: PORTFOLIO_MENTION_SINGLE_ACTIVE_ID, pickCount: 1, composition: "single" },
    "one-pick Scheduled links must use the shipping Nvidia fixture without exposing a second pre-call lifecycle",
  );

  const parameterized = PORTFOLIO_MENTION_SCENARIOS.filter(({ axes }) => axes.family === "multiple");
  assert.deepEqual(parameterized.map(({ id }) => id), [
    "mentions-scheduled",
    "mentions-live",
    "mentions-closed",
    "mentions-won",
    "mentions-lost",
    "mentions-partial-void",
    "mentions-void",
  ]);
  for (const scenario of parameterized) {
    assert.deepEqual(scenario.axes.pickCount, { min: 1, max: 9 }, `${scenario.id} must retain its protected parameter range`);
    for (let count = 2; count <= 9; count += 1) {
      assert.equal(portfolioMentionComposition(count), "multiple");
      assert.equal(portfolioMentionScenarioIsCompatible(scenario.id, count), true, `${scenario.id} must support ${count} picks`);
      assert.deepEqual(
        normalizePortfolioMentionControlState(scenario.id, count),
        { scenarioId: scenario.id, pickCount: count, composition: "multiple" },
      );
    }
  }

  assert.equal(portfolioMentionComposition(1), "single");
  assert.equal(portfolioMentionScenarioIsCompatible(PORTFOLIO_MENTION_PARTIAL_VOID_ID, 1), false);
  assert.deepEqual(
    normalizePortfolioMentionControlState(PORTFOLIO_MENTION_PARTIAL_VOID_ID, 1),
    { scenarioId: PORTFOLIO_MENTION_VOID_ID, pickCount: 1, composition: "single" },
    "voiding the only submitted pick must normalize to a full void rather than an impossible partial void",
  );
  assert.deepEqual(
    changePortfolioMentionComposition({ scenarioId: "mentions-live", requestedPickCount: 8, composition: "single" }),
    { scenarioId: "mentions-live", pickCount: 1, composition: "single" },
    "compatible lifecycle state must survive a composition change",
  );
  assert.deepEqual(
    changePortfolioMentionComposition({ scenarioId: "mentions-live", requestedPickCount: 1, composition: "multiple", lastMultiplePickCount: 8 }),
    { scenarioId: "mentions-live", pickCount: 8, composition: "multiple" },
    "returning to Multiple must restore the prior multi-pick count without losing lifecycle",
  );
  assert.deepEqual(
    changePortfolioMentionComposition({ scenarioId: PORTFOLIO_MENTION_SINGLE_ACTIVE_ID, requestedPickCount: 1, composition: "multiple", lastMultiplePickCount: 8 }),
    { scenarioId: PORTFOLIO_MENTION_SCHEDULED_ID, pickCount: 8, composition: "multiple" },
    "the standalone Active fixture must move to a real parameterized scenario when Multiple is selected",
  );

  for (const [requested, canonical] of [
    [0, 1],
    [-4, 1],
    [10, 9],
    [99, 9],
    [1.5, 1],
    [Number.NaN, 1],
    [Number.POSITIVE_INFINITY, 1],
  ]) {
    assert.equal(normalizePortfolioMentionPickCount(requested), canonical, `invalid direct-link count ${String(requested)} must canonicalize safely`);
  }
});

test("parity contracts have executable anatomy and financial expectations", async () => {
  const { PORTFOLIO_SCENARIOS, PORTFOLIO_PARITY_CONTRACTS } = await registryModule;
  assert.ok(Object.keys(PORTFOLIO_PARITY_CONTRACTS).length > 10);
  for (const scenario of PORTFOLIO_SCENARIOS) {
    assert.ok(scenario.expectations.requiredBlocks.length, `${scenario.id} needs required anatomy`);
    assert.ok(scenario.expectations.prohibitedBlocks.length, `${scenario.id} needs prohibited anatomy`);
    assert.ok(scenario.expectations.financialMeaning, `${scenario.id} needs financial meaning`);
    for (const group of scenario.parityGroups) assert.ok(PORTFOLIO_PARITY_CONTRACTS[group], `${scenario.id} has unknown parity group ${group}`);
  }
});

test("Portfolio state and documentation conservation policies are explicit", async () => {
  const [states, docs, discoveredSources, documentationBaselineSource] = await Promise.all([
    read("docs/handoff/portfolio-state-conservation.md"),
    read("docs/handoff/portfolio-documentation-conservation.md"),
    portfolioMarkdownSources(),
    read("docs/handoff/portfolio-documentation-baseline.json"),
  ]);
  const documentationBaseline = JSON.parse(documentationBaselineSource);
  assert.match(states, /Preserve every state by default/);
  assert.match(states, /decision for the product owner/i);
  assert.match(states, /Streaks is required Portfolio scope/);
  assert.match(states, /PORT-D006[\s\S]+Contest mechanic\/category axis/i);
  assert.match(states, /PORT-D007[\s\S]+Approved/);
  assert.match(states, /PORT-D008[\s\S]+Phase 6[\s\S]+Phase 0[\s\S]+Approved/);
  assert.match(docs, /Comprehensive source-discovery method/);
  assert.match(docs, /no returned source is intentionally omitted/i);
  assert.match(docs, /Behavioral documentation moves atomically[\s\S]+in-context card\/detail implementation/i);
  assert.equal(discoveredSources.length, 45, "the reviewed Portfolio Markdown inventory changed and must be reconciled");
  const inventoryTable = docs.slice(docs.indexOf("## Complete Markdown source inventory"), docs.indexOf("## Conservation and conflict rules"));
  const inventoriedSources = [...inventoryTable.matchAll(/^\| `([^`]+\.md)` \|/gm)].map(([, source]) => source).sort();
  assert.deepEqual(inventoriedSources, discoveredSources, "the Portfolio documentation ledger must contain exactly the currently discovered Markdown sources");
  for (const source of discoveredSources) {
    assert.ok(docs.includes(`| \`${source}\` |`), `${source} is missing from the Portfolio documentation conservation ledger`);
  }
  const normativeSources = [...inventoryTable.matchAll(/^\| `([^`]+\.md)` \| Normative \|/gm)].map(([, source]) => source).sort();
  assert.deepEqual(Object.keys(documentationBaseline.sources).sort(), normativeSources, "every and only normative Portfolio source needs protected content coverage");
  assert.ok(normativeSources.includes("docs/handoff/visual-regression-matrix.md"), "the required Portfolio visual plan must be protected as Normative");
  assert.ok(!normativeSources.includes("docs/handoff/evidence/verification-ledger.md"), "dated verification results must remain Evidence rather than becoming product contract");
  assert.match(docs, /PORT-D001[\s\S]+PORT-D006/, "the documentation ledger must carry every unresolved Portfolio decision");
  const protectedDocumentationDigest = createHash("sha256").update(canonicalJson(documentationBaseline.sources)).digest("hex");
  assert.equal(protectedDocumentationDigest, PROTECTED_DOCUMENTATION_DIGEST, "the protected Portfolio documentation snapshot changed; review the requirement diff before updating the anchored digest");
  for (const [source, protection] of Object.entries(documentationBaseline.sources)) {
    const content = protectedDocumentationContent(await read(source), protection.selection);
    const digest = createHash("sha256").update(content).digest("hex");
    assert.equal(digest, protection.sha256, `${source} lost or changed protected Portfolio documentation; reconcile the requirement and affected prototype before updating the snapshot`);
  }
});

test("Portfolio self-review records drift decisions and verification gates", async () => {
  const review = await read("docs/handoff/portfolio-drift-and-self-review.md");
  assert.match(review, /92 live scenarios/);
  assert.match(review, /protected 68/);
  assert.match(review, /Compact controls versus the documented visible-button contract/);
  assert.match(review, /Shipping renderer normalization/);
  assert.match(review, /Reviewer taxonomy:[\s\S]+Sports uses \*\*Operations\*\*[\s\S]+Standalone Yes\/No/);
  assert.match(review, /Terminal-status cue:[\s\S]+Contest cards now expose Won or Lost[\s\S]+Resolved[\s\S]+Settled/);
  assert.match(review, /PORT-D003 — Culture Void[\s\S]+Approved and implemented/);
  assert.match(review, /PORT-D004 — Contest Void[\s\S]+Decision required/);
  assert.match(review, /Share changes between primary and neutral emphasis/);
  assert.match(review, /Streak weather-history rows intentionally have no category artwork/);
  assert.match(review, /Dismissal behavior is not part of this open queue/);
  assert.match(review, /complete repository test command passed/);
  assert.match(review, /Visual evidence matrix \| Pending/);
  assert.match(review, /18 saved focused captures[\s\S]+historical\/superseded/);
  assert.match(review, /Update the shipping in-context card\/detail and the canonical review mapping in the same change/);
});
