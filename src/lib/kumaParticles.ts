import { ScrollTrigger } from "gsap/ScrollTrigger";
import gsap from "gsap";
import type { Reveal } from "@/lib/pixelReveal";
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

  // Which leg is drawing right now (only one at a time).
  let active = -1;
  const legs = imgs.slice(0, -1).map((from, i) => {
    const to = imgs[i + 1];
    const arrive = reveals[i + 1];
    let pairs: Pair[] | null = null;
    let landed = false;

    const draw = (p: number) => {
      if (!ctx) return;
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
      const cellB = rb.w / GRID;
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      for (const q of pairs) {
        const t = Math.min(1, Math.max(0, (p - q.delay) / (1 - 0.3)));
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
        const s = (cellA + (cellB - cellA) * e) * (1 - 0.35 * swing) + 0.6;
        ctx.fillStyle = e < 0.5 ? q.a.color : q.b.color;
        ctx.fillRect(
          Math.round(x - s / 2),
          Math.round(y - s / 2),
          Math.ceil(s),
          Math.ceil(s),
        );
      }
    };

    const stopCloud = () => {
      if (active !== i) return;
      active = -1;
      ctx?.clearRect(0, 0, window.innerWidth, window.innerHeight);
      canvas.style.display = "none";
    };
    const unland = () => {
      if (!landed) return;
      landed = false;
      arrive?.reset();
    };

    const apply = (p: number) => {
      if (p <= 0) {
        // Back before the trip: she is still in this step, the next one is empty.
        stopCloud();
        unland();
        from.style.visibility = "";
        return;
      }
      if (p >= 1) {
        // The cloud landed: the next step plays its entrance once.
        stopCloud();
        from.style.visibility = "hidden";
        if (!landed) {
          landed = true;
          if (arrive) arrive.play();
          else to.style.visibility = "";
        }
        return;
      }
      unland();
      active = i;
      canvas.style.display = "block";
      from.style.visibility = "hidden";
      draw(p);
    };

    const st = ScrollTrigger.create({
      trigger: from,
      // She starts to come apart once her middle passes 35% of the screen, and the
      // cloud lands when the next pose reaches 60%.
      start: "center 35%",
      endTrigger: to,
      end: "center 60%",
      onUpdate: (self) => apply(self.progress),
      onLeave: () => apply(1),
      onLeaveBack: () => apply(0),
      onRefresh: (self) => {
        if (self.progress > 0 && self.progress < 1) apply(self.progress);
        else if (self.progress >= 1) apply(1);
      },
    });
    return st;
  });

  return () => {
    legs.forEach((st) => st.kill());
    window.removeEventListener("resize", size);
    canvas.remove();
    reveals.forEach((r) => r?.kill());
    imgs.forEach((img) => {
      img.style.visibility = "";
    });
  };
}
