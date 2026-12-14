"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { UiCopy } from "@/content/site";
import { animateTerminals, DoneTerminal, StepTerminal, tiltTerminals } from "@/components/MiniTerminal";

gsap.registerPlugin(ScrollTrigger, useGSAP);

// Kuma shows up once, next to the terminal, instead of once per step.
const KUMA = "/kuma/kuma-2-notebook-cut-r20261212.webp";

type Props = {
  copy: UiCopy;
};

/**
 * "Cómo trabajo" told as terminal sessions: each step opens its own small
 * window when it scrolls into view and its lines type themselves in order.
 * The previous layout (one Kuma pose per step) lives in HowIWork.tsx.
 */
export function HowIWorkTerminal({ copy }: Props) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const { process: processCopy } = copy;
  const term = processCopy.terminal;
  const mark = processCopy.titleMark;
  const titleBefore = processCopy.title.replace(new RegExp(`${mark}$`, "i"), "").trimEnd();

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(section.querySelectorAll("[data-intro]"), {
          y: 16,
          opacity: 0,
          filter: "blur(8px)",
          stagger: 0.1,
          duration: 0.7,
          ease: "power3.out",
          scrollTrigger: { trigger: section, start: "top 70%", once: true },
        });

        const untype = animateTerminals(section);
        const untilt = tiltTerminals(section);
        return () => {
          untilt();
          untype();
        };
      });

      return () => mm.revert();
    },
    { scope: sectionRef },
  );

  return (
    <section
      ref={sectionRef}
      id="como-trabajo"
      aria-labelledby="como-trabajo-titulo"
      className="relative scroll-mt-20 overflow-x-clip bg-[var(--section)] px-5 py-24 lg:px-[max(4vw,calc((100vw-1280px)/2))] lg:py-32"
      style={{ zIndex: 13 }}
    >
      <div className="grid gap-12 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <h2
            id="como-trabajo-titulo"
            data-intro
            className="font-display text-[clamp(44px,9vw,120px)] font-extrabold leading-[0.9] tracking-[-0.045em] text-[var(--text)]"
          >
            {titleBefore} <span className="text-mark">{mark}</span>
          </h2>
          <p data-intro className="mt-6 max-w-[34ch] text-[clamp(16px,1.6vw,19px)] text-[var(--text-2)]">
            {term.subtitle}
          </p>
          <div data-intro aria-hidden className="pointer-events-none mt-10 hidden w-[min(300px,75%)] lg:block">
            <img
              src={KUMA}
              alt=""
              width={720}
              height={720}
              loading="lazy"
              className="block aspect-square w-full object-contain object-bottom drop-shadow-[0_18px_30px_rgba(0,0,0,0.35)]"
            />
          </div>
        </div>

        <div className="relative">
          <ol className="space-y-6 lg:space-y-8">
            {processCopy.steps.map((step, index) => {
              return (
                <li key={step.title} data-term>
                  <StepTerminal step={step} index={index} term={term} />
                </li>
              );
            })}
          </ol>

          <div data-term className="mt-6 lg:mt-8">
            <DoneTerminal term={term} />
          </div>

          <div aria-hidden className="pointer-events-none mx-auto mt-8 w-[min(240px,60%)] lg:hidden">
            <img
              src={KUMA}
              alt=""
              width={720}
              height={720}
              loading="lazy"
              className="block aspect-square w-full object-contain object-bottom drop-shadow-[0_18px_30px_rgba(0,0,0,0.35)]"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
