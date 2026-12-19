import gsap from "gsap";

// Ways the tech tags of a job card can come in. While Matías picks one, each
// card tries a different one (see STACK_EFFECTS in Experience).
export type StackEffect = "pop" | "drop" | "type" | "flash" | "blur";

const TAG_PROPS = "opacity,transform,filter,borderColor,backgroundColor,color,width";

/**
 * Brings in the tags (the children of stack) with the given effect. Hides
 * them right away and returns a paused timeline; restore gets the undo.
 */
export function stackReveal(
  stack: HTMLElement,
  effect: StackEffect,
  restore: Array<() => void>,
): gsap.core.Timeline {
  const tags = Array.from(stack.children).filter((el): el is HTMLElement => el instanceof HTMLElement);
  const lt = gsap.timeline({ paused: true });
  restore.push(() => gsap.set(tags, { clearProps: TAG_PROPS }));
  if (tags.length === 0) return lt;

  switch (effect) {
    case "pop":
      // Each tag pops in, one after another, with a small bounce.
      gsap.set(tags, { opacity: 0, scale: 0.6 });
      lt.to(tags, { opacity: 1, scale: 1, duration: 0.35, stagger: 0.08, ease: "back.out(2.4)" });
      break;
    case "drop":
      // The tags fall into place from above, one after another.
      gsap.set(tags, { opacity: 0, y: -18 });
      lt.to(tags, { opacity: 1, y: 0, duration: 0.45, stagger: 0.07, ease: "bounce.out" });
      break;
    case "blur":
      // The tags come into focus, left to right.
      gsap.set(tags, { opacity: 0, filter: "blur(8px)", x: -6 });
      lt.to(tags, { opacity: 1, filter: "blur(0px)", x: 0, duration: 0.5, stagger: 0.07, ease: "power2.out" });
      break;
    case "flash":
      // Each tag lights up in the accent colour as it appears, then settles,
      // like modules loading one by one.
      // Colours are read as real values, since a tween can't blend CSS variables.
      const root = getComputedStyle(document.documentElement);
      const accent = root.getPropertyValue("--accent").trim() || "#ffb547";
      const accentInk = root.getPropertyValue("--accent-ink").trim() || accent;
      gsap.set(tags, { opacity: 0 });
      tags.forEach((tag, i) => {
        const look = getComputedStyle(tag);
        const at = i * 0.12;
        lt.set(tag, { opacity: 1, borderColor: accent, color: accentInk }, at)
          .to(tag, { borderColor: look.borderColor, color: look.color, duration: 0.5, ease: "power2.out" }, at + 0.12)
          .set(tag, { clearProps: "borderColor,color" });
      });
      break;
    case "type": {
      // Each tag's box appears empty and its name types into it, one tag
      // after another. The box keeps its full width so nothing moves.
      const labels = tags.map((tag) => {
        const node = Array.from(tag.childNodes).find(
          (n): n is Text => n.nodeType === Node.TEXT_NODE && (n.textContent ?? "").trim() !== "",
        );
        return { tag, node, full: node?.textContent ?? "" };
      });
      gsap.set(tags, { opacity: 0 });
      restore.push(() => labels.forEach(({ node, full }) => node && (node.textContent = full)));
      labels.forEach(({ tag, node, full }) => {
        const counter = { n: 0 };
        lt.call(() => {
          tag.style.width = `${tag.offsetWidth}px`;
          if (node) node.textContent = "";
        })
          .set(tag, { opacity: 1 })
          .to(counter, {
            n: full.length,
            duration: Math.max(0.15, full.length * 0.035),
            ease: "none",
            onUpdate() {
              if (node) node.textContent = full.slice(0, Math.round(counter.n));
            },
          })
          .call(() => {
            if (node) node.textContent = full;
            tag.style.width = "";
          });
      });
      break;
    }
  }
  return lt;
}
