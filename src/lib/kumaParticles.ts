import { ScrollTrigger } from "gsap/ScrollTrigger";
import gsap from "gsap";
import { PARTICLE_LANDING_BLOCKS, type Reveal } from "@/lib/pixelReveal";
import {
  KUMA_GRID_ALPHABET,
  KUMA_GRID_PALETTE,
  KUMA_GRIDS,
} from "@/lib/kumaPixels";

gsap.registerPlugin(ScrollTrigger);

/**
 * Kuma travels between the steps: as you scroll past a step she comes apart
 * into pixel particles from the head down, the cloud drifts down the screen
 * with you and lands on her next pose, and there her usual entrance (the
 * mosaic) plays. The trip is tied to the scroll, so scrolling back up plays it
 * backwards.
 */

/** Pixels across the picture when it is broken up. */
const GRID = 56;

type Particle = { u: number; v: number; color: string };
type Rect = { x: number; y: number; w: number; h: number };

/**
 * The picture as a coarse grid of coloured pixels, flipped like it is on
 * screen. The grid comes pre-computed (kumaPixels.ts) because the preview's
 * sandbox does not let a page read an image's pixels.
 */
function sample(img: HTMLImageElement): Particle[] {
  // Next can serve the picture through /_next/image?url=…: take the file from there.
  let path = img.currentSrc || img.src;
  try {
    const u = new URL(path, window.location.href);
    path = u.searchParams.get("url") ?? u.pathname;
  } catch {
    /* keep the raw path */
  }
  const file = path.split("/").pop()?.split("?")[0] ?? "";
  const grid = KUMA_GRIDS[file];
  if (!grid) return [];
  const mirrored = (getComputedStyle(img).scale ?? "").trim().startsWith("-");
  const out: Particle[] = [];
  for (let y = 0; y < grid.rows; y += 1) {
    for (let x = 0; x < grid.cols; x += 1) {
      const ch = grid.cells[y * grid.cols + x];
      if (!ch || ch === ".") continue;
      const color = KUMA_GRID_PALETTE[KUMA_GRID_ALPHABET.indexOf(ch)];
      if (!color) continue;
      const u = (x + 0.5) / grid.cols;
      out.push({ u: mirrored ? 1 - u : u, v: (y + 0.5) / grid.rows, color });
    }
  }
  return out;
}

/** Where the drawing really sits in its box on screen (contain, anchored at the bottom). */
function drawnRect(img: HTMLImageElement): Rect {
  const b = img.getBoundingClientRect();
  const nw = img.naturalWidth || 1;
  const nh = img.naturalHeight || 1;
  const k = Math.min(b.width / nw, b.height / nh);
  const w = nw * k;
  const h = nh * k;
  return { x: b.left + (b.width - w) / 2, y: b.bottom - h, w, h };
}

type Pair = {
  a: Particle;
  b: Particle;
  delay: number;
  // How far the particle swings off the straight line, in CSS pixels.
  dx: number;
  dy: number;
};

function pairUp(from: Particle[], to: Particle[]): Pair[] {
  const n = Math.max(from.length, to.length);
  const a = gsap.utils.shuffle([...from]);
  const b = gsap.utils.shuffle([...to]);
  const pairs: Pair[] = [];
  for (let i = 0; i < n; i += 1) {
    const pa = a[i % a.length];
    pairs.push({
      a: pa,
      b: b[i % b.length],
      // Pixels from her head leave first, like she dissolves from the top.
      delay: Math.min(0.3, pa.v * 0.22 + Math.random() * 0.08),
      dx: (Math.random() - 0.5) * 260,
      dy: (Math.random() - 0.5) * 160,
    });
  }
  return pairs;
}

