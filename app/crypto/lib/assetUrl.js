/** Normalize Vite string assets and vinext/Next static-image objects. */
export function assetUrl(asset) {
  if (typeof asset === "string") return asset;
  if (typeof asset?.src === "string") return asset.src;
  if (typeof asset?.default === "string") return asset.default;
  if (typeof asset?.default?.src === "string") return asset.default.src;
  return "";
}
