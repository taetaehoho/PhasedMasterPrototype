import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

function sliceBetween(source, start, end) {
  const startIndex = source.indexOf(start);
  const endIndex = source.indexOf(end, startIndex + start.length);
  assert.ok(startIndex >= 0, `Missing start marker: ${start}`);
  assert.ok(endIndex > startIndex, `Missing end marker after: ${start}`);
  return source.slice(startIndex, endIndex);
}

test("the Universal Foundations slip review carries the baseline wallet fixtures plus first deposit", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const fixtures = sliceBetween(page, "const WALLET_FUNDING_FIXTURES", "const WALLET_FUNDING_SCENARIO_ORDER");
  const documentation = sliceBetween(page, "function SharedSlipScenarioDocumentation", "// See TradeTicket above");
  const fixtureKeys = [...fixtures.matchAll(/^\s{2}"([^"]+)":/gm)].map((match) => match[1]);

  assert.deepEqual(fixtureKeys, [
    "no-funds",
    "first-deposit",
    "no-picks",
    "no-credits",
    "credits-available",
    "credits-off",
    "credit-funded",
    "mixed-funded",
    "insufficient-picks",
    "credits-expiring",
    "cash-funded",
    "below-minimum",
    "payout-cap",
    "no-quote",
    "cash-shortfall",
    "submitting",
    "submitted",
  ]);
  assert.equal(new Set(fixtureKeys).size, 17, "baseline and first-deposit wallet fixtures must remain unique as well as complete");
  assert.match(page, /key: "funding", label: "Funding", hashId: "slip-funding", panelId: "slip-workspace-panel-funding"/);
  assert.match(page, /SLIP_WORKSPACE_LEGACY_HASH_IDS = \[[^\]]*"slip-funding"[^\]]*\]/);
  assert.match(documentation, /<h3>\{item\.title\}<\/h3>/);
  assert.match(page, /case "funding": return <WalletFundingScenarioSpecimen game=\{game\} \/>/);
  assert.match(documentation, /<SlipWorkspaceSupportSpecimen workspaceKey=\{item\.key\} game=\{game\} \/>/);
  assert.doesNotMatch(documentation, /<section[^>]*id="slip-funding"/, "Funding must remain inside the consolidated workspace rather than return as a standalone section");
});

test("funding matrix rows open the real interactive wallet specimen for every domain", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const auditMap = sliceBetween(page, "const WALLET_AUDIT_SCENARIOS", "const WALLET_FUNDING_DOMAIN_COPY");
  const domainExample = sliceBetween(page, "function SlipScenarioDomainExample", "function SlipScenarioExamples");

  for (const scenario of [
    "No funds",
    "First-deposit match eligible · New Aug 21",
    "Insufficient balance",
    "No bonus credits",
    "Bonus credits available",
    "Bonus credits off",
    "Credit-funded entry",
    "Credits + cash",
    "Credit pick minimum",
    "Credits expiring",
    "Cash-funded entry",
    "Minimum wager",
    "Payout exceeds maximum",
    "No quote",
  ]) {
    assert.match(auditMap, new RegExp(`"${scenario.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}"`));
  }

  assert.match(domainExample, /const documentedFixture = row\.definition\.domains\[domain\]\.fixture/);
  assert.match(domainExample, /const walletScenario = variantWalletScenario \?\? documentedWalletScenario \?\? WALLET_AUDIT_SCENARIOS\[row\.scenario\]/);
  assert.match(domainExample, /<WalletFundingScenarioSpecimen game=\{game\} initialScenario=\{walletScenario\} compact domain=\{domain\} \/>/);
});

test("wallet funding reviews use real domain slips instead of a documentation facsimile", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const specimen = sliceBetween(page, "function WalletFundingScenarioSpecimen", "const SLIP_SCENARIO_AUDIT_BASE");

  assert.match(specimen, /<SportsSlipVariantsSpecimen/);
  assert.match(specimen, /<MentionsSlipScenarioSpecimen/);
  assert.match(specimen, /<CultureSlipScenarioSpecimen/);
  assert.match(specimen, /<CryptoSlipScenarioSpecimen/);
  assert.doesNotMatch(page, /function WalletFundingSlip/);
  assert.doesNotMatch(page, /walletFundingCard/);
  assert.doesNotMatch(page, /slipScenarioSharedCard/);
});

test("funding inputs are passed into the shipping Sports and Crypto shells", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const betSlip = await readFile(new URL("../app/crypto/full/components/BetSlip.jsx", import.meta.url), "utf8");
  const sportsSlip = sliceBetween(page, "function Slip({", "// Spinner dwell before the confirmation");

  assert.match(sportsSlip, /funding\?\.bonusAvailable/);
  assert.match(sportsSlip, /funding\?\.initialUseBonus/);
  assert.match(betSlip, /bonusAvailable = BONUS_AVAILABLE/);
  assert.match(betSlip, /bonusAvailable > 0/);
  assert.match(betSlip, /reviewNotice/);
});

test("the written slip contract records legacy parity and the mixed-funding policy boundary", async () => {
  const docs = await readFile(new URL("../docs/handoff/slip-scenarios.md", import.meta.url), "utf8");

  for (const term of [
    "Wallet funding and bonus-credit parity",
    "No funds",
    "No picks",
    "No bonus credits",
    "Credits available, no stake",
    "Bonus credits off",
    "Credit-funded entry",
    "Credits + cash",
    "Not enough picks for credits",
    "Credits expiring",
    "Cash-funded entry",
    "Below minimum wager",
    "Payout exceeds maximum",
    "No quote",
    "Insufficient cash top-up",
    "Submitting",
    "Submitted",
  ]) {
    assert.match(docs, new RegExp(term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i"));
  }

  assert.match(docs, /implemented behavior and labels it \*\*Policy\*\*/);
  assert.match(docs, /credit portion as profit-only \(`stake × \(multiplier − 1\)`\)/);
  assert.match(docs, /funding changes affect the calculation, primary action, and submitted receipt/);
});
