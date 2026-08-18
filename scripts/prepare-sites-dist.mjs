import { copyFileSync, existsSync, readdirSync, readFileSync, rmSync, statSync } from "node:fs";
import { basename, extname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = resolve(fileURLToPath(new URL("..", import.meta.url)));
const builtAssets = resolve(projectRoot, "dist/client/assets");
const serverAssets = resolve(projectRoot, "dist/server/assets");
const retainedAssets = resolve(projectRoot, "public/assets");
const manifestPath = resolve(projectRoot, "dist/client/.vite/manifest.json");
const serverManifestPath = resolve(projectRoot, "dist/server/.vite/manifest.json");

if (!existsSync(builtAssets) || !existsSync(retainedAssets) || !existsSync(manifestPath)) process.exit(0);

const keep = new Set();
const collectManifestFiles = (value) => {
  if (typeof value === "string") keep.add(basename(value));
  else if (Array.isArray(value)) value.forEach(collectManifestFiles);
  else if (value && typeof value === "object") Object.values(value).forEach(collectManifestFiles);
};
collectManifestFiles(JSON.parse(readFileSync(manifestPath, "utf8")));
if (existsSync(serverManifestPath)) collectManifestFiles(JSON.parse(readFileSync(serverManifestPath, "utf8")));

for (const name of keep) {
  const serverFile = resolve(serverAssets, name);
  if (existsSync(serverFile)) copyFileSync(serverFile, resolve(builtAssets, name));
}

const retainedBuildFiles = readdirSync(retainedAssets)
  .filter((name) => [".css", ".js"].includes(extname(name)))
  .map((name) => ({ name, modified: statSync(resolve(retainedAssets, name)).mtimeMs }));
const recentPageBuilds = retainedBuildFiles
  .filter(({ name }) => /^page-.*\.js$/.test(name))
  .sort((a, b) => b.modified - a.modified)
  .slice(0, 3);

for (const file of retainedBuildFiles) {
  if (/^page-.*\.css$/.test(file.name) || recentPageBuilds.some((build) => Math.abs(build.modified - file.modified) < 5000)) {
    keep.add(file.name);
    copyFileSync(resolve(retainedAssets, file.name), resolve(builtAssets, file.name));
  }
}

for (const name of readdirSync(builtAssets)) {
  if ([".css", ".js", ".map"].includes(extname(name)) && !keep.has(name)) rmSync(resolve(builtAssets, name));
}