export function kumaParticles(
  imgs: HTMLImageElement[],
  entrance: (img: HTMLImageElement, index: number) => Reveal,
): () => void {
  if (imgs.length < 2) return () => {};
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  Object.assign(canvas.style, {
    position: "fixed",
    inset: "0",
    width: "100vw",
    height: "100vh",
    pointerEvents: "none",
    zIndex: "30",
    display: "none",
  });
  document.body.appendChild(canvas);
  const ctx = canvas.getContext("2d");

  const size = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(window.innerWidth * dpr);
    canvas.height = Math.round(window.innerHeight * dpr);
    ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  size();
  window.addEventListener("resize", size);

  // Steps 2 to 4 wait hidden (their entrance starts hidden) until the cloud lands.
  const reveals = imgs.map((img, i) => (i === 0 ? null : entrance(img, i)));

  const cache = new Map<HTMLImageElement, Particle[]>();
  const particlesOf = (img: HTMLImageElement) => {
    let p = cache.get(img);
    if (!p || p.length === 0) {
      p = sample(img);
      cache.set(img, p);
    }
    return p;
  };

  // Each leg flies on its own clock once the scroll sets it off, so a fast scroll
  // does not rush the cloud. One ticker draws every leg that is in the air, and it
  // reads both pictures' places each frame, so the cloud follows the page.
  const TRIP = 1.6; // seconds from coming apart to landing
  const BACK = 0.8; // seconds to fly home when you scroll back up

  type Leg = {
    p: number;
    // Frames the landed cloud stays on screen, so the mosaic takes over with no gap.
    linger: number;
    draw: () => void;
    trigger: ScrollTrigger;
    tween?: gsap.core.Tween;
  };
  const legs: Leg[] = [];

  const render = () => {
    const flying = legs.filter((leg) => (leg.p > 0 && leg.p < 1) || leg.linger > 0);
    legs.forEach((leg) => {
      if (leg.p >= 1 && leg.linger > 0) leg.linger -= 1;
    });
    if (!ctx) return;
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    canvas.style.display = flying.length ? "block" : "none";
    flying.forEach((leg) => leg.draw());
  };
  gsap.ticker.add(render);

  imgs.slice(0, -1).forEach((from, i) => {
    const to = imgs[i + 1];
    const arrive = reveals[i + 1];
    let pairs: Pair[] | null = null;
    let landed = false;
    let departed = false;

    const leg: Leg = { p: 0, linger: 0, draw: () => {}, trigger: null as unknown as ScrollTrigger };
    // The trips on either side: Kuma in this step is the last leg's landing and
    // the next leg's take-off.
    const prev = () => legs[i - 1];
    const next = () => legs[i + 1];

    leg.draw = () => {
      if (!ctx) return;
      const p = leg.p;
      if (!pairs) {
        const a = particlesOf(from);
        const b = particlesOf(to);
        if (a.length && b.length) pairs = pairUp(a, b);
      }
      // No pixel grid for these pictures: no cloud, she just appears on arrival.
      if (!pairs) return;
      const ra = drawnRect(from);
      const rb = drawnRect(to);
      const cellA = ra.w / GRID;
      // The cloud lands as chunky blocks, the size the mosaic starts from.
      const cellB = rb.w / PARTICLE_LANDING_BLOCKS;
      for (const q of pairs) {
        // Pixels leave at different moments but all land together at the end, so
        // Kuma is never whole before the entrance plays.
        const t = Math.min(1, Math.max(0, (p - q.delay) / (1 - q.delay)));
        const e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
        const x0 = ra.x + q.a.u * ra.w;
        const y0 = ra.y + q.a.v * ra.h;
        const x1 = rb.x + q.b.u * rb.w;
        const y1 = rb.y + q.b.v * rb.h;
        // A soft curve: the swing peaks halfway and is gone at both ends.
        const swing = Math.sin(Math.PI * e);
        const x = x0 + (x1 - x0) * e + q.dx * swing;
        const y = y0 + (y1 - y0) * e + q.dy * swing;
        // Pixels shrink a little while flying, so the cloud looks loose.
        const s = (cellA + (cellB - cellA) * e * e) * (1 - 0.35 * swing) + 0.6;
        ctx.fillStyle = e < 0.5 ? q.a.color : q.b.color;
        ctx.fillRect(
          Math.round(x - s / 2),
          Math.round(y - s / 2),
          Math.ceil(s),
          Math.ceil(s),
        );
      }
    };

    const unland = () => {
      if (!landed) return;
      landed = false;
      arrive?.reset();
    };

    // What the pictures show for where the trip stands.
    const settle = () => {
      if (leg.p <= 0) {
        // Back before the trip: she is still in this step (unless the cloud
        // bringing her here is still in the air), and the next one is empty.
        unland();
        departed = false;
        const before = prev();
        if (!before || before.p >= 1) from.style.visibility = "";
        return;
      }
      if (!departed) {
        // Taking off: stop her own entrance here if it is still playing.
        departed = true;
        reveals[i]?.reset();
      }
      from.style.visibility = "hidden";
      if (leg.p >= 1) {
        // The cloud landed: the next step plays its entrance once, unless she
        // already left that step too (a fast scroll).
        if (!landed) {
          landed = true;
          leg.linger = 2;
          const after = next();
          if (after && after.p > 0) return;
          if (arrive) arrive.play();
          else to.style.visibility = "";
        }
        return;
      }
      leg.linger = 0;
      unland();
    };

    const fly = (target: 0 | 1, duration: number) => {
      leg.tween?.kill();
      leg.tween = gsap.to(leg, {
        p: target,
        duration: duration * Math.abs(target - leg.p),
        ease: "none",
        onStart: settle,
        onUpdate: settle,
        onComplete: settle,
      });
    };

    const jump = (target: 0 | 1) => {
      leg.tween?.kill();
      leg.p = target;
      settle();
    };

    leg.trigger = ScrollTrigger.create({
      trigger: from,
      // She comes apart once her middle passes 35% of the screen; the trip itself
      // takes the same time however fast you scroll.
      start: "center 35%",
      onEnter: () => fly(1, TRIP),
      onLeaveBack: () => fly(0, BACK),
      // Opening the page further down: she is already where she belongs.
      onRefresh: (self) => jump(self.progress > 0 ? 1 : 0),
    });
    legs.push(leg);
  });

  return () => {
    gsap.ticker.remove(render);
    legs.forEach((leg) => {
      leg.tween?.kill();
      leg.trigger.kill();
    });
    window.removeEventListener("resize", size);
    canvas.remove();
    reveals.forEach((r) => r?.kill());
    imgs.forEach((img) => {
      img.style.visibility = "";
    });
  };
}
