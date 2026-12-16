"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { UiCopy } from "@/content/site";
import { PhotoPlaceholder } from "@/components/PhotoPlaceholder";
import { useSectionIntro } from "@/hooks/useSectionIntro";
import { SectionDivider } from "@/components/SectionDivider";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/** The portrait and the photo of Kuma stay hidden until the real photos exist,
 * so visitors never see placeholder text. Flip to true once they are in. */
const SHOW_PHOTOS = false;

type AboutProps = {
  copy: UiCopy;
};

export function About({ copy }: AboutProps) {
  const portraitRef = useRef<HTMLDivElement | null>(null);
  const sectionRef = useRef<HTMLElement | null>(null);
  useSectionIntro(sectionRef);

  useGSAP(
    () => {
      const portrait = portraitRef.current;
      if (!portrait) return;

      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: reduce)", () => {
        portrait.style.setProperty("--nube", "200%");
      });

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          portrait,
          { "--nube": "0px" },
          {
            "--nube": () => {
              const w = portrait.offsetWidth;
              const h = portrait.offsetHeight;
              return `${1.25 * Math.hypot(0.73 * w, 0.56 * h)}px`;
            },
            ease: "power2.out",
            scrollTrigger: {
              trigger: portrait,
              start: "top 85%",
              end: "center 50%",
              scrub: 0.5,
            },
          },
        );
      });

      return () => mm.revert();
    },
    { scope: portraitRef },
  );

  return (
    <section
      ref={sectionRef}
      id="quien-soy"
      style={{ zIndex: 14 }}
      className="stack-card relative overflow-x-clip scroll-mt-20 border border-[var(--border)] bg-[var(--section)] py-[clamp(72px,10vw,130px)]"
      aria-labelledby="quien-soy-titulo"
    >
      <SectionDivider index={3} />
      <div
        className={`mx-auto grid max-w-[1280px] gap-12 px-5 lg:gap-16 lg:px-[4vw] xl:px-0 ${
          SHOW_PHOTOS ? "lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-end" : ""
        }`}
      >
        {SHOW_PHOTOS && (
          <div ref={portraitRef} className="about-cloud-mask mx-auto w-full max-w-[320px] lg:mx-0">
            <PhotoPlaceholder label={copy.about.portraitLabel} aspect="aspect-[941/1672]" />
          </div>
        )}

        <div data-section-head="true" className={`relative z-10 ${SHOW_PHOTOS ? "" : "max-w-[760px]"}`}>
          <p className="mb-4 flex items-center gap-3 text-[12px] font-semibold uppercase tracking-[0.18em] text-[var(--accent-ink)]">
            <span data-section-rule="true" aria-hidden className="block h-[2px] w-8 shrink-0 bg-[var(--accent)]" />
            <span data-section-label="true">{copy.nav.about}</span>
          </p>
          <h2
            id="quien-soy-titulo"
            data-section-title="true"
            className="font-display text-[clamp(28px,4vw,44px)] font-extrabold leading-[1.12] tracking-[-0.03em] text-[var(--text)]"
          >
            {copy.about.title}
          </h2>
          <div className="mt-6 space-y-5">
            {copy.about.body.map((paragraph) => (
              <p
                key={paragraph}
                className="max-w-[52ch] text-[clamp(15px,1.5vw,18px)] leading-relaxed text-[var(--text-2)]"
              >
                {paragraph}
              </p>
            ))}
          </div>
          {SHOW_PHOTOS && (
            <>
              <p className="mt-8 border-l-2 border-[var(--accent-ink)] pl-4 text-[15px] leading-relaxed text-[var(--text)]">
                {copy.about.kumaLabel}
              </p>
              <div className="mt-6 max-w-[260px]">
                <PhotoPlaceholder label={copy.about.kumaLabel} aspect="aspect-[5/4]" />
              </div>
            </>
          )}
          <p className="mt-8 text-[14px] text-[var(--text-3)]">{copy.about.education}</p>
          <p className="mt-2 text-[14px] text-[var(--text-3)]">{copy.about.languages}</p>
        </div>
      </div>
      <p aria-hidden data-giant-word="true" className="pointer-events-none absolute right-[4vw] top-[30%] font-display text-[clamp(160px,30vw,440px)] font-extrabold leading-none text-transparent [-webkit-text-stroke:2px_var(--border-strong)]">
        {copy.about.giantLabel}
      </p>
    </section>
  );
}
