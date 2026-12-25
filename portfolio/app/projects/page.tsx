import type { Metadata } from "next";
import { redirect } from "next/navigation";

// A redirect stub: keep it out of the index so it does not compete with "/".
export const metadata: Metadata = { robots: { index: false, follow: true } };

export default function ProjectsPage() {
  redirect("/#projects");
}
