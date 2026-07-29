import styles from "./InlinePredict.module.css";
import WindowGroup from "./WindowGroup.jsx";

/**
 * Mobile inline predict panel: edits the selected window's picks with big touch
 * Up/Down toggles (no header — the chips above already name the window).
 *
 *   windowId, selections, onToggle(assetId, dir)
 */
export default function InlinePredict({ windowId, selections, onToggle, assetIds }) {
  if (windowId == null) {
    return (
      <div className={styles.panel}>
        <p className={styles.empty}>Pick a window above to start predicting.</p>
      </div>
    );
  }
  return (
    <div className={styles.panel}>
      <WindowGroup selections={selections || {}} onToggle={onToggle} assetIds={assetIds} large />
    </div>
  );
}
