const ICON_SRC = {
  ArrowUp: "/assets/icons/longshot-icon-ArrowUp.svg",
  CaretDown: "/assets/icons/longshot-icon-CaretDown.svg",
  Check: "/assets/icons/longshot-icon-Check.svg",
  CheckCircle: "/assets/icons/longshot-icon-CheckCircle.svg",
  Copy: "/assets/icons/longshot-icon-Copy.svg",
  Crop: "/assets/icons/longshot-icon-Crop.svg",
  DotsThree: "/assets/icons/longshot-icon-DotsThree.svg",
  DownloadSimple: "/assets/icons/longshot-icon-DownloadSimple.svg",
  Keyboard: "/assets/icons/longshot-icon-Keyboard.svg",
  Link: "/assets/icons/longshot-icon-Link.svg",
  MagnifyingGlassMinus: "/assets/icons/longshot-icon-MagnifyingGlassMinus.svg",
  MagnifyingGlassPlus: "/assets/icons/longshot-icon-MagnifyingGlassPlus.svg",
  PaperPlaneRight: "/assets/icons/longshot-icon-PaperPlaneRight.svg",
  Trash: "/assets/icons/longshot-icon-Trash.svg",
  X: "/assets/icons/longshot-icon-X.svg",
  XCircle: "/assets/icons/longshot-icon-XCircle.svg",
  XLogo: "/assets/icons/XLogo.svg",
};

export default function IconAsset({ name, size = 20, className = "", rotate = 0 }) {
  const src = ICON_SRC[name];
  if (!src) return null;
  const versionedSrc = src.includes("longshot-icon-") ? `${src}?v=20260803-2` : src;
  return (
    <span
      className={className}
      aria-hidden="true"
      style={{
        width: size,
        height: size,
        display: "inline-block",
        flex: "none",
        backgroundColor: "currentColor",
        WebkitMaskImage: `url(${versionedSrc})`,
        maskImage: `url(${versionedSrc})`,
        WebkitMaskPosition: "center",
        maskPosition: "center",
        WebkitMaskRepeat: "no-repeat",
        maskRepeat: "no-repeat",
        WebkitMaskSize: "contain",
        maskSize: "contain",
        transform: rotate ? `rotate(${rotate}deg)` : undefined,
      }}
    />
  );
}
