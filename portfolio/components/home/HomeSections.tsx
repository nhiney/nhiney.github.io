"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { animate, motion, useInView, useReducedMotion } from "framer-motion";
import { ArrowRight, ArrowUp, ArrowUpRight, Check, Copy } from "lucide-react";

import { Container } from "@/components/ui/Container";
import { SITE_CONFIG } from "@/lib/constants";
import { cn } from "@/lib/utils";
import wakatimeTotal from "@/data/wakatime.json";

import { certVerifyUrl, useHomeCopy } from "./homeCopy";
import { HOME_PROJECTS } from "./homeProjects";
import styles from "./home.module.css";

// Below the hero the page reads like a printed CV: each section is a numbered
// label column beside dated entries split by hairlines. `data-scene` still marks
// where the particle layer (ParticleScene) changes; behind CV text it stays a dim scatter.

const EASE = [0.16, 1, 0.3, 1] as const;

function Reveal({ children, className, delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15, margin: "0px 0px -8% 0px" }}
      transition={{ duration: 0.8, ease: EASE, delay }}
    >
      {children}
    </motion.div>
  );
}

function CvSection({ id, scene, index, title, wide, children }: {
  id: string; scene?: number; index: number; title: string; wide?: boolean; children: React.ReactNode;
}) {
  return (
    <section id={id} data-scene={scene} className={styles.cvSection} aria-labelledby={`${id}-title`}>
      <Container className="w-full">
        <div className={cn(styles.cvGrid, wide && styles.cvGridWide)}>
          <header className={styles.cvHead}>
            <span className={styles.cvIndex}>{String(index).padStart(2, "0")}</span>
            <h2 id={`${id}-title`} className={styles.cvTitle}>{title}</h2>
          </header>
          <div className={styles.cvBody}>{children}</div>
        </div>
      </Container>
    </section>
  );
}

/** One dated CV entry: the date column, then title, meta line and details. */
function CvEntry({ date, title, meta, delay = 0, children }: {
  date: string; title: string; meta?: string; delay?: number; children?: React.ReactNode;
}) {
  return (
    <motion.li
      className={styles.cvEntry}
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15, margin: "0px 0px -8% 0px" }}
      transition={{ duration: 0.8, ease: EASE, delay }}
    >
      <p className={styles.cvDate}>{date}</p>
      <div>
        <h3 className={styles.h3}>{title}</h3>
        {meta && <p className={cn(styles.caption, "mt-1.5")}>{meta}</p>}
        {children}
      </div>
    </motion.li>
  );
}

