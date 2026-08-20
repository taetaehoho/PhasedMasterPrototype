import { readFileSync } from "node:fs";
import { relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = resolve(fileURLToPath(new URL("..", import.meta.url)));
const tokenFiles = [
  "app/design-tokens.css",
  "app/crypto/full/styles/tokens.css",
  "public/leaderboard/css/tokens.css",
];

// These differences describe product context, not accidental design-system drift.
// Every exception must name the accepted values and explain why it exists.
const valueAllowlist = new Map([
  ["--color-action-primary-text", {
    values: new Set(["#f5f7fa", "#ffffff"]),
    reason: "The app keeps the canonical near-white action label; embedded legacy surfaces ship white.",
  }],
  ["--nav-height", {
    values: new Set(["64px", "80px"]),
    reason: "The app uses the compact global shell; embedded crypto and leaderboard retain their 80px desktop nav.",
  }],
]);

function firstRootTokens(file) {
  const source = readFileSync(resolve(projectRoot, file), "utf8");
  const rootStart = source.indexOf(":root");
  if (rootStart < 0) throw new Error(`${file} has no :root block`);
  const bodyStart = source.indexOf("{", rootStart);
  const bodyEnd = source.indexOf("}", bodyStart);
  if (bodyStart < 0 || bodyEnd < 0) throw new Error(`${file} has an incomplete :root block`);

  const tokens = new Map();
  for (const match of source.slice(bodyStart + 1, bodyEnd).matchAll(/(^|\n)\s*(--[\w-]+)\s*:\s*([^;]+);/g)) {
    const [, , name, rawValue] = match;
    if (tokens.has(name)) throw new Error(`${file} defines ${name} more than once in its first :root block`);
    tokens.set(name, rawValue.trim().toLowerCase().replace(/\s+/g, " "));
  }
  return tokens;
}

const layers = tokenFiles.map((file) => ({ file, tokens: firstRootTokens(file) }));
const allNames = new Set(layers.flatMap(({ tokens }) => [...tokens.keys()]));
const violations = [];

for (const name of [...allNames].sort()) {
  const missing = layers.filter(({ tokens }) => !tokens.has(name));
  if (missing.length) {
    violations.push(`${name} is missing from ${missing.map(({ file }) => relative(projectRoot, resolve(projectRoot, file))).join(", ")}`);
    continue;
  }

  const values = new Set(layers.map(({ tokens }) => tokens.get(name)));
  if (values.size === 1) continue;

  const exception = valueAllowlist.get(name);
  const unexpected = exception && [...values].filter((value) => !exception.values.has(value));
  if (exception && unexpected.length === 0) continue;

  violations.push(`${name} diverges: ${layers.map(({ file, tokens }) => `${file}=${tokens.get(name)}`).join("; ")}`);
}

for (const [name, exception] of valueAllowlist) {
  if (!exception.reason.trim()) violations.push(`${name} has an allowlist entry without a reason`);
  if (!allNames.has(name)) violations.push(`${name} is allowlisted but no longer exists`);
}

if (violations.length) {
  console.error("Shared token parity violations:\n" + violations.map((violation) => `- ${violation}`).join("\n"));
  process.exit(1);
}

console.log(`Shared token parity passed across ${tokenFiles.length} token layers with ${valueAllowlist.size} documented exceptions.`);
