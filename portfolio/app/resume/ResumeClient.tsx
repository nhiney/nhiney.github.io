"use client";

import { Download, ExternalLink } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { Section } from "@/components/ui/Section";
import { FadeIn } from "@/components/ui/FadeIn";
import { Heading } from "@/components/ui/Heading";
import { useLanguage } from "@/context/LanguageContext";
import { CVDocument } from "./CVDocument";

const CV_PATH = "/NguyenThiYenNhi_ProductOwner_CV.pdf";
const CV_FILENAME = "NguyenThiYenNhi_ProductOwner_CV.pdf";

export function ResumeClient() {
  const { t } = useLanguage();

  return (
    <>
      {/* ══ Hero — kept inside the body container ═══════════════════════════ */}
      <Container className="pb-10 print:hidden">
        <Section className="space-y-4 pt-8 text-center">
          <FadeIn className="space-y-3 flex flex-col items-center">
            <Heading variant="hero" as="h1">
              {t("pages.resume.hero.title")}
            </Heading>
            <p className="max-w-xl text-base text-muted-foreground leading-relaxed">
              {t("pages.resume.hero.description")}
            </p>

            {/* Dual CTAs */}
            <div className="flex flex-col sm:flex-row gap-3 pt-1">
              <a
                href={CV_PATH}
                download={CV_FILENAME}
                data-analytics-event="cv_downloaded"
                data-analytics-label="resume_page"
                className="group inline-flex items-center justify-center gap-2.5 rounded-lg bg-primary px-6 py-3 text-base font-semibold text-white transition-colors hover:bg-primary/85"
              >
                <Download size={16} className="transition-transform group-hover:-translate-y-0.5" />
                {t("pages.resume.hero.download")}
              </a>
              <a
                href={CV_PATH}
                target="_blank"
                rel="noopener noreferrer"
                data-analytics-event="cv_opened"
                data-analytics-label="resume_page"
                className="group inline-flex items-center justify-center gap-2.5 rounded-lg border border-border px-6 py-3 text-base font-semibold transition-colors hover:border-foreground"
              >
                <ExternalLink size={15} className="transition-transform group-hover:translate-x-0.5" />
                {t("pages.resume.hero.open_tab")}
              </a>
            </div>
          </FadeIn>
        </Section>
      </Container>

      {/* The CV as text: phones cannot show an embedded PDF, and text can be searched, resized and read aloud. */}
      <Container className="max-w-[1000px] pb-20 print:max-w-none print:p-0">
        <CVDocument />
      </Container>
    </>
  );
}
