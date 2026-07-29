import { useEffect } from "react";
import styles from "./UserParlayModal.module.css";
import Sheet from "./Sheet.jsx";
import { ASSETS, ASSET_BY_ID } from "../data/assets.js";
import { PER_LEG_ODDS, fmtMult } from "../data/slipMath.js";

/**
 * Another user's full parlay, opened by tapping an activity row or a chart
 * player dot. Desktop = centered dialog over a scrim; mobile = bottom Sheet.
 * `player` = { user, initial, windows: [{ label, picks }], anchorAssetId? }.
 */
export default function UserParlayModal({ open, player, isMobile, onClose }) {
  // Desktop scrim needs its own Escape + scroll-lock (Sheet handles mobile).
  useEffect(() => {
    if (isMobile || !open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener("keydown", onKey);
    };
  }, [isMobile, open, onClose]);

  if (!player) return isMobile ? <Sheet open={false} onClose={onClose} /> : null;

  const legCount = player.windows.reduce((n, w) => n + Object.keys(w.picks).length, 0);
  const multiplier = Math.pow(PER_LEG_ODDS, legCount);
  const accent = ASSET_BY_ID[player.anchorAssetId]?.color ?? "#b57bff";

  const inner = (
    <div className={styles.body}>
      <div className={styles.head}>
        <span className={styles.identity}>
          <span className={styles.avatar} style={{ background: accent }}>
            {player.initial}
          </span>
          <span className={styles.user}>{player.user}</span>
        </span>
        <span className={styles.mult}>≈{fmtMult(multiplier)}</span>
      </div>

      <p className={styles.sub}>
        {player.windows.length} window{player.windows.length === 1 ? "" : "s"}
      </p>

      <div className={styles.windows}>
        {player.windows.map((w) => (
          <div key={w.label} className={styles.winRow}>
            <span className={styles.winLabel}>{w.label}</span>
            <span className={styles.chips}>
              {ASSETS.filter((a) => w.picks[a.id]).map((a) => (
                <span
                  key={a.id}
                  className={`${styles.chip} ${
                    w.picks[a.id] === "up" ? styles.chipUp : styles.chipDown
                  }`}
                >
                  {a.symbol} {w.picks[a.id] === "up" ? "▲" : "▼"}
                </span>
              ))}
            </span>
          </div>
        ))}
      </div>
    </div>
  );

  if (isMobile) {
    return (
      <Sheet open={open} onClose={onClose} ariaLabel={`${player.user}'s combo`}>
        {inner}
      </Sheet>
    );
  }

  return open ? (
    <div
      className={styles.scrim}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className={styles.dialog} role="dialog" aria-modal="true" aria-label={`${player.user}'s combo`}>
        {inner}
        <button type="button" className={styles.close} onClick={onClose}>
          Close
        </button>
      </div>
    </div>
  ) : null;
}
