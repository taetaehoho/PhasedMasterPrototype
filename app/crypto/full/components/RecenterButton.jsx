import styles from "./RecenterButton.module.css";

/* Phosphor FrameCorners (regular) — reframe/recenter affordance. */
function FrameCornersIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true">
      <path d="M216 48v40a8 8 0 0 1-16 0V56h-32a8 8 0 0 1 0-16h40a8 8 0 0 1 8 8ZM88 200H56v-32a8 8 0 0 0-16 0v40a8 8 0 0 0 8 8h40a8 8 0 0 0 0-16Zm120-40a8 8 0 0 0-8 8v32h-32a8 8 0 0 0 0 16h40a8 8 0 0 0 8-8v-40a8 8 0 0 0-8-8ZM88 40H48a8 8 0 0 0-8 8v40a8 8 0 0 0 16 0V56h32a8 8 0 0 0 0-16Z" />
    </svg>
  );
}

/**
 * "Recenter" pill for a chart's bottom-left controls. Rendered only while the
 * price line has been panned fully off-screen; clicking snaps the pan back to
 * the live view. Matches the chart zoom button's dark-control aesthetic.
 */
export default function RecenterButton({ onClick }) {
  return (
    <button type="button" className={styles.recenter} onClick={onClick} aria-label="Recenter chart">
      <FrameCornersIcon />
      <span>Recenter</span>
    </button>
  );
}
