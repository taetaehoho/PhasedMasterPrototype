import styles from "./MobileSlipBar.module.css";
import { money, fmtAmt } from "../data/slipMath.js";
import caretDown from "../assets/icons/CaretDown.svg";
import assetUrl from "../utils/assetUrl.js";

/**
 * Fixed-bottom mobile slip summary (Figma node 2369:2219). A count badge +
 * "Predictions" + "$stake pays ~payout" + caret-up. Tapping opens the parlay
 * sheet (submit happens there).
 *
 *   multiplier, legCount, stake, hasLegs, onOpen()
 */
export default function MobileSlipBar({ multiplier, windowCount, stake, hasLegs, onOpen, embedded = false }) {
  const payout = stake * multiplier;
  return (
    <button type="button" className={`${styles.bar} ${embedded ? styles.embedded : ""}`} onClick={onOpen} aria-label="Open combo">
      <div className={styles.left}>
        <span className={styles.count}>{windowCount}</span>
        <div className={styles.copy}>
          <span className={styles.title}>{hasLegs ? "Windows" : "Add a selection"}</span>
          {hasLegs && (
            <span className={styles.sub}>
              ${fmtAmt(stake)} pays ~{money(payout)}
            </span>
          )}
        </div>
      </div>
      <img className={styles.chev} src={assetUrl(caretDown)} alt="" />
    </button>
  );
}
