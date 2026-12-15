"use client";

import { useRef, type ReactNode } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger, useGSAP);

type WindowTransitionProps = {
  /** Shown in the window's title bar, like a terminal path. */
  title: string;
  children: ReactNode;
};

/**
 * The next section arrives as one more window on the pile of project cards:
 * it rises over them with rounded corners and a title bar, then opens up to
 * the full width of the screen. The section underneath dims as it is covered.
 * Clip-path (not transform) keeps sticky content inside working.
 */
export function WindowTransition({ title, children }: WindowTransitionProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);

  useGSAP(
    () => {
      const root = rootRef.current;
      if (!root) return;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const opening = {
          trigger: root,
          start: "top bottom",
          end: "top 64px",
          scrub: true,
        };
        gsap.fromTo(
          root,
          { clipPath: "inset(0% 5% 0% 5% round 28px)" },
          { clipPath: "inset(0% 0% 0% 0% round 0px)", ease: "none", scrollTrigger: opening },
        );
        // Dim whatever the window is covering (the project cards).
        const shade = root.previousElementSibling?.querySelector<HTMLElement>("[data-cover-shade]");
        if (shade) {
          gsap.fromTo(shade, { opacity: 0 }, { opacity: 0.65, ease: "none", scrollTrigger: opening });
        }
        return () => {
          gsap.set(root, { clearProps: "clipPath" });
          if (shade) gsap.set(shade, { opacity: 0 });
        };
      });
      return () => mm.revert();
    },
    { scope: rootRef },
  );

  return (
    <div
      ref={rootRef}
      className="relative z-[14] bg-[var(--section)] motion-safe:-mt-[10vh]"
    >
      <div
        aria-hidden
        className="flex items-center gap-2 border-b border-t border-[var(--border-strong)] bg-[var(--surface)] px-5 py-2.5 shadow-[inset_0_1px_0_rgba(241,234,205,0.14)] lg:px-[max(4vw,calc((100vw-1280px)/2))]"
      >
        <span className="h-2.5 w-2.5 rounded-full bg-[var(--accent)]" />
        <span className="h-2.5 w-2.5 rounded-full bg-[var(--accent-ink)]" />
        <span className="h-2.5 w-2.5 rounded-full bg-[var(--text-4)]" />
        <span className="ml-3 truncate font-mono text-[11px] text-[var(--text-3)]">{title}</span>
      </div>
      {children}
    </div>
  );
}
