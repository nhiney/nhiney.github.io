"use client";

import { useEffect, useRef, useState, type Ref } from "react";
import Link from "next/link";

import { PrivacyFooterLink } from "@/components/privacy/PrivacyFooterLink";
import { useLanguage } from "@/context/LanguageContext";
import { SITE_CONFIG } from "@/lib/constants";
import { HOME_PROJECTS, type HomeProject } from "../homeProjects";
import { Rich } from "../Rich";
import { JOURNEY_COPY, type JourneyCopy, type SpecCase } from "./journeyCopy";
import { Backlog } from "./Backlog";
import { Audience, Experience, More, Principles, ProjectFrame, Proof, Showcase, WorkTitle } from "./Frames";
import { ShipmentRule, SlotRule, WeekRule } from "./Playables";
import s from "./journey.module.css";

const CV_PDF = "/NguyenThiYenNhi_ProductOwner_CV.pdf";
const EMAIL = SITE_CONFIG.links.email;
const SCENES = [
  { Rule: ShipmentRule, opening: "missing", demo: "/demos/smart-logi/index.html" },
  { Rule: WeekRule, opening: "fail", demo: "/demos/stravaops/index.html" },
  { Rule: SlotRule, opening: "pick", demo: "/demos/icare/index.html" },
] as const;

const click = (event: string, label: string) => ({ "data-analytics-event": event, "data-analytics-label": label });

/** The homepage: who she is with the products in view, then the work, the proof behind each skill, and how to write to her. */
export function Journey() {
  const { language } = useLanguage();
  const lang = language === "vi" ? "vi" : "en";
  const c = JOURNEY_COPY[lang];
  const projects = HOME_PROJECTS[lang];
  const root = useRef<HTMLDivElement>(null);
  const brief = useRef<HTMLDialogElement>(null);

  // Arriving at /#projects from elsewhere: the browser aims before the fonts are in and before the saved language
  // replaces the prerendered English, so aim again after each, until the visitor touches the page.
  const touched = useRef(false);
  useEffect(() => {
    const target = document.getElementById(decodeURIComponent(window.location.hash.slice(1)));
    if (!target || touched.current) return;
    const off = new AbortController();
    for (const type of ["wheel", "touchmove", "keydown", "pointerdown"]) window.addEventListener(type, () => { touched.current = true; }, { passive: true, signal: off.signal });
    document.fonts.ready.then(() => requestAnimationFrame(() => {
      if (!off.signal.aborted && !touched.current) target.scrollIntoView({ behavior: "instant" });
    }));
    return () => off.abort();
  }, [lang]);

  // The bar gets its glass once the page moves; one attribute, no re-render.
  useEffect(() => {
    const el = root.current!;
    const paint = () => { el.dataset.bar = window.scrollY > 40 ? "glass" : "clear"; };
    paint();
    window.addEventListener("scroll", paint, { passive: true });
    return () => window.removeEventListener("scroll", paint);
  }, []);

  return (
    <div ref={root} id="top" lang={lang} className={s.page} data-bar="clear">
      <Bar c={c} lang={lang} />

      <section className={s.hero}>
        <div className={s.heroText}>
          <p className={s.role}>Product Owner</p>
          <h1 className={s.name}>{SITE_CONFIG.fullName}</h1>
          <p className={s.tagline}>{c.tagline} <span className={s.mark}>{c.taglineMark}</span></p>
          <p className={s.intro}><Rich text={c.intro} /></p>
          <p className={s.actions}>
            <Link href="/resume/" className={s.primary} {...click("hero_cta_clicked", "cv")}>{c.cv}</Link>
            <a href={`mailto:${EMAIL}`} className={s.secondary} {...click("contact_channel_clicked", "email_button")}>{c.email}</a>
            <button type="button" className={s.quiet} onClick={() => { brief.current?.showModal(); brief.current?.querySelector("h2")?.focus(); }} {...click("hero_cta_clicked", "summary")}>{c.brief.open}</button>
          </p>
          <p className={s.seeking}>{c.seeking}</p>
        </div>
        <Showcase projects={projects} lang={lang} />
        <Brief ref={brief} c={c} projects={projects} />
      </section>

      <section className={s.wind}>
        <Audience c={c} projects={projects} />
      </section>

      <Experience c={c} projects={projects} lang={lang} />

      <div id="projects" tabIndex={-1} className={s.projects}>
        <WorkTitle c={c} />
        {projects.map((project, i) => (
          <article key={project.title} id={project.title.toLowerCase()} aria-labelledby={`${project.title.toLowerCase()}-title`}>
            <ProjectFrame project={project} index={i} count={projects.length} demo={SCENES[i].demo} c={c} lang={lang} />
            <Play scene={SCENES[i]} invite={c.play[i]} c={c} />
          </article>
        ))}
        <More c={c} />
      </div>

      <Proof c={c} projects={projects} />
      <Principles c={c} projects={projects} />
      <Backlog c={c} />

      <Contact c={c} />
    </div>
  );
}

