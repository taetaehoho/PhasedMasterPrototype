import styles from "./WindowGroup.module.css";
import { ASSETS } from "../data/assets.js";
import iconX from "../assets/icons/X.svg";
import assetUrl from "../utils/assetUrl.js";

/**
 * One window's prediction editor: a header (title + optional remove) and a
 * BTC/ETH/SOL row each with Up/Down toggle pills. Shared by the desktop slip
 * rail and the mobile inline predict panel.
 *
 *   title       – header label (e.g. "10:05–10:10am" or "10:05 • pick all 3")
 *   selections  – { [assetId]: 'up'|'down' }
 *   onToggle    – (assetId, dir) => void
 *   onRemove    – optional () => void (shows the X)
 *   large       – 44px touch pills (mobile)
 */
export default function WindowGroup({
  title,
  selections,
  onToggle,
  onRemove,
  large,
  isLive,
  assetIds,
  disabled = false,
}) {
  const assets = assetIds ? ASSETS.filter((a) => assetIds.includes(a.id)) : ASSETS;
  return (
    <div className={`${styles.group} ${large ? styles.groupLarge : ""}`}>
      {(title || onRemove) && (
        <div className={styles.tag}>
          <p className={styles.range}>
            {isLive && <span className={styles.liveDot} aria-hidden="true" />}
            {title}
          </p>
          {onRemove && (
            <button
              type="button"
              className={styles.removeBtn}
              aria-label="Remove window"
              onClick={onRemove}
              disabled={disabled}
            >
              <img className={styles.removeIcon} src={assetUrl(iconX)} alt="" />
            </button>
          )}
        </div>
      )}

      <div className={`${styles.selections} ${large ? styles.selectionsLarge : ""}`}>
        {assets.map((a) => {
          const dir = selections[a.id];
          const upBtn = (
            <button
              type="button"
              className={`${styles.pill} ${large ? styles.pillLarge : ""} ${dir === "up" ? styles.pillUp : ""}`}
              aria-pressed={dir === "up"}
              aria-label={`${a.symbol} up`}
              onClick={() => onToggle(a.id, "up")}
              disabled={disabled}
            >
              Up
            </button>
          );
          const downBtn = (
            <button
              type="button"
              className={`${styles.pill} ${large ? styles.pillLarge : ""} ${dir === "down" ? styles.pillDown : ""}`}
              aria-pressed={dir === "down"}
              aria-label={`${a.symbol} down`}
              onClick={() => onToggle(a.id, "down")}
              disabled={disabled}
            >
              Down
            </button>
          );
          // Large (mobile): label sits centered between the buttons — Up • BTC • Down.
          if (large) {
            return (
              <div key={a.id} className={`${styles.selectionRow} ${styles.selectionRowLarge}`}>
                {upBtn}
                <p className={styles.symbolCenter}>{a.symbol}</p>
                {downBtn}
              </div>
            );
          }
          return (
            <div key={a.id} className={styles.selectionRow}>
              <p className={styles.symbol}>{a.symbol}</p>
              <div className={styles.pillPair}>
                {upBtn}
                {downBtn}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
