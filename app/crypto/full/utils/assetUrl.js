export default function assetUrl(asset) {
  if (typeof asset === "string") return asset;
  return asset?.src ?? "";
}
