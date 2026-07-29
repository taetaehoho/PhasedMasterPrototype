import styles from "./RollingNumber.module.css";

const DIGITS = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"];

/**
 * Odometer-style number (ported from the CryptoChart reference). Each digit is a
 * vertical 0–9 strip translated to its current value, so changes roll smoothly.
 * Non-digit characters ($ , .) render statically. Assumes a fixed-width format so
 * digit columns stay aligned and animate in place between updates.
 */
export default function RollingNumber({ value }) {
  return (
    <span className={styles.roll}>
      {value.split("").map((ch, i) =>
        /\d/.test(ch) ? (
          <span key={i} className={styles.digit}>
            <span
              className={styles.column}
              style={{ transform: `translateY(${-Number(ch) * 10}%)` }}
            >
              {DIGITS.map((d) => (
                <span key={d} className={styles.cell}>
                  {d}
                </span>
              ))}
            </span>
          </span>
        ) : (
          <span key={i} className={styles.static}>
            {ch}
          </span>
        )
      )}
    </span>
  );
}
