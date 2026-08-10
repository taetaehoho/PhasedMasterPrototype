import { useEffect, useRef } from "react";
import styles from "./Sheet.module.css";

/**
 * Reusable bottom sheet (ported from the design-system sheet-tray primitive +
 * the wallet_betslip slip-sheet behavior): scrim + sheet, slide up/down, grab
 * handle with touch-drag-to-dismiss, close on scrim/Escape, body scroll-lock,
 * reduced-motion aware. Always mounted so open/close both animate.
 *
 *   open, onClose, children, ariaLabel
 */
export default function Sheet({ open, onClose, children, ariaLabel, embedded = false }) {
  const sheetRef = useRef(null);
  const drag = useRef({ startY: 0, cur: 0, active: false });

  // Body scroll-lock + Escape while open.
  useEffect(() => {
    if (!open || embedded) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener("keydown", onKey);
    };
  }, [open, onClose, embedded]);

  const onTouchStart = (e) => {
    drag.current = { startY: e.touches[0].clientY, cur: 0, active: true };
    if (sheetRef.current) sheetRef.current.style.transition = "none";
  };
  const onTouchMove = (e) => {
    if (!drag.current.active) return;
    const dy = Math.max(0, e.touches[0].clientY - drag.current.startY);
    drag.current.cur = dy;
    if (sheetRef.current) sheetRef.current.style.transform = `translateY(${dy}px)`;
  };
  const onTouchEnd = () => {
    if (!drag.current.active) return;
    const { cur } = drag.current;
    drag.current.active = false;
    if (sheetRef.current) {
      sheetRef.current.style.transition = "";
      sheetRef.current.style.transform = "";
    }
    if (cur > 90) onClose();
  };

  return (
    <>
      {!embedded && <div
        className={`${styles.scrim} ${open ? styles.scrimOpen : ""}`}
        onClick={onClose}
        aria-hidden="true"
      />}
      <div
        ref={sheetRef}
        className={`${styles.sheet} ${open ? styles.sheetOpen : ""} ${embedded ? styles.sheetEmbedded : ""}`}
        role="dialog"
        aria-modal={embedded ? undefined : "true"}
        aria-label={ariaLabel}
        aria-hidden={open ? "false" : "true"}
      >
        <div
          className={styles.grab}
          onTouchStart={onTouchStart}
          onTouchMove={onTouchMove}
          onTouchEnd={onTouchEnd}
          aria-hidden="true"
        >
          <span className={styles.grabBar} />
        </div>
        <div className={styles.body}>{children}</div>
      </div>
    </>
  );
}
