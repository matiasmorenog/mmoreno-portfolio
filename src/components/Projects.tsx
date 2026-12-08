"use client";

import { useCallback, useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { projects, type Locale, type UiCopy } from "@/content/site";
import { ProjectPreviewCarousel } from "@/components/ProjectPreviewCarousel";
import { ProjectModal } from "@/components/ProjectModal";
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
  const [openProjectId, setOpenProjectId] = useState<string | null>(null);

  const openProject = projects.find((project) => project.id === openProjectId) ?? null;
  const closeModal = useCallback(() => setOpenProjectId(null), []);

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
            const slides = project.previewImages.map((slide) => ({
              src: slide.src,
              alt: locale === "es" ? slide.altEs : slide.alt,
            }));

            const openThis = () => setOpenProjectId(project.id);
            const onCardKeyDown = (event: KeyboardEvent<HTMLElement>) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                openThis();
              }
            };

            return (
              <article
                key={project.id}
                data-card="true"
                style={{ ["--i" as string]: index }}
                role="button"
                tabIndex={0}
                aria-haspopup="dialog"
                aria-label={`${copy.projects.openProject}: ${project.title}`}
                onClick={openThis}
                onKeyDown={onCardKeyDown}
                className="project-card trabajo-apilado flex w-full cursor-pointer flex-col overflow-hidden rounded-[20px] border border-[var(--border)] bg-[var(--surface)] outline-none transition-[border-color,transform] duration-200 hover:border-[var(--border-strong)] focus-visible:ring-2 focus-visible:ring-[var(--accent-ink)] sm:flex-row sm:items-stretch lg:h-[min(56svh,500px)] lg:w-[min(78vw,980px)] lg:max-h-[calc(100svh-150px)]"
              >
                <div className="relative min-h-[min(38svh,300px)] w-full shrink-0 overflow-hidden sm:min-h-0 sm:w-auto sm:flex-[1.75]">
                  <ProjectPreviewCarousel
                    title={project.title}
                    demoUrl={project.demoUrl}
                    slides={slides}
                    previousLabel={copy.projects.previousImage}
                    nextLabel={copy.projects.nextImage}
                    openDemoLabel={`${copy.projects.openDemo}: ${project.title}`}
                    variant="card"
                  />
                </div>

                <div className="flex w-full flex-col justify-center px-4 py-4 sm:w-[min(38%,300px)] sm:flex-none sm:px-5 sm:py-5 lg:w-[min(34%,280px)]">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full border border-[var(--border-strong)] px-3 py-0.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--text-2)]">
                      {localized.statusLabel}
                    </span>
                    <span className="text-[12px] text-[var(--text-3)]">{localized.category}</span>
                  </div>
                  <h3 className="mt-2.5 font-display text-[clamp(18px,1.8vw,24px)] font-semibold leading-tight tracking-[-0.02em] text-[var(--text)]">
                    {project.title}
                  </h3>
                  <p className="mt-2 max-w-[36ch] text-[13px] leading-snug text-[var(--text-2)]">
                    {localized.summary}
                  </p>
                  <TechTags labels={project.stack} />
                  <p className="mt-auto pt-4 text-[12px] font-semibold text-[var(--accent-ink)]">
                    {copy.projects.openProject}
                    <span aria-hidden="true" className="ml-1">
                      →
                    </span>
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {openProject ? (
        <ProjectModal project={openProject} locale={locale} copy={copy} onClose={closeModal} />
      ) : null}
    </section>
  );
}
