import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/**
 * Pixel-art entrances for Kuma's pictures in the steps, to pick a favourite:
 * "mosaic": a coarse mosaic that sharpens in jumps (the saved favourite).
 * "scan": a yellow line lights up at her feet and rises like a scanner; she
 *   appears below it as the mosaic sharpens.
 * "dither": the mosaic sharpens while its pixels fade in through an ordered
 *   dither grid, like an old GIF loading.
 * "stripes": horizontal strips slide in from alternate sides and interlock.
 * "blocks", "rows", "respawn": earlier tries, kept in case.
 */
export type PixelKind =
  | "mosaic"
  | "scan"
  | "dither"
  | "blocks"
  | "rows"
  | "respawn"
  | "stripes";

export type Reveal = { play: () => void; reset: () => void; kill: () => void };

/** Waits for the picture, at most a couple of seconds. Never rejects. */
function loaded(img: HTMLImageElement): Promise<void> {
  if (img.complete && img.naturalWidth > 0) return Promise.resolve();
  return new Promise((resolve) => {
    const done = () => {
      img.removeEventListener("load", done);
      img.removeEventListener("error", done);
      window.clearTimeout(timer);
      resolve();
    };
    const timer = window.setTimeout(done, 2500);
    img.addEventListener("load", done);
    img.addEventListener("error", done);
  });
}

/** Where the picture really sits inside its box (object-fit: contain, anchored at the bottom), in canvas pixels. */
type Rect = { x: number; y: number; w: number; h: number };

type Draw = {
  ctx: CanvasRenderingContext2D;
  rect: Rect;
  canvas: HTMLCanvasElement;
  dpr: number;
};

/**
 * Shared frame for the canvas entrances: a canvas laid exactly over the
 * picture (same size, flip and shadow), the picture hidden until the
 * entrance ends, and the plain picture shown if anything goes wrong.
 */
function canvasReveal(
  img: HTMLImageElement,
  run: (
    draw: Draw,
    finish: () => void,
    fail: () => void,
  ) => gsap.core.Animation,
  extra?: { reset?: () => void; kill?: () => void },
): Reveal {
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.position = "absolute";
  canvas.style.pointerEvents = "none";
  canvas.style.imageRendering = "pixelated";
  img.after(canvas);
  let anim: gsap.core.Animation | null = null;
  let token = 0;

  const show = () => {
    img.style.visibility = "";
    canvas.style.display = "none";
  };
  const hide = () => {
    img.style.visibility = "hidden";
    canvas.style.display = "none";
  };
  hide();

  const fit = (): Draw | null => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = img.offsetWidth;
    const h = img.offsetHeight;
    if (w < 2 || h < 2 || img.naturalWidth === 0) return null;
    canvas.style.left = `${img.offsetLeft}px`;
    canvas.style.top = `${img.offsetTop}px`;
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
    // Tailwind's flip uses the scale property, not transform: copy all of them.
    const style = getComputedStyle(img);
    canvas.style.transform = style.transform === "none" ? "" : style.transform;
    canvas.style.scale = style.scale === "none" ? "" : style.scale;
    canvas.style.translate = style.translate === "none" ? "" : style.translate;
    canvas.style.rotate = style.rotate === "none" ? "" : style.rotate;
    canvas.style.filter = style.filter === "none" ? "" : style.filter;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    ctx.imageSmoothingEnabled = false;
    const k = Math.min(
      canvas.width / img.naturalWidth,
      canvas.height / img.naturalHeight,
    );
    const rw = img.naturalWidth * k;
    const rh = img.naturalHeight * k;
    return {
      ctx,
      canvas,
      dpr,
      rect: { x: (canvas.width - rw) / 2, y: canvas.height - rh, w: rw, h: rh },
    };
  };

  return {
    play() {
      anim?.kill();
      const mine = ++token;
      void loaded(img).then(() => {
        if (mine !== token) return;
        const draw = fit();
        if (!draw) return show();
        canvas.style.display = "block";
        draw.ctx.clearRect(0, 0, draw.canvas.width, draw.canvas.height);
        const fail = () => {
          anim?.kill();
          show();
          extra?.reset?.();
        };
        try {
          anim = run(draw, show, fail);
        } catch {
          fail();
        }
      });
    },
    reset() {
      token += 1;
      anim?.kill();
      hide();
      extra?.reset?.();
    },
    kill() {
      token += 1;
      anim?.kill();
      canvas.remove();
      img.style.visibility = "";
      extra?.kill?.();
    },
  };
}

