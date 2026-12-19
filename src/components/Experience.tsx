"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { resetScramble, typeWords } from "@/lib/scramble";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { experience, type Locale, type UiCopy } from "@/content/site";
import { resolveTechItems } from "@/content/tech";
import { checkReveal, TerminalWindow, typeReveal } from "@/components/MiniTerminal";
import { stackReveal, type StackEffect } from "@/lib/stackReveal";
import { attachTilt, canHoverTilt } from "@/lib/tilt";
import { useSectionIntro } from "@/hooks/useSectionIntro";
import { SectionDivider, SHEET_CLASS } from "@/components/SectionDivider";

// Job titles type themselves letter by letter when true; false fades them in whole.
const TYPE_JOB_TITLES = false;

// How the tech tags of each card come in. For now each card tries a different
// one, in this order, so Matías can pick; then set them all to the chosen one.
// Typing was tried on the third card and dropped; the glow alone (fourth) is
// also kept on the third while the combinations are compared.
const STACK_EFFECTS: StackEffect[] = [
  { motion: "pop", glow: true },
  { motion: "drop", glow: true },
  { motion: "none", glow: true },
  { motion: "none", glow: true },
  { motion: "blur", glow: true },
];

gsap.registerPlugin(ScrollTrigger, useGSAP);

type ExperienceProps = {
  locale: Locale;
  copy: UiCopy;
};

