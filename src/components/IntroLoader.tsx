"use client";

import { useEffect, useRef, useState } from "react";
import type { UiCopy } from "@/content/site";
import { markIntroDone } from "@/lib/intro";

type Phase = "loading" | "ready" | "leaving" | "gone";

const LOAD_MS = 2200;

export function IntroLoader({ copy }: { copy: UiCopy }) {
  const [phase, setPhase] = useState<Phase>("loading");
  const [pct, setPct] = useState(0);
  const enterRef = useRef<HTMLButtonElement | null>(null);
  const reduce = useRef(false);
  const rafRef = useRef(0);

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
    window.scrollTo(0, 0);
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
      if (t < 1) rafRef.current = requestAnimationFrame(tick);
      else setPhase("ready");
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, []);

  // Lock scroll while the intro is up.
  useEffect(() => {
    if (phase === "gone") {
      document.documentElement.style.overflow = "";
      return;
    }
    document.documentElement.style.overflow = "hidden";
  }, [phase]);

  // Enter when the count is done, or skip it any time while it runs.
  const enter = () => {
    if (phase !== "ready" && phase !== "loading") return;
    cancelAnimationFrame(rafRef.current);
    if (phase === "loading") setPct(100);
    window.scrollTo(0, 0);
    setPhase("leaving");
    markIntroDone();
    window.setTimeout(() => setPhase("gone"), reduce.current ? 250 : 900);
  };

  useEffect(() => {
    if (phase !== "ready" && phase !== "loading") return;
    enterRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Enter" || e.key === " " || e.key === "Escape") {
        e.preventDefault();
        enter();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  if (phase === "gone") return null;

  const lines = copy.hero.intro.lines;
  const shown = lines.filter((_, i) => pct >= ((i + 1) / (lines.length + 1)) * 100);

  return (
    <div
      className={`intro-loader fixed inset-0 z-[100] flex flex-col bg-[var(--hero-bg)] text-[var(--text)] ${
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
        <div className="text-[12px] uppercase tracking-[0.18em] text-[var(--accent-ink)]">
          <span aria-hidden className="mr-2 text-[var(--accent)]">
            ●
          </span>
          matias@tigre:~
        </div>

        <div>
          <ul className="mb-6 space-y-1.5 text-[13px] text-[var(--text-2)]">
            {shown.map((line) => (
              <li key={line} className="intro-line">
                <span className="text-[var(--accent)]">&gt;</span> {line}
                <span className="ml-2 text-[var(--accent-ink)]">✓</span>
              </li>
            ))}
          </ul>
          <div className="flex items-end justify-between gap-4">
            <span className="text-[12px] uppercase tracking-[0.18em] text-[var(--text-2)]">
              {copy.hero.intro.label}
            </span>
            <span className="font-display text-[clamp(72px,22vw,200px)] font-bold leading-[0.8] tracking-[-0.04em] tabular-nums">
              {pct}
              <span className="text-[0.4em] text-[var(--accent)]">%</span>
            </span>
          </div>
          <div className="mt-5 h-[3px] w-full overflow-hidden rounded-full bg-[var(--border-strong)]">
            <div className="h-full bg-[var(--accent)]" style={{ width: `${pct}%`, transition: "width 80ms linear" }} />
          </div>
          <p className="relative mt-6 text-[13px] uppercase tracking-[0.16em]">
            <span
              className={`absolute left-0 top-0 text-[var(--text-3)] transition-opacity duration-300 ${
                phase === "loading" ? "opacity-100" : "opacity-0"
              }`}
            >
              {copy.hero.intro.skip}
            </span>
            <span className={`transition-opacity duration-500 ${phase === "loading" ? "opacity-0" : "opacity-100"}`}>
              <span className="intro-enter text-[var(--text)]">{copy.hero.intro.enter}</span>
              <span className="text-[var(--text-2)]">
                {" "}
                · {copy.hero.intro.orKey}{" "}
                <kbd className="rounded border border-[var(--border-strong)] px-1.5 py-0.5 text-[11px]">⏎ Enter</kbd>
              </span>
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}
