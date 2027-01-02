import { useEffect, type RefObject } from "react";

/** The site's own bar and footer sit under this page; keep them out of reach. */
export function useAlone(root: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const chrome = [...document.querySelectorAll<HTMLElement>("body > * header, body > header, body > footer")].filter(
      (el) => !root.current?.contains(el) && !el.contains(root.current),
    );
    chrome.forEach((el) => (el.inert = true));
    return () => chrome.forEach((el) => (el.inert = false));
  }, [root]);
}
