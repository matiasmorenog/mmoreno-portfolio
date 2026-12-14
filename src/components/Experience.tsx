"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { resetScramble, typeWords } from "@/lib/scramble";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { experience, type Locale, type UiCopy } from "@/content/site";
import { resolveTechItems } from "@/content/tech";
import { TerminalWindow } from "@/components/MiniTerminal";
import { attachTilt, canHoverTilt } from "@/lib/tilt";

gsap.registerPlugin(ScrollTrigger, useGSAP);

type ExperienceProps = {
  locale: Locale;
  copy: UiCopy;
};

export function Experience({ locale, copy }: ExperienceProps) {
  const sectionRef = useRef<HTMLElement | null>(null);

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;

      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const scenes = gsap.utils.toArray<HTMLElement>("[data-escena]", section);
        scenes.forEach((scene) => {
          const words = scene.querySelectorAll<HTMLElement>("[data-palabra]");
          gsap.set(words, { opacity: 0 });
          ScrollTrigger.create({
            trigger: scene,
            start: "top 78%",
            onEnter: () => {
              gsap.set(words, { opacity: 1 });
              typeWords(words, { msPerChar: 45 });
            },
            onLeaveBack: () => {
              words.forEach((w) => resetScramble(w));
              gsap.set(words, { opacity: 0 });
            },
          });
        });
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
      className="relative scroll-mt-20 overflow-x-clip bg-[var(--section)]"
      style={{ zIndex: 15 }}
    >
      <div className="relative px-5 pt-24 lg:px-[max(4vw,calc((100vw-1280px)/2))] lg:pt-28">
        <p className="mb-3 text-[12px] font-semibold uppercase tracking-[0.18em] text-[var(--accent-ink)]">
          {copy.nav.experience}
        </p>
        <h2
          id="experiencia-titulo"
          aria-label={copy.experience.title}
          className="font-display text-[clamp(44px,12.5vw,168px)] font-extrabold leading-[0.88] tracking-[-0.045em] text-[var(--text)] lg:text-[clamp(64px,11vw,168px)]"
        >
          {copy.experience.title}
        </h2>
        <p
          aria-hidden
          className="pointer-events-none absolute right-[4vw] top-[44%] font-display text-[clamp(160px,30vw,440px)] font-extrabold leading-none text-transparent [-webkit-text-stroke:2px_var(--border-strong)]"
        >
          {copy.experience.giantLabel}
        </p>
        <p className="mt-5 max-w-[40ch] text-[clamp(16px,1.8vw,18px)] text-[var(--text-2)]">
          {copy.experience.subtitle}
        </p>
      </div>

      <ol className="mt-10 space-y-5 px-5 pb-16 lg:px-[max(4vw,calc((100vw-1280px)/2))]">
        {experience.map((job, index) => {
          const localized = job[locale];
          const words = localized.role.split(" ");
          return (
            <li
              key={job.id}
              data-escena="true"
              style={{ ["--i" as string]: index }}
              className="trabajo-apilado"
            >
              <div data-term>
                <TerminalWindow title={`${copy.experience.folder}/${job.id}`}>
                  <div className="flex flex-wrap items-baseline justify-between gap-3 font-mono text-[12px] sm:text-[13px]">
                    <span className="text-[var(--accent-ink)]">
                      {String(index + 1).padStart(2, "0")} / {String(experience.length).padStart(2, "0")}
                    </span>
                    <span data-etiqueta="true" className="uppercase tracking-[0.12em] text-[var(--text-3)]">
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
                  <p data-bajada="true" className="mt-2 font-mono text-[14px] text-[var(--accent-ink)] sm:text-[15px]">
                    @ {localized.company}
                  </p>
                  <ul className="mt-6 space-y-3">
                    {localized.highlights.map((item) => (
                      <li key={item} className="flex max-w-[72ch] gap-3">
                        <span aria-hidden className="font-mono text-[15px] leading-relaxed text-[var(--accent)]">
                          &gt;
                        </span>
                        <span className="font-sans text-[15px] leading-relaxed text-[var(--text-2)]">{item}</span>
                      </li>
                    ))}
                  </ul>
                  <p className="mt-6 font-mono text-[13px] text-[var(--text-3)]">
                    <span className="text-[var(--accent-ink)]">$</span> {copy.experience.stackPrompt}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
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
    </section>
  );
}
