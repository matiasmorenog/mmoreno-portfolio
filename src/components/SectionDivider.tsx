"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

// Section changes: false brings back the plain edge (a shadow or a single line).
export const SECTION_DIVIDERS = true;
// Every section from "How I work" on rises over the previous one as a sheet with a
// rounded top edge, instead of only some of them.
export const SHEET_EDGES = true;
export const SHEET_CLASS = SHEET_EDGES ? "stack-card border-t border-[var(--border)]" : "";

const TOTAL = 6;
const pad = (n: number) => String(n).padStart(2, "0");

type SectionDividerProps = {
  /** Position of the section in the header counter, from 1. */
  index: number;
};

/**
 * The band at the top edge of a section: its number, a line that fills as the
 * section comes in, and a soft amber glow along the edge.
 */
export function SectionDivider({ index }: SectionDividerProps) {
  const ref = useRef<HTMLDivElement | null>(null);

  useGSAP(
    () => {
      const band = ref.current;
      if (!band) return;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const section = band.parentElement ?? band;
        const fill = band.querySelector("[data-divider-fill]");
        const num = band.querySelector("[data-divider-num]");
        const glow = band.querySelector("[data-divider-glow]");
        if (fill) {
          gsap.fromTo(
            fill,
            { scaleX: 0 },
            {
              scaleX: 1,
              ease: "none",
              scrollTrigger: { trigger: section, start: "top 92%", end: "top 35%", scrub: 0.6 },
            },
          );
        }
        const tl = gsap.timeline({
          scrollTrigger: { trigger: section, start: "top 85%", toggleActions: "play none none reverse" },
        });
        if (num) tl.from(num, { opacity: 0, y: 8, duration: 0.45, ease: "power2.out" }, 0);
        if (glow) tl.from(glow, { opacity: 0, duration: 0.9, ease: "power1.out" }, 0);
      });
      return () => mm.revert();
    },
    { scope: ref },
  );

  if (!SECTION_DIVIDERS) return null;

  return (
    <div
      ref={ref}
      aria-hidden
      className="pointer-events-none absolute inset-x-0 top-0 z-20 h-16 lg:h-20"
    >
      <div
        data-divider-glow="true"
        className="absolute inset-x-0 top-0 h-full bg-[radial-gradient(55%_100%_at_50%_0%,color-mix(in_srgb,var(--accent)_9%,transparent),transparent)]"
      />
      <div className="relative flex h-full items-center gap-4 px-5 font-mono text-[11px] uppercase tracking-[0.16em] lg:px-[max(4vw,calc((100vw-1280px)/2))]">
        <span data-divider-num="true" className="shrink-0">
          <span className="text-[var(--accent-ink)]">{pad(index)}</span>
          <span className="text-[var(--text-4)]"> / {pad(TOTAL)}</span>
        </span>
        <span className="relative h-px flex-1 bg-[var(--border)]">
          <span
            data-divider-fill="true"
            className="absolute inset-0 origin-left bg-[linear-gradient(90deg,var(--accent),color-mix(in_srgb,var(--accent)_25%,transparent))]"
          />
        </span>
        <span className="block h-1.5 w-1.5 shrink-0 bg-[var(--accent)]" />
      </div>
    </div>
  );
}
