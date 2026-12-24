import type { Metadata, Viewport } from "next";
import {
  Be_Vietnam_Pro,
  Caveat,
  Cormorant_Garamond,
  IBM_Plex_Mono,
  Inter,
  Lora,
  Outfit,
  Plus_Jakarta_Sans,
  Sora,
} from "next/font/google";
import { cn } from "@/lib/utils";
import { SITE_CONFIG } from "@/lib/constants";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { OffJourney } from "@/components/layout/OffJourney";
import { BackgroundEffects } from "@/components/effects/BackgroundEffects";
import { ScrollProgress } from "@/components/effects/ScrollProgress";
import { RouteTextPalette } from "@/components/layout/RouteTextPalette";
import { ServiceWorkerRegistration } from "@/components/pwa/ServiceWorkerRegistration";
import { LanguageProvider } from "@/context/LanguageContext";
import { PostHogProvider } from "@/components/posthog/PostHogProvider";
import "./globals.css";

const inter = Inter({
  subsets: ["latin", "latin-ext", "vietnamese"],
  variable: "--font-inter",
  display: "swap",
  preload: true,
});

// Only Inter is preloaded: preloading every family cost each page over 500 KB before first paint.
// The others still load on the pages that use them.

// Hand-written marker for papercraft accents, greetings & margin notes.
const caveat = Caveat({
  subsets: ["latin", "latin-ext"],
  variable: "--font-caveat",
  display: "swap",
  preload: false,
  weight: ["400", "500", "600", "700"],
});

// Sora — geometric grotesk for headings: modern, professional, high-clarity.
const sora = Sora({
  subsets: ["latin"],
  variable: "--font-sora",
  display: "swap",
  preload: false,
  weight: ["400", "500", "600", "700"],
});

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
  display: "swap",
  preload: false,
  weight: ["300", "400", "500", "600", "700", "800"],
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta",
  display: "swap",
  preload: false,
  weight: ["400", "500", "600", "700", "800"],
});

// Scoped editorial pair for “Ngôi nhà đang thở”. The variables are exposed at
// the root, but only the goodbye-things reader theme consumes them.
const breathingSerif = Lora({
  subsets: ["latin", "vietnamese"],
  variable: "--font-breathing-serif",
  display: "swap",
  preload: false,
  weight: ["500", "600", "700"],
});

const breathingSans = Be_Vietnam_Pro({
  subsets: ["latin", "vietnamese"],
  variable: "--font-breathing-sans",
  display: "swap",
  preload: false,
  weight: ["400", "500", "600", "700"],
});

const futureLabSerif = Cormorant_Garamond({
  subsets: ["latin", "vietnamese"],
  variable: "--font-future-lab-serif",
  display: "swap",
  preload: false,
  weight: ["500", "600", "700"],
});

const futureLabMono = IBM_Plex_Mono({
  subsets: ["latin", "vietnamese"],
  variable: "--font-future-lab-mono",
  display: "swap",
  preload: false,
  weight: ["400", "500", "600"],
});

const BASE = SITE_CONFIG.url;

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    // ── Person ────────────────────────────────────────────────────────
    {
      "@type": "Person",
      "@id": `${BASE}/#person`,
      name: SITE_CONFIG.fullName,
      alternateName: ["Nguyen Thi Yen Nhi", "Yến Nhi", "Yen Nhi", "Nhi Yen"],
      givenName: "Yến Nhi",
      familyName: "Nguyễn",
      url: BASE,
      // A real photo, not the social card: this is what an entity panel shows.
      image: `${BASE}/avatar.jpg`,
      jobTitle: "Product Owner",
      description: SITE_CONFIG.description,
      email: `mailto:${SITE_CONFIG.links.email}`,
      address: {
        "@type": "PostalAddress",
        addressLocality: "Ho Chi Minh City",
        addressCountry: "VN",
      },
      alumniOf: {
        "@type": "CollegeOrUniversity",
        name: "Ho Chi Minh City University of Industry and Trade (HUIT)",
        sameAs: "https://huit.edu.vn",
      },
      knowsAbout: [
        "Product Ownership",
        "Product Backlog Management",
        "User Story Writing",
        "Product Discovery",
        "Sprint Planning",
        "Agile / Scrum",
        "Requirements Analysis",
        "Stakeholder Communication",
        "BPMN 2.0",
        "Product Documentation",
      ],
      hasCredential: [
        { "@type": "EducationalOccupationalCredential", name: "Google Business Intelligence Professional Certificate" },
        { "@type": "EducationalOccupationalCredential", name: "Google Project Management Professional Certificate" },
        { "@type": "EducationalOccupationalCredential", name: "Google UX Design Professional Certificate" },
        { "@type": "EducationalOccupationalCredential", name: "Google Digital Marketing & E-commerce Professional Certificate" },
        { "@type": "EducationalOccupationalCredential", name: "Google AI Professional Certificate" },
        { "@type": "EducationalOccupationalCredential", name: "Google AI Essentials" },
        { "@type": "EducationalOccupationalCredential", name: "Google IT Automation with Python Professional Certificate" },
      ],
      sameAs: [
        SITE_CONFIG.links.github,
        SITE_CONFIG.links.linkedin,
        SITE_CONFIG.links.wakatime,
        SITE_CONFIG.links.portfolio,
      ],
    },

    // ── ProfilePage (Google's recommended type for portfolio sites) ───
    {
      "@type": "ProfilePage",
      "@id": `${BASE}/#profilepage`,
      url: BASE,
      name: `${SITE_CONFIG.fullName} — Product Owner Portfolio`,
      description: SITE_CONFIG.description,
      mainEntity: { "@id": `${BASE}/#person` },
      // Google wants a full datetime with a timezone; a bare date is flagged.
      dateModified: new Date().toISOString(),
    },

    // ── WebSite ───────────────────────────────────────────────────────
    {
      "@type": "WebSite",
      "@id": `${BASE}/#website`,
      url: BASE,
      // Google builds the site name in results from this; without it it guessed "Startup".
      name: SITE_CONFIG.fullName,
      alternateName: ["Yến Nhi — Product Owner", "Nguyen Thi Yen Nhi"],
      description: SITE_CONFIG.description,
      author: { "@id": `${BASE}/#person` },
      potentialAction: {
        "@type": "SearchAction",
        target: { "@type": "EntryPoint", urlTemplate: `${BASE}/?q={search_term_string}` },
        "query-input": "required name=search_term_string",
      },
    },
  ],
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#FAF9F7" },
    { media: "(prefers-color-scheme: dark)",  color: "#080808" },
  ],
};