export function Experience({ locale, copy }: ExperienceProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  useSectionIntro(sectionRef);

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;

      const mm = gsap.matchMedia();

      // The rail runs from the first job's ring to the last one's, no further.
      const list = section.querySelector<HTMLElement>("[data-timeline]");
      const rail = section.querySelector<HTMLElement>("[data-timeline-rail]");
      // Measured from where things are actually drawn, so it holds however the jobs
      // wrap on a phone. The rail runs a few pixels into the last ring, which covers it.
      const fitRail = () => {
        const rings = list ? Array.from(list.querySelectorAll<HTMLElement>("[data-ring]")) : [];
        if (!list || !rail || rings.length === 0) return;
        const box = list.getBoundingClientRect();
        const center = (ring: HTMLElement) => {
          const r = ring.getBoundingClientRect();
          return r.top + r.height / 2 - box.top;
        };
        rail.style.top = `${center(rings[0])}px`;
        rail.style.bottom = `${Math.max(0, box.height - center(rings[rings.length - 1]) - 4)}px`;
      };
      fitRail();
      // Fonts and late layout can move the rings without resizing the list itself.
      document.fonts?.ready.then(() => {
        fitRail();
        ScrollTrigger.refresh();
      });
      ScrollTrigger.addEventListener("refreshInit", fitRail);
      let refreshing = 0;
      const resized = new ResizeObserver(() => {
        fitRail();
        cancelAnimationFrame(refreshing);
        refreshing = requestAnimationFrame(() => ScrollTrigger.refresh());
      });
      if (list) {
        resized.observe(list);
        list.querySelectorAll<HTMLElement>(":scope > li").forEach((job) => resized.observe(job));
      }

      mm.add("(prefers-reduced-motion: reduce)", () => {
        section.querySelectorAll<HTMLElement>("[data-ring]").forEach((ring) => {
          ring.dataset.on = "true";
          ring.dataset.done = "true";
          if (ring.parentElement) ring.parentElement.dataset.reached = "true";
        });
      });

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // The rail fills with the scroll.
        const fill = section.querySelector<HTMLElement>("[data-timeline-fill]");
        // Each job's ring is driven by where the rail's tip is actually drawn: it
        // starts filling as the tip comes close and is complete, with a tick, once
        // the tip has gone through it. Measured live, so it stays in step on
        // phones too.
        const rings = gsap.utils
          .toArray<HTMLElement>("[data-ring]", section)
          .map((ring) => ({ ring, arc: ring.querySelector<SVGCircleElement>("[data-ring-arc]") }));
        rings.forEach(({ arc }) => arc && gsap.set(arc, { strokeDashoffset: 1 }));
        let railTween: gsap.core.Tween | null = null;
        const syncRings = () => {
          if (!fill) return;
          const tip = fill.getBoundingClientRect().bottom;
          // Once the rail is fully drawn every ring is done, whatever half a
          // pixel of rounding says about the last one.
          const railDone = (railTween?.progress() ?? 0) >= 0.999;
          rings.forEach(({ ring, arc }) => {
            if (!arc) return;
            const r = ring.getBoundingClientRect();
            // The rail ends at the last ring's center, so a ring has to be full by the
            // time the tip reaches its center, or the last one never completes.
            const lead = 90;
            const center = r.top + r.height / 2;
            const raw = gsap.utils.clamp(0, 1, (tip - (center - lead)) / lead);
            const p = railDone || raw >= 0.97 ? 1 : raw;
            arc.style.strokeDashoffset = String(1 - p);
            const job = ring.parentElement;
            if (p > 0) {
              ring.dataset.on = "true";
              if (job) job.dataset.reached = "true";
            } else {
              delete ring.dataset.on;
              if (job) delete job.dataset.reached;
            }
            if (p >= 1) ring.dataset.done = "true";
            else delete ring.dataset.done;
          });
        };
        if (rail && fill) {
          railTween = gsap.fromTo(
            fill,
            { scaleY: 0 },
            {
              scaleY: 1,
              ease: "none",
              onUpdate: syncRings,
              scrollTrigger: {
                trigger: rail,
                // The tip is drawn at the middle of the screen.
                start: "top 50%",
                // clamp: if the page can't scroll that far, end at the bottom of the page.
                end: "clamp(bottom 50%)",
                scrub: 0.4,
                onUpdate: syncRings,
              },
            },
          );
        }

        const restorers: Array<() => void> = [];
        const scenes = gsap.utils.toArray<HTMLElement>("[data-escena]", section);
        scenes.forEach((scene, sceneIndex) => {
          const words = scene.querySelectorAll<HTMLElement>("[data-palabra]");
          // The window itself (not [data-term], which the hover lift moves).
          const win = scene.querySelector<HTMLElement>("[data-term]")?.firstElementChild;
          gsap.set(words, { opacity: 0 });
          // Sober entrance: the window rises into place while it opens from the
          // top down, then the role types itself.
          // The rest of the card (company, highlights, stack) comes into focus all
          // at once, without waiting for the title to finish typing.
          // Like the steps: the company and the stack prompt type themselves,
          // each highlight runs like a test and the stack is scanned in.
          const company = scene.querySelector<HTMLElement>("[data-x-type]");
          const points = scene.querySelectorAll<HTMLElement>("[data-check]");
          const prompt = scene.querySelector<HTMLElement>("[data-x-prompt]");
          const stack = scene.querySelector<HTMLElement>("[data-stack]");
          let enter: gsap.core.Timeline | null = null;
          if (win) {
            enter = gsap.timeline({ paused: true });
            enter.fromTo(
              win,
              { opacity: 0, y: 44, clipPath: "inset(0% 0% 22% 0%)" },
              {
                opacity: 1,
                y: 0,
                clipPath: "inset(0% 0% 0% 0%)",
                duration: 0.85,
                ease: "power3.out",
                onComplete: () => gsap.set(win, { clearProps: "clipPath" }),
              },
            );
            enter.addLabel("body", 0.75);
            if (company) enter.add(typeReveal(company, 0.03, restorers).play(), "body");
            points.forEach((point) => enter?.add(checkReveal(point, restorers).play(), ">-0.12"));
            if (prompt) enter.add(typeReveal(prompt, 0.03, restorers).play(), ">");
            if (stack) {
              const effect = STACK_EFFECTS[sceneIndex % STACK_EFFECTS.length];
              enter.add(stackReveal(stack, effect, restorers).play(), ">-0.05");
            }
          }
          ScrollTrigger.create({
            trigger: scene,
            // In step with the rail: the window comes in as the line, drawn at the
            // middle of the screen, starts filling this job's ring.
            start: "top 52%",
            onEnter: () => {
              enter?.play();
              if (TYPE_JOB_TITLES) {
                gsap.set(words, { opacity: 1 });
                typeWords(words, { msPerChar: 45, delay: 350 });
              } else {
                gsap.to(words, { opacity: 1, duration: 0.5, delay: 0.2, ease: "power2.out", overwrite: "auto" });
              }
            },
            onLeaveBack: () => {
              // The title leaves together with its window: it is only cleared
              // once the window has finished going away.
              const clear = () => {
                words.forEach((w) => resetScramble(w));
                gsap.set(words, { opacity: 0 });
              };
              if (!enter) return clear();
              enter.eventCallback("onReverseComplete", clear);
              enter.reverse();
            },
          });
        });
        return () => restorers.forEach((fn) => fn());
      });

      // Mouse only, and no tilt: the window rises a little, a soft light
      // follows the pointer and the border lights up where it is.
      const untilt: Array<() => void> = [];
      if (canHoverTilt()) {
        gsap.utils.toArray<HTMLElement>("[data-term]", section).forEach((term) => {
          const unlift = attachTilt(term, { maxY: 0, maxX: 0, scale: 1, lift: -6 });
          const glares = term.querySelectorAll<HTMLElement>("[data-glare]");
          const light = (on: boolean) => () =>
            glares.forEach((glare) => {
              glare.style.opacity = on ? "1" : "0";
            });
          const on = light(true);
          const off = light(false);
          term.addEventListener("pointerenter", on);
          term.addEventListener("pointerleave", off);
          untilt.push(() => {
            term.removeEventListener("pointerenter", on);
            term.removeEventListener("pointerleave", off);
            unlift();
          });
        });
      }

      return () => {
        resized.disconnect();
        ScrollTrigger.removeEventListener("refreshInit", fitRail);
        cancelAnimationFrame(refreshing);
        untilt.forEach((fn) => fn());
        mm.revert();
      };
    },
    { scope: sectionRef },
  );

  return (
    <section
      ref={sectionRef}
      id="experiencia"
      aria-labelledby="experiencia-titulo"
      className={`relative scroll-mt-20 overflow-x-clip bg-[var(--section)] ${SHEET_CLASS}`}
      style={{ zIndex: 15 }}
    >
      <SectionDivider index={4} />
      <div data-section-head="true" className="relative px-5 pt-24 lg:px-[max(4vw,calc((100vw-1280px)/2))] lg:pt-28">
        <p className="mb-3 flex items-center gap-3 text-[12px] font-semibold uppercase tracking-[0.18em] text-[var(--accent-ink)]">
          <span data-section-rule="true" aria-hidden className="block h-[2px] w-8 shrink-0 bg-[var(--accent)]" />
          <span data-section-label="true">{copy.nav.experience}</span>
        </p>
        <h2
          id="experiencia-titulo"
          data-section-title="true"
          aria-label={copy.experience.title}
          className="font-display text-[clamp(44px,12.5vw,168px)] font-extrabold leading-[0.88] tracking-[-0.045em] text-[var(--text)] lg:text-[clamp(64px,11vw,168px)]"
        >
          {copy.experience.title}
        </h2>
        <p
          aria-hidden
          data-giant-word="true"
          className="pointer-events-none absolute right-[4vw] top-[44%] -z-10 font-display text-[clamp(160px,30vw,440px)] font-extrabold leading-none text-transparent [-webkit-text-stroke:2px_var(--border-strong)]"
        >
          {copy.experience.giantLabel}
        </p>
        <p className="mt-5 max-w-[40ch] text-[clamp(16px,1.8vw,18px)] text-[var(--text-2)]">
          {copy.experience.subtitle}
        </p>
      </div>

      <div className="mt-10 px-5 pb-16 lg:px-[max(4vw,calc((100vw-1280px)/2))]">
      <ol data-timeline="true" className="relative space-y-5 pl-8 sm:pl-14 lg:pl-[200px]">
        {/* The timeline: a thin rail beside the jobs that fills as you scroll. */}
        <span
          aria-hidden
          data-timeline-rail="true"
          className="pointer-events-none absolute bottom-0 left-[9px] top-0 w-[2px] bg-[var(--border)] sm:left-[19px]"
        >
          <span
            data-timeline-fill="true"
            className="absolute inset-0 origin-top bg-[var(--accent)] shadow-[0_0_10px_rgba(255,181,71,0.5)]"
          />
        </span>
        {experience.map((job, index) => {
          const localized = job[locale];
          const words = localized.role.split(" ");
          return (
            <li
              key={job.id}
              data-escena="true"
              style={{ ["--i" as string]: index }}
              className="group/job relative"
            >
              {/* Its ring on the timeline, level with the job's first line: it fills while you
                  read this job and ends in a tick. */}
              <span
                aria-hidden
                data-ring="true"
                className="group/ring pointer-events-none absolute -left-[36px] top-[50px] z-[1] block h-7 w-7 rounded-full bg-[var(--wine)] sm:-left-[52px] sm:top-[54px] sm:h-8 sm:w-8 lg:-left-[196px]"
              >
                <svg viewBox="0 0 32 32" className="h-full w-full -rotate-90 overflow-visible">
                  <circle cx="16" cy="16" r="12" fill="none" strokeWidth="3" style={{ stroke: "var(--border-strong)" }} />
                  <circle
                    data-ring-arc="true"
                    cx="16"
                    cy="16"
                    r="12"
                    fill="none"
                    strokeWidth="3"
                    pathLength={1}
                    strokeDasharray="1 1"
                    style={{ stroke: "var(--accent)", filter: "drop-shadow(0 0 4px rgba(255,181,71,0.6))" }}
                  />
                  <circle
                    cx="16"
                    cy="16"
                    r="8"
                    className="origin-center scale-0 transition-transform duration-300 group-data-[done=true]/ring:scale-100"
                    style={{ fill: "var(--accent)" }}
                  />
                  <path
                    d="M11.5 16.5l3 3 6-6.5"
                    fill="none"
                    strokeWidth="2.5"
                    strokeLinecap="square"
                    className="rotate-90 opacity-0 transition-opacity duration-300 [transform-origin:16px_16px] group-data-[done=true]/ring:opacity-100"
                    style={{ stroke: "var(--wine)" }}
                  />
                </svg>
              </span>
              {/* On wide screens the dates live on the timeline, beside the ring: the
                  start year, how long it lasted and the full period. */}
              <div
                aria-hidden
                className="pointer-events-none absolute -left-[150px] top-[46px] hidden w-[132px] lg:block"
              >
                <p className="font-display text-[44px] font-extrabold leading-none tracking-[-0.03em] text-[var(--text-4)] transition-colors duration-500 group-data-[reached=true]/job:text-[var(--text)]">
                  {localized.periodDisplay.match(/\d{4}/)?.[0]}
                </p>
                <p className="mt-2 font-mono text-[13px] text-[var(--accent-ink)]">{localized.durationDisplay}</p>
                <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--text-3)]">
                  {localized.periodDisplay}
                </p>
              </div>
              <div data-term className="lg:max-w-[920px]">
                <TerminalWindow title={`${copy.experience.folder}/${job.id}`}>
                  <div className="flex flex-wrap items-baseline justify-between gap-3 font-mono text-[12px] sm:text-[13px]">
                    <span className="text-[var(--accent-ink)]">
                      {String(index + 1).padStart(2, "0")} / {String(experience.length).padStart(2, "0")}
                    </span>
                    <span data-etiqueta="true" className="uppercase tracking-[0.12em] text-[var(--text-3)] lg:hidden">
                      {localized.periodDisplay}
                    </span>
                  </div>
                  <h3 className="mt-5 font-display text-[clamp(26px,4.4vw,60px)] font-extrabold leading-[1.02] tracking-[-0.035em] text-[var(--text)]">
                    {words.map((word) => (
                      <span
                        key={`${job.id}-${word}`}
                        className="mr-[0.25em] inline-block overflow-hidden pb-[0.08em] align-bottom last:mr-0"
                      >
                        <span data-palabra="true" className="inline-block">
                          {word}
                        </span>
                      </span>
                    ))}
                  </h3>
                  <p data-bajada="true" data-x-type className="mt-2 font-mono text-[14px] text-[var(--accent-ink)] sm:text-[15px]">
                    @ {localized.company}
                  </p>
                  <ul className="mt-6 space-y-3">
                    {localized.highlights.map((item) => (
                      <li key={item} data-check className="flex max-w-[72ch] gap-3">
                        <span
                          data-tick
                          aria-hidden
                          className="inline-block w-[1ch] shrink-0 font-mono text-[15px] leading-relaxed text-[var(--accent)]"
                        >
                          &gt;
                        </span>
                        <span data-check-text className="font-sans text-[15px] leading-relaxed text-[var(--text-2)]">
                          {item}
                        </span>
                      </li>
                    ))}
                  </ul>
                  <p className="mt-6 font-mono text-[13px] text-[var(--text-3)]">
                    <span className="text-[var(--accent-ink)]">$</span> <span data-x-prompt>{copy.experience.stackPrompt}</span>
                  </p>
                  <div data-stack className="relative mt-2 flex flex-wrap gap-2">
                    {resolveTechItems(job.stack).map((tech) => (
                      <span
                        key={tech.label}
                        className="inline-flex items-center gap-1.5 rounded-[6px] border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 font-mono text-[12px] text-[var(--text-3)]"
                      >
                        {"icon" in tech && tech.icon ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={tech.icon} alt="" width={14} height={14} className="h-3.5 w-3.5 object-contain" aria-hidden />
                        ) : null}
                        {tech.label}
                      </span>
                    ))}
                  </div>
                </TerminalWindow>
              </div>
            </li>
          );
        })}
      </ol>
      </div>
    </section>
  );
}
