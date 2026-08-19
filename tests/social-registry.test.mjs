import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import {
  SOCIAL_DEMO_REVALIDATION_MS,
  SOCIAL_FEED_SCENARIOS,
  SOCIAL_REFRESH_COMPLETE_MESSAGE,
  SOCIAL_REFRESH_START_MESSAGE,
  SOCIAL_VISIBLE_FEED_LIMIT,
  validateSocialRegistry,
} from "../app/social/registry.ts";

const contract = await readFile(new URL("../docs/handoff/social-scenarios.md", import.meta.url), "utf8");
const page = await readFile(new URL("../app/page.tsx", import.meta.url), "utf8");

test("Social registry and Phase 10 contract match one for one", () => {
  assert.deepEqual(validateSocialRegistry(), []);

  const documented = [...contract.matchAll(/^\| \d{2} \| `([^`]+)` \| (sports|crypto|mentions|culture) \|/gm)]
    .map((match) => ({ id: match[1], domain: match[2] }));
  assert.deepEqual(documented, SOCIAL_FEED_SCENARIOS.map(({ id, domain }) => ({ id, domain })));
  assert.deepEqual(
    SOCIAL_FEED_SCENARIOS.slice(0, SOCIAL_VISIBLE_FEED_LIMIT).map(({ domain }) => domain),
    ["sports", "crypto", "mentions", "culture"],
  );
  assert.ok(SOCIAL_FEED_SCENARIOS.length > SOCIAL_VISIBLE_FEED_LIMIT, "replacement inventory must remain available");
});

test("Social registry rejects a silent visible-domain reorder or insertion", () => {
  const inserted = [SOCIAL_FEED_SCENARIOS[0], SOCIAL_FEED_SCENARIOS[5], ...SOCIAL_FEED_SCENARIOS.slice(1)];
  assert.match(validateSocialRegistry(inserted).join("\n"), /Initial Social feed must be sports\|crypto\|mentions\|culture/);
});

test("Phase 10 timing, announcements, profile route, and modal focus are contracted", () => {
  assert.equal(SOCIAL_DEMO_REVALIDATION_MS, 10_000);
  assert.match(contract, new RegExp(SOCIAL_REFRESH_START_MESSAGE.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
  assert.match(contract, new RegExp(SOCIAL_REFRESH_COMPLETE_MESSAGE));
  assert.match(contract, /socialHeader=1/);
  assert.match(contract, /moves focus into the dialog/);
  assert.match(contract, /Forward and reverse Tab remain inside/);
  assert.match(contract, /restores focus to the exact connected invoking control/);

  assert.match(page, /SOCIAL_FEED_SCENARIOS/);
  assert.match(page, /slice\(0, SOCIAL_VISIBLE_FEED_LIMIT\)/);
  assert.match(page, /const entryModalFocus = useBottomSheetFocus<HTMLElement>\(entryModalOpen/);
  assert.match(page, /ref=\{entryModalFocus\.ref\} tabIndex=\{-1\} onKeyDown=\{entryModalFocus\.onKeyDown\} className="winnerEntryModal communityEntryModal"/);
  assert.match(page, /const dialogFocus = useBottomSheetFocus<HTMLElement>\(true, onClose\)/);
  assert.match(page, /ref=\{dialogFocus\.ref\} tabIndex=\{-1\} onKeyDown=\{dialogFocus\.onKeyDown\} className="socialConnections__dialog"/);
});
