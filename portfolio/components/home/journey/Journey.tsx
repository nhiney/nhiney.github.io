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
import { Audience, Experience, More, Principles, ProjectFrame, WorkTitle } from "./Frames";
import { ShipmentRule, SlotRule, WeekRule } from "./Playables";
import { resetSignals, signal, signals } from "./signals";
import s from "./journey.module.css";

const CV_PDF = "/NguyenThiYenNhi_ProductOwner_CV.pdf";
const EMAIL = SITE_CONFIG.links.email;
const SCENES = [
  { station: "harbour", Rule: ShipmentRule, opening: "missing", demo: "/demos/smart-logi/index.html" },
  { station: "track", Rule: WeekRule, opening: "fail", demo: "/demos/stravaops/index.html" },
  { station: "clinic", Rule: SlotRule, opening: "pick", demo: "/demos/icare/index.html" },
] as const;

const click = (event: string, label: string) => ({ "data-analytics-event": event, "data-analytics-label": label });

/** The homepage: one scroll from loose needs to finished products and back to a whole flower. Words are plain HTML; the 3D arrives after. */
export function Journey() {
  const { language } = useLanguage();
  const lang = language === "vi" ? "vi" : "en";
  const c = JOURNEY_COPY[lang];
  const projects = HOME_PROJECTS[lang];
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const brief = useRef<HTMLDialogElement>(null);
  const [flat, setFlat] = useState(false); // no WebGL, or saving data: still pictures instead

  useEffect(() => {
    let gone = false, dispose = () => {};
    const load = async () => {
      if ((navigator as { connection?: { saveData?: boolean } }).connection?.saveData) return setFlat(true);
      // The saved language arrives a frame after the first paint; without this wait the whole scene is built twice.
      await new Promise((next) => requestAnimationFrame(() => requestAnimationFrame(next)));
      if (gone) return;
      const { createStage } = await import("./stage");
      if (gone || !root.current) return;
      // The labels are painted once, so their letters must be here first: Vietnamese ones load on demand.
      const family = getComputedStyle(root.current).getPropertyValue("--font-inter");
      await document.fonts.load(`600 72px ${family}`, [...c.shipment.papers, ...c.week.days].join("")).catch(() => {});
      await document.fonts.ready;
      if (gone || !canvas.current || !root.current) return;
      const stage = createStage(canvas.current, {
        root: root.current,
        papers: c.shipment.papers,
        days: c.week.days,
        still: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
        onLost: () => { dispose(); setFlat(true); },
      });
      dispose = () => { dispose = () => {}; stage.dispose(); };
      await stage.ready;
      if (gone || !canvas.current) return;
      canvas.current.dataset.ready = "true";
      document.documentElement.dataset.journey = JSON.stringify(stage.info());
    };
    load().catch(() => { if (!gone) setFlat(true); });
    return () => { gone = true; dispose(); };
  }, [c]);

  useEffect(() => resetSignals, []);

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
    <div ref={root} id="top" lang={lang} className={s.page} data-bar="clear" data-flat={flat}>
      {/* Keyed by language: the labels are painted into the models. */}
      {!flat && <canvas key={lang} ref={canvas} className={s.canvas} aria-hidden="true" />}
      <Bar c={c} lang={lang} />

      <section className={s.hero} data-station="hero">
        <Backdrop scene="hero" flat={flat} />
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
        <Brief ref={brief} c={c} projects={projects} />
      </section>

      <section className={s.wind} data-station="wind">
        <div>
          <Audience c={c} projects={projects} />
        </div>
      </section>

      <Experience c={c} projects={projects} lang={lang} />

      <div id="projects" tabIndex={-1} className={s.projects}>
        <WorkTitle c={c} />
        {projects.map((project, i) => (
          <article key={project.title} id={project.title.toLowerCase()} aria-labelledby={`${project.title.toLowerCase()}-title`}>
            <ProjectFrame project={project} index={i} count={projects.length} demo={SCENES[i].demo} c={c} lang={lang} />
            <Play scene={SCENES[i]} invite={c.play[i]} c={c} flat={flat} />
          </article>
        ))}
        <More c={c} />
      </div>

      <Principles c={c} projects={projects} />
      <Backlog c={c} />

      <Contact c={c} flat={flat} />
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
  const links = (
    <>
      <a href="#experience" onClick={close}>{c.nav.experience}</a>
      <a href="#projects" onClick={close}>{c.nav.projects}</a>
      <Link href="/certificates/">{c.nav.certificates}</Link>
      <Link href="/blog/">{c.nav.blog}</Link>
      <a href="#contact" onClick={close}>{c.nav.contact}</a>
    </>
  );
  return (
    <header className={s.bar}>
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

/** The product's first rule, playable beside its model. */
function Play({ scene, invite, c, flat }: { scene: (typeof SCENES)[number]; invite: [string, string]; c: JourneyCopy; flat: boolean }) {
  const { station, Rule, opening } = scene;
  const [ran, setRan] = useState<SpecCase>(opening);
  const picture = <img src={`/journey/${station}.webp`} width={1200} height={900} alt="" className={s.stillPicture} />; // eslint-disable-line @next/next/no-img-element -- static export
  return (
    <div className={s.play} data-station={station}>
      <div className={s.desk}>
        <div className={s.sheet}>
          <div>
            <h3 className={s.title}>{invite[0]}</h3>
            <p className={s.problem}>{invite[1]}</p>
          </div>
          {/* On phones the model stands in the space above the rule, so both are in view while playing. */}
          <div className={s.stand} data-stand>
            {flat && picture}
            <noscript>{picture}</noscript>
            <Rule c={c} onCase={setRan} />
          </div>
        </div>
        <Spec c={c} ran={ran} />
      </div>
    </div>
  );
}

/** The flower as a photograph of the 3D scene, for visitors who get no 3D. */
function Backdrop({ scene, flat }: { scene: "hero" | "contact"; flat: boolean }) {
  const picture = (
    <picture className={s.backdrop}>
      <source media="(max-aspect-ratio: 9/10)" srcSet={`/journey/${scene}-phone.webp`} />
      <img src={`/journey/${scene}.webp`} alt="" loading={scene === "hero" ? "eager" : "lazy"} />
    </picture>
  );
  return flat ? picture : <noscript>{picture}</noscript>;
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

function Contact({ c, flat }: { c: JourneyCopy; flat: boolean }) {
  const [need, setNeed] = useState("");
  const [blown, setBlown] = useState(false);
  const [copied, setCopied] = useState(false);
  const status = useRef<HTMLDivElement>(null);
  // The field is gone after blowing, so the keyboard continues from the answer.
  useEffect(() => {
    if (!blown) return;
    status.current?.focus({ preventScroll: true });
    // On a phone the sky the seeds write on is below the form.
    if (window.innerWidth < 768) window.scrollTo({ top: document.documentElement.scrollHeight, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }, [blown]);
  const t = c.contact, words = need.trim();
  // The visitor's own mail app does the sending; nothing typed here leaves the page by itself.
  const letter = `mailto:${EMAIL}?subject=${encodeURIComponent(t.subject)}&body=${encodeURIComponent(t.hello(words))}`;
  return (
    <section id="contact" className={s.contact} data-station="contact">
      <Backdrop scene="contact" flat={flat} />
      <div className={s.contactText}>
        <h2>{t.title}</h2>
        <p>{t.body}</p>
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
        <form
          className={s.need}
          onSubmit={(e) => {
            e.preventDefault();
            setBlown(true);
            signal({ blown: signals.blown + 1, words });
          }}
        >
          {blown ? null : (
            <>
              <label htmlFor="need">{t.need}</label>
              <p id="need-hint">{t.needHint}.</p>
              <div>
                <input id="need" value={need} maxLength={200} autoComplete="off" aria-describedby="need-hint" onChange={(e) => setNeed(e.target.value)} />
                <button type="submit" className={s.dark} {...click("contact_channel_clicked", "need_blown")}>{t.blow}</button>
              </div>
            </>
          )}
          <div role="status" tabIndex={-1} ref={status}>
            {blown && <p><strong>{t.blown}</strong> {words && t.blownBody}</p>}
          </div>
          {blown && words && <a href={letter} className={s.dark} {...click("contact_channel_clicked", "need_email")}>{t.again}</a>}
        </form>
      </div>
      <footer className={s.foot}>
        <span>© 2026 {SITE_CONFIG.fullName}</span>
        <PrivacyFooterLink />
      </footer>
    </section>
  );
}
