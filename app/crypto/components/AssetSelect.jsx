import { useEffect, useRef, useState } from "react";
import styles from "./AssetSelect.module.css";
import { ASSETS } from "../data/assets.js";

/** Compact asset picker pill (coin icon + name + caret) with a floating menu.
 *  `options` is [MULTI, ...ASSETS]; the "Multi" row shows the three coin icons
 *  stacked, every other row a single coin. */
export default function AssetSelect({ value, onChange, options, caret }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const current = options.find((a) => a.id === value) || options[0];

  useEffect(() => {
    if (!open) return;
    const onDoc = (e) => ref.current && !ref.current.contains(e.target) && setOpen(false);
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const renderContent = (a) =>
    a.id === "multi" ? (
      <>
        <span className={styles.coinStack}>
          {ASSETS.map((c) => (
            <img key={c.id} className={styles.coinStackIcon} src={c.icon} alt="" />
          ))}
        </span>
        <span className={styles.name}>Multi</span>
      </>
    ) : (
      <>
        <img className={styles.coin} src={a.icon} alt="" />
        <span className={styles.name}>{a.name}</span>
      </>
    );

  return (
    <div className={styles.wrap} ref={ref}>
      <button
        type="button"
        className={styles.pill}
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        {renderContent(current)}
        <img className={`${styles.caret} ${open ? styles.caretOpen : ""}`} src={caret} alt="" />
      </button>

      <div className={`${styles.menu} ${open ? styles.menuOpen : ""}`} role="listbox">
        {options.map((a) => (
          <button
            key={a.id}
            type="button"
            role="option"
            aria-selected={a.id === value}
            className={`${styles.item} ${a.id === value ? styles.itemSelected : ""}`}
            onClick={() => {
              onChange(a.id);
              setOpen(false);
            }}
          >
            {renderContent(a)}
          </button>
        ))}
      </div>
    </div>
  );
}
