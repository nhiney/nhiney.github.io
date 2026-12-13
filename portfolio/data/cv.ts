// ─── Public CV API ───────────────────────────────────────────────────────────
// The CV is published in English only, matching the downloadable public/NguyenThiYenNhi_ProductOwner_CV.pdf,
// so it does not follow the site language.

"use client";

import { CV_EN } from "./cv-en";
import type { CVData } from "./cv-types";

export type { CVData, Project, SkillGroup, Certification, EducationEntry } from "./cv-types";

/** English copy is also exported for static contexts (e.g. SSR fallbacks). */
export const CV: CVData = CV_EN;

export function useCV(): CVData {
  return CV_EN;
}
