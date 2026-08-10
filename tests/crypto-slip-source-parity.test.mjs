import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

test("the Crypto slip review renders the shipping desktop rail and mobile shell", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const betSlip = await readFile(new URL("../app/crypto/full/components/BetSlip.jsx", import.meta.url), "utf8");
  const parlaySheet = await readFile(new URL("../app/crypto/full/components/ParlaySheet.jsx", import.meta.url), "utf8");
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
});
