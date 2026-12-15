"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger, useGSAP);

type CommandTransitionProps = {
  /** Prompt path shown before the command. */
  prompt: string;
  /** The command that gets typed as you scroll, e.g. "cd ./como-trabajo". */
  command: string;
  /** First output line once the command runs, e.g. "abriendo ./como-trabajo". */
  running: string;
  /** Label beside the progress bar. */
  loading: string;
  /** Step commands printed as the command's output. */
  steps: string[];
};

/**
 * Between two sections the screen becomes a terminal that runs a command: once
 * it is on screen the command types itself, Enter is "pressed" and the output
 * streams in with a progress bar. Then, with the scroll, the monitor switches
 * off like an old TV (it collapses to a bright line) and the line opens back up
 * onto the next section, which waits right behind it.
 */
export function CommandTransition({ prompt, command, running, loading, steps }: CommandTransitionProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);

  useGSAP(
    () => {
      const root = rootRef.current;
      if (!root) return;
      const screen = root.querySelector<HTMLElement>("[data-screen]");
      const typed = root.querySelector<HTMLElement>("[data-typed]");
      const caret = root.querySelector<HTMLElement>("[data-caret]");
      const enter = root.querySelector<HTMLElement>("[data-enter]");
      const fill = root.querySelector<HTMLElement>("[data-fill]");
      const percent = root.querySelector<HTMLElement>("[data-percent]");
      const outs = gsap.utils.toArray<HTMLElement>(root.querySelectorAll("[data-out]"));
      const flash = root.querySelector<HTMLElement>("[data-flash]");
      if (!screen || !typed || !caret || !enter || !fill || !percent || !flash) return;

      const panels = gsap.utils.toArray<HTMLElement>(root.querySelectorAll("[data-panel]"));

      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const state = { n: 0, p: 0 };
        const reset = () => {
          state.n = 0;
          state.p = 0;
          typed.textContent = "";
          percent.textContent = "0%";
          gsap.set(outs, { autoAlpha: 0, x: -10 });
          gsap.set(enter, { autoAlpha: 0 });
          gsap.set(caret, { autoAlpha: 1 });
          gsap.set(fill, { scaleX: 0, transformOrigin: "left center" });
        };
        reset();
        gsap.set(flash, { autoAlpha: 0, scaleX: 1 });

        // Typing and output run on their own once the terminal is on screen.
        const run = gsap.timeline({ paused: true, defaults: { ease: "none" } });
        run
          .to(state, {
            n: command.length,
            duration: 0.06 * command.length,
            onUpdate: () => {
              typed.textContent = command.slice(0, Math.round(state.n));
            },
          })
          .to(enter, { autoAlpha: 1, duration: 0.12 }, "+=0.15")
          .to(enter, { autoAlpha: 0, duration: 0.12 }, "+=0.2")
          .set(caret, { autoAlpha: 0 })
          .to(outs[0] ?? {}, { autoAlpha: 1, x: 0, duration: 0.25, ease: "power1.out" })
          .to(outs[1] ?? {}, { autoAlpha: 1, x: 0, duration: 0.2, ease: "power1.out" }, "+=0.1")
          .to(fill, { scaleX: 1, duration: 1.2, ease: "power1.inOut" }, "<")
          .to(
            state,
            {
              p: 100,
              duration: 1.2,
              ease: "power1.inOut",
              onUpdate: () => {
                percent.textContent = `${Math.round(state.p)}%`;
              },
            },
            "<",
          )
          .to(outs.slice(2), { autoAlpha: 1, x: 0, duration: 0.25, stagger: 0.22, ease: "power1.out" }, "<0.5");
        const starter = ScrollTrigger.create({
          trigger: root,
          start: "top 35%",
          onEnter: () => run.play(),
          onLeaveBack: () => {
            run.pause(0);
            reset();
          },
        });

        // The switch-off and the hand-over follow the scroll. The next section
        // sits right under this screen (it is pulled up behind it), so when the
        // monitor collapses to a line, that line opens up again like a screen
        // turning on, and what it shows is "Cómo trabajo".
        const off = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: { trigger: root, start: "top top", end: "bottom bottom", scrub: 0.4 },
        });
        off
          .to({}, { duration: 4.5 })
          .to(flash, { autoAlpha: 1, duration: 0.4 })
          .to(screen, { scaleY: 0.006, duration: 1.4, ease: "power2.in" }, "<")
          .to(screen, { scaleX: 0, duration: 0.8, ease: "power2.in" })
          .to(flash, { scaleX: 0.04, duration: 0.8, ease: "power2.in" }, "<")
          // A beat with only a dot of light, then it stretches back into a line…
          .to(flash, { scaleX: 1, duration: 0.8, ease: "power2.out" }, "+=0.3")
          // …and the screen opens from it, showing the next section.
          .to(panels[0] ?? {}, { yPercent: -100, duration: 1.4, ease: "power2.inOut" })
          .to(panels[1] ?? {}, { yPercent: 100, duration: 1.4, ease: "power2.inOut" }, "<")
          .to(flash, { autoAlpha: 0, duration: 0.6 }, "<0.5");

        return () => {
          starter.kill();
          run.kill();
          typed.textContent = command;
          percent.textContent = "100%";
          gsap.set([screen, fill, flash, enter, caret, ...outs, ...panels], { clearProps: "all" });
        };
      });
      return () => mm.revert();
    },
    { scope: rootRef },
  );

  return (
    <div
      ref={rootRef}
      aria-hidden
      className="pointer-events-none relative z-[14] motion-safe:h-[240svh] motion-reduce:bg-[var(--section)] motion-reduce:py-16"
    >
      <div className="flex items-center justify-center overflow-hidden px-4 motion-safe:sticky motion-safe:top-0 motion-safe:h-[100svh] lg:px-[4vw]">
        {/* The two halves of the "screen" that split open onto the next section. */}
        <span data-panel className="absolute inset-x-0 top-0 h-1/2 bg-[var(--section)] motion-reduce:hidden" />
        <span data-panel className="absolute inset-x-0 bottom-0 h-1/2 bg-[var(--section)] motion-reduce:hidden" />
        <div
          data-screen
          className="relative z-[1] w-full max-w-[1040px] overflow-hidden rounded-[14px] border border-[var(--border-strong)] bg-[var(--wine)] font-mono shadow-[0_24px_60px_-28px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(241,234,205,0.14)]"
        >
          {/* Faint scanlines, like an old monitor. */}
          <span
            className="pointer-events-none absolute inset-0 z-[1] opacity-[0.07]"
            style={{ background: "repeating-linear-gradient(to bottom, #fff 0 1px, transparent 1px 3px)" }}
          />
          <div className="flex items-center gap-2 border-b border-[var(--border)] bg-[var(--surface)] px-4 py-2.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[var(--accent)]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[var(--accent-ink)]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[var(--text-4)]" />
            <span className="ml-3 truncate text-[11px] text-[var(--text-3)]">matias@tigre: {prompt}</span>
          </div>
          <div className="px-4 py-6 text-[clamp(14px,2.4vw,22px)] leading-relaxed sm:px-7 sm:py-8">
            <p className="text-[var(--text)]">
              <span className="text-[var(--accent-ink)]">{prompt}</span>{" "}
              <span className="text-[var(--accent)]">$</span> <span data-typed>{command}</span>
              <span
                data-caret
                className="caret ml-1 inline-block h-[0.95em] w-[0.5em] translate-y-[0.15em] bg-[var(--accent)]"
              />
              <span
                data-enter
                className="ml-3 inline-block rounded-[5px] border border-[var(--border-strong)] px-1.5 text-[0.6em] text-[var(--text-3)]"
              >
                ↵ enter
              </span>
            </p>
            <div className="mt-3 space-y-1.5 text-[clamp(13px,1.9vw,17px)] text-[var(--text-2)]">
              <p data-out>
                <span className="text-[var(--accent)]">→</span> {running}
              </p>
              <p data-out className="flex items-center gap-3">
                <span className="relative block h-2 w-[min(46vw,320px)] overflow-hidden rounded-full bg-[var(--surface)]">
                  <span data-fill className="absolute inset-0 rounded-full bg-[var(--accent-ink)]" />
                </span>
                <span data-percent className="w-[4ch] text-[var(--text-3)]">
                  100%
                </span>
                <span className="text-[var(--text-3)]">{loading}</span>
              </p>
              {steps.map((step, index) => (
                <p key={step} data-out>
                  <span className="text-[var(--accent-ink)]">✓</span>{" "}
                  <span className="text-[var(--text-3)]">{String(index + 1).padStart(2, "0")}</span> {step}
                </p>
              ))}
            </div>
          </div>
        </div>
        {/* The bright flash of the monitor switching off. */}
        <span
          data-flash
          className="pointer-events-none absolute left-1/2 top-1/2 z-[2] h-[3px] w-[min(92vw,1040px)] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--accent)] opacity-0 shadow-[0_0_24px_6px_rgba(255,181,71,0.55)]"
        />
      </div>
    </div>
  );
}
