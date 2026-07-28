import styles from "./OptionChip.module.css";

/**
 * A prediction option pill. `option` is { label, alts } — alternates render as
 * dimmed "or" joins, e.g. "Strategy or Strategize or Strategic".
 */
export default function OptionChip({ option, selected = false, mentioned = false, onClick }) {
  const words = [option.label, ...(option.alts || [])];
  return (
    <button
      type="button"
      className={`${styles.chip} ${selected ? styles.selected : ""}`}
      onClick={onClick}
      aria-pressed={selected}
    >
      {words.map((w, i) => (
        <span key={i} className={styles.word}>
          {i > 0 && <span className={styles.or}>or</span>}
          {w}
        </span>
      ))}
      {mentioned && <span className={styles.mentioned}>· mentioned</span>}
    </button>
  );
}
