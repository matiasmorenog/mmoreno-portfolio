"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/** Dim dashed track, the lit stretch already scrolled, and a small pixel head. */
export function StepPathSvg() {
  return (
    <svg
      data-step-path="true"
      aria-hidden
      className="pointer-events-none absolute left-0 top-0 z-0 overflow-visible"
      width="0"
      height="0"
    >
      <path data-path-track="true" fill="none" strokeWidth="2" strokeDasharray="3 9" style={{ stroke: "var(--border-strong)" }} />
      <path
        data-path-fill="true"
        fill="none"
        strokeWidth="3"
        strokeLinecap="square"
        style={{ stroke: "var(--accent)", filter: "drop-shadow(0 0 6px rgba(255,181,71,0.55))" }}
      />
      <rect data-path-head="true" width="12" height="12" style={{ fill: "var(--accent-ink)", opacity: 0 }} />
    </svg>
  );
}

type Point = { x: number; y: number };

/** One point per step: just left of its stage number, half way down it. */
function anchors(wrap: HTMLElement): Point[] {
  const box = wrap.getBoundingClientRect();
  return Array.from(wrap.querySelectorAll<HTMLElement>("[data-numero-paso]")).map((el) => {
    const r = el.getBoundingClientRect();
    return { x: Math.max(6, r.left - box.left - 18), y: r.top - box.top + r.height * 0.6 };
  });
}

/**
 * Curves from number to number. When two steps sit on opposite sides it is an S;
 * when they line up (phones) it hops out in an arc and lands on the next one.
 */
function pathD(points: Point[], width: number) {
  if (points.length === 0) return "";
  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 1; i < points.length; i += 1) {
    const a = points[i - 1];
    const b = points[i];
    const dy = b.y - a.y;
    if (Math.abs(b.x - a.x) > 80) {
      d += ` C ${a.x} ${a.y + dy * 0.55}, ${b.x} ${b.y - dy * 0.55}, ${b.x} ${b.y}`;
    } else {
      const hop = Math.min(width * 0.32, 220) * (i % 2 ? 1 : 0.7);
      d += ` C ${a.x + hop} ${a.y + dy * 0.2}, ${b.x + hop} ${b.y - dy * 0.2}, ${b.x} ${b.y}`;
    }
  }
  return d;
}

/**
 * Draws the path as the page scrolls: its tip stays level with a line at 60% of
 * the screen, so it reaches each number as that step comes into view.
 * Without motion the whole path is drawn at once.
 */
export function animateStepPath(wrap: HTMLElement, animate: boolean) {
  const svg = wrap.querySelector<SVGSVGElement>("[data-step-path]");
  const track = wrap.querySelector<SVGPathElement>("[data-path-track]");
  const fill = wrap.querySelector<SVGPathElement>("[data-path-fill]");
  const head = wrap.querySelector<SVGRectElement>("[data-path-head]");
  if (!svg || !track || !fill || !head) return () => {};

  let length = 0;
  let samples: Array<{ at: number; y: number }> = [];
  const state = { at: 0 };

  const paint = () => {
    const at = animate ? Math.min(state.at, length) : length;
    fill.style.strokeDasharray = `${length} ${length}`;
    fill.style.strokeDashoffset = String(length - at);
    if (!animate || length === 0) return;
    const p = fill.getPointAtLength(at);
    head.setAttribute("x", String(p.x - 6));
    head.setAttribute("y", String(p.y - 6));
    head.style.opacity = at > 2 && at < length - 2 ? "1" : "0";
  };

  const lengthAt = (y: number) => {
    if (samples.length === 0 || y <= samples[0].y) return 0;
    for (const s of samples) if (s.y >= y) return s.at;
    return length;
  };

  const target = () => lengthAt(window.innerHeight * 0.6 - wrap.getBoundingClientRect().top);
  const follow = gsap.quickTo(state, "at", { duration: 0.45, ease: "power2.out", onUpdate: paint });

  const build = () => {
    svg.setAttribute("width", String(wrap.offsetWidth));
    svg.setAttribute("height", String(wrap.offsetHeight));
    const d = pathD(anchors(wrap), wrap.offsetWidth);
    track.setAttribute("d", d);
    fill.setAttribute("d", d);
    length = d ? fill.getTotalLength() : 0;
    samples = [];
    let lowest = -Infinity;
    for (let i = 0; i <= 240; i += 1) {
      const at = (length * i) / 240;
      lowest = Math.max(lowest, fill.getPointAtLength(at).y);
      samples.push({ at, y: lowest });
    }
    state.at = animate ? target() : length;
    paint();
  };

  build();
  if (!animate) {
    const ro = new ResizeObserver(build);
    ro.observe(wrap);
    return () => ro.disconnect();
  }

  const st = ScrollTrigger.create({
    trigger: wrap,
    start: "top bottom",
    end: "bottom top",
    onUpdate: () => follow(target()),
  });
  ScrollTrigger.addEventListener("refresh", build);
  const ro = new ResizeObserver(() => build());
  ro.observe(wrap);

  return () => {
    st.kill();
    ro.disconnect();
    ScrollTrigger.removeEventListener("refresh", build);
  };
}
