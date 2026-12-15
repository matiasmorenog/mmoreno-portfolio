import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/**
 * Pixel-art entrances for Kuma's pictures in the steps. Each step tries a
 * different one, so the owner can pick a favourite:
 * 0 "mosaic": a coarse mosaic that sharpens in jumps.
 * 1 "blocks": square blocks appear in random order until she is whole.
 * 2 "rows": the picture loads from the top down in chunky rows, like an old game.
 * 3 "respawn": she jumps up in steps and blinks like a character respawning.
 * "stripes": horizontal strips slide in from alternate sides and interlock.
 */
export type PixelKind = "mosaic" | "blocks" | "rows" | "respawn" | "stripes";

type Reveal = { play: () => void; reset: () => void; kill: () => void };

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

/** A canvas laid exactly over the picture, with its flip and shadow. */
function overlay(img: HTMLImageElement) {
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.position = "absolute";
  canvas.style.pointerEvents = "none";
  canvas.style.imageRendering = "pixelated";
  img.after(canvas);
  const fit = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = img.offsetWidth;
    const h = img.offsetHeight;
    canvas.style.left = `${img.offsetLeft}px`;
    canvas.style.top = `${img.offsetTop}px`;
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
    const style = getComputedStyle(img);
    canvas.style.transform = style.transform === "none" ? "" : style.transform;
    canvas.style.filter = style.filter === "none" ? "" : style.filter;
    canvas.width = Math.max(1, Math.round(w * dpr));
    canvas.height = Math.max(1, Math.round(h * dpr));
    const ctx = canvas.getContext("2d");
    if (ctx) ctx.imageSmoothingEnabled = false;
    return ctx;
  };
  return { canvas, fit };
}

function mosaic(img: HTMLImageElement): Reveal {
  const { canvas, fit } = overlay(img);
  const small = document.createElement("canvas");
  const levels = [5, 8, 12, 18, 26, 38, 56, 84, 128];
  let tween: gsap.core.Tween | null = null;
  const hide = () => {
    img.style.visibility = "hidden";
    canvas.style.display = "none";
  };
  hide();
  return {
    play() {
      tween?.kill();
      void loaded(img).then(() => {
        const ctx = fit();
        if (!ctx || img.naturalWidth === 0 || canvas.width < 2) {
          img.style.visibility = "";
          canvas.style.display = "none";
          return;
        }
        canvas.style.display = "block";
        const sctx = small.getContext("2d");
        const step = { i: -1 };
        let shown = -1;
        tween = gsap.to(step, {
          i: levels.length,
          duration: 1.1,
          ease: `steps(${levels.length + 1})`,
          onUpdate() {
            try {
              drawLevel();
            } catch {
              tween?.kill();
              img.style.visibility = "";
              canvas.style.display = "none";
            }
          },
          onComplete() {
            img.style.visibility = "";
            canvas.style.display = "none";
          },
        });
        function drawLevel() {
          if (!ctx) return;
          const i = Math.floor(step.i);
          if (i === shown || i < 0 || !sctx) return;
          shown = i;
          if (i >= levels.length) return;
          const n = levels[i];
          small.width = n;
          small.height = n;
          sctx.imageSmoothingEnabled = true;
          sctx.clearRect(0, 0, n, n);
          sctx.drawImage(img, 0, 0, n, n);
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          ctx.imageSmoothingEnabled = false;
          ctx.drawImage(small, 0, 0, n, n, 0, 0, canvas.width, canvas.height);
        }
      });
    },
    reset() {
      tween?.kill();
      hide();
    },
    kill() {
      tween?.kill();
      canvas.remove();
      img.style.visibility = "";
    },
  };
}

