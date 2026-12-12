"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { UiCopy } from "@/content/site";
import { scramble } from "@/lib/scramble";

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
  const hintRef = useRef<HTMLDivElement | null>(null);
  const roleRef = useRef<HTMLParagraphElement | null>(null);
  const chipRef = useRef<HTMLSpanElement | null>(null);

  // Role line and chip "decode" in after the title appears.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (chipRef.current) scramble(chipRef.current, { duration: 650, delay: 80 });
    if (roleRef.current) scramble(roleRef.current, { duration: 900, delay: 520 });
  }, []);

  useGSAP(
    () => {
      const root = rootRef.current;
      const shell = shellRef.current;
      const media = mediaRef.current;
      const content = contentRef.current;
      const underlay = underlayRef.current;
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

        // The desk monitor in the illustration, as a fraction of the media box.
        // Mobile uses a crop of the desktop scene (x 330–1280 of 1280), so its x differs.
        const monitor = () =>
          window.matchMedia("(min-width: 1024px)").matches ? { x: 0.614, y: 0.41 } : { x: 0.48, y: 0.41 };
        const setOrigin = () => {
          const m = monitor();
          gsap.set(media, { transformOrigin: `${m.x * 100}% ${m.y * 100}%` });
        };
        // Distance that brings the monitor to the centre of the screen while zooming.
        const shiftToCenter = (axis: "x" | "y") => {
          const m = monitor();
          if (axis === "x") {
            const left = shell.clientWidth - media.offsetWidth;
            return shell.clientWidth / 2 - (left + m.x * media.offsetWidth);
          }
          const top = shell.clientHeight - media.offsetHeight;
          return shell.clientHeight / 2 - (top + m.y * media.offsetHeight);
        };

        gsap.set(media, { scale: 1, x: 0, y: 0, xPercent: 0, yPercent: 0 });
        setOrigin();
        gsap.set(content, { opacity: 1, y: 0 });
        gsap.set(shell, { autoAlpha: 1, visibility: "visible", zIndex: 2 });
        if (underlay) gsap.set(underlay, { autoAlpha: 1 });
        if (hint) gsap.set(hint, { autoAlpha: 1 });
        // Projects sit under the sticky hero and fade in as the dive clears.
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
            onRefresh: setOrigin,
            invalidateOnRefresh: true,
          },
        });

        // Dive into the desk monitor of the illustration.
        tl.to(
          media,
          {
            scale: 5.6,
            x: () => shiftToCenter("x"),
            y: () => shiftToCenter("y"),
            ease: "power2.in",
            duration: 1,
          },
          0,
        ).to(content, { opacity: 0, y: -24, ease: "none", duration: 0.22 }, 0);

        if (hint) tl.to(hint, { autoAlpha: 0, ease: "none", duration: 0.22 }, 0);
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
        className="pointer-events-none absolute inset-0 z-0 bg-[var(--hero-bg)]"
        aria-hidden
      />
      <div
        ref={shellRef}
        className="relative z-[2] h-lvh overflow-hidden bg-[var(--hero-bg)] motion-safe:sticky motion-safe:top-0"
      >
        <div
          ref={mediaRef}
          className="hero-escena absolute bottom-0 right-0 w-full max-lg:aspect-[950/720] lg:aspect-[16/9] lg:w-[93vw] [mask-image:linear-gradient(to_bottom,transparent,#000_70px)]"
        >
          <picture>
            <source media="(min-width: 1024px)" srcSet="/hero/escena-r20261212.webp" />
            <img
              src="/hero/escena-mobile-r20261212.webp"
              alt={copy.hero.imageAlt}
              width={1280}
              height={720}
              fetchPriority="high"
              className="block h-full w-full object-cover"
            />
          </picture>
        </div>

        <div
          className="pointer-events-none absolute inset-0 hidden bg-gradient-to-r from-[var(--hero-bg)] via-[var(--hero-bg)]/60 to-transparent from-0% via-12% to-30% lg:block"
          aria-hidden
        />

        <div
          ref={contentRef}
          className="relative z-[2] flex h-full flex-col justify-start px-5 pt-24 lg:max-w-[34rem] lg:justify-start lg:pl-[4.5vw] lg:pr-0 lg:pt-[19svh]"
        >
          <p className="mb-4 font-mono text-[12px] uppercase tracking-[0.18em] text-[var(--accent-ink)]">
            <span aria-hidden className="mr-2 text-[var(--accent)]">●</span>
            <span ref={chipRef}>{copy.hero.chips[0]}</span>
            <span aria-hidden className="caret ml-1 inline-block h-[1em] w-[0.5em] translate-y-[2px] bg-[var(--accent-ink)]" />
          </p>
          <h1 className="font-display text-[clamp(44px,12vw,100px)] font-bold leading-[0.95] tracking-[-0.03em] text-[var(--text)] lg:text-[clamp(56px,min(7vw,11svh),100px)]">
            {titleWords.map((word, index) => (
              <span
                key={`${word}-${index}`}
                className="word-in block"
                style={{ animationDelay: `${120 + index * 90}ms` }}
              >
                {word}
              </span>
            ))}
          </h1>
          <p
            ref={roleRef}
            className="mt-5 text-[clamp(20px,5vw,28px)] font-semibold leading-[1.15] tracking-[-0.01em] text-[var(--text)]">
            {copy.hero.role}
          </p>
          <p className="mt-4 max-w-[40ch] text-[clamp(15px,1.6vw,17px)] leading-relaxed text-[var(--text-2)]">
            {copy.hero.pitch}
          </p>
          <div className="pointer-events-auto mt-8 flex flex-wrap items-center gap-3">
            <a
              href="#contacto"
              className="inline-flex min-h-[48px] items-center rounded-[11px] bg-[var(--accent)] px-7 py-[17px] text-[15px] font-semibold text-[var(--on-accent)] outline-none transition-colors duration-200 hover:bg-[var(--accent-hover)] active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-[var(--accent-ink)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--hero-bg)]"
            >
              {copy.nav.cta}
            </a>
            <a
              href="#proyectos"
              className="inline-flex min-h-[48px] items-center rounded-[11px] border border-[var(--border-strong)] px-6 font-mono text-[13px] uppercase tracking-[0.1em] text-[var(--text)] outline-none transition-colors duration-200 hover:border-[var(--text)] focus-visible:ring-2 focus-visible:ring-[var(--accent-ink)]"
            >
              {copy.hero.cta} ↓
            </a>
          </div>
        </div>

        <div
          ref={hintRef}
          className="pointer-events-none absolute bottom-6 left-1/2 z-[3] -translate-x-1/2 rounded-full border border-[var(--border-strong)] bg-[var(--hero-bg)]/70 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--text-2)] backdrop-blur-sm landscape:bottom-7"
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
