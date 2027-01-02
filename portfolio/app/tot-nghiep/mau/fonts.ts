import { Be_Vietnam_Pro, Patrick_Hand, Paytone_One } from "next/font/google";

// Every face here carries the Vietnamese subset. None is preloaded: a face downloads only when the page that uses it opens.

export const beVietnam = Be_Vietnam_Pro({ subsets: ["latin", "vietnamese"], display: "swap", preload: false, weight: ["400", "500", "600", "700"] });
export const paytone = Paytone_One({ subsets: ["latin", "vietnamese"], display: "swap", preload: false, weight: "400" });
export const patrick = Patrick_Hand({ subsets: ["latin", "vietnamese"], display: "swap", preload: false, weight: "400" });
