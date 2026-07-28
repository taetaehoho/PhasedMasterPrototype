import styles from "./MentionsRail.module.css";
import MentionCard from "./MentionCard.jsx";
import useIsMobile from "../hooks/useIsMobile.js";
import { MENTIONS } from "../data/markets.js";

export default function MentionsRail({ onOpen }) {
  const isMobile = useIsMobile("(max-width: 900px)");
  return (
    <section className={styles.rail} aria-label="Featured mention markets">
      <div className={styles.head}>
        <h2 className={styles.title}>Featured mention markets</h2>
        <p className={styles.subtitle}>
          {isMobile
            ? "Predict all the words that will be said by the speaker."
            : "Predict what will and won't be said."}
        </p>
      </div>
      <div className={styles.cards}>
        {MENTIONS.map((m) => (
          <MentionCard key={m.id} mention={m} onOpen={onOpen} />
        ))}
      </div>
    </section>
  );
}
