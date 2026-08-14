import { copyFileSync, existsSync, mkdirSync, readdirSync } from "node:fs";
import { extname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = resolve(fileURLToPath(new URL("..", import.meta.url)));
const builtAssets = resolve(projectRoot, "dist/client/assets");
const retainedAssets = resolve(projectRoot, "public/assets");
const retainedExtensions = new Set([".css", ".js"]);

if (existsSync(builtAssets)) {
  mkdirSync(retainedAssets, { recursive: true });
  for (const entry of readdirSync(builtAssets, { withFileTypes: true })) {
    if (!entry.isFile() || !retainedExtensions.has(extname(entry.name))) continue;
    copyFileSync(resolve(builtAssets, entry.name), resolve(retainedAssets, entry.name));
  }
}
