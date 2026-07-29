import { useEffect, useRef, useState } from "react";
import styles from "./Dropdown.module.css";
import useIsMobile from "../hooks/useIsMobile.js";
import Sheet from "./Sheet.jsx";
import caretDown from "../assets/icons/CaretDown.svg";

/* Regular (thin) checkmark for the selected sheet option. */
function CheckMark() {
  return (
    <svg
      className={styles.sheetCheck}
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M20 6L9 17l-5-5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Pill dropdown (ported from the CryptoChart reference). On desktop the menu is
 * an animated floating popover (closes on outside click / Escape). On mobile it
 * opens a bottom sheet instead — bigger touch targets, no overlap with the
 * chart, matching the design-system sheet-tray pattern.
 *
 *   options, value, onChange, getKey, render(option), sheetTitle
 *   sheetPlain – mobile sheet with no title/check and right-aligned rows (assets)
 */
export default function Dropdown({ options, value, onChange, getKey, render, sheetTitle, sheetPlain }) {
  const [open, setOpen] = useState(false);
  const isMobile = useIsMobile();
  const ref = useRef(null);

  // Outside-click / Escape only apply to the desktop floating popover; the
  // mobile sheet manages its own scrim / Escape / drag-to-dismiss.
  useEffect(() => {
    if (!open || isMobile) return;
    const onDoc = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, isMobile]);

  const selectedKey = getKey(value);
  const select = (opt) => {
    onChange(opt);
    setOpen(false);
  };

  return (
    <div className={styles.wrap} ref={ref}>
      <button
        type="button"
        className={styles.pill}
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        <span className={styles.triggerContent}>{render(value)}</span>
        <img
          className={`${styles.caret} ${open ? styles.caretOpen : ""}`}
          src={caretDown}
          alt=""
        />
      </button>

      {isMobile ? (
        <Sheet open={open} onClose={() => setOpen(false)} ariaLabel={sheetTitle || "Select"}>
          {!sheetPlain && sheetTitle && <p className={styles.sheetTitle}>{sheetTitle}</p>}
          <div className={styles.sheetList} role="listbox">
            {options.map((opt) => {
              const k = getKey(opt);
              const selected = k === selectedKey;
              return (
                <button
                  key={k}
                  type="button"
                  role="option"
                  aria-selected={selected}
                  className={`${styles.sheetItem} ${sheetPlain ? styles.sheetItemRight : ""} ${
                    selected ? styles.sheetItemSelected : ""
                  }`}
                  onClick={() => select(opt)}
                >
                  <span className={styles.sheetItemContent}>{render(opt)}</span>
                  {!sheetPlain && selected && <CheckMark />}
                </button>
              );
            })}
          </div>
        </Sheet>
      ) : (
        <div className={`${styles.menu} ${open ? styles.menuOpen : ""}`} role="listbox">
          {options.map((opt) => {
            const k = getKey(opt);
            const selected = k === selectedKey;
            return (
              <button
                key={k}
                type="button"
                role="option"
                aria-selected={selected}
                className={`${styles.item} ${selected ? styles.itemSelected : ""}`}
                onClick={() => select(opt)}
              >
                {render(opt)}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
