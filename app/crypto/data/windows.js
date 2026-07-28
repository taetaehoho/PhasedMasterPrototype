// Time-window helpers shared by the chart labels and the bet slip.
// Windows are identified by their start minute (since midnight), so ids stay
// stable as the clock advances and labels reformat.

export function fmtTime(min) {
  const h24 = ((Math.floor(min / 60) % 24) + 24) % 24;
  const m = ((min % 60) + 60) % 60;
  const h = h24 % 12 === 0 ? 12 : h24 % 12;
  return m === 0 ? `${h}` : `${h}:${String(m).padStart(2, "0")}`;
}

export const meridiem = (min) =>
  (((Math.floor(min / 60) % 24) + 24) % 24) < 12 ? "am" : "pm";

export const fmtRange = (start, end) =>
  `${fmtTime(start)}–${fmtTime(end)}${meridiem(end)}`;

/* "5 minutes" -> 5, "15 minutes" -> 15, "1 hour" -> 60 */
export function timeframeMinutes(tf) {
  const n = parseInt(tf, 10) || 5;
  return /hour/i.test(tf) ? n * 60 : n;
}

/* The next N enterable windows (after the live window), as {id, start, label}. */
export function buildUpcomingWindows(liveStartMin, intervalMin, count = 4) {
  return Array.from({ length: count }, (_, i) => {
    const start = liveStartMin + (i + 1) * intervalMin;
    return { id: start, start, end: start + intervalMin, label: fmtRange(start, start + intervalMin) };
  });
}

/* Chart columns around the live start, by offset (0 = live). Defaults to the
   visible 3 history + live + 2 upcoming, but a wider range can be generated so
   the chart can scroll into more past/future. Each entry carries its `off`. */
export function buildChartWindows(liveStartMin, intervalMin, fromOff = -3, toOff = 2) {
  const out = [];
  for (let off = fromOff; off <= toOff; off++) {
    const start = liveStartMin + off * intervalMin;
    const range = fmtRange(start, start + intervalMin);
    const dir = off < 0 ? "past" : off === 0 ? "live" : "next";
    out.push({
      key: start,
      off,
      dir,
      label: dir === "live" ? `Live ${range}` : range,
      // deterministic up/down outcome marker for past windows
      arrow: dir === "past" ? (Math.abs(off) % 2 === 0 ? "up" : "down") : null,
    });
  }
  return out;
}
