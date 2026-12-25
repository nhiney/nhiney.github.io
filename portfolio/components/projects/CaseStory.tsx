"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { HOME_PROJECTS } from "@/components/home/homeProjects";
import { Decision, ProjectFrame, localNumber } from "@/components/home/journey/Frames";
import { JOURNEY_COPY } from "@/components/home/journey/journeyCopy";
import f from "@/components/home/journey/frames.module.css";
import { useLanguage } from "@/context/LanguageContext";
import { SITE_CONFIG } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { FlowChart } from "./FlowChart";
import { FLOWS } from "./flows";
import s from "./flow.module.css";

function useStory(index: number) {
  const lang: "en" | "vi" = useLanguage().language === "vi" ? "vi" : "en";
  return { lang, c: JOURNEY_COPY[lang], projects: HOME_PROJECTS[lang], project: HOME_PROJECTS[lang][index] };
}

/** The top of a case study: the homepage's frame for this product, what she did, then its key decision, one requirement as it is written and how work moves through it. */
export function CaseStory({ index }: { index: number }) {
  const { lang, c, projects, project } = useStory(index);
  const item = c.principles.items[index], trace = c.trace.items[index];
  return (
    <div className={f.island}>
      <ProjectFrame project={project} index={index} count={projects.length} demo="" c={c} lang={lang} own />
      <div className={cn(f.frames, f.did)}>
        <h2>{c.did}</h2>
        <ul>{project.actions.map((line) => <li key={line}>{localNumber(line, lang)}</li>)}</ul>
      </div>
      <div className={cn(f.frames, f.keyDecision)}>
        <h2>{item.line}</h2>
        <Decision item={item} c={c} />
      </div>
      <div className={cn(f.frames, f.trace)}>
        <h2>{c.trace.title}</h2>
        <div>
          <h3>{c.trace.story}</h3>
          <p>{trace.story}</p>
        </div>
        <div>
          <h3>{c.trace.accept}</h3>
          {trace.cases.map((name) => (
            <dl key={name}>
              {c.spec.cases[name].map((line, i) => <div key={line}><dt>{c.spec.words[i]}</dt><dd>{line}</dd></div>)}
            </dl>
          ))}
        </div>
      </div>
      <FlowChart flow={FLOWS[lang][index]} />
    </div>
  );
}

/** The written details in the visitor's language; every translation is prerendered, English is the fallback. */
export function CaseDetails({ bodies }: { bodies: Record<string, ReactNode> }) {
  const { language } = useLanguage();
  const shown = bodies[language] ? language : "en";
  return <div lang={shown} className={cn("prose prose-zinc dark:prose-invert max-w-none", s.details)}>{bodies[shown]}</div>;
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