function blocks(img: HTMLImageElement): Reveal {
  const { canvas, fit } = overlay(img);
  const GRID = 14;
  let tween: gsap.core.Tween | null = null;
  const hide = () => {
    img.style.visibility = "hidden";
    canvas.style.display = "none";
  };
  hide();
  return {
    play() {
      tween?.kill();
      void loaded(img).then(() => {
        const ctx = fit();
        if (!ctx || img.naturalWidth === 0 || canvas.width < 2) {
          img.style.visibility = "";
          canvas.style.display = "none";
          return;
        }
        canvas.style.display = "block";
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        const cells = gsap.utils.shuffle(
          Array.from({ length: GRID * GRID }, (_, k) => k),
        );
        const sw = img.naturalWidth / GRID;
        const sh = img.naturalHeight / GRID;
        const dw = canvas.width / GRID;
        const dh = canvas.height / GRID;
        const state = { n: 0 };
        let drawn = 0;
        tween = gsap.to(state, {
          n: cells.length,
          duration: 1,
          ease: "steps(20)",
          onUpdate() {
            const upto = Math.floor(state.n);
            for (; drawn < upto; drawn += 1) {
              const k = cells[drawn];
              const x = k % GRID;
              const y = Math.floor(k / GRID);
              // Whole pixels, a hair larger, so no seams show between blocks.
              ctx.drawImage(
                img,
                x * sw,
                y * sh,
                sw,
                sh,
                Math.floor(x * dw),
                Math.floor(y * dh),
                Math.ceil(dw) + 1,
                Math.ceil(dh) + 1,
              );
            }
          },
          onComplete() {
            img.style.visibility = "";
            canvas.style.display = "none";
          },
        });
      });
    },
    reset() {
      tween?.kill();
      hide();
    },
    kill() {
      tween?.kill();
      canvas.remove();
      img.style.visibility = "";
    },
  };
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

function stripes(img: HTMLImageElement): Reveal {
  const { canvas, fit } = overlay(img);
  const COUNT = 14;
  let tween: gsap.core.Tween | null = null;
  const hide = () => {
    img.style.visibility = "hidden";
    canvas.style.display = "none";
  };
  hide();
  return {
    play() {
      tween?.kill();
      void loaded(img).then(() => {
        const ctx = fit();
        if (!ctx || img.naturalWidth === 0 || canvas.width < 2) {
          img.style.visibility = "";
          canvas.style.display = "none";
          return;
        }
        canvas.style.display = "block";
        const W = canvas.width;
        const H = canvas.height;
        const sh = img.naturalHeight / COUNT;
        const dh = H / COUNT;
        // Each strip starts a little after the one above it.
        const LAG = 0.35;
        const state = { t: 0 };
        tween = gsap.to(state, {
          t: 1,
          duration: 1.2,
          ease: "steps(24)",
          onUpdate() {
            try {
              drawStrips();
            } catch {
              tween?.kill();
              img.style.visibility = "";
              canvas.style.display = "none";
            }
          },
          onComplete() {
            img.style.visibility = "";
            canvas.style.display = "none";
          },
        });
        function drawStrips() {
          if (!ctx) return;
          ctx.clearRect(0, 0, W, H);
          for (let i = 0; i < COUNT; i += 1) {
            const start = (i / (COUNT - 1)) * LAG;
            const local = Math.min(
              1,
              Math.max(0, (state.t - start) / (1 - LAG)),
            );
            // Ease out, snapped to whole 8 px jumps so it stays chunky.
            const eased = 1 - Math.pow(1 - local, 3);
            const from = i % 2 === 0 ? -1 : 1;
            const offset = Math.round((from * (1 - eased) * W) / 8) * 8;
            if (local <= 0) continue;
            ctx.drawImage(
              img,
              0,
              i * sh,
              img.naturalWidth,
              sh,
              offset,
              Math.floor(i * dh),
              W,
              Math.ceil(dh) + 1,
            );
          }
        }
      });
    },
    reset() {
      tween?.kill();
      hide();
    },
    kill() {
      tween?.kill();
      canvas.remove();
      img.style.visibility = "";
    },
  };
}

const MAKERS: Record<PixelKind, (img: HTMLImageElement) => Reveal> = {
  mosaic,
  blocks,
  rows,
  respawn,
  stripes,
};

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
        }, 4500);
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
