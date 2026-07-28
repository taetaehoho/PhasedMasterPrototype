import styles from "./MentionsRail.module.css";
import MentionCard from "./MentionCard.jsx";
import { MENTIONS } from "../data/markets.js";

export default function MentionsRail({ onOpen }) {
  return (
    <section className={styles.rail} aria-label="Featured mention markets">
      <div className={styles.head}>
        <h2 className={styles.title}>Featured mention markets</h2>
        <p className={styles.subtitle}>Pick the words you think they’ll say.</p>
      </div>
      <div className={styles.cards}>
        {MENTIONS.map((m) => (
          <MentionCard key={m.id} mention={m} onOpen={onOpen} />
        ))}
      </div>
    </section>
  );
}
