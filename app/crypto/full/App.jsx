"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import styles from "./App.module.css";
import MarketChart from "./components/MarketChart.jsx";
import BetSlip from "./components/BetSlip.jsx";
import ChatPanel from "./components/ChatPanel.jsx";
import CoMovementCard from "./components/CoMovementCard.jsx";
import EntriesList from "./components/EntriesList.jsx";
import AdvancedChart from "./components/AdvancedChart.jsx";
import ZoomedChart from "./components/ZoomedChart.jsx";
import SegmentedControl from "./components/SegmentedControl.jsx";
import Dropdown from "./components/Dropdown.jsx";
import RollingNumber from "./components/RollingNumber.jsx";
import WindowChips from "./components/WindowChips.jsx";
import InlinePredict from "./components/InlinePredict.jsx";
import TabBar from "./components/TabBar.jsx";
import MobileSlipBar from "./components/MobileSlipBar.jsx";
import ParlaySheet from "./components/ParlaySheet.jsx";
import ShareModal from "./components/ShareModal.jsx";
import UserParlayModal from "./components/UserParlayModal.jsx";
import ShareEventMenu from "./components/ShareEventMenu.jsx";
import useIsMobile from "./hooks/useIsMobile.js";
import { MultiLiveEngine } from "./engine/multiLiveEngine.js";
import { ASSETS, ASSET_IDS, ASSET_BY_ID, MULTI, TIMEFRAMES } from "./data/assets.js";
import { buildUpcomingWindows, buildChartWindows, timeframeMinutes, fmtRange } from "./data/windows.js";
import { computeSlip } from "./data/slipMath.js";
import { resolveEntry } from "./data/settle.js";

const COMPLEXITY = [
  { value: "simple", label: "Simple" },
  { value: "advanced", label: "Advanced" },
];

const MOBILE_TABS = [
  { value: "predict", label: "Predict" },
  { value: "entries", label: "My entries" },
  { value: "chat", label: "Chat" },
  { value: "activity", label: "Activity" },
];

/* Authentic Figma triangle paths, recolored/rotated inline (not invented). */
function ChangeTriangle({ down }) {
  return (
    <svg width="9" height="12" viewBox="0 0 9 12" fill="none" aria-hidden="true"
      style={down ? { transform: "rotate(180deg)" } : undefined}>
      <path d="M4.5 3L8.39711 9.75H0.602886L4.5 3Z" fill="currentColor" />
    </svg>
  );
}
function TimeTriangle({ down }) {
  return (
    <svg width="10" height="13" viewBox="0 0 10 13" fill="none" aria-hidden="true"
      style={down ? { transform: "rotate(180deg)" } : undefined}>
      <path d="M5 3L9.33013 10.5H0.669873L5 3Z" fill="currentColor" />
    </svg>
  );
}

const PLOT_W = 760; // max desktop plot width (shrinks fluidly below --page-max)
const AXIS_W = 88; // right y-axis gutter beside the plot
const CHART_COLS = 5; // 2 history + live + 2 upcoming (at pan 0)
const LIVE_COL = 2; // live column index at pan 0
const PAN_MIN = -4; // scroll right into the future
const PAN_MAX = 8; // scroll left into the past (engine historyWindows - panesLeft)
// Floor for the mobile pan (manual drag): panning further right than this pushes
// the live price line off-screen, so keep recent price in view.
const MOBILE_PAN_MIN = -2;
const BASE_PRICE = 79750;

// Seed the slip to match the Figma default (2 windows, 6 legs).
const SEED_LEGS = {
  605: { btc: "up", eth: "down", sol: "up" },
  610: { btc: "up", eth: "up", sol: "up" },
};