// Counts a figure like "99.5%" or "2109h" up from zero the first time it scrolls
// into view. The final text is rendered on the server, so crawlers and
// reduced-motion visitors only ever see the real number.
function CountUp({ value, locale }: { value: string; locale: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const reduce = useReducedMotion();
  const match = value.match(/^(\d+(?:\.\d+)?)(.*)$/);
  const target = match ? Number(match[1]) : 0;
  const decimals = match?.[1].split(".")[1]?.length ?? 0;
  const suffix = match?.[2] ?? "";
  const fmt = new Intl.NumberFormat(locale, { minimumFractionDigits: decimals, maximumFractionDigits: decimals });

  useEffect(() => {
    const el = ref.current;
    if (!match || !inView || reduce || !el) return;
    const controls = animate(0, target, {
      duration: 1.6,
      ease: EASE,
      onUpdate: (v) => { el.textContent = fmt.format(v) + suffix; },
    });
    return () => controls.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView, reduce, target, suffix]);

  return <span ref={ref}>{match ? fmt.format(target) + suffix : value}</span>;
}

// ─── 01 About: summary, profile facts, figures ───────────────────────────────

export function AboutSection() {
  const { copy, ui, language } = useHomeCopy();
  const { about, stats } = copy;
  const locale = language === "vi" ? "vi-VN" : "en-US";
  const figures: { value: string; label: string; note?: string; href?: string }[] = [
    ...stats.slice(0, 3),
    { value: `${wakatimeTotal.hours}h`, label: ui.statHours, href: SITE_CONFIG.links.wakatime },
  ];
  const facts = [
    { label: ui.factRole, value: ui.role },
    { label: ui.factEducation, value: ui.education },
    { label: ui.factFocus, value: ui.focus },
    { label: ui.factLocation, value: ui.location },
  ];

  return (
    <CvSection id="about" scene={1} index={1} title={about.eyebrow}>
      <Reveal>
        <p className={styles.cvLead}>{ui.summary}</p>
        <p className={cn(styles.body, "mt-4")}>{ui.glanceLine}</p>
      </Reveal>
      <Reveal delay={0.08}>
        <dl className={cn(styles.cvFacts, "mt-10")}>
          {facts.map((f) => (
            <div key={f.label}>
              <dt>{f.label}</dt>
              <dd>{f.value}</dd>
            </div>
          ))}
        </dl>
      </Reveal>
      <Reveal delay={0.12}>
        <dl className={cn(styles.figures, "mt-10")}>
          {figures.map((s) => (
            <div key={s.label} className={cn(styles.figureCell, "flex flex-col-reverse")}>
              <dt className={cn(styles.caption, styles.figureLabel, "mt-3")}>
                <span className={styles.figureName}>{s.label}</span>
                {s.note && <span className={styles.figureNote}>{s.note}</span>}
                {s.href === SITE_CONFIG.links.wakatime && (
                  <a
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.sourceChip}
                    data-analytics-event="wakatime_clicked"
                  >
                    <span className={styles.sourceDot} aria-hidden="true" />
                    {ui.statSource}
                    <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                  </a>
                )}
              </dt>
              <dd className={styles.figure}>
                {s.href ? (
                  <a
                    href={s.href}
                    className={styles.figureLink}
                    {...(s.href.startsWith("http") && { target: "_blank", rel: "noopener noreferrer" })}
                  >
                    <CountUp value={s.value} locale={locale} />
                    <ArrowUpRight className={styles.figureArrow} aria-hidden="true" />
                  </a>
                ) : (
                  <CountUp value={s.value} locale={locale} />
                )}
              </dd>
            </div>
          ))}
        </dl>
      </Reveal>
    </CvSection>
  );
}

// ─── 02 Projects ─────────────────────────────────────────────────────────────

