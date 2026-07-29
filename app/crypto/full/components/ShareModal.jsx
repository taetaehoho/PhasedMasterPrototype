import { useCallback, useEffect, useLayoutEffect, useRef } from "react";
import styles from "./ShareModal.module.css";
import Sheet from "./Sheet.jsx";
import Toast from "./Toast.jsx";
import useShareCard from "../hooks/useShareCard.js";

const IconDownload = () => (
  <svg width="24" height="24" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true">
    <path d="M224 152v56a16 16 0 0 1-16 16H48a16 16 0 0 1-16-16v-56a8 8 0 0 1 16 0v56h160v-56a8 8 0 0 1 16 0Zm-101.66 5.66a8 8 0 0 0 11.32 0l40-40a8 8 0 0 0-11.32-11.32L136 132.69V40a8 8 0 0 0-16 0v92.69l-26.34-26.35a8 8 0 0 0-11.32 11.32Z" />
  </svg>
);
const IconCopy = () => (
  <svg width="24" height="24" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true">
    <path d="M216 32H88a8 8 0 0 0-8 8v40H40a8 8 0 0 0-8 8v128a8 8 0 0 0 8 8h128a8 8 0 0 0 8-8v-40h40a8 8 0 0 0 8-8V40a8 8 0 0 0-8-8Zm-56 176H48V96h112Zm48-48h-32V88a8 8 0 0 0-8-8H96V48h112Z" />
  </svg>
);
const IconX = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
);
const IconClose = () => (
  <svg width="20" height="20" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true">
    <path d="M205.66 194.34a8 8 0 0 1-11.32 11.32L128 139.31l-66.34 66.35a8 8 0 0 1-11.32-11.32L116.69 128 50.34 61.66a8 8 0 0 1 11.32-11.32L128 116.69l66.34-66.35a8 8 0 0 1 11.32 11.32L139.31 128Z" />
  </svg>
);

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
          <IconClose />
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
            <IconDownload />
          </span>
          Download
        </button>
        <button type="button" className={styles.action} onClick={copy}>
          <span className={styles.disc}>
            <IconCopy />
          </span>
          Copy image
        </button>
        <button type="button" className={styles.action} onClick={postX}>
          <span className={styles.disc}>
            <IconX />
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
