import { forwardRef } from "react";
import styles from "./ShareCard.module.css";
import { ASSETS } from "../data/assets.js";
import { money, fmtMult } from "../data/slipMath.js";
import panel from "../assets/card-panel.svg";
import assetUrl from "../utils/assetUrl.js";

export const REFERRAL = "LS-7K2P";
export const USERNAME = "@gambloor";

/**
 * The 1200×675 share card for a submitted parlay (rendered off-screen inside the
 * share modal, scaled to fit and exported to PNG via html-to-image). Reuses the
 * Figma "Share images" notched panel + app tokens/fonts.
 */
const ShareCard = forwardRef(function ShareCard({ entry }, ref) {
  const windows = entry?.windows ?? [];
  return (
    <div className={styles.card} ref={ref}>
      <img className={styles.panel} src={assetUrl(panel)} alt="" aria-hidden="true" />

      <div className={styles.head}>
        <div className={styles.brandTab}>
          <div className={styles.coins}>
            {ASSETS.map((a) => (
              <img key={a.id} src={a.icon} alt="" />
            ))}
          </div>
          <div className={styles.brandCopy}>
            <span className={styles.kicker}>Crypto combo</span>
            <span className={styles.sub}>
              {windows.length} window{windows.length === 1 ? "" : "s"}
            </span>
          </div>
        </div>

        <div className={styles.summary}>
          <div className={styles.stat}>
            <span className={styles.statVal}>{money(entry.stake)}</span>
            <span className={styles.statLbl}>stake</span>
          </div>
          <div className={styles.stat}>
            <span className={styles.statVal}>≈{fmtMult(entry.multiplier)}</span>
            <span className={styles.statLbl}>multiplier</span>
          </div>
          <div className={styles.stat}>
            <span className={`${styles.statVal} ${styles.win}`}>~{money(entry.payout)}</span>
            <span className={styles.statLbl}>to win</span>
          </div>
        </div>
      </div>

      <div className={styles.windows}>
        {windows.map((w) => (
          <div key={w.startMin} className={styles.winRow}>
            <span className={styles.winLabel}>{w.label}</span>
            <div className={styles.picks}>
              {ASSETS.filter((a) => w.picks[a.id]).map((a) => (
                <span
                  key={a.id}
                  className={`${styles.pick} ${w.picks[a.id] === "up" ? styles.up : styles.down}`}
                >
                  {a.symbol} {w.picks[a.id] === "up" ? "▲" : "▼"}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className={styles.footer}>
        <div className={styles.user}>
          <span className={styles.uname}>{USERNAME}</span>
          <span className={styles.ref}>
            <span className={styles.refLbl}>Referral code:</span> {REFERRAL}
          </span>
        </div>
        <div className={styles.brand}>longshot</div>
      </div>
    </div>
  );
});

export default ShareCard;
