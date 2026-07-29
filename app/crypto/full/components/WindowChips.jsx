import { useEffect, useRef } from "react";
import styles from "./WindowChips.module.css";

/**
 * Horizontal window selector (mobile). Prepopulated with upcoming windows; chips
 * pick which window the inline predict panel edits; the live chip is accented.
 * Selecting an edge chip auto-scrolls it into view.
 *
 *   windows: [{ id, label, soonest }], selectedId, onSelect(id)
 */
export default function WindowChips({ windows, selectedId, onSelect }) {
  const rowRef = useRef(null);
  useEffect(() => {
    const el = rowRef.current?.querySelector('[aria-pressed="true"]');
    if (el) el.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
  }, [selectedId]);

  return (
    <div className={styles.row} ref={rowRef}>
      {windows.map((w) => {
        const selected = w.id === selectedId;
        return (
          <button
            key={w.id}
            type="button"
            className={`${styles.chip} ${selected ? styles.chipSelected : ""} ${
              w.soonest ? styles.chipLive : ""
            }`}
            aria-pressed={selected}
            onClick={() => onSelect(w.id)}
          >
            {w.soonest && <span className={styles.liveDot} aria-hidden="true" />}
            {w.label}
          </button>
        );
      })}
    </div>
  );
}
