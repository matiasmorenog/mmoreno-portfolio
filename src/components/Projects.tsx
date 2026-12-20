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
import { PROJECTS_ANIM, type ProjectsAnim } from "@/lib/projectsAnim";

gsap.registerPlugin(ScrollTrigger, useGSAP);

type ProjectsProps = {
  locale: Locale;
  copy: UiCopy;
  /** How the cards come in; see src/lib/projectsAnim.ts. */
  anim?: ProjectsAnim;
};

// Layout per animation. "pila" and "compacta" stack sticky cards under a pinned
// title; "carrusel" pins the section and slides the cards sideways; "grilla" and
// "foco" leave the cards in the normal flow.
const TRACK_CLASS: Record<ProjectsAnim, string> = {
  pila: "mx-auto mt-3 flex max-w-[1040px] flex-col gap-[12vh] [--stack-step:34px] lg:[--stack-step:44px] px-5 lg:mt-5 lg:px-[4vw] xl:px-0 motion-reduce:gap-6 motion-reduce:lg:grid motion-reduce:lg:grid-cols-2",
  compacta:
    "mx-auto mt-3 flex max-w-[1040px] flex-col gap-[12vh] [--stack-step:12px] lg:[--stack-step:16px] px-5 lg:mt-5 lg:px-[4vw] xl:px-0 motion-reduce:gap-6 motion-reduce:lg:grid motion-reduce:lg:grid-cols-2",
  carrusel:
    "mt-4 flex w-max flex-row items-stretch gap-4 px-5 lg:mt-6 lg:gap-7 lg:px-[max(4vw,calc((100vw-1280px)/2))]",
  grilla: "mx-auto mt-6 grid max-w-[1120px] grid-cols-1 gap-6 px-5 lg:mt-8 lg:grid-cols-2 lg:gap-7 lg:px-[4vw] xl:px-0",
  foco: "mx-auto mt-6 flex max-w-[880px] flex-col gap-10 px-5 lg:mt-8 lg:gap-14 lg:px-[4vw] xl:px-0",
};

const STACK_CARD =
  "trabajo-apilado motion-safe:sticky motion-safe:top-[calc(var(--stack-top,84px)+var(--i)*var(--stack-step))] motion-safe:lg:top-[calc(var(--stack-top,104px)+var(--i)*var(--stack-step))]";

// Extra classes on every card (real projects and the "next project" one).
const CARD_CLASS: Record<ProjectsAnim, string> = {
  pila: `w-full ${STACK_CARD} lg:max-h-[calc(100svh-var(--stack-top,104px)-40px)]`,
  // Each card leaves room for the strips of the cards above it, so the pile never
  // reaches the bottom edge of the screen.
  compacta: `w-full ${STACK_CARD} lg:max-h-[calc(100svh-var(--stack-top,104px)-var(--i)*var(--stack-step)-24px)]`,
  // Width follows the screen height too, so the pinned row always fits on screen.
  carrusel:
    "shrink-0 w-[max(280px,min(88vw,calc((100svh-560px)*1.6)))] sm:w-[max(300px,min(72vw,600px,calc((100svh-520px)*1.6)))] lg:w-[max(380px,min(56vw,760px,calc((100svh-520px)*1.6)))]",
  grilla: "w-full",
  foco: "w-full",
};

