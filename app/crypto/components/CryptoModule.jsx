import { useEffect, useMemo, useRef, useState } from "react";
import styles from "./CryptoModule.module.css";
import { MultiLiveEngine } from "../engine/multiLiveEngine.js";
import { ASSETS, ASSET_BY_ID, ASSET_IDS, MULTI } from "../data/assets.js";
import { fmtRange } from "../data/windows.js";
import useIsMobile from "../hooks/useIsMobile.js";
import LivePriceChart from "./LivePriceChart.jsx";
import AssetSelect from "./AssetSelect.jsx";
import caretDown from "../assets/icons/CaretDown.svg";
import arrowRight from "../assets/icons/ArrowRight.svg";
import timeArrow from "../assets/icons/TimeArrow.svg";
import { assetUrl } from "../lib/assetUrl.js";

const caretDownUrl = assetUrl(caretDown);
const arrowRightUrl = assetUrl(arrowRight);
const timeArrowUrl = assetUrl(timeArrow);

// Desktop rail geometry as fractions of the measured rail width, matching Figma
// (live column left 372/800, width 216/800, ghost 588/800).
const LIVE_LEFT = 372 / 800;
const COL_W = 216 / 800;
const GHOST_LEFT = 588 / 800;
const MOBILE_YAXIS = 44; // right-hand price-label gutter on mobile
const fmtAxis = (n) => "$" + Math.round(n).toLocaleString("en-US");

// Dropdown options: each single asset, then "Multi" (all three) last.
const ASSET_OPTIONS = [...ASSETS, MULTI];
// Per-asset identity-colored lines drawn together in Multi mode.
const MULTI_LINES = ASSETS.map((a) => ({ id: a.id, color: a.color, symbol: a.symbol }));

