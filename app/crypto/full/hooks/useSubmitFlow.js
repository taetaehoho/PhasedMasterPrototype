import { useCallback, useEffect, useRef, useState } from "react";

// Submission sequencing shared by the desktop rail and the mobile parlay sheet:
// idle → submitting (a short spinner dwell) → done, holding a frozen entry
// snapshot for the confirmation + share card. `reset()` returns to idle.
const SUBMIT_MS = 1000; // spinner dwell before the confirmation

export default function useSubmitFlow(onSubmitted) {
  const [phase, setPhase] = useState("idle"); // "idle" | "submitting" | "done"
  const [entry, setEntry] = useState(null);
  const timer = useRef(null);
  const onSubmittedRef = useRef(onSubmitted);
  onSubmittedRef.current = onSubmitted;

  useEffect(() => () => clearTimeout(timer.current), []);

  const submit = useCallback((snapshot) => {
    if (!snapshot) return;
    setEntry(snapshot);
    setPhase("submitting");
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      setPhase("done");
      onSubmittedRef.current && onSubmittedRef.current(snapshot);
    }, SUBMIT_MS);
  }, []);

  const reset = useCallback(() => {
    clearTimeout(timer.current);
    setPhase("idle");
    setEntry(null);
  }, []);

  return { phase, entry, submit, reset };
}
