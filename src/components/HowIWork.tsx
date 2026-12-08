"use client";

import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { UiCopy } from "@/content/site";

gsap.registerPlugin(ScrollTrigger);

type HowIWorkProps = {
  copy: UiCopy;
};

export function HowIWork({ copy }: HowIWorkProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const { process: processCopy } = copy;

  useLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      const scenes = gsap.utils.toArray<HTMLElement>("[data-paso]");
      scenes.forEach((scene) => {
        const words = scene.querySelectorAll("[data-palabra]");
        gsap.fromTo(
          words,
          { yPercent: 110, opacity: 0 },
          {
            yPercent: 0,
            opacity: 1,
            stagger: 0.05,
            ease: "power3.out",
            scrollTrigger: {
              trigger: scene,
              start: "top 75%",
              end: "top 40%",
              scrub: true,
            },
          },
        );
      });
    }, section);

    return () => ctx.revert();
  }, []);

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
      <div className="relative px-5 pt-24 lg:px-[max(4vw,calc((100vw-1280px)/2))] lg:pt-28">
        <p className="mb-3 text-[12px] font-semibold uppercase tracking-[0.18em] text-[var(--accent-ink)]">
          {copy.nav.process}
        </p>
        <h2
          id="como-trabajo-titulo"
          className="font-display text-[clamp(40px,10vw,120px)] font-extrabold leading-[0.92] tracking-[-0.045em] text-[var(--text)]"
        >
          {titleBefore}{" "}
          <span className="text-mark">{mark}</span>
        </h2>
        <p
          aria-hidden
          className="pointer-events-none absolute right-[3vw] top-[38%] font-display text-[clamp(120px,24vw,360px)] font-extrabold leading-none text-transparent [-webkit-text-stroke:2px_var(--border-strong)]"
        >
          {processCopy.giantLabel}
        </p>
        <p className="mt-5 max-w-[42ch] text-[clamp(16px,1.8vw,18px)] text-[var(--text-2)]">
          {processCopy.subtitle}
        </p>
      </div>

      <ol className="mt-10 space-y-5 px-5 pb-16 lg:px-[max(4vw,calc((100vw-1280px)/2))]">
        {processCopy.steps.map((step, index) => {
          const words = step.title.split(" ");
          return (
            <li
              key={step.title}
              data-paso="true"
              style={{ ["--i" as string]: index }}
              className="trabajo-apilado rounded-[20px] border border-[var(--border)] bg-[var(--surface)] p-5 lg:p-8"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-3">
                <span className="font-display text-[18px] font-semibold text-[var(--text)]">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="text-[12px] font-semibold uppercase tracking-[0.14em] text-[var(--text-3)]">
                  {step.side}
                </span>
              </div>
              <h3 className="mt-5 font-display text-[clamp(26px,4.6vw,56px)] font-extrabold leading-[1.05] tracking-[-0.035em] text-[var(--text)]">
                {words.map((word) => (
                  <span
                    key={`${step.title}-${word}`}
                    className="mr-[0.25em] inline-block overflow-hidden pb-[0.08em] align-bottom last:mr-0"
                  >
                    <span data-palabra="true" className="inline-block">
                      {word}
                    </span>
                  </span>
                ))}
              </h3>
              <p className="mt-4 max-w-[62ch] text-[15px] leading-relaxed text-[var(--text-2)]">
                {step.body}
              </p>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
