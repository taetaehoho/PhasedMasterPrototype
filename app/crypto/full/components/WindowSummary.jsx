import { useRef, useState } from "react";
import styles from "./WindowSummary.module.css";
import { ASSETS } from "../data/assets.js";
import IconAsset from "./IconAsset.jsx";

const REVEAL = 76; // px the card slides to reveal the delete action
const SLIDE_MS = 280; // card slides out…
const COLLAPSE_MS = 220; // …then its slot collapses so the list closes smoothly

/**
 * Read-only window card for the mobile parlay sheet: one row — countdown +
 * range on the right, compact BTC▲ ETH▼ SOL▲ chips on the left.
 *
 * Two-step delete (Figma 4331:47703): tap (or swipe) the card to REVEAL the
 * trash action — it doesn't delete yet; a second tap on the trash confirms and
 * slides the row away. Open state is controlled by the parent (`open`) so
 * revealing one card closes any other, and tapping the card body / another card
 * cancels (`onClose`).
 *
 * `hint` auto-peeks the delete action a couple of times (first-sessions
 * education, driven by the parent); any touch on the card cancels it.
 *
 *   title, closesLabel?, selections, isLive?, onRemove?(), hint?,
 *   open?, onOpen?(), onClose?()
 */
export default function WindowSummary({
  title,
  closesLabel,
  selections,
  isLive,
  onRemove,
  hint,
  open = false,
  onOpen,
  onClose,
  disabled = false,
}) {
  const picked = ASSETS.filter((a) => selections[a.id]);
  const [dragX, setDragX] = useState(null); // px during an active drag, else null
  const [dragging, setDragging] = useState(false);
  const [phase, setPhase] = useState(null); // null | "out" | "collapse"
  const [hintCancelled, setHintCancelled] = useState(false);
  const hintOn = hint && !hintCancelled && !phase && !open;
  const drag = useRef({ startX: 0, startY: 0, base: 0, x: 0, active: false, horiz: false, moved: false });
  const wrapRef = useRef(null);

  // Resting position is driven by the parent-controlled `open` (or the hint
  // peek); a live drag transiently overrides it.
  const restOffset = open || hintOn ? -REVEAL : 0;
  const offset = dragging && dragX != null ? dragX : restOffset;

  // Slide the card out, collapse its slot, then remove it (trash confirm).
  const remove = () => {
    if (phase) return;
    setPhase("out");
    setTimeout(() => {
      const el = wrapRef.current;
      if (el) {
        el.style.maxHeight = `${el.offsetHeight}px`; // freeze, then transition to 0
        // force a reflow so the collapse transition starts from the frozen height
        void el.offsetHeight;
      }
      setPhase("collapse");
      setTimeout(() => onRemove(), COLLAPSE_MS);
    }, SLIDE_MS);
  };
  // Tap the card body: reveal the trash if closed, cancel if already open.
  const onCardClick = () => {
    if (disabled) return;
    if (drag.current.moved) return; // ignore a click synthesized from a swipe
    if (open) onClose?.();
    else onOpen?.();
  };

  const onTouchStart = (e) => {
    if (disabled) return;
    setHintCancelled(true); // the user is interacting — stop the education peek
    const base = open ? -REVEAL : 0;
    drag.current = {
      startX: e.touches[0].clientX,
      startY: e.touches[0].clientY,
      base,
      x: base,
      active: true,
      horiz: false,
      moved: false,
    };
    setDragging(true);
    setDragX(base);
  };
  const onTouchMove = (e) => {
    if (!drag.current.active) return;
    const dx = e.touches[0].clientX - drag.current.startX;
    const dy = e.touches[0].clientY - drag.current.startY;
    if (!drag.current.horiz) {
      if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 6) drag.current.horiz = true;
      else return; // let vertical scroll happen
    }
    drag.current.moved = true;
    const nx = Math.max(-REVEAL, Math.min(0, drag.current.base + dx));
    drag.current.x = nx;
    setDragX(nx);
  };
  const onTouchEnd = () => {
    if (!drag.current.active) return;
    drag.current.active = false;
    setDragging(false);
    setDragX(null);
    // Released past halfway → reveal (open); otherwise cancel (close).
    if (drag.current.x < -REVEAL / 2) onOpen?.();
    else onClose?.();
  };

  const cardStyle = phase
    ? {
        transform: "translateX(-104%)",
        opacity: 0,
        transition: `transform ${SLIDE_MS / 1000}s ease, opacity ${SLIDE_MS / 1000}s ease`,
      }
    : { transform: `translateX(${offset}px)`, transition: dragging ? "none" : "transform 0.22s ease" };

  const card = (
    <div
      className={`${styles.card} ${hintOn ? styles.hintCard : ""}`}
      style={onRemove ? cardStyle : undefined}
      role={onRemove && !disabled ? "button" : undefined}
      onClick={onRemove && !disabled ? onCardClick : undefined}
      onTouchStart={onRemove && !disabled ? onTouchStart : undefined}
      onTouchMove={onRemove && !disabled ? onTouchMove : undefined}
      onTouchEnd={onRemove && !disabled ? onTouchEnd : undefined}
    >
      {/* chips left, time range right (Figma 4331:47601) */}
      <div className={styles.chips}>
        {picked.length === 0 ? (
          <span className={styles.emptyChip}>No picks yet</span>
        ) : (
          picked.map((a) => {
            const dir = selections[a.id];
            return (
              <span
                key={a.id}
                className={`${styles.chip} ${dir === "up" ? styles.chipUp : styles.chipDown}`}
              >
                {a.symbol} {dir === "up" ? "▲" : "▼"}
              </span>
            );
          })
        )}
      </div>
      {/* countdown sits left of the time window */}
      <div className={styles.head}>
        {closesLabel && <span className={styles.closes}>{closesLabel}</span>}
        <span className={styles.title}>
          {isLive && <span className={styles.liveDot} aria-hidden="true" />}
          {title}
        </span>
      </div>
    </div>
  );

  if (!onRemove || disabled) return card;

  return (
    <div
      ref={wrapRef}
      className={`${styles.swipeWrap} ${phase === "collapse" ? styles.collapsing : ""}`}
      style={phase === "collapse" ? { maxHeight: 0, marginBottom: 0 } : undefined}
    >
      <button
        type="button"
        className={`${styles.deleteAction} ${hintOn ? styles.hintTrash : ""}`}
        /* hidden at rest so it can't peek through the card's rounded corners */
        style={{ opacity: offset < 0 || dragging || phase ? 1 : 0 }}
        aria-label="Remove window"
        onClick={remove}
        tabIndex={offset < 0 ? 0 : -1}
      >
        <IconAsset name="Trash" size={20} />
      </button>
      {card}
    </div>
  );
}
