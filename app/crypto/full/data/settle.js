// Settlement for placed entries. The app records each window's open/close
// prices from the 1s clock ticks (windowLedger in App); this pure resolver
// derives per-window / per-leg results and the entry's overall status.
//
//   window state: "upcoming" | "live" | "settling" | "resolved" | "unknown"
//   entry status: "in play" | "settling" | "won" | "lost"
//
// A parlay is lost the moment any leg resolves wrong, but later windows keep
// resolving (you still see how the rest of your picks did). Each closed window
// sits in "settling" for a short simulated-oracle delay before its legs flip
// to correct/wrong.

export const SETTLE_MS = 3000;

/**
 * entry: buildEntrySnapshot shape ({ intervalMin, windows: [{startMin, picks}] })
 * ledger: { [startMin]: { open: {btc,eth,sol}, close?: {...}, closedAtWall?: number } }
 * liveStartMin: current live window start minute (market clock)
 * countdownSecs: secs until the live window closes
 * nowWall: Date.now() (injectable for tests)
 */
export function resolveEntry(entry, ledger, liveStartMin, countdownSecs, nowWall = Date.now()) {
  const interval = entry.intervalMin || 5;
  let died = false;
  let legsCorrect = 0;
  let legsTotal = 0;

  const windows = entry.windows.map((w) => {
    const rec = ledger[w.startMin];
    const legs = {}; // assetId -> "pending" | "correct" | "wrong"
    let state;

    if (w.startMin > liveStartMin) {
      state = "upcoming";
    } else if (w.startMin === liveStartMin) {
      state = "live";
    } else if (!rec || !rec.close || nowWall - (rec.closedAtWall || 0) < SETTLE_MS) {
      // closed, but the oracle hasn't reported yet (or no ledger data — e.g.
      // the window closed before the app started tracking)
      state = rec && rec.close ? "settling" : "unknown";
    } else {
      state = "resolved";
    }

    for (const [assetId, pick] of Object.entries(w.picks)) {
      legsTotal += 1;
      if (state === "resolved") {
        const dir = rec.close[assetId] >= rec.open[assetId] ? "up" : "down";
        const ok = dir === pick;
        legs[assetId] = ok ? "correct" : "wrong";
        if (ok) legsCorrect += 1;
        else died = true;
      } else {
        legs[assetId] = "pending";
      }
    }

    return { startMin: w.startMin, state, legs };
  });

  // overall status
  let status;
  if (died) {
    status = "lost";
  } else if (windows.every((w) => w.state === "resolved")) {
    status = "won";
  } else if (windows.every((w) => w.state === "resolved" || w.state === "settling")) {
    status = "settling";
  } else {
    status = "in play";
  }

  // per-entry countdown: seconds until the entry's next open window closes
  let nextCloseSecs = null;
  if (status === "in play") {
    const next = windows.find((w) => w.state === "live" || w.state === "upcoming");
    if (next) {
      const off = Math.round((next.startMin - liveStartMin) / interval);
      nextCloseSecs = countdownSecs + off * interval * 60;
    }
  }

  return { status, windows, legsCorrect, legsTotal, nextCloseSecs };
}

export const fmtSecs = (s) =>
  `${Math.floor(Math.max(0, s) / 60)}:${String(Math.max(0, s) % 60).padStart(2, "0")}`;
