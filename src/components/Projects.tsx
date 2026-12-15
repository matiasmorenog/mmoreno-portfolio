"use client";

import { useCallback, useRef, useState, type KeyboardEvent } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { projects, type Locale, type UiCopy } from "@/content/site";
import { ProjectPreviewCarousel } from "@/components/ProjectPreviewCarousel";
import { ProjectModal } from "@/components/ProjectModal";
import { TechTags } from "@/components/TechTags";
import { attachTilt, canHoverTilt } from "@/lib/tilt";

gsap.registerPlugin(ScrollTrigger, useGSAP);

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

  useGSAP(
    () => {
      const section = sectionRef.current;
      const track = trackRef.current;
      const stage = stageRef.current;
      if (!section || !track || !stage) return;

      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: reduce)", () => {
        gsap.set(section, { clearProps: "autoAlpha" });
      });

      // Cards stick in the middle of the space left under the pinned title, so each
      // window stops there and the next one lands on top of it. A card too tall to
      // centre sticks just below the title instead.
      const head = stage.querySelector<HTMLElement>("[data-proj-head]");
      const stackCards = Array.from(track.querySelectorAll<HTMLElement>("[data-card]"));
      let lastBottom = 0;
      const fitStack = () => {
        if (!head) return;
        const below = (parseFloat(getComputedStyle(head).top) || 0) + head.offsetHeight + 12;
        const tallest = Math.max(0, ...stackCards.map((card) => card.offsetHeight));
        const room = window.innerHeight - below;
        const centred = below + (room - tallest) / 2 - 10;
        track.style.setProperty("--stack-top", `${Math.round(Math.max(below, centred))}px`);

        // Where the bottom of the last card sits once it reaches its spot.
        const last = stackCards[stackCards.length - 1];
        lastBottom = last ? (parseFloat(getComputedStyle(last).top) || 0) + last.offsetHeight : 0;
      };
      fitStack();
      const headSize = new ResizeObserver(() => {
        fitStack();
        ScrollTrigger.refresh();
      });
      if (head) headSize.observe(head);
      stackCards.forEach((card) => headSize.observe(card));
      const onResize = () => fitStack();
      window.addEventListener("resize", onResize);

      // Stacked cards: each card sticks a little lower than the previous one and
      // covers it; the one underneath shrinks and dims as the next arrives.
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // The last card never stays put (nothing comes after it), so once it
        // passes its spot the pinned title slides up with it, by the same
        // distance, instead of the card going under the title.
        if (head) {
          const follow = ScrollTrigger.create({
            trigger: track,
            start: "top bottom",
            end: "bottom top",
            onUpdate: () => {
              const past = track.getBoundingClientRect().bottom - lastBottom;
              gsap.set(head, { y: Math.min(0, past) });
            },
            onLeaveBack: () => gsap.set(head, { y: 0 }),
          });
          return () => {
            follow.kill();
            gsap.set(head, { clearProps: "transform" });
          };
        }
      });

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const cards = gsap.utils.toArray<HTMLElement>(track.querySelectorAll("[data-card]"));
        cards.forEach((card, index) => {
          if (index === cards.length - 1) return;
          gsap.fromTo(
            card,
            { scale: 1, filter: "brightness(1)" },
            {
              scale: 0.9,
              filter: "brightness(0.45)",
              transformOrigin: "top center",
              ease: "none",
              scrollTrigger: {
                trigger: cards[index + 1],
                start: "top bottom",
                end: () => `top ${track.style.getPropertyValue("--stack-top") || "30%"}`,
                scrub: true,
              },
            },
          );
        });
      });

      // Mouse only: the card leans toward the pointer, the screenshot and the
      // text slide against each other for depth, and the border lights up.
      const untilt = canHoverTilt()
        ? gsap.utils.toArray<HTMLElement>(track.querySelectorAll("[data-card]")).map((card) => {
            const media = card.querySelector<HTMLElement>("[data-card-media]");
            if (media) gsap.set(media, { scale: 1.06 });
            const untiltCard = attachTilt(card, {
              maxY: 8,
              maxX: 6,
              scale: 1,
              layers: [
                ["[data-card-media]", -16],
                ["[data-card-info]", 8],
              ],
            });
            // Keep the stacking shrink anchored at the top of the card.
            gsap.set(card, { transformOrigin: "top center" });
            return untiltCard;
          })
        : [];

      return () => {
        headSize.disconnect();
        window.removeEventListener("resize", onResize);
        untilt.forEach((fn) => fn());
        mm.revert();
      };
    },
    { scope: sectionRef },
  );

  return (
    <section
      ref={sectionRef}
      id="proyectos"
      aria-labelledby="proyectos-titulo"
      className="relative z-[1] scroll-mt-20 bg-[var(--section)]"
    >
      <div
        ref={stageRef}
        className="pb-[10vh] pt-24 lg:pt-28 motion-reduce:pb-16 motion-reduce:lg:py-28"
      >
        {/* The title stays pinned under the site header while the cards stack below it. */}
        <header
          data-proj-head="true"
          className="z-10 bg-[var(--section)] px-5 lg:px-[max(4vw,calc((100vw-1280px)/2))] motion-safe:sticky motion-safe:top-[64px] motion-safe:py-3 motion-safe:lg:py-5"
        >
          <p className="mb-2 text-[12px] lg:mb-4 font-semibold uppercase tracking-[0.18em] text-[var(--accent-ink)]">
            {copy.nav.projects}
          </p>
          <h2
            id="proyectos-titulo"
            className="reveal font-display text-[clamp(26px,4vw,52px)] font-extrabold leading-[1.02] tracking-[-0.035em] text-[var(--text)]"
          >
            {copy.projects.titleBefore}{" "}
            <span className="text-mark">{copy.projects.titleMark}</span>
          </h2>
          <p className="mt-2 max-w-[40ch] text-[14px] leading-snug text-[var(--text-2)] lg:mt-3.5 lg:text-[16px]">
            {copy.projects.subtitle}
          </p>
        </header>

        <div
          ref={trackRef}
          className="mx-auto mt-3 flex max-w-[1040px] flex-col gap-[12vh] px-5 lg:mt-5 lg:px-[4vw] xl:px-0 motion-reduce:gap-6 motion-reduce:lg:grid motion-reduce:lg:grid-cols-2"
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
                className="project-card trabajo-apilado group/card relative flex w-full cursor-pointer flex-col overflow-hidden rounded-[20px] border border-[var(--border)] bg-[var(--surface)] outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-ink)] transition-shadow duration-300 data-[hover=true]:shadow-[0_30px_70px_-30px_rgba(0,0,0,0.8)] motion-safe:sticky motion-safe:top-[calc(var(--stack-top,84px)+var(--i)*16px)] lg:max-h-[calc(100svh-var(--stack-top,104px)-40px)] motion-safe:lg:top-[calc(var(--stack-top,104px)+var(--i)*20px)]"
              >
                <span
                  aria-hidden
                  className="pointer-events-none absolute inset-0 z-[2] rounded-[inherit] opacity-0 transition-opacity duration-300 group-data-[hover=true]/card:opacity-100"
                  style={{
                    padding: "1.5px",
                    background:
                      "radial-gradient(260px circle at var(--gx, 50%) var(--gy, 50%), var(--accent), transparent 70%)",
                    WebkitMask: "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)",
                    WebkitMaskComposite: "xor",
                    maskComposite: "exclude",
                  }}
                />
                <div className="shrink-0 overflow-hidden">
                <div data-card-media="true">
                <ProjectPreviewCarousel
                  title={project.title}
                  demoUrl={project.demoUrl}
                  slides={slides}
                  previousLabel={copy.projects.previousImage}
                  nextLabel={copy.projects.nextImage}
                  openDemoLabel={`${copy.projects.openDemo}: ${project.title}`}
                  variant="card"
                  paused={openProjectId === project.id}
                />
                </div>
                </div>

                <div data-card-info="true" className="relative z-[1] flex flex-1 flex-col px-4 pb-4 pt-3 lg:px-5 lg:pb-5">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span aria-hidden className="font-mono text-[12px] tracking-[0.1em] text-[var(--accent-ink)]">
                      {String(index + 1).padStart(2, "0")} / {String(projects.length).padStart(2, "0")}
                    </span>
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
