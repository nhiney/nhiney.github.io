import type { Metadata } from "next";
import { FullDeckClient } from "./FullDeckClient";

export const metadata: Metadata = {
  title: "IPv6 Strategic Foundation · VNNIC Fellowship 2026",
  description:
    "IPv6 as the foundation of Vietnam's digital infrastructure in the AI & IoT era — a 20-slide research deck for the VNNIC Youth Fellowship 2026.",
  alternates: { canonical: "/nguyenthiyennhi-fellowship-vnnic-hcm/" },
};

export default function FellowshipPage() {
  return <FullDeckClient />;
}