/** Draws the picture at a coarse resolution, n blocks across, scaled up without smoothing. */
function drawMosaic(
  img: HTMLImageElement,
  { ctx, rect }: Draw,
  small: HTMLCanvasElement,
  n: number,
) {
  const sw = Math.max(1, n);
  const shh = Math.max(1, Math.round((n * rect.h) / rect.w));
  small.width = sw;
  small.height = shh;
  const sctx = small.getContext("2d");
  if (!sctx) return;
  sctx.imageSmoothingEnabled = true;
  sctx.drawImage(img, 0, 0, sw, shh);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(small, 0, 0, sw, shh, rect.x, rect.y, rect.w, rect.h);
}

const LEVELS = [5, 8, 12, 18, 26, 38, 56, 84, 128];

function mosaic(img: HTMLImageElement, first = 0): Reveal {
  const small = document.createElement("canvas");
  const count = LEVELS.length - first;
  return canvasReveal(img, (draw, finish, fail) => {
    const step = { i: first - 1 };
    let shown = -1;
    return gsap.to(step, {
      i: LEVELS.length,
      duration: (1.1 * count) / LEVELS.length,
      ease: `steps(${count + 1})`,
      onUpdate() {
        const i = Math.floor(step.i);
        if (i === shown || i < 0 || i >= LEVELS.length) return;
        shown = i;
        try {
          draw.ctx.clearRect(0, 0, draw.canvas.width, draw.canvas.height);
          drawMosaic(img, draw, small, LEVELS[i]);
        } catch {
          fail();
        }
      },
      onComplete: finish,
    });
  });
}

function scan(img: HTMLImageElement): Reveal {
  const small = document.createElement("canvas");
  // The same glowing yellow line as the switch-off before "Cómo trabajo".
  const line = document.createElement("span");
  line.setAttribute("aria-hidden", "true");
  line.className =
    "pointer-events-none absolute z-[2] h-[3px] rounded-full bg-[var(--accent)] opacity-0 shadow-[0_0_24px_6px_rgba(255,181,71,0.55)]";
  img.after(line);
  const hideLine = () => gsap.set(line, { opacity: 0, scaleX: 0 });
  hideLine();
  return canvasReveal(
    img,
    (draw, finish, fail) => {
      const { rect, dpr, canvas, ctx } = draw;
      // The line spans the picture itself, in CSS pixels inside the wrapper.
      const left = img.offsetLeft + rect.x / dpr;
      const width = rect.w / dpr;
      const bottom = img.offsetTop + (rect.y + rect.h) / dpr;
      const top = img.offsetTop + rect.y / dpr;
      gsap.set(line, {
        left,
        width,
        top: bottom - 1.5,
        opacity: 0,
        scaleX: 0,
        transformOrigin: "50% 50%",
      });
      const scanState = { p: 0 };
      const sharpen = { i: 4 };
      let lastKey = "";
      const paint = () => {
        // Below the line she shows as a mosaic that sharpens while it rises.
        const i = Math.min(LEVELS.length - 1, Math.floor(sharpen.i));
        const cut = rect.y + rect.h * (1 - scanState.p);
        const key = `${i}:${Math.round(cut)}`;
        if (key === lastKey) return;
        lastKey = key;
        try {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          ctx.save();
          ctx.beginPath();
          ctx.rect(0, cut, canvas.width, canvas.height - cut);
          ctx.clip();
          drawMosaic(img, draw, small, LEVELS[i]);
          ctx.restore();
        } catch {
          fail();
        }
      };
      return gsap
        .timeline({
          onComplete: () => {
            hideLine();
            finish();
          },
        })
        .set(sharpen, { i: 0 })
        .to(line, { opacity: 1, scaleX: 1, duration: 0.28, ease: "power2.out" })
        .to(scanState, {
          p: 1,
          duration: 1.1,
          ease: "power1.inOut",
          onUpdate: paint,
        })
        .to(line, { top: top - 1.5, duration: 1.1, ease: "power1.inOut" }, "<")
        .to(
          sharpen,
          { i: 5, duration: 1.1, ease: "steps(5)", onUpdate: paint },
          "<",
        )
        .to(line, { opacity: 0, scaleX: 0, duration: 0.25, ease: "power2.in" })
        .to(
          sharpen,
          {
            i: LEVELS.length - 1,
            duration: 0.4,
            ease: `steps(${LEVELS.length - 6})`,
            onUpdate: paint,
          },
          "<",
        );
    },
    { reset: hideLine, kill: () => line.remove() },
  );
}

