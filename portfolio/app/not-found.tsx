"use client";

import Link from "next/link";

import { Container } from "@/components/ui/Container";
import { useLanguage } from "@/context/LanguageContext";

const COPY = {
  en: { title: "This page does not exist.", body: "The link may be old or mistyped. These still work:", home: "Home", projects: "Projects", cv: "CV", contact: "Contact" },
  vi: { title: "Trang này không có.", body: "Có thể link đã cũ hoặc gõ nhầm. Những trang này vẫn mở được:", home: "Trang chủ", projects: "Dự án", cv: "CV", contact: "Liên hệ" },
};

export default function NotFound() {
  const c = COPY[useLanguage().language === "vi" ? "vi" : "en"];
  return (
    <Container className="flex min-h-[75vh] flex-col justify-center py-20">
      <h1 className="text-4xl font-bold tracking-tight text-foreground md:text-6xl">{c.title}</h1>
      <p className="mt-6 text-lg text-foreground/80">{c.body}</p>
      <nav aria-label={c.title} className="mt-8 flex flex-wrap gap-3">
        {([[c.home, "/"], [c.projects, "/#projects"], [c.cv, "/resume/"], [c.contact, "/waitlist/"]] as const).map(([label, href], i) => (
          <Link key={href} href={href} className={`inline-flex min-h-11 items-center rounded-lg border px-5 font-semibold transition-colors ${i ? "border-border hover:border-foreground" : "border-primary bg-primary text-white hover:bg-primary/85"}`}>
            {label}
          </Link>
        ))}
      </nav>
    </Container>
  );
}
