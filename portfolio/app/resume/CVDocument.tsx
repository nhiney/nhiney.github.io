"use client";

import Link from "next/link";
import { Mail } from "lucide-react";
import { GithubIcon, LinkedinIcon } from "@/components/widgets/Icons";
import { useCV, type Project } from "@/data/cv";
import { dictionaries } from "@/lib/i18n/dictionaries";

/** The CV is in English whatever the site language, so its headings are too. */
const LABELS = dictionaries.en.pages.resume.cv;

// ─── Internal building blocks ─────────────────────────────────────────────────

function CVSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-5">
      <h2 className="font-sans text-xl font-semibold tracking-tight text-foreground">
        {title}
      </h2>
      {children}
    </section>
  );
}

function Bullet({ children }: { children: React.ReactNode }) {
  return (
    <li className="relative pl-5 leading-7 text-foreground/80 before:absolute before:left-0 before:top-[0.7em] before:h-1.5 before:w-1.5 before:rounded-full before:bg-primary/70">
      {children}
    </li>
  );
}

function ProjectBlock({ project }: { project: Project }) {
  return (
    <article className="space-y-3">
      <header className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
        <div className="flex flex-wrap items-baseline gap-x-2">
          <h3 className="font-sans text-lg font-bold tracking-tight text-foreground">
            {project.page ? <Link href={project.page} className="underline decoration-primary/60 underline-offset-4 transition-colors hover:text-primary print:no-underline">{project.title}</Link> : project.title}
          </h3>
          {project.role && (
            <span className="text-base italic text-muted-foreground">— {project.role}</span>
          )}
        </div>
        <span className="font-sans text-sm font-medium text-muted-foreground shrink-0">
          {project.period}
        </span>
      </header>

      <p className="italic leading-7 text-foreground/75">
        <span className="font-semibold not-italic text-foreground">{LABELS.problem}: </span>
        {project.problem}
      </p>

      <div className="space-y-2">
        <p className="font-sans font-semibold text-foreground">{LABELS.contributions}</p>
        <ul className="space-y-2">
          {project.contributions.map((c, i) => (
            <Bullet key={i}>{c}</Bullet>
          ))}
        </ul>
      </div>

      <p className="leading-7">
        <span className="font-sans font-semibold text-foreground">{LABELS.tech}: </span>
        <span className="text-foreground/80">{project.tech}</span>
      </p>
    </article>
  );
}

/** The PDF holds these three; the older coursework stays on the projects page. */
const CV_PROJECTS = 3;

// ─── Main document ────────────────────────────────────────────────────────────

