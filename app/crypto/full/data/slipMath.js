// Shared parlay math + formatting for the slip surfaces (desktop rail, mobile
// inline predict panel, and the mobile parlay sheet) so they stay in lockstep.

import { fmtRange } from "./windows.js";

export const PER_LEG_ODDS = 1.5;
export const QUICK_ADDS = [5, 10, 15];
export const BONUS_AVAILABLE = 23;

export const money = (n) =>
  "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const fmtAmt = (n) =>
  Number.isInteger(n) ? String(n) : String(Math.round(n * 100) / 100);
export const fmtMult = (m) => (Number.isInteger(m) ? String(m) : m.toFixed(1)) + "x";

// legs: { [windowId]: { [assetId]: 'up'|'down' } } — a window key may be empty.
export function computeSlip(legs, stake) {
  const windowIds = Object.keys(legs).sort((a, b) => Number(a) - Number(b));
  // Windows that actually hold a pick — an emptied window lingers in `legs` as
  // `{}` but shouldn't count toward the parlay (e.g. the mobile slip-bar count).
  const pickedWindowIds = windowIds.filter((wid) => Object.keys(legs[wid]).length > 0);
  const legCount = windowIds.reduce((n, wid) => n + Object.keys(legs[wid]).length, 0);
  const multiplier = legCount ? Math.pow(PER_LEG_ODDS, legCount) : 0;
  const payout = stake * multiplier;
  return { windowIds, pickedWindowIds, legCount, multiplier, payout, hasLegs: legCount > 0 };
}

let entrySeq = 0;

// Freeze a submitted parlay into an immutable snapshot: it feeds the confirmation
// card, the share card, and the "My entries" view. Only windows that actually
// have picks are included, sorted chronologically. `placedAtMin` is the market
// minute-of-day at submit time (for the "Placed 10:07am" label).
export function buildEntrySnapshot(legs, stake, useBonus, intervalMin, placedAtMin = null) {
  const { windowIds, legCount, multiplier, payout } = computeSlip(legs, stake);
  const windows = windowIds
    .filter((wid) => Object.keys(legs[wid]).length > 0)
    .map((wid) => {
      const startMin = Number(wid);
      return {
        startMin,
        label: fmtRange(startMin, startMin + intervalMin),
        picks: { ...legs[wid] }, // { [assetId]: 'up'|'down' }
      };
    });
  return {
    id: `e${Date.now().toString(36)}-${entrySeq++}`,
    placedAt: Date.now(),
    placedAtMin,
    intervalMin,
    stake,
    useBonus,
    legCount,
    multiplier,
    payout,
    windows,
  };
}
