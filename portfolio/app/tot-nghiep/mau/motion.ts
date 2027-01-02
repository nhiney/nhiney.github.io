"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { flushSync } from "react-dom";

gsap.registerPlugin(useGSAP);

export { gsap, useGSAP };

/** True when the visitor asked for less motion. */
export const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Golden-ratio beats, in seconds: every duration and gap in the motion is one of these. */
export const PHI = { s: 0.382, m: 0.618, l: 1, xl: 1.618 } as const;

/** Makes a change of state, and lets the browser blend the page from before it to after. */
export function smooth(change: () => void) {
  const run = () => flushSync(change);
  if (!document.startViewTransition || still()) return run();
  document.startViewTransition(run);
}