export default function CryptoModule({ onExplore, onPick, desktopWindowCount = 4, compactDesktop = false }) {
  const isMobile = useIsMobile("(max-width: 900px)");
  const [assetId, setAssetId] = useState("btc");
  const [pick, setPick] = useState(null); // Up/Down selection (null = none yet)
  const [winIdx, setWinIdx] = useState(1); // mobile: selected window (default first future)
  const [clock, setClock] = useState(null);
  const railRef = useRef(null);
  const [rail, setRail] = useState({ w: 800, h: 548 });
  const isMulti = assetId === "multi";
  const asset = isMulti ? MULTI : ASSET_BY_ID[assetId];
  // "All up/down" in Multi mode, otherwise "{symbol} price up/down".
  const upLabel = isMulti ? "All up" : `${asset.symbol} price up`;
  const downLabel = isMulti ? "All down" : `${asset.symbol} price down`;

  // One engine for the module's lifetime; the asset select just re-fits it.
  // Low `step` keeps the line calm (gentle, not jagged) to match the design.
  const engine = useMemo(
    () => new MultiLiveEngine({ initialElapsedFrac: 0.42, step: 1.25, safeFrac: 0.14 }),
    []
  );
  useEffect(() => {
    engine.setActive(assetId === "multi" ? ASSET_IDS : [assetId]);
  }, [engine, assetId]);

  // Measure the chart region so the canvas + overlays share one coordinate space.
  useEffect(() => {
    const el = railRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => {
      const { width, height } = e.contentRect;
      setRail({ w: width, h: height });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [isMobile]);

  const liveMin = clock?.liveStartMinute ?? engine.liveStartMinute;
  const iv = 5;

  const selectZone = (dir) => {
    setPick(dir);
    onPick?.({ assetId, direction: dir });
  };

  // ----- Mobile layout -----
  if (isMobile) {
    // Chart is full-width inside the card; the y-axis is overlaid on the right.
    // Geometry matches Figma node 4300:415 (dot ~48%, selection box ~58–83%).
    const chartW = rail.w;
    const paneLeft = chartW * 0.33;
    const paneW = chartW * 0.25;
    const selLeft = paneLeft + winIdx * paneW; // first future window (winIdx 1)
    const yMax = clock?.yMax ?? engine.yMax;
    const yMin = clock?.yMin ?? engine.yMin;
    const axis = Array.from({ length: 5 }, (_, i) => yMax - ((yMax - yMin) * i) / 4);
    const chips = Array.from({ length: 8 }, (_, i) => ({
      off: i,
      label: fmtRange(liveMin + i * iv, liveMin + (i + 1) * iv),
    }));

    return (
      <div className={styles.mobileWrap} aria-label="Crypto markets">
        <div className={styles.mHeader}>
          <div className={styles.mHeaderTop}>
            <h2 className={styles.mHeading}>Crypto markets</h2>
            <button
              type="button"
              className={styles.mViewAll}
              onClick={onExplore}
            >
              View all
              <img className={styles.mViewAllIcon} src={arrowRightUrl} alt="" />
            </button>
          </div>
          <p className={styles.mSubtitle}>Pick a direction for the next five minutes, or choose another window.</p>
        </div>

        <section className={styles.mCard}>
          <div className={styles.mChart} ref={railRef}>
            <LivePriceChart
              engine={engine}
              lines={isMulti ? MULTI_LINES : [{ id: assetId, color: asset.color }]}
              width={chartW}
              height={rail.h}
              paneLeft={paneLeft}
              paneW={paneW}
              fadeLeft={0}
              dimPast={false}
              onClock={setClock}
            />
            <div
              className={styles.mSelBox}
              style={{ left: `${selLeft}px`, width: `${paneW}px` }}
              aria-hidden="true"
            />
            <div className={styles.mYAxis} aria-hidden="true">
              {axis.map((v, i) => (
                <span key={i} className={styles.mAxisLabel}>
                  {fmtAxis(v)}
                </span>
              ))}
            </div>
          </div>

          <div className={styles.mChips}>
            {chips.map((c) => (
              <button
                key={c.off}
                type="button"
                className={`${styles.mChip} ${c.off === winIdx ? styles.mChipActive : ""}`}
                onClick={() => setWinIdx(c.off)}
              >
                {c.off === 0 && <span className={styles.liveDot} />}
                {c.label}
              </button>
            ))}
          </div>

          <div className={styles.mPills}>
            <button type="button" className={styles.mPill} onClick={() => selectZone("up")}>
              {isMulti ? "All" : asset.symbol} Up
            </button>
            <button type="button" className={styles.mPill} onClick={() => selectZone("down")}>
              {isMulti ? "All" : asset.symbol} Down
            </button>
          </div>
        </section>
      </div>
    );
  }

  // ----- Desktop layout -----
  const showExpandedDesktopRail = desktopWindowCount >= 5;
  const paneLeft = rail.w * (showExpandedDesktopRail ? 2 / 5 : LIVE_LEFT);
  const paneW = rail.w * (showExpandedDesktopRail ? 1 / 5 : COL_W);
  const ghostLeft = rail.w * (showExpandedDesktopRail ? 3 / 5 : GHOST_LEFT);
  const secondGhostLeft = rail.w * 4 / 5;
  const labels = {
    past2: fmtRange(liveMin - 2 * iv, liveMin - iv),
    past1: fmtRange(liveMin - iv, liveMin),
    live: fmtRange(liveMin, liveMin + iv),
    next: fmtRange(liveMin + iv, liveMin + 2 * iv),
    next2: fmtRange(liveMin + 2 * iv, liveMin + 3 * iv),
  };

  return (
    <section className={styles.wrap} aria-label="Crypto markets">
      {/* Header sits ABOVE the card, on the page background (Figma node 4240:40309). */}
      <div className={styles.header}>
        <div className={styles.headingText}>
          <h2 className={styles.heading}>Crypto markets</h2>
          <p className={styles.subtitle}>Pick a direction for the next five minutes, or choose another window.</p>
        </div>
        <AssetSelect value={assetId} onChange={setAssetId} caret={caretDownUrl} options={ASSET_OPTIONS} />
      </div>

      <div className={`${styles.card} ${compactDesktop ? styles.cardCompactDesktop : ""}`}>
        <div className={styles.rail} ref={railRef}>
        <LivePriceChart
          engine={engine}
          lines={
            isMulti
              ? MULTI_LINES
              : [{ id: assetId, color: "#f5f7fa", symbol: asset.symbol, dotColor: asset.color }]
          }
          width={rail.w}
          height={rail.h}
          paneLeft={paneLeft}
          paneW={paneW}
          bandTop={0.32}
          bandBottom={0.9}
          crosshair
          hoverWidth={paneLeft}
          onClock={setClock}
        />

        <span className={styles.pastLabel} style={{ left: `${rail.w * (showExpandedDesktopRail ? 0.1 : 0.06)}px` }}>
          <img className={styles.pastTri} src={timeArrowUrl} alt="" />
          {labels.past2}
        </span>
        <span className={styles.pastLabel} style={{ left: `${rail.w * (showExpandedDesktopRail ? 0.3 : 0.29)}px` }}>
          <img className={styles.pastTri} src={timeArrowUrl} alt="" />
          {labels.past1}
        </span>
        <span className={styles.futureLabel} style={{ left: `${ghostLeft + paneW / 2}px` }}>
          {labels.next}
        </span>
        {showExpandedDesktopRail && (
          <span className={styles.futureLabel} style={{ left: `${secondGhostLeft + paneW / 2}px` }}>
            {labels.next2}
          </span>
        )}

        <div className={styles.liveCol} style={{ left: `${paneLeft}px`, width: `${paneW}px` }}>
          <span className={styles.liveTag}>
            <span className={styles.liveDot} />
            Live {labels.live}
          </span>
          {/* Up/Down are hover-reveal: default shows only a faint hint arrow;
              hovering a zone reveals its gradient + colored arrow + label
              (Figma "Zone / Up|Down / selected", node 4224:219). */}
          <button
            type="button"
            className={`${styles.zone} ${styles.zoneUp}`}
            onClick={() => selectZone("up")}
            aria-label={upLabel}
          >
            <span className={`${styles.zoneGlow} ${styles.glowUp}`} aria-hidden="true" />
            <span className={`${styles.zoneContent} ${styles.contentUp}`}>
              <span className={`${styles.zoneArrow} ${styles.arrowUp}`} aria-hidden="true" />
              <span className={styles.zoneLabel}>{upLabel}</span>
            </span>
          </button>
          <button
            type="button"
            className={`${styles.zone} ${styles.zoneDown}`}
            onClick={() => selectZone("down")}
            aria-label={downLabel}
          >
            <span className={`${styles.zoneGlow} ${styles.glowDown}`} aria-hidden="true" />
            <span className={`${styles.zoneContent} ${styles.contentDown}`}>
              <span className={styles.zoneLabel}>{downLabel}</span>
              <span className={`${styles.zoneArrow} ${styles.arrowDown}`} aria-hidden="true" />
            </span>
          </button>
        </div>

        {/* Ghosted next window: dimmer bordered box with faint hint arrows. */}
        <div className={styles.ghostCol} style={{ left: `${ghostLeft}px`, width: `${paneW}px` }}>
          <span className={`${styles.ghostArrow} ${styles.arrowUp}`} aria-hidden="true" />
          <span className={`${styles.ghostArrow} ${styles.arrowDown}`} aria-hidden="true" />
        </div>
        {showExpandedDesktopRail && (
          <div className={styles.ghostCol} style={{ left: `${secondGhostLeft}px`, width: `${paneW}px` }} aria-hidden="true">
            <span className={`${styles.ghostArrow} ${styles.arrowUp}`} />
            <span className={`${styles.ghostArrow} ${styles.arrowDown}`} />
          </div>
        )}
        </div>
      </div>
    </section>
  );
}
