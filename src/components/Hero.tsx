"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { UiCopy } from "@/content/site";
import { PhotoPlaceholder } from "@/components/PhotoPlaceholder";

gsap.registerPlugin(ScrollTrigger, useGSAP);

type HeroProps = {
  copy: UiCopy;
};

export function Hero({ copy }: HeroProps) {
  const rootRef = useRef<HTMLElement | null>(null);
  const shellRef = useRef<HTMLDivElement | null>(null);
  const mediaRef = useRef<HTMLDivElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const underlayRef = useRef<HTMLDivElement | null>(null);
  const screenLabelRef = useRef<HTMLAnchorElement | null>(null);
  const hintRef = useRef<HTMLDivElement | null>(null);

  useGSAP(
    () => {
      const root = rootRef.current;
      const shell = shellRef.current;
      const media = mediaRef.current;
      const content = contentRef.current;
      const underlay = underlayRef.current;
      const screenLabel = screenLabelRef.current;
      const hint = hintRef.current;
      if (!root || !shell || !media || !content) return;

      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: reduce)", () => {
        // Keep static hero; no dive / scrub when motion is reduced.
      });

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const clearShell = () => {
          gsap.set(shell, {
            autoAlpha: 0,
            opacity: 0,
            visibility: "hidden",
            pointerEvents: "none",
            zIndex: -1,
          });
          if (underlay) {
            gsap.set(underlay, {
              autoAlpha: 0,
              opacity: 0,
              visibility: "hidden",
            });
          }
        };

        const restoreShell = () => {
          gsap.set(shell, {
            visibility: "visible",
            pointerEvents: "none",
            zIndex: 2,
          });
          if (underlay) {
            gsap.set(underlay, {
              visibility: "visible",
            });
          }
        };

        const projects = document.querySelector<HTMLElement>("#proyectos");

        gsap.set(media, { scale: 1, xPercent: 0, yPercent: 0, transformOrigin: "62% 38%" });
        gsap.set(content, { opacity: 1, y: 0 });
        gsap.set(shell, { autoAlpha: 1, visibility: "visible", zIndex: 2 });
        if (underlay) gsap.set(underlay, { autoAlpha: 1 });
        if (screenLabel) gsap.set(screenLabel, { autoAlpha: 1 });
        if (hint) gsap.set(hint, { autoAlpha: 1 });
        // Magui: projects sit under the sticky hero and fade in as the dive clears — no rise-from-below.
        if (projects) gsap.set(projects, { autoAlpha: 0 });

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: root,
            start: "top top",
            end: "bottom bottom",
            scrub: 0.3,
            onUpdate: (self) => {
              // Fully retire sticky shell (gradients included) once dive has cleared.
              if (self.progress >= 0.98) clearShell();
              else if (self.progress < 0.94) restoreShell();
            },
            onLeave: clearShell,
            onEnterBack: restoreShell,
          },
        });

        // Dive into the "laptop screen" region of the placeholder composition.
        tl.to(
          media,
          {
            scale: 2.35,
            xPercent: -18,
            yPercent: -8,
            ease: "power2.in",
            duration: 1,
          },
          0,
        ).to(content, { opacity: 0, y: -24, ease: "none", duration: 0.22 }, 0);

        if (hint) tl.to(hint, { autoAlpha: 0, ease: "none", duration: 0.22 }, 0);
        if (screenLabel) tl.to(screenLabel, { autoAlpha: 0, ease: "none", duration: 0.2 }, 0.5);
        // .78–1: entire sticky shell (media + gradients + underlay) clears; projects fade in.
        tl.to(shell, { autoAlpha: 0, ease: "none", duration: 0.22 }, 0.78);
        if (underlay) tl.to(underlay, { autoAlpha: 0, ease: "none", duration: 0.22 }, 0.78);
        if (projects) tl.to(projects, { autoAlpha: 1, ease: "none", duration: 0.22 }, 0.78);
      });

      return () => mm.revert();
    },
    { scope: rootRef },
  );

  const titleWords = copy.hero.title.split(" ");

  return (
    <section
      ref={rootRef}
      aria-label="Presentación"
      className="hero-zoom pointer-events-none relative z-10 motion-safe:mb-[-100lvh] motion-safe:h-[calc(100lvh+120svh)]"
    >
      <div
        ref={underlayRef}
        className="pointer-events-none absolute inset-0 z-0 bg-[var(--bg)]"
        aria-hidden
      />
      <div
        ref={shellRef}
        className="relative z-[2] h-lvh overflow-hidden motion-safe:sticky motion-safe:top-0"
      >
        <div
          ref={mediaRef}
          className="hero-foto absolute inset-0 flex items-end justify-center px-5 pb-0 pt-24 lg:items-center lg:justify-end lg:px-[8vw] lg:pt-[72px]"
        >
          <div className="hero-logo-float relative w-full max-w-[520px] lg:w-[min(42vw,560px)]">
            <PhotoPlaceholder
              label={copy.about.portraitLabel}
              aspect="aspect-[4/5]"
              className="min-h-[min(64vw,420px)] border-[var(--border)] bg-[var(--surface)]"
            />
            <a
              ref={screenLabelRef}
              href="#proyectos"
              className="@container pointer-events-auto absolute left-1/2 top-[44%] z-[3] w-[62%] -translate-x-1/2 -rotate-[3deg] rounded-[12px] border border-[var(--border)] bg-[var(--section)]/95 px-3 py-4 text-center shadow-[0_18px_40px_-24px_#000000a6] backdrop-blur-sm"
            >
              <span className="font-display text-[clamp(18px,11cqw,34px)] font-extrabold leading-[1.15] tracking-[-0.02em] text-[var(--text)]">
                {copy.hero.cta}
              </span>
              <span aria-hidden className="mt-1 block animate-bounce text-[var(--accent-ink)]">
                ↓
              </span>
            </a>
          </div>
        </div>

        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[var(--bg)] via-[var(--bg)]/65 to-transparent from-12% via-55%"
          aria-hidden
        />
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[var(--bg)] via-[var(--bg)]/70 to-transparent from-30% via-45% lg:via-62%"
          aria-hidden
        />

        <div
          ref={contentRef}
          className="relative z-[2] flex h-full flex-col justify-end px-5 pb-16 pt-28 landscape:justify-center landscape:gap-[5svh] landscape:pb-0 landscape:pl-[4vw] landscape:pt-[72px] lg:max-w-[38rem] lg:justify-end lg:px-[8vw] lg:pb-[16svh] lg:pt-[72px]"
        >
          <p className="mb-4 text-[12px] font-semibold uppercase tracking-[0.18em] text-[var(--accent-ink)]">
            {copy.hero.chips[0]}
          </p>
          <h1 className="font-display text-[clamp(46px,14vw,104px)] font-extrabold leading-[0.98] tracking-[-0.04em] text-[var(--text)] landscape:text-[clamp(34px,min(5.3vw,13svh),104px)]">
            {titleWords.map((word, index) => (
              <span
                key={`${word}-${index}`}
                className="word-in mr-[0.22em] last:mr-0"
                style={{ animationDelay: `${120 + index * 90}ms` }}
              >
                {word}
              </span>
            ))}
          </h1>
          <p className="mt-5 max-w-[34rem] text-[clamp(21px,5.6vw,34px)] font-semibold leading-[1.15] tracking-[-0.02em] text-[var(--text)] landscape:text-[clamp(17px,min(2.2vw,4.6svh),34px)]">
            {copy.hero.role}
          </p>
          <p className="mt-4 max-w-[40ch] text-[clamp(15px,1.6vw,17px)] leading-relaxed text-[var(--text-2)]">
            {copy.hero.pitch}
          </p>
          <div className="pointer-events-auto mt-8 flex flex-wrap items-center gap-3">
            <a
              href="#contacto"
              className="inline-flex min-h-[48px] items-center rounded-[11px] bg-[var(--accent)] px-7 py-[17px] text-[15px] font-semibold text-[var(--on-accent)] outline-none transition-colors duration-200 hover:bg-[var(--accent-hover)] active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-[var(--accent-ink)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg)]"
            >
              {copy.nav.cta}
            </a>
          </div>
        </div>

        <div
          ref={hintRef}
          className="pointer-events-none absolute bottom-6 left-1/2 z-[3] -translate-x-1/2 rounded-full border border-[var(--border-strong)] bg-[var(--bg)]/70 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--text-2)] backdrop-blur-sm landscape:bottom-7"
        >
          {copy.hero.scrollHint}
          <span aria-hidden className="ml-2 inline-block animate-bounce text-[var(--accent-ink)]">
            ↓
          </span>
        </div>
      </div>
    </section>
  );
}
