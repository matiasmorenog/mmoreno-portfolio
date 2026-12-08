"use client";

import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { UiCopy } from "@/content/site";
import { PhotoPlaceholder } from "@/components/PhotoPlaceholder";

gsap.registerPlugin(ScrollTrigger);

type HeroProps = {
  copy: UiCopy;
};

export function Hero({ copy }: HeroProps) {
  const rootRef = useRef<HTMLElement | null>(null);
  const mediaRef = useRef<HTMLDivElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);

  useLayoutEffect(() => {
    const root = rootRef.current;
    const media = mediaRef.current;
    const content = contentRef.current;
    if (!root || !media || !content) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const ctx = gsap.context(() => {
      gsap.set(media, { scale: 1.18, transformOrigin: "50% 35%" });
      gsap.set(content, { opacity: 1, y: 0 });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: root,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.65,
          pin: false,
        },
      });

      tl.to(
        media,
        {
          scale: 1,
          ease: "none",
          duration: 1,
        },
        0,
      ).to(
        content,
        {
          opacity: 0.15,
          y: -48,
          ease: "none",
          duration: 0.7,
        },
        0.15,
      );
    }, root);

    return () => ctx.revert();
  }, []);

  const titleWords = copy.hero.title.split(" ");

  return (
    <section
      ref={rootRef}
      aria-label="Presentación"
      className="hero-zoom relative z-10 motion-safe:h-[calc(100lvh+120svh)]"
    >
      <div className="motion-safe:sticky motion-safe:top-0 motion-safe:h-lvh overflow-hidden">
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
          </div>
        </div>

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[var(--bg)] via-[var(--bg)]/65 to-transparent from-12% via-55%" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[var(--bg)] via-[var(--bg)]/70 to-transparent from-30% via-45% lg:via-62%" />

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
              href="#proyectos"
              className="inline-flex min-h-[48px] items-center rounded-[11px] bg-[var(--accent)] px-7 py-[17px] text-[15px] font-semibold text-[var(--on-accent)] outline-none transition-colors duration-200 hover:bg-[var(--accent-hover)] active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-[var(--accent-ink)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg)]"
            >
              {copy.hero.cta}
            </a>
            <span className="text-[13px] font-semibold uppercase tracking-[0.14em] text-[var(--text-3)]">
              {copy.hero.scrollHint}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
