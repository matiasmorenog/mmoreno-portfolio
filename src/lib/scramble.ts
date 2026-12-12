// "Decode" effect: each character cycles through code-like glyphs and
// settles on its real letter, left to right. Used for titles and labels.
const GLYPHS = "01<>/{}[]#_=+*;:$%&";

type ScrambleOptions = {
  duration?: number; // ms for the whole word
  delay?: number; // ms before starting
};

const running = new WeakMap<HTMLElement, number>();

export function scramble(el: HTMLElement, { duration = 700, delay = 0 }: ScrambleOptions = {}) {
  const finalText = el.dataset.texto ?? el.textContent ?? "";
  el.dataset.texto = finalText;
  const prev = running.get(el);
  if (prev) cancelAnimationFrame(prev);

  const chars = Array.from(finalText);
  let start = 0;
  // Lock the box while glyphs cycle so the line doesn't jump.
  const lockedWidth = el.offsetWidth;
  if (lockedWidth) {
    el.style.width = `${lockedWidth}px`;
    el.style.whiteSpace = "nowrap";
    el.style.overflow = "hidden";
  }
  const unlock = () => {
    el.style.width = "";
    el.style.whiteSpace = "";
    el.style.overflow = "";
  };

  const tick = (now: number) => {
    if (!start) start = now + delay;
    const t = Math.min(1, Math.max(0, (now - start) / duration));
    const settled = Math.floor(t * chars.length);
    let out = "";
    for (let i = 0; i < chars.length; i += 1) {
      const c = chars[i];
      if (i < settled || c === " ") out += c;
      else out += GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
    }
    el.textContent = out;
    if (t < 1) running.set(el, requestAnimationFrame(tick));
    else {
      el.textContent = finalText;
      unlock();
      running.delete(el);
    }
  };

  running.set(el, requestAnimationFrame(tick));
}

export function resetScramble(el: HTMLElement) {
  const prev = running.get(el);
  if (prev) cancelAnimationFrame(prev);
  running.delete(el);
  if (el.dataset.texto) el.textContent = el.dataset.texto;
  el.style.width = "";
  el.style.whiteSpace = "";
  el.style.overflow = "";
}
