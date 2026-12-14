// Typing reveal for titles and labels: the text types itself left to right
// behind a small caret, the way the name and the terminals do. The part not
// typed yet stays in place but invisible, so the line never jumps.
// (It used to be a glyph "decode"; the function names stay so callers don't change.)

type ScrambleOptions = {
  duration?: number; // ms for the whole text
  delay?: number; // ms before starting
  caret?: boolean; // show a caret while typing (default true)
  hold?: number; // ms the caret stays after the last letter (default 250)
};

const running = new WeakMap<HTMLElement, number>();

function restore(el: HTMLElement) {
  if (el.dataset.texto !== undefined) el.textContent = el.dataset.texto;
}

export function scramble(el: HTMLElement, { duration = 700, delay = 0, caret = true, hold = 250 }: ScrambleOptions = {}) {
  const prev = running.get(el);
  if (prev) cancelAnimationFrame(prev);
  restore(el);
  const finalText = el.dataset.texto ?? el.textContent ?? "";
  el.dataset.texto = finalText;
  const chars = Array.from(finalText);

  const sr = document.createElement("span");
  sr.className = "sr-only";
  sr.textContent = finalText;
  const shown = document.createElement("span");
  shown.setAttribute("aria-hidden", "true");
  const cursor = document.createElement("span");
  cursor.setAttribute("aria-hidden", "true");
  cursor.style.cssText =
    "display:inline-block;width:0.5em;height:0.9em;margin-left:1px;vertical-align:-0.08em;background:var(--accent);visibility:hidden";
  const rest = document.createElement("span");
  rest.setAttribute("aria-hidden", "true");
  rest.style.visibility = "hidden";
  rest.textContent = finalText;
  el.textContent = "";
  el.append(sr, shown, cursor, rest);

  let start = 0;
  const tick = (now: number) => {
    if (!start) start = now + delay;
    const t = Math.min(1, Math.max(0, (now - start) / duration));
    if (now >= start && caret) cursor.style.visibility = "visible";
    const n = Math.round(t * chars.length);
    shown.textContent = chars.slice(0, n).join("");
    rest.textContent = chars.slice(n).join("");
    if (t < 1) running.set(el, requestAnimationFrame(tick));
    else {
      running.delete(el);
      // Let the caret sit for a beat, then leave plain text.
      window.setTimeout(() => {
        if (!running.has(el)) restore(el);
      }, caret ? hold : 0);
    }
  };

  running.set(el, requestAnimationFrame(tick));
}

export function resetScramble(el: HTMLElement) {
  const prev = running.get(el);
  if (prev) cancelAnimationFrame(prev);
  running.delete(el);
  restore(el);
}

/**
 * Types a title split into word spans as one continuous line: each word starts
 * when the one before ends, and only the last word keeps the caret a moment.
 */
export function typeWords(words: ArrayLike<HTMLElement>, { msPerChar = 45, delay = 0 } = {}) {
  let at = delay;
  const list = Array.from(words);
  list.forEach((w, i) => {
    const text = w.dataset.texto ?? w.textContent ?? "";
    const duration = Math.max(120, Array.from(text).length * msPerChar);
    scramble(w, { duration, delay: at, hold: i === list.length - 1 ? 400 : 0 });
    at += duration + 40;
  });
}
