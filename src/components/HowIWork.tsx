"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { UiCopy } from "@/content/site";
import { scramble } from "@/lib/scramble";
import { animateTerminals, DoneTerminal, StepTerminal } from "@/components/MiniTerminal";

// One pose per step, each holding something from that step:
// the brief, the layout on screen, the laptop while building, the launch.
const KUMA_POSES = [
  "/kuma/kuma-1-brief-cut-r20261212.webp",
  "/kuma/kuma-3-demo-cut-r20261212.webp",
  "/kuma/kuma-2-notebook-cut-r20261212.webp",
  "/kuma/kuma-4-launch-cut-r20261212.webp",
] as const;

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
        mm.add("(min-width: 0px)", () => animateTerminals(section));
      }

      if (!reduce) {
        gsap.utils.toArray<HTMLElement>("[data-bloque]", section).forEach((block) => {
          const label = block.querySelector("[data-etiqueta]");
          const words = block.querySelectorAll("[data-palabra]");
          const body = block.querySelector("[data-bajada]");
          const decode = () => {
            if (label instanceof HTMLElement) scramble(label, { duration: 520 });
            words.forEach((w, i) => {
              if (w instanceof HTMLElement) scramble(w, { duration: 620, delay: 120 + i * 90 });
            });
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
          // Scan-line reveal: a slanted mask wipes the title in while it sharpens.
          if (label) {
            tl.from(
              label,
              { clipPath: "inset(0 100% 0 0)", opacity: 0, duration: 0.45, ease: "steps(8)" },
              0,
            );
          }
          if (words.length) {
            tl.fromTo(
              words,
              { clipPath: "polygon(0 0, 0 0, -20% 100%, -20% 100%)", filter: "blur(10px)", opacity: 0.4 },
              {
                clipPath: "polygon(0 0, 120% 0, 100% 100%, -20% 100%)",
                filter: "blur(0px)",
                opacity: 1,
                duration: 0.75,
                stagger: 0.09,
                ease: "power3.out",
              },
              0.1,
            );
          }
          if (body) {
            tl.from(
              body,
              { opacity: 0, filter: "blur(8px)", y: 12, duration: 0.6, ease: "power2.out" },
              "-=0.35",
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

      return () => mm.revert();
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
      className="relative scroll-mt-20 overflow-x-clip bg-[var(--section)]"
      style={{ zIndex: 13 }}
    >
      <div
        data-escena="true"
        className="relative grid min-h-[100svh] grid-cols-[minmax(0,1fr)_minmax(0,38%)] content-end items-end gap-x-3 px-5 pb-16 pt-28 lg:flex lg:items-end lg:px-[max(4vw,calc((100vw-1280px)/2))] lg:pb-20"
      >
        <div
          data-kuma-mobile="true"
          data-kuma-side="right"
          className="pointer-events-none relative z-[1] order-2 -mr-5 opacity-0 lg:hidden"
          aria-hidden
        >
          <KumaPose src={KUMA_POSES[0]} mirrored />
        </div>
        <div data-bloque="true" className="relative z-10 max-w-[920px]">
          <p className="mb-4 text-[12px] font-semibold uppercase tracking-[0.18em] text-[var(--accent-ink)]">
            {copy.nav.process}
          </p>
          <h2
            id="como-trabajo-titulo"
            className="font-display text-[clamp(44px,12.5vw,168px)] font-extrabold leading-[0.88] tracking-[-0.045em] text-[var(--text)]"
          >
            {titleBefore}
            <br className="hidden lg:block" />{" "}
            <span className="text-mark">{mark}</span>
          </h2>
          <p data-bajada="true" className="mt-6 max-w-[40ch] text-[clamp(16px,1.8vw,20px)] text-[var(--text-2)]">
            {terminals ? processCopy.terminal.subtitle : processCopy.subtitle}
          </p>
        </div>
      </div>

      <ol>
        {processCopy.steps.map((step, index) => {
          const words = step.title.split(" ");
          const dogLeft = step.kumaSide === "left";
          return (
            <li
              key={step.title}
              data-escena="true"
              className={`relative grid items-center gap-x-3 px-5 py-12 lg:flex lg:min-h-[100svh] lg:py-16 lg:px-[max(4vw,calc((100vw-1280px)/2))] ${
                terminals
                  ? `grid-cols-1 ${dogLeft ? "lg:justify-end" : "lg:justify-start"}`
                  : dogLeft
                    ? "grid-cols-[minmax(0,38%)_minmax(0,1fr)] lg:justify-end"
                    : "grid-cols-[minmax(0,1fr)_minmax(0,38%)] lg:justify-start"
              }`}
            >
              <div
                data-kuma-mobile="true"
                data-kuma-side={step.kumaSide}
                className={`pointer-events-none relative z-[1] opacity-0 lg:hidden ${
                  terminals
                    ? `mb-2 w-[46%] ${dogLeft ? "-ml-2 justify-self-start" : "-mr-2 justify-self-end"}`
                    : dogLeft
                      ? "-ml-5"
                      : "order-2 -mr-5"
                }`}
                aria-hidden
              >
                <KumaPose src={KUMA_POSES[index] ?? KUMA_POSES[0]} />
              </div>

              {terminals ? (
                <div className={`relative z-10 w-full max-w-[560px] ${dogLeft ? "lg:pr-[8%]" : "lg:pl-[8%]"}`}>
                  <span
                    data-numero-gigante="true"
                    aria-hidden
                    className="pointer-events-none absolute -left-4 top-1/2 -z-10 -translate-y-1/2 font-display text-[clamp(160px,28vw,420px)] font-extrabold leading-none text-transparent [-webkit-text-stroke:2px_var(--border-strong)] lg:-left-16"
                  >
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div data-term>
                    <StepTerminal step={step} index={index} term={processCopy.terminal} />
                  </div>
                  {index === processCopy.steps.length - 1 ? (
                    <div data-term className="mt-5">
                      <DoneTerminal term={processCopy.terminal} />
                    </div>
                  ) : null}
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
                    {step.body}
                  </p>
                </div>
              )}
            </li>
          );
        })}
      </ol>

      {/* Desktop fixed cast: CSS-hidden until GSAP opens the layer inside #como-trabajo */}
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
            className={`absolute bottom-[8svh] w-[min(32vw,min(70svh,470px))] opacity-0 ${
              pose.side === "left"
                ? "left-[4vw] origin-bottom-left -translate-x-[120%]"
                : "right-[4vw] origin-bottom-right translate-x-[120%]"
            }`}
          >
            <KumaPose src={pose.src} mirrored={pose.mirrored} />
          </div>
        ))}
      </div>
    </section>
  );
}
