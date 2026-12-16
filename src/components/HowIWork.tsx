"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { UiCopy } from "@/content/site";
import { scramble, typeWords } from "@/lib/scramble";
import { animateTerminals, StepTerminal, tiltTerminals, withHighlight } from "@/components/MiniTerminal";
import {
  makeReveal,
  PARTICLE_LANDING_BLOCKS,
  pixelReveal,
  type PixelKind,
} from "@/lib/pixelReveal";
import { kumaParticles } from "@/lib/kumaParticles";
import { ArcadeNumber, animateArcadeNumbers } from "@/components/ArcadeNumber";
import { useSectionIntro } from "@/hooks/useSectionIntro";
import { StepPathSvg, animateStepPath } from "@/components/StepPath";
import { SectionDivider, SHEET_CLASS } from "@/components/SectionDivider";

// One pose per step, each holding something from that step:
// the brief, the layout on screen, the laptop while building, the launch.
const KUMA_POSES = [
  "/kuma/kuma-1-brief-cut-r20261212.webp",
  "/kuma/kuma-3-demo-cut-r20261212.webp",
  "/kuma/kuma-2-notebook-cut-r20261212.webp",
  "/kuma/kuma-4-launch-cut-r20261212.webp",
] as const;

// How far each pose sits above the STAGE strip on phones. The lying pose (step 3) reads
// well a little higher; the standing ones come down, and the first pose also cancels the
// empty space under its feet in the picture.
const KUMA_PHONE_DROP = ["mb-3 translate-y-[3%]", "mb-3", "mb-9", "mb-3"] as const;

// On desktop Kuma's box shares its bottom edge with the terminal. Each drawing has a
// different empty strip under her paws (measured from the images), so each pose moves
// down by that strip to put her paws on the terminal's bottom edge.
const KUMA_DESKTOP_LIFT = [
  "lg:translate-y-[18.9%]",
  "lg:translate-y-[16.1%]",
  "lg:translate-y-0",
  "lg:translate-y-[16.8%]",
] as const;

// Kuma's pixel-art entrance per step: the mosaic (the saved favourite) on
// steps 2 and 3, a scanner line on step 1 and interlocking strips on step 4.
const KUMA_PIXEL: readonly PixelKind[] = ["mosaic", "mosaic", "mosaic", "mosaic"];

// Trial: Kuma breaks into particles and rebuilds herself in the next step,
// tied to the scroll. Only step 1 keeps the mosaic. false = mosaic on every step.
const KUMA_TRAVEL = false;
// Step numbers roll and glitch like an arcade score when true; false keeps them still.
const ARCADE_NUMBERS = false;

// Poses drawn facing away from their terminal are flipped so Kuma looks at it
// (step 2: she sits to the right of the terminal and her monitor faces right).
const KUMA_MIRRORED = [false, true, false, false] as const;

function KumaPose({ src, mirrored = false }: { src: string; mirrored?: boolean }) {
  return (
    <img
      src={src}
      alt=""
      width={720}
      height={720}
      loading="lazy"
      className={`block aspect-square w-full object-contain object-bottom drop-shadow-[0_18px_30px_rgba(0,0,0,0.35)] ${
        mirrored ? "-scale-x-100" : ""
      }`}
    />
  );
}

gsap.registerPlugin(ScrollTrigger, useGSAP);

type HowIWorkProps = {
  copy: UiCopy;
  /** Show each step as a mini terminal that types itself, instead of the big title. */
  terminals?: boolean;
};

