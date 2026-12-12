// Small bridge between the intro loader and the hero, so the hero's typing
// starts the moment the curtain lifts (or right away when the intro is skipped).
export const INTRO_EVENT = "portfolio:intro-done";
export const INTRO_SEEN_KEY = "portfolio-intro-seen";

declare global {
  interface Window {
    __introDone?: boolean;
  }
}

export function markIntroDone() {
  window.__introDone = true;
  window.dispatchEvent(new Event(INTRO_EVENT));
}

export function onIntroDone(cb: () => void) {
  if (window.__introDone) {
    cb();
    return () => {};
  }
  const handler = () => cb();
  window.addEventListener(INTRO_EVENT, handler, { once: true });
  return () => window.removeEventListener(INTRO_EVENT, handler);
}
