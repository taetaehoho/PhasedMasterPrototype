import styles from "./MentionCard.module.css";
import CategoryChip from "./CategoryChip.jsx";
import OptionChip from "./OptionChip.jsx";

export default function MentionCard({ mention, onOpen }) {
  return (
    <article className={styles.card}>
      <div className={styles.top}>
        <img className={styles.image} src={mention.image} alt="" />
        <CategoryChip label={mention.category} />
      </div>
      <div className={styles.body}>
        <h3 className={styles.question}>{mention.question}</h3>
        <p className={styles.time}>{mention.time}</p>
      </div>
      <div className={styles.options}>
        {mention.options.map((o) => (
          <OptionChip
            key={o.label}
            option={o}
            onClick={() => onOpen?.(mention.id)}
          />
        ))}
        <button
          type="button"
          className={styles.more}
          onClick={() => onOpen?.(mention.id)}
        >
          +{mention.extraCount} more
        </button>
      </div>
    </article>
  );
}
