import styles from "./ChartHoverPopover.module.css";
import { ASSETS, ASSET_BY_ID } from "../data/assets.js";
import { PER_LEG_ODDS, fmtMult } from "../data/slipMath.js";

/**
 * Chart player-entry hover (Figma Chart Hover, node 1651:11681 — extended).
 * Shows the player's full parlay: their Up/Down for BTC/ETH/SOL across each time
 * window, plus the window/leg count and the resulting multiplier.
 */
export default function ChartHoverPopover({ entry }) {
  if (!entry) return null;
  const legCount = entry.windows.reduce((n, w) => n + Object.keys(w.picks).length, 0);
  const multiplier = Math.pow(PER_LEG_ODDS, legCount);
  const accent = ASSET_BY_ID[entry.anchorAssetId]?.color;

  return (
    <div className={styles.popover} role="tooltip">
      <div className={styles.head}>
        <span className={styles.identity}>
          <span className={styles.avatar} style={{ background: accent }}>
            {entry.initial}
          </span>
          <span className={styles.user}>{entry.user}</span>
        </span>
        <span className={styles.mult}>≈{fmtMult(multiplier)}</span>
      </div>

      <p className={styles.sub}>
        {entry.windows.length} window{entry.windows.length === 1 ? "" : "s"}
      </p>

      <div className={styles.windows}>
        {entry.windows.map((w) => (
          <div key={w.label} className={styles.winRow}>
            <span className={styles.winLabel}>{w.label}</span>
            <span className={styles.chips}>
              {ASSETS.map((a) => {
                const dir = w.picks[a.id];
                if (!dir) return null;
                return (
                  <span
                    key={a.id}
                    className={`${styles.chip} ${dir === "up" ? styles.chipUp : styles.chipDown}`}
                  >
                    {a.symbol} {dir === "up" ? "▲" : "▼"}
                  </span>
                );
              })}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
