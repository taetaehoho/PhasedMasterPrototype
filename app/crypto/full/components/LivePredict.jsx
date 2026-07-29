import styles from "./LivePredict.module.css";

/* Authentic Icon Library ArrowUp path (node 1:6554), recolored via currentColor
   and rotated 180° for the down direction (same vertical-arrow glyph). */
function Arrow({ down }) {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      style={down ? { transform: "rotate(180deg)" } : undefined}
    >
      <path
        d="M25.7075 14.7075C25.6146 14.8005 25.5043 14.8742 25.3829 14.9246C25.2615 14.9749 25.1314 15.0008 25 15.0008C24.8686 15.0008 24.7385 14.9749 24.6171 14.9246C24.4957 14.8742 24.3854 14.8005 24.2925 14.7075L17 7.41375V27C17 27.2652 16.8946 27.5196 16.7071 27.7071C16.5196 27.8946 16.2652 28 16 28C15.7348 28 15.4804 27.8946 15.2929 27.7071C15.1054 27.5196 15 27.2652 15 27V7.41375L7.7075 14.7075C7.51986 14.8951 7.26536 15.0006 7 15.0006C6.73464 15.0006 6.48014 14.8951 6.2925 14.7075C6.10486 14.5199 5.99944 14.2654 5.99944 14C5.99944 13.7346 6.10486 13.4801 6.2925 13.2925L15.2925 4.2925C15.3854 4.19952 15.4957 4.12576 15.6171 4.07544C15.7385 4.02512 15.8686 3.99921 16 3.99921C16.1314 3.99921 16.2615 4.02512 16.3829 4.07544C16.5043 4.12576 16.6146 4.19952 16.7075 4.2925L25.7075 13.2925C25.8005 13.3854 25.8742 13.4957 25.9246 13.6171C25.9749 13.7385 26.0008 13.8686 26.0008 14C26.0008 14.1314 25.9749 14.2615 25.9246 14.3829C25.8742 14.5043 25.8005 14.6146 25.7075 14.7075Z"
        fill="currentColor"
      />
    </svg>
  );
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
