"use client";

import { useEffect, useRef, useState } from "react";
import { useLanguage } from "@/context/LanguageContext";
import type { DemoScreen } from "@/types";

type DemoLang = "en" | "vi";

const COPY: Record<DemoLang, { title: string; lead: string; full: string; screen: string }> = {
  en: {
    title: "Interactive demo",
    lead: "Click through the main flows with sample data. Nothing leaves your browser.",
    full: "Open full screen",
    screen: "Demo screen",
  },
  vi: {
    title: "Demo tương tác",
    lead: "Bấm thử các luồng chính với dữ liệu mẫu. Dữ liệu chỉ lưu trên trình duyệt của bạn.",
    full: "Mở toàn màn hình",
    screen: "Màn hình demo",
  },
};

/** Click-through demo embedded on a project page, one switch button per screen. */
export function DemoEmbed({ screens, title }: { screens: DemoScreen[]; title: string }) {
  const { language } = useLanguage();
  // The demo only ships Vietnamese and English.
  const siteLang: DemoLang = language === "vi" ? "vi" : "en";
  const [active, setActive] = useState(0);
  // Language picked inside the demo ({ site: the site language at that moment }); used for the next screen
  // the visitor opens. A later change of the site language wins again.
  const pickedInDemo = useRef<{ site: DemoLang; lang: DemoLang } | null>(null);
  const [tabLang, setTabLang] = useState<{ site: DemoLang; lang: DemoLang } | null>(null);
  const lang = tabLang?.site === siteLang ? tabLang.lang : siteLang;
  const copy = COPY[siteLang];
  const current = screens[active];
  const src = `${current.href}?lang=${lang}`;

  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== window.location.origin || e.data?.type !== "icare-lang") return;
      if (e.data.lang === "en" || e.data.lang === "vi") pickedInDemo.current = { site: siteLang, lang: e.data.lang };
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [siteLang]);

  const openScreen = (i: number) => {
    setActive(i);
    const picked = pickedInDemo.current;
    if (picked?.site === siteLang) setTabLang(picked);
  };

  return (
    <section id="demo" aria-labelledby="demo-title" className="mb-12 scroll-mt-24">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="demo-title" className="text-2xl font-bold tracking-tight text-foreground">
            {copy.title}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">{copy.lead}</p>
        </div>
        <a
          href={src}
          target="_blank"
          rel="noopener"
          className="text-sm font-semibold text-muted-foreground transition hover:text-foreground"
        >
          {copy.full} <span aria-hidden="true">↗</span>
        </a>
      </div>
      {screens.length > 1 ? (
        <div role="group" aria-label={copy.screen} className="mb-3 inline-flex flex-wrap gap-1 rounded-full border border-border/60 bg-secondary/30 p-1">
          {screens.map((s, i) => (
            <button
              key={s.href}
              type="button"
              aria-pressed={i === active}
              onClick={() => openScreen(i)}
              className={`rounded-full px-4 py-1.5 text-sm font-semibold transition ${
                i === active ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {siteLang === "vi" && s.labelVi ? s.labelVi : s.label}
            </button>
          ))}
        </div>
      ) : null}
      <div className="overflow-hidden rounded-3xl border border-border/60 bg-secondary/20">
        <iframe
          src={src}
          title={`${title}: ${current.label}`}
          loading="lazy"
          className="block h-[760px] w-full md:h-[880px]"
        />
      </div>
    </section>
  );
}
