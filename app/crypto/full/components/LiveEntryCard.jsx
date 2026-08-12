import styles from "./LiveEntryCard.module.css";
import { ASSETS } from "../data/assets.js";
import { money, fmtMult } from "../data/slipMath.js";
import { fmtTime, meridiem } from "../data/windows.js";
import iconBonus from "../assets/icons/CoinsBonus.svg";
import assetUrl from "../utils/assetUrl.js";
import IconAsset from "./IconAsset.jsx";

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

  /* The result tag leads the head, as it does on the Sports, Mentions, and
     Culture entry cards, so every My entries surface states its outcome down
     the same edge. */
  const pill =
    status === "won" ? (
      <span className={`${styles.pill} ${styles.pillWon}`}>Win</span>
    ) : status === "lost" ? (
      <span className={`${styles.pill} ${styles.pillLost}`}>Lost</span>
    ) : status === "settling" ? (
      <span className={`${styles.pill} ${styles.pillSettling}`}>Settling…</span>
    ) : null;

  return (
    <article
      className={`${styles.card} ${flat ? styles.flat : ""} ${share ? styles.tappable : ""}`}
      data-entry-card
      data-entry-domain="crypto"
      data-entry-state={status}
      data-entry-financial-mode={status === "won" ? "settled" : status === "lost" ? "zero" : "potential"}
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
          {pill}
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

        {/* top-right: multiplier, then the payout/stake line. The outcome tag
            lives on the left of the head with the identity. */}
        <div className={styles.stats}>
          {status === "won" ? (
            <span className={styles.statLine}>
              <span className={styles.win}>{money(entry.payout)}</span>
            </span>
          ) : status === "lost" ? (
            <>
              <span className={styles.statLine}>
                <span className={styles.mult}>{multLabel}</span>
              </span>
              <span className={styles.stakeOnly}>{money(entry.stake)}</span>
            </>
          ) : (
            <>
              <span className={styles.statLine}>
                <span className={styles.mult}>{multLabel}</span>
              </span>
              <span className={styles.payout}>
                {entry.useBonus && (
                  <span
                    className={styles.bonusIcon}
                    style={{ WebkitMaskImage: `url(${assetUrl(iconBonus)})`, maskImage: `url(${assetUrl(iconBonus)})` }}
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
            <div key={w.startMin} className={styles.winRow} data-entry-evidence={state}>
              {/* status mark: green ✓ / red ✕ once resolved; else an empty ring
                  (upcoming AND live — the live window also carries the red glint
                  dot beside its range, per Figma 4331:47007) */}
              {state === "resolved" ? (
                winWrong ? (
                  <IconAsset name="XCircle" size={16} className={styles.markLost} />
                ) : (
                  <IconAsset name="CheckCircle" size={16} className={styles.markWon} />
                )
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
