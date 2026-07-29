import styles from "./LiveEntryCard.module.css";
import { ASSETS } from "../data/assets.js";
import { money, fmtMult } from "../data/slipMath.js";
import { fmtTime, meridiem } from "../data/windows.js";
import iconBonus from "../assets/icons/CoinsBonus.svg";

/* Phosphor CheckCircle / XCircle (regular weight) — the per-window resolution
   marks. Outline rings (green = won, red = lost) so they read as the same
   circle family as the empty upcoming ring; color via currentColor. */
const CheckCircle = () => (
  <svg className={styles.markWon} width="16" height="16" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true">
    <path d="M173.66 98.34a8 8 0 0 1 0 11.32l-56 56a8 8 0 0 1-11.32 0l-24-24a8 8 0 0 1 11.32-11.32L112 148.69l50.34-50.35a8 8 0 0 1 11.32 0ZM232 128A104 104 0 1 1 128 24a104.11 104.11 0 0 1 104 104Zm-16 0a88 88 0 1 0-88 88 88.1 88.1 0 0 0 88-88Z" />
  </svg>
);
const XCircle = () => (
  <svg className={styles.markLost} width="16" height="16" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true">
    <path d="M165.66 101.66 139.31 128l26.35 26.34a8 8 0 0 1-11.32 11.32L128 139.31l-26.34 26.35a8 8 0 0 1-11.32-11.32L114.69 128 88.34 101.66a8 8 0 0 1 11.32-11.32L128 116.69l26.34-26.35a8 8 0 0 1 11.32 11.32ZM232 128A104 104 0 1 1 128 24a104.11 104.11 0 0 1 104 104Zm-16 0a88 88 0 1 0-88 88 88.1 88.1 0 0 0 88-88Z" />
  </svg>
);

/**
 * A placed parlay in "My entries" (desktop panel, mobile tab, Advanced
 * Positions). `resolution` (from resolveEntry) drives the settlement UI:
 * per-window status mark (green ✓ / red ✕ / empty ring for upcoming; a live
 * red dot beside the range), an outcome pill (Settling / Lost / Win) top-right,
 * and the resolved payout state (won → green payout, lost → grey stake).
 */
export default function LiveEntryCard({
  entry,
  resolution = null,
  liveWindowId = null,
  flat = false,
  onShare = null,
}) {
  if (!entry) return null;
  const usedAssets = ASSETS.filter((a) => entry.windows.some((w) => w.picks[a.id]));
  // single-asset entries are titled by the symbol; multi-asset → "Multi combo"
  const title = usedAssets.length === 1 ? usedAssets[0].symbol : "Multi combo";
  const placed =
    entry.placedAtMin != null
      ? `Placed ${fmtTime(entry.placedAtMin)}${meridiem(entry.placedAtMin)}`
      : "Placed";

  const status = resolution?.status ?? "in play";
  // Multiplier is locked at placement; the ≈ only appears when bonus credits
  // were applied (they make the effective payout approximate) — per Figma.
  const multLabel = `${entry.useBonus ? "≈" : ""}${fmtMult(entry.multiplier)}`;
  const resByStart = {};
  (resolution?.windows ?? []).forEach((w) => {
    resByStart[w.startMin] = w;
  });

  const share = onShare ? () => onShare(entry) : undefined;

  return (
    <article
      className={`${styles.card} ${flat ? styles.flat : ""} ${share ? styles.tappable : ""}`}
      role={share ? "button" : undefined}
      tabIndex={share ? 0 : undefined}
      aria-label={share ? "Share this entry" : undefined}
      onClick={share}
      onKeyDown={
        share
          ? (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                share();
              }
            }
          : undefined
      }
    >
      <div className={styles.head}>
        <div className={styles.ident}>
          <span className={styles.coins}>
            {usedAssets.map((a) => (
              <img key={a.id} src={a.icon} alt="" />
            ))}
          </span>
          <span className={styles.copy}>
            <span className={styles.title}>{title}</span>
            <span className={styles.placed}>{placed}</span>
          </span>
        </div>

        {/* top-right: outcome pill + multiplier, then the payout/stake line */}
        <div className={styles.stats}>
          {status === "won" ? (
            <span className={styles.statLine}>
              <span className={`${styles.pill} ${styles.pillWon}`}>Win</span>
              <span className={styles.win}>{money(entry.payout)}</span>
            </span>
          ) : status === "lost" ? (
            <>
              <span className={styles.statLine}>
                <span className={`${styles.pill} ${styles.pillLost}`}>Lost</span>
                <span className={styles.mult}>{multLabel}</span>
              </span>
              <span className={styles.stakeOnly}>{money(entry.stake)}</span>
            </>
          ) : (
            <>
              <span className={styles.statLine}>
                {status === "settling" && (
                  <span className={`${styles.pill} ${styles.pillSettling}`}>Settling…</span>
                )}
                <span className={styles.mult}>{multLabel}</span>
              </span>
              <span className={styles.payout}>
                {entry.useBonus && (
                  <span
                    className={styles.bonusIcon}
                    style={{ WebkitMaskImage: `url(${iconBonus})`, maskImage: `url(${iconBonus})` }}
                    role="img"
                    aria-label="Bonus credits used"
                  />
                )}
                {money(entry.stake)} → <span className={styles.win}>~{money(entry.payout)}</span>
              </span>
            </>
          )}
        </div>
      </div>

      <div className={styles.windows}>
        {entry.windows.map((w) => {
          const res = resByStart[w.startMin];
          let state = res?.state ?? (w.startMin === liveWindowId ? "live" : "upcoming");
          if (state === "upcoming" && liveWindowId != null && w.startMin === liveWindowId) {
            state = "live";
          }
          const winWrong =
            state === "resolved" && Object.values(res?.legs ?? {}).some((l) => l === "wrong");
          const isLive = state === "live";
          return (
            <div key={w.startMin} className={styles.winRow}>
              {/* status mark: green ✓ / red ✕ once resolved; else an empty ring
                  (upcoming AND live — the live window also carries the red glint
                  dot beside its range, per Figma 4331:47007) */}
              {state === "resolved" ? (
                winWrong ? <XCircle /> : <CheckCircle />
              ) : (
                <span
                  className={`${styles.dot} ${state === "settling" ? styles.dotSettling : ""}`}
                  aria-hidden="true"
                />
              )}

              <span className={styles.chips}>
                {ASSETS.filter((a) => w.picks[a.id]).map((a) => {
                  const leg = res?.legs?.[a.id] ?? "pending";
                  return (
                    <span
                      key={a.id}
                      className={`${styles.chip} ${leg === "wrong" ? styles.chipWrong : ""}`}
                    >
                      {a.symbol} {w.picks[a.id] === "up" ? "▲" : "▼"}
                    </span>
                  );
                })}
              </span>

              <span className={`${styles.winLabel} ${isLive ? styles.winLabelLive : ""}`}>
                {state === "settling" && <span className={styles.settlingTag}>Settling</span>}
                {isLive && <span className={styles.liveDot} aria-hidden="true" />}
                {w.label}
              </span>
            </div>
          );
        })}
      </div>
    </article>
  );
}