export const metadata: Metadata = {
  applicationName: SITE_CONFIG.fullName,
  title: {
    default: SITE_CONFIG.title,        // shown on homepage
    template: `%s · Yến Nhi`,         // "Blog · Yến Nhi" — short & brandable
  },
  description: SITE_CONFIG.description,
  keywords: SITE_CONFIG.keywords,
  authors: [{ name: SITE_CONFIG.fullName, url: SITE_CONFIG.url }],
  creator: SITE_CONFIG.fullName,
  publisher: SITE_CONFIG.fullName,
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    title: "Yến Nhi",
    statusBarStyle: "default",
  },
  metadataBase: new URL(SITE_CONFIG.url),
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: SITE_CONFIG.title,
    description: SITE_CONFIG.description,
    url: SITE_CONFIG.url,
    siteName: SITE_CONFIG.fullName,
    locale: "en_US",
    alternateLocale: ["vi_VN"],
    type: "profile",                   // "profile" beats "website" for personal pages
    images: [
      {
        url: SITE_CONFIG.ogImages.home,
        secureUrl: SITE_CONFIG.ogImages.home,
        width: 1200,
        height: 630,
        type: "image/png",
        alt: `${SITE_CONFIG.fullName} — Product Owner`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_CONFIG.title,
    description: SITE_CONFIG.description,
    creator: "@nhiney",
    images: [
      {
        url: SITE_CONFIG.ogImages.home,
        width: 1200,
        height: 630,
        alt: `${SITE_CONFIG.fullName} — Product Owner`,
      },
    ],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  category: "technology",
  // Verification token — set SITE_CONFIG.googleSiteVerification once you've
  // claimed the site in Google Search Console (free). Omitted while empty.
  ...(SITE_CONFIG.googleSiteVerification
    ? { verification: { google: SITE_CONFIG.googleSiteVerification } }
    : {}),
};

const themeScript = `
  (function() {
    try {
      // Dark-first site; a theme the visitor picked still wins.
      var theme = localStorage.getItem('theme');
      if (theme !== 'light' && theme !== 'dark') theme = 'dark';
      document.documentElement.classList.toggle('dark', theme === 'dark');
      document.documentElement.style.colorScheme = theme;
    } catch (e) {}
  })();
`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning className="h-full antialiased">
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        {/* JSON-LD structured data */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        {/* Resource hints */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://github.com" />
      </head>
      <body className={cn(
        inter.variable,
        caveat.variable,
        sora.variable,
        outfit.variable,
        plusJakarta.variable,
        breathingSerif.variable,
        breathingSans.variable,
        futureLabSerif.variable,
        futureLabMono.variable,
        inter.className,
        "min-h-full flex flex-col bg-background text-foreground transition-colors relative selection:bg-primary/20 font-sans"
      )}>
        <LanguageProvider>
          <PostHogProvider>
            <RouteTextPalette />
            <OffJourney><ScrollProgress /></OffJourney>
            <BackgroundEffects />
            <OffJourney><Navbar /></OffJourney>
            <main className="flex-1 relative z-10">{children}</main>
            <OffJourney><Footer /></OffJourney>
            <ServiceWorkerRegistration />
          </PostHogProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
