import { useEffect, useRef, useState } from "react";
import styles from "./ParlaySheet.module.css";
import Sheet from "./Sheet.jsx";
import WindowSummary from "./WindowSummary.jsx";
import EntryConfirmation from "./EntryConfirmation.jsx";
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
import iconGear from "../assets/icons/GearSix.svg";
import iconCoins from "../assets/icons/CoinsBonus.svg";
import iconPlus from "../assets/icons/Plus.svg";
import assetUrl from "../utils/assetUrl.js";

// Two-step removal education: auto-peek the first card's delete action during a
// user's first few sessions. Counted once per page load (module flag), stored
// across visits in localStorage.
const HINT_KEY = "mkts-swipe-hint-sessions";
const HINT_MAX_SESSIONS = 2;
let hintCountedThisLoad = false;
function takeSwipeHint() {
  try {
    const seen = parseInt(localStorage.getItem(HINT_KEY) || "0", 10) || 0;
    if (seen >= HINT_MAX_SESSIONS) return false;
    if (!hintCountedThisLoad) {
      hintCountedThisLoad = true;
      localStorage.setItem(HINT_KEY, String(seen + 1));
    }
    return true;
  } catch {
    return false;
  }
}
const HINT_DELAY_MS = 700; // let the sheet finish sliding up first
const HINT_PLAY_MS = 2600; // matches WindowSummary's hintPeek keyframes

/**
 * Mobile parlay sheet — review + stake + submit (picks are made in the inline
 * panel). Window summary cards, payout, quick-adds, stake, bonus, Submit→success.
 */
export default function ParlaySheet({
  open,
  onClose,
  legs,
  intervalMin,
  liveWindowId,
  stake,
  useBonus,
  countdownLabel,
  onToggle,
  onClearAll,
  onClearWindow,
  onAddWindow,
  onAddStake,
  onStakeChange,
  onToggleBonus,
  placedAtMin,
  onSubmit,
  embedded = false,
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
  // Only windows that actually have picks (no empty "No picks yet" cards).
  const pickedWindowIds = windowIds.filter((wid) => Object.keys(legs[wid]).length > 0);

  // Which window card has its delete action revealed (two-step swipe/tap). Only
  // one open at a time — revealing one closes any other.
  const [openWid, setOpenWid] = useState(null);

  // Education peek on the first card, once per page load, first few sessions.
  const [hintWid, setHintWid] = useState(null);
  const hintPlayedRef = useRef(false);
  const firstWid = pickedWindowIds[0];
  useEffect(() => {
    if (!open || hintPlayedRef.current || firstWid == null) return undefined;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    if (!takeSwipeHint()) return undefined;
    hintPlayedRef.current = true;
    const start = setTimeout(() => setHintWid(firstWid), HINT_DELAY_MS);
    const stop = setTimeout(() => setHintWid(null), HINT_DELAY_MS + HINT_PLAY_MS);
    return () => {
      clearTimeout(start);
      clearTimeout(stop);
    };
  }, [open, firstWid]);

  const handleSubmit = () => {
    if (!canSubmit) return;
    submit(buildEntrySnapshot(legs, stake, useBonus, intervalMin, placedAtMin));
  };
  const handleDone = () => {
    reset();
    onClearAll();
    onClose();
  };
  return (
    <Sheet open={open} onClose={onClose} ariaLabel="Your combo" embedded={embedded}>
      {reviewEntry || (phase === "done" && entry) ? (
        <EntryConfirmation entry={reviewEntry || entry} onDone={handleDone} />
      ) : (
        <>
          <div className={styles.header}>
            <p className={styles.title}>
              {pickedWindowIds.length} window{pickedWindowIds.length === 1 ? "" : "s"}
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
          </div>

          <div className={`${styles.scrollArea} ${submitting ? styles.busy : ""}`}>
            {pickedWindowIds.length === 0 ? (
              <p className={styles.empty}>No predictions yet. Pick a direction on the chart.</p>
            ) : (
              <div className={styles.cards}>
                {pickedWindowIds.map((wid) => (
                  <WindowSummary
                    key={wid}
                    title={fmtRange(Number(wid), Number(wid) + intervalMin)}
                    isLive={Number(wid) === liveWindowId}
                    closesLabel={
                      Number(wid) === liveWindowId && countdownLabel
                        ? `closes ${countdownLabel}`
                        : null
                    }
                    selections={legs[wid]}
                    onRemove={() => {
                      onClearWindow(Number(wid));
                      setOpenWid(null);
                    }}
                    hint={hintWid === wid}
                    open={openWid === wid}
                    onOpen={() => setOpenWid(wid)}
                    onClose={() => setOpenWid(null)}
                    disabled={reviewLocked}
                  />
                ))}
              </div>
            )}

            {/* Capped at 3 windows — same rule as the desktop slip. */}
            {windowIds.length < 3 && (
              <button type="button" className={styles.addLegs} onClick={onAddWindow} disabled={reviewLocked}>
                <img className={styles.addLegsIcon} src={assetUrl(iconPlus)} alt="" />
                <span>Add more selections</span>
              </button>
            )}
            {reviewNotice}
          </div>

          <div className={`${styles.footer} ${submitting ? styles.footerBusy : ""}`}>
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
          </div>
        </>
      )}
    </Sheet>
  );
}
