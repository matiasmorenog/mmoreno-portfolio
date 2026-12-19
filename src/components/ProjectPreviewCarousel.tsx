"use client";

import Image from "next/image";
import { useCallback, useEffect, useState, type KeyboardEvent } from "react";

export type PreviewSlide = {
  /** Image, or the poster frame when the slide is a video. */
  src: string;
  alt: string;
  /** Muted looping clip (e.g. an animated logo); src is its poster. */
  video?: string;
  /** How long autoplay stays on this slide (videos: their length). */
  durationMs?: number;
};

const CARD_AUTOPLAY_MS = 3200;

type ProjectPreviewCarouselProps = {
  title: string;
  /** null: the project has no live demo, so the preview links nowhere. */
  demoUrl: string | null;
  slides: PreviewSlide[];
  previousLabel: string;
  nextLabel: string;
  openDemoLabel: string;
  /** card = flush preview, no links/controls; modal = interactive */
  variant?: "card" | "modal";
  /** Pause autoplay (e.g. parent card hover / modal open). */
  paused?: boolean;
};

export function ProjectPreviewCarousel({
  title,
  demoUrl,
  slides,
  previousLabel,
  nextLabel,
  openDemoLabel,
  variant = "modal",
  paused = false,
}: ProjectPreviewCarouselProps) {
  // prev = the slide we are leaving: it stays fully visible underneath while the
  // new one fades in on top, so the change never passes through an empty frame.
  const [{ active: activeIndex, prev: prevIndex }, setIndices] = useState({ active: 0, prev: 0 });
  const setActiveIndex = useCallback((next: number | ((current: number) => number)) => {
    setIndices(({ active }) => ({
      active: typeof next === "function" ? next(active) : next,
      prev: active,
    }));
  }, []);
  const [preferReducedMotion, setPreferReducedMotion] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [hoveringControls, setHoveringControls] = useState(false);

  const showCarousel = slides.length > 1;
  const safeIndex =
    slides.length === 0 ? 0 : Math.min(activeIndex, slides.length - 1);
  const activeSlide = slides[safeIndex] ?? slides[0];
  const isCard = variant === "card";
  const sizeClass = isCard
    ? "aspect-[16/10] max-h-[min(48svh,420px)] w-full"
    : "aspect-[16/10] max-h-[min(42svh,420px)] w-full";
  // Cards: always autoplay (hover doesn't stop them), only the paused prop does.
  // Modal: autoplay while hovering media (not controls).
  const autoplayActive =
    showCarousel &&
    !preferReducedMotion &&
    (isCard ? !paused : hovering && !hoveringControls && !paused);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setPreferReducedMotion(media.matches);
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);

  const goTo = useCallback(
    (index: number) => {
      if (slides.length < 2) return;
      setActiveIndex((index + slides.length) % slides.length);
    },
    [setActiveIndex, slides.length],
  );

  const goPrev = useCallback(() => goTo(safeIndex - 1), [goTo, safeIndex]);
  const goNext = useCallback(() => goTo(safeIndex + 1), [goTo, safeIndex]);

  const activeDurationMs = activeSlide?.durationMs ?? CARD_AUTOPLAY_MS;

  useEffect(() => {
    if (!autoplayActive) return undefined;
    // One timeout per slide, so a video slide stays up for the whole clip.
    const id = window.setTimeout(() => {
      setActiveIndex((current) => (current + 1) % slides.length);
    }, activeDurationMs);
    return () => window.clearTimeout(id);
  }, [autoplayActive, slides.length, safeIndex, activeDurationMs, setActiveIndex]);

  const handleKeyDown = useCallback(
    (event: KeyboardEvent<HTMLDivElement>) => {
      if (!showCarousel || isCard) return;
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        goPrev();
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        goNext();
      }
    },
    [goNext, goPrev, isCard, showCarousel],
  );

  if (!activeSlide) return null;

  const safePrev = Math.min(prevIndex, slides.length - 1);
  const sizes = isCard ? "(max-width: 1024px) 100vw, 56vw" : "(max-width: 1024px) 100vw, 720px";
  const fade = preferReducedMotion
    ? ""
    : "transition-opacity duration-[550ms] ease-[cubic-bezier(0.22,1,0.36,1)]";

  // Every slide is mounted (and so loaded) from the start, stacked in the same box.
  // The active one fades in on top of the one it replaces; the rest wait hidden.
  const stack = slides.map((slide, index) => {
    const isActive = index === safeIndex;
    const isPrev = !isActive && index === safePrev;
    const layer = isActive
      ? `z-[1] opacity-100 ${fade}`
      : isPrev
        ? "z-0 opacity-100"
        : "z-0 opacity-0";
    return (
      <div key={slide.src} aria-hidden={!isActive} className={`absolute inset-0 ${layer}`}>
        <Image
          src={slide.src}
          alt={isActive ? slide.alt : ""}
          fill
          sizes={sizes}
          className="object-cover object-top"
          priority={index === 0}
        />
        {/* A clip plays only while its slide is on screen; its poster covers it otherwise. */}
        {slide.video && isActive ? (
          <video
            src={slide.video}
            poster={slide.src}
            aria-label={slide.alt}
            muted
            loop
            playsInline
            autoPlay={!preferReducedMotion}
            preload="metadata"
            className="absolute inset-0 h-full w-full object-cover"
          />
        ) : null}
      </div>
    );
  });

  if (isCard || !showCarousel) {
    const media = stack;

    if (isCard) {
      return (
        <div
          className={`relative ${sizeClass} w-full overflow-hidden bg-[var(--blue)]`}
          aria-hidden
        >
          {media}
        </div>
      );
    }

    if (!demoUrl) {
      return (
        <div className={`relative ${sizeClass} w-full overflow-hidden bg-[var(--blue)]`}>{media}</div>
      );
    }

    return (
      <a
        href={demoUrl}
        target="_blank"
        rel="noreferrer"
        aria-label={openDemoLabel}
        className={`relative block ${sizeClass} w-full overflow-hidden bg-[var(--blue)]`}
      >
        {media}
      </a>
    );
  }

  return (
    <div
      className={`relative ${sizeClass} w-full overflow-hidden bg-[var(--blue)] outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-ink)]`}
      tabIndex={0}
      role="region"
      aria-roledescription="carousel"
      aria-label={`${title} previews`}
      aria-live="polite"
      onKeyDown={handleKeyDown}
      onPointerEnter={() => setHovering(true)}
      onPointerLeave={() => {
        setHovering(false);
        setHoveringControls(false);
      }}
    >
      {demoUrl ? (
        <a
          href={demoUrl}
          target="_blank"
          rel="noreferrer"
          aria-label={`${openDemoLabel} (${safeIndex + 1} of ${slides.length})`}
          className="absolute inset-0 block"
        >
          {stack}
        </a>
      ) : (
        <div className="absolute inset-0">{stack}</div>
      )}

      <button
        type="button"
        aria-label={previousLabel}
        onClick={goPrev}
        onPointerEnter={() => setHoveringControls(true)}
        onPointerLeave={() => setHoveringControls(false)}
        className="absolute left-2 top-1/2 z-[2] inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--bg)]/80 text-[var(--text)] backdrop-blur-sm transition-colors hover:bg-[var(--surface)] focus-visible:ring-2 focus-visible:ring-[var(--accent-ink)]"
      >
        <span aria-hidden="true">‹</span>
      </button>
      <button
        type="button"
        aria-label={nextLabel}
        onClick={goNext}
        onPointerEnter={() => setHoveringControls(true)}
        onPointerLeave={() => setHoveringControls(false)}
        className="absolute right-2 top-1/2 z-[2] inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--bg)]/80 text-[var(--text)] backdrop-blur-sm transition-colors hover:bg-[var(--surface)] focus-visible:ring-2 focus-visible:ring-[var(--accent-ink)]"
      >
        <span aria-hidden="true">›</span>
      </button>

      {/* Dots only in the modal: on the cards the previews rotate on their own. */}
      {!isCard && (
        <div
          className="absolute bottom-2 left-1/2 z-[2] flex -translate-x-1/2 gap-1.5 rounded-full border border-[var(--border)] bg-[var(--bg)]/75 px-2 py-1.5 backdrop-blur-sm"
          onPointerEnter={() => setHoveringControls(true)}
          onPointerLeave={() => setHoveringControls(false)}
        >
          {slides.map((slide, index) => (
            <button
              key={slide.src}
              type="button"
              aria-label={`${index + 1} / ${slides.length}`}
              aria-current={index === safeIndex ? "true" : undefined}
              onClick={() => goTo(index)}
              className={`h-2 w-2 rounded-full transition-colors ${
                index === safeIndex ? "bg-[var(--accent)]" : "bg-[var(--border-strong)]"
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
