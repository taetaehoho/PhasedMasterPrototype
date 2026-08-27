import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

test("footer social icons share the X tile and mark geometry", async () => {
  const [page, css, xIcon, discordIcon] = await Promise.all([
    readFile(new URL("../app/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/globals.css", import.meta.url), "utf8"),
    readFile(new URL("../public/assets/icons/x-longshot.svg", import.meta.url), "utf8"),
    readFile(new URL("../public/assets/icons/discord-longshot.svg", import.meta.url), "utf8"),
  ]);

  assert.match(page, /aria-label="Longshot on X"><img src="\/assets\/icons\/x-longshot\.svg" alt="" \/><\/a>/);
  assert.match(page, /className="lobbyFooter__social" href="https:\/\/discord\.gg\/natExKXH"[\s\S]*?aria-label="Join Longshot on Discord"><img src="\/assets\/icons\/discord-longshot\.svg" alt="" \/><\/a>/);
  assert.doesNotMatch(page, /lobbyFooter__social--discord/);
  assert.doesNotMatch(css, /lobbyFooter__social--discord/);

  for (const [name, icon] of [["X", xIcon], ["Discord", discordIcon]]) {
    assert.match(icon, /width="40" height="40" viewBox="0 0 40 40"/, `${name} should use a 40px tile canvas`);
    assert.match(icon, /<rect width="40" height="40" rx="8" fill="#1A1B20"\/>/, `${name} should use the same tile fill and radius`);
    assert.match(icon, /fill="#F5F7FA"/, `${name} should use the same icon color`);
  }

  assert.match(discordIcon, /<svg x="11\.5" y="11\.5" width="17" height="17"/, "Discord should use the centered square viewport that matches the X mark's optical footprint");
});
