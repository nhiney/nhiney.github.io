"use client";

import { useState } from "react";
import { ArrowUpRight } from "lucide-react";

import { JOURNEY_COPY } from "@/components/home/journey/journeyCopy";
import { Container } from "@/components/ui/Container";
import { Heading } from "@/components/ui/Heading";
import { useLanguage } from "@/context/LanguageContext";
import { SITE_CONFIG } from "@/lib/constants";

const { email, linkedin, github } = SITE_CONFIG.links;

export default function ContactPage() {
  const { t, language } = useLanguage();
  const c = JOURNEY_COPY[language === "vi" ? "vi" : "en"].contact;
  const [copied, setCopied] = useState(false);
  const mailHref = `mailto:${email}?subject=${encodeURIComponent(t("pages.waitlist.email_subject"))}`;
  const links = [
    ["LinkedIn", linkedin, "linkedin"],
    ["GitHub", github, "github"],
    [c.cv, "/NguyenThiYenNhi_ProductOwner_CV.pdf", "cv"],
  ] as const;

  return (
    <Container className="flex min-h-[80vh] flex-col justify-center py-20">
      <Heading variant="hero" as="h1" className="max-w-3xl text-balance text-4xl md:text-6xl">
        {t("pages.waitlist.hero.title")}
      </Heading>
      <p className="mt-6 max-w-xl text-lg leading-relaxed text-foreground/80">{t("pages.waitlist.hero.description")}</p>

      <div className="mt-10 flex flex-wrap items-center gap-x-5 gap-y-3">
        <a
          href={mailHref}
          data-analytics-event="contact_channel_clicked"
          data-analytics-label="email"
          className="text-lg font-semibold underline min-[360px]:text-xl decoration-primary decoration-2 underline-offset-8 transition-colors [overflow-wrap:anywhere] hover:text-primary sm:text-3xl"
        >
          {email}
        </a>
        <button
          type="button"
          aria-live="polite"
          onClick={() => navigator.clipboard.writeText(email).then(() => setCopied(true), () => {})}
          data-analytics-event="contact_channel_clicked"
          data-analytics-label="email_copy"
          className="min-h-11 rounded-lg border border-border px-4 text-base font-semibold transition-colors hover:border-foreground"
        >
          {copied ? c.copied : c.copy}
        </button>
      </div>

      <ul className="mt-14 max-w-3xl border-b border-border">
        {links.map(([label, href, id]) => (
          <li key={id} className="border-t border-border">
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              data-analytics-event="contact_channel_clicked"
              data-analytics-label={id}
              className="group flex min-h-16 items-center justify-between text-lg font-medium transition-colors hover:text-primary"
            >
              {label}
              <ArrowUpRight size={20} aria-hidden="true" className="text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </a>
          </li>
        ))}
      </ul>
      <p className="mt-6 max-w-xl text-sm leading-relaxed text-muted-foreground">{t("pages.waitlist.privacy_note")}</p>
    </Container>
  );
}
