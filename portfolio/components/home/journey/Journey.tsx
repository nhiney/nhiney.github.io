"use client";

import { useEffect, useRef, useState, type ReactNode, type Ref } from "react";
import Link from "next/link";

import { PrivacyFooterLink } from "@/components/privacy/PrivacyFooterLink";
import { useLanguage } from "@/context/LanguageContext";
import { SITE_CONFIG } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { HOME_PROJECTS, type HomeProject } from "../homeProjects";
import { display, text } from "./fonts";
import { JOURNEY_COPY, type JourneyCopy, type SpecCase } from "./journeyCopy";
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

/** The homepage: one scroll from a night of loose needs to a clear morning. Words are plain HTML; the 3D arrives after. */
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
      const { createStage } = await import("./stage");
      if (gone || !root.current) return;
      // The labels are painted once, so their letters must be here first: Vietnamese ones load on demand.
      const family = getComputedStyle(root.current).getPropertyValue("--j-text");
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
      canvas.current.dataset.ready = "true";
      document.documentElement.dataset.journey = JSON.stringify(stage.info());
    };
    load().catch(() => { if (!gone) setFlat(true); });
    return () => { gone = true; dispose(); };
  }, [c]);

  useEffect(() => resetSignals, []);

  // The bar turns from night to paper with the page; one attribute, no re-render.
  useEffect(() => {
    const el = root.current!;
    const paint = () => {
      const day = el.querySelector("#experience")!.getBoundingClientRect().top < 80;
      el.dataset.bar = day ? "day" : window.scrollY > 40 ? "night" : "clear";
    };
    paint();
    window.addEventListener("scroll", paint, { passive: true });
    return () => window.removeEventListener("scroll", paint);
  }, []);

  return (
    <div ref={root} id="top" lang={lang} className={cn(s.page, display.variable, text.variable)} data-bar="clear" data-flat={flat}>
      {/* Keyed by language: the labels are painted into the models. */}
      {!flat && <canvas key={lang} ref={canvas} className={s.canvas} aria-hidden="true" />}
      <Bar c={c} lang={lang} />

      <section className={s.hero} data-station="hero">
        <Backdrop scene="hero" flat={flat} />
        <div className={s.heroText}>
          <h1 className={s.name}>{SITE_CONFIG.fullName}</h1>
          <p className={s.role}>{c.role}</p>
          <p className={s.intro}>{c.intro}</p>
          <p className={s.actions}>
            <Link href="/resume/" className={s.primary} {...click("hero_cta_clicked", "cv")}>{c.cv}</Link>
            <a href={`mailto:${EMAIL}`} className={s.secondary} {...click("contact_channel_clicked", "email_button")}>{c.email}</a>
            <button type="button" className={s.quiet} onClick={() => { brief.current?.showModal(); brief.current?.querySelector("h2")?.focus(); }} {...click("hero_cta_clicked", "summary")}>{c.brief.open}</button>
          </p>
        </div>
        <Brief ref={brief} c={c} projects={projects} />
      </section>

      <section className={s.wind} data-station="wind">
        <div>
          <h2>
            <span>{c.wind.lead} </span>
            {c.wind.groups.map((group, i) => (
              <span key={group}>
                <a href={`#${projects[i].title.toLowerCase()}`} {...click("page_section_clicked", projects[i].title)}>
                  {group}
                  {/* The space keeps the words apart when the heading is read as plain text. */}
                  {" "}<small>{projects[i].title}</small>
                </a>{" "}
              </span>
            ))}
          </h2>
          <p>{c.wind.close}</p>
        </div>
      </section>

      <div id="projects" tabIndex={-1} className={s.projects}>
        {projects.map((project, i) => (
          <Project key={project.title} project={project} scene={SCENES[i]} result={c.results[i]} choice={c.choices[i]} c={c} lang={lang} flat={flat} />
        ))}
      </div>

      <section id="experience" className={s.experience} data-station="experience">
        <header>
          <h2>{c.experience.title}</h2>
          <p>{c.experience.lead}</p>
        </header>
        <ol>
          {c.experience.rows.map((row) => (
            <li key={row.where}>
              <p className={s.when}>{row.when}</p>
              <div>
                <h3>{row.what}</h3>
                <p className={s.where}>{row.where}</p>
                <p>{row.body}</p>
                {row.href && <p><Link href={row.href}>{row.link}</Link></p>}
              </div>
            </li>
          ))}
        </ol>
      </section>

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
      <a href="#projects" onClick={close}>{c.nav.projects}</a>
      <a href="#experience" onClick={close}>{c.nav.experience}</a>
      <Link href="/certificates/">{c.nav.certificates}</Link>
      <Link href="/blog/">{c.nav.blog}</Link>
      <a href="#contact" onClick={close}>{c.nav.contact}</a>
    </>
  );
  return (
    <header className={s.bar}>
      <a href="#projects" className={s.skip}>{c.nav.skip}</a>
      <a href="#top" className={s.brand}>Yến Nhi</a>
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

function Project({ project: p, scene, result, choice, c, lang, flat }: { project: HomeProject; scene: (typeof SCENES)[number]; result: string; choice: string; c: JourneyCopy; lang: string; flat: boolean }) {
  const { station, Rule, opening, demo } = scene;
  const [ran, setRan] = useState<SpecCase>(opening);
  const id = p.title.toLowerCase();
  const picture = <img src={`/journey/${station}.webp`} width={1200} height={900} alt="" className={s.stillPicture} />; // eslint-disable-line @next/next/no-img-element -- static export
  return (
    <article id={id} aria-labelledby={`${id}-title`}>
      <div className={s.play} data-station={station}>
        <div className={s.desk}>
          <div className={s.sheet}>
            <div className={s.head}>
              <h2 id={`${id}-title`} className={s.title}>{p.title}</h2>
              <p className={s.meta}>{p.role}, <span>{p.period}</span></p>
              <p className={s.problem}>{p.problem}</p>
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

      <Proof p={p} result={result} choice={choice} demo={demo} c={c} lang={lang} />
    </article>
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

/** The real screens. Pressing a rule goes to the spot on the screen where that rule shows. */
function Proof({ p, result, choice, demo, c, lang }: { p: HomeProject; result: string; choice: string; demo: string; c: JourneyCopy; lang: string }) {
  const [shown, setShown] = useState<number | null>(null);
  const shots = useRef<HTMLDivElement>(null);
  const { kind, src: screens, size: [w, h] } = p.visual;
  const spot = shown === null ? null : p.rules[shown].at;
  const show = (i: number) => {
    setShown(i === shown ? null : i);
    // Phones show one screen at a time: bring the right one over.
    const row = shots.current!, shot = row.children[p.rules[i].at[0]] as HTMLElement;
    row.scrollTo({ left: shot.offsetLeft - (row.clientWidth - shot.offsetWidth) / 2, behavior: "smooth" });
  };
  const zoom = () => {
    if (!spot || kind === "phone") return undefined;
    const [, x, y, sw, sh] = spot;
    const scale = Math.min(3, (0.92 * w) / sw, (0.7 * h) / sh);
    const move = (middle: number) => Math.min(0, Math.max(1 - scale, 0.5 - middle * scale)) * 100;
    return { transform: `translate(${move((x + sw / 2) / w)}%, ${move((y + sh / 2) / h)}%) scale(${scale})` };
  };
  return (
    <div className={s.proof} data-kind={p.visual.kind}>
      <div ref={shots} className={s.shots}>
        {screens.map((src, i) => (
          <div key={src} className={s.shot}>
            <div style={zoom()}>
              {/* eslint-disable-next-line @next/next/no-img-element -- static export, files are already sized */}
              <img src={src} width={w} height={h} loading="lazy" decoding="async" alt={`${c.screen} ${p.title}: ${p.rules[i]?.title ?? ""}`} />
              {spot?.[0] === i && <span style={{ left: `${(spot[1] / w) * 100}%`, top: `${(spot[2] / h) * 100}%`, width: `${(spot[3] / w) * 100}%`, height: `${(spot[4] / h) * 100}%` }} />}
            </div>
          </div>
        ))}
      </div>

      <div className={s.facts}>
        <div>
          <h3>{c.seeIt}</h3>
          <ul className={s.spots}>
            {p.rules.map((rule, i) => (
              <li key={rule.title}>
                <button type="button" aria-expanded={shown === i} onClick={() => show(i)} {...click("project_rule_shown", p.title)}>{rule.title}</button>
                {shown === i && <p>{rule.text}</p>}
              </li>
            ))}
          </ul>
        </div>
        <Fact title={c.result}>{result}</Fact>
        <Fact title={c.chose}>{choice}</Fact>
        <Fact title={c.made}>{p.artifacts.join(", ")}.</Fact>
        <p className={s.projectLinks}>
          <a href={`${demo}?lang=${lang}`} target="_blank" rel="noopener" className={s.dark} {...click("project_live_clicked", p.title)}>{lang === "vi" ? "Mở bản demo" : "Open the demo"}</a>
          <Link href={p.page!} {...click("project_page_clicked", p.title)}>{c.caseStudy}</Link>
          {p.repo && <a href={p.repo} target="_blank" rel="noopener noreferrer" {...click("project_repo_clicked", p.title)}>{c.code}</a>}
        </p>
        <p className={s.note}>{c.sample}</p>
      </div>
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

function Fact({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <h3>{title}</h3>
      <p>{children}</p>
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
