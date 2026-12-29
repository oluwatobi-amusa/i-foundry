import { useEffect, useState, type RefObject } from "react";

/** True once the site loader has revealed the page, so intro animations are not played behind it. */
export function useSiteReady(ref: RefObject<HTMLElement | null>) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const loading = ref.current?.closest(".site-loaded-content");
    if (loading?.getAttribute("aria-busy") !== "true") {
      setReady(true);
      return;
    }
    const observer = new MutationObserver(() => {
      if (loading.getAttribute("aria-busy") === "true") return;
      observer.disconnect();
      setReady(true);
    });
    observer.observe(loading, { attributes: true, attributeFilter: ["aria-busy"] });
    return () => observer.disconnect();
  }, [ref]);

  return ready;
}
