import { useEffect, useRef } from "react";
import styles from "./ZoomedChart.module.css";
import ChartLegend from "./ChartLegend.jsx";
import { ASSETS } from "../data/assets.js";
import { fmtTime } from "../data/windows.js";

/**
 * Zoomed-IN chart view: the plot spans exactly the live window's time range
 * (5/10/15 min), showing the intra-window price action of the shared engine's
 * series. No predict zones/dock, no window highlight, no chrome — the whole
 * view IS the live window.
 *
 * Entering/leaving animates the time domain between the simple chart's span
 * and the live window, over the SAME series (the `engine` prop is the
 * app-shared MultiLiveEngine), so the lines morph instead of jump-cutting:
 * mount → zoom in; the zoom-out button animates back out, then calls
 * `onZoomOut` to swap the simple chart back in at a matching domain.
 *
 * `panesLeft`/`panesRight`/`panCols` describe the simple-chart domain we
 * transition from/to (captured at mount).
 */
const TIME_H = 24; // bottom band for the time axis
// Desktop geometry mirrors the simple chart exactly (760×360 plot, 88px axis
// gutter, 36px strip above) so the p=0 swap frames line up pixel-close.
const AXIS_W_DESKTOP = 88;
const AXIS_W_COMPACT = 64;
const TOP_SPACER = 36; // simple chart's timeLabels row (16px) + column gap (20px)
const ZOOM_MS = 450;
const SAFE_FRAC = 0.08; // y-fit padding (matches the engine's)
const MIN_RANGE = 70;

const fmtPct = (v) => `${v >= 0 ? "+" : "−"}${Math.abs(v).toFixed(2)}%`;
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const lerp = (a, b, t) => a + (b - a) * t;

