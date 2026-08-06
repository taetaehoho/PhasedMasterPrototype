import styles from "./RecenterButton.module.css";
import IconAsset from "./IconAsset.jsx";

/**
 * "Recenter" pill for a chart's bottom-left controls. Rendered only while the
 * price line has been panned fully off-screen; clicking snaps the pan back to
 * the live view. Matches the chart zoom button's dark-control aesthetic.
 */
export default function RecenterButton({ onClick }) {
  return (
    <button type="button" className={styles.recenter} onClick={onClick} aria-label="Recenter chart">
      <IconAsset name="Crop" size={18} />
      <span>Recenter</span>
    </button>
  );
}
