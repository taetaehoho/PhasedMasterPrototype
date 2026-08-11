import styles from "./BetSlip.module.css";
import { fmtRange } from "../data/windows.js";
import {
  computeSlip,
  money,
  fmtAmt,
  fmtMult,
  QUICK_ADDS,
  BONUS_AVAILABLE,
  buildEntrySnapshot,
} from "../data/slipMath.js";
import useSubmitFlow from "../hooks/useSubmitFlow.js";
import WindowGroup from "./WindowGroup.jsx";
import EntryConfirmation from "./EntryConfirmation.jsx";
import iconGear from "../assets/icons/GearSix.svg";
import iconCoins from "../assets/icons/CoinsBonus.svg";
import iconPlus from "../assets/icons/Plus.svg";
import assetUrl from "../utils/assetUrl.js";

/**
 * Bet slip rail. `legs` is { [windowId]: { [assetId]: 'up'|'down' } } — a window
 * key can exist with zero selections (an added-but-empty group). The slip groups
 * by window, toggles Up/Down per asset, computes a parlay multiplier + payout,
 * and handles stake / quick-adds / bonus credits / submit + success.
 */
export default function BetSlip({
  legs,
  assetIds,
  intervalMin,
  liveWindowId,
  stake,
  useBonus,
  onToggle,
  onClearWindow,
  onClearAll,
  onAddWindow,
  onStakeChange,
  onAddStake,
  onToggleBonus,
  placedAtMin,
  onSubmit,
  onNudgeChart,
  reviewNotice = /** @type {import("react").ReactNode} */ (null),
  reviewActionLabel = null,
  reviewActionDisabled = false,
  reviewBusy = false,
  reviewLocked = false,
  reviewEntry = /** @type {any} */ (null),
  bonusAvailable = BONUS_AVAILABLE,
}) {
  const { phase, entry, submit, reset } = useSubmitFlow(onSubmit);
  const { windowIds, multiplier, payout, hasLegs } = computeSlip(legs, stake);
  const canSubmit = hasLegs && stake > 0;
  const submitting = phase === "submitting" || reviewBusy;

  const handleSubmit = () => {
    if (!canSubmit) return;
    submit(buildEntrySnapshot(legs, stake, useBonus, intervalMin, placedAtMin));
  };
  const handleDone = () => {
    reset();
    onClearAll();
  };

  const confirmationEntry = reviewEntry || (phase === "done" ? entry : null);
  if (confirmationEntry) {
    return (
      <aside className={styles.slip}>
        <EntryConfirmation entry={confirmationEntry} onDone={handleDone} />
      </aside>
    );
  }

  return (
    <aside className={`${styles.slip} ${submitting ? styles.slipBusy : ""}`}>
      <header className={styles.header}>
        <p className={styles.title}>
          {windowIds.length} window{windowIds.length === 1 ? "" : "s"}
        </p>
        {hasLegs && (
          <button
            type="button"
            className={styles.clearAll}
            onClick={onClearAll}
            disabled={reviewLocked}
          >
            Clear all
          </button>
        )}
      </header>

      {/* Prediction list scrolls when it exceeds the slip's max height; the
          footer (payout, stake, bonus, CTA) below stays pinned + reachable. */}
      <div className={styles.scrollArea}>
        {windowIds.length === 0 ? (
          <div className={styles.empty}>
            <p className={styles.emptyBody}>
              Tap Up or Down on the live chart, or add a window below, to build your combo.
            </p>
          </div>
        ) : (
          <div className={styles.groups}>
            {windowIds.map((wid) => (
              <WindowGroup
                key={wid}
                title={fmtRange(Number(wid), Number(wid) + intervalMin)}
                isLive={Number(wid) === liveWindowId}
                selections={legs[wid]}
                assetIds={assetIds}
                onToggle={(assetId, dir) => onToggle(Number(wid), assetId, dir)}
                onRemove={() => onClearWindow(Number(wid))}
                disabled={reviewLocked}
              />
            ))}
          </div>
        )}

        {windowIds.length < 3 && (
          <button
            type="button"
            className={styles.addLegs}
            onClick={() => {
              // From an empty slip, also flash the chart's predict zones so the
              // pick-on-chart interaction is discoverable.
              if (windowIds.length === 0 && onNudgeChart) onNudgeChart();
              onAddWindow();
            }}
            disabled={reviewLocked}
          >
            <img className={styles.addLegsIcon} src={assetUrl(iconPlus)} alt="" />
            <span>{windowIds.length === 0 ? "Add a window" : "Add more selections"}</span>
          </button>
        )}

        {reviewNotice}
      </div>

      <div className={styles.footer}>
        <div className={styles.payoutRow}>
          <p className={styles.multiplier}>{hasLegs ? `≈${fmtMult(multiplier)}` : "—"}</p>
          <div className={styles.payout}>
            <p className={styles.payoutText}>
              ${fmtAmt(stake)} pays ~{money(payout)}
            </p>
            <img className={styles.gearIcon} src={assetUrl(iconGear)} alt="" />
          </div>
        </div>

        <div className={styles.stakeRow}>
          <div className={styles.quickAdds}>
            {QUICK_ADDS.map((amt) => (
              <button
                key={amt}
                type="button"
                className={styles.quickAdd}
                onClick={() => onAddStake(amt)}
                disabled={reviewLocked}
              >
                +${amt}
              </button>
            ))}
          </div>
          <div className={styles.stakeField}>
            <span className={styles.stakePrefix}>$</span>
            <input
              className={styles.stakeInput}
              type="text"
              inputMode="numeric"
              value={stake}
              onChange={(e) => {
                const v = parseInt(e.target.value.replace(/[^0-9]/g, ""), 10);
                onStakeChange(Number.isNaN(v) ? 0 : v);
              }}
              aria-label="Stake amount"
              disabled={reviewLocked}
            />
          </div>
        </div>

        {bonusAvailable > 0 && <div className={styles.bonusRow}>
          <div className={styles.bonusLabel}>
            <img className={styles.coinsIcon} src={assetUrl(iconCoins)} alt="" />
            <p className={styles.bonusText}>Use bonus credits • ${bonusAvailable} available</p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={useBonus}
            className={`${styles.switch} ${useBonus ? styles.switchOn : ""}`}
            onClick={onToggleBonus}
            disabled={reviewLocked}
          >
            <span className={styles.switchKnob} />
          </button>
        </div>}

        <div className={styles.submitGroup}>
          <button
            type="button"
            className={`${styles.submit} ${!canSubmit || reviewActionDisabled ? styles.submitDisabled : ""} ${
              submitting ? styles.submitLoading : ""
            }`}
            disabled={!canSubmit || submitting || reviewActionDisabled}
            onClick={handleSubmit}
          >
            {submitting ? (
              <>
                <span className={styles.spinner} aria-hidden="true" />
                {reviewActionLabel || "Submitting"}
              </>
            ) : (
              reviewActionLabel || "Submit entry"
            )}
          </button>
          <p className={styles.caption}>Profit paid out as withdrawable USDC</p>
        </div>
      </div>
    </aside>
  );
}