export function WorkSection() {
  const { copy, ui, language } = useHomeCopy();
  const items = HOME_PROJECTS[language] ?? HOME_PROJECTS.en;

  return (
    <CvSection id="projects" scene={2} index={2} title={copy.projects.eyebrow} wide>
      <ol className={styles.projectList}>
        {items.map((p, i) => {
          const v = p.visual;
          return (
            <motion.li
              key={p.title}
              id={p.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}
              className={styles.projectCard}
              data-kind={v.kind}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15, margin: "0px 0px -8% 0px" }}
              transition={{ duration: 0.8, ease: EASE, delay: i * 0.05 }}
            >
              <div className={styles.projectShot} data-kind={v.kind} aria-hidden="true">
                {v.src.map((src) => (
                  // eslint-disable-next-line @next/next/no-img-element -- static export, images are pre-sized webp
                  <img key={src} src={src} alt="" loading="lazy" decoding="async" />
                ))}
              </div>
              <div className={styles.projectBody}>
                <div className={styles.projectMeta}>
                  <span>{p.period}</span>
                  {p.status && (
                    <span className={styles.projectStatus} data-tone={p.status.tone}>{p.status.label}</span>
                  )}
                </div>
                <h3 className={cn(styles.h3, "mt-3")}>
                  {p.page ? (
                    <Link href={p.page} className={styles.projectTitle} data-analytics-event="project_page_clicked" data-analytics-label={p.title}>
                      {p.title}
                    </Link>
                  ) : p.title}
                  <span className={styles.projectSubtitle}> · {p.subtitle}</span>
                </h3>
                <p className={cn(styles.caption, "mt-1.5")}>{p.role}</p>
                <p className={cn(styles.body, "mt-4")}>{p.problem}</p>
                <p className={cn(styles.projectLabel, "mt-6")}>{ui.features}</p>
                <ol className={cn(styles.featureGrid, "mt-2.5")}>
                  {p.features.map((f, n) => (
                    <li key={f.title}>
                      <span className={styles.featureNum}>{String(n + 1).padStart(2, "0")}</span>
                      <strong>{f.title}</strong>
                      <span>{f.desc}</span>
                    </li>
                  ))}
                </ol>
                <p className={cn(styles.projectLabel, "mt-5")}>{ui.contribution}</p>
                <ul className={cn(styles.projectChecks, "mt-2.5")}>
                  {p.actions.map((item) => (
                    <li key={item}><Check className="h-4 w-4" aria-hidden="true" />{item}</li>
                  ))}
                </ul>
                <ul className={cn(styles.cvTags, "mt-5")} aria-label="Tech stack">
                  {p.tech.map((t) => <li key={t}>{t}</li>)}
                </ul>
                {(p.live || p.page || p.repo) && (
                  <div className={styles.projectActions}>
                    {p.live && (
                      <a
                        href={p.live}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={styles.btnOutline}
                        data-analytics-event="project_live_clicked"
                        data-analytics-label={p.title}
                      >
                        {p.liveLabel ?? ui.liveSite} <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                      </a>
                    )}
                    {p.page && (
                      <Link href={p.page} className={styles.btnOutline} data-analytics-event="project_page_clicked" data-analytics-label={p.title}>
                        {ui.caseStudyCta} <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </Link>
                    )}
                    {p.repo && (
                      <a
                        href={p.repo}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={styles.btnGhost}
                        data-analytics-event="project_repo_clicked"
                        data-analytics-label={p.title}
                      >
                        {ui.caseStudy} <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                      </a>
                    )}
                  </div>
                )}
              </div>
            </motion.li>
          );
        })}
      </ol>
      <Link href="/projects/" className={cn(styles.textLink, "mt-8")}>
        {copy.projects.all_cta} <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </Link>
    </CvSection>
  );
}

// ─── 03 Experience ───────────────────────────────────────────────────────────

// Where each kind of experience is evidenced on the site.
const EXPERIENCE_LINKS = {
  leadership: { href: "/projects/smart-medical-booking-app/", label: "linkProject" },
  research: { href: "/resume/", label: "linkCv" },
  learning: { href: "/certificates/", label: "linkCerts" },
} as const;

export function ProofSection() {
  const { copy, ui } = useHomeCopy();
  const { experience } = copy;

  return (
    <CvSection id="experience" scene={3} index={3} title={experience.eyebrow}>
      <ol className={styles.cvList}>
        {experience.items.map((item, i) => (
          <CvEntry key={item.title} delay={i * 0.05} date={item.period} title={item.title} meta={item.org}>
            <p className={cn(styles.body, "mt-4")}>{item.desc}</p>
            {item.evidence.length > 0 && (
              <ul className={cn(styles.cvTags, "mt-4")}>
                {item.evidence.map((e) => <li key={e}>{e}</li>)}
              </ul>
            )}
            <Link href={EXPERIENCE_LINKS[item.kind].href} className={cn(styles.textLink, "mt-5")}>
              {ui[EXPERIENCE_LINKS[item.kind].label]} <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </CvEntry>
        ))}
      </ol>
    </CvSection>
  );
}

// ─── 04 Skills ───────────────────────────────────────────────────────────────