export function Projects({ locale, copy, anim = PROJECTS_ANIM }: ProjectsProps) {
  const stacked = anim === "pila" || anim === "compacta";
  const trackRef = useRef<HTMLDivElement | null>(null);
  const sectionRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [openProjectId, setOpenProjectId] = useState<string | null>(null);
  const setUpOnce = useRef(false);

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

      const allCards = Array.from(track.querySelectorAll<HTMLElement>("[data-card]"));
      const head = stage.querySelector<HTMLElement>("[data-proj-head]");
      const cleanups: Array<() => void> = [];

      if (stacked) {
        // Cards stick in the middle of the space left under the pinned title, so each
        // window stops there and the next one lands on top of it. A card too tall to
        // centre sticks just below the title instead.
        let lastBottom = 0;
        const fitStack = () => {
          if (!head) return;
          const below = (parseFloat(getComputedStyle(head).top) || 0) + head.offsetHeight + 12;
          const step = parseFloat(getComputedStyle(track).getPropertyValue("--stack-step")) || 0;
          // The "next project" card matches the height of the real ones.
          const realCards = allCards.filter((card) => !card.hasAttribute("data-card-next"));
          const tallest = Math.max(0, ...realCards.map((card) => card.offsetHeight));
          track.style.setProperty("--card-h", `${tallest}px`);
          // Each card sits one step lower than the one before, so a strip of every
          // earlier card stays visible above it: centre the whole pile.
          const pile = tallest + step * Math.max(0, allCards.length - 1);
          const room = window.innerHeight - below;
          const centred = below + (room - pile) / 2 - 10;
          track.style.setProperty("--stack-top", `${Math.round(Math.max(below, centred))}px`);

          // Where the bottom of the last card sits once it reaches its spot.
          const last = allCards[allCards.length - 1];
          lastBottom = last ? (parseFloat(getComputedStyle(last).top) || 0) + last.offsetHeight : 0;
        };
        fitStack();
        const headSize = new ResizeObserver(() => {
          fitStack();
          ScrollTrigger.refresh();
        });
        if (head) headSize.observe(head);
        allCards.forEach((card) => headSize.observe(card));
        window.addEventListener("resize", fitStack);
        cleanups.push(() => {
          headSize.disconnect();
          window.removeEventListener("resize", fitStack);
          track.style.removeProperty("--stack-top");
          track.style.removeProperty("--card-h");
        });

        // The last card never stays put (nothing comes after it), so once it
        // passes its spot the pinned title slides up with it, by the same
        // distance, instead of the card going under the title.
        mm.add("(prefers-reduced-motion: no-preference)", () => {
          if (!head) return;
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
        });

        // Stacked cards: each card sticks a little lower than the previous one and
        // covers it; the one underneath shrinks and dims as the next arrives.
        const behind = anim === "compacta" ? { scale: 0.9, filter: "brightness(0.45)" } : { scale: 0.94, filter: "brightness(0.55)" };
        mm.add("(prefers-reduced-motion: no-preference)", () => {
          allCards.forEach((card, index) => {
            if (index === allCards.length - 1) return;
            gsap.fromTo(
              card,
              { scale: 1, filter: "brightness(1)" },
              {
                ...behind,
                transformOrigin: "top center",
                ease: "none",
                scrollTrigger: {
                  trigger: allCards[index + 1],
                  start: "top bottom",
                  end: () => `top ${track.style.getPropertyValue("--stack-top") || "30%"}`,
                  scrub: true,
                },
              },
            );
          });
        });
      }

      if (anim === "carrusel") {
        // The section holds still while the vertical scroll moves the row of cards
        // sideways; a thin bar under the cards shows how far along it is.
        mm.add("(prefers-reduced-motion: no-preference)", () => {
          const viewport = track.parentElement ?? stage;
          const bar = stage.querySelector<HTMLElement>("[data-carousel-bar]");
          // The row moves until the last card ("new project") sits in the middle.
          const lastCard = allCards[allCards.length - 1];
          const distance = () =>
            lastCard
              ? Math.max(
                  0,
                  lastCard.offsetLeft - viewport.offsetLeft + lastCard.offsetWidth / 2 - viewport.clientWidth / 2,
                )
              : Math.max(0, track.scrollWidth - viewport.clientWidth);
          let row: gsap.core.Timeline | null = null;
          // Depth: the card in the spot of focus is full size and lit; cards coming
          // in from the right and leaving on the left sit further back (smaller and
          // dimmer), so each one comes forward and then recedes. The spot moves from
          // the start of the row to the middle of the screen, where the last card ends.
          const setters = allCards.map((card) => ({
            scale: gsap.quickSetter(card, "scale"),
            opacity: gsap.quickSetter(card, "opacity"),
            filter: gsap.quickSetter(card, "filter"),
          }));
          const depth = () => {
            const vw = viewport.clientWidth || window.innerWidth;
            const start = parseFloat(getComputedStyle(track).paddingLeft) || 0;
            const end = lastCard ? (vw - lastCard.offsetWidth) / 2 : start;
            const progress = row ? row.progress() : 0;
            const focus = start + (end - start) * progress;
            allCards.forEach((card, i) => {
              const rect = card.getBoundingClientRect();
              const ahead = rect.left - focus;
              // 0 = in front, 1 = all the way back.
              const back =
                ahead >= 0
                  ? Math.min(1, ahead / (vw * 0.7))
                  : Math.min(1, -ahead / (rect.width + focus));
              const eased = back * back * (3 - 2 * back);
              setters[i].scale(1 - 0.14 * eased);
              setters[i].opacity(1 - 0.45 * eased);
              setters[i].filter(`brightness(${1 - 0.4 * eased})`);
            });
          };
          gsap.set(allCards, { transformOrigin: "center center" });
          const tl = gsap.timeline({
            onUpdate: depth,
            scrollTrigger: {
              trigger: stage,
              pin: stage,
              start: "top top",
              end: () => `+=${distance()}`,
              scrub: 0.6,
              invalidateOnRefresh: true,
              anticipatePin: 1,
              onRefresh: depth,
            },
          });
          row = tl;
          tl.fromTo(track, { x: 0 }, { x: () => -distance(), ease: "none", duration: 1 }, 0);
          if (bar) tl.fromTo(bar, { scaleX: 0 }, { scaleX: 1, ease: "none", duration: 1 }, 0);
          depth();
          return () => gsap.set(allCards, { clearProps: "scale,opacity,filter,transformOrigin" });
        });
      }

      if (anim === "grilla") {
        // Cards rise into place in small groups as they enter the screen.
        mm.add("(prefers-reduced-motion: no-preference)", () => {
          gsap.set(allCards, { opacity: 0, y: 56 });
          const batches = ScrollTrigger.batch(allCards, {
            start: "top 90%",
            once: true,
            onEnter: (batch) =>
              gsap.to(batch, { opacity: 1, y: 0, duration: 0.85, ease: "power3.out", stagger: 0.12, overwrite: true }),
          });
          return () => {
            batches.forEach((trigger) => trigger.kill());
            gsap.set(allCards, { clearProps: "opacity,transform" });
          };
        });
      }

      if (anim === "foco") {
        // The card in the middle of the screen is full size and lit; the ones
        // coming in and going out are a bit smaller and dimmer.
        mm.add("(prefers-reduced-motion: no-preference)", () => {
          allCards.forEach((card) => {
            const tl = gsap.timeline({
              scrollTrigger: { trigger: card, start: "top bottom", end: "bottom top", scrub: true },
            });
            tl.fromTo(
              card,
              { scale: 0.88, opacity: 0.35, filter: "brightness(0.6)" },
              { scale: 1, opacity: 1, filter: "brightness(1)", ease: "power2.out", duration: 0.42 },
            )
              .to(card, { duration: 0.2 })
              .to(card, { scale: 0.95, opacity: 0.55, filter: "brightness(0.7)", ease: "power1.in", duration: 0.38 });
            gsap.set(card, { transformOrigin: "center center" });
          });
        });
      }

      // After switching animations the page above and below moves: recalculate,
      // pins first (sort orders the triggers by where they sit on the page).
      if (setUpOnce.current) {
        const settle = requestAnimationFrame(() => {
          ScrollTrigger.sort();
          ScrollTrigger.refresh();
        });
        cleanups.push(() => cancelAnimationFrame(settle));
      }
      setUpOnce.current = true;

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
            gsap.set(card, { transformOrigin: stacked ? "top center" : "center center" });
            return untiltCard;
          })
        : [];

      return () => {
        cleanups.forEach((fn) => fn());
        untilt.forEach((fn) => fn());
        mm.revert();
      };
    },
    { scope: sectionRef, dependencies: [anim, stacked], revertOnUpdate: true },
  );

  return (
    <section
      ref={sectionRef}
      id="proyectos"
      aria-labelledby="proyectos-titulo"
      // The carousel's own top padding already clears the site header, so a jump to
      // #proyectos lands where the hero has fully cleared.
      className={`relative z-[1] bg-[var(--section)] ${anim === "carrusel" ? "scroll-mt-0" : "scroll-mt-20"}`}
    >
      <div
        ref={stageRef}
        className={
          anim === "carrusel"
            ? "overflow-hidden bg-[var(--section)] pb-5 pt-24 lg:pt-32"
            : "pb-[10vh] pt-24 lg:pt-28 motion-reduce:pb-16 motion-reduce:lg:py-28"
        }
      >
        {/* The title stays pinned under the site header while the cards stack below it. */}
        <header
          data-proj-head="true"
          className={`z-10 bg-[var(--section)] px-5 lg:px-[max(4vw,calc((100vw-1280px)/2))] ${
            stacked ? "motion-safe:sticky motion-safe:top-[64px] motion-safe:py-3 motion-safe:lg:py-5" : "relative"
          }`}
        >
          <p className="mb-2 flex items-center gap-3 text-[12px] lg:mb-4 font-semibold uppercase tracking-[0.18em] text-[var(--accent-ink)]">
            <span data-section-rule="true" aria-hidden className="block h-[2px] w-8 shrink-0 bg-[var(--accent)]" />
            {copy.nav.projects}
          </p>
          <h2
            id="proyectos-titulo"
            className="reveal font-display text-[clamp(28px,4vw,44px)] font-extrabold leading-[1.12] tracking-[-0.03em] text-[var(--text)]"
          >
            {copy.projects.titleBefore}{" "}
            {/* Emphasis in the accent colour, like the "$" and the cursor of the hero. */}
            <span className="text-[var(--accent)]">{copy.projects.titleMark}</span>
          </h2>
          <p className="mt-2 text-[14px] leading-snug text-[var(--text-2)] lg:mt-3 lg:text-[16px]">
            {copy.projects.subtitle}
          </p>
        </header>

        <div className={anim === "carrusel" ? "motion-reduce:overflow-x-auto" : undefined}>
        <div ref={trackRef} className={TRACK_CLASS[anim]}>
          {projects.map((project, index) => {
            const localized = project[locale];
            // Cards rotate still images only; videos play inside the project window.
            const slides = project.previewImages
              .filter((slide) => !("video" in slide))
              .map((slide) => ({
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
                className={`project-card group/card relative flex cursor-pointer flex-col overflow-hidden rounded-[20px] border border-[var(--border)] bg-[var(--surface)] outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-ink)] transition-shadow duration-300 data-[hover=true]:shadow-[0_30px_70px_-30px_rgba(0,0,0,0.8)] ${CARD_CLASS[anim]}`}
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
          {/* One more window on the pile: an empty project that leads straight into
              the steps of "Cómo trabajo", which start right after this section. */}
          <a
            href="#como-trabajo"
            data-card="true"
            data-card-next="true"
            style={{ ["--i" as string]: projects.length }}
            className={`project-card group/card relative flex flex-col overflow-hidden rounded-[20px] border border-dashed border-[var(--border-strong)] bg-[var(--surface)] outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-ink)] transition-shadow duration-300 data-[hover=true]:shadow-[0_30px_70px_-30px_rgba(0,0,0,0.8)] ${CARD_CLASS[anim]} ${
              stacked ? "motion-safe:min-h-[var(--card-h,0px)] motion-reduce:lg:col-span-2" : anim === "grilla" ? "lg:col-span-2" : ""
            }`}
          >
            <div className="shrink-0 overflow-hidden">
              <div
                data-card-media="true"
                aria-hidden
                className={`relative grid aspect-[16/10] max-h-[min(48svh,420px)] w-full place-items-center bg-[repeating-linear-gradient(135deg,transparent_0_14px,color-mix(in_srgb,var(--border)_55%,transparent)_14px_15px)] ${
                  anim === "grilla" ? "lg:aspect-auto lg:h-[200px]" : ""
                }`}
              >
                <div className="flex flex-col items-center gap-3 text-center">
                  <span className="grid h-14 w-14 place-items-center rounded-2xl border border-dashed border-[var(--accent-ink)] font-mono text-[28px] leading-none text-[var(--accent-ink)] transition-transform duration-300 group-hover/card:rotate-90 lg:h-16 lg:w-16">
                    +
                  </span>
                  <span className="font-mono text-[13px] text-[var(--text-2)]">
                    <span className="text-[var(--accent-ink)]">$</span> {locale === "es" ? "nuevo-proyecto" : "new-project"}
                    <span className="caret ml-0.5 inline-block h-[1em] w-[0.55em] translate-y-[2px] bg-[var(--accent-ink)]" />
                  </span>
                  <span className="font-mono text-[12px] text-[var(--text-3)]">
                    → {copy.projects.nextHint}
                  </span>
                </div>
              </div>
            </div>

            <div data-card-info="true" className="relative z-[1] flex flex-1 flex-col px-4 pb-4 pt-3 lg:px-5 lg:pb-5">
              <div className="flex flex-wrap items-center gap-2.5">
                <span aria-hidden className="font-mono text-[12px] tracking-[0.1em] text-[var(--accent-ink)]">
                  {copy.projects.nextLabel}
                </span>
                <h3 className="font-display text-[clamp(17px,1.7vw,22px)] font-semibold leading-tight tracking-[-0.02em] text-[var(--text)]">
                  {copy.projects.nextTitle}
                </h3>
                <span className="rounded-full border border-[var(--border-strong)] px-3 py-0.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--text-2)]">
                  {copy.projects.nextStatus}
                </span>
              </div>
              <p className="mt-1.5 max-w-[44ch] text-[13px] leading-snug text-[var(--text-2)]">
                {copy.projects.nextSummary}
              </p>
              <span className="mt-3 inline-flex items-center gap-1.5 text-[14px] font-semibold text-[var(--accent-ink)]">
                {copy.projects.nextCta}
                <span aria-hidden className="inline-block motion-safe:animate-bounce">↓</span>
              </span>
            </div>
          </a>
        </div>
        </div>
        {anim === "carrusel" ? (
          <div
            aria-hidden
            className="mx-5 mt-5 h-[2px] overflow-hidden rounded-full bg-[var(--border)] lg:mx-[max(4vw,calc((100vw-1280px)/2))]"
          >
            <div data-carousel-bar="true" className="h-full origin-left scale-x-0 bg-[var(--accent)] motion-reduce:scale-x-100" />
          </div>
        ) : null}
      </div>

      {/* Darkens as the next section rises over the cards. */}
      <div
        data-cover-shade="true"
        aria-hidden
        className="pointer-events-none absolute inset-0 z-20 bg-black opacity-0"
      />

      {openProject ? (
        <ProjectModal project={openProject} locale={locale} copy={copy} onClose={closeModal} />
      ) : null}
    </section>
  );
}
