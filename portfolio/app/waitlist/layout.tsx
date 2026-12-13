import type { Metadata } from "next";
import { SITE_CONFIG } from "@/lib/constants";

// The page is a client component, so its metadata lives here. Without it the
// route inherited the homepage title and a canonical pointing at "/".
export const metadata: Metadata = {
  title: "Contact",
  description: `Contact ${SITE_CONFIG.fullName}, Product Owner in Ho Chi Minh City — email, LinkedIn and GitHub.`,
  alternates: { canonical: "/waitlist/" },
};

export default function WaitlistLayout({ children }: { children: React.ReactNode }) {
  return children;
}