const money2 = (n) =>
  "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export default function App() {
  const isMobile = useIsMobile();
  // Market = which assets are predictable (set by the asset dropdown): "multi"
  // (all three) or a single asset id. In a single-asset market you predict only
  // that asset. Separate from `activeIds` (chart line visibility) so hiding a
  // line via the legend never changes your bet.
  const [market, setMarket] = useState("multi");
  // Legend hover: emphasize one asset's line (null = none). Not a visibility
  // toggle — every market asset always draws.
  const [hoverAsset, setHoverAsset] = useState(null);
  const [timeframe, setTimeframe] = useState(TIMEFRAMES[0]);
  const [complexity, setComplexity] = useState("simple");
  // The advanced chart's zoom-out button returns to the simple view.
  const toggleComplexity = useCallback(
    () => setComplexity((c) => (c === "simple" ? "advanced" : "simple")),
    []
  );
  // The chart zoom button toggles the zoomed single-window view (Figma
  // 4002:271) — independent of the Simple/Advanced complexity toggle.
  const [zoomed, setZoomed] = useState(false);
  const toggleZoom = useCallback(() => setZoomed((z) => !z), []);
  // Switching complexity leaves the zoomed view so the toggle always lands on
  // the mode it names.
  const changeComplexity = useCallback((c) => {
    setComplexity(c);
    setZoomed(false);
  }, []);
  const [legs, setLegs] = useState(SEED_LEGS);
  const [stake, setStake] = useState(50);
  const [useBonus, setUseBonus] = useState(true);
  const [clock, setClock] = useState(null);
  const [selectedWindowId, setSelectedWindowId] = useState(605);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [panCols, setPanCols] = useState(0);
  const onPan = useCallback(
    (v) => setPanCols(Math.max(PAN_MIN, Math.min(PAN_MAX, v))),
    []
  );
  // Mobile chart pan (touch drag). Auto-pans to a selected future window, but
  // the user can also drag freely.
  const [mobilePanCols, setMobilePanCols] = useState(0);
  const onMobilePan = useCallback(
    (v) => setMobilePanCols(Math.max(MOBILE_PAN_MIN, Math.min(PAN_MAX, v))),
    []
  );
  // Keyboard-focused window (offset from live) for desktop hotkey editing.
  const [focusedOffset, setFocusedOffset] = useState(1);
  // Transient "selecting" sweep on the just-picked window ({ off, dir, id }).
  const [flash, setFlash] = useState(null);
  const flashIdRef = useRef(0);
  // Empty-slip "Add a window" deep-link: flash the chart's predict zones so the
  // user discovers picking directly on the chart ({ id, off }).
  const [nudge, setNudge] = useState(null);
  const nudgeIdRef = useRef(0);
  const nudgeChart = useCallback(() => {
    setNudge({ id: ++nudgeIdRef.current, off: 1 });
  }, []);
  const [mobileTab, setMobileTab] = useState("predict");

  // Measure the mobile chart column so the canvas fits the phone width.
  const chartMountRef = useRef(null);
  const [chartW, setChartW] = useState(358);
  useEffect(() => {
    if (!isMobile || !chartMountRef.current) return;
    const el = chartMountRef.current;
    const ro = new ResizeObserver(() => setChartW(el.clientWidth));
    ro.observe(el);
    setChartW(el.clientWidth);
    return () => ro.disconnect();
  }, [isMobile]);

  // Measure the desktop chart column so the plot shrinks fluidly on mid-width
  // viewports instead of overflowing (the slip keeps its rail width).
  const leftColRef = useRef(null);
  const [deskColW, setDeskColW] = useState(PLOT_W + AXIS_W);
  useEffect(() => {
    if (isMobile || !leftColRef.current) return;
    const el = leftColRef.current;
    const ro = new ResizeObserver(() => setDeskColW(el.clientWidth));
    ro.observe(el);
    setDeskColW(el.clientWidth);
    return () => ro.disconnect();
  }, [isMobile]);
  const plotW = Math.max(420, Math.min(PLOT_W, deskColW - AXIS_W));
  const colW = plotW / CHART_COLS;

  const intervalMin = timeframeMinutes(timeframe);
  // One shared price engine per timeframe: the simple and zoomed charts both
  // render this series, so the zoom transition morphs the domain over
  // continuous data instead of jump-cutting to a different random walk.
  const engine = useMemo(
    () => new MultiLiveEngine({ windowMs: intervalMin * 60000, panesLeft: 2, panesRight: 2 }),
    [intervalMin]
  );
  const marketAssetIds = market === "multi" ? ASSET_IDS : [market];
  const activeAssetIds = marketAssetIds;

  // Window price ledger: open/close prices per window (from the 1s clock ticks)
  // — the settlement oracle for placed entries. Cleared when the timeframe
  // changes (the engine remounts and the market clock resets).
  const windowLedgerRef = useRef({});
  const prevLiveMinRef = useRef(null);
  const lastPricesRef = useRef(null);
  useEffect(() => {
    windowLedgerRef.current = {};
    prevLiveMinRef.current = null;
    lastPricesRef.current = null;
  }, [timeframe]);

  const handleClock = useCallback((c) => {
    const ledger = windowLedgerRef.current;
    const prev = prevLiveMinRef.current;
    if (prev !== null && c.liveStartMinute !== prev && ledger[prev] && lastPricesRef.current) {
      // the previous live window just closed — stamp its close prices
      ledger[prev] = {
        ...ledger[prev],
        close: lastPricesRef.current,
        closedAtWall: Date.now(),
      };
    }
    if (!ledger[c.liveStartMinute]) ledger[c.liveStartMinute] = { open: { ...c.price } };
    prevLiveMinRef.current = c.liveStartMinute;
    lastPricesRef.current = { ...c.price };
    setClock(c);
  }, []);
  const selectMarket = useCallback((m) => setMarket(m), []);

  const liveStartMin = clock ? clock.liveStartMinute : 600;
  const upcoming = useMemo(
    () => buildUpcomingWindows(liveStartMin, intervalMin, 6),
    [liveStartMin, intervalMin]
  );
  const chartWindows = buildChartWindows(liveStartMin, intervalMin, -10, 6);

  const countdownSecs = clock ? clock.countdownSecs : intervalMin * 60;
  const cd = `${Math.floor(countdownSecs / 60)}:${String(countdownSecs % 60).padStart(2, "0")}`;
  // Current market minute-of-day (for the "Placed 10:07am" label on entries).
  const nowMin = liveStartMin + intervalMin - Math.ceil(countdownSecs / 60);

  const primaryId = activeAssetIds[0];
  const livePrice = clock && clock.price ? clock.price[primaryId] : BASE_PRICE;
  const changePct = ((livePrice - BASE_PRICE) / BASE_PRICE) * 100;
  const up = changePct >= 0;

  const yLabels = clock
    ? Array.from({ length: 5 }, (_, i) => {
        const v = clock.yMax - (i / 4) * (clock.yMax - clock.yMin);
        return "$" + Math.round(v).toLocaleString("en-US");
      })
    : ["$79,890", "$79,820", "$79,750", "$79,681", "$79,611"];

  // Window chips (mobile): the legs' windows plus the soonest upcoming.
  // Prepopulate the mobile chips with the live window + next 7 upcoming (8), plus
  // any already-picked windows, sorted chronologically. Picked windows that have
  // already closed are dropped (can't be predicted) so the live window is always
  // the left-most chip.
  const chipIds = useMemo(() => {
    const ids = new Set();
    for (let i = 0; i < 8; i++) ids.add(liveStartMin + i * intervalMin);
    Object.keys(legs)
      .map(Number)
      .filter((w) => w >= liveStartMin)
      .forEach((w) => ids.add(w));
    return Array.from(ids).sort((a, b) => a - b);
  }, [liveStartMin, intervalMin, legs]);
  const chipWindows = chipIds.map((id) => ({
    id,
    label: fmtRange(id, id + intervalMin),
    soonest: id === liveStartMin,
  }));
  const selectedWindow = chipIds.includes(selectedWindowId) ? selectedWindowId : liveStartMin;

  // Mobile: when a future window chip is selected, highlight it on the chart.
  const selOff =
    selectedWindow != null ? Math.round((selectedWindow - liveStartMin) / intervalMin) : 0;
  const mobileFocusOff = selOff >= 1 ? selOff : null;
  // Dynamically size the mobile chart's future columns so the selected window
  // always fits alongside the price line: zoomed in (1 future pane) for the
  // live/near windows, shrinking horizontally (more, narrower columns) as a
  // farther window is selected. The extra fraction keeps breathing room after
  // the selected window so its right dashed edge never sits flush with the
  // plot edge (the highlight reads as a bounded region, per Figma 4045:585).
  const mobilePanesRight = Math.max(1, selOff) + 0.4;
  // Reset any manual drag when the selection changes so the window is framed.
  useEffect(() => {
    onMobilePan(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedWindow]);

  // Legs restricted to the current market's assets (non-destructive — hidden
  // picks return when you switch back to a market that includes them). This is
  // what the slip + predict surfaces read, so a single-asset market only counts
  // that asset's picks.
  const marketLegs = useMemo(() => {
    if (market === "multi") return legs;
    const out = {};
    for (const wid of Object.keys(legs)) {
      out[wid] = legs[wid][market] ? { [market]: legs[wid][market] } : {};
    }
    return out;
  }, [legs, market]);

  const slip = computeSlip(marketLegs, stake);

  // Future windows that have selections → shown as gooey-merged highlights on the
  // chart, displaying their picks by default. { off, picks } per window.
  const selectedWindows = useMemo(() => {
    return Object.keys(marketLegs)
      .filter((wid) => Object.keys(marketLegs[wid]).length > 0)
      .map((wid) => ({
        off: Math.round((Number(wid) - liveStartMin) / intervalMin),
        picks: marketLegs[wid],
      }))
      // Include the live window (off 0) so it shows its picks + highlight like
      // future windows do.
      .filter((w) => w.off >= 0)
      .sort((a, b) => a.off - b.off);
  }, [marketLegs, liveStartMin, intervalMin]);
  // --- slip mutations ---
  const toggleLeg = useCallback((wid, assetId, dir) => {
    setLegs((prev) => {
      const win = { ...(prev[wid] || {}) };
      if (win[assetId] === dir) delete win[assetId];
      else win[assetId] = dir;
      return { ...prev, [wid]: win };
    });
  }, []);

  const clearWindow = useCallback((wid) => {
    setLegs((prev) => {
      const next = { ...prev };
      delete next[wid];
      return next;
    });
  }, []);

  const clearAll = useCallback(() => setLegs({}), []);

  // Windows the market clock has passed can no longer be entered — drop their
  // picks so the slip never carries a stale past window (placed entries are
  // unaffected; they live in submittedEntries).
  useEffect(() => {
    setLegs((prev) => {
      const stale = Object.keys(prev).filter((wid) => Number(wid) < liveStartMin);
      if (stale.length === 0) return prev;
      const next = { ...prev };
      for (const wid of stale) delete next[wid];
      return next;
    });
  }, [liveStartMin]);

  // Submission: store each placed entry (settling/Activity feed later) and open
  // the share modal on demand from the confirmed slip.
  const [submittedEntries, setSubmittedEntries] = useState([]);
  const [shareEntry, setShareEntry] = useState(null);
  const [shareOpen, setShareOpen] = useState(false);
  const handleSubmit = useCallback((entry) => {
    setSubmittedEntries((prev) => [...prev, entry]);
  }, []);
  const openShare = useCallback((entry) => {
    setShareEntry(entry);
    setShareOpen(true);
  }, []);

  // Another user's parlay (tapped activity row / chart player dot).
  const [playerEntry, setPlayerEntry] = useState(null);
  const [playerOpen, setPlayerOpen] = useState(false);
  const openPlayer = useCallback((p) => {
    if (!p) return;
    setPlayerEntry(p);
    setPlayerOpen(true);
  }, []);

  // Settle placed entries against the window-price ledger. Recomputed each
  // clock tick (the app re-renders 1/s), so windows flip live → settling →
  // resolved and entries land on won/lost without extra state.
  const resolutions = submittedEntries.map((e) =>
    resolveEntry(e, windowLedgerRef.current, liveStartMin, countdownSecs)
  );
  const inPlayCount = resolutions.filter(
    (r) => r.status === "in play" || r.status === "settling"
  ).length;

  // Chat context: a sent message surfaces the sender's most-recent entry's
  // first window's selections (Figma annotation). Null → message has no chip.
  const myEntryChip =
    submittedEntries.length > 0
      ? {
          entry: submittedEntries[submittedEntries.length - 1].windows[0].picks,
          window: submittedEntries[submittedEntries.length - 1].windows[0].label,
        }
      : null;

  const addWindow = useCallback(() => {
    setLegs((prev) => {
      const next = upcoming.find((w) => !(w.id in prev));
      if (!next) return prev;
      return { ...prev, [next.id]: {} };
    });
  }, [upcoming]);

  // Mobile parlay sheet "Add more selections": close the sheet and jump the
  // predict panel to the next window (from live forward) without any picks.
  const addWindowSelect = useCallback(() => {
    let target = liveStartMin;
    for (let i = 0; i < 12; i++) {
      const id = liveStartMin + i * intervalMin;
      if (!marketLegs[id] || Object.keys(marketLegs[id]).length === 0) {
        target = id;
        break;
      }
    }
    setSelectedWindowId(target);
    setSheetOpen(false);
    setMobileTab("predict");
  }, [liveStartMin, intervalMin, marketLegs]);

  // Clicking a chart window's up/down adds the active asset(s) to THAT window.
  const handlePredict = useCallback(
    (off, dir) => {
      const targetMin = liveStartMin + off * intervalMin;
      setLegs((prev) => {
        const win = { ...(prev[targetMin] || {}) };
        for (const id of activeAssetIds) win[id] = dir;
        return { ...prev, [targetMin]: win };
      });
      flashIdRef.current += 1;
      setFlash({ off, dir, id: flashIdRef.current });
    },
    [liveStartMin, intervalMin, activeAssetIds]
  );

  const addStake = useCallback((amt) => setStake((s) => s + amt), []);
  const toggleBonus = useCallback(() => setUseBonus((b) => !b), []);

  // --- desktop hotkeys: edit the focused window's entry from the graph ---
  // ↑/↓ pick Up/Down for the focused window · ←/→ move between windows · Enter next.
  const HOTKEY_MAX = 1 - PAN_MIN; // furthest future window keepable in view
  const HOTKEY_MIN = -6; // navigate into the past (view-only; can't predict past)
  const focusedRef = useRef(0);
  focusedRef.current = focusedOffset;
  const predictRef = useRef(handlePredict);
  predictRef.current = handlePredict;
  // Window under the mouse (desktop chart hover). Backspace/Delete clears the
  // hovered window when hovering, else the keyboard-focused window.
  const hoveredRef = useRef(null);
  const setHoveredWindow = useCallback((off) => {
    hoveredRef.current = off;
  }, []);
  const clearFocusedRef = useRef(() => {});
  clearFocusedRef.current = () => {
    const off = hoveredRef.current != null ? hoveredRef.current : focusedRef.current;
    clearWindow(liveStartMin + off * intervalMin);
  };

  useEffect(() => {
    if (isMobile) return;
    const onKey = (e) => {
      const t = e.target;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable)) return;
      switch (e.key) {
        case "ArrowUp":
          if (focusedRef.current >= 0) predictRef.current(focusedRef.current, "up");
          break;
        case "ArrowDown":
          if (focusedRef.current >= 0) predictRef.current(focusedRef.current, "down");
          break;
        case "ArrowLeft":
          setFocusedOffset((o) => Math.max(HOTKEY_MIN, o - 1));
          break;
        case "ArrowRight":
        case "Enter":
          setFocusedOffset((o) => Math.min(HOTKEY_MAX, o + 1));
          break;
        case "Backspace":
        case "Delete":
          clearFocusedRef.current();
          break;
        default:
          return;
      }
      e.preventDefault();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [isMobile, HOTKEY_MAX]);

  // Keep the focused window in view, scrolling in BOTH directions: re-pan
  // whenever the focus reaches the outer column so there's always a column of
  // context ahead. (Previously it only pinned to the right edge, so navigating
  // back left never scrolled the view and felt stuck at the far right.)
  useEffect(() => {
    setPanCols((p) => {
      const clampP = (v) => Math.max(PAN_MIN, Math.min(PAN_MAX, v));
      const rightVisible = 2 - p; // rightmost visible offset
      const leftVisible = -2 - p; // leftmost visible offset (2 history panes)
      if (focusedOffset + 1 > rightVisible) return clampP(1 - focusedOffset);
      if (focusedOffset - 1 < leftVisible) return clampP(-1 - focusedOffset);
      return p;
    });
  }, [focusedOffset]);

  const assetValue = market === "multi" ? MULTI : ASSET_BY_ID[market];
  const assetDropdown = (
    <Dropdown
      options={[...ASSETS, MULTI]}
      value={assetValue}
      onChange={(a) => selectMarket(a.id === "multi" ? "multi" : a.id)}
      getKey={(a) => a.id}
      sheetTitle="Assets"
      sheetPlain
      render={(a) =>
        a.id === "multi" ? (
          <>
            <span className={styles.coinStack}>
              {ASSETS.map((c) => (
                <img key={c.id} className={styles.coinStackIcon} src={c.icon} alt="" />
              ))}
            </span>
            <span>Multi</span>
          </>
        ) : (
          <>
            <img className={styles.coinSingle} src={a.icon} alt="" />
            <span>{a.name}</span>
          </>
        )
      }
    />
  );
  const timeframeDropdown = (
    <Dropdown
      options={TIMEFRAMES}
      value={timeframe}
      onChange={setTimeframe}
      getKey={(t) => t}
      sheetTitle="Timeframe"
      render={(t) => <span>{t}</span>}
    />
  );

  return (
    <div className={styles.page}>
      <main
        className={`${styles.main} ${
          isMobile && mobileTab !== "predict" ? styles.mainNoSlip : ""
        }`}
      >
        {isMobile ? (
          /* ---- Mobile: tabbed (Predict / Chat / Activity) ---- */
          <div className={styles.mobileCol}>
            <div className={styles.mobileFilters}>
              <div className={styles.filters}>
                {assetDropdown}
                {timeframeDropdown}
              </div>
              <ShareEventMenu buttonClassName={styles.shareBtn} />
            </div>

            <div className={styles.chartMount} ref={chartMountRef}>
              {complexity === "advanced" ? (
                <AdvancedChart
                  key={`adv-m-${timeframe}`}
                  activeAssetIds={activeAssetIds}
                  windowMs={intervalMin * 60000}
                  onClock={handleClock}
                  width={chartW}
                  height={240}
                  windows={chartWindows}
                  onZoomOut={toggleComplexity}
                  compact
                />
              ) : zoomed ? (
                <ZoomedChart
                  key={`zoom-m-${timeframe}`}
                  activeAssetIds={activeAssetIds}
                  engine={engine}
                  onClock={handleClock}
                  width={chartW}
                  height={220}
                  panesLeft={2}
                  panesRight={mobilePanesRight}
                  panCols={mobilePanCols}
                  onZoomOut={toggleZoom}
                  compact
                />
              ) : (
                <>
                  <MarketChart
                    key={`chart-m-${timeframe}`}
                    activeAssetIds={activeAssetIds}
                    engine={engine}
                    windowMs={intervalMin * 60000}
                    onClock={handleClock}
                    width={chartW}
                    height={220}
                    panesLeft={2}
                    panesRight={mobilePanesRight}
                    panCols={mobilePanCols}
                    onPan={onMobilePan}
                    focusedOffset={mobileFocusOff}
                    selectedWindows={selectedWindows}
                    onZoom={toggleZoom}
                    compact
                  />
                  <div className={styles.mobileYAxis} aria-hidden="true">
                    {yLabels.map((p, i) => (
                      <span key={i}>{p}</span>
                    ))}
                  </div>
                </>
              )}
            </div>

            {/* Sticky: the tabs stay reachable while the panel below scrolls. */}
            <div className={styles.mobileTabsSticky}>
              <TabBar
                options={MOBILE_TABS.map((t) =>
                  t.value === "entries" && inPlayCount > 0 ? { ...t, badge: inPlayCount } : t
                )}
                value={mobileTab}
                onChange={setMobileTab}
              />
            </div>

            {mobileTab === "predict" && (
              <div className={styles.mobilePredict}>
                <WindowChips
                  windows={chipWindows}
                  selectedId={selectedWindow}
                  onSelect={setSelectedWindowId}
                />
                {/* Above the selectors. Always rendered so the panel's layout
                    doesn't shift when a non-live window is selected (countdown
                    hidden, space kept). */}
                <p
                  className={styles.windowClose}
                  style={selectedWindow === liveStartMin ? undefined : { visibility: "hidden" }}
                >
                  Window closes in <span className={styles.windowCloseTime}>{cd}</span>
                </p>
                <InlinePredict
                  windowId={selectedWindow}
                  selections={marketLegs[selectedWindow] || {}}
                  assetIds={marketAssetIds}
                  onToggle={(assetId, dir) => toggleLeg(selectedWindow, assetId, dir)}
                />
              </div>
            )}
            {mobileTab === "chat" && (
              <div className={styles.mobileTabPanel}>
                <ChatPanel view="chat" bare myEntryChip={myEntryChip} />
              </div>
            )}
            {mobileTab === "activity" && (
              <div className={styles.mobileTabPanel}>
                <ChatPanel
                  view="activity"
                  bare
                  topSlot={<CoMovementCard value={80} condensed />}
                />
              </div>
            )}
            {mobileTab === "entries" && (
              <div className={styles.mobileTabPanel}>
                <EntriesList
                  entries={submittedEntries}
                  resolutions={resolutions}
                  countdownLabel={cd}
                  liveWindowId={liveStartMin}
                  onShare={openShare}
                  onStartPredicting={() => setMobileTab("predict")}
                  bare
                />
              </div>
            )}
          </div>
        ) : (
          /* ---- Desktop ---- */
          <>
            <div className={styles.leftCol} ref={leftColRef}>
              <section className={styles.chartCard}>
                <div className={styles.chartHeader}>
                  <div className={styles.filters}>
                    {assetDropdown}
                    {timeframeDropdown}
                    <SegmentedControl
                      options={COMPLEXITY}
                      value={complexity}
                      onChange={changeComplexity}
                      width={201}
                    />
                  </div>
                  <ShareEventMenu buttonClassName={styles.shareBtn} />
                </div>

                <div className={styles.priceHeader}>
                  <p className={styles.countdown}>
                    Next window closes in <span className={styles.countdownTime}>{cd}</span>
                  </p>
                  {/* Price + delta only make sense for a single asset; hide the
                      whole block in multi. */}
                  {activeAssetIds.length === 1 && (
                    <div className={styles.priceBlock}>
                      <p className={styles.price}>
                        <RollingNumber value={money2(livePrice)} />
                      </p>
                      <div className={`${styles.change} ${up ? styles.changeUp : styles.changeDown}`}>
                        <ChangeTriangle down={!up} />
                        <span>{Math.abs(changePct).toFixed(2)}%</span>
                      </div>
                    </div>
                  )}
                </div>

                {complexity === "advanced" ? (
                  <AdvancedChart
                    key={`adv-${timeframe}`}
                    activeAssetIds={activeAssetIds}
                    windowMs={intervalMin * 60000}
                    onClock={handleClock}
                    width={plotW + AXIS_W}
                    height={400}
                    windows={chartWindows}
                    onPredict={handlePredict}
                    selectedWindows={selectedWindows}
                    focusedOffset={focusedOffset}
                    onHoverWindow={setHoveredWindow}
                    panCols={panCols}
                    onPan={onPan}
                    onZoomOut={toggleComplexity}
                  />
                ) : zoomed ? (
                  <ZoomedChart
                    key={`zoom-${timeframe}`}
                    activeAssetIds={activeAssetIds}
                    engine={engine}
                    onClock={handleClock}
                    width={plotW + AXIS_W}
                    height={360}
                    panesLeft={2}
                    panesRight={2}
                    panCols={panCols}
                    onZoomOut={toggleZoom}
                    hoverAsset={hoverAsset}
                    onHoverAsset={setHoverAsset}
                  />
                ) : (
                <div className={styles.chartBody}>
                  <div className={styles.timeLabels} style={{ width: `${plotW}px` }}>
                    {chartWindows.map((w) => {
                      const center = (LIVE_COL + w.off + 0.5 + panCols) * colW;
                      // only label columns whose center is inside the plot
                      if (center < 8 || center > plotW - 8) return null;
                      return (
                        <div
                          key={w.key}
                          className={`${styles.timeLabel} ${w.dir === "live" ? styles.timeLabelLive : ""} ${
                            w.dir === "next" ? styles.timeLabelNext : ""
                          }`}
                          style={{ left: `${center}px` }}
                        >
                          {w.arrow && (
                            <span className={styles.timeArrow}>
                              <TimeTriangle down={w.arrow === "down"} />
                            </span>
                          )}
                          {w.dir === "live" && <span className={styles.liveDot} />}
                          <span>{w.label}</span>
                        </div>
                      );
                    })}
                  </div>

                  <div className={styles.plotRow}>
                    <MarketChart
                      key={`chart-d-${timeframe}`}
                      activeAssetIds={activeAssetIds}
                      engine={engine}
                      windowMs={intervalMin * 60000}
                      onClock={handleClock}
                      onPredict={handlePredict}
                      width={plotW}
                      height={360}
                      panesLeft={2}
                      panesRight={2}
                      selectedWindows={selectedWindows}
                      panCols={panCols}
                      onPan={onPan}
                      focusedOffset={focusedOffset}
                      hoverAsset={hoverAsset}
                      onHoverAsset={setHoverAsset}
                      onHoverWindow={setHoveredWindow}
                      onZoom={toggleZoom}
                      onOpenPlayer={openPlayer}
                      flash={flash}
                      nudge={nudge}
                    />
                    <div className={styles.yAxis}>
                      {yLabels.map((p, i) => (
                        <p key={i} className={styles.yAxisLabel}>
                          {p}
                        </p>
                      ))}
                    </div>
                  </div>
                </div>
                )}
              </section>

              <div className={styles.bottomRow}>
                <div className={styles.statsRow}>
                  {/* Historical aggregate (Figma = 80%), not the live correlation. */}
                  <CoMovementCard value={80} stacked={submittedEntries.length > 0} />
                  {submittedEntries.length > 0 && (
                    <EntriesList
                      entries={submittedEntries}
                      resolutions={resolutions}
                      liveWindowId={liveStartMin}
                      title="My entries"
                      badgeCount={inPlayCount}
                      onShare={openShare}
                    />
                  )}
                </div>
                <ChatPanel myEntryChip={myEntryChip} />
              </div>
            </div>

            <BetSlip
              legs={marketLegs}
              assetIds={marketAssetIds}
              intervalMin={intervalMin}
              liveWindowId={liveStartMin}
              stake={stake}
              useBonus={useBonus}
              onToggle={toggleLeg}
              onClearWindow={clearWindow}
              onClearAll={clearAll}
              onAddWindow={addWindow}
              onStakeChange={setStake}
              onAddStake={addStake}
              onToggleBonus={toggleBonus}
              placedAtMin={nowMin}
              onSubmit={handleSubmit}
              onNudgeChart={nudgeChart}
            />
          </>
        )}
      </main>

      {/* ---- Mobile slip bar + parlay sheet ---- */}
      {/* Slip bar belongs to the Predict context — hide it on Chat/Activity so it
          never crowds the message composer. */}
      {isMobile && (
        <>
          {mobileTab === "predict" && (
            <MobileSlipBar
              multiplier={slip.multiplier}
              windowCount={slip.pickedWindowIds.length}
              stake={stake}
              hasLegs={slip.hasLegs}
              onOpen={() => setSheetOpen(true)}
            />
          )}
          <ParlaySheet
            open={sheetOpen}
            onClose={() => setSheetOpen(false)}
            legs={marketLegs}
            assetIds={marketAssetIds}
            intervalMin={intervalMin}
            liveWindowId={liveStartMin}
            stake={stake}
            useBonus={useBonus}
            countdownLabel={cd}
            onToggle={toggleLeg}
            onClearAll={clearAll}
            onClearWindow={clearWindow}
            onAddWindow={addWindowSelect}
            onAddStake={addStake}
            onStakeChange={setStake}
            onToggleBonus={toggleBonus}
            placedAtMin={nowMin}
            onSubmit={handleSubmit}
          />
        </>
      )}

      <ShareModal
        open={shareOpen}
        entry={shareEntry}
        isMobile={isMobile}
        onClose={() => setShareOpen(false)}
      />
      <UserParlayModal
        open={playerOpen}
        player={playerEntry}
        isMobile={isMobile}
        onClose={() => setPlayerOpen(false)}
      />
    </div>
  );
}
