import type { Metadata } from "next";
import { ClassicHome } from "@/components/home/ClassicHome";

// Previous homepage design, preserved & viewable while the vibrant home is live.
// Kept out of search indexing — the canonical home is "/".
export const metadata: Metadata = {
  title: "Classic Home",
  description: "Previous homepage design.",
  robots: { index: false, follow: false },
  alternates: { canonical: "/classic" },
};

export default function ClassicPage() {
  return <ClassicHome />;
}
