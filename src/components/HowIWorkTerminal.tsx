"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { UiCopy } from "@/content/site";

gsap.registerPlugin(ScrollTrigger, useGSAP);

// Kuma shows up once, next to the terminal, instead of once per step.
const KUMA = "/kuma/kuma-2-notebook-cut-r20261212.webp";

type Props = {
  copy: UiCopy;
};

/**
 * "Cómo trabajo" told as a terminal session: each step is a command that
 * types itself when it scrolls into view, followed by its output.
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

        const blocks = gsap.utils.toArray<HTMLElement>("[data-cmd-block]", section);
        blocks.forEach((block) => {
          const cmd = block.querySelector<HTMLElement>("[data-cmd]");
          const outs = block.querySelectorAll<HTMLElement>("[data-out]");
          const full = cmd?.dataset.cmd ?? "";
          if (cmd) cmd.textContent = "";
          gsap.set(outs, { opacity: 0, y: 6, filter: "blur(4px)" });
          const counter = { n: 0 };
          gsap
            .timeline({ scrollTrigger: { trigger: block, start: "top 78%", once: true } })
            .to(counter, {
              n: full.length,
              duration: Math.max(0.35, full.length * 0.045),
              ease: "none",
              onUpdate() {
                if (cmd) cmd.textContent = full.slice(0, Math.round(counter.n));
              },
            })
            .to(
              outs,
              { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.35, stagger: 0.12, ease: "power2.out" },
              "+=0.15",
            );
        });

        const done = section.querySelector<HTMLElement>("[data-done]");
        if (done) {
          gsap.from(done, {
            opacity: 0,
            duration: 0.4,
            scrollTrigger: { trigger: done, start: "top 85%", once: true },
          });
        }

        return () => {
          blocks.forEach((block) => {
            const cmd = block.querySelector<HTMLElement>("[data-cmd]");
            if (cmd) cmd.textContent = cmd.dataset.cmd ?? "";
          });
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
          <div className="overflow-hidden rounded-[14px] border border-[var(--border)] bg-[var(--wine)] shadow-[0_30px_80px_-30px_rgba(0,0,0,0.65)]">
            <div className="flex items-center gap-2 border-b border-[var(--border)] bg-[var(--surface)] px-4 py-3">
              <span aria-hidden className="h-3 w-3 rounded-full bg-[var(--accent)]" />
              <span aria-hidden className="h-3 w-3 rounded-full bg-[var(--accent-ink)]" />
              <span aria-hidden className="h-3 w-3 rounded-full bg-[var(--text-4)]" />
              <span className="ml-3 truncate font-mono text-[12px] text-[var(--text-3)]">{term.windowTitle}</span>
            </div>

            <div className="px-5 py-7 font-mono text-[13px] leading-relaxed sm:px-7 sm:text-[14px]">
              <ol className="space-y-10">
                {processCopy.steps.map((step, index) => {
                  const line = term.steps[index];
                  return (
                    <li key={step.title} data-cmd-block>
                      <p className="text-[var(--text-4)]">
                        # {String(index + 1).padStart(2, "0")} · {step.side.toLowerCase()}
                      </p>
                      <p className="mt-1 text-[var(--text)]">
                        <span aria-hidden className="text-[var(--accent)]">$ </span>
                        <span data-cmd={line?.cmd}>{line?.cmd}</span>
                      </p>
                      <h3
                        data-out
                        className="mt-3 font-display text-[clamp(20px,2.2vw,26px)] font-bold tracking-[-0.02em] text-[var(--text)]"
                      >
                        {step.title}
                      </h3>
                      <p data-out className="mt-2 max-w-[60ch] font-sans text-[15px] leading-relaxed text-[var(--text-2)]">
                        {step.body}
                      </p>
                      <ul className="mt-3 space-y-1">
                        {line?.checks.map((check) => (
                          <li key={check} data-out className="text-[var(--text-3)]">
                            <span aria-hidden className="text-[var(--accent-ink)]">✓ </span>
                            {check}
                          </li>
                        ))}
                      </ul>
                    </li>
                  );
                })}
              </ol>
              <p data-done className="mt-10 text-[var(--text)]">
                <span aria-hidden className="text-[var(--accent)]">$ </span>
                <span className="text-[var(--accent-ink)]">●</span> {term.done}
                <span
                  aria-hidden
                  className="caret ml-1 inline-block h-[1.05em] w-[0.55em] translate-y-[3px] bg-[var(--accent)]"
                />
              </p>
            </div>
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
