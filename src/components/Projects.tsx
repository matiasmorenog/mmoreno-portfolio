"use client";

import { useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { projects, type Locale, type UiCopy } from "@/content/site";
import { ProjectPreviewCarousel } from "@/components/ProjectPreviewCarousel";
import { TechTags } from "@/components/TechTags";

gsap.registerPlugin(ScrollTrigger);

type ProjectsProps = {
  locale: Locale;
  copy: UiCopy;
};

export function Projects({ locale, copy }: ProjectsProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const sectionRef = useRef<HTMLElement | null>(null);
  const pinRef = useRef<HTMLDivElement | null>(null);
  const [openCaseStudyId, setOpenCaseStudyId] = useState<string | null>(null);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    const track = trackRef.current;
    const pin = pinRef.current;
    if (!section || !track || !pin) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      const desktop = window.matchMedia("(min-width: 1024px)").matches;

      if (desktop) {
        const getScroll = () => Math.max(0, track.scrollWidth - window.innerWidth + 64);
        gsap.to(track, {
          x: () => -getScroll(),
          ease: "none",
          scrollTrigger: {
            trigger: section,
            start: "top top",
            end: () => `+=${getScroll()}`,
            scrub: 0.3,
            pin,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        });
      } else {
        const cards = gsap.utils.toArray<HTMLElement>(track.querySelectorAll("[data-card]"));
        cards.forEach((card, index) => {
          if (index === cards.length - 1) return;
          gsap.fromTo(
            card,
            { scale: 1 },
            {
              scale: 0.93,
              transformOrigin: "top center",
              ease: "none",
              scrollTrigger: {
                trigger: cards[index + 1],
                start: "top bottom",
                end: "top 20%",
                scrub: true,
              },
            },
          );
        });
      }
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="proyectos"
      aria-labelledby="proyectos-titulo"
      className="relative scroll-mt-20 bg-[var(--section)]"
      style={{ zIndex: 12 }}
    >
      <div
        ref={pinRef}
        className="pb-16 pt-24 lg:flex lg:flex-col lg:justify-center lg:py-0 lg:pt-[72px] motion-safe:lg:h-svh motion-reduce:lg:py-28"
      >
        <header className="px-5 lg:px-[max(4vw,calc((100vw-1280px)/2))]">
          <p className="mb-4 text-[12px] font-semibold uppercase tracking-[0.18em] text-[var(--accent-ink)]">
            {copy.nav.projects}
          </p>
          <h2
            id="proyectos-titulo"
            className="reveal font-display text-[clamp(30px,4vw,52px)] font-extrabold leading-[1.02] tracking-[-0.035em] text-[var(--text)]"
          >
            {copy.projects.titleBefore}{" "}
            <span className="text-mark">{copy.projects.titleMark}</span>
          </h2>
        </header>

        <div
          ref={trackRef}
          className="mt-8 flex flex-col gap-6 px-5 pb-2 motion-reduce:lg:mt-10 motion-reduce:lg:grid motion-reduce:lg:grid-cols-2 motion-safe:lg:mt-10 motion-safe:lg:w-max motion-safe:lg:flex-row motion-safe:lg:gap-8 motion-safe:lg:px-[max(4vw,calc((100vw-1280px)/2))] motion-safe:lg:will-change-transform"
        >
          {projects.map((project, index) => {
            const localized = project[locale];
            const caseStudyOpen = openCaseStudyId === project.id;
            const caseStudyPanelId = `${project.id}-case-study`;
            const slides = project.previewImages.map((slide) => ({
              src: slide.src,
              alt: locale === "es" ? slide.altEs : slide.alt,
            }));

            return (
              <article
                key={project.id}
                data-card="true"
                style={{ ["--i" as string]: index }}
                className="project-card trabajo-apilado flex w-full flex-col rounded-[20px] border border-[var(--border)] bg-[var(--surface)] p-5 lg:w-[min(56vw,820px,calc((100svh-430px)*1.6))] lg:min-h-[min(72svh,720px)] lg:p-6"
              >
                <ProjectPreviewCarousel
                  title={project.title}
                  demoUrl={project.demoUrl}
                  slides={slides}
                  previousLabel={copy.projects.previousImage}
                  nextLabel={copy.projects.nextImage}
                  openDemoLabel={`${copy.projects.openDemo}: ${project.title}`}
                />

                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full border border-[var(--border-strong)] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--text-2)]">
                    {localized.statusLabel}
                  </span>
                  <span className="text-[13px] text-[var(--text-3)]">{localized.category}</span>
                </div>
                <h3 className="mt-5 font-display text-[clamp(19px,2vw,24px)] font-semibold leading-tight tracking-[-0.02em] text-[var(--text)]">
                  {project.title}
                </h3>
                {localized.productionSince ? (
                  project.productionUrl ? (
                    <a
                      href={project.productionUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-2 text-[13px] text-[var(--text-3)] underline underline-offset-2 transition-colors hover:text-[var(--accent-ink)]"
                      aria-label={`${localized.productionSince} (production)`}
                    >
                      {localized.productionSince}
                    </a>
                  ) : (
                    <p className="mt-2 text-[13px] text-[var(--text-3)]">{localized.productionSince}</p>
                  )
                ) : null}
                <p className="mt-4 max-w-[52ch] text-[15px] leading-relaxed text-[var(--text-2)]">
                  {localized.summary}
                </p>
                <TechTags labels={project.stack} />
                <p className="mt-6 text-[14px] leading-relaxed text-[var(--text)]">
                  <span className="font-semibold text-[var(--accent-ink)]">{copy.projects.result}: </span>
                  {localized.result}
                </p>

                <div className="mt-3">
                  <button
                    type="button"
                    aria-expanded={caseStudyOpen}
                    aria-controls={caseStudyPanelId}
                    onClick={() =>
                      setOpenCaseStudyId((current) => (current === project.id ? null : project.id))
                    }
                    className="inline-flex min-h-[40px] items-center rounded-[9px] px-1 text-[13px] font-semibold text-[var(--accent-ink)] outline-none transition-colors hover:text-[var(--text)] focus-visible:ring-2 focus-visible:ring-[var(--accent-ink)]"
                  >
                    {caseStudyOpen ? copy.projects.hideCaseStudy : copy.projects.viewCaseStudy}
                    <span aria-hidden="true" className="ml-1">
                      {caseStudyOpen ? "▴" : "▾"}
                    </span>
                  </button>
                  {caseStudyOpen ? (
                    <div
                      id={caseStudyPanelId}
                      className="mt-3 space-y-3 border-t border-[var(--border)] pt-3"
                    >
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--accent-ink)]">
                          {copy.projects.problem}
                        </p>
                        <p className="mt-1.5 max-w-[58ch] text-[14px] leading-relaxed text-[var(--text-2)]">
                          {localized.problem}
                        </p>
                      </div>
                      <p className="max-w-[58ch] text-[13px] leading-relaxed text-[var(--text-3)]">
                        <span className="font-semibold text-[var(--text-2)]">{copy.projects.role}: </span>
                        {localized.role}. {localized.usage}
                      </p>
                    </div>
                  ) : null}
                </div>

                <div className="mt-auto flex flex-wrap gap-3 pt-8">
                  <a
                    href={project.demoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-[44px] items-center rounded-[10px] border border-[var(--border-strong)] px-4 text-[14px] font-semibold text-[var(--accent-ink)] outline-none transition-colors duration-200 hover:border-[var(--text)] hover:bg-[var(--wine)] hover:text-[var(--text)] focus-visible:ring-2 focus-visible:ring-[var(--accent-ink)]"
                  >
                    {copy.projects.demo}
                  </a>
                  {project.productionUrl ? (
                    <a
                      href={project.productionUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex min-h-[44px] items-center rounded-[10px] border border-[var(--border-strong)] px-4 text-[14px] font-semibold text-[var(--accent-ink)] outline-none transition-colors duration-200 hover:border-[var(--text)] hover:bg-[var(--wine)] hover:text-[var(--text)] focus-visible:ring-2 focus-visible:ring-[var(--accent-ink)]"
                    >
                      {copy.projects.production}
                    </a>
                  ) : null}
                  <a
                    href={project.repoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-[44px] items-center rounded-[10px] border border-[var(--border-strong)] px-4 text-[14px] font-semibold text-[var(--accent-ink)] outline-none transition-colors duration-200 hover:border-[var(--text)] hover:bg-[var(--wine)] hover:text-[var(--text)] focus-visible:ring-2 focus-visible:ring-[var(--accent-ink)]"
                  >
                    {copy.projects.repo}
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
