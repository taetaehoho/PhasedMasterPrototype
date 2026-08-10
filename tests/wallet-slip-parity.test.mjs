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

test("the Universal Foundations slip review carries all sixteen wallet funding fixtures", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const fixtures = sliceBetween(page, "const WALLET_FUNDING_FIXTURES", "const WALLET_FUNDING_SCENARIO_ORDER");
  const fixtureKeys = [...fixtures.matchAll(/^\s{2}"([^"]+)":/gm)].map((match) => match[1]);

  assert.deepEqual(fixtureKeys, [
    "no-funds",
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
  assert.match(page, /id="slip-funding"/);
  assert.match(page, /<h2>Wallet funding and bonus credits<\/h2>/);
  assert.match(page, /<WalletFundingScenarioSpecimen \/>/);
});

test("funding matrix rows open the real interactive wallet specimen for every domain", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const auditMap = sliceBetween(page, "const WALLET_AUDIT_SCENARIOS", "const WALLET_FUNDING_DOMAIN_COPY");
  const domainExample = sliceBetween(page, "function SlipScenarioDomainExample", "function SlipScenarioExamples");

  for (const scenario of [
    "No funds",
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

  assert.match(domainExample, /const walletScenario = WALLET_AUDIT_SCENARIOS\[row\.scenario\]/);
  assert.match(domainExample, /<WalletFundingScenarioSpecimen initialScenario=\{walletScenario\} compact domain=\{domain\} \/>/);
});

test("bonus-credit selection changes allocation, payout, remediation, and receipt data", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const specimen = sliceBetween(page, "function WalletFundingSlip", "function WalletFundingScenarioSpecimen");

  assert.match(specimen, /const creditCapacity = useCredits \? Math\.min\(credits, creditCap\) : 0/);
  assert.match(specimen, /const creditReturn = creditUsed \* Math\.max\(0, multiplier - 1\)/);
  assert.match(specimen, /const cashReturn = cashUsed \* multiplier/);
  assert.match(specimen, /const displayMultiplier = stake > 0 \? payout \/ stake/);
  assert.match(specimen, /setUseCredits\(\(value\) => !value\)/);
  assert.match(specimen, /Deposit funds · \$\$\{shortfall\.toFixed\(2\)\} short/);
  assert.match(specimen, /Add more selections to use credits/);
  assert.match(specimen, /If you win, your credit profit pays out as withdrawable USDC/);
  assert.match(specimen, /<dt>Funding<\/dt><dd>\{fundingLabel\}<\/dd>/);
  assert.match(specimen, /setSubmission\("submitting"\)/);
  assert.match(specimen, /setSubmission\("submitted"\)/);
});

test("the bonus-credit row follows the wallet source treatment", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const styles = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  const specimen = sliceBetween(page, "function WalletFundingSlip", "function WalletFundingScenarioSpecimen");

  assert.match(specimen, /className="walletFundingCard__bonusTrigger"/);
  assert.match(specimen, /className="walletFundingCard__coinIcon" aria-hidden="true"/);
  assert.match(specimen, /<LibraryIcon name="Info" className="walletFundingCard__infoIcon" \/>/);
  assert.doesNotMatch(specimen, /className="walletFundingCard__info"[^>]*>i<\/button>/);
  assert.match(styles, /\.walletFundingCard__coinIcon \{ width: 12px; height: 12px;[^}]*background: var\(--color-icon-secondary\);/);
  assert.match(styles, /\.walletFundingCard__infoIcon \{ display: none; width: 15px; height: 15px;/);
  assert.match(styles, /@media \(max-width: 768px\)[\s\S]*\.walletFundingCard__infoIcon \{ display: inline-block; \}/);
  assert.match(styles, /\.walletFundingCard__bonusCopy > small \{[^}]*display: inline-flex;[^}]*gap: 4px;/);
  assert.match(styles, /\.walletFundingCard__bonus > \.slipSwitch \.slipSwitch__knob \{ top: 2px; left: 2px; width: 20px; height: 20px; \}/);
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
