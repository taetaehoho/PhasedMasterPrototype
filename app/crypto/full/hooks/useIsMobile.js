import { useEffect, useState } from "react";

/** True when the viewport is phone/tablet-width (≤959px). Matches the slip→sheet breakpoint. */
export default function useIsMobile(query = "(max-width: 959px)") {
  const get = () =>
    typeof window !== "undefined" && window.matchMedia
      ? window.matchMedia(query).matches
      : false;

  const [isMobile, setIsMobile] = useState(get);

  useEffect(() => {
    const mql = window.matchMedia(query);
    const onChange = () => setIsMobile(mql.matches);
    onChange();
    mql.addEventListener("change", onChange);
    return () => mql.removeEventListener("change", onChange);
  }, [query]);

  return isMobile;
}
