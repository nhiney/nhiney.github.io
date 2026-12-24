"use client";

import type { ReactNode } from "react";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { JOURNEY_HOME } from "@/lib/constants";

// Split out, so the homepage never downloads the bar and footer it does not show (framer-motion comes with them).
export const Navbar = dynamic(() => import("./Navbar").then((m) => m.Navbar));
export const Footer = dynamic(() => import("./Footer").then((m) => m.Footer));
export const ScrollProgress = dynamic(() => import("../effects/ScrollProgress").then((m) => m.ScrollProgress));

/** Site chrome the journey homepage replaces with its own bar and footer. */
export function OffJourney({ children }: { children: ReactNode }) {
  const home = usePathname() === "/";
  return JOURNEY_HOME && home ? null : children;
}
