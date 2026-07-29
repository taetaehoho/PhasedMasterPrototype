import styles from "./EntryConfirmation.module.css";
import Toast from "./Toast.jsx";
import useShareCard from "../hooks/useShareCard.js";
import { money, fmtMult } from "../data/slipMath.js";
import iconCheck from "../assets/icons/CheckFat.svg";

/* Phosphor DownloadSimple / Copy / XLogo — the inline share actions. */
const IconDownload = () => (
  <svg width="22" height="22" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true">
    <path d="M224 152v56a16 16 0 0 1-16 16H48a16 16 0 0 1-16-16v-56a8 8 0 0 1 16 0v56h160v-56a8 8 0 0 1 16 0Zm-101.66 5.66a8 8 0 0 0 11.32 0l40-40a8 8 0 0 0-11.32-11.32L136 132.69V40a8 8 0 0 0-16 0v92.69l-26.34-26.35a8 8 0 0 0-11.32 11.32Z" />
  </svg>
);
const IconCopy = () => (
  <svg width="22" height="22" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true">
    <path d="M216 32H88a8 8 0 0 0-8 8v40H40a8 8 0 0 0-8 8v128a8 8 0 0 0 8 8h128a8 8 0 0 0 8-8v-40h40a8 8 0 0 0 8-8V40a8 8 0 0 0-8-8Zm-56 176H48V96h112Zm48-48h-32V88a8 8 0 0 0-8-8H96V48h112Z" />
  </svg>
);
const IconX = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
);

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
        <img src={iconCheck} alt="" />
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
              <IconDownload />
            </span>
            Download
          </button>
          <button type="button" className={styles.shareAction} onClick={copy}>
            <span className={styles.disc}>
              <IconCopy />
            </span>
            Copy image
          </button>
          <button type="button" className={styles.shareAction} onClick={postX}>
            <span className={styles.disc}>
              <IconX />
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
