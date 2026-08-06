import styles from "./EntryConfirmation.module.css";
import Toast from "./Toast.jsx";
import useShareCard from "../hooks/useShareCard.js";
import { money, fmtMult } from "../data/slipMath.js";
import iconCheck from "../assets/icons/CheckFat.svg";
import assetUrl from "../utils/assetUrl.js";
import IconAsset from "./IconAsset.jsx";

/**
 * Confirmed-entry panel shown after a parlay is submitted (shared by the
 * desktop rail and the mobile parlay sheet). Reads a frozen entry snapshot
 * (buildEntrySnapshot): Wager / Multiplier / To win, the inline share actions
 * (Download / Copy image / Post on X), and Done.
 *
 *   entry, onDone()
 */
export default function EntryConfirmation({ entry, onDone }) {
  const { cardRef, toast, setToast, download, copy, postX } = useShareCard(entry);

  return (
    <div className={styles.wrap}>
      <span className={styles.check}>
        <img src={assetUrl(iconCheck)} alt="" />
      </span>
      <p className={styles.title}>Entry placed</p>

      <div className={styles.details}>
        <div className={styles.row}>
          <span>Wager</span>
          <span>{money(entry.stake)}</span>
        </div>
        <div className={styles.row}>
          <span>Multiplier</span>
          <span>{fmtMult(entry.multiplier)}</span>
        </div>
        <div className={styles.row}>
          <span>To win</span>
          <span>{money(entry.payout)}</span>
        </div>
      </div>

      <div className={styles.shareSection}>
        <p className={styles.shareTitle}>Share your entry</p>
        <div className={styles.shareActions}>
          <button type="button" className={styles.shareAction} onClick={download}>
            <span className={styles.disc}>
              <IconAsset name="DownloadSimple" size={22} />
            </span>
            Download
          </button>
          <button type="button" className={styles.shareAction} onClick={copy}>
            <span className={styles.disc}>
              <IconAsset name="Copy" size={22} />
            </span>
            Copy image
          </button>
          <button type="button" className={styles.shareAction} onClick={postX}>
            <span className={styles.disc}>
              <IconAsset name="XLogo" size={20} />
            </span>
            Post on X
          </button>
        </div>
      </div>

      <button type="button" className={styles.done} onClick={onDone}>
        Done
      </button>

      {/* Off-screen capture target for the share actions (grey placeholder). */}
      <div className={styles.capture} aria-hidden="true">
        <div className={styles.placeholderCard} ref={cardRef}>
          <span className={styles.placeholderLabel}>Share card</span>
        </div>
      </div>
      <Toast message={toast} onDone={() => setToast("")} />
    </div>
  );
}
