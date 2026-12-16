"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { UiCopy } from "@/content/site";
import { PhotoPlaceholder } from "@/components/PhotoPlaceholder";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/** The portrait and the photo of Kuma stay hidden until the real photos exist,
 * so visitors never see placeholder text. Flip to true once they are in. */
const SHOW_PHOTOS = false;

type AboutProps = {
  copy: UiCopy;
};

export function About({ copy }: AboutProps) {
  const portraitRef = useRef<HTMLDivElement | null>(null);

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
      id="quien-soy"
      style={{ zIndex: 14 }}
      className="stack-card relative scroll-mt-20 border border-[var(--border)] bg-[var(--section)] py-[clamp(72px,10vw,130px)]"
      aria-labelledby="quien-soy-titulo"
    >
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

        <div className={SHOW_PHOTOS ? "" : "max-w-[760px]"}>
          <p className="mb-4 text-[12px] font-semibold uppercase tracking-[0.18em] text-[var(--accent-ink)]">
            {copy.nav.about}
          </p>
          <h2
            id="quien-soy-titulo"
            className="reveal font-display text-[clamp(26px,3.4vw,38px)] font-extrabold leading-[1.12] tracking-[-0.03em] text-[var(--text)]"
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
    </section>
  );
}
