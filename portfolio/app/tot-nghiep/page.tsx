import type { Metadata, Viewport } from "next";
import { EB_Garamond, Pinyon_Script } from "next/font/google";
import { describeWhen } from "./calendar";
import { EVENT } from "./event";
import { Gallery } from "./Gallery";
import { PAGE_URL } from "./links";

// For the page that writes a guest's name (GuestLink); the card brings its own faces (mau/fonts.ts).
const garamond = EB_Garamond({ subsets: ["latin", "vietnamese"], variable: "--font-garamond", style: ["normal", "italic"], display: "swap" });
const pinyon = Pinyon_Script({ subsets: ["latin", "vietnamese"], variable: "--font-pinyon", weight: "400", display: "swap" });

const when = describeWhen(EVENT);
const title = `Thiệp mời Lễ Tốt Nghiệp của ${EVENT.name}`;
const description = [when ? `${when.hours}, ${when.date}` : EVENT.month, EVENT.school].join(" · ");
const image = { url: new URL("/images/graduation-invitation.jpg", PAGE_URL).href, width: 1200, height: 630, alt: title };

// Unlisted: shared by link, kept out of search results and the sitemap.
export const metadata: Metadata = {
  title: { absolute: title },
  description,
  robots: { index: false, follow: false },
  alternates: { canonical: PAGE_URL },
  openGraph: { title, description, url: PAGE_URL, locale: "vi_VN", type: "website", images: [image] },
  twitter: { card: "summary_large_image", title, description, images: [image] },
};

export const viewport: Viewport = { themeColor: "#dde3e6", viewportFit: "cover" };

export default function Page() {
  return (
    <div className={`${garamond.variable} ${pinyon.variable}`}>
      <Gallery event={EVENT} />
    </div>
  );
}
