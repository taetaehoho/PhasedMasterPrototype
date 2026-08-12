import styles from "./EntriesList.module.css";
import LiveEntryCard from "./LiveEntryCard.jsx";

/**
 * "My entries" — a scrollable list of placed parlays, latest first. Rendered as a
 * panel to the right of the co-movement card on desktop, and inside the mobile
 * "My entries" tab (pass `bare` there to drop the panel surface).
 *
 * `resolutions` is a parallel array to `entries` (from resolveEntry in App);
 * `badgeCount` renders an inverse count circle next to the title (matches the
 * mobile slip bar's window count).
 *
 *   entries, resolutions?, countdownLabel, liveWindowId?, onShare?, title?,
 *   badgeCount?, bare?, onStartPredicting? (empty-state CTA → Predict surface)
 */
export default function EntriesList({
  entries,
  resolutions = [],
  liveWindowId = null,
  title,
  badgeCount = 0,
  bare = false,
  onShare,
  onStartPredicting,
}) {
  // Pair each entry with its resolution BEFORE reversing so they stay aligned.
  const ordered = entries.map((e, i) => ({ entry: e, resolution: resolutions[i] })).reverse();

  return (
    <section className={`${styles.panel} ${bare ? styles.bare : ""}`} data-entry-domain="crypto">
      {title && (
        <div className={styles.titleRow}>
          <h2 className={styles.title}>{title}</h2>
          {badgeCount > 0 && <span className={styles.countBadge}>{badgeCount}</span>}
        </div>
      )}
      {ordered.length === 0 ? (
        <div className={styles.empty}>
          <p className={styles.emptyTitle}>No entries yet</p>
          <p className={styles.emptyBody}>Place an entry and it will show up here.</p>
          {onStartPredicting && (
            <button type="button" className={styles.emptyCta} onClick={onStartPredicting}>
              Make an entry
            </button>
          )}
        </div>
      ) : (
        <div className={styles.list}>
          {ordered.map(({ entry, resolution }) => (
            <LiveEntryCard
              key={entry.id}
              entry={entry}
              resolution={resolution}
              liveWindowId={liveWindowId}
              flat
              onShare={onShare}
            />
          ))}
          {/* Inline footnote — scrolls with the entries, not pinned. */}
          <p className={styles.footnote}>
            Older entries can be found in <span className={styles.footnoteLink}>your portfolio</span>
          </p>
        </div>
      )}
    </section>
  );
}
