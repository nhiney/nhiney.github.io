"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

export function ServiceWorkerRegistration() {
  const pathname = usePathname();
  const registered = useRef(false);

  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;
    if (!("serviceWorker" in navigator)) return;

    // Installing stores the whole blog for offline reading (800+ files). Someone who only opens the
    // homepage should not pay for that: wait until they go further, or have the app installed.
    const known = navigator.serviceWorker.controller || window.matchMedia("(display-mode: standalone)").matches;
    if (registered.current || (pathname === "/" && !known)) return;

    const register = () => {
      registered.current = true;
      navigator.serviceWorker
        .register("/sw.js", { scope: "/" })
        .then((registration) => {
          registration.update().catch(() => {});
        })
        .catch(() => {});
    };

    if (document.readyState === "complete") {
      register();
      return;
    }

    window.addEventListener("load", register, { once: true });
    return () => window.removeEventListener("load", register);
  }, [pathname]);

  return null;
}
