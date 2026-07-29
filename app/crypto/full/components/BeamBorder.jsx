import styles from "./BeamBorder.module.css";

/* Animated frame border (ported from the CryptoChart prototype): a static dark
   ring plus a bright glint that travels the rounded-rect path via stroke
   dashoffset — uniform arc-length motion (pathLength=1000 normalizes the dash
   units), so it stays smooth around the corners. The glint is many nested dashes
   at low opacity centered on the same moving point: short bright dashes at the
   center, longer faint ones to either side, compositing into one continuous
   streak that fades symmetrically. Each dash is delayed by half its length so it
   stays centered on the comet (BEAM_DURATION_MS must match the CSS duration).
   viewBox is sized to the actual box so the corner radius isn't distorted. */
const BEAM_SEGMENTS = 32;
const BEAM_LEN_MIN = 4; // bright core length (of pathLength 1000)
const BEAM_LEN_MAX = 230; // full glint length -> longer = longer fade
const BEAM_SEG_OPACITY = 0.05;
const BEAM_DURATION_MS = 16000;

export default function BeamBorder({ width = 127, height = 376, rx = 16 }) {
  const rect = { x: 0.75, y: 0.75, width: width - 1.5, height: height - 1.5, rx };
  return (
    <svg
      className={styles.beam}
      viewBox={`0 0 ${width} ${height}`}
      fill="none"
      aria-hidden="true"
      preserveAspectRatio="none"
    >
      <rect {...rect} stroke="rgba(255,255,255,0.06)" strokeWidth="1.5" />
      {Array.from({ length: BEAM_SEGMENTS }, (_, i) => {
        const len = BEAM_LEN_MIN + (BEAM_LEN_MAX - BEAM_LEN_MIN) * (i / (BEAM_SEGMENTS - 1));
        // Delay by half the dash length so each dash stays centered on the comet.
        const delayMs = (len * BEAM_DURATION_MS) / 2000;
        return (
          <rect
            key={i}
            {...rect}
            className={styles.beamSeg}
            pathLength="1000"
            stroke="#ffffff"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeOpacity={BEAM_SEG_OPACITY}
            strokeDasharray={`${len.toFixed(1)} ${(1000 - len).toFixed(1)}`}
            style={{ animationDelay: `${delayMs.toFixed(0)}ms` }}
          />
        );
      })}
    </svg>
  );
}
