import styles from "./LivePredict.module.css";
import IconAsset from "./IconAsset.jsx";

function Arrow({ down }) {
  return <IconAsset name="ArrowUp" size={24} rotate={down ? 180 : 0} />;
}

/**
 * Live-window prediction interaction. The window is split into an "up" (top,
 * green) and "down" (bottom, orange) hover zone. Hovering reveals a directional
 * glow + the Icon Library arrow + a "{symbol} price up/down" label; clicking
 * calls onPredict(dir).
 *
 * `symbol` = the asset (e.g. "BTC"); null/omitted means multi → "All up/down".
 * `hint` = show a faint always-on up/down arrow pair (empty future windows) so
 * the predict affordance is discoverable before hover.
 */
export default function LivePredict({
  left,
  top = 0,
  width,
  height,
  onPredict,
  symbol = null,
  hint = false,
  centerSafe = false,
  nudgeKey = null,
  onHoverIn,
  onHoverOut,
}) {
  const upLabel = symbol ? `${symbol} price up` : "All up";
  const downLabel = symbol ? `${symbol} price down` : "All down";
  return (
    <div
      className={`${styles.box} ${hint ? styles.boxHint : ""}`}
      style={{ left: `${left}px`, top: `${top}px`, width: `${width}px`, height: `${height}px` }}
      onMouseEnter={onHoverIn}
      onMouseLeave={onHoverOut}
    >
      <button
        type="button"
        className={`${styles.zone} ${styles.zoneUp} ${centerSafe ? styles.zoneInset : ""}`}
        aria-label={upLabel}
        onClick={() => onPredict && onPredict("up")}
      >
        <span className={`${styles.glow} ${styles.glowUp}`} aria-hidden="true" />
        <span
          key={nudgeKey ? `nu-${nudgeKey}` : "nu"}
          className={`${styles.arrow} ${styles.arrowUp} ${nudgeKey ? styles.arrowNudge : ""}`}
          aria-hidden="true"
        >
          <Arrow />
        </span>
        <span className={`${styles.label} ${styles.labelUp}`} aria-hidden="true">
          {upLabel}
        </span>
      </button>
      <button
        type="button"
        className={`${styles.zone} ${styles.zoneDown} ${centerSafe ? styles.zoneInset : ""}`}
        aria-label={downLabel}
        onClick={() => onPredict && onPredict("down")}
      >
        <span className={`${styles.glow} ${styles.glowDown}`} aria-hidden="true" />
        <span
          key={nudgeKey ? `nd-${nudgeKey}` : "nd"}
          className={`${styles.arrow} ${styles.arrowDown} ${nudgeKey ? styles.arrowNudge : ""}`}
          aria-hidden="true"
        >
          <Arrow down />
        </span>
        <span className={`${styles.label} ${styles.labelDown}`} aria-hidden="true">
          {downLabel}
        </span>
      </button>
    </div>
  );
}