function Brief({ ref, c, projects }: { ref: Ref<HTMLDialogElement>; c: JourneyCopy; projects: HomeProject[] }) {
  const [copied, setCopied] = useState(false);
  const t = c.brief, lines = projects.map((p, i) => ({ name: p.title, role: `${p.role}, ${p.period}`, result: c.results[i] }));
  const also = c.experience.rows.slice(-2).map((row) => `${row.what} (${row.where}, ${row.when})`);
  const plain = [
    `${SITE_CONFIG.fullName}, ${c.role}`, t.seeking, "",
    ...lines.map((l) => `- ${l.name} (${l.role}): ${l.result}`), "",
    ...also, "",
    EMAIL, SITE_CONFIG.links.linkedin, `CV: ${SITE_CONFIG.url}/resume/`,
  ].join("\n");
  return (
    // A click on the dialog itself is a click on its backdrop: the words sit in the div.
    <dialog ref={ref} className={s.brief} aria-labelledby="brief-title" onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close(); }} onClose={() => setCopied(false)}>
      <div>
        <h2 id="brief-title" tabIndex={-1}>{SITE_CONFIG.fullName}</h2>
        <p>{c.role}. {t.seeking}</p>
        <h3>{t.projects}</h3>
        <ul>{lines.map((l) => <li key={l.name}><strong>{l.name}</strong>, {l.role}<br />{l.result}</li>)}</ul>
        <h3>{t.also}</h3>
        <ul>{also.map((line) => <li key={line}>{line}</li>)}</ul>
        <form method="dialog" className={s.briefActions}>
          <button type="button" className={s.primary} aria-live="polite" onClick={() => navigator.clipboard.writeText(plain).then(() => setCopied(true), () => {})} {...click("contact_channel_clicked", "summary_copy")}>
            {copied ? t.copied : t.copy}
          </button>
          <Link href="/resume/" className={s.dark} {...click("hero_cta_clicked", "cv_summary")}>{c.cv}</Link>
          <button className={s.quiet}>{t.close}</button>
        </form>
      </div>
    </dialog>
  );
}

