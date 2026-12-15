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
  /** Step commands shown once the command "runs". */
  steps: string[];
};

/**
 * Between two sections the screen becomes a prompt: scrolling types the
 * command one letter at a time, the steps print as its output, and then the
 * line scrolls away like a terminal clearing, into the next section.
 */
export function CommandTransition({ prompt, command, steps }: CommandTransitionProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);

  useGSAP(
    () => {
      const root = rootRef.current;
      if (!root) return;
      const typed = root.querySelector<HTMLElement>("[data-typed]");
      const output = root.querySelector<HTMLElement>("[data-output]");
      const line = root.querySelector<HTMLElement>("[data-line]");
      if (!typed || !output || !line) return;

      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const state = { n: 0 };
        typed.textContent = "";
        gsap.set(output, { autoAlpha: 0, y: 14 });
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: { trigger: root, start: "top 70%", end: "bottom bottom", scrub: 0.4 },
        });
        tl.to(state, {
          n: command.length,
          duration: 5,
          onUpdate: () => {
            typed.textContent = command.slice(0, Math.round(state.n));
          },
        })
          .to(output, { autoAlpha: 1, y: 0, duration: 1.5, ease: "power1.out" })
          .to({}, { duration: 1 })
          .to(line, { y: -90, autoAlpha: 0, duration: 2 });
        return () => {
          typed.textContent = command;
          gsap.set([output, line], { clearProps: "all" });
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
      className="relative z-[14] bg-[var(--section)] motion-safe:h-[170svh] motion-reduce:py-20"
    >
      <div className="flex items-center justify-center px-5 motion-safe:sticky motion-safe:top-0 motion-safe:h-[100svh]">
        <div data-line className="w-full max-w-[1040px] font-mono">
          <p className="text-[clamp(22px,5.2vw,60px)] leading-tight tracking-[-0.02em] text-[var(--text)]">
            <span className="text-[var(--accent-ink)]">{prompt}</span>{" "}
            <span className="text-[var(--accent)]">$</span>{" "}
            <span data-typed>{command}</span>
            <span className="caret ml-1 inline-block h-[0.9em] w-[0.5em] translate-y-[0.12em] bg-[var(--accent)]" />
          </p>
          <p data-output className="mt-5 flex flex-wrap gap-x-3 gap-y-1 text-[clamp(13px,1.6vw,18px)] text-[var(--text-3)]">
            {steps.map((step, index) => (
              <span key={step}>
                <span className="text-[var(--accent-ink)]">{String(index + 1).padStart(2, "0")}</span> {step}
                {index < steps.length - 1 ? <span className="ml-3 text-[var(--text-4)]">→</span> : null}
              </span>
            ))}
          </p>
        </div>
      </div>
    </div>
  );
}
