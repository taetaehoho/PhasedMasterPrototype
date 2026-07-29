import { useState } from "react";
import styles from "./ChartLegend.module.css";
import RecenterButton from "./RecenterButton.jsx";
import { ASSETS, ASSET_IDS } from "../data/assets.js";

/* Phosphor Keyboard (regular), via currentColor. */
function KeyboardIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true">
      <path d="M224 48H32a16 16 0 0 0-16 16v128a16 16 0 0 0 16 16h192a16 16 0 0 0 16-16V64a16 16 0 0 0-16-16Zm0 144H32V64h192v128Zm-16-64a8 8 0 0 1-8 8H56a8 8 0 0 1 0-16h144a8 8 0 0 1 8 8Zm0 32a8 8 0 0 1-8 8h-24a8 8 0 0 1 0-16h24a8 8 0 0 1 8 8Zm-144 0a8 8 0 0 1-8 8H48a8 8 0 0 1 0-16h8a8 8 0 0 1 8 8Zm88 0a8 8 0 0 1-8 8H88a8 8 0 0 1 0-16h56a8 8 0 0 1 8 8ZM48 96a8 8 0 0 1 8-8h8a8 8 0 0 1 0 16h-8a8 8 0 0 1-8-8Zm40 0a8 8 0 0 1 8-8h8a8 8 0 0 1 0 16h-8a8 8 0 0 1-8-8Zm40 0a8 8 0 0 1 8-8h8a8 8 0 0 1 0 16h-8a8 8 0 0 1-8-8Zm40 0a8 8 0 0 1 8-8h8a8 8 0 0 1 0 16h-8a8 8 0 0 1-8-8Z" />
    </svg>
  );
}

/* Authentic Figma MagnifyingGlassPlus path (node 4025:131), recolored via
   currentColor so it goes muted -> full white on hover. */
function ZoomIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path
        d="M11.875 8.75C11.875 8.91576 11.8092 9.07473 11.6919 9.19194C11.5747 9.30915 11.4158 9.375 11.25 9.375H9.375V11.25C9.375 11.4158 9.30915 11.5747 9.19194 11.6919C9.07473 11.8092 8.91576 11.875 8.75 11.875C8.58424 11.875 8.42527 11.8092 8.30806 11.6919C8.19085 11.5747 8.125 11.4158 8.125 11.25V9.375H6.25C6.08424 9.375 5.92527 9.30915 5.80806 9.19194C5.69085 9.07473 5.625 8.91576 5.625 8.75C5.625 8.58424 5.69085 8.42527 5.80806 8.30806C5.92527 8.19085 6.08424 8.125 6.25 8.125H8.125V6.25C8.125 6.08424 8.19085 5.92527 8.30806 5.80806C8.42527 5.69085 8.58424 5.625 8.75 5.625C8.91576 5.625 9.07473 5.69085 9.19194 5.80806C9.30915 5.92527 9.375 6.08424 9.375 6.25V8.125H11.25C11.4158 8.125 11.5747 8.19085 11.6919 8.30806C11.8092 8.42527 11.875 8.58424 11.875 8.75ZM17.9422 17.9422C17.8841 18.0003 17.8152 18.0464 17.7393 18.0779C17.6635 18.1093 17.5821 18.1255 17.5 18.1255C17.4179 18.1255 17.3365 18.1093 17.2607 18.0779C17.1848 18.0464 17.1159 18.0003 17.0578 17.9422L13.1469 14.0305C11.7857 15.1642 10.0398 15.7296 8.27245 15.6089C6.50506 15.4883 4.85223 14.6909 3.65779 13.3826C2.46335 12.0744 1.81926 10.356 1.85951 8.58493C1.89976 6.81388 2.62125 5.12653 3.87389 3.87389C5.12653 2.62125 6.81388 1.89976 8.58493 1.85951C10.356 1.81926 12.0744 2.46335 13.3826 3.65779C14.6909 4.85223 15.4883 6.50506 15.6089 8.27245C15.7296 10.0398 15.1642 11.7857 14.0305 13.1469L17.9422 17.0578C18.0003 17.1159 18.0464 17.1848 18.0779 17.2607C18.1093 17.3365 18.1255 17.4179 18.1255 17.5C18.1255 17.5821 18.1093 17.6635 18.0779 17.7393C18.0464 17.8152 18.0003 17.8841 17.9422 17.9422ZM8.75 14.375C9.86252 14.375 10.9501 14.0451 11.8751 13.427C12.8001 12.8089 13.5211 11.9304 13.9468 10.9026C14.3726 9.87476 14.484 8.74376 14.2669 7.65262C14.0499 6.56147 13.5141 5.55919 12.7275 4.77252C11.9408 3.98585 10.9385 3.45012 9.84738 3.23308C8.75624 3.01604 7.62524 3.12743 6.59741 3.55318C5.56957 3.97892 4.69107 4.69989 4.07298 5.62492C3.4549 6.54994 3.125 7.63748 3.125 8.75C3.12665 10.2413 3.71982 11.6711 4.77435 12.7256C5.82889 13.7802 7.25866 14.3733 8.75 14.375Z"
        fill="currentColor"
      />
    </svg>
  );
}

