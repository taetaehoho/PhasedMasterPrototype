import { existsSync, readdirSync, rmSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = resolve(fileURLToPath(new URL("..", import.meta.url)));
const retainedAssets = resolve(projectRoot, "public/assets");
const generatedAsset = /^(?:framework|index|layout-segment-context|page|rolldown-runtime)-.+\.(?:css|js)$/;

// Hashed compiler output belongs in dist, not public. Keeping prior build copies
// here made each source package grow indefinitely and eventually exceed hosting.
if (existsSync(retainedAssets)) {
  for (const entry of readdirSync(retainedAssets, { withFileTypes: true })) {
    if (entry.isFile() && generatedAsset.test(entry.name)) rmSync(resolve(retainedAssets, entry.name));
  }
}
