import { ScrollTrigger } from "gsap/ScrollTrigger";
import gsap from "gsap";

gsap.registerPlugin(ScrollTrigger);

/**
 * Kuma travels between the steps: as you scroll past a step she breaks into
 * pixel particles, the cloud drifts down the screen with you, and it builds
 * her next pose in the following step. Everything is tied to the scroll, so
 * scrolling back up plays it backwards.
 */

/** Pixels across the picture when it is broken up. */
const GRID = 56;

type Particle = { u: number; v: number; color: string };
type Rect = { x: number; y: number; w: number; h: number };

function isLoaded(img: HTMLImageElement) {
  return img.complete && img.naturalWidth > 0;
}

/** Reads the picture as a coarse grid of coloured pixels, flipped like it is on screen. */
function sample(img: HTMLImageElement): Particle[] {
  if (!isLoaded(img)) return [];
  const cols = GRID;
  const rows = Math.max(
    1,
    Math.round((GRID * img.naturalHeight) / img.naturalWidth),
  );
  const c = document.createElement("canvas");
  c.width = cols;
  c.height = rows;
  const ctx = c.getContext("2d", { willReadFrequently: true });
  if (!ctx) return [];
  const scale = getComputedStyle(img).scale;
  const mirrored = scale.trim().startsWith("-");
  if (mirrored) {
    ctx.translate(cols, 0);
    ctx.scale(-1, 1);
  }
  ctx.drawImage(img, 0, 0, cols, rows);
  let data: Uint8ClampedArray;
  try {
    data = ctx.getImageData(0, 0, cols, rows).data;
  } catch {
    return [];
  }
  const out: Particle[] = [];
  for (let y = 0; y < rows; y += 1) {
    for (let x = 0; x < cols; x += 1) {
      const k = (y * cols + x) * 4;
      if (data[k + 3] < 140) continue;
      out.push({
        u: (x + 0.5) / cols,
        v: (y + 0.5) / rows,
        color: `rgb(${data[k]},${data[k + 1]},${data[k + 2]})`,
      });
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

export function kumaParticles(imgs: HTMLImageElement[]): () => void {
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

  // Steps 2 to 4 wait hidden until the cloud builds them.
  imgs.slice(1).forEach((img) => {
    img.loading = "eager";
    img.style.visibility = "hidden";
  });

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
    let pairs: Pair[] | null = null;

    const draw = (p: number) => {
      if (!ctx) return;
      if (!pairs) {
        const a = particlesOf(from);
        const b = particlesOf(to);
        if (a.length && b.length) pairs = pairUp(a, b);
      }
      if (!pairs) {
        // Pictures not ready: just swap them halfway.
        from.style.visibility = p < 0.5 ? "" : "hidden";
        to.style.visibility = p < 0.5 ? "hidden" : "";
        return;
      }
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

    const apply = (p: number) => {
      if (p <= 0) {
        if (active === i) {
          active = -1;
          canvas.style.display = "none";
        }
        from.style.visibility = "";
        to.style.visibility = "hidden";
        return;
      }
      if (p >= 1) {
        if (active === i) {
          active = -1;
          canvas.style.display = "none";
        }
        from.style.visibility = "hidden";
        to.style.visibility = "";
        return;
      }
      active = i;
      canvas.style.display = "block";
      from.style.visibility = "hidden";
      to.style.visibility = "hidden";
      draw(p);
    };

    const st = ScrollTrigger.create({
      trigger: from,
      start: "center 40%",
      endTrigger: to,
      end: "center 62%",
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
    imgs.forEach((img) => {
      img.style.visibility = "";
    });
  };
}
