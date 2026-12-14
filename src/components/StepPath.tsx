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
type Stop = Point & { termBottom: number; el: HTMLElement };

/** One stop per step: its checkpoint square at the start of the STAGE strip. */
function stops(wrap: HTMLElement): Stop[] {
  const box = wrap.getBoundingClientRect();
  return Array.from(wrap.querySelectorAll<HTMLElement>("[data-escena]")).flatMap((scene) => {
    const el = scene.querySelector<HTMLElement>("[data-step-stop]");
    const term = scene.querySelector<HTMLElement>("[data-term]");
    if (!el) return [];
    const r = el.getBoundingClientRect();
    const t = term?.getBoundingClientRect();
    return [
      {
        el,
        x: r.left - box.left + r.width / 2,
        y: r.top - box.top + r.height / 2,
        termBottom: t ? t.bottom - box.top : r.bottom - box.top,
      },
    ];
  });
}

/**
 * A fixed route between checkpoints, pixel style: out to the left of the
 * checkpoint, straight down beside the terminal, across (a smooth S when the
 * next step sits on the other side), down again and in to the next checkpoint.
 * Returns the path and how far along it each checkpoint is.
 */
function route(points: Stop[], measure: SVGPathElement) {
  if (points.length === 0) return { d: "", at: [] as number[] };
  let d = `M ${points[0].x} ${points[0].y}`;
  const at = [0];
  for (let i = 1; i < points.length; i += 1) {
    const a = points[i - 1];
    const b = points[i];
    const ga = Math.max(4, a.x - 22);
    const gb = Math.max(4, b.x - 22);
    const below = Math.min(a.termBottom + 28, b.y - 40);
    d += ` H ${ga} V ${below}`;
    if (Math.abs(ga - gb) > 4) {
      const span = Math.max(60, Math.min(220, (b.y - below) * 0.6));
      d += ` C ${ga} ${below + span * 0.5}, ${gb} ${below + span * 0.5}, ${gb} ${below + span}`;
    }
    d += ` V ${b.y} H ${b.x}`;
    measure.setAttribute("d", d);
    at.push(measure.getTotalLength());
  }
  return { d, at };
}

/**
 * Draws the path as the page scrolls. The pixel parks on each checkpoint while
 * that step is in the middle of the screen, then travels the fixed route to the
 * next one. Without motion the whole path is drawn at once.
 */
export function animateStepPath(wrap: HTMLElement, animate: boolean) {
  const svg = wrap.querySelector<SVGSVGElement>("[data-step-path]");
  const track = wrap.querySelector<SVGPathElement>("[data-path-track]");
  const fill = wrap.querySelector<SVGPathElement>("[data-path-fill]");
  const head = wrap.querySelector<SVGRectElement>("[data-path-head]");
  if (!svg || !track || !fill || !head) return () => {};

  let length = 0;
  let points: Stop[] = [];
  let marks: number[] = [];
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
    points.forEach((pt, i) => {
      if (at >= marks[i] - 1 && (i > 0 || reachedFirst)) pt.el.dataset.reached = "true";
      else delete pt.el.dataset.reached;
    });
  };

  let reachedFirst = !animate;
  // Where the pixel should be for a line at 55% of the screen: parked on a
  // checkpoint for the first and last fifth of the way between two steps,
  // travelling in between.
  const target = () => {
    const y = window.innerHeight * 0.55 - wrap.getBoundingClientRect().top;
    reachedFirst = points.length > 0 && y >= points[0].y;
    if (points.length === 0 || y <= points[0].y) return 0;
    for (let i = 1; i < points.length; i += 1) {
      const a = points[i - 1].y;
      const b = points[i].y;
      if (y < b) {
        const u = (y - a) / (b - a);
        const v = gsap.utils.clamp(0, 1, (u - 0.2) / 0.6);
        const eased = 0.5 - Math.cos(Math.PI * v) / 2;
        return marks[i - 1] + eased * (marks[i] - marks[i - 1]);
      }
    }
    return length;
  };
  const follow = gsap.quickTo(state, "at", { duration: 0.45, ease: "power2.out", onUpdate: paint });

  const build = () => {
    svg.setAttribute("width", String(wrap.offsetWidth));
    svg.setAttribute("height", String(wrap.offsetHeight));
    points = stops(wrap);
    const built = route(points, track);
    marks = built.at;
    track.setAttribute("d", built.d);
    fill.setAttribute("d", built.d);
    length = built.d ? fill.getTotalLength() : 0;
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
