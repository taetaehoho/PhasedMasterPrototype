import { useCallback, useEffect, useRef } from "react";

const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);

const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

/**
 * Drives a numeric value from `from` to `to` over `duration` ms (easeOutCubic),
 * calling `onFrame(value)` each animation frame. Used for the chart "Recenter"
 * glide, where `onFrame` is the pan setter so the canvas and the DOM overlays
 * (which both read the same pan value) move together.
 *
 * Returns { start, cancel }. Re-starting cancels any in-flight tween; the tween
 * is also cancelled on unmount. Honors prefers-reduced-motion by jumping
 * straight to `to`.
 */
export default function useTween(duration = 380) {
  const rafRef = useRef(0);

  const cancel = useCallback(() => cancelAnimationFrame(rafRef.current), []);

  const start = useCallback(
    (from, to, onFrame) => {
      cancelAnimationFrame(rafRef.current);
      if (prefersReducedMotion()) {
        onFrame(to);
        return;
      }
      let startTs = null;
      const step = (ts) => {
        if (startTs == null) startTs = ts;
        const t = Math.min(1, (ts - startTs) / duration);
        onFrame(from + (to - from) * easeOutCubic(t));
        if (t < 1) rafRef.current = requestAnimationFrame(step);
      };
      rafRef.current = requestAnimationFrame(step);
    },
    [duration]
  );

  useEffect(() => cancel, [cancel]);

  return { start, cancel };
}