// 4x4 ordered dither (Bayer): the order in which the cells of each 4x4 tile light up.
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

function dither(img: HTMLImageElement): Reveal {
  const small = document.createElement("canvas");
  const buf = document.createElement("canvas");
  return canvasReveal(img, (draw, finish, fail) => {
    const { ctx, rect, canvas } = draw;
    buf.width = canvas.width;
    buf.height = canvas.height;
    const bctx = buf.getContext("2d");
    if (!bctx) {
      fail();
      return gsap.timeline();
    }
    const bdraw: Draw = { ...draw, ctx: bctx, canvas: buf };
    // Dither cells about as big as the mosaic's mid blocks, so it stays chunky.
    const cell = Math.max(4, Math.round(rect.w / 48));
    const cols = Math.ceil(rect.w / cell);
    const rowsN = Math.ceil(rect.h / cell);
    const state = { lit: 0, i: 1 };
    let lastKey = "";
    const paint = () => {
      const lit = Math.floor(state.lit);
      const i = Math.min(LEVELS.length - 1, Math.floor(state.i));
      const key = `${lit}:${i}`;
      if (key === lastKey) return;
      lastKey = key;
      try {
        bctx.clearRect(0, 0, buf.width, buf.height);
        drawMosaic(img, bdraw, small, LEVELS[i]);
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        if (lit >= 16) {
          ctx.drawImage(buf, 0, 0);
          return;
        }
        for (let y = 0; y < rowsN; y += 1) {
          for (let x = 0; x < cols; x += 1) {
            if (BAYER[(y % 4) * 4 + (x % 4)] >= lit) continue;
            const sx = Math.floor(rect.x + x * cell);
            const sy = Math.floor(rect.y + y * cell);
            ctx.drawImage(buf, sx, sy, cell, cell, sx, sy, cell, cell);
          }
        }
      } catch {
        fail();
      }
    };
    return gsap
      .timeline({ onComplete: finish })
      .to(state, { lit: 16, duration: 0.8, ease: "steps(16)", onUpdate: paint })
      .to(
        state,
        {
          i: LEVELS.length - 1,
          duration: 1.1,
          ease: `steps(${LEVELS.length - 2})`,
          onUpdate: paint,
        },
        0,
      );
  });
}

function blocks(img: HTMLImageElement): Reveal {
  const GRID = 14;
  return canvasReveal(img, ({ ctx, rect }, finish, fail) => {
    const cells = gsap.utils.shuffle(
      Array.from({ length: GRID * GRID }, (_, k) => k),
    );
    const sw = img.naturalWidth / GRID;
    const sh = img.naturalHeight / GRID;
    const dw = rect.w / GRID;
    const dh = rect.h / GRID;
    const state = { n: 0 };
    let drawn = 0;
    return gsap.to(state, {
      n: cells.length,
      duration: 1,
      ease: "steps(20)",
      onUpdate() {
        try {
          const upto = Math.floor(state.n);
          for (; drawn < upto; drawn += 1) {
            const k = cells[drawn];
            const x = k % GRID;
            const y = Math.floor(k / GRID);
            ctx.drawImage(
              img,
              x * sw,
              y * sh,
              sw,
              sh,
              Math.floor(rect.x + x * dw),
              Math.floor(rect.y + y * dh),
              Math.ceil(dw) + 1,
              Math.ceil(dh) + 1,
            );
          }
        } catch {
          fail();
        }
      },
      onComplete: finish,
    });
  });
}

function stripes(img: HTMLImageElement): Reveal {
  const COUNT = 14;
  return canvasReveal(img, ({ ctx, rect, canvas }, finish, fail) => {
    const sh = img.naturalHeight / COUNT;
    const dh = rect.h / COUNT;
    // Each strip starts a little after the one above it.
    const LAG = 0.35;
    const state = { t: 0 };
    return gsap.to(state, {
      t: 1,
      duration: 1.2,
      ease: "steps(24)",
      onUpdate() {
        try {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          for (let i = 0; i < COUNT; i += 1) {
            const start = (i / (COUNT - 1)) * LAG;
            const local = Math.min(
              1,
              Math.max(0, (state.t - start) / (1 - LAG)),
            );
            if (local <= 0) continue;
            // Ease out, snapped to whole 8 px jumps so it stays chunky.
            const eased = 1 - Math.pow(1 - local, 3);
            const from = i % 2 === 0 ? -1 : 1;
            const offset = Math.round((from * (1 - eased) * rect.w) / 8) * 8;
            ctx.drawImage(
              img,
              0,
              i * sh,
              img.naturalWidth,
              sh,
              rect.x + offset,
              Math.floor(rect.y + i * dh),
              rect.w,
              Math.ceil(dh) + 1,
            );
          }
        } catch {
          fail();
        }
      },
      onComplete: finish,
    });
  });
}

