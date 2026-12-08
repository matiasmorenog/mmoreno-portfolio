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
                className="project-card trabajo-apilado flex w-full flex-col overflow-hidden rounded-[20px] border border-[var(--border)] bg-[var(--surface)] lg:w-[min(52vw,760px,calc((100svh-260px)*1.55))] lg:max-h-[calc(100svh-132px)]"
              >
                <ProjectPreviewCarousel
                  title={project.title}
                  demoUrl={project.demoUrl}
                  slides={slides}
                  previousLabel={copy.projects.previousImage}
                  nextLabel={copy.projects.nextImage}
                  openDemoLabel={`${copy.projects.openDemo}: ${project.title}`}
                />

                <div className="flex flex-1 flex-col px-4 pb-4 pt-3 lg:px-5 lg:pb-5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full border border-[var(--border-strong)] px-3 py-0.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--text-2)]">
                      {localized.statusLabel}
                    </span>
                    <span className="text-[12px] text-[var(--text-3)]">{localized.category}</span>
                    {localized.productionSince ? (
                      project.productionUrl ? (
                        <a
                          href={project.productionUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="text-[12px] text-[var(--text-3)] underline underline-offset-2 transition-colors hover:text-[var(--accent-ink)]"
                          aria-label={`${localized.productionSince} (production)`}
                        >
                          {localized.productionSince}
                        </a>
                      ) : (
                        <span className="text-[12px] text-[var(--text-3)]">{localized.productionSince}</span>
                      )
                    ) : null}
                  </div>
                  <h3 className="mt-2 font-display text-[clamp(17px,1.7vw,21px)] font-semibold leading-tight tracking-[-0.02em] text-[var(--text)]">
                    {project.title}
                  </h3>
                  <p className="mt-1.5 max-w-[44ch] text-[13px] leading-snug text-[var(--text-2)]">
                    {localized.summary}
                  </p>
                  <TechTags labels={project.stack} />

                  <div className="mt-1.5">
                    <button
                      type="button"
                      aria-expanded={caseStudyOpen}
                      aria-controls={caseStudyPanelId}
                      onClick={() =>
                        setOpenCaseStudyId((current) => (current === project.id ? null : project.id))
                      }
                      className="inline-flex min-h-[32px] items-center rounded-[9px] px-0.5 text-[12px] font-semibold text-[var(--accent-ink)] outline-none transition-colors hover:text-[var(--text)] focus-visible:ring-2 focus-visible:ring-[var(--accent-ink)]"
                    >
                      {caseStudyOpen ? copy.projects.hideCaseStudy : copy.projects.viewCaseStudy}
                      <span aria-hidden="true" className="ml-1">
                        {caseStudyOpen ? "▴" : "▾"}
                      </span>
                    </button>
                    {caseStudyOpen ? (
                      <div
                        id={caseStudyPanelId}
                        className="mt-2 max-h-[22svh] space-y-2 overflow-y-auto border-t border-[var(--border)] pt-2"
                      >
                        <div>
                          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--accent-ink)]">
                            {copy.projects.problem}
                          </p>
                          <p className="mt-1 max-w-[58ch] text-[13px] leading-relaxed text-[var(--text-2)]">
                            {localized.problem}
                          </p>
                        </div>
                        <p className="max-w-[58ch] text-[13px] leading-relaxed text-[var(--text)]">
                          <span className="font-semibold text-[var(--accent-ink)]">{copy.projects.result}: </span>
                          {localized.result}
                        </p>
                        <p className="max-w-[58ch] text-[12px] leading-relaxed text-[var(--text-3)]">
                          <span className="font-semibold text-[var(--text-2)]">{copy.projects.role}: </span>
                          {localized.role}. {localized.usage}
                        </p>
                      </div>
                    ) : null}
                  </div>

                  <div className="mt-auto flex flex-wrap gap-2 pt-3">
                    <a
                      href={project.demoUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex min-h-[36px] items-center rounded-[10px] border border-[var(--border-strong)] px-3 text-[13px] font-semibold text-[var(--accent-ink)] outline-none transition-colors duration-200 hover:border-[var(--text)] hover:bg-[var(--wine)] hover:text-[var(--text)] focus-visible:ring-2 focus-visible:ring-[var(--accent-ink)]"
                    >
                      {copy.projects.demo}
                    </a>
                    {project.productionUrl ? (
                      <a
                        href={project.productionUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex min-h-[36px] items-center rounded-[10px] border border-[var(--border-strong)] px-3 text-[13px] font-semibold text-[var(--accent-ink)] outline-none transition-colors duration-200 hover:border-[var(--text)] hover:bg-[var(--wine)] hover:text-[var(--text)] focus-visible:ring-2 focus-visible:ring-[var(--accent-ink)]"
                      >
                        {copy.projects.production}
                      </a>
                    ) : null}
                    <a
                      href={project.repoUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex min-h-[36px] items-center rounded-[10px] border border-[var(--border-strong)] px-3 text-[13px] font-semibold text-[var(--accent-ink)] outline-none transition-colors duration-200 hover:border-[var(--text)] hover:bg-[var(--wine)] hover:text-[var(--text)] focus-visible:ring-2 focus-visible:ring-[var(--accent-ink)]"
                    >
                      {copy.projects.repo}
                    </a>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
