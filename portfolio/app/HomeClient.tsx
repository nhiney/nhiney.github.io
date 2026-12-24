"use client";

import dynamic from "next/dynamic";

import { Journey } from "@/components/home/journey/Journey";
import { JOURNEY_HOME } from "@/lib/constants";

const ClassicHome = dynamic(() => import("@/components/home/ClassicHome").then((m) => m.ClassicHome));

export function HomeClient() {
  return JOURNEY_HOME ? <Journey /> : <ClassicHome />;
}
