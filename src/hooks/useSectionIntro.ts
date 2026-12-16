"use client";

import type { RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/**
 * One entrance shared by the section headers: the gold rule draws itself, the
 * small label slides in, the title rises, and the outlined word behind the
 * header fades in and drifts slowly while the section scrolls by.
 * Marks: [data-section-head], [data-section-rule], [data-section-label],
 * [data-section-title] and [data-giant-word].
 */
export function useSectionIntro(ref: RefObject<HTMLElement | null>) {
  useGSAP(
    () => {
      const section = ref.current;
      if (!section) return;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const head = section.querySelector<HTMLElement>("[data-section-head]") ?? section;
        const rule = head.querySelector("[data-section-rule]");
        const label = head.querySelector("[data-section-label]");
        const title = head.querySelector("[data-section-title]");
        const giant = section.querySelector("[data-giant-word]");
        const enter = { trigger: head, start: "top 82%", toggleActions: "play none none reverse" };
        const tl = gsap.timeline({ scrollTrigger: enter });
        if (rule) tl.from(rule, { scaleX: 0, transformOrigin: "left center", duration: 0.5, ease: "power2.out" }, 0);
        if (label) tl.from(label, { opacity: 0, x: -10, duration: 0.45, ease: "power2.out" }, 0.1);
        if (title) tl.from(title, { opacity: 0, y: 32, duration: 0.8, ease: "power3.out" }, 0.15);
        if (giant) {
          tl.from(giant, { opacity: 0, duration: 1.1, ease: "power1.out" }, 0.2);
          gsap.fromTo(
            giant,
            { xPercent: 6 },
            {
              xPercent: -6,
              ease: "none",
              scrollTrigger: { trigger: section, start: "top bottom", end: "bottom top", scrub: true },
            },
          );
        }
      });
      return () => mm.revert();
    },
    { scope: ref },
  );
}
