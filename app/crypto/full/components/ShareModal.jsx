import { useCallback, useEffect, useLayoutEffect, useRef } from "react";
import styles from "./ShareModal.module.css";
import Sheet from "./Sheet.jsx";
import Toast from "./Toast.jsx";
import useShareCard from "../hooks/useShareCard.js";
import IconAsset from "./IconAsset.jsx";

/**
 * Share modal (ported from the inappshare prototype): previews the generated
 * share card (scaled to fit) with Download / Copy image / Post on X. Desktop =
 * centered dialog; mobile = bottom Sheet. Opened from a placed entry's card.
 */
export default function ShareModal({ open, entry, isMobile, onClose }) {
  const { cardRef, toast, setToast, download, copy, postX } = useShareCard(entry);
  const stageRef = useRef(null);
  const scaleRef = useRef(null);

  const fit = useCallback(() => {
    const stage = stageRef.current;
    const scaleWrap = scaleRef.current;
    if (!stage || !scaleWrap) return;
    const s = stage.clientWidth / 1200;
    scaleWrap.style.transform = `scale(${s})`;
    stage.style.height = `${675 * s}px`;
  }, []);

  useLayoutEffect(() => {
    if (!open) return;
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, [open, entry, isMobile, fit]);

  // Desktop scrim needs its own scroll-lock + Escape (Sheet handles this on mobile).
  useEffect(() => {
    if (isMobile || !open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener("keydown", onKey);
    };
  }, [isMobile, open, onClose]);

  const inner = (
    <div className={styles.body}>
      <div className={styles.head}>
        <h2 className={styles.title}>Share your entry</h2>
        <button type="button" className={styles.close} onClick={onClose} aria-label="Close">
          <IconAsset name="X" size={20} />
        </button>
      </div>

      <div className={styles.stage} ref={stageRef}>
        <div className={styles.scaleWrap} ref={scaleRef}>
          {/* Placeholder for the generated share card (real card design TBD). */}
          <div className={styles.placeholderCard} ref={cardRef}>
            <span className={styles.placeholderLabel}>Share card</span>
          </div>
        </div>
      </div>

      <div className={styles.actions}>
        <button type="button" className={styles.action} onClick={download}>
          <span className={styles.disc}>
            <IconAsset name="DownloadSimple" size={24} />
          </span>
          Download
        </button>
        <button type="button" className={styles.action} onClick={copy}>
          <span className={styles.disc}>
            <IconAsset name="Copy" size={24} />
          </span>
          Copy image
        </button>
        <button type="button" className={styles.action} onClick={postX}>
          <span className={styles.disc}>
            <IconAsset name="XLogo" size={22} />
          </span>
          Post on X
        </button>
      </div>
    </div>
  );

  if (isMobile) {
    return (
      <>
        <Sheet open={open} onClose={onClose} ariaLabel="Share your entry">
          {inner}
        </Sheet>
        <Toast message={toast} onDone={() => setToast("")} />
      </>
    );
  }

  return (
    <>
      {open && (
        <div
          className={styles.scrim}
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <div className={styles.dialog} role="dialog" aria-modal="true" aria-label="Share your entry">
            {inner}
          </div>
        </div>
      )}
      <Toast message={toast} onDone={() => setToast("")} />
    </>
  );
}
