import { useEffect } from "react";
import styles from "./Toast.module.css";

/**
 * Lightweight transient toast. Render with a `message` (or null/"" to hide);
 * calls `onDone` after the dwell so the parent can clear the message.
 */
export default function Toast({ message, onDone, duration = 2400 }) {
  useEffect(() => {
    if (!message) return;
    const t = setTimeout(() => onDone && onDone(), duration);
    return () => clearTimeout(t);
  }, [message, duration, onDone]);

  if (!message) return null;
  return (
    <div className={styles.toast} role="status" aria-live="polite">
      {message}
    </div>
  );
}
