"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { UiCopy } from "@/content/site";
import { scramble, typeWords } from "@/lib/scramble";
import { animateTerminals, StepTerminal, tiltTerminals, withHighlight } from "@/components/MiniTerminal";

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

/**
 * Pixel step number: solid amber with a turquoise block offset behind it,
 * like an old arcade score, with CRT scanlines over the digits. The arcade
 * motion (score roll, power-up, glitch) lives in animateStepNumbers.
 */
const STEP_NUMBER_SHADOW = "0.045em 0.045em 0 var(--accent-ink)";
function StepNumber({ value }: { value: string }) {
  return (
    <span data-num-wrap="true" data-value={value} className="relative inline-block">
      <span data-num-digit="true" data-num-text="true" className="relative text-[var(--accent)]" style={{ textShadow: STEP_NUMBER_SHADOW }}>
        {value}
      </span>
      <span
        data-num-digit="true"
        aria-hidden
        className="pointer-events-none absolute left-0 top-0 text-transparent"
        style={{
          backgroundImage: "repeating-linear-gradient(to bottom, rgba(12,13,15,0.55) 0 2px, transparent 2px 6px)",
          WebkitBackgroundClip: "text",
          backgroundClip: "text",
        }}
      >
        {value}
      </span>
    </span>
  );
}

const GLITCH_A = "-0.06em 0 0 var(--accent-ink), 0.06em 0 0 rgba(255,64,129,0.85)";
const GLITCH_B = "0.06em 0 0 var(--accent-ink), -0.06em 0 0 rgba(255,64,129,0.85)";

/** A short glitch: the digits jump sideways in pixel steps and split into colors. */
function glitch(tl: gsap.core.Timeline, wrap: HTMLElement, text: HTMLElement) {
  const step = { duration: 0.06, ease: "steps(1)" };
  tl.to(wrap, { x: "0.04em", ...step })
    .to(text, { textShadow: GLITCH_A, ...step }, "<")
    .to(wrap, { x: "-0.03em", y: "0.02em", ...step })
    .to(text, { textShadow: GLITCH_B, ...step }, "<")
    .to(wrap, { x: 0, y: 0, ...step })
    .to(text, { textShadow: STEP_NUMBER_SHADOW, ...step }, "<");
  return tl;
}

/**
 * Arcade entrance for each step number: the digits roll like a score counter
 * while the number powers up in pixel steps, then it lands with a glitch.
 * While it stays on screen it glitches again every few seconds.
 */
function animateStepNumbers(section: HTMLElement): () => void {
  const idles: gsap.core.Timeline[] = [];
  gsap.utils.toArray<HTMLElement>("[data-num-wrap]", section).forEach((wrap) => {
    const text = wrap.querySelector<HTMLElement>("[data-num-text]");
    const digits = wrap.querySelectorAll<HTMLElement>("[data-num-digit]");
    const value = wrap.dataset.value ?? "";
    if (!text) return;
    const setDigits = (v: string) => digits.forEach((d) => (d.textContent = v));
    const holder = wrap.closest<HTMLElement>("[data-numero-paso]") ?? wrap;

    gsap.set(wrap, { autoAlpha: 0, transformOrigin: "0% 100%" });
    const idle = gsap.timeline({ paused: true, repeat: -1, repeatDelay: 3.5 });
    glitch(idle, wrap, text);
    idles.push(idle);
    let entered = false;
    let onScreen = false;

    const roll = { t: 0 };
    const tl = gsap.timeline({
      scrollTrigger: { trigger: holder, start: "top 85%", once: true },
      onComplete: () => {
        entered = true;
        if (onScreen) idle.restart(true);
      },
    });
    tl.set(wrap, { autoAlpha: 1 })
      .fromTo(wrap, { scale: 0.3 }, { scale: 1, duration: 0.5, ease: "steps(5)" })
      .to(
        roll,
        {
          t: 1,
          duration: 0.6,
          ease: "none",
          onUpdate() {
            setDigits(String(Math.floor(Math.random() * 100)).padStart(2, "0"));
          },
          onComplete() {
            setDigits(value);
          },
        },
        0,
      );
    glitch(tl, wrap, text);

    ScrollTrigger.create({
      trigger: holder,
      start: "top bottom",
      end: "bottom top",
      onToggle(self) {
        onScreen = self.isActive;
        if (!entered) return;
        if (onScreen) idle.restart(true);
        else idle.pause(0);
      },
    });
  });
  return () => idles.forEach((idle) => idle.kill());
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
          const unnumber = animateStepNumbers(section);
          const untype = animateTerminals(section);
          const untilt = tiltTerminals(section);
          return () => {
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
          className={`pointer-events-none relative z-[1] order-2 -mr-5 ${
            terminals ? "lg:ml-auto lg:mr-0 lg:block lg:w-[min(30vw,440px)] lg:shrink-0" : "opacity-0 lg:hidden"
          }`}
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
              className={`relative grid items-center gap-x-3 ${terminals ? "px-3 sm:px-5" : "px-5"} py-12 lg:flex lg:min-h-[100svh] lg:py-16 lg:px-[max(4vw,calc((100vw-1280px)/2))] ${
                terminals
                  ? "grid-cols-1 lg:justify-between lg:gap-[5vw]"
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
                    ? `mb-2 w-[62%] lg:mb-0 lg:w-[min(34vw,480px)] lg:shrink-0 xl:w-[min(36vw,560px)] ${
                        dogLeft ? "justify-self-start" : "justify-self-end lg:order-2"
                      }`
                    : dogLeft
                      ? "-ml-5 opacity-0 lg:hidden"
                      : "order-2 -mr-5 opacity-0 lg:hidden"
                }`}
                aria-hidden
              >
                <KumaPose src={KUMA_POSES[index] ?? KUMA_POSES[0]} />
              </div>

              {terminals ? (
                <div className="relative z-10 w-full max-w-[560px] lg:max-w-[600px] xl:max-w-[680px]">
                  {/* The step number sits above its terminal, never behind it. On desktop it
                      hangs above the terminal, so Kuma centers on the terminal itself. */}
                  <span
                    data-numero-paso="true"
                    aria-hidden
                    className="pointer-events-none relative mb-6 block w-fit font-[family-name:var(--font-pixel)] text-[clamp(104px,20vw,230px)] leading-[0.8] lg:absolute lg:bottom-full lg:left-0 lg:mb-8"
                  >
                    <StepNumber value={String(index + 1).padStart(2, "0")} />
                  </span>
                  <div data-term>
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
