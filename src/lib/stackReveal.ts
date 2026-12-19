import gsap from "gsap";

// How the tech tags of a job card come in: a motion, with or without the glow
// (each tag lights up in the accent colour as it appears, then settles, like
// modules loading one by one). While Matías picks, each card tries a
// different one (see STACK_EFFECTS in Experience).
export type StackMotion = "pop" | "drop" | "blur" | "none";
export type StackEffect = { motion: StackMotion; glow: boolean };

const TAG_PROPS = "opacity,transform,filter,borderColor,color";
const STAGGER: Record<StackMotion, number> = { pop: 0.08, drop: 0.07, blur: 0.07, none: 0.12 };

/**
 * Brings in the tags (the children of stack) with the given effect. Hides
 * them right away and returns a paused timeline; restore gets the undo.
 */
export function stackReveal(
  stack: HTMLElement,
  { motion, glow }: StackEffect,
  restore: Array<() => void>,
): gsap.core.Timeline {
  const tags = Array.from(stack.children).filter((el): el is HTMLElement => el instanceof HTMLElement);
  const lt = gsap.timeline({ paused: true });
  restore.push(() => gsap.set(tags, { clearProps: TAG_PROPS }));
  if (tags.length === 0) return lt;

  // Colours are read as real values, since a tween can't blend CSS variables.
  const root = getComputedStyle(document.documentElement);
  const accent = root.getPropertyValue("--accent").trim() || "#ffb547";
  const accentInk = root.getPropertyValue("--accent-ink").trim() || accent;
  const looks = tags.map((tag) => {
    const look = getComputedStyle(tag);
    return { borderColor: look.borderColor, color: look.color };
  });

  switch (motion) {
    case "pop":
      gsap.set(tags, { opacity: 0, scale: 0.6 });
      break;
    case "drop":
      gsap.set(tags, { opacity: 0, y: -18 });
      break;
    case "blur":
      gsap.set(tags, { opacity: 0, filter: "blur(8px)", x: -6 });
      break;
    case "none":
      gsap.set(tags, { opacity: 0 });
      break;
  }

  tags.forEach((tag, i) => {
    const at = i * STAGGER[motion];
    switch (motion) {
      // Each tag pops in with a small bounce.
      case "pop":
        lt.to(tag, { opacity: 1, scale: 1, duration: 0.35, ease: "back.out(2.4)" }, at);
        break;
      // The tag falls into place from above.
      case "drop":
        lt.to(tag, { opacity: 1, y: 0, duration: 0.45, ease: "bounce.out" }, at);
        break;
      // The tag comes into focus, left to right.
      case "blur":
        lt.to(tag, { opacity: 1, filter: "blur(0px)", x: 0, duration: 0.5, ease: "power2.out" }, at);
        break;
      case "none":
        lt.set(tag, { opacity: 1 }, at);
        break;
    }
    if (glow) {
      lt.set(tag, { borderColor: accent, color: accentInk }, at).to(
        tag,
        { ...looks[i], duration: 0.5, ease: "power2.out" },
        at + 0.12,
      );
    }
  });
  if (glow) lt.set(tags, { clearProps: "borderColor,color" });
  return lt;
}
