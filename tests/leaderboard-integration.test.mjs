import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const read = (path) => readFile(new URL(path, import.meta.url), "utf8");

test("Leaderboard is a working shared-shell destination", async () => {
  const [page, css, leaderboard, leaderboardCss] = await Promise.all([
    read("../app/page.tsx"),
    read("../app/globals.css"),
    read("../public/leaderboard/leaderboard.html"),
    read("../public/leaderboard/css/app.css"),
  ]);

  assert.match(page, /type AppPage = [^;]*"Leaderboard"/);
  assert.match(page, /if \(item === "Leaderboard"\)[\s\S]*?setActivePage\("Leaderboard"\)/);
  assert.match(page, /label: "Leaderboard", active: activePage === "Leaderboard"[\s\S]*?navigatePrimary\("Leaderboard"\)/);
  assert.match(page, /className="leaderboardFrame" src="\/leaderboard\/leaderboard\.html\?embed&criteria=both#weekly"/);
  assert.match(page, /onViewLeaderboard=\{onOpenLeaderboard\}/);
  assert.match(page, /className="home-lb__link"[\s\S]{0,180}onClick=\{onOpenLeaderboard\}/);

  assert.match(css, /\.leaderboardPage \{[\s\S]*?padding-top: var\(--nav-height\)/);
  assert.match(css, /\.leaderboardFrame \{[\s\S]*?height: calc\(100vh - var\(--nav-height\)\)/);
  assert.match(css, /@media \(max-width: 900px\)[\s\S]*?\.leaderboardPage \{ padding-top: var\(--nav-height-mobile\); \}/);

  assert.match(leaderboard, /var embedded = new URLSearchParams\(location\.search\)\.has\("embed"\)/);
  assert.match(leaderboard, /if \(!embedded\) document\.getElementById\("nav-root"\)/);
  assert.match(leaderboard, /if \(!embedded\) \{[\s\S]*?LB\.mountCriteriaControl\(\)/);
  assert.match(leaderboardCss, /--lb-gutter-desktop:\s*100px;/);
  assert.match(leaderboardCss, /--lb-content-width:\s*1560px;/);
  assert.match(leaderboardCss, /@media \(max-width: 1279px\)[\s\S]*?--lb-gutter-desktop:\s*48px/);
  assert.match(leaderboardCss, /@media \(max-width: 719px\)[\s\S]*?--lb-gutter-desktop:\s*16px/);
});
