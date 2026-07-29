import styles from "./CoMovementCard.module.css";
import { ASSET_BY_ID } from "../data/assets.js";

// Pairwise co-movement breakdown (Figma node 4003:2009). Historical aggregates.
const PAIRS = [
  { a: "eth", b: "sol", pct: 83 },
  { a: "btc", b: "eth", pct: 80 },
  { a: "btc", b: "sol", pct: 77 },
];

/**
 * Co-movement stat card: headline percentage + a pairwise consensus breakdown
 * (coin pair · label · consensus bar · %). `condensed` renders a compact,
 * full-width variant pinned to the top of the mobile Activity tab. `stacked`
 * puts the bars underneath the headline (used when the "My entries" panel
 * shares the row and the card is half-width).
 */
export default function CoMovementCard({ value = 80, condensed = false, stacked = false }) {
  return (
    <section
      className={`${styles.card} ${condensed ? styles.cardCondensed : ""} ${
        stacked ? styles.cardStacked : ""
      }`}
    >
      <div className={styles.head}>
        {condensed ? (
          <p className={styles.headline}>
            <span className={styles.valueInline}>{value}%</span> avg market co-movement
          </p>
        ) : (
          <>
            <p className={styles.value}>{value}%</p>
            <p className={styles.label}>avg market co-movement</p>
            <p className={styles.sub}>Based on last 144 resolved slots</p>
          </>
        )}
      </div>

      <div className={styles.rows}>
        {PAIRS.map(({ a, b, pct }) => (
          <div key={`${a}-${b}`} className={styles.row}>
            <span className={styles.pair}>
              <img className={styles.coin} src={ASSET_BY_ID[a].icon} alt="" />
              <img className={styles.coin} src={ASSET_BY_ID[b].icon} alt="" />
            </span>
            <span className={styles.pairLabel}>
              {ASSET_BY_ID[a].symbol} / {ASSET_BY_ID[b].symbol}
            </span>
            <span className={styles.barWrap}>
              <span className={styles.track} />
              <span className={styles.fill} style={{ width: `${pct}%` }} />
            </span>
            <span className={styles.pct}>{pct}%</span>
          </div>
        ))}
      </div>
    </section>
  );
}
