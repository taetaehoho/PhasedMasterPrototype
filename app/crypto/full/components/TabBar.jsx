import styles from "./TabBar.module.css";

/**
 * Underline tab bar (Figma mobile Predict / Chat / Activity, node 4037:459).
 * Equal-width items; the active one gets primary text. A single underline
 * indicator slides between tabs when the selection changes. An optional
 * `badge` on an option renders a small count pill after the label
 * (e.g. entries in play).
 *
 *   options: [{ value, label, badge? }], value, onChange
 */
export default function TabBar({ options, value, onChange }) {
  const activeIndex = Math.max(0, options.findIndex((o) => o.value === value));
  return (
    <div
      className={styles.bar}
      role="tablist"
      style={{ "--tab-count": options.length, "--active-index": activeIndex }}
    >
      {options.map((o) => {
        const active = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            role="tab"
            aria-selected={active}
            className={`${styles.tab} ${active ? styles.tabActive : ""}`}
            onClick={() => onChange(o.value)}
          >
            <span className={styles.label}>{o.label}</span>
            {o.badge != null && <span className={styles.badge}>{o.badge}</span>}
          </button>
        );
      })}
      <span className={styles.slider} aria-hidden="true" />
    </div>
  );
}
