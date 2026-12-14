"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/**
 * Pixel step number: solid amber with a turquoise block offset behind it,
 * like an old arcade score, with CRT scanlines over the digits. The arcade
 * motion (score roll, power-up, glitch) lives in animateArcadeNumbers.
 */
const STEP_NUMBER_SHADOW = "0.045em 0.045em 0 var(--accent-ink)";
export function ArcadeNumber({ value }: { value: string }) {
  return (
    <span data-num-wrap="true" data-value={value} className="relative inline-block">
      <span data-num-digit="true" data-num-text="true" className="relative text-[var(--accent)]" style={{ textShadow: STEP_NUMBER_SHADOW }}>
        {value}
      </span>
      <span
        data-num-digit="true"
        aria-hidden
        className="pointer-events-none absolute left-0 top-0 text-transparent"
        style={{
          backgroundImage: "repeating-linear-gradient(to bottom, rgba(12,13,15,0.55) 0 2px, transparent 2px 6px)",
          WebkitBackgroundClip: "text",
          backgroundClip: "text",
        }}
      >
        {value}
      </span>
    </span>
  );
}

const GLITCH_A = "-0.06em 0 0 var(--accent-ink), 0.06em 0 0 rgba(255,64,129,0.85)";
const GLITCH_B = "0.06em 0 0 var(--accent-ink), -0.06em 0 0 rgba(255,64,129,0.85)";

/** A short glitch: the digits jump sideways in pixel steps and split into colors. */
function glitch(tl: gsap.core.Timeline, wrap: HTMLElement, text: HTMLElement) {
  const step = { duration: 0.06, ease: "steps(1)" };
  tl.to(wrap, { x: "0.04em", ...step })
    .to(text, { textShadow: GLITCH_A, ...step }, "<")
    .to(wrap, { x: "-0.03em", y: "0.02em", ...step })
    .to(text, { textShadow: GLITCH_B, ...step }, "<")
    .to(wrap, { x: 0, y: 0, ...step })
    .to(text, { textShadow: STEP_NUMBER_SHADOW, ...step }, "<");
  return tl;
}

/**
 * Arcade entrance for each arcade number: the digits roll like a score counter
 * while the number powers up in pixel steps, then it lands with a glitch.
 * While it stays on screen it glitches again every few seconds.
 */
export function animateArcadeNumbers(section: HTMLElement): () => void {
  const idles: gsap.core.Timeline[] = [];
  gsap.utils.toArray<HTMLElement>("[data-num-wrap]", section).forEach((wrap) => {
    const text = wrap.querySelector<HTMLElement>("[data-num-text]");
    const digits = wrap.querySelectorAll<HTMLElement>("[data-num-digit]");
    const value = wrap.dataset.value ?? "";
    if (!text) return;
    const setDigits = (v: string) => digits.forEach((d) => (d.textContent = v));
    const holder = wrap.closest<HTMLElement>("[data-arcade-holder]") ?? wrap;

    gsap.set(wrap, { autoAlpha: 0, transformOrigin: "0% 100%" });
    const idle = gsap.timeline({ paused: true, repeat: -1, repeatDelay: 3.5 });
    glitch(idle, wrap, text);
    idles.push(idle);
    let entered = false;
    let onScreen = false;

    const roll = { t: 0 };
    const tl = gsap.timeline({
      scrollTrigger: { trigger: holder, start: "top 85%", once: true },
      onComplete: () => {
        entered = true;
        if (onScreen) idle.restart(true);
      },
    });
    tl.set(wrap, { autoAlpha: 1 })
      .fromTo(wrap, { scale: 0.3 }, { scale: 1, duration: 0.5, ease: "steps(5)" })
      .to(
        roll,
        {
          t: 1,
          duration: 0.6,
          ease: "none",
          onUpdate() {
            setDigits(String(Math.floor(Math.random() * 100)).padStart(2, "0"));
          },
          onComplete() {
            setDigits(value);
          },
        },
        0,
      );
    glitch(tl, wrap, text);

    ScrollTrigger.create({
      trigger: holder,
      start: "top bottom",
      end: "bottom top",
      onToggle(self) {
        onScreen = self.isActive;
        if (!entered) return;
        if (onScreen) idle.restart(true);
        else idle.pause(0);
      },
    });
  });
  return () => idles.forEach((idle) => idle.kill());
}
