"use client";

import { Fragment, useEffect, useRef, useState, type CSSProperties, type RefObject } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Scan } from "lucide-react";

import { SITE_CONFIG } from "@/lib/constants";
import type { HomeProject, ProductRule } from "../homeProjects";
import type { JourneyCopy, Principle } from "./journeyCopy";
import s from "./frames.module.css";

/** Seconds on each rule while the frame plays through them by itself. */
const DWELL = 3.2;
const LAYOUTS = ["lead", "right", "left"] as const;

const click = (event: string, label: string) => ({ "data-analytics-event": event, "data-analytics-label": label });
/** Vietnamese writes decimals with a comma (99,5%). */
export const localNumber = (value: string, lang: string) => (lang === "vi" ? value.replace(/(\d)\.(\d)/g, "$1,$2") : value);
const slug = (title: string) => title.toLowerCase();

/** The three products on the first screen: their real screens together, three results. Pointing at a result shows that product alone (frames.module.css). */
export function Showcase({ projects, lang }: { projects: HomeProject[]; lang: string }) {
  return (
    <div className={`${s.frames} ${s.showcase}`}>
      <div className={s.shots} aria-hidden="true">
        <div data-kind="all">
          {[1, 0, 2].map((i) => {
            const { src, size } = projects[i].visual, img = src.at(i === 2 ? 1 : 0)!;
            return <img key={i} src={img} alt="" width={size[0]} height={size[1]} />; // eslint-disable-line @next/next/no-img-element -- static export, pre-sized webp
          })}
        </div>
        {projects.map(({ title, visual: { kind, src, size } }) => (
          <div key={title} data-kind={kind} data-project={slug(title)}>
            {/* eslint-disable-next-line @next/next/no-img-element -- static export, pre-sized webp */}
            {src.map((img) => <img key={img} src={img} alt="" width={size[0]} height={size[1]} loading="lazy" />)}
          </div>
        ))}
      </div>
      <ul>
        {projects.map((p) => (
          <li key={p.title}>
            <a href={`#${slug(p.title)}`} {...click("page_section_clicked", p.title)}>
              <b>{p.title}</b>
              <span>{p.subtitle}</span>
              <span><strong>{localNumber(p.outcome.value, lang)}</strong> {p.outcome.short}</span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** One large sentence; a close-up of each product sits in it like a word. */
export function Audience({ c, projects }: { c: JourneyCopy; projects: HomeProject[] }) {
  return (
    <div className={s.frames}>
      <h2 className={s.audience}>
        <span>{c.wind.lead} </span>
        {c.wind.groups.map((group, i) => {
          const { title, visual } = projects[i], [first, ...rest] = group.split(" ");
          return (
            <Fragment key={group}>
              <a href={`#${slug(title)}`} data-group={i + 1} {...click("page_section_clicked", title)}>
                {/* The picture never ends a line without its first word. */}
                <span className={s.nowrap}>
                  <span className={s.chip} data-project={slug(title)} style={{ backgroundImage: `url(${visual.src.at(i === 2 ? 1 : 0)})` }} aria-hidden="true" />
                  {first}
                </span>{" "}
                {rest.join(" ")}
              </a>{" "}
            </Fragment>
          );
        })}
      </h2>
    </div>
  );
}

export function Experience({ c, projects, lang }: { c: JourneyCopy; projects: HomeProject[]; lang: string }) {
  const t = c.experience, rows = t.rows;
  return (
    <section id="experience" className={`${s.frames} ${s.section}`} aria-labelledby="experience-title">
      <div className={s.split}>
        <header>
          <h2 id="experience-title" className={s.splitTitle}>{t.title}</h2>
          <p className={s.lead}>{t.lead}</p>
        </header>
        <ul className={s.ledger}>
          {rows.map((row, i) => {
            const p = projects[i];
            return (
              <li key={row.where} data-product={p ? "" : undefined}>
                <span className={s.ledgerDate}>{row.when}</span>
                <div className={s.ledgerMain}>
                  <h3>{p ? <a href={`#${slug(p.title)}`}>{p.title}</a> : row.href ? <Link href={row.href}>{row.what}</Link> : row.what}</h3>
                  <span>{p ? p.role : row.where}</span>
                  <small>{row.body}</small>
                </div>
                {p && <span className={s.ledgerEnd}><strong>{localNumber(p.outcome.value, lang)}</strong> {p.outcome.short}</span>}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

export function WorkTitle({ c }: { c: JourneyCopy }) {
  return (
    <header className={`${s.frames} ${s.work}`}>
      <h2 className={s.h2}>{c.work.title} <span>{c.work.lead}</span></h2>
    </header>
  );
}

/** Moves the camera to one rule on the screenshot and closes a frame around it. */
function aim(stage: HTMLElement, rule: ProductRule | null, imageWidth: number) {
  const [camera, frame] = Array.from(stage.children) as HTMLElement[];
  if (!rule) {
    camera.style.transform = "";
    frame.style.opacity = "0";
    return;
  }
  const [index, x, y, w, h] = rule.at, pad = 10, edge = 24;
  const screen = camera.children[index] as HTMLElement, unit = screen.offsetWidth / imageWidth;
  const { clientWidth: W, clientHeight: H } = stage;
  // Close enough to read, never past the screenshot's own resolution.
  const zoom = Math.max(1, Math.min(Math.max(1, 0.8 / unit), (W * 0.8) / (w * unit), (H * 0.66) / (h * unit)));
  const cx = (screen.offsetLeft + (x + w / 2) * unit) * zoom, cy = (screen.offsetTop + (y + h / 2) * unit) * zoom;
  // Centre the spot, but never slide past the right or bottom edge of a lone screenshot.
  const alone = camera.children.length === 1;
  const left = alone ? Math.max(W / 2 - cx, W - edge - (screen.offsetLeft + screen.offsetWidth) * zoom) : W / 2 - cx;
  const top = alone ? Math.max(H / 2 - cy, H - (screen.offsetTop + screen.offsetHeight) * zoom) : H / 2 - cy;
  const width = w * unit * zoom + pad * 2, height = h * unit * zoom + pad * 2;
  camera.style.transform = `translate(${left}px, ${top}px) scale(${zoom})`;
  Object.assign(frame.style, { opacity: "1", width: `${width}px`, height: `${height}px`, transform: `translate(${left + cx - width / 2}px, ${top + cy - height / 2}px)` });
}

/** Plays through the rules once when the screens come into view; picking a rule stops that. */
function useRuleTour(stage: RefObject<HTMLElement | null>, rules: ProductRule[], imageWidth: number) {
  const [active, setActive] = useState<number | null>(null);
  const [touring, setTouring] = useState(false);
  const picked = useRef(false);

  useEffect(() => {
    const el = stage.current!, place = () => aim(el, active === null ? null : rules[active], imageWidth);
    place();
    const sizes = new ResizeObserver(place);
    sizes.observe(el);
    return () => sizes.disconnect();
  }, [stage, active, rules, imageWidth]);

  useEffect(() => {
    if (!touring || active === null) return;
    const next = window.setTimeout(() => {
      const more = active + 1 < rules.length;
      setActive(more ? active + 1 : null);
      setTouring(more);
    }, DWELL * 1000);
    return () => window.clearTimeout(next);
  }, [active, touring, rules.length]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Starts once the middle of the screens has passed the lower third of the window.
    const seen = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      seen.disconnect();
      if (picked.current) return;
      setActive(0);
      setTouring(true);
    }, { threshold: 0.5, rootMargin: "0px 0px -12% 0px" });
    seen.observe(stage.current!);
    return () => seen.disconnect();
  }, [stage]);

  /** Picking the open rule again goes back to the whole screen. */
  const pick = (i: number) => {
    picked.current = true;
    setTouring(false);
    setActive(i === active && !touring ? null : i);
  };
  return { active, touring, pick };
}

/** One ruled frame per product: name, result, real screens, the rules they show, the problem, what she produced, links.
 *  On the product's own page (`own`) it is the page's heading and the demo is further down. */
export function ProjectFrame({ project: p, index, count, demo, c, lang, own = false }: { project: HomeProject; index: number; count: number; demo: string; c: JourneyCopy; lang: string; own?: boolean }) {
  const Title = own ? "h1" : "h3";
  const stage = useRef<HTMLAnchorElement>(null);
  const { kind, src, size } = p.visual, id = slug(p.title);
  const { active, touring, pick } = useRuleTour(stage, p.rules, size[0]);
  return (
    <div className={`${s.frames} ${s.sheets}`}>
      <div className={s.sheet} data-sheet={LAYOUTS[index]}>
        <div className={s.cellHead}>
          <p className={s.sheetMeta}>
            <span>{index + 1}/{count}</span>
            <span>{p.period}</span>
            {p.status && <span data-tone={p.status.tone}>{p.status.label}</span>}
          </p>
          <Title id={`${id}-title`} className={s.sheetTitle}>{p.title}</Title>
          <p className={s.sheetSub}>{p.subtitle}</p>
          <p className={s.sheetRole}>{p.role}</p>
        </div>

        <p className={s.cellMetric}>
          <strong>{localNumber(p.outcome.value, lang)}</strong>
          <span>{localNumber(p.outcome.label, lang)}</span>
        </p>

        {/* Repeats the case-study link for the mouse, so keyboards and screen readers skip it. */}
        <Link ref={stage} href={own ? "#demo" : p.page!} className={s.stage} data-kind={kind} data-project={id} tabIndex={-1} aria-hidden="true">
          <span className={s.camera}>
            {src.map((img) => (
              <span key={img} className={s.screen}>
                {/* eslint-disable-next-line @next/next/no-img-element -- static export, pre-sized webp */}
                <img src={img} alt="" width={size[0]} height={size[1]} loading="lazy" decoding="async" />
              </span>
            ))}
          </span>
          <span className={s.focusFrame} />
        </Link>

        <ul className={s.cellRules} style={{ "--dwell": `${DWELL}s` } as CSSProperties}>
          {p.rules.map((rule, i) => (
            <li key={rule.title}>
              <button type="button" className={s.rule} aria-pressed={i === active} data-touring={(touring && i === active) || undefined} onClick={() => pick(i)} {...click("project_rule_shown", p.title)}>
                <strong>{rule.title} <Scan aria-hidden="true" /></strong>
                <span>{rule.text}</span>
              </button>
            </li>
          ))}
        </ul>

        <p className={s.cellProblem}><strong>{c.work.problem}</strong>{p.problem}</p>
        <p className={s.cellMade}><strong>{c.made}</strong>{p.artifacts.join(", ")}. <Link href={own ? "#flow" : `${p.page}#flow`} {...click("project_flow_clicked", p.title)}>{c.flow}</Link></p>

        <div className={s.cellLinks}>
          <a href={own ? "#demo" : `${demo}?lang=${lang}`} target={own ? undefined : "_blank"} rel="noopener" className={s.btnPrimary} {...click("project_live_clicked", p.title)}>{c.work.demo} <ArrowUpRight aria-hidden="true" /></a>
          {!own && <Link href={p.page!} className={s.btnGhost} {...click("project_page_clicked", p.title)}>{c.caseStudy} <ArrowRight aria-hidden="true" /></Link>}
          {p.repo && <a href={p.repo} target="_blank" rel="noopener noreferrer" className={s.textLink} {...click("project_repo_clicked", p.title)}>{c.code} <ArrowUpRight aria-hidden="true" /></a>}
        </div>
      </div>
    </div>
  );
}

/** What a job description asks for, and where she did it in each product. */
export function Proof({ c, projects }: { c: JourneyCopy; projects: HomeProject[] }) {
  const t = c.proof;
  return (
    <section id="skills" className={`${s.frames} ${s.sheets} ${s.proof}`} aria-labelledby="proof-title">
      <h2 id="proof-title" className={s.h2}>{t.title} <span>{t.lead}</span></h2>
      <table>
        <thead>
          <tr>
            <th scope="col">{t.skill}</th>
            {projects.map((p) => <th key={p.title} scope="col"><Link href={p.page!} {...click("project_page_clicked", p.title)}>{p.title}</Link></th>)}
          </tr>
        </thead>
        <tbody>
          {t.rows.map(([skill, ...did]) => (
            <tr key={skill}>
              <th scope="row">{skill}</th>
              {did.map((text, i) => <td key={projects[i].title} data-label={projects[i].title}>{text}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

/** What the three products have in common: the belief, the choice that proves it, and its price. */
export function Principles({ c, projects }: { c: JourneyCopy; projects: HomeProject[] }) {
  const t = c.principles;
  return (
    <section className={`${s.frames} ${s.sheets} ${s.principles}`} aria-labelledby="principles-title">
      <h2 id="principles-title" className={s.h2}>{t.title} <span>{t.lead}</span></h2>
      <ol>
        {t.items.map((item, i) => (
          <li key={item.line}>
            <div>
              <h3>{item.line}</h3>
              <a href={`#${slug(projects[i].title)}`}>{projects[i].title}</a>
            </div>
            <Decision item={item} c={c} />
          </li>
        ))}
      </ol>
    </section>
  );
}

export function Decision({ item, c }: { item: Principle; c: JourneyCopy }) {
  return (
    <dl className={s.decision}>
      <div><dt>{c.principles.chose}</dt><dd>{item.choice}</dd></div>
      <div data-price=""><dt>{c.principles.price}</dt><dd>{item.price}</dd></div>
    </dl>
  );
}

export function More({ c }: { c: JourneyCopy }) {
  return (
    <div className={`${s.frames} ${s.sheets}`}>
      <p className={s.more}>
        <span>{c.sample} {c.work.others}</span>
        <a href={SITE_CONFIG.links.github} target="_blank" rel="noopener noreferrer" {...click("contact_channel_clicked", "github_more")}>{c.work.github} <ArrowUpRight aria-hidden="true" /></a>
      </p>
    </div>
  );
}
