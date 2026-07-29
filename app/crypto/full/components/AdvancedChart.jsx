import { useEffect, useRef, useState } from "react";
import styles from "./AdvancedChart.module.css";
import LivePredict from "./LivePredict.jsx";
import RecenterButton from "./RecenterButton.jsx";
import useTween from "../hooks/useTween.js";
import { MultiLiveEngine } from "../engine/multiLiveEngine.js";
import { ASSETS, ASSET_BY_ID } from "../data/assets.js";

/**
 * "Advanced" market view (Figma 4002:237, restyled to the current design
 * system): candlestick chart bucketed from the same live engine, window bands
 * with past-result arrows + a marked live window, OHLC readout, y-axis price
 * scale + live price tag, and a momentum sub-indicator. The right slip rail and
 * the bottom co-movement/chat containers are unchanged from the simple view.
 * Entered via the Simple/Advanced toggle.
 *
 * Desktop predicting works like the simple chart: hover Up/Down zones on the
 * live + future windows (`onPredict`), selected windows show their picks +
 * outline (`selectedWindows`), and the keyboard-focused window gets a ring
 * (`focusedOffset`) so the arrow-key hotkeys read the same here.
 */
const AXIS_W = 76;
const PAD = 8;
const IND_FRAC = 0.2; // bottom band for the momentum indicator

const UP = "#46ffdd"; // --color-market-up-content
const DOWN = "#ff9641"; // --color-market-down-content
const PURPLE = "#b57bff"; // SOL identity color, reused for the indicator line

const fmt2 = (n) =>
  n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const fmtAxis = (n) => "$" + Math.round(n).toLocaleString("en-US");

function ZoomOutIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true">
      <path d="M232.49 215.51 185 168a92.12 92.12 0 1 0-17 17l47.53 47.54a12 12 0 0 0 17-17ZM44 112a68 68 0 1 1 68 68 68.07 68.07 0 0 1-68-68Zm100 12H80a12 12 0 0 1 0-24h64a12 12 0 0 1 0 24Z" />
    </svg>
  );
}

