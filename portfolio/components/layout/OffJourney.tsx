"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { JOURNEY_HOME } from "@/lib/constants";

/** Site chrome the journey homepage replaces with its own bar and footer. */
export function OffJourney({ children }: { children: ReactNode }) {
  const home = usePathname() === "/";
  return JOURNEY_HOME && home ? null : children;
}
