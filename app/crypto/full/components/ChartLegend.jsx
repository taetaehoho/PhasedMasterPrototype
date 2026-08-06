import { useState } from "react";
import styles from "./ChartLegend.module.css";
import RecenterButton from "./RecenterButton.jsx";
import { ASSETS, ASSET_IDS } from "../data/assets.js";
import IconAsset from "./IconAsset.jsx";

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
          {zoomOut ? (
            <IconAsset name="MagnifyingGlassMinus" size={20} />
          ) : (
            <IconAsset name="MagnifyingGlassPlus" size={20} />
          )}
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
            <IconAsset name="Keyboard" size={20} />
          </button>
          {hintOpen && (
            <div className={styles.hintTip} role="tooltip">
              <p>
                <b>← →</b> move between windows
              </p>
              <p>
                <b>↑</b> pick Up • <b>↓</b> pick Down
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
