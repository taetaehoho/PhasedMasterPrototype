import { useEffect, useRef, useState } from "react";
import styles from "./ShareEventMenu.module.css";
import Sheet from "./Sheet.jsx";
import useIsMobile from "../hooks/useIsMobile.js";
import iconShare from "../assets/icons/ShareFat.svg";

/**
 * Top-bar share button: shares the MARKET (event), not an entry — opens a
 * small anchored menu with "Copy link" and "X". (Entries share via the card's
 * own share button → ShareModal.)
 */
function LinkIcon() {
  /* Phosphor Link (bold), via currentColor */
  return (
    <svg width="18" height="18" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true">
      <path d="M137.54 186.36a8 8 0 0 1 0 11.31l-9.94 10a56 56 0 0 1-79.22-79.27l24.12-24.12a56 56 0 0 1 76.81-2.28 8 8 0 1 1-10.64 12 40 40 0 0 0-54.85 1.63L59.7 139.72a40 40 0 0 0 56.58 56.58l9.94-9.94a8 8 0 0 1 11.32 0Zm70.08-138a56.08 56.08 0 0 0-79.22 0l-9.94 9.95a8 8 0 0 0 11.32 11.31l9.94-9.94a40 40 0 0 1 56.58 56.58l-24.12 24.14a40 40 0 0 1-54.85 1.6 8 8 0 1 0-10.64 12 56 56 0 0 0 76.81-2.26l24.12-24.12a56.08 56.08 0 0 0 0-79.24Z" />
    </svg>
  );
}
function CheckIcon() {
  /* Phosphor Check (regular) — shown in place of the link icon after "Copied!" */
  return (
    <svg width="18" height="18" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true">
      <path d="M229.66,77.66l-128,128a8,8,0,0,1-11.32,0l-56-56a8,8,0,0,1,11.32-11.32L96,188.69,218.34,66.34a8,8,0,0,1,11.32,11.32Z" />
    </svg>
  );
}
function XIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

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
        {copied ? <CheckIcon /> : <LinkIcon />}
        <span>{copied ? "Copied!" : "Copy link"}</span>
      </button>
      <span className={styles.divider} aria-hidden="true" />
      <button type="button" className={styles.item} role="menuitem" onClick={shareToX}>
        <XIcon />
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
        <img src={iconShare} alt="" />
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