export function CVDocument() {
  const cv = useCV();

  return (
    <article
      lang="en"
      className="
        rounded-3xl border border-border bg-card text-[15.5px]
        p-5 sm:p-12 lg:p-16 space-y-12
        print:space-y-5 print:border-0 print:p-0 print:text-[12px] print:[&_*]:leading-snug print:[&_li]:break-inside-avoid print:[&_h3]:break-after-avoid
        shadow-[0_2px_4px_-1px_rgba(0,0,0,0.06),0_10px_30px_-12px_rgba(0,0,0,0.18)]
        dark:shadow-[0_30px_80px_-20px_rgba(0,0,0,0.55)]
        font-[var(--font-inter)]
      "
    >

      {/* ── Header ────────────────────────────────────────────────── */}
      <header className="space-y-5 border-b border-border pb-8 text-center">
        <h2 className="font-sans text-3xl sm:text-4xl font-bold tracking-tight text-foreground">
          {cv.name}
        </h2>
        <div className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-[13px] text-foreground/75">
          <a href={`mailto:${cv.contact.email}`} className="inline-flex items-center gap-1.5 transition-colors hover:text-primary">
            <Mail size={13} /> {cv.contact.email}
          </a>
          <a href={cv.contact.github.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 transition-colors hover:text-primary">
            <GithubIcon size={13} /> {cv.contact.github.handle}
          </a>
          <a href={cv.contact.linkedin.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 transition-colors hover:text-primary">
            <LinkedinIcon size={13} /> {cv.contact.linkedin.handle}
          </a>
        </div>
      </header>

      {/* ── Summary ───────────────────────────────────────────────── */}
      <CVSection title={LABELS.summary}>
        <div className="space-y-3 leading-7 text-foreground/85">
          {cv.summary.map((line, i) => (
            <p key={i}>{line}</p>
          ))}
        </div>
      </CVSection>

      {/* ── Skills & Tools ────────────────────────────────────────── */}
      <CVSection title={LABELS.skills}>
        <dl className="space-y-3 leading-7">
          {cv.skills.map(({ category, items }) => (
            <div key={category} className="flex flex-col gap-1 sm:flex-row sm:gap-4">
              <dt className="font-sans font-bold text-foreground sm:w-48 sm:shrink-0">{category}</dt>
              <dd className="text-foreground/80">{items}</dd>
            </div>
          ))}
        </dl>
      </CVSection>

      {/* ── Projects ──────────────────────────────────────────────── */}
      <CVSection title={LABELS.projects}>
        <div className="space-y-10">
          {cv.projects.slice(0, CV_PROJECTS).map((p) => (
            <ProjectBlock key={p.title} project={p} />
          ))}
        </div>
        <p className="mt-6 italic text-foreground/70 leading-7">
          {cv.github_note.split("github.com/nhiney").map((part, i, arr) => (
            <span key={i}>
              {part}
              {i < arr.length - 1 && (
                <a
                  href={cv.contact.github.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold not-italic text-foreground underline underline-offset-4"
                >
                  github.com/{cv.contact.github.handle}
                </a>
              )}
            </span>
          ))}
        </p>
      </CVSection>

      {/* ── Education ─────────────────────────────────────────────── */}
      <CVSection title={LABELS.education}>
        {cv.education.map((edu) => (
          <div key={edu.school} className="space-y-3">
            <header className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
              <h3 className="font-sans text-lg font-bold tracking-tight text-foreground">{edu.school}</h3>
              <span className="font-sans text-sm font-medium text-muted-foreground shrink-0">
                {edu.location}
              </span>
            </header>
            <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between italic text-foreground/75">
              <span>
                {edu.degree} | <span className="font-semibold not-italic text-foreground">{LABELS.gpa}: {edu.gpa}</span>
              </span>
              <span className="font-sans text-sm font-medium not-italic shrink-0">
                {LABELS.expected}: {edu.expected}
              </span>
            </div>
            <ul className="space-y-2">
              {edu.notes.map((note, i) => (
                <Bullet key={i}>{note}</Bullet>
              ))}
            </ul>
          </div>
        ))}
      </CVSection>

      {/* ── Certifications & Honors ───────────────────────────────── */}
      <CVSection title={LABELS.certifications}>
        <div className="space-y-8">
          {cv.certifications.map((cert) => (
            <div key={cert.title} className="space-y-3">
              <header className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
                <h3 className="font-sans text-lg font-bold tracking-tight text-foreground">{cert.title}</h3>
                <span className="font-sans text-sm font-medium text-muted-foreground shrink-0">
                  {cert.period}
                </span>
              </header>
              <p className="italic text-foreground/75">{cert.source}</p>
              <ul className="space-y-2">
                {cert.items.map((item) => (
                  <Bullet key={item.label}>
                    <span className="font-bold text-foreground">{item.label}: </span>
                    <span className="italic">{LABELS.certificate}</span> | {item.description}
                  </Bullet>
                ))}
              </ul>
            </div>
          ))}

          {/* Research */}
          <div className="space-y-3">
            <header className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
              <h3 className="font-sans text-lg font-bold tracking-tight text-foreground">{cv.research.title}</h3>
              <span className="font-sans text-sm font-medium text-muted-foreground shrink-0">
                {cv.research.period}
              </span>
            </header>
            <p className="italic text-foreground/75">{cv.research.source}</p>
            <ul className="space-y-2">
              <Bullet>{cv.research.description}</Bullet>
            </ul>
          </div>
        </div>
      </CVSection>
    </article>
  );
}
