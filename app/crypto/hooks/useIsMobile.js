import { useEffect, useState } from "react";

/** True when the viewport is phone/tablet-width (≤959px). Matches the slip→sheet breakpoint. */
export default function useIsMobile(query = "(max-width: 959px)") {
  // Keep the server render and the browser's first render identical. The
  // actual viewport is applied immediately after hydration.
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const mql = window.matchMedia(query);
    const onChange = () => setIsMobile(mql.matches);
    onChange();
    mql.addEventListener("change", onChange);
    return () => mql.removeEventListener("change", onChange);
  }, [query]);

  return isMobile;
}