function Bar({ c, lang }: { c: JourneyCopy; lang: "en" | "vi" }) {
  const { setLanguage } = useLanguage();
  const menu = useRef<HTMLDetailsElement>(null);
  const close = () => menu.current?.removeAttribute("open");
  // Marks the section under the middle of the window in both menus.
  const bar = useRef<HTMLElement>(null);
  useEffect(() => {
    const seen = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries)
        for (const link of bar.current!.querySelectorAll(`nav a[href="#${target.id}"]`)) link.toggleAttribute("data-here", isIntersecting);
    }, { rootMargin: "-50% 0px -50% 0px" });
    for (const id of ["experience", "projects", "skills", "contact"]) seen.observe(document.getElementById(id)!);
    return () => seen.disconnect();
  }, []);
  const links = (
    <>
      <a href="#experience" onClick={close}>{c.nav.experience}</a>
      <a href="#projects" onClick={close}>{c.nav.projects}</a>
      <a href="#skills" onClick={close}>{c.nav.skills}</a>
      <Link href="/certificates/">{c.nav.certificates}</Link>
      <Link href="/blog/">{c.nav.blog}</Link>
      <a href="#contact" onClick={close}>{c.nav.contact}</a>
    </>
  );
  return (
    <header ref={bar} className={s.bar}>
      <a href="#projects" className={s.skip}>{c.nav.skip}</a>
      <a href="#top" className={s.brand}>
        {/* eslint-disable-next-line @next/next/no-img-element -- static export, small local avatar */}
        <img src="/avatar.jpg" alt="" width={28} height={28} />
        {/* Phones have room for the given name only. */}
        <b><span>Nguyễn Thị </span>Yến Nhi</b>
      </a>
      <nav className={s.links}>{links}</nav>
      <button type="button" className={s.lang} aria-label={c.nav.switchLabel} onClick={() => setLanguage(lang === "vi" ? "en" : "vi")}>{c.nav.switchTo}</button>
      <Link href="/resume/" className={s.barCv} {...click("hero_cta_clicked", "cv_bar")}>CV</Link>
      <details ref={menu} className={s.menu} onKeyDown={(e) => { if (e.key === "Escape" && menu.current?.open) { close(); menu.current.querySelector("summary")?.focus(); } }}>
        <summary>{c.nav.menu}</summary>
        <nav>{links}</nav>
      </details>
    </header>
  );
}

/** The product's first rule to try, with the requirement it runs. */
function Play({ scene, invite, c }: { scene: (typeof SCENES)[number]; invite: [string, string]; c: JourneyCopy }) {
  const { Rule, opening } = scene;
  const [ran, setRan] = useState<SpecCase>(opening);
  return (
    <div className={s.play}>
      <div>
        <h3 className={s.title}>{invite[0]}</h3>
        <p className={s.problem}>{invite[1]}</p>
      </div>
      <Rule c={c} onCase={setRan} />
      <Spec c={c} ran={ran} />
    </div>
  );
}

/** The acceptance criterion behind the visitor's last move. Not announced: the rule already says the answer. */
function Spec({ c, ran }: { c: JourneyCopy; ran: SpecCase }) {
  return (
    <div className={s.spec}>
      <h3>{c.spec.title}</h3>
      <dl key={ran}>
        {c.spec.cases[ran].map((line, i) => (
          <div key={c.spec.words[i]}><dt>{c.spec.words[i]}</dt><dd>{line}</dd></div>
        ))}
      </dl>
    </div>
  );
}

function Contact({ c }: { c: JourneyCopy }) {
  const [copied, setCopied] = useState(false);
  const t = c.contact;
  return (
    <section id="contact" className={s.contact}>
      <div className={s.contactText}>
        <h2>{t.title}</h2>
        <p className={s.mail}>
          <a href={`mailto:${EMAIL}`} {...click("contact_channel_clicked", "email")}>{EMAIL}</a>
          <button type="button" aria-live="polite" onClick={() => navigator.clipboard.writeText(EMAIL).then(() => setCopied(true), () => {})} {...click("contact_channel_clicked", "email_copy")}>
            {copied ? t.copied : t.copy}
          </button>
        </p>
        <p className={s.contactLinks}>
          <a href={CV_PDF} target="_blank" rel="noopener" {...click("contact_channel_clicked", "cv")}>{t.cv}</a>
          <a href={SITE_CONFIG.links.linkedin} target="_blank" rel="noopener noreferrer" {...click("contact_channel_clicked", "linkedin")}>LinkedIn</a>
          <a href={SITE_CONFIG.links.github} target="_blank" rel="noopener noreferrer" {...click("contact_channel_clicked", "github")}>GitHub</a>
        </p>
      </div>
      <div className={s.contactFacts}>
        <dl>{t.facts.map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}</dl>
        {/* The visitor's own mail app opens with the questions already in it. */}
        <h3>{t.letters}</h3>
        <ul>
          {t.templates.map(({ label, subject, body }) => (
            <li key={label}><a href={`mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`} {...click("contact_channel_clicked", "email_template")}>{label}</a></li>
          ))}
        </ul>
      </div>
      <footer className={s.foot}>
        <span>© 2026 {SITE_CONFIG.fullName}</span>
        <PrivacyFooterLink />
      </footer>
    </section>
  );
}
