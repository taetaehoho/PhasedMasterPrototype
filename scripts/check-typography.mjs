import { readFileSync, readdirSync, statSync } from "node:fs";
import { extname, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = resolve(fileURLToPath(new URL("..", import.meta.url)));
const supportedExtensions = new Set([".css", ".html", ".js", ".jsx", ".ts", ".tsx"]);
const skippedFiles = new Set([
  resolve(projectRoot, "app/design-tokens.css"),
  resolve(projectRoot, "app/crypto/full/styles/tokens.css"),
]);

function collectFiles(path) {
  if (statSync(path).isFile()) return [path];
  return readdirSync(path, { withFileTypes: true }).flatMap((entry) => {
    const child = resolve(path, entry.name);
    return entry.isDirectory() ? collectFiles(child) : [child];
  });
}

const files = [
  ...collectFiles(resolve(projectRoot, "app")),
  resolve(projectRoot, "public/portfolio/index.html"),
].filter((file) => supportedExtensions.has(extname(file)) && !skippedFiles.has(file));

const violations = [];

function report(file, source, index, size, kind) {
  const numericSize = Number(size);
  const followsScale = Number.isInteger(numericSize) && numericSize >= 10 && numericSize % 2 === 0;
  if (followsScale) return;
  const line = source.slice(0, index).split("\n").length;
  violations.push(`${relative(projectRoot, file)}:${line} ${kind} uses ${size}px`);
}

for (const file of files) {
  const source = readFileSync(file, "utf8");
  const patterns = [
    ["font-size", /font-size\s*:\s*(\d+(?:\.\d+)?)px/g],
    ["font shorthand", /\bfont\s*:\s*[^;{}\n]*?(\d+(?:\.\d+)?)px/g],
    ["canvas font", /\bcontext\.font\s*=\s*["'`][^"'`]*?(\d+(?:\.\d+)?)px/g],
  ];

  for (const [kind, pattern] of patterns) {
    for (const match of source.matchAll(pattern)) report(file, source, match.index, match[1], kind);
  }

  for (const declaration of source.matchAll(/\bfontSize\s*:\s*([^\n,}]+)/g)) {
    for (const number of declaration[1].matchAll(/\b(\d+(?:\.\d+)?)\b/g)) {
      report(file, source, declaration.index, number[1], "inline fontSize");
    }
  }
}

if (violations.length > 0) {
  console.error("Typography scale violations:\n" + violations.map((violation) => `- ${violation}`).join("\n"));
  console.error("\nUse the established even-numbered type roles. The only micro exception is 10px.");
  process.exit(1);
}

console.log(`Typography scale check passed across ${files.length} active source files.`);