export function CapabilitiesSection() {
  const { copy } = useHomeCopy();
  const { skills } = copy;

  return (
    <CvSection id="skills" index={4} title={skills.eyebrow}>
      <Reveal>
        <dl className={styles.cvFacts}>
          {skills.groups.map((g) => (
            <div key={g.category}>
              <dt>{g.category}</dt>
              <dd>{g.items.join(", ")}</dd>
            </div>
          ))}
        </dl>
      </Reveal>
    </CvSection>
  );
}

// ─── 05 Certificates ─────────────────────────────────────────────────────────

export function CredentialsSection() {
  const { copy, ui } = useHomeCopy();
  const { certifications } = copy;

  return (
    <CvSection id="certifications" scene={4} index={5} title={certifications.eyebrow}>
      <ol className={styles.cvList}>
        {certifications.items.map((c, i) => (
          <CvEntry key={c.title} delay={i * 0.04} date={c.date} title={c.title} meta={c.issuer}>
            <a
              href={certVerifyUrl(c.title)}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(styles.textLink, "mt-3")}
              data-analytics-event="certificate_verify_clicked"
              data-analytics-label={c.title}
            >
              {ui.verify} <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </CvEntry>
        ))}
      </ol>
      <Link href="/certificates/" className={cn(styles.textLink, "mt-8")}>
        {ui.certCta} <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </Link>
    </CvSection>
  );
}

// ─── 6. Contact: a centred closing line and one violet button ────────────────

function LocalClock() {
  const [now, setNow] = useState<string>("");
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Ho_Chi_Minh" });
    const update = () => setNow(fmt.format(new Date()));
    update();
    const id = window.setInterval(update, 15_000);
    return () => window.clearInterval(id);
  }, []);
  return <span suppressHydrationWarning>{now || "--:--"} GMT+7</span>;
}

export function ContactSection() {
  const { copy, ui } = useHomeCopy();
  const { contact } = copy;
  const [copied, setCopied] = useState(false);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(SITE_CONFIG.links.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = `mailto:${SITE_CONFIG.links.email}`;
    }
  };

  return (
    <section id="contact" data-scene={5} className={cn(styles.scene, styles.contact)} aria-labelledby="contact-title">
      <Container className="w-full">
        <Reveal className="mx-auto max-w-[60rem] lg:text-center">
          <h2 id="contact-title" className={cn(styles.display, "lg:mx-auto")}>{ui.contactHeading}</h2>
          <p className={cn(styles.body, "mt-7 max-w-[34rem] lg:mx-auto")}>{contact.desc}</p>
          <a
            href={`mailto:${SITE_CONFIG.links.email}`}
            className={cn(styles.btnPrimary, "mt-10 w-full min-h-12 sm:w-auto")}
            data-analytics-event="contact_channel_clicked"
            data-analytics-label="email_button"
          >
            {ui.ctaEmail}
          </a>

          <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-2 lg:mt-10 lg:justify-center">
            <button type="button" onClick={copyEmail} className={styles.btnGhost} aria-live="polite">
              {copied ? <Check className="h-4 w-4" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
              {copied ? ui.copied : SITE_CONFIG.links.email}
            </button>
            <a
              href={SITE_CONFIG.links.github}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.btnGhost}
              data-analytics-event="contact_channel_clicked"
              data-analytics-label="github"
            >
              {contact.github} <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>
            <a
              href={SITE_CONFIG.links.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.btnGhost}
              data-analytics-event="contact_channel_clicked"
              data-analytics-label="linkedin"
            >
              {contact.linkedin} <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </Reveal>

        <div className={cn(styles.caption, "mt-24 mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between")}>
          <div className="flex flex-wrap items-center gap-x-8 gap-y-2">
            <span>{ui.location}</span>
            <span>{ui.localTime} <LocalClock /></span>
          </div>
          <a
            href="#top"
            className="inline-flex items-center gap-2 transition-colors hover:text-[color:var(--ink)]"
          >
            {ui.backToTop} <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
      </Container>
    </section>
  );
}