export default function AdvancedChart({
  activeAssetIds,
  windowMs = 5 * 60000,
  onClock,
  width = 848,
  height = 400,
  windows = [],
  onPredict,
  selectedWindows = [],
  focusedOffset = null,
  onHoverWindow,
  onZoomOut,
  panCols = 0,
  onPan,
  compact = false,
}) {
  const canvasRef = useRef(null);
  const wrapRef = useRef(null);
  const engineRef = useRef(null);
  const onClockRef = useRef(onClock);
  onClockRef.current = onClock;
  const primaryRef = useRef(activeAssetIds[0] || "btc");
  primaryRef.current = activeAssetIds[0] || "btc";
  const panRef = useRef(panCols);
  panRef.current = panCols;
  const onPanRef = useRef(onPan);
  onPanRef.current = onPan;
  const dragRef = useRef({ active: false, startX: 0, startPan: 0, moved: false });
  const panTween = useTween();

  const [ohlc, setOhlc] = useState(null);

  const PANES_LEFT = compact ? 3 : 4;
  const PANES_RIGHT = 2;
  const COLS = PANES_LEFT + 1 + PANES_RIGHT;
  const plotW = width - AXIS_W;
  const PANE_W = plotW / COLS;
  // Pan clamp: the engine keeps ~10 windows of history; don't scroll past it.
  const PAN_PAST_MAX = 10 - PANES_LEFT;
  const PAN_FUTURE_MIN = -4;
  const clampPan = (v) => Math.max(PAN_FUTURE_MIN, Math.min(PAN_PAST_MAX, v));

  if (!engineRef.current) {
    engineRef.current = new MultiLiveEngine({
      windowMs,
      panesLeft: PANES_LEFT,
      panesRight: PANES_RIGHT,
    });
  }

  useEffect(() => {
    engineRef.current.setActive(activeAssetIds);
  }, [activeAssetIds]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);

    const eng = engineRef.current;
    const mainH = Math.round(height * (1 - IND_FRAC)) - 8;
    const indTop = mainH + 14;
    let raf;
    let lastClock = 0;

    const draw = (nowWall) => {
      eng.update(nowWall);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      const id = primaryRef.current;
      const s = eng.series[id] || [];
      const pan = panRef.current; // >0 = look into the past, <0 = future
      const t0 = eng.displayLiveStart - (PANES_LEFT + pan) * eng.windowMs;
      const t1 = eng.displayLiveStart + (PANES_RIGHT + 1 - pan) * eng.windowMs;
      const rx = (t) => ((t - t0) / (t1 - t0)) * plotW;
      const lo = eng.yMin;
      const hi = eng.yMax;
      const ry = (p) => ((hi - p) / (hi - lo || 1)) * (mainH - 2 * PAD) + PAD;

      // y gridlines + right-axis labels
      ctx.font = "11px Inter, sans-serif";
      ctx.textBaseline = "middle";
      for (let i = 0; i <= 4; i++) {
        const gy = Math.round(PAD + (i / 4) * (mainH - 2 * PAD)) + 0.5;
        ctx.strokeStyle = "rgba(255,255,255,0.04)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(plotW, gy);
        ctx.stroke();
        ctx.fillStyle = "#8f98a4";
        ctx.textAlign = "left";
        ctx.fillText(fmtAxis(hi - (i / 4) * (hi - lo)), plotW + 10, gy);
      }

      // window separators + live-window shading (clearer live column)
      for (let off = -12; off <= 10; off++) {
        const x = Math.round(rx(eng.displayLiveStart + off * eng.windowMs)) + 0.5;
        if (x < -1 || x > plotW + 1) continue;
        ctx.strokeStyle = "rgba(255,255,255,0.05)";
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      const liveX = rx(eng.displayLiveStart);
      ctx.fillStyle = "rgba(255,255,255,0.02)";
      ctx.fillRect(liveX, 0, PANE_W, mainH);

      // candles (bucketed from the primary asset's series)
      const candleMs = eng.windowMs / 12;
      const buckets = [];
      let curKey = null;
      for (const pt of s) {
        if (pt.t < t0 - candleMs) continue;
        const k = Math.floor(pt.t / candleMs);
        if (k !== curKey) {
          buckets.push({ k, o: pt.price, h: pt.price, l: pt.price, c: pt.price });
          curKey = k;
        } else {
          const b = buckets[buckets.length - 1];
          if (pt.price > b.h) b.h = pt.price;
          if (pt.price < b.l) b.l = pt.price;
          b.c = pt.price;
        }
      }
      const bodyW = Math.max(2, (candleMs / (t1 - t0)) * plotW - 3);
      for (const b of buckets) {
        const xc = rx(b.k * candleMs + candleMs / 2);
        if (xc < -bodyW || xc > plotW + bodyW) continue;
        const up = b.c >= b.o;
        const color = up ? UP : DOWN;
        ctx.strokeStyle = color;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(xc, ry(b.h));
        ctx.lineTo(xc, ry(b.l));
        ctx.stroke();
        ctx.fillStyle = color;
        const yO = ry(b.o);
        const yC = ry(b.c);
        const top = Math.min(yO, yC);
        const hgt = Math.max(1.5, Math.abs(yC - yO));
        ctx.fillRect(xc - bodyW / 2, top, bodyW, hgt);
      }

      // live price: dashed line + tag in the axis gutter
      const price = eng.price[id];
      const py = ry(price);
      ctx.save();
      ctx.strokeStyle = "rgba(255,255,255,0.25)";
      ctx.setLineDash([5, 6]);
      ctx.beginPath();
      ctx.moveTo(0, py + 0.5);
      ctx.lineTo(plotW, py + 0.5);
      ctx.stroke();
      ctx.restore();
      const tag = fmt2(price);
      ctx.font = "600 11px Inter, sans-serif";
      const tw = ctx.measureText(tag).width;
      const tagY = Math.max(10, Math.min(mainH - 10, py));
      ctx.fillStyle = "#f5f7fa";
      ctx.beginPath();
      ctx.roundRect(plotW + 6, tagY - 10, tw + 12, 20, 5);
      ctx.fill();
      ctx.fillStyle = "#0c0c0e";
      ctx.textAlign = "left";
      ctx.fillText(tag, plotW + 12, tagY + 0.5);

      // momentum sub-indicator (purple), divider above
      ctx.strokeStyle = "rgba(255,255,255,0.06)";
      ctx.beginPath();
      ctx.moveTo(0, indTop - 7.5);
      ctx.lineTo(width, indTop - 7.5);
      ctx.stroke();
      const lb = Math.round(eng.windowMs / 2);
      const priceAt = (t) => {
        // series is time-ordered; walk from the end (recent lookups dominate)
        for (let i = s.length - 1; i >= 0; i--) if (s[i].t <= t) return s[i].price;
        return s[0]?.price ?? price;
      };
      const moms = [];
      let maxAbs = 1e-9;
      const step = candleMs / 2;
      for (let t = Math.max(t0, s[0]?.t ?? t0) + lb; t <= eng.now; t += step) {
        const m = priceAt(t) - priceAt(t - lb);
        moms.push({ t, m });
        if (Math.abs(m) > maxAbs) maxAbs = Math.abs(m);
      }
      const indH = height - indTop - PAD;
      ctx.strokeStyle = PURPLE;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      moms.forEach(({ t, m }, i) => {
        const x = rx(t);
        const y = indTop + indH / 2 - (m / maxAbs) * (indH / 2 - 2);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();

      // 1Hz: OHLC readout + app clock (keeps the top countdown alive)
      if (nowWall - lastClock > 1000) {
        lastClock = nowWall;
        let o = null;
        let h = -Infinity;
        let l = Infinity;
        for (let i = s.length - 1; i >= 0; i--) {
          const pt = s[i];
          if (pt.t < eng.liveStart) break;
          o = pt.price;
          if (pt.price > h) h = pt.price;
          if (pt.price < l) l = pt.price;
        }
        if (o != null) setOhlc({ o, h, l, c: price, pct: ((price - o) / o) * 100 });
        if (onClockRef.current) {
          onClockRef.current({
            liveStartMinute: eng.liveStartMinute,
            countdownSecs: eng.countdownSecs,
            yMin: eng.yMin,
            yMax: eng.yMax,
            price: { ...eng.price },
            comovement: eng.comovement(),
          });
        }
      }
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [width, height, plotW, PANE_W, PANES_LEFT]);

  // Horizontal scroll pans the chart (native non-passive listener so we can
  // preventDefault); drag-to-pan is handled via pointer events on the wrap.
  useEffect(() => {
    const el = wrapRef.current;
    if (!el || !onPanRef.current) return;
    const onWheel = (e) => {
      const horiz = Math.abs(e.deltaX) > Math.abs(e.deltaY);
      if (!horiz && !e.shiftKey) return; // vertical scroll -> let the page scroll
      e.preventDefault();
      const delta = horiz ? e.deltaX : e.deltaY;
      if (onPanRef.current) onPanRef.current(clampPan(panRef.current - delta / PANE_W));
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [PANE_W]);

  const handleDown = (e) => {
    if (!onPan) return;
    if (e.target.closest("button")) return; // let predict zones handle clicks
    panTween.cancel(); // a fresh grab overrides any in-flight recenter glide
    e.currentTarget.setPointerCapture?.(e.pointerId);
    dragRef.current = { active: true, startX: e.clientX, startPan: panRef.current, moved: false };
  };
  const handleDragMove = (e) => {
    const d = dragRef.current;
    if (!d.active) return;
    const dx = e.clientX - d.startX;
    if (Math.abs(dx) > 3) d.moved = true;
    if (onPan) onPan(clampPan(d.startPan + dx / PANE_W));
  };
  const handleUp = () => {
    dragRef.current.active = false;
  };

  // Compact (mobile) columns are too narrow for every label — show live only.
  const visWindows = windows.filter((w) => !compact || w.dir === "live");
  const chg = ohlc ? ohlc.pct : 0;

  // Predict-zone / selection-overlay geometry: the main pane area above the
  // momentum indicator (same math as the draw loop, incl. pan).
  const mainH = Math.round(height * (1 - IND_FRAC)) - 8;
  const paneLeft = (off) => (off + PANES_LEFT + panCols) * PANE_W;
  const selectedOffs = new Set(selectedWindows.map((w) => w.off));
  // Contiguous runs of adjacent selected windows → one merged outline each.
  const runs = [];
  for (const w of selectedWindows) {
    const last = runs[runs.length - 1];
    if (last && w.off === last.endOff + 1) last.endOff = w.off;
    else runs.push({ startOff: w.off, endOff: w.off });
  }
  const inView = (off) => paneLeft(off) + PANE_W > 0 && paneLeft(off) < plotW;
  // Off-screen once the live column (PANES_LEFT + panCols) reaches the left edge.
  const lineOffscreen = !!onPan && PANES_LEFT + panCols <= 0.5;

  return (
    <div className={`${styles.root} ${compact ? styles.rootCompact : ""}`}>
      {/* OHLC readout + view pills */}
      <div className={styles.infoStrip}>
        <div className={styles.ohlc}>
          {ohlc ? (
            <>
              <span className={styles.oLbl}>O</span>
              <span className={styles.oVal}>{fmt2(ohlc.o)}</span>
              <span className={styles.oLbl}>H</span>
              <span className={styles.oVal}>{fmt2(ohlc.h)}</span>
              <span className={styles.oLbl}>L</span>
              <span className={styles.oVal}>{fmt2(ohlc.l)}</span>
              <span className={styles.oLbl}>C</span>
              <span className={styles.oVal}>{fmt2(ohlc.c)}</span>
              <span className={`${styles.oChg} ${chg >= 0 ? styles.chgUp : styles.chgDown}`}>
                {chg >= 0 ? "+" : ""}
                {chg.toFixed(2)}%
              </span>
            </>
          ) : (
            <span className={styles.oLbl}>Loading…</span>
          )}
        </div>
        <div className={styles.viewPills}>
          <span className={`${styles.viewPill} ${styles.viewPillActive}`}>Candles</span>
          <span className={styles.viewPill}>Indicators</span>
        </div>
      </div>

      {/* window labels (past arrows / live dot / upcoming) */}
      <div className={styles.winLabels} style={{ width: `${plotW}px` }}>
        {visWindows.map((w) => {
          const center = (w.off + PANES_LEFT + 0.5 + panCols) * PANE_W;
          if (center < 8 || center > plotW - 8) return null;
          return (
          <div
            key={w.key}
            className={`${styles.winLabel} ${w.dir === "live" ? styles.winLive : ""} ${
              w.dir === "next" ? styles.winNext : ""
            }`}
            style={{ left: `${center}px` }}
          >
            {w.arrow && (
              <span className={`${styles.winArrow} ${w.arrow === "down" ? styles.winArrowDown : ""}`}>
                {w.arrow === "up" ? "▲" : "▼"}
              </span>
            )}
            {w.dir === "live" && <span className={styles.liveDot} />}
            <span>{w.label}</span>
          </div>
          );
        })}
      </div>

      <div
        className={styles.canvasWrap}
        ref={wrapRef}
        onPointerDown={handleDown}
        onPointerMove={handleDragMove}
        onPointerUp={handleUp}
        onPointerCancel={handleUp}
        style={onPan ? { cursor: "grab", touchAction: "pan-y" } : undefined}
      >
        <canvas
          ref={canvasRef}
          style={{ width: `${width}px`, height: `${height}px`, display: "block" }}
        />

        {/* selection outlines + picks + keyboard focus ring (desktop) */}
        {!compact && (
          <>
            {runs.map((r) => {
              if (!inView(r.startOff)) return null;
              const w = (Math.min(r.endOff, PANES_RIGHT) - r.startOff + 1) * PANE_W;
              return (
                <div
                  key={r.startOff}
                  className={styles.runBox}
                  style={{ left: `${paneLeft(r.startOff)}px`, width: `${w}px`, height: `${mainH}px` }}
                  aria-hidden="true"
                />
              );
            })}
            {selectedWindows.map((w) => {
              if (!inView(w.off)) return null;
              return (
                <div
                  key={w.off}
                  className={styles.winPicks}
                  style={{ left: `${paneLeft(w.off)}px`, width: `${PANE_W}px`, height: `${mainH}px` }}
                  aria-hidden="true"
                >
                  {ASSETS.filter((a) => w.picks[a.id]).map((a) => (
                    <span
                      key={a.id}
                      className={`${styles.pick} ${w.picks[a.id] === "up" ? styles.pickUp : styles.pickDown}`}
                    >
                      {a.symbol} {w.picks[a.id] === "up" ? "▲" : "▼"}
                    </span>
                  ))}
                </div>
              );
            })}
            {focusedOffset != null && inView(focusedOffset) && (
              <div
                className={styles.focusBox}
                style={{ left: `${paneLeft(focusedOffset)}px`, width: `${PANE_W}px`, height: `${mainH}px` }}
                aria-hidden="true"
              />
            )}

            {/* Up/Down predict zones on the live + future windows. */}
            {onPredict &&
              Array.from({ length: PANES_RIGHT + 1 }, (_, off) => off)
                .filter(inView)
                .map((off) => (
                <LivePredict
                  key={off}
                  left={paneLeft(off)}
                  top={0}
                  width={PANE_W}
                  height={mainH}
                  symbol={
                    activeAssetIds.length === 1 ? ASSET_BY_ID[activeAssetIds[0]]?.symbol : null
                  }
                  hint={off >= 1 && !selectedOffs.has(off)}
                  centerSafe={off === 0}
                  onPredict={(dir) => onPredict(off, dir)}
                  onHoverIn={() => onHoverWindow && onHoverWindow(off)}
                  onHoverOut={() => onHoverWindow && onHoverWindow(null)}
                />
              ))}
          </>
        )}

        {(onZoomOut || lineOffscreen) && (
          <div className={styles.controls}>
            {onZoomOut && (
              <button
                type="button"
                className={styles.zoomOut}
                aria-label="Back to simple view"
                onClick={onZoomOut}
              >
                <ZoomOutIcon />
              </button>
            )}
            {/* Appears only once the price line is panned off-screen. */}
            {lineOffscreen && (
              <RecenterButton onClick={() => panTween.start(panRef.current, 0, onPan)} />
            )}
          </div>
        )}
      </div>

    </div>
  );
}
