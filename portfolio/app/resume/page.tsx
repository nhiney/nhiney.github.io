import type { Metadata } from "next";
import { SITE_CONFIG } from "@/lib/constants";
import { ResumeClient } from "./ResumeClient";

export const metadata: Metadata = {
  title: "CV · Product Owner",
  description:
    "CV of Nguyễn Thị Yến Nhi (Nguyen Thi Yen Nhi), Product Owner in Ho Chi Minh City: product discovery, user stories, backlog and sprint delivery.",
  alternates: { canonical: "/resume/" },
  openGraph: {
    title: `CV — ${SITE_CONFIG.fullName}, Product Owner`,
    description:
      "Product Owner CV covering product discovery, user stories, backlog management, sprint planning and delivery with engineering teams.",
    url: `${SITE_CONFIG.url}/resume/`,
    type: "profile",
    images: [
      {
        url: SITE_CONFIG.ogImages.resume,
        secureUrl: SITE_CONFIG.ogImages.resume,
        width: 1200,
        height: 630,
        type: "image/png",
        alt: `${SITE_CONFIG.fullName} — Product Owner CV`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `CV — ${SITE_CONFIG.fullName}, Product Owner`,
    description:
      "Product Owner CV covering product discovery, user stories, backlog management, sprint planning and delivery with engineering teams.",
    images: [
      {
        url: SITE_CONFIG.ogImages.resume,
        alt: `${SITE_CONFIG.fullName} — Product Owner CV`,
      },
    ],
  },
};

export default function ResumePage() {
  return <ResumeClient />;
}
