import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

test("the Crypto slip review renders the shipping desktop rail and mobile shell", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const betSlip = await readFile(new URL("../app/crypto/full/components/BetSlip.jsx", import.meta.url), "utf8");
  const parlaySheet = await readFile(new URL("../app/crypto/full/components/ParlaySheet.jsx", import.meta.url), "utf8");
  const mobileSlipBar = await readFile(new URL("../app/crypto/full/components/MobileSlipBar.jsx", import.meta.url), "utf8");
  const windowSummaryCss = await readFile(new URL("../app/crypto/full/components/WindowSummary.module.css", import.meta.url), "utf8");
  const sheet = await readFile(new URL("../app/crypto/full/components/Sheet.jsx", import.meta.url), "utf8");
  const start = page.indexOf("function CryptoSlipScenarioSpecimen");
  const end = page.indexOf("type CrossVerticalScenario", start);
  const specimen = page.slice(start, end);

  assert.match(page, /import CryptoBetSlip from "\.\/crypto\/full\/components\/BetSlip\.jsx"/);
  assert.match(page, /import CryptoParlaySheet from "\.\/crypto\/full\/components\/ParlaySheet\.jsx"/);
  assert.match(page, /import CryptoMobileSlipBar from "\.\/crypto\/full\/components\/MobileSlipBar\.jsx"/);
  assert.match(specimen, /<CryptoBetSlip/);
  assert.match(specimen, /<CryptoParlaySheet/);
  assert.match(specimen, /<CryptoMobileSlipBar/);
  assert.doesNotMatch(specimen, /cryptoSlipDoc|CryptoWindowGroup|CryptoWindowSummary/);
  assert.match(betSlip, /import WindowGroup from "\.\/WindowGroup\.jsx"/);
  assert.match(parlaySheet, /import WindowSummary from "\.\/WindowSummary\.jsx"/);
  assert.match(parlaySheet, /<Sheet[^>]*embedded=\{embedded\}/s);
  assert.match(sheet, /if \(!open \|\| embedded\) return;/);
  assert.match(sheet, /!embedded && <div/);

  for (const expandedSlip of [betSlip, parlaySheet]) {
    assert.match(expandedSlip, /window\{.*length === 1 \? "" : "s"\}/s);
    assert.match(expandedSlip, />\s*Clear all\s*</s);
    assert.match(expandedSlip, /`≈\$\{fmtMult\(multiplier\)\}`/);
    assert.match(expandedSlip, /pays ~\{money\(payout\)\}/);
    assert.match(expandedSlip, /reviewActionLabel \|\| "Submit entry"/);
  }

  assert.match(parlaySheet, /No predictions yet\. Pick a direction on the chart\./);
  assert.doesNotMatch(betSlip, /Profit paid out as withdrawable USDC/);
  assert.match(mobileSlipBar, /hasLegs \? "Windows" : "Add a selection"/);
  assert.match(mobileSlipBar, /pays ~\{money\(payout\)\}/);
  assert.doesNotMatch(windowSummaryCss, /flex-direction: column/);
  assert.match(windowSummaryCss, /\.card \{[^}]*display: flex;[^}]*justify-content: space-between;/s);
  assert.match(specimen, /initialState = "ready", initialWindowCount = 2, initialStake = 50/);
  assert.match(page, /\{ id: 605, picks: \[\["btc", "up"\], \["eth", "down"\], \["sol", "up"\]\] \}/);
  assert.match(page, /\{ id: 610, picks: \[\["btc", "up"\], \["eth", "up"\], \["sol", "up"\]\] \}/);
});
