"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { resetScramble, typeWords } from "@/lib/scramble";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { experience, type Locale, type UiCopy } from "@/content/site";
import { resolveTechItems } from "@/content/tech";
import { TerminalWindow, tiltTerminals } from "@/components/MiniTerminal";
import { ArcadeNumber, animateArcadeNumbers } from "@/components/ArcadeNumber";

gsap.registerPlugin(ScrollTrigger, useGSAP);

// Reference month for jobs that are still going, so the page renders the same
// on the server and in the browser.
const XP_NOW = "2026-12";
const XP_BLOCKS = 12;

function monthsBetween(start: string, end: string): number {
  const [sy, sm] = start.split("-").map(Number);
  const [ey, em] = end.split("-").map(Number);
  return (ey - sy) * 12 + (em - sm) + 1;
}

const jobMonths = experience.map((job) => monthsBetween(job.start, job.end ?? XP_NOW));
const maxMonths = Math.max(...jobMonths);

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
          const xp = scene.querySelectorAll<HTMLElement>("[data-xp-on]");
          gsap.set(words, { opacity: 0 });
          gsap.set(xp, { autoAlpha: 0 });
          ScrollTrigger.create({
            trigger: scene,
            start: "top 78%",
            onEnter: () => {
              gsap.set(words, { opacity: 1 });
              typeWords(words, { msPerChar: 45 });
              // The XP bar fills one block at a time, like a game meter.
              gsap.to(xp, { autoAlpha: 1, duration: 0.01, stagger: 0.07, delay: 0.4, overwrite: true });
            },
            onLeaveBack: () => {
              words.forEach((w) => resetScramble(w));
              gsap.set(words, { opacity: 0 });
              gsap.set(xp, { autoAlpha: 0, overwrite: true });
            },
          });
        });
        const unnumber = animateArcadeNumbers(section);
        return () => unnumber();
      });

      // Same tilt and lit border as the step terminals, with the mouse only.
      const untilt = tiltTerminals(section, { scroll: false });

      return () => {
        untilt();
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
          const level = String(experience.length - index).padStart(2, "0");
          const months = jobMonths[index];
          const ongoing = job.end === null;
          const filled = Math.max(1, Math.round((months / maxMonths) * XP_BLOCKS));
          const years = Math.floor(months / 12);
          const rest = months % 12;
          const duration = [years ? `${years}${copy.experience.years}` : "", rest ? `${rest}${copy.experience.months}` : ""]
            .filter(Boolean)
            .join(" ");
          return (
            <li
              key={job.id}
              data-escena="true"
              style={{ ["--i" as string]: index }}
              className="trabajo-apilado"
            >
              <div data-term>
                <TerminalWindow title={`${copy.experience.folder}/${job.id}`}>
                  <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
                    {/* Most recent job is the highest level. */}
                    <div data-arcade-holder="true" aria-hidden className="flex items-end gap-3 leading-none">
                      <span className="pb-[0.35em] font-[family-name:var(--font-pixel)] text-[13px] text-[var(--text-3)] sm:text-[15px]">
                        {copy.experience.levelLabel}
                      </span>
                      <span className="font-[family-name:var(--font-pixel)] text-[clamp(56px,9vw,104px)] leading-[0.8]">
                        <ArcadeNumber value={level} />
                      </span>
                    </div>
                    <span
                      data-etiqueta="true"
                      className="font-[family-name:var(--font-pixel)] text-[12px] uppercase tracking-[0.06em] text-[var(--accent-ink)] sm:text-[14px]"
                    >
                      {localized.periodDisplay}
                    </span>
                  </div>
                  <h3 className="mt-6 font-display text-[clamp(26px,4.4vw,60px)] font-extrabold leading-[1.02] tracking-[-0.035em] text-[var(--text)]">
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
                  <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-2 font-[family-name:var(--font-pixel)] text-[11px] text-[var(--text-3)] sm:text-[12px]">
                    <span>{copy.experience.xpLabel}</span>
                    <span aria-hidden className="flex gap-[3px]">
                      {Array.from({ length: XP_BLOCKS }, (_, b) =>
                        b < filled ? (
                          <span
                            key={b}
                            data-xp-on="true"
                            className={`h-2.5 w-2.5 bg-[var(--accent)] sm:h-3 sm:w-3 ${
                              ongoing && b === filled - 1 ? "animate-pulse" : ""
                            }`}
                          />
                        ) : (
                          <span key={b} className="h-2.5 w-2.5 bg-[var(--border)] sm:h-3 sm:w-3" />
                        ),
                      )}
                    </span>
                    <span>{ongoing ? copy.experience.ongoing : duration}</span>
                  </div>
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