export default function ZoomedChart({
  activeAssetIds,
  engine,
  onClock,
  width = 848,
  height = 400,
  panesLeft = 3,
  panesRight = 2,
  panCols = 0,
  onZoomOut,
  hoverAsset = null,
  onHoverAsset,
  compact = false,
}) {
  const canvasRef = useRef(null);
  const onClockRef = useRef(onClock);
  onClockRef.current = onClock;
  const activeRef = useRef(activeAssetIds);
  activeRef.current = activeAssetIds;
  const hoverAssetRef = useRef(hoverAsset);
  hoverAssetRef.current = hoverAsset;
  const onZoomOutRef = useRef(onZoomOut);
  onZoomOutRef.current = onZoomOut;

  // Zoom progress p: 0 = simple-chart domain, 1 = live window fills the plot.
  const pRef = useRef(0);
  const dirRef = useRef(1); // 1 = zooming in, -1 = zooming back out
  const firedRef = useRef(false);
  // Wide-domain shape, captured at mount (pan is frozen during the zoom).
  const wideRef = useRef({ panesLeft, panesRight, panCols });
  const startZoomOut = () => {
    dirRef.current = -1;
  };

  const axisW = compact ? AXIS_W_COMPACT : AXIS_W_DESKTOP;
  const plotW = width - axisW;

  useEffect(() => {
    engine.setActive(activeAssetIds);
  }, [engine, activeAssetIds]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);

    const eng = engine;
    const plotH = height - TIME_H;
    const wide = wideRef.current;
    let raf;
    let lastClock = 0;
    let lastWall = null;
    let fit = null; // smoothed local y-fit {lo, hi}

    const draw = (nowWall) => {
      eng.update(nowWall);
      const dt = lastWall == null ? 16.67 : Math.min(100, nowWall - lastWall);
      lastWall = nowWall;

      // advance the zoom animation; fire the swap once fully zoomed out
      pRef.current = Math.max(0, Math.min(1, pRef.current + (dirRef.current * dt) / ZOOM_MS));
      const p = pRef.current;
      if (dirRef.current === -1 && p === 0 && !firedRef.current) {
        firedRef.current = true;
        if (onZoomOutRef.current) onZoomOutRef.current();
        return; // stop drawing — the simple chart takes over at this domain
      }
      const q = easeInOut(p);

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      // time domain: simple-chart span (incl. pan) → the live window
      const w = eng.windowMs;
      const live = eng.displayLiveStart;
      const t0 = lerp(live - (wide.panesLeft + wide.panCols) * w, live, q);
      const t1 = lerp(live + (wide.panesRight + 1 - wide.panCols) * w, live + w, q);
      const rx = (t) => ((t - t0) / (t1 - t0)) * plotW;

      // y domain: smoothed local fit over the visible span (≈ the engine's own
      // fit at p=0, so the swap frames match the simple chart)
      let lo = Infinity;
      let hi = -Infinity;
      for (const a of ASSETS) {
        if (!activeRef.current.includes(a.id)) continue;
        const s = eng.series[a.id] || [];
        for (let i = s.length - 1; i >= 0; i--) {
          if (s[i].t < t0) break;
          const v = s[i].price;
          if (v < lo) lo = v;
          if (v > hi) hi = v;
        }
        const cur = eng.price[a.id];
        if (cur < lo) lo = cur;
        if (cur > hi) hi = cur;
      }
      if (lo === Infinity) {
        lo = eng.yMin;
        hi = eng.yMax;
      } else {
        const range = Math.max(hi - lo, MIN_RANGE);
        const mid = (lo + hi) / 2;
        const total = range / (1 - 2 * SAFE_FRAC);
        lo = mid - total / 2;
        hi = mid + total / 2;
      }
      if (!fit) fit = { lo: eng.yMin, hi: eng.yMax };
      const k = 1 - Math.pow(1 - 0.08, dt / 16.67);
      fit.lo += (lo - fit.lo) * k;
      fit.hi += (hi - fit.hi) * k;
      // same mapping as the simple chart (its padding lives in the fit itself)
      const ry = (v) => ((fit.hi - v) / (fit.hi - fit.lo || 1)) * plotH;
      const pct = (v) => ((v - eng.base) / eng.base) * 100;

      // y gridlines + right-axis %-change labels (fade in with the zoom)
      ctx.font = "11px Inter, sans-serif";
      ctx.textBaseline = "middle";
      for (let i = 0; i <= 4; i++) {
        const gy = Math.round((i / 4) * (plotH - 1)) + 0.5;
        ctx.strokeStyle = "rgba(255,255,255,0.04)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(plotW, gy);
        ctx.stroke();
        ctx.save();
        ctx.globalAlpha = q;
        ctx.fillStyle = "#8f98a4";
        ctx.textAlign = "left";
        // clamp so the edge labels aren't half-clipped by the canvas bounds
        const ly = Math.min(plotH - 7, Math.max(7, gy));
        ctx.fillText(fmtPct(pct(fit.hi - (i / 4) * (fit.hi - fit.lo))), plotW + 10, ly);
        ctx.restore();
      }
      // time axis: the window divided into 5 (whole-minute ticks for 5/15/60)
      ctx.save();
      ctx.globalAlpha = q;
      ctx.fillStyle = "#8f98a4";
      ctx.textAlign = "center";
      for (let i = 0; i <= 5; i++) {
        const t = live + (i / 5) * w;
        const x = rx(t);
        if (x < 14 || x > plotW - 14) continue;
        ctx.fillText(fmtTime(Math.round(t / 60000)), x, plotH + TIME_H / 2 + 1);
      }
      ctx.restore();

      // asset lines over the visible domain (legend hover emphasizes one)
      const hovered = hoverAssetRef.current;
      const tips = []; // endpoint delta labels, drawn unclipped after the lines
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, plotW, plotH);
      ctx.clip();
      for (const a of ASSETS) {
        if (!activeRef.current.includes(a.id)) continue;
        const s = eng.series[a.id] || [];
        const dim = hovered && hovered !== a.id;
        ctx.save();
        ctx.globalAlpha = dim ? 0.25 : 1;
        ctx.strokeStyle = a.color;
        ctx.lineWidth = 2;
        ctx.lineJoin = "round";
        ctx.beginPath();
        let started = false;
        for (let i = 0; i < s.length; i++) {
          const ptn = s[i];
          if (ptn.t < t0) {
            // keep the last off-screen sample so the line enters from the edge
            if (i + 1 < s.length && s[i + 1].t >= t0) {
              ctx.moveTo(rx(ptn.t), ry(ptn.price));
              started = true;
            }
            continue;
          }
          const x = rx(ptn.t);
          const y = ry(ptn.price);
          if (!started) {
            ctx.moveTo(x, y);
            started = true;
          } else ctx.lineTo(x, y);
        }
        const price = eng.price[a.id];
        const ex = rx(eng.now);
        const ey = ry(price);
        if (started) ctx.lineTo(ex, ey);
        ctx.stroke();

        // dashed current-value line (only up to the price tip — nothing ahead
        // of "now") + endpoint dot with halo
        ctx.globalAlpha = (dim ? 0.25 : 1) * 0.35;
        ctx.setLineDash([4, 6]);
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, Math.round(ey) + 0.5);
        ctx.lineTo(ex, Math.round(ey) + 0.5);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.globalAlpha = dim ? 0.25 : 1;
        ctx.fillStyle = a.color;
        ctx.beginPath();
        ctx.arc(ex, ey, 3.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha *= 0.3;
        ctx.beginPath();
        ctx.arc(ex, ey, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // delta since the live window opened → "BTC Up 0.51%" tip label
        let open = null;
        for (let i = s.length - 1; i >= 0; i--) {
          if (s[i].t < eng.liveStart) break;
          open = s[i].price;
        }
        if (open != null && open !== 0) {
          const dPct = ((price - open) / open) * 100;
          tips.push({
            text: `${a.symbol} ${dPct >= 0 ? "Up" : "Down"} ${Math.abs(dPct).toFixed(2)}%`,
            color: a.color,
            ex,
            ey,
            dim,
          });
        }
      }
      ctx.restore();

      // tip labels: staggered so they never overlap, clamped inside the plot,
      // fading in with the zoom like the rest of the chrome
      if (tips.length && q > 0.2) {
        tips.sort((t1, t2) => t1.ey - t2.ey);
        ctx.font = "600 11px Inter, sans-serif";
        // right of the dot; flip to its left when that would clip at the plot
        // edge (clamping there used to drag labels back over the dots)
        for (const t of tips) {
          t.tw = ctx.measureText(t.text).width;
          t.x = t.ex + 12;
          if (t.x + t.tw > plotW - 6) t.x = Math.max(6, t.ex - 12 - t.tw);
        }
        // clamp into the plot, stagger downward, then shift the whole cluster
        // back up if the stagger pushed it past the bottom limit — which is
        // raised when the cluster sits over the legend/zoom-out overlay
        const legendW = compact ? 48 : 210;
        const bottom = tips.some((t) => t.x < legendW) ? plotH - 44 : plotH - 8;
        for (const t of tips) t.ly = Math.max(8, Math.min(bottom, t.ey));
        for (let i = 1; i < tips.length; i++) {
          if (tips[i].ly - tips[i - 1].ly < 16) tips[i].ly = tips[i - 1].ly + 16;
        }
        const overflow = tips[tips.length - 1].ly - bottom;
        if (overflow > 0) for (const t of tips) t.ly -= overflow;
        ctx.textAlign = "left";
        ctx.textBaseline = "middle";
        for (const t of tips) {
          ctx.save();
          ctx.globalAlpha = q * (t.dim ? 0.25 : 1);
          // dark halo keeps the text readable where it crosses lines/dots
          ctx.lineWidth = 3;
          ctx.lineJoin = "round";
          ctx.strokeStyle = "rgba(10, 12, 16, 0.85)";
          ctx.strokeText(t.text, t.x, t.ly);
          ctx.fillStyle = t.color;
          ctx.fillText(t.text, t.x, t.ly);
          ctx.restore();
        }
      }

      // 1Hz app clock (keeps the countdown + settlement ledger alive)
      if (nowWall - lastClock > 1000) {
        lastClock = nowWall;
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
  }, [width, height, plotW, engine]);

  return (
    <div className={styles.root}>
      {/* keeps the plot at the simple chart's vertical offset (its labels row) */}
      {!compact && <div style={{ height: `${TOP_SPACER}px` }} aria-hidden="true" />}

      <canvas
        ref={canvasRef}
        style={{ width: `${width}px`, height: `${height}px`, display: "block" }}
      />

      {/* legend + zoom-out in their own strip below the plot */}
      <div className={styles.legendRow}>
        <ChartLegend
          assetIds={activeAssetIds}
          hoverAsset={hoverAsset}
          onHover={onHoverAsset}
          onZoom={startZoomOut}
          zoomOut
          zoomOnly={compact}
        />
      </div>
    </div>
  );
}
