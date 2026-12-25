"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { HOME_PROJECTS } from "@/components/home/homeProjects";
import { Decision, ProjectFrame } from "@/components/home/journey/Frames";
import { JOURNEY_COPY } from "@/components/home/journey/journeyCopy";
import f from "@/components/home/journey/frames.module.css";
import { useLanguage } from "@/context/LanguageContext";
import { SITE_CONFIG } from "@/lib/constants";
import { cn } from "@/lib/utils";

function useStory(index: number) {
  const lang = useLanguage().language === "vi" ? "vi" : "en";
  return { lang, c: JOURNEY_COPY[lang], projects: HOME_PROJECTS[lang], project: HOME_PROJECTS[lang][index] };
}

/** The top of a case study: the homepage's frame for this product, then its key decision and what it cost. */
export function CaseStory({ index }: { index: number }) {
  const { lang, c, projects, project } = useStory(index);
  const item = c.principles.items[index];
  return (
    <div className={f.island}>
      <ProjectFrame project={project} index={index} count={projects.length} demo="" c={c} lang={lang} own />
      <div className={cn(f.frames, f.keyDecision)}>
        <h2>{item.line}</h2>
        <Decision item={item} c={c} />
      </div>
    </div>
  );
}

/** The written details exist in English only; say so to Vietnamese readers. */
export function CaseDetails() {
  const { language } = useLanguage();
  return language === "vi" ? (
    <div className="mb-8 border-t border-border/60 pt-10">
      <h2 className="text-2xl font-bold tracking-tight text-foreground">Tài liệu chi tiết</h2>
      <p className="mt-1 text-muted-foreground">Tính năng, luồng xử lý và phần việc của mình. Phần này mình viết bằng tiếng Anh.</p>
    </div>
  ) : null;
}

/** Ends the page with the next product and a way to write, instead of a dead end. */
export function CaseNext({ index }: { index: number }) {
  const { lang, c, projects } = useStory(index);
  const next = projects[(index + 1) % projects.length];
  return (
    <div className={cn(f.island, f.frames, f.next)}>
      <Link href={next.page!} data-analytics-event="project_page_clicked" data-analytics-label={next.title}>
        <span>{lang === "vi" ? "Sản phẩm tiếp theo" : "Next product"}</span>
        <strong>{next.title} <ArrowRight aria-hidden="true" /></strong>
        <span>{next.subtitle}</span>
      </Link>
      <a href={`mailto:${SITE_CONFIG.links.email}`} data-analytics-event="contact_channel_clicked" data-analytics-label="email_case">
        <span>{c.seeking}</span>
        <strong>{c.email} <ArrowRight aria-hidden="true" /></strong>
        <span>{SITE_CONFIG.links.email}</span>
      </a>
    </div>
  );
}