function rows(img: HTMLImageElement): Reveal {
  gsap.set(img, { clipPath: "inset(0% 0% 100% 0%)" });
  let tween: gsap.core.Tween | null = null;
  return {
    play() {
      tween?.kill();
      tween = gsap.to(img, {
        clipPath: "inset(0% 0% 0% 0%)",
        duration: 1.1,
        ease: "steps(12)",
      });
    },
    reset() {
      tween?.kill();
      gsap.set(img, { clipPath: "inset(0% 0% 100% 0%)" });
    },
    kill() {
      tween?.kill();
      gsap.set(img, { clearProps: "clipPath" });
    },
  };
}

function respawn(img: HTMLImageElement): Reveal {
  // Moves the wrapper, so the picture keeps its own flip.
  const box = img.parentElement ?? img;
  const hidden = {
    opacity: 0,
    y: 40,
    scaleY: 0.6,
    transformOrigin: "50% 100%",
  };
  gsap.set(img, { opacity: 0 });
  gsap.set(box, { y: 40, scaleY: 0.6, transformOrigin: "50% 100%" });
  let tl: gsap.core.Timeline | null = null;
  return {
    play() {
      tl?.kill();
      tl = gsap
        .timeline()
        .set(img, { opacity: 1 })
        .to(box, { y: -14, scaleY: 1.08, duration: 0.3, ease: "steps(3)" })
        .to(box, { y: 0, scaleY: 1, duration: 0.2, ease: "steps(2)" })
        .to(
          img,
          {
            opacity: 0.15,
            duration: 0.6,
            ease: "steps(1)",
            repeat: 5,
            yoyo: true,
          },
          0,
        )
        .set(img, { opacity: 1 });
    },
    reset() {
      tl?.kill();
      gsap.set(img, { opacity: 0 });
      gsap.set(box, { y: hidden.y, scaleY: hidden.scaleY });
    },
    kill() {
      tl?.kill();
      gsap.set(img, { clearProps: "opacity" });
      gsap.set(box, { clearProps: "transform" });
    },
  };
}

const MAKERS: Record<PixelKind, (img: HTMLImageElement) => Reveal> = {
  mosaic,
  blocks,
  rows,
  respawn,
  stripes,
  scan,
  dither,
};

/** One entrance, played and reset by the caller (Kuma's particles use it on arrival). */
export function makeReveal(
  img: HTMLImageElement,
  kind: PixelKind,
  opts?: { fromBlocks?: number },
): Reveal {
  img.loading = "eager";
  if (kind === "mosaic" && opts?.fromBlocks) {
    // Start the mosaic at the first level at least this many blocks across.
    const first = LEVELS.findIndex((n) => n >= (opts.fromBlocks ?? 0));
    return mosaic(img, first < 0 ? 0 : first);
  }
  return MAKERS[kind](img);
}

/** How many blocks across the arriving cloud of particles lands as. */
export const PARTICLE_LANDING_BLOCKS = 18;

/**
 * Gives each picture its entrance when its step comes into view, and plays it
 * again after scrolling back up past it. Returns a cleanup.
 */
export function pixelReveal(
  items: Array<{ img: HTMLImageElement; trigger: Element; kind: PixelKind }>,
): () => void {
  const done = items.map(({ img, trigger, kind }) => {
    // A lazy picture that is hidden may never start loading: load it now.
    img.loading = "eager";
    const reveal = MAKERS[kind](img);
    // Whatever happens, she is on screen a few seconds after her step shows up.
    let safety = 0;
    const st = ScrollTrigger.create({
      trigger,
      start: "top 70%",
      onEnter: () => {
        reveal.play();
        window.clearTimeout(safety);
        safety = window.setTimeout(() => {
          img.style.visibility = "";
          img.style.opacity = "";
          img.style.clipPath = "";
        }, 5000);
      },
      onLeaveBack: () => {
        window.clearTimeout(safety);
        reveal.reset();
      },
    });
    return () => {
      window.clearTimeout(safety);
      st.kill();
      reveal.kill();
    };
  });
  return () => done.forEach((fn) => fn());
}
