import { useLayoutEffect, useRef } from "react";
import styles from "./SegmentedControl.module.css";

/**
 * Pill segmented control (Figma Tab Switcher: 40px, pill radius, 4px pad/gap).
 * One state owner: the active value drives the filled segment, aria-selected,
 * and tabindex together. Arrow keys move between options. `width` is optional.
 * A single indicator slides between segments when the selection changes.
 *
 * options: [{ value, label }], value, onChange.
 */
export default function SegmentedControl({ options, value, onChange, width, fullWidth }) {
  const ref = useRef(null);
  const sliderRef = useRef(null);
  const activeIndex = Math.max(0, options.findIndex((o) => o.value === value));

  // Position the sliding indicator over the active segment (measured so it
  // accounts for padding/gaps and variable-width labels).
  useLayoutEffect(() => {
    const group = ref.current;
    const slider = sliderRef.current;
    if (!group || !slider) return;
    const move = () => {
      const tab = group.querySelectorAll('[role="tab"]')[activeIndex];
      if (!tab) return;
      slider.style.width = `${tab.offsetWidth}px`;
      slider.style.transform = `translateX(${tab.offsetLeft}px)`;
    };
    move();
    const ro = new ResizeObserver(move);
    ro.observe(group);
    return () => ro.disconnect();
  }, [activeIndex, options.length, width, fullWidth]);

  const onKeyDown = (e) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const idx = options.findIndex((o) => o.value === value);
    const next = e.key === "ArrowRight" ? idx + 1 : idx - 1;
    const wrapped = (next + options.length) % options.length;
    onChange(options[wrapped].value);
  };

  return (
    <div
      ref={ref}
      className={styles.group}
      role="tablist"
      onKeyDown={onKeyDown}
      style={fullWidth ? { width: "100%" } : width ? { width: `${width}px` } : undefined}
    >
      <span ref={sliderRef} className={styles.slider} aria-hidden="true" />
      {options.map((o) => {
        const selected = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            role="tab"
            aria-selected={selected}
            tabIndex={selected ? 0 : -1}
            className={`${styles.tab} ${selected ? styles.tabActive : ""}`}
            onClick={() => onChange(o.value)}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}
