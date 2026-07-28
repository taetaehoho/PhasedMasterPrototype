import { useEffect, useRef, useState } from "react";
import styles from "./LivePriceChart.module.css";

const fmtPrice = (n) =>
  "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/**
 * Compact price line(s) for the crypto hero. Geometry is pinned: the live
 * window's left edge sits at `paneLeft` and each window is `paneW` wide, so the
 * line's "now" endpoint lands inside the highlighted live column. Draws history
 * up to "now" (left-faded), a marker dot, and reports the clock ~1/s via onClock.
 *
 * `lines` is [{ id, color, symbol, dotColor? }] — one entry for a single asset,
 * three in Multi mode. With `crosshair`, hovering the history region shows a
 * dashed vertical guide + a price popover (one row per line). Reads the shared
 * engine; never owns it.
 */
export default function LivePriceChart({
  engine,
  lines = [{ id: "btc", color: "#f5f7fa" }],
  width,
  height,
  paneLeft,
  paneW,
  fadeLeft = 40,
  bandTop = 0,
  bandBottom = 1,
  dimPast = true,
  crosshair = false,
  hoverWidth,
  onClock,
}) {
  const canvasRef = useRef(null);
  const onClockRef = useRef(onClock);
  onClockRef.current = onClock;
  const linesRef = useRef(lines);
  linesRef.current = lines;

  const hoverXRef = useRef(null);
  const crossRef = useRef(null);
  const tipRef = useRef(null);
  const updateHoverRef = useRef(null);
  const [hovering, setHovering] = useState(false);
  const hoveringRef = useRef(false);
  hoveringRef.current = hovering;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !engine) return;
    const ctx = canvas.getContext("2d");
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);

    let raf;
    let lastClock = 0;

    // Respect reduced-motion: draw one static frame instead of a live loop.
    const reduceMotion =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Map price into a vertical band of the canvas so the line can sit in the
    // lower area (leaving headroom for the live window's "price up" label).
    const y0 = bandTop * height;
    const y1 = bandBottom * height;
    const rx = (t) => paneLeft + ((t - engine.displayLiveStart) / engine.windowMs) * paneW;
    const ry = (p) => y0 + ((engine.yMax - p) / (engine.yMax - engine.yMin)) * (y1 - y0);

    // Price at an arbitrary time via binary search + linear interpolation.
    const priceAt = (id, t) => {
      const s = engine.series[id];
      if (!s || !s.length) return engine.price[id];
      if (t <= s[0].t) return s[0].price;
      if (t >= engine.now) return engine.price[id];
      let lo = 0;
      let hi = s.length - 1;
      while (lo < hi) {
        const m = (lo + hi) >> 1;
        if (s[m].t < t) lo = m + 1;
        else hi = m;
      }
      const b = s[lo];
      const a = s[lo - 1] || b;
      const f = b.t === a.t ? 0 : (t - a.t) / (b.t - a.t);
      return a.price + (b.price - a.price) * f;
    };

    // Position the dashed guide + fill the popover with each line's price at the
    // cursor time. Shared by the rAF loop (live updates) and the move handler.
    const updateHover = (hx) => {
      if (hx == null) return;
      if (crossRef.current) crossRef.current.style.left = `${hx - 1.5}px`;
      const tip = tipRef.current;
      if (!tip) return;
      const t = engine.displayLiveStart + ((hx - paneLeft) / paneW) * engine.windowMs;
      tip.style.left = `${Math.max(58, Math.min(width - 58, hx))}px`;
      tip.innerHTML = linesRef.current
        .map((ln) => {
          const dot = ln.dotColor || ln.color;
          return `<span class="${styles.ttRow}"><span class="${styles.ttDot}" style="background:${dot}"></span><span class="${styles.ttSym}">${ln.symbol || ""}</span><span class="${styles.ttPrice}">${fmtPrice(priceAt(ln.id, t))}</span></span>`;
        })
        .join("");
    };
    updateHoverRef.current = updateHover;

    const draw = (nowWall) => {
      engine.update(nowWall);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);
      ctx.lineJoin = "round";
      ctx.lineCap = "round";

      for (const line of linesRef.current) {
        const id = line.id;
        const s = engine.series[id];
        if (!s || !s.length) continue;

        // Trace history → "now". Past (left of the live window) is drawn dimmer;
        // the segment inside/after the window is brighter — matching the Figma
        // treatment where the line reads faint until it enters the window.
        const tracePath = () => {
          ctx.beginPath();
          let started = false;
          for (let i = 0; i < s.length; i++) {
            const x = rx(s[i].t);
            const y = ry(s[i].price);
            if (x < -20) continue;
            if (!started) {
              ctx.moveTo(x, y);
              started = true;
            } else ctx.lineTo(x, y);
          }
          ctx.lineTo(rx(engine.now), ry(engine.price[id]));
        };

        if (dimPast) {
          ctx.save();
          ctx.beginPath();
          ctx.rect(0, 0, paneLeft, height);
          ctx.clip();
          tracePath();
          ctx.strokeStyle = line.color;
          ctx.globalAlpha = 0.5;
          ctx.lineWidth = 1.5;
          ctx.stroke();
          ctx.restore();

          ctx.save();
          ctx.beginPath();
          ctx.rect(paneLeft, 0, width - paneLeft, height);
          ctx.clip();
          tracePath();
          ctx.strokeStyle = line.color;
          ctx.globalAlpha = 0.95;
          ctx.lineWidth = 1.75;
          ctx.stroke();
          ctx.restore();
        } else {
          tracePath();
          ctx.strokeStyle = line.color;
          ctx.globalAlpha = 1;
          ctx.lineWidth = 2;
          ctx.stroke();
        }

        // Marker dot at "now": white core with a ring in the line color.
        ctx.globalAlpha = 1;
        const nx = rx(engine.now);
        const nyp = ry(engine.price[id]);
        ctx.beginPath();
        ctx.arc(nx, nyp, 4.5, 0, Math.PI * 2);
        ctx.fillStyle = "#ffffff";
        ctx.fill();
        ctx.beginPath();
        ctx.arc(nx, nyp, 4.5, 0, Math.PI * 2);
        ctx.lineWidth = 2;
        ctx.strokeStyle = line.color;
        ctx.stroke();
      }

      if (hoveringRef.current && hoverXRef.current != null) updateHover(hoverXRef.current);

      if (nowWall - lastClock > 1000 && onClockRef.current) {
        lastClock = nowWall;
        const primary = linesRef.current[0]?.id;
        onClockRef.current({
          liveStartMinute: engine.liveStartMinute,
          countdownSecs: engine.countdownSecs,
          price: engine.price[primary],
          yMin: engine.yMin,
          yMax: engine.yMax,
        });
      }

      if (!reduceMotion) raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [engine, width, height, paneLeft, paneW, bandTop, bandBottom]);

  const onMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.max(0, e.clientX - rect.left);
    hoverXRef.current = x;
    if (!hoveringRef.current) setHovering(true);
    updateHoverRef.current && updateHoverRef.current(x); // immediate (also covers reduced-motion)
  };
  const onLeave = () => {
    hoverXRef.current = null;
    setHovering(false);
  };

  const canvasEl = (
    <canvas
      ref={canvasRef}
      style={{
        position: "absolute",
        inset: 0,
        width: `${width}px`,
        height: `${height}px`,
        pointerEvents: "none",
        // Fade the line in from the left edge so it reads as flowing in.
        WebkitMaskImage: `linear-gradient(to right, transparent 0, #000 ${fadeLeft}px, #000 100%)`,
        maskImage: `linear-gradient(to right, transparent 0, #000 ${fadeLeft}px, #000 100%)`,
      }}
      aria-hidden="true"
    />
  );

  if (!crosshair) return canvasEl;

  return (
    <>
      {canvasEl}
      <div
        className={styles.hoverArea}
        style={{ width: `${hoverWidth ?? paneLeft}px` }}
        onMouseMove={onMove}
        onMouseLeave={onLeave}
      />
      <svg
        ref={crossRef}
        className={styles.crosshair}
        style={{ display: hovering ? "block" : "none" }}
        width={3}
        height={height}
        aria-hidden="true"
      >
        <line
          x1="1.5"
          y1="1.5"
          x2="1.5"
          y2={height - 1.5}
          stroke="rgba(255,255,255,0.18)"
          strokeWidth="1.5"
          strokeDasharray="6 7"
          strokeLinecap="round"
        />
      </svg>
      <div
        ref={tipRef}
        className={styles.tooltip}
        style={{ display: hovering ? "flex" : "none" }}
        aria-hidden="true"
      />
    </>
  );
}
