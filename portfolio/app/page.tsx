import type { Metadata, Viewport } from "next";
import { SITE_CONFIG } from "@/lib/constants";
import { HomeClient } from "./HomeClient";

// Homepage gets explicit metadata so it overrides layout defaults precisely.
// title omitted → Next.js uses layout's `default` value (correct behaviour).
export const metadata: Metadata = {
  description: SITE_CONFIG.description,
  alternates: { canonical: "/" },
  openGraph: {
    type: "profile",
    siteName: SITE_CONFIG.fullName,
    title: SITE_CONFIG.title,
    description: SITE_CONFIG.description,
    url: SITE_CONFIG.url,
    images: [{
      url: SITE_CONFIG.ogImages.home,
      secureUrl: SITE_CONFIG.ogImages.home,
      width: 1200,
      height: 630,
      type: "image/jpeg",
      alt: `${SITE_CONFIG.fullName} — Product Owner`,
    }],
  },
  twitter: {
    card: "summary_large_image",
    images: [{
      url: SITE_CONFIG.ogImages.home,
      alt: `${SITE_CONFIG.fullName} — Product Owner`,
    }],
  },
};

// Phone browsers paint their own bar with this: the night sky at the top of the page.
export const viewport: Viewport = { themeColor: "#0b1427" };

export default function Home() {
  return <HomeClient />;
}
