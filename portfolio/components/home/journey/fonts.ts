import { Be_Vietnam_Pro, Bricolage_Grotesque } from "next/font/google";

// Bricolage Grotesque: cut by hand in feel, and its stacked Vietnamese marks stay open at large sizes.
// Be Vietnam Pro: drawn for Vietnamese first, calm at reading size.
export const display = Bricolage_Grotesque({ subsets: ["latin", "vietnamese"], variable: "--j-display", display: "swap" });
export const text = Be_Vietnam_Pro({ subsets: ["latin", "vietnamese"], weight: ["400", "500", "600"], variable: "--j-text", display: "swap", preload: false });
