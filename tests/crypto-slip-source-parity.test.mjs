import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

test("the Crypto slip review reuses the source desktop and mobile window anatomy", async () => {
  const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");
  const styles = await readFile(new URL("../app/globals.css", import.meta.url), "utf8");
  const start = page.indexOf("function CryptoSlipScenarioSpecimen");
  const end = page.indexOf("type CrossVerticalScenario", start);
  const specimen = page.slice(start, end);

  assert.match(page, /import CryptoWindowGroup from "\.\/crypto\/full\/components\/WindowGroup\.jsx"/);
  assert.match(page, /import CryptoWindowSummary from "\.\/crypto\/full\/components\/WindowSummary\.jsx"/);
  assert.match(specimen, /<CryptoWindowGroup/);
  assert.match(specimen, /<CryptoWindowSummary/);
  assert.match(specimen, /className="cryptoSlipDoc__scrollArea"/);
  assert.doesNotMatch(specimen, /cryptoWindowDoc|Price window/);
  assert.doesNotMatch(styles, /\.cryptoWindowDoc\s*\{/);
  assert.match(styles, /\.cryptoSlipDoc__scrollArea\s*\{[^}]*border-bottom:\s*1px solid var\(--color-divider-default\)/s);
  assert.match(styles, /\.cryptoSlipSourceGroup\s*\{[^}]*border:\s*0/s);
});
