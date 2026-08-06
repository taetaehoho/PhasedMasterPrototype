import { useEffect, useRef, useState } from "react";
import styles from "./MarketChart.module.css";
import { MultiLiveEngine } from "../engine/multiLiveEngine.js";
import { ASSETS, ASSET_BY_ID } from "../data/assets.js";
import { CHART_ENTRIES } from "../data/chartDots.js";
import ChartHoverPopover from "./ChartHoverPopover.jsx";
import ChartLegend from "./ChartLegend.jsx";
import LivePredict from "./LivePredict.jsx";
import BeamBorder from "./BeamBorder.jsx";
import useTween from "../hooks/useTween.js";
import logo from "../assets/icons/longshot-logo.svg";
import assetUrl from "../utils/assetUrl.js";

const PAD = 16;
// Live (0) + future window offsets that accept predictions via hover zones.
// Each zone targets its own window (handlePredict maps offset -> window).
const PREDICT_OFFSETS = Array.from({ length: 13 }, (_, i) => i);
const fmtPrice = (n) =>
  "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/**
 * Real-time multi-asset chart. Geometry is parametrized (width/height/panes) so
 * it fits both the desktop card and the compact mobile column. The desktop chart
 * can be panned horizontally (wheel / drag) to reveal more past or future
 * windows. `markedRuns` are contiguous upcoming-window runs that have slip
 * selections — each renders as a single merged highlight outline.
 */
