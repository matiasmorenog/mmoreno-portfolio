import gsap from "gsap";

export type TiltOptions = {
  /** Max lean left/right, in degrees. */
  maxY?: number;
  /** Max lean up/down, in degrees. */
  maxX?: number;
  /** Size while the mouse is over it. 1 leaves scale alone. */
  scale?: number;
  /** Lift on hover, in px (negative goes up). */
  lift?: number;
  /** Children that slide with the mouse for a sense of depth: [selector, px]. */
  layers?: Array<[string, number]>;
};

/** True when the device has a real mouse and motion is allowed. */
export function canHoverTilt(): boolean {
  return (
    window.matchMedia("(hover: hover) and (pointer: fine)").matches &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

/**
 * 3D tilt toward the mouse. Sets --gx/--gy (mouse position in %) and
 * data-hover on the element so CSS can draw a light that follows it.
 * Returns a cleanup.
 */
export function attachTilt(el: HTMLElement, opts: TiltOptions = {}): () => void {
  const { maxY = 12, maxX = 9, scale = 1.05, lift = 0, layers = [] } = opts;
  gsap.set(el, { transformPerspective: 1000, transformOrigin: "50% 50%" });
  const tween = { duration: 0.5, ease: "power3.out" };
  const rotX = gsap.quickTo(el, "rotationX", tween);
  const rotY = gsap.quickTo(el, "rotationY", tween);
  // Skip scale / y when not used, so a scroll tween on the same element keeps them.
  const size = scale !== 1 ? gsap.quickTo(el, "scale", tween) : null;
  const up = lift !== 0 ? gsap.quickTo(el, "y", tween) : null;
  const movers = layers.flatMap(([selector, px]) =>
    Array.from(el.querySelectorAll<HTMLElement>(selector)).map((node) => ({
      px,
      x: gsap.quickTo(node, "x", tween),
      y: gsap.quickTo(node, "y", tween),
    })),
  );

  const move = (event: PointerEvent) => {
    const rect = el.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width - 0.5;
    const py = (event.clientY - rect.top) / rect.height - 0.5;
    rotY(px * maxY);
    rotX(-py * maxX);
    size?.(scale);
    up?.(lift);
    movers.forEach((m) => {
      m.x(px * m.px);
      m.y(py * m.px);
    });
    el.style.setProperty("--gx", `${(px + 0.5) * 100}%`);
    el.style.setProperty("--gy", `${(py + 0.5) * 100}%`);
    el.dataset.hover = "true";
  };
  const leave = () => {
    rotX(0);
    rotY(0);
    size?.(1);
    up?.(0);
    movers.forEach((m) => {
      m.x(0);
      m.y(0);
    });
    delete el.dataset.hover;
  };

  el.addEventListener("pointermove", move);
  el.addEventListener("pointerleave", leave);
  return () => {
    el.removeEventListener("pointermove", move);
    el.removeEventListener("pointerleave", leave);
    delete el.dataset.hover;
    gsap.set(el, { rotationX: 0, rotationY: 0, ...(size ? { scale: 1 } : {}), ...(up ? { y: 0 } : {}) });
    layers.forEach(([selector]) =>
      el.querySelectorAll<HTMLElement>(selector).forEach((node) => gsap.set(node, { clearProps: "transform" })),
    );
  };
}