/* Phosphor MagnifyingGlassMinus (same glyph as the advanced chart's zoom-out),
   via currentColor. */
function ZoomOutIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true">
      <path d="M232.49 215.51 185 168a92.12 92.12 0 1 0-17 17l47.53 47.54a12 12 0 0 0 17-17ZM44 112a68 68 0 1 1 68 68 68.07 68.07 0 0 1-68-68Zm100 12H80a12 12 0 0 1 0-24h64a12 12 0 0 1 0 24Z" />
    </svg>
  );
}

/**
 * Chart bottom-left legend (Figma node 4025:152): a zoom button + the
 * BTC/ETH/SOL color legend. Hovering an item emphasizes that asset's line on the
 * chart (and dims the other legend items); no show/hide toggle. The zoom button
 * enters the zoomed single-window view (`onZoom`); `zoomOut` flips it to the
 * minus glyph for leaving that view. `zoomOnly` renders just the button
 * (compact/mobile chart).
 *
 *   assetIds = which assets to show; hoverAsset + onHover(id) drive emphasis.
 */
export default function ChartLegend({
  assetIds = ASSET_IDS,
  hoverAsset,
  onHover,
  onZoom,
  zoomOnly = false,
  zoomOut = false,
  showRecenter = false,
  onRecenter,
}) {
  const shown = ASSETS.filter((a) => assetIds.includes(a.id));
  const [hintOpen, setHintOpen] = useState(false);
  return (
    <div className={`${styles.legend} ${zoomOnly ? styles.legendCompact : ""}`}>
      {onZoom && (
        <button
          type="button"
          className={styles.zoom}
          aria-label={zoomOut ? "Zoom out" : "Zoomed chart view"}
          onClick={onZoom}
        >
          {zoomOut ? <ZoomOutIcon /> : <ZoomIcon />}
        </button>
      )}
      {/* Appears only once the price line is panned off-screen. */}
      {showRecenter && onRecenter && <RecenterButton onClick={onRecenter} />}
      {!zoomOnly && !zoomOut && (
        <span
          className={styles.hintWrap}
          onMouseEnter={() => setHintOpen(true)}
          onMouseLeave={() => setHintOpen(false)}
        >
          <button
            type="button"
            className={styles.zoom}
            aria-label="Keyboard shortcuts"
            onClick={() => setHintOpen((o) => !o)}
            onFocus={() => setHintOpen(true)}
            onBlur={() => setHintOpen(false)}
          >
            <KeyboardIcon />
          </button>
          {hintOpen && (
            <div className={styles.hintTip} role="tooltip">
              <p>
                <b>← →</b> move between windows
              </p>
              <p>
                <b>↑</b> pick Up · <b>↓</b> pick Down
              </p>
              <p>
                <b>⌫</b> clear the window
              </p>
            </div>
          )}
        </span>
      )}
      {zoomOnly ? null : (
      <div className={styles.pill}>
        {shown.map((a) => (
          <span
            key={a.id}
            className={`${styles.option} ${hoverAsset && hoverAsset !== a.id ? styles.optionDim : ""}`}
            onMouseEnter={() => onHover && onHover(a.id)}
            onMouseLeave={() => onHover && onHover(null)}
          >
            <span className={styles.dot} style={{ background: a.color }} />
            <span className={styles.label}>{a.symbol}</span>
          </span>
        ))}
      </div>
      )}
    </div>
  );
}