export default function MarketChart({
  activeAssetIds,
  engine = null,
  windowMs = 5 * 60000,
  onClock,
  onPredict,
  width = 760,
  height = 360,
  panesLeft = 3,
  panesRight = 1,
  selectedWindows = [],
  panCols = 0,
  onPan,
  focusedOffset = null,
  hoverAsset = null,
  onHoverAsset,
  onHoverWindow,
  onZoom,
  onOpenPlayer,
  flash = null,
  nudge = null,
  compact = false,
}) {
  const COLS = panesLeft + 1 + panesRight;
  const COL_W = width / COLS;
  const PANE_LEFT = COL_W * panesLeft;
  const PANE_W = COL_W;
  const selectedOffs = new Set(selectedWindows.map((w) => w.off));

  // Contiguous runs of adjacent selected windows → one flat merged rectangle
  // each (flat edges when combined). The gooey filter is only applied during the
  // brief merge transition, then it settles to these flat shapes.
  const runs = [];
  for (const w of selectedWindows) {
    const last = runs[runs.length - 1];
    if (last && w.off === last.endOff + 1) last.endOff = w.off;
    else runs.push({ startOff: w.off, endOff: w.off });
  }

  const canvasRef = useRef(null);
  const plotRef = useRef(null);
  const pulseRef = useRef(null);
  const crossRef = useRef(null);
  const tooltipRef = useRef(null);
  const engineRef = useRef(null);
  const dotRefs = useRef({});
  const popRef = useRef(null);
  const hoverXRef = useRef(null);
  const activeRef = useRef(activeAssetIds);
  const onClockRef = useRef(onClock);
  const panRef = useRef(panCols);
  const onPanRef = useRef(onPan);
  const hoverAssetRef = useRef(hoverAsset);
  const nowXRef = useRef(0); // "now" x in plot coords (live line endpoint)
  const safeZoneRef = useRef(null); // live-window price-hover zone (over the lines)
  const dragRef = useRef({ active: false, startX: 0, startPan: 0, moved: false });
  onClockRef.current = onClock;
  activeRef.current = activeAssetIds;
  panRef.current = panCols;
  onPanRef.current = onPan;
  hoverAssetRef.current = hoverAsset;

  const [hovering, setHovering] = useState(false);
  const [hoverDotId, setHoverDotId] = useState(null);
  const hoverDotIdRef = useRef(null);
  hoverDotIdRef.current = hoverDotId;

  // Mobile window selection reframes the chart (panesRight changes + the pan
  // resets). The draw loop eases toward these targets so the lines glide to
  // the new framing instead of snapping. Desktop panesRight is static and its
  // pan stays 1:1, so this only animates the compact chart.
  const panesRightTargetRef = useRef(panesRight);
  panesRightTargetRef.current = panesRight;
  const panesRightAnimRef = useRef(panesRight);
  const panAnimRef = useRef(panCols);
  const panTween = useTween();
  // True while a Recenter glide is running: the tween is the smoothing source,
  // so the canvas should track the (tweened) pan value 1:1 rather than adding a
  // second layer of draw-loop easing on top (which would desync the overlays).
  const recenteringRef = useRef(false);

  if (!engineRef.current) {
    // Prefer the app-shared engine (series continuity across the zoom toggle).
    engineRef.current = engine || new MultiLiveEngine({ windowMs, panesLeft, panesRight });
  }

  useEffect(() => {
    engineRef.current.setActive(activeAssetIds);
  }, [activeAssetIds]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const dpr = window.devicePixelRatio || 1;
    const elW = width + PAD * 2;
    const elH = height + PAD * 2;
    canvas.width = Math.round(elW * dpr);
    canvas.height = Math.round(elH * dpr);

    const eng = engineRef.current;
    let raf;
    let lastClock = 0;
    let prevWall = null;

    // Per-frame pane geometry — eased toward the prop targets in draw().
    const geom = { paneLeft: PANE_LEFT, paneW: PANE_W };
    const rx = (t) =>
      geom.paneLeft +
      ((t - eng.displayLiveStart) / eng.windowMs) * geom.paneW +
      panAnimRef.current * geom.paneW;
    const ry = (p) => ((eng.yMax - p) / (eng.yMax - eng.yMin)) * height;

    const priceAt = (id, t) => {
      const s = eng.series[id];
      if (!s || !s.length) return eng.price[id];
      if (t <= s[0].t) return s[0].price;
      if (t >= eng.now) return eng.price[id];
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

    const tracePath = (id) => {
      const s = eng.series[id];
      ctx.beginPath();
      let started = false;
      for (let i = 0; i < s.length; i++) {
        const x = PAD + rx(s[i].t);
        const y = PAD + ry(s[i].price);
        if (!started) {
          ctx.moveTo(x, y);
          started = true;
        } else ctx.lineTo(x, y);
      }
      ctx.lineTo(PAD + rx(eng.now), PAD + ry(eng.price[id]));
    };

    const draw = (nowWall) => {
      eng.update(nowWall);
      const active = activeRef.current;

      // Ease the pane layout toward its target (mobile chip selection changes
      // panesRight). ~90% converged in ~200ms.
      const dt = prevWall == null ? 16.67 : Math.min(100, nowWall - prevWall);
      prevWall = nowWall;
      const k = 1 - Math.pow(1 - 0.18, dt / 16.67);
      panesRightAnimRef.current += (panesRightTargetRef.current - panesRightAnimRef.current) * k;
      if (Math.abs(panesRightTargetRef.current - panesRightAnimRef.current) < 0.001) {
        panesRightAnimRef.current = panesRightTargetRef.current;
      }
      const colW = width / (panesLeft + 1 + panesRightAnimRef.current);
      geom.paneLeft = colW * panesLeft;
      geom.paneW = colW;
      // Pan: 1:1 while dragging or on desktop (its DOM overlays reposition
      // instantly); eased on mobile so the chip-selection pan reset glides.
      if (dragRef.current.active || !compact || recenteringRef.current) {
        panAnimRef.current = panRef.current;
      } else {
        panAnimRef.current += (panRef.current - panAnimRef.current) * k;
        if (Math.abs(panRef.current - panAnimRef.current) < 0.0005) {
          panAnimRef.current = panRef.current;
        }
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, elW, elH);
      ctx.lineJoin = "round";
      ctx.lineCap = "round";

      // Very faint horizontal gridlines, aligned to the 5 y-axis price labels.
      if (!compact) {
        ctx.save();
        ctx.lineWidth = 1;
        ctx.strokeStyle = "rgba(255,255,255,0.04)";
        for (let i = 0; i <= 4; i++) {
          const gy = Math.round(PAD + (i / 4) * height) + 0.5;
          ctx.beginPath();
          ctx.moveTo(PAD, gy);
          ctx.lineTo(PAD + width, gy);
          ctx.stroke();
        }
        ctx.restore();
      }

      const liveLeft = PAD + rx(eng.liveStart); // live pane left edge (with pan/slide)

      // Legend hover emphasis: draw the hovered asset last (on top), brighter +
      // thicker; dim the rest.
      const ha = hoverAssetRef.current;
      const drawOrder =
        ha && active.includes(ha) ? [...active.filter((x) => x !== ha), ha] : active;
      for (const id of drawOrder) {
        const asset = ASSET_BY_ID[id];
        if (!asset) continue;
        const dim = ha && ha !== id;
        const lw = ha && ha === id ? 2.6 : 2;

        ctx.save();
        ctx.beginPath();
        ctx.rect(0, 0, liveLeft, elH);
        ctx.clip();
        tracePath(id);
        ctx.globalAlpha = dim ? 0.16 : 0.82;
        ctx.lineWidth = lw;
        ctx.strokeStyle = asset.color;
        ctx.stroke();
        ctx.restore();

        ctx.save();
        ctx.beginPath();
        ctx.rect(liveLeft, 0, elW - liveLeft, elH);
        ctx.clip();
        tracePath(id);
        ctx.globalAlpha = dim ? 0.2 : 1;
        ctx.lineWidth = lw;
        ctx.strokeStyle = asset.color;
        ctx.stroke();
        ctx.restore();
      }

      for (const id of active) {
        const asset = ASSET_BY_ID[id];
        if (!asset) continue;
        const tx = PAD + rx(eng.now);
        const typ = PAD + ry(eng.price[id]);
        ctx.beginPath();
        ctx.arc(tx, typ, 3.6, 0, Math.PI * 2);
        ctx.fillStyle = "#ffffff";
        ctx.fill();
        ctx.beginPath();
        ctx.arc(tx, typ, 3.6, 0, Math.PI * 2);
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = asset.color;
        ctx.stroke();
      }

      if (compact && active.length > 1) {
        const tipX = PAD + rx(eng.now);
        const labels = active
          .map((id) => ({ sym: ASSET_BY_ID[id]?.symbol, color: ASSET_BY_ID[id]?.color, y: PAD + ry(eng.price[id]) }))
          .filter((l) => l.sym)
          .sort((a, b) => a.y - b.y);
        for (let i = 1; i < labels.length; i++) {
          if (labels[i].y - labels[i - 1].y < 13) labels[i].y = labels[i - 1].y + 13;
        }
        ctx.font = "600 11px Inter, system-ui, sans-serif";
        ctx.textBaseline = "middle";
        const lx = Math.min(tipX + 9, elW - 32);
        for (const l of labels) {
          ctx.fillStyle = l.color;
          ctx.fillText(l.sym, lx, l.y);
        }
      }

      const primary = active[0];
      if (!compact) {
        // Dashed current-price guide only for a meaningful single asset: the
        // legend-hovered line, or the one asset in single-asset mode. None by
        // default in multi (an arbitrary single guide is just confusing).
        const dashId =
          (hoverAssetRef.current && active.includes(hoverAssetRef.current) && hoverAssetRef.current) ||
          (active.length === 1 ? active[0] : null);
        const dashAsset = dashId ? ASSET_BY_ID[dashId] : null;
        if (dashAsset) {
          const tipX = PAD + rx(eng.now);
          ctx.save();
          ctx.setLineDash([6, 7]);
          ctx.lineWidth = 1.5;
          ctx.globalAlpha = 0.4;
          const ty = PAD + ry(eng.price[dashId]);
          ctx.strokeStyle = dashAsset.color;
          ctx.beginPath();
          ctx.moveTo(PAD, ty);
          ctx.lineTo(tipX, ty);
          ctx.stroke();
          ctx.restore();
        }
        if (primary && pulseRef.current) {
          pulseRef.current.style.left = `${rx(eng.now)}px`;
          pulseRef.current.style.top = `${ry(eng.price[primary])}px`;
        }
        // Live-window safe hover zone: the span from the window's left edge to
        // the "now" endpoint (where the price lines are). Hovering here shows the
        // price and suppresses the predict affordance.
        nowXRef.current = rx(eng.now);
        if (safeZoneRef.current) {
          const llp = geom.paneLeft + panAnimRef.current * geom.paneW;
          const left = Math.max(0, llp);
          const right = Math.min(width, nowXRef.current);
          if (right - left > 6) {
            safeZoneRef.current.style.display = "block";
            safeZoneRef.current.style.left = `${left}px`;
            safeZoneRef.current.style.width = `${right - left}px`;
          } else {
            safeZoneRef.current.style.display = "none";
          }
        }
      }

      if (!compact) {
        const liveLeftRoot = rx(eng.liveStart); // root coords (no PAD)
        for (const d of CHART_ENTRIES) {
          const el = dotRefs.current[d.id];
          if (!el) continue;
          // Hide entries that don't belong to this market: the anchor line must
          // be visible, and in a single-asset market a multi-asset parlay is
          // out of scope entirely.
          const usesOtherAssets =
            active.length === 1 &&
            d.windows.some((w) => Object.keys(w.picks).some((id) => !active.includes(id)));
          if (!active.includes(d.anchorAssetId) || usesOtherAssets) {
            el.style.display = "none";
            continue;
          }
          const t = eng.displayLiveStart - d.secsBeforeLive * 1000;
          const x = rx(t);
          const y = ry(priceAt(d.anchorAssetId, t));
          if (x < 0 || x > liveLeftRoot) {
            el.style.display = "none";
          } else {
            el.style.display = "block";
            el.style.left = `${x}px`;
            el.style.top = `${y}px`;
            el.style.setProperty("--dot-color", ASSET_BY_ID[d.anchorAssetId].color);
          }
          if (hoverDotIdRef.current === d.id && popRef.current) {
            popRef.current.style.left = `${x}px`;
            popRef.current.style.top = `${y}px`;
          }
        }

        const hx = hoverXRef.current;
        if (hx != null && crossRef.current && hoverDotIdRef.current == null) {
          const t =
            eng.displayLiveStart +
            ((hx - geom.paneLeft - panAnimRef.current * geom.paneW) / geom.paneW) * eng.windowMs;
          crossRef.current.style.left = `${hx - 1.5}px`;
          const tip = tooltipRef.current;
          if (tip) {
            tip.style.left = `${Math.max(70, Math.min(width - 70, hx))}px`;
            tip.innerHTML = active
              .map((id) => {
                const a = ASSET_BY_ID[id];
                return `<span class="${styles.ttRow}"><span class="${styles.ttDot}" style="background:${a.color}"></span><span class="${styles.ttSym}">${a.symbol}</span><span class="${styles.ttPrice}">${fmtPrice(priceAt(id, t))}</span></span>`;
              })
              .join("");
          }
        }
      }

      // Report the clock ~once per second: the line keeps animating at 60fps,
      // but the React-driven readouts (price, change, countdown, y-axis) tick 1/s.
      if (nowWall - lastClock > 1000 && onClockRef.current) {
        lastClock = nowWall;
        onClockRef.current({
          liveStartMinute: eng.liveStartMinute,
          countdownSecs: eng.countdownSecs,
          yMin: eng.yMin,
          yMax: eng.yMax,
          price: { ...eng.price },
          comovement: eng.comovement(),
        });
      }
    };

    let lastDraw = 0;
    const tick = (nowWall) => {
      lastDraw = nowWall;
      draw(nowWall);
    };
    const rafLoop = (ts) => {
      tick(ts);
      raf = requestAnimationFrame(rafLoop);
    };
    raf = requestAnimationFrame(rafLoop);
    const interval = setInterval(() => {
      const now = performance.now();
      if (now - lastDraw > 120) tick(now);
    }, 200);
    return () => {
      cancelAnimationFrame(raf);
      clearInterval(interval);
    };
    // panesRight is intentionally NOT a dep: its changes animate via the eased
    // refs inside draw() rather than rebuilding the loop (which would snap).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [width, height, panesLeft, compact]);

  // Native non-passive wheel listener so horizontal scroll can pan the chart.
  useEffect(() => {
    if (compact) return;
    const el = plotRef.current;
    if (!el) return;
    const onWheel = (e) => {
      const horiz = Math.abs(e.deltaX) > Math.abs(e.deltaY);
      if (!horiz && !e.shiftKey) return; // vertical scroll -> let the page scroll
      e.preventDefault();
      const delta = horiz ? e.deltaX : e.deltaY;
      if (onPanRef.current) onPanRef.current(panRef.current - delta / PANE_W);
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [compact, PANE_W]);

  const liveLeftPx = PANE_LEFT + panCols * PANE_W;

  const handleMove = (e) => {
    const d = dragRef.current;
    if (d.active) {
      const dx = e.clientX - d.startX;
      if (Math.abs(dx) > 3) d.moved = true;
      if (onPan) onPan(d.startPan + dx / PANE_W);
      if (hovering) setHovering(false);
      return;
    }
    if (compact) return; // no hover crosshair on mobile (drag-to-pan handled above)
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    // Show the price crosshair over past data AND the live window's line area
    // (up to "now"); the empty/future area beyond "now" is the predict zone.
    const priceEdge = nowXRef.current > 0 ? nowXRef.current : liveLeftPx;
    if (x >= priceEdge - 2) {
      hoverXRef.current = null;
      if (hovering) setHovering(false);
      return;
    }
    hoverXRef.current = Math.max(0, x);
    if (!hovering) setHovering(true);
  };
  const handleLeave = () => {
    hoverXRef.current = null;
    setHovering(false);
  };
  const handleDown = (e) => {
    if (!onPan) return;
    if (e.target.closest("button")) return; // let dots / predict zones handle clicks
    panTween.cancel(); // a fresh grab overrides any in-flight recenter glide
    recenteringRef.current = false;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    dragRef.current = { active: true, startX: e.clientX, startPan: panRef.current, moved: false };
  };
  const handleUp = (e) => {
    if (dragRef.current.active) {
      e.currentTarget.releasePointerCapture?.(e.pointerId);
      dragRef.current.active = false;
    }
  };

  const popoverEntry = hoverDotId ? CHART_ENTRIES.find((d) => d.id === hoverDotId) : null;

  // The price line is off-screen once the live point is panned to/past the left
  // edge (live column = panesLeft + panCols). Surface a Recenter affordance then.
  const lineOffscreen = !!onPan && panesLeft + panCols <= 0.5;
  // Glide the pan back to live instead of snapping.
  const recenter = () => {
    if (!onPan) return;
    recenteringRef.current = true;
    panTween.start(panRef.current, 0, (v) => {
      onPan(v);
      if (v === 0) recenteringRef.current = false; // easeOutCubic lands exactly on 0
    });
  };

  return (
    <div className={styles.root} style={{ width: `${width}px`, height: `${height}px` }}>
      <div
        ref={plotRef}
        className={`${styles.plot} ${onPan ? styles.plotPannable : ""}`}
        style={{ width: `${width}px`, height: `${height}px` }}
        onPointerMove={handleMove}
        onPointerLeave={handleLeave}
        onPointerDown={handleDown}
        onPointerUp={handleUp}
      >
        {/* Clip layer: panned canvas/boxes stay within the plot (the popover sits
            outside it so it can overflow the top). */}
        <div className={styles.panLayer}>
          {!compact && <span ref={pulseRef} className={styles.pulse} aria-hidden="true" />}

          <canvas
            ref={canvasRef}
            style={{
              position: "absolute",
              top: `${-PAD}px`,
              left: `${-PAD}px`,
              width: `${width + PAD * 2}px`,
              height: `${height + PAD * 2}px`,
              display: "block",
              pointerEvents: "none",
              zIndex: 2,
              WebkitMaskImage: "linear-gradient(to right, transparent 0, #000 56px, #000 100%)",
              maskImage: "linear-gradient(to right, transparent 0, #000 56px, #000 100%)",
            }}
          />

          {/* Mobile: highlight the selected window (Figma 4045:585 — dashed
              left/right edges + a subtle top→bottom white gradient). */}
          {compact &&
            focusedOffset != null &&
            (() => {
              const left = PANE_LEFT + (focusedOffset + panCols) * PANE_W;
              if (left + PANE_W < 0 || left > width) return null;
              return (
                <div
                  className={styles.mobileSelBox}
                  style={{ left: `${left}px`, width: `${PANE_W}px` }}
                  aria-hidden="true"
                />
              );
            })()}

          {/* Mobile intentionally does NOT overlay future-window selections on
              the chart — it reads as too cluttered on the narrow view. Picks are
              shown in the window chips + parlay sheet instead. */}

          {!compact && (
            <>
              <img className={styles.watermark} src={assetUrl(logo)} alt="" aria-hidden="true" />

              {/* One flat rounded rectangle per contiguous run of selected
                  windows — flat edges when combined. */}
              <div className={styles.gooWrap} aria-hidden="true">
                {runs.map((r) => {
                  const left = PANE_LEFT + (r.startOff + panCols) * PANE_W;
                  const w = (r.endOff - r.startOff + 1) * PANE_W;
                  if (left + w < 0 || left > width) return null;
                  return (
                    <div
                      key={r.startOff}
                      className={styles.runBox}
                      style={{ left: `${left}px`, width: `${w}px` }}
                    />
                  );
                })}
              </div>

              {/* "Selecting" sweep on the just-picked window — sweeps up/down in
                  the picked direction (re-keyed per pick so it replays). */}
              {flash &&
                (() => {
                  const left = PANE_LEFT + (flash.off + panCols) * PANE_W;
                  if (left + PANE_W < 0 || left > width) return null;
                  return (
                    <div
                      key={flash.id}
                      className={styles.sweepClip}
                      style={{ left: `${left}px`, width: `${PANE_W}px` }}
                      aria-hidden="true"
                    >
                      <div
                        className={`${styles.sweep} ${flash.dir === "up" ? styles.sweepUp : styles.sweepDown}`}
                      />
                    </div>
                  );
                })()}

              {/* Selected windows show their picks by default. The just-picked
                  window reveals its labels after the sweep completes. */}
              {selectedWindows.map((w) => {
                const left = PANE_LEFT + (w.off + panCols) * PANE_W;
                if (left + PANE_W < 0 || left > width) return null;
                const revealing = flash && flash.off === w.off;
                return (
                  <div
                    key={revealing ? `${w.off}-${flash.id}` : w.off}
                    className={`${styles.winPicks} ${revealing ? styles.winPicksReveal : ""}`}
                    style={{ left: `${left}px`, width: `${PANE_W}px` }}
                    aria-hidden="true"
                  >
                    {ASSETS.filter((a) => w.picks[a.id]).map((a) => (
                      <span
                        key={a.id}
                        className={`${styles.pick} ${w.picks[a.id] === "up" ? styles.pickUp : styles.pickDown} ${
                          w.off === 0 ? styles.pickOnLive : ""
                        }`}
                      >
                        {a.symbol} {w.picks[a.id] === "up" ? "▲" : "▼"}
                      </span>
                    ))}
                  </div>
                );
              })}

              <div
                className={styles.liveBox}
                style={{ left: `${liveLeftPx}px`, width: `${PANE_W}px` }}
                aria-hidden="true"
              >
                <BeamBorder width={PANE_W} height={height + 16} rx={16} />
              </div>

              {/* Keyboard-focused window ring (desktop hotkey editing). */}
              {focusedOffset != null &&
                (() => {
                  const left = PANE_LEFT + (focusedOffset + panCols) * PANE_W;
                  if (left + PANE_W < 0 || left > width) return null;
                  return (
                    <div
                      className={styles.focusBox}
                      style={{ left: `${left}px`, width: `${PANE_W}px` }}
                      aria-hidden="true"
                    />
                  );
                })()}

              {/* Up/Down predict zones on the live + future windows. Label uses
                  the asset symbol when a single asset is active, else "All". */}
              {PREDICT_OFFSETS.map((off) => {
                const left = PANE_LEFT + (off + panCols) * PANE_W;
                if (left + PANE_W < 0 || left > width) return null;
                const sym =
                  activeAssetIds.length === 1 ? ASSET_BY_ID[activeAssetIds[0]]?.symbol : null;
                // Faint persistent hint on empty future windows (desktop only —
                // mobile predicts via the inline panel, not the chart).
                const hint = !compact && off >= 1 && !selectedOffs.has(off);
                return (
                  <LivePredict
                    key={off}
                    left={left}
                    top={-8}
                    width={PANE_W}
                    height={height + 16}
                    symbol={sym}
                    hint={hint}
                    centerSafe={off === 0}
                    nudgeKey={nudge && nudge.off === off ? nudge.id : null}
                    onPredict={(dir) => onPredict && onPredict(off, dir)}
                    onHoverIn={() => onHoverWindow && onHoverWindow(off)}
                    onHoverOut={() => onHoverWindow && onHoverWindow(null)}
                  />
                );
              })}

              {/* Live-window price-hover zone — sits over the price lines (window
                  left → "now") above the predict zones so hovering there shows the
                  price instead of the up/down affordance. Sized in the draw loop. */}
              <div
                ref={safeZoneRef}
                className={styles.safeZone}
                style={{ display: "none" }}
                aria-hidden="true"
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
                ref={tooltipRef}
                className={styles.tooltip}
                /* hidden while a player-dot popover is open so they don't stack */
                style={{ display: hovering && !hoverDotId ? "flex" : "none" }}
              />

              {CHART_ENTRIES.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  ref={(el) => (dotRefs.current[d.id] = el)}
                  className={styles.playerDot}
                  aria-label={`${d.user}'s combo`}
                  onMouseEnter={() => setHoverDotId(d.id)}
                  onMouseLeave={() => setHoverDotId((cur) => (cur === d.id ? null : cur))}
                  onFocus={() => setHoverDotId(d.id)}
                  onBlur={() => setHoverDotId((cur) => (cur === d.id ? null : cur))}
                  onClick={() => onOpenPlayer && onOpenPlayer(d)}
                >
                  <span className={styles.playerDotMark} aria-hidden="true" />
                </button>
              ))}
            </>
          )}
        </div>

        {!compact ? (
          <ChartLegend
            assetIds={activeAssetIds}
            hoverAsset={hoverAsset}
            onHover={onHoverAsset}
            onZoom={onZoom}
            showRecenter={lineOffscreen}
            onRecenter={recenter}
          />
        ) : (
          (onZoom || lineOffscreen) && (
            <ChartLegend
              zoomOnly
              onZoom={onZoom}
              showRecenter={lineOffscreen}
              onRecenter={recenter}
            />
          )
        )}

        {!compact && popoverEntry && (
          <div ref={popRef} className={styles.popAnchor}>
            <ChartHoverPopover entry={popoverEntry} />
          </div>
        )}
      </div>
    </div>
  );
}
