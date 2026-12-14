"use client";

import { useRef, type ReactNode } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { UiCopy } from "@/content/site";

gsap.registerPlugin(ScrollTrigger, useGSAP);

// Kuma shows up once, next to the terminal, instead of once per step.
const KUMA = "/kuma/kuma-2-notebook-cut-r20261212.webp";

/** One small terminal window: title bar with three dots, mono body. */
function TerminalWindow({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div
      data-window
      className="overflow-hidden rounded-[12px] border border-[var(--border)] bg-[var(--wine)] shadow-[0_24px_60px_-28px_rgba(0,0,0,0.65)]"
    >
      <div data-bar className="flex items-center gap-2 border-b border-[var(--border)] bg-[var(--surface)] px-4 py-2.5">
        <span data-dot aria-hidden className="h-2.5 w-2.5 rounded-full bg-[var(--accent)]" />
        <span data-dot aria-hidden className="h-2.5 w-2.5 rounded-full bg-[var(--accent-ink)]" />
        <span data-dot aria-hidden className="h-2.5 w-2.5 rounded-full bg-[var(--text-4)]" />
        <span data-wtitle className="ml-3 truncate font-mono text-[11px] text-[var(--text-3)]">
          {title}
        </span>
      </div>
      <div data-body className="px-5 py-5 font-mono text-[13px] leading-relaxed sm:px-6 sm:py-6 sm:text-[14px]">{children}</div>
    </div>
  );
}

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

        const terms = gsap.utils.toArray<HTMLElement>("[data-term]", section);
        const restore: Array<() => void> = [];

        terms.forEach((term) => {
          const win = term.querySelector<HTMLElement>("[data-window]");
          const bar = term.querySelector<HTMLElement>("[data-bar]");
          const body = term.querySelector<HTMLElement>("[data-body]");
          const dots = term.querySelectorAll<HTMLElement>("[data-dot]");
          const wtitle = term.querySelector<HTMLElement>("[data-wtitle]");
          const ticks = term.querySelectorAll<HTMLElement>("[data-tick]");
          const finalCaret = term.querySelector<HTMLElement>("[data-final-caret]");
          const lines = gsap.utils.toArray<HTMLElement>("[data-type]", term);
          if (!win || !bar || !body) return;

          // Each typed line keeps its full size from the start (the part not
          // typed yet is invisible), so nothing jumps while it types.
          // Screen readers get the whole line at once.
          const typers = lines.map((el) => {
            const full = el.textContent ?? "";
            const speed = Number(el.dataset.speed ?? "0.025");
            el.textContent = "";
            const sr = document.createElement("span");
            sr.className = "sr-only";
            sr.textContent = full;
            const shown = document.createElement("span");
            shown.setAttribute("aria-hidden", "true");
            const caret = document.createElement("span");
            caret.setAttribute("aria-hidden", "true");
            caret.className =
              "ml-[1px] inline-block h-[1em] w-[0.5em] translate-y-[2px] bg-[var(--accent)] align-baseline";
            caret.style.visibility = "hidden";
            const rest = document.createElement("span");
            rest.setAttribute("aria-hidden", "true");
            rest.style.visibility = "hidden";
            rest.textContent = full;
            el.append(sr, shown, caret, rest);
            restore.push(() => {
              el.textContent = full;
            });
            return { full, speed, shown, caret, rest };
          });

          gsap.set(win, { opacity: 0, y: 28, scale: 0.96, transformOrigin: "50% 0%" });
          gsap.set(body, { clipPath: "inset(0 0 100% 0)" });
          gsap.set(dots, { scale: 0 });
          gsap.set(wtitle, { opacity: 0, x: -6 });
          gsap.set(ticks, { opacity: 0 });
          if (finalCaret) gsap.set(finalCaret, { opacity: 0 });

          const tl = gsap.timeline({ scrollTrigger: { trigger: term, start: "top 80%", once: true } });

          // The window pops in, the dots light up, then the body unrolls.
          tl.to(win, { opacity: 1, y: 0, scale: 1, duration: 0.5, ease: "back.out(1.6)" })
            .to(dots, { scale: 1, duration: 0.25, stagger: 0.06, ease: "back.out(3)" }, "-=0.2")
            .to(wtitle, { opacity: 1, x: 0, duration: 0.3, ease: "power2.out" }, "<")
            .to(body, { clipPath: "inset(0 0 0% 0)", duration: 0.45, ease: "power2.inOut" }, "-=0.1");

          typers.forEach(({ full, speed, shown, caret, rest }) => {
            const counter = { n: 0 };
            const tick = shown.parentElement?.previousElementSibling;
            if (tick instanceof HTMLElement && tick.hasAttribute("data-tick")) {
              tl.to(tick, { opacity: 1, duration: 0.15 });
            }
            tl.set(caret, { visibility: "visible" }).to(counter, {
              n: full.length,
              duration: Math.min(1.6, Math.max(0.3, full.length * speed)),
              ease: "none",
              onUpdate() {
                const i = Math.round(counter.n);
                shown.textContent = full.slice(0, i);
                rest.textContent = full.slice(i);
              },
            });
            tl.set(caret, { visibility: "hidden" }, "+=0.08");
          });

          if (finalCaret) tl.to(finalCaret, { opacity: 1, duration: 0.2 });
        });

        return () => {
          restore.forEach((fn) => fn());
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
              const line = term.steps[index];
              const num = String(index + 1).padStart(2, "0");
              return (
                <li key={step.title} data-term>
                  <TerminalWindow title={`${term.windowTitle} · ${num}`}>
                    <p data-type className="text-[var(--text-4)]">
                      {`# ${num} · ${step.side.toLowerCase()}`}
                    </p>
                    <p className="mt-1 text-[var(--text)]">
                      <span aria-hidden className="text-[var(--accent)]">$ </span>
                      <span data-type data-speed="0.05">{line?.cmd}</span>
                    </p>
                    <h3
                      data-type
                      data-speed="0.03"
                      className="mt-3 font-display text-[clamp(20px,2.2vw,26px)] font-bold tracking-[-0.02em] text-[var(--text)]"
                    >
                      {step.title}
                    </h3>
                    <p
                      data-type
                      data-speed="0.012"
                      className="mt-2 max-w-[60ch] font-sans text-[15px] leading-relaxed text-[var(--text-2)]">
                      {step.body}
                    </p>
                    <ul className="mt-3 space-y-1">
                      {line?.checks.map((check) => (
                        <li key={check} className="text-[var(--text-3)]">
                          <span data-tick aria-hidden className="text-[var(--accent-ink)]">
                            ✓{" "}
                          </span>
                          <span data-type data-speed="0.02">
                            {check}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </TerminalWindow>
                </li>
              );
            })}
          </ol>

          <div data-term className="mt-6 lg:mt-8">
            <TerminalWindow title={term.windowTitle}>
              <p className="text-[var(--text)]">
                <span aria-hidden className="text-[var(--accent)]">$ </span>
                <span data-tick className="text-[var(--accent-ink)]">
                  ●{" "}
                </span>
                <span data-type data-speed="0.035">
                  {term.done}
                </span>
                <span
                  aria-hidden
                  data-final-caret
                  className="caret ml-1 inline-block h-[1.05em] w-[0.55em] translate-y-[3px] bg-[var(--accent)]"
                />
              </p>
            </TerminalWindow>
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
