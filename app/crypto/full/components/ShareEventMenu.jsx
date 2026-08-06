import { useEffect, useRef, useState } from "react";
import styles from "./ShareEventMenu.module.css";
import Sheet from "./Sheet.jsx";
import useIsMobile from "../hooks/useIsMobile.js";
import iconShare from "../assets/icons/ShareFat.svg";
import assetUrl from "../utils/assetUrl.js";
import IconAsset from "./IconAsset.jsx";

/**
 * Top-bar share button: shares the MARKET (event), not an entry — opens a
 * small anchored menu with "Copy link" and "X". (Entries share via the card's
 * own share button → ShareModal.)
 */

export default function ShareEventMenu({ buttonClassName }) {
  const isMobile = useIsMobile();
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const rootRef = useRef(null);

  // Desktop popover: click-away + Escape. (Mobile uses the Sheet's own
  // scrim / Escape / drag-to-dismiss.)
  useEffect(() => {
    if (!open || isMobile) return;
    const onDown = (e) => {
      if (rootRef.current && !rootRef.current.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, isMobile]);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => {
        setCopied(false);
        setOpen(false);
      }, 900);
    } catch {
      setOpen(false);
    }
  };

  const shareToX = () => {
    const text = encodeURIComponent("Predicting crypto price windows on @longshot →");
    const url = encodeURIComponent(window.location.href);
    window.open(`https://x.com/intent/tweet?text=${text}&url=${url}`, "_blank", "noopener");
    setOpen(false);
  };

  const items = (
    <>
      <button type="button" className={styles.item} role="menuitem" onClick={copyLink}>
        {copied ? <IconAsset name="Check" size={18} /> : <IconAsset name="Link" size={18} />}
        <span>{copied ? "Copied!" : "Copy link"}</span>
      </button>
      <span className={styles.divider} aria-hidden="true" />
      <button type="button" className={styles.item} role="menuitem" onClick={shareToX}>
        <IconAsset name="XLogo" size={16} />
        <span>X</span>
      </button>
    </>
  );

  return (
    <span className={styles.root} ref={rootRef}>
      <button
        type="button"
        className={buttonClassName}
        aria-label="Share this market"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        <img src={assetUrl(iconShare)} alt="" />
      </button>

      {isMobile ? (
        <Sheet open={open} onClose={() => setOpen(false)} ariaLabel="Share page">
          <div className={styles.sheetHead}>
            <h2 className={styles.sheetTitle}>Share page</h2>
          </div>
          <div className={styles.sheetList} role="menu">
            {items}
          </div>
        </Sheet>
      ) : (
        open && (
          <div className={styles.menu} role="menu">
            {items}
          </div>
        )
      )}
    </span>
  );
}
