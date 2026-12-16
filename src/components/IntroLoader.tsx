"use client";

import { useEffect, useRef, useState } from "react";
import type { UiCopy } from "@/content/site";
import { markIntroDone } from "@/lib/intro";

type Phase = "loading" | "ready" | "leaving" | "gone";

const LOAD_MS = 1100;

const SPIN = ["⠋", "⠙", "⠹", "⠸", "⠼", "⠴"];

// The page uses smooth scrolling, so a plain scrollTo would animate the jump
// back to the hero. "instant" overrides that.
const toTop = () => window.scrollTo({ top: 0, left: 0, behavior: "instant" });

export function IntroLoader({ copy }: { copy: UiCopy }) {
  const [phase, setPhase] = useState<Phase>("loading");
  const [pct, setPct] = useState(0);
  const enterRef = useRef<HTMLButtonElement | null>(null);
  const reduce = useRef(false);
  const rafRef = useRef(0);
  const [frame, setFrame] = useState(0);

  // Count 0 → 100 on every page load. Only skipped when moving between
  // pages without reloading (e.g. switching language), where it already ran.
  useEffect(() => {
    reduce.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const seen = window.__introDone === true;
    let raf = 0;
    if (seen) {
      raf = requestAnimationFrame(() => {
        setPhase("gone");
        markIntroDone();
      });
      return () => cancelAnimationFrame(raf);
    }
    // Always start at the hero: stop the browser from restoring the old scroll.
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    toTop();
    if (reduce.current) {
      raf = requestAnimationFrame(() => {
        setPct(100);
        setPhase("ready");
      });
      return () => cancelAnimationFrame(raf);
    }
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / LOAD_MS);
      // Ease in-out with a little hesitation in the middle, like a real load.
      const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      setPct(Math.round(eased * 100));
      setFrame(Math.floor((now - start) / 80));
      if (t < 1) rafRef.current = requestAnimationFrame(tick);
      else setPhase("ready");
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, []);

  // Lock scroll while the intro is up. overflow: hidden alone doesn't stop a
  // finger on iOS from moving the page behind the curtain, so wheel and touch
  // moves are blocked too, and the page is put back at the hero, without any
  // animation, before the lock comes off.
  const locked = phase !== "gone";
  useEffect(() => {
    const root = document.documentElement;
    if (!locked) {
      toTop();
      root.style.overflow = "";
      document.body.style.overflow = "";
      return;
    }
    root.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    const block = (e: Event) => e.preventDefault();
    window.addEventListener("wheel", block, { passive: false });
    window.addEventListener("touchmove", block, { passive: false });
    return () => {
      window.removeEventListener("wheel", block);
      window.removeEventListener("touchmove", block);
    };
  }, [locked]);

  // Enter when the count is done, or skip it any time while it runs.
  const enter = () => {
    if (phase !== "ready" && phase !== "loading") return;
    cancelAnimationFrame(rafRef.current);
    if (phase === "loading") setPct(100);
    toTop();
    setPhase("leaving");
    markIntroDone();
    window.setTimeout(() => setPhase("gone"), reduce.current ? 250 : 900);
  };

  // Once the count is done the page opens by itself: a visitor in a hurry
  // shouldn't have to find a "tap to enter". A tap or a key still skips the count.
  useEffect(() => {
    if (phase !== "ready") return;
    const t = window.setTimeout(enter, reduce.current ? 150 : 350);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  useEffect(() => {
    if (phase !== "ready" && phase !== "loading") return;
    enterRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Enter" || e.key === " " || e.key === "Escape") {
        e.preventDefault();
        enter();
      } else if (["ArrowDown", "ArrowUp", "PageDown", "PageUp", "End", "Home"].includes(e.key)) {
        e.preventDefault();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  if (phase === "gone") return null;

  const lines = copy.hero.intro.lines;
  const shown = lines.filter((_, i) => pct >= ((i + 1) / (lines.length + 1)) * 100);
  // The line being worked on shows the same little spinner as the checks in
  // the step terminals, and turns into a tick once it is done.
  const pending = phase === "loading" && shown.length < lines.length ? lines[shown.length] : null;
  const spin = SPIN[frame % SPIN.length];

  return (
    <div
      className={`intro-loader fixed inset-0 z-[100] flex touch-none overscroll-none flex-col bg-[var(--hero-bg)] text-[var(--text)] ${
        phase === "leaving" ? "intro-leaving" : ""
      }`}
      aria-live="polite"
    >
      <button
        ref={enterRef}
        type="button"
        onClick={enter}
        disabled={phase === "leaving"}
        aria-label={phase === "loading" ? copy.hero.intro.skip : copy.hero.intro.enter}
        className="absolute inset-0 z-0 cursor-pointer outline-none"
      />
      <div className="pointer-events-none relative z-[1] flex flex-1 flex-col justify-between px-5 py-8 font-mono lg:px-[4.5vw] lg:py-12">
        <div className="flex items-center justify-between gap-4 text-[13px] uppercase tracking-[0.18em] lg:text-[14px]">
          <span className="text-[var(--accent-ink)]">
            <span aria-hidden className="mr-2 text-[var(--accent)]">
              ●
            </span>
            matias@tigre:~
          </span>
          <span className="text-[var(--text-3)]">portfolio v2</span>
        </div>

        {/* The boot log fills the middle of the screen as the count goes up. */}
        <ul className="my-auto space-y-2 py-6 text-[16px] text-[var(--text-2)] sm:text-[18px] lg:space-y-2.5 lg:text-[20px]">
          {shown.map((line) => (
            <li key={line} className="intro-line">
              <span aria-hidden className="intro-tick inline-block w-[1.4em] text-[var(--accent-ink)]">
                ✓
              </span>
              {line}
            </li>
          ))}
          {pending ? (
            <li key={pending} className="intro-line text-[var(--text-3)]">
              <span aria-hidden className="inline-block w-[1.4em] text-[var(--text-4)]">
                {spin}
              </span>
              {pending}
            </li>
          ) : null}
        </ul>

        <div>
          <div className="flex items-end justify-between gap-4">
            <span className="text-[13px] uppercase tracking-[0.18em] text-[var(--text-2)] lg:text-[15px]">
              {copy.hero.intro.label}
            </span>
            <span className="font-display text-[clamp(72px,22vw,200px)] font-bold leading-[0.8] tracking-[-0.04em] tabular-nums">
              {pct}
              <span className="text-[0.4em] text-[var(--accent)]">%</span>
            </span>
          </div>
          <div className="mt-5 h-[4px] w-full overflow-hidden rounded-full bg-[var(--border-strong)]">
            <div className="h-full bg-[var(--accent)]" style={{ width: `${pct}%`, transition: "width 80ms linear" }} />
          </div>
          <p className="relative mt-6 text-[14px] uppercase tracking-[0.16em] lg:text-[15px]">
            <span
              className={`absolute left-0 top-0 text-[var(--text-3)] transition-opacity duration-300 ${
                phase === "loading" ? "opacity-100" : "opacity-0"
              }`}
            >
              {copy.hero.intro.skip}
            </span>
            {/* Keeps the line's height once the skip hint fades out. */}
            <span aria-hidden className="invisible">
              {copy.hero.intro.skip}
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}
