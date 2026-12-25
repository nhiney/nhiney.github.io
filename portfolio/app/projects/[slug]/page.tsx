import { notFound } from "next/navigation";
import Image from "next/image";
import { MDXRemote } from "next-mdx-remote/rsc";
import { Container } from "@/components/ui/Container";
import { Section } from "@/components/ui/Section";
import { FadeIn } from "@/components/ui/FadeIn";
import { components } from "@/components/mdx/MDXComponents";
import { DemoEmbed } from "@/components/projects/DemoEmbed";
import { CaseDetails, CaseNext, CaseStory } from "@/components/projects/CaseStory";
import { HOME_PROJECTS } from "@/components/home/homeProjects";
import { getPostBySlug, getSlugs, Post } from "@/lib/mdx";
import { formatDate } from "@/lib/utils";
import { SITE_CONFIG } from "@/lib/constants";
import { Metadata } from "next";

interface ProjectPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const slugs = getSlugs("projects");
  return slugs.map((slug) => ({
    slug: slug.replace(/\.mdx?$/, ""),
  }));
}

export async function generateMetadata({ params }: ProjectPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = await getPostBySlug("projects", slug) as Post | null;

  if (!project) return {};

  const ogImage = `${SITE_CONFIG.url}/og/projects/${slug}.png`;

  return {
    title: project.title,
    description: project.description,
    alternates: {
      canonical: `/projects/${slug}/`,
    },
    openGraph: {
      title: project.title,
      description: project.description,
      type: "article",
      url: `${SITE_CONFIG.url}/projects/${slug}/`,
      images: [
        {
          url: ogImage,
          secureUrl: ogImage,
          width: 1200,
          height: 630,
          type: "image/png",
          alt: project.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: project.title,
      description: project.description,
      images: [{ url: ogImage, alt: project.title }],
    },
  };
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const { slug } = await params;
  const project = await getPostBySlug("projects", slug);

  if (!project) notFound();

  // The three products of the homepage open with their story; older projects keep the plain header.
  const story = HOME_PROJECTS.en.findIndex((p) => p.page === `/projects/${slug}/`);
  // "#" is the placeholder some project files use while no demo exists yet.
  const demo = project.demo && project.demo !== "#" ? project.demo : null;
  const screens = project.demoScreens?.length ? project.demoScreens : null;
  const facts = [
    ["Problem", project.problem],
    ["My role", project.role],
    ["Impact", project.impact],
  ].filter((f): f is [string, string] => Boolean(f[1]));

  const url = `${SITE_CONFIG.url}/projects/${slug}/`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CreativeWork",
        "@id": `${url}#project`,
        url,
        name: project.title,
        description: project.description,
        image: `${SITE_CONFIG.url}/og/projects/${slug}.png`,
        dateCreated: project.date,
        inLanguage: Object.keys(project.i18n ?? { en: 1 }),
        keywords: project.tags?.join(", "),
        creator: { "@type": "Person", "@id": `${SITE_CONFIG.url}/#person`, name: SITE_CONFIG.fullName, url: SITE_CONFIG.url },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: SITE_CONFIG.fullName, item: SITE_CONFIG.url },
          { "@type": "ListItem", position: 2, name: project.title, item: url },
        ],
      },
    ],
  };

  return (
    <Container>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Section className={story >= 0 ? "py-8 md:py-12" : "py-20 md:py-28"}>
        <FadeIn>
          {story >= 0 ? (
            <CaseStory index={story} />
          ) : (
            <>
              <div className="mb-12 grid items-center gap-10 md:grid-cols-[minmax(0,1fr)_320px]">
                <div className="flex flex-col space-y-5">
                  <h1 className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
                    {project.title}
                  </h1>
                  <p className="text-lg leading-relaxed text-muted-foreground">{project.description}</p>
                  <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                    <time dateTime={project.date as string}>{formatDate(project.date as string)}</time>
                    <span>•</span>
                    <span>{project.readingTime}</span>
                  </div>
                  {project.tags?.length ? (
                    <div className="flex flex-wrap gap-2">
                      {project.tags.map((tag) => (
                        <span key={tag} className="rounded-full border border-border/60 bg-secondary/40 px-2.5 py-0.5 text-xs font-medium text-foreground/80">
                          {tag}
                        </span>
                      ))}
                    </div>
                  ) : null}
                  {demo || project.github ? (
                    <div className="flex flex-wrap gap-3 pt-1">
                      {demo ? (
                        <a href={screens ? "#demo" : demo} className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition hover:opacity-90">
                          Try the interactive demo <span aria-hidden="true">{screens ? "↓" : "→"}</span>
                        </a>
                      ) : null}
                      {project.github ? (
                        <a href={project.github} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full border border-border px-5 py-2.5 text-sm font-semibold text-foreground transition hover:bg-secondary/60">
                          Source code <span aria-hidden="true">↗</span>
                        </a>
                      ) : null}
                    </div>
                  ) : null}
                </div>
                {project.image ? (
                  <div className="relative mx-auto h-[420px] w-full max-w-[320px] overflow-hidden rounded-3xl border border-border/60 bg-secondary/30">
                    <Image src={project.image} alt={`${project.title} screenshot`} fill sizes="320px" loading="eager" className="object-contain p-4" />
                  </div>
                ) : null}
              </div>
              {facts.length ? (
                <dl className="mb-12 grid gap-4 md:grid-cols-3">
                  {facts.map(([label, text]) => (
                    <div key={label} className="rounded-2xl border border-border/60 bg-secondary/20 p-5">
                      <dt className="mb-2 text-xs font-semibold uppercase tracking-widest text-muted-foreground">{label}</dt>
                      <dd className="text-sm leading-relaxed text-foreground">{text}</dd>
                    </div>
                  ))}
                </dl>
              ) : null}
            </>
          )}
          {screens ? <DemoEmbed screens={screens} title={project.title} /> : null}
          {story >= 0 ? (
            <CaseDetails
              bodies={Object.fromEntries(
                Object.entries(project.i18n ?? {}).map(([lang, text]) => [lang, <MDXRemote key={lang} source={text.content} components={components} />]),
              )}
            />
          ) : (
            <div className="prose prose-zinc dark:prose-invert max-w-none">
              <MDXRemote source={project.content as string} components={components} />
            </div>
          )}
          {story >= 0 ? <CaseNext index={story} /> : null}
        </FadeIn>
      </Section>
    </Container>
  );
}
