import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");

function read(relativePath) {
  return readFileSync(join(repoRoot, relativePath), "utf8");
}

function collectMarkdownFiles(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const absolutePath = join(directory, entry.name);
    if (entry.isDirectory()) return collectMarkdownFiles(absolutePath);
    return entry.name.endsWith(".md") ? [absolutePath] : [];
  });
}

const docs = {
  accessibility: read("docs/handoff/accessibility-verification.md"),
  acceptance: read("docs/handoff/acceptance-and-handoff.md"),
  componentIndex: read("docs/handoff/component-index.md"),
  coverage: read("docs/handoff/phase-coverage-matrix.md"),
  manifest: read("docs/component-state-manifest.md"),
  portfolio: read("docs/handoff/portfolio-scenarios.md"),
  readme: read("docs/handoff/README.md"),
  routes: read("docs/handoff/route-state-matrix.md"),
  scoreboards: read("docs/handoff/scoreboard-scenarios.md"),
  scope: read("docs/handoff/scope-and-sequencing.md"),
  slips: read("docs/handoff/slip-scenarios.md"),
  visualRegression: read("docs/handoff/visual-regression-matrix.md"),
};

test("all handoff links resolve to files that exist", () => {
  const markdownFiles = [
    join(repoRoot, "DESIGN_SYSTEM_NOTES.md"),
    ...collectMarkdownFiles(join(repoRoot, "docs")),
  ];
  const missing = [];

  for (const filePath of markdownFiles) {
    const markdown = readFileSync(filePath, "utf8");
    for (const match of markdown.matchAll(/\[[^\]]+\]\(([^)]+)\)/g)) {
      let target = match[1].trim().replace(/^<|>$/g, "");
      if (/^(?:https?:|mailto:|#)/.test(target)) continue;
      target = decodeURI(target.split("#")[0].split("?")[0]);
      if (!target) continue;
      const resolvedTarget = resolve(dirname(filePath), target);
      if (!existsSync(resolvedTarget)) {
        missing.push(`${filePath.replace(`${repoRoot}/`, "")}: ${match[1]}`);
      }
    }
  }

  assert.deepEqual(missing, [], `Missing local documentation links:\n${missing.join("\n")}`);
});

test("canonical documents explicitly cover every phase", () => {
  const coverageTable = docs.coverage.split("## Detailed phase notes")[0];
  const routeManifest = docs.routes.split("## Cumulative demo manifest")[1] ?? "";

  for (let phase = 0; phase <= 16; phase += 1) {
    assert.match(docs.scope, new RegExp(`^### Phase ${phase}(?!\\d)`, "m"));
    assert.match(docs.manifest, new RegExp(`^### ${phase} •`, "m"));
    assert.match(docs.acceptance, new RegExp(`^### .*Phase ${phase}(?!\\d)`, "m"));
    assert.match(routeManifest, new RegExp(`^\\| ${phase} \\|`, "m"));
    assert.match(coverageTable, new RegExp(`^\\| ${phase} \\|`, "m"));
  }
});

test("component inventory is ordered by phase", () => {
  const phases = [...docs.componentIndex.matchAll(/^\|\s*(\d+)\s*\|/gm)].map((match) => Number(match[1]));
  assert.ok(phases.length > 0, "No phase rows were found in the component inventory");
  assert.deepEqual(phases, [...phases].sort((a, b) => a - b));
});

test("phase ownership and notable parity requirements remain explicit", () => {
  assert.match(docs.scope, /^### Phase 5 — Home Lobby$/m);
  assert.match(docs.scope, /^### Phase 6 — Recent winners section$/m);
  assert.match(docs.componentIndex, /^\| 6 \| Matchup discovery card \|/m);
  assert.match(docs.componentIndex, /^\| 14 \| Popular player card \|/m);
  assert.match(docs.componentIndex, /^\| 14 \| Hot streak card \|/m);
  assert.match(docs.componentIndex, /^\| 15 \| Logged-out alternative \|/m);
  assert.match(docs.routes, /On a hot streak companion rail/);
  assert.match(docs.coverage, /Phase 11 — Novel and culture[\s\S]*In Context deliberately reuses Phase 3 detail/);
  assert.match(docs.coverage, /Scheduled → Live → Closed → Resolved/);
  assert.match(docs.readme, /phase-coverage-matrix\.md/);
});

test("shared scenario documents cover their full domain and responsive contracts", () => {
  for (const term of ["Sports", "Mentions", "Crypto", "cross-vertical", "idempotency", "session expired", "responsible-play", "desktop", "mobile"]) {
    assert.match(docs.slips, new RegExp(term, "i"));
  }

  for (const term of ["Sports", "Mentions", "Crypto", "Culture", "Contest", "Settling", "Voided", "desktop", "mobile", "bottom sheet", "sidepanel"]) {
    assert.match(docs.portfolio, new RegExp(term, "i"));
  }

  for (const term of ["NHL", "NBA", "desktop", "mobile", "expanded", "collapsed"]) {
    assert.match(docs.scoreboards, new RegExp(term, "i"));
  }

  for (const term of ["live region", "transcript", "odds", "focus trap", "focus return", "reduced motion"]) {
    assert.match(docs.accessibility, new RegExp(term, "i"));
  }

  for (const term of ["desktop", "768", "390", "slip", "Portfolio", "Crypto", "Culture"]) {
    assert.match(docs.visualRegression, new RegExp(term, "i"));
  }
});

test("documentation source files are regular readable files", () => {
  for (const relativePath of [
    "docs/handoff/phase-coverage-matrix.md",
    "docs/handoff/slip-scenarios.md",
    "docs/handoff/portfolio-scenarios.md",
    "docs/handoff/scoreboard-scenarios.md",
    "docs/handoff/accessibility-verification.md",
    "docs/handoff/visual-regression-matrix.md",
  ]) {
    const filePath = join(repoRoot, relativePath);
    assert.ok(statSync(filePath).isFile(), `${relativePath} must remain a file`);
    assert.ok(readFileSync(filePath, "utf8").trim().length > 0, `${relativePath} must not be empty`);
  }
});
