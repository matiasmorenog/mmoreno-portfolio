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
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [openProjectId, setOpenProjectId] = useState<string | null>(null);

  const openProject = projects.find((project) => project.id === openProjectId) ?? null;
  const closeModal = useCallback(() => setOpenProjectId(null), []);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    const track = trackRef.current;
    const stage = stageRef.current;
    if (!section || !track || !stage) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      gsap.set(section, { clearProps: "autoAlpha" });
      return;
    }

    const ctx = gsap.context(() => {
      const desktop = window.matchMedia("(min-width: 1024px)").matches;

      if (desktop) {
        // Magui: CSS sticky stage + x scrub (no ST pin). Horizontal runway after hero crossfade.
        // With few cards, start far right (pl + positive x) so travel stays noticeable.
        const startX = () => Math.round(window.innerWidth * 0.28);
        const getTravel = () => {
          const overflow = Math.max(0, track.scrollWidth - window.innerWidth);
          // End a bit past the last card; floor so 2-card sets still scrub ~0.85–1vw of travel.
          return Math.max(Math.round(window.innerWidth * 0.85), overflow + startX() + 96);
        };
        const syncHeight = () => {
          section.style.height = `${window.innerHeight + getTravel()}px`;
        };
        syncHeight();

        gsap.fromTo(
          track,
          { x: () => startX() },
          {
            x: () => startX() - getTravel(),
            ease: "none",
            scrollTrigger: {
              trigger: section,
              start: "top top",
              end: "bottom bottom",
              scrub: 0.3,
              invalidateOnRefresh: true,
              onRefreshInit: syncHeight,
            },
          },
        );

        const onResize = () => {
          syncHeight();
          ScrollTrigger.refresh();
        };
        window.addEventListener("resize", onResize);
        return () => window.removeEventListener("resize", onResize);
      }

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
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="proyectos"
      aria-labelledby="proyectos-titulo"
      className="relative z-[1] scroll-mt-20 bg-[var(--section)]"
    >
      <div
        ref={stageRef}
        className="pb-16 pt-24 lg:flex lg:flex-col lg:justify-center lg:py-0 lg:pt-[72px] motion-safe:lg:sticky motion-safe:lg:top-0 motion-safe:lg:h-svh motion-reduce:lg:py-28"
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
          className="mt-8 flex flex-col gap-6 px-5 pb-2 motion-reduce:lg:mt-10 motion-reduce:lg:grid motion-reduce:lg:grid-cols-2 motion-safe:lg:mt-10 motion-safe:lg:w-max motion-safe:lg:flex-row motion-safe:lg:gap-8 motion-safe:lg:pl-[min(48vw,620px)] motion-safe:lg:pr-[min(32vw,420px)] motion-safe:lg:will-change-transform"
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
                className="project-card trabajo-apilado flex w-full cursor-pointer flex-col overflow-hidden rounded-[20px] border border-[var(--border)] bg-[var(--surface)] outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-ink)] lg:w-[min(56vw,720px)] lg:max-h-[calc(100svh-140px)]"
              >
                <ProjectPreviewCarousel
                  title={project.title}
                  demoUrl={project.demoUrl}
                  slides={slides}
                  previousLabel={copy.projects.previousImage}
                  nextLabel={copy.projects.nextImage}
                  openDemoLabel={`${copy.projects.openDemo}: ${project.title}`}
                  variant="card"
                />

                <div className="relative z-[1] flex flex-1 flex-col px-4 pb-4 pt-3 lg:px-5 lg:pb-5">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h3 className="font-display text-[clamp(17px,1.7vw,22px)] font-semibold leading-tight tracking-[-0.02em] text-[var(--text)]">
                      {project.title}
                    </h3>
                    <span className="rounded-full border border-[var(--border-strong)] px-3 py-0.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--text-2)]">
                      {localized.statusLabel}
                    </span>
                  </div>
                  <p className="mt-1 text-[12px] text-[var(--text-3)]">{localized.category}</p>
                  <p className="mt-1.5 max-w-[44ch] text-[13px] leading-snug text-[var(--text-2)]">
                    {localized.summary}
                  </p>
                  <TechTags labels={project.stack} />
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