export function HowIWork({ copy, terminals = false }: HowIWorkProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  useSectionIntro(sectionRef);
  const layerRef = useRef<HTMLDivElement | null>(null);
  const { process: processCopy } = copy;

  // Intro reuses the brief pose, mirrored, until a dedicated intro illustration exists.
  const kumaCast = [
    { side: "right" as const, label: processCopy.kumaIntroLabel, src: KUMA_POSES[0], mirrored: true },
    ...processCopy.steps.map((step, index) => ({
      side: step.kumaSide,
      label: step.kumaLabel,
      src: KUMA_POSES[index] ?? KUMA_POSES[0],
      mirrored: false,
    })),
  ];

  useGSAP(
    () => {
      const section = sectionRef.current;
      const layer = layerRef.current;
      if (!section) return;

      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const mm = gsap.matchMedia();

      mm.add("(min-width: 1024px)", () => {
        // With terminals, Kuma's poses are still images inside each step: no sliding cast.
        if (terminals) return;
        const scenes = gsap.utils.toArray<HTMLElement>("[data-escena]", section);
        const dogs = gsap.utils.toArray<HTMLElement>("[data-kuma-desktop]", section);
        let active = -1;
        let sectionLive = false;
        let raf = 0;

        const parkOffset = (dog: HTMLElement) => (dog.dataset.kumaSide === "left" ? -1 : 1);

        const parkDog = (dog: HTMLElement, immediate = false) => {
          const side = parkOffset(dog);
          gsap.to(dog, {
            xPercent: side * 145,
            x: side * 48,
            rotate: side * 16,
            autoAlpha: 0,
            duration: immediate || reduce ? 0 : 0.35,
            ease: "power2.in",
            overwrite: "auto",
          });
        };

        const hideLayer = (immediate = false) => {
          sectionLive = false;
          active = -1;
          dogs.forEach((dog) => parkDog(dog, immediate));
          if (layer) {
            gsap.to(layer, {
              autoAlpha: 0,
              duration: immediate || reduce ? 0 : 0.2,
              overwrite: "auto",
              onComplete: () => {
                gsap.set(layer, { visibility: "hidden" });
              },
            });
          }
        };

        // Dogs start parked + invisible; fixed layer stays dead until process.
        if (layer) gsap.set(layer, { autoAlpha: 0, visibility: "hidden" });
        dogs.forEach((dog) => {
          const side = parkOffset(dog);
          gsap.set(dog, {
            xPercent: side * 145,
            x: side * 48,
            rotate: side * 16,
            autoAlpha: 0,
          });
        });

        const showDog = (index: number) => {
          if (!sectionLive || index < 0 || index >= dogs.length) return;
          if (index === active) return;
          const prev = active;
          active = index;
          if (prev >= 0) parkDog(dogs[prev]);

          const nextDog = dogs[index];
          const side = parkOffset(nextDog);
          if (reduce) {
            gsap.set(nextDog, { xPercent: 0, x: 0, rotate: 0, autoAlpha: 1 });
            return;
          }
          gsap.fromTo(
            nextDog,
            { xPercent: side * 145, x: side * 48, rotate: side * 16, autoAlpha: 1 },
            {
              xPercent: 0,
              x: 0,
              rotate: 0,
              duration: 0.7,
              delay: 0.12,
              ease: "back.out(1.6)",
              overwrite: "auto",
            },
          );
        };

        const projectsStillPinned = () => {
          const projectsEl = document.querySelector<HTMLElement>("#proyectos");
          if (!projectsEl) return false;
          // Live restudy: no dog while Projects carousel still dominates the viewport.
          return projectsEl.getBoundingClientRect().bottom > window.innerHeight * 0.62;
        };

        const openLayer = () => {
          if (projectsStillPinned()) return;
          if (!sectionLive) {
            sectionLive = true;
            if (layer) {
              gsap.set(layer, { visibility: "visible" });
              gsap.to(layer, {
                autoAlpha: 1,
                duration: reduce ? 0 : 0.15,
                overwrite: "auto",
              });
            }
          }
          let best = 0;
          scenes.forEach((scene, index) => {
            const rect = scene.getBoundingClientRect();
            if (rect.top < window.innerHeight * 0.55 && rect.bottom > window.innerHeight * 0.45) {
              best = index;
            }
          });
          showDog(best);
        };

        // After Projects pin releases + title scene mid-band.
        const titleScene = scenes[0];
        if (titleScene) {
          ScrollTrigger.create({
            trigger: titleScene,
            start: "top 55%",
            endTrigger: section,
            end: "bottom 20%",
            onEnter: openLayer,
            onEnterBack: openLayer,
            onLeave: () => hideLayer(false),
            onLeaveBack: () => hideLayer(true),
          });
        }
        ScrollTrigger.create({
          trigger: "#proyectos",
          start: "bottom 62%",
          onEnter: openLayer,
          onEnterBack: () => hideLayer(true),
        });

        // Timing: scene active when its mid crosses the viewport mid (top 55% → bottom 55%).
        scenes.forEach((scene, index) => {
          ScrollTrigger.create({
            trigger: scene,
            start: "top 55%",
            end: "bottom 55%",
            onEnter: () => {
              cancelAnimationFrame(raf);
              raf = requestAnimationFrame(() => showDog(index));
            },
            onEnterBack: () => {
              cancelAnimationFrame(raf);
              raf = requestAnimationFrame(() => showDog(index));
            },
            onLeave: () => {
              if (active === index) parkDog(dogs[index]);
            },
            onLeaveBack: () => {
              if (active === index) parkDog(dogs[index]);
            },
          });
        });

        return () => cancelAnimationFrame(raf);
      });

      mm.add("(max-width: 1023.98px)", () => {
        if (terminals) return;
        const mobileDogs = gsap.utils.toArray<HTMLElement>("[data-kuma-mobile]", section);
        mobileDogs.forEach((dog) => {
          const side = dog.dataset.kumaSide === "left" ? -1 : 1;
          gsap.set(dog, { xPercent: side * 120, rotate: side * 12, autoAlpha: 0 });
          const scene = dog.closest("[data-escena]");
          if (!scene) return;
          ScrollTrigger.create({
            trigger: scene,
            start: "top 72%",
            end: "bottom 28%",
            onEnter: () => {
              gsap.to(dog, {
                xPercent: 0,
                rotate: 0,
                autoAlpha: 1,
                duration: reduce ? 0 : 0.65,
                ease: "back.out(1.6)",
                overwrite: "auto",
              });
            },
            onLeave: () => {
              gsap.to(dog, {
                xPercent: side * 120,
                rotate: side * 12,
                autoAlpha: 0,
                duration: reduce ? 0 : 0.3,
                ease: "power2.in",
                overwrite: "auto",
              });
            },
            onEnterBack: () => {
              gsap.to(dog, {
                xPercent: 0,
                rotate: 0,
                autoAlpha: 1,
                duration: reduce ? 0 : 0.65,
                ease: "back.out(1.6)",
                overwrite: "auto",
              });
            },
            onLeaveBack: () => {
              gsap.to(dog, {
                xPercent: side * 120,
                rotate: side * 12,
                autoAlpha: 0,
                duration: reduce ? 0 : 0.3,
                ease: "power2.in",
                overwrite: "auto",
              });
            },
          });
        });
      });

      if (!reduce && terminals) {
        mm.add("(min-width: 0px)", () => {
          const unnumber = ARCADE_NUMBERS ? animateArcadeNumbers(section) : () => {};
          // Each finished terminal clears its stage: the new block of the
          // progress bar blinks on and "+25 XP" floats up next to the number.
          const stages = gsap.utils.toArray<HTMLElement>("[data-escena]", section);
          const unstage = stages.map((stage) => {
            const fresh = stage.querySelector<HTMLElement>('[data-stage-block="new"]');
            const pop = stage.querySelector<HTMLElement>("[data-xp-pop]");
            if (fresh) gsap.set(fresh, { opacity: 0.15 });
            const done = () => {
              if (fresh) gsap.to(fresh, { opacity: 1, duration: 0.5, ease: "steps(5)" });
              if (pop) {
                gsap.fromTo(
                  pop,
                  { opacity: 1, y: 0 },
                  { opacity: 0, y: -36, duration: 1.1, ease: "steps(8)", delay: 0.1 },
                );
              }
            };
            stage.addEventListener("terminal:done", done);
            return () => stage.removeEventListener("terminal:done", done);
          });
          const untype = animateTerminals(section);
          const untilt = tiltTerminals(section);
          // Only the steps have Kuma (the title block above them is a stage too).
          const kumas = stages.flatMap((stage) => {
            const img = stage.querySelector<HTMLImageElement>("[data-kuma-mobile] img");
            return img ? [{ stage, img }] : [];
          });
          const kindOf = (i: number) => KUMA_PIXEL[i % KUMA_PIXEL.length];
          const travel = KUMA_TRAVEL && kumas.length > 1;
          // With travel, only the first Kuma enters on her own; the others are built
          // by the particles that leave the step before.
          const unpixel = pixelReveal(
            kumas.flatMap(({ stage, img }, i) =>
              travel && i > 0 ? [] : [{ img, trigger: stage, kind: kindOf(i) }],
            ),
          );
          const untravel = travel
            ? kumaParticles(
                kumas.map(({ img }) => img),
                (img, i) =>
                  makeReveal(img, kindOf(i), { fromBlocks: PARTICLE_LANDING_BLOCKS }),
              )
            : () => {};
          return () => {
            unpixel();
            untravel();
            unstage.forEach((fn) => fn());
            unnumber();
            untilt();
            untype();
          };
        });
      }

      if (!reduce) {
        gsap.utils.toArray<HTMLElement>("[data-bloque]", section).forEach((block) => {
          const label = block.querySelector("[data-etiqueta]");
          const words = block.querySelectorAll("[data-palabra]");
          const body = block.querySelector("[data-bajada]");
          const wordEls = Array.from(words).filter((w): w is HTMLElement => w instanceof HTMLElement);
          const decode = () => {
            if (label instanceof HTMLElement) scramble(label, { duration: 520, caret: false });
            typeWords(wordEls, { msPerChar: 45, delay: 300 });
          };
          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: block,
              start: "top 88%",
              end: "bottom 8%",
              toggleActions: "play reverse play reverse",
              onEnter: decode,
              onEnterBack: decode,
            },
          });
          // The pill label and the title type themselves (see decode above).
          if (label) tl.from(label, { opacity: 0, duration: 0.2 }, 0);
          if (body) {
            tl.from(
              body,
              { opacity: 0, filter: "blur(8px)", y: 12, duration: 0.6, ease: "power2.out" },
              0.5,
            );
          }
        });

        gsap.utils.toArray<HTMLElement>("[data-numero-gigante]", section).forEach((num) => {
          gsap.fromTo(
            num,
            { yPercent: 45 },
            {
              yPercent: -45,
              ease: "none",
              scrollTrigger: {
                trigger: num.closest("[data-escena]"),
                start: "top bottom",
                end: "bottom top",
                scrub: true,
              },
            },
          );
        });
      }

      // A path that curves from stage number to stage number as you scroll.
      const pathWrap = terminals ? section.querySelector<HTMLElement>("[data-path-wrap]") : null;
      const unpath = pathWrap ? animateStepPath(pathWrap, !reduce) : () => {};

      return () => {
        unpath();
        mm.revert();
      };
    },
    { scope: sectionRef, dependencies: [terminals] },
  );

  const mark = processCopy.titleMark;
  const titleBefore = processCopy.title.replace(new RegExp(`${mark}$`, "i"), "").trimEnd();

  return (
    <section
      ref={sectionRef}
      id="como-trabajo"
      aria-labelledby="como-trabajo-titulo"
      className={`relative scroll-mt-20 overflow-x-clip bg-[var(--section)] ${SHEET_CLASS}`}
      style={{ zIndex: 13 }}
    >
      <SectionDivider index={2} />
      <div
        data-escena="true"
        data-section-head="true"
        className={
          terminals
            ? "relative flex flex-col px-5 pb-12 pt-24 lg:px-[max(4vw,calc((100vw-1280px)/2))] lg:pb-10 lg:pt-28"
            : "relative grid min-h-[100svh] grid-cols-[minmax(0,1fr)_minmax(0,38%)] content-end items-end gap-x-3 px-5 pb-16 pt-28 lg:flex lg:items-end lg:px-[max(4vw,calc((100vw-1280px)/2))] lg:pb-20"
        }
      >
        {/* Until there is a dedicated intro drawing, the terminals layout opens with the
            title alone, across the full width. */}
        {!terminals && (
          <div
            data-kuma-mobile="true"
            data-kuma-side="right"
            className="pointer-events-none relative z-[1] order-2 -mr-5 opacity-0 lg:hidden"
            aria-hidden
          >
            <KumaPose src={KUMA_POSES[0]} mirrored />
          </div>
        )}
        <div data-bloque="true" className={terminals ? "@container relative z-10 w-full" : "relative z-10 max-w-[920px]"}>
          <p className="mb-4 flex items-center gap-3 text-[12px] font-semibold uppercase tracking-[0.18em] text-[var(--accent-ink)]">
            <span data-section-rule="true" aria-hidden className="block h-[2px] w-8 shrink-0 bg-[var(--accent)]" />
            <span data-section-label="true">{copy.nav.process}</span>
          </p>
          <h2
            id="como-trabajo-titulo"
            data-section-title="true"
            className={`font-display font-extrabold leading-[0.88] tracking-[-0.045em] text-[var(--text)] ${
              terminals ? "text-[clamp(44px,12.5vw,168px)] lg:text-[clamp(64px,11vw,168px)]" : "text-[clamp(44px,12.5vw,168px)]"
            }`}
          >
            {titleBefore}
            {!terminals && <br className="hidden lg:block" />}{" "}
            <span className="text-mark">{mark}</span>
          </h2>
          <p data-bajada="true" className="mt-6 max-w-[40ch] text-[clamp(16px,1.8vw,20px)] text-[var(--text-2)]">
            {terminals ? processCopy.terminal.subtitle : processCopy.subtitle}
          </p>
        </div>
        <p aria-hidden data-giant-word="true" className="pointer-events-none absolute -bottom-8 right-[4vw] lg:-bottom-20 font-display text-[clamp(160px,30vw,440px)] font-extrabold leading-none text-transparent [-webkit-text-stroke:2px_var(--border-strong)]">
          {processCopy.giantLabel}
        </p>
      </div>

      <div data-path-wrap={terminals ? "true" : undefined} className="relative">
      {terminals && <StepPathSvg />}
      <ol>
        {processCopy.steps.map((step, index) => {
          const words = step.title.split(" ");
          const dogLeft = step.kumaSide === "left";
          return (
            <li
              key={step.title}
              data-escena="true"
              className={`relative grid items-center gap-x-3 ${terminals ? "pl-9 pr-4 sm:pl-12 sm:pr-6" : "px-5"} py-12 lg:flex lg:min-h-[100svh] lg:py-16 lg:px-[max(4vw,calc((100vw-1280px)/2))] ${
                terminals
                  ? "grid-cols-1 lg:flex-wrap lg:content-center lg:items-end lg:justify-between lg:gap-[5vw]"
                  : dogLeft
                    ? "grid-cols-[minmax(0,38%)_minmax(0,1fr)] lg:justify-end"
                    : "grid-cols-[minmax(0,1fr)_minmax(0,38%)] lg:justify-start"
              }`}
            >
              <div
                data-kuma-mobile="true"
                data-kuma-side={step.kumaSide}
                className={`pointer-events-none relative z-[1] ${
                  terminals
                    ? // On phones Kuma sits to the right of the step number, feet just above
                      // the STAGE strip; on desktop she goes beside the terminal as before.
                      `col-start-1 row-start-1 ${KUMA_PHONE_DROP[index] ?? "mb-3"} w-[54%] max-w-[300px] self-end justify-self-end lg:mb-0 ${KUMA_DESKTOP_LIFT[index] ?? "lg:translate-y-0"} lg:w-[min(34vw,480px)] lg:max-w-none lg:shrink-0 xl:w-[min(34vw,520px)] ${
                        dogLeft ? "" : "lg:order-2"
                      }`
                    : dogLeft
                      ? "-ml-5 opacity-0 lg:hidden"
                      : "order-2 -mr-5 opacity-0 lg:hidden"
                }`}
                aria-hidden
              >
                <KumaPose src={KUMA_POSES[index] ?? KUMA_POSES[0]} mirrored={KUMA_MIRRORED[index] ?? false} />
              </div>

              {terminals ? (
                // On phones this wrapper steps aside (display: contents) so the number can
                // share the first row with Kuma and the terminal takes the row below.
                <div className="contents lg:relative lg:z-10 lg:block lg:min-w-0 lg:flex-1 lg:max-w-[660px] xl:max-w-[760px]">
                  {/* The step number sits above its terminal, never behind it. On desktop it
                      hangs above the terminal, so Kuma centers on the terminal itself. */}
                  <span
                    data-numero-paso="true"
                    data-arcade-holder="true"
                    aria-hidden
                    className="pointer-events-none relative z-10 col-start-1 row-start-1 mb-6 block w-fit self-end font-[family-name:var(--font-pixel)] leading-[0.8] lg:absolute lg:bottom-full lg:left-0 lg:mb-8"
                  >
                    {/* Game HUD: the big arcade number, then a strip (stage, progress, XP)
                        between it and the terminal, both lined up with the terminal's left edge. */}
                    <span className="block text-[clamp(104px,20vw,230px)]">
                      <ArcadeNumber value={String(index + 1).padStart(2, "0")} />
                    </span>
                    <span className="mt-5 flex items-center gap-3 text-[11px] leading-none text-[var(--text-3)] sm:text-[12px]">
                      {/* Checkpoint: the pixel travelling between steps stops here. */}
                      <span
                        data-step-stop="true"
                        className="block h-[14px] w-[14px] shrink-0 border-2 border-[var(--border-strong)] bg-[var(--wine)] transition-colors duration-300 data-[reached=true]:border-[var(--accent-ink)] data-[reached=true]:bg-[var(--accent-ink)]"
                      />
                      <span className="text-[13px] sm:text-[15px]">STAGE</span>
                      <span className="flex gap-[4px]">
                        {processCopy.steps.map((_, b) => (
                          <span
                            key={b}
                            data-stage-block={b === index ? "new" : b < index ? "done" : "todo"}
                            className={`h-3 w-7 sm:h-3.5 sm:w-9 ${
                              b <= index ? "bg-[var(--accent)]" : "bg-[var(--border)]"
                            }`}
                          />
                        ))}
                      </span>
                      <span>
                        {index + 1}/{processCopy.steps.length}
                      </span>
                      <span
                        data-xp-pop="true"
                        className="text-[13px] text-[var(--accent-ink)] opacity-0 sm:text-[15px]"
                      >
                        +25 XP
                      </span>
                    </span>
                  </span>
                  <div data-term className="relative z-10 col-start-1 row-start-2 w-full max-w-[620px] lg:max-w-none">
                    <StepTerminal step={step} index={index} term={processCopy.terminal} />
                  </div>
                </div>
              ) : (
                <div
                  data-bloque="true"
                  className={`relative z-10 w-full max-w-[560px] ${
                    dogLeft ? "lg:pr-[8%]" : "lg:pl-[8%]"
                  }`}
                >
                  <span
                    data-numero-gigante="true"
                    aria-hidden
                    className="pointer-events-none absolute -left-4 top-1/2 -z-10 -translate-y-1/2 font-display text-[clamp(160px,28vw,420px)] font-extrabold leading-none text-transparent [-webkit-text-stroke:2px_var(--border-strong)] lg:-left-16"
                  >
                    {String(index + 1).padStart(2, "0")}
                  </span>

                  <span
                    data-etiqueta="true"
                    className={`inline-flex rounded-full px-3.5 py-1.5 font-mono text-[11px] font-medium uppercase tracking-[0.14em] ${
                      step.mine
                        ? "bg-[var(--wine)] text-[var(--text)]"
                        : "border border-[var(--border-strong)] text-[var(--text-2)]"
                    }`}
                  >
                    {processCopy.stepWord} {index + 1} · {step.side}
                  </span>

                  <h3 className="mt-6 font-display text-[clamp(28px,5vw,64px)] font-extrabold leading-[1.02] tracking-[-0.035em] text-[var(--text)]">
                    {words.map((word, wordIndex) => (
                      <span
                        key={`${step.title}-${word}-${wordIndex}`}
                        className="mr-[0.25em] inline-block overflow-hidden pb-[0.08em] align-bottom last:mr-0"
                      >
                        <span
                          data-palabra="true"
                          className={`inline-block ${
                            wordIndex >= words.length - 2 ? "text-[var(--accent-ink)]" : ""
                          }`}
                        >
                          {word}
                        </span>
                      </span>
                    ))}
                  </h3>
                  <p
                    data-bajada="true"
                    className="mt-5 max-w-[48ch] text-[clamp(15px,1.5vw,18px)] leading-relaxed text-[var(--text-2)]"
                  >
                    {withHighlight(step.body, step.highlight)}
                  </p>
                </div>
              )}
            </li>
          );
        })}
      </ol>
      </div>

      {/* Desktop fixed cast: CSS-hidden until GSAP opens the layer inside #como-trabajo */}
      {terminals ? null : (
      <div
        ref={layerRef}
        className="pointer-events-none fixed inset-0 z-[5] hidden opacity-0 lg:block"
        aria-hidden
        data-kuma-layer="true"
      >
        {kumaCast.map((pose) => (
          <div
            key={pose.label}
            data-kuma-desktop="true"
            data-kuma-side={pose.side}
            className={`absolute bottom-[6svh] w-[min(32vw,min(70svh,470px))] xl:w-[min(37vw,min(80svh,580px))] opacity-0 ${
              pose.side === "left"
                ? "left-[4vw] origin-bottom-left -translate-x-[120%]"
                : "right-[4vw] origin-bottom-right translate-x-[120%]"
            }`}
          >
            <KumaPose src={pose.src} mirrored={pose.mirrored} />
          </div>
        ))}
      </div>
      )}
    </section>
  );
}
