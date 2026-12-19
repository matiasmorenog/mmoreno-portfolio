import type { ReactNode } from "react";
import gsap from "gsap";
import type { UiCopy } from "@/content/site";

type ProcessCopy = UiCopy["process"];
type Step = ProcessCopy["steps"][number];
type Term = ProcessCopy["terminal"];

/** Wraps the first match of phrase in a highlighter mark. */
export function withHighlight(text: string, phrase?: string): ReactNode {
  const at = phrase ? text.indexOf(phrase) : -1;
  if (!phrase || at < 0) return text;
  return (
    <>
      {text.slice(0, at)}
      <mark className="resaltado">{phrase}</mark>
      {text.slice(at + phrase.length)}
    </>
  );
}

/** One small terminal window: title bar with three dots, mono body. */
export function TerminalWindow({
  title,
  children,
  scanlines = false,
}: {
  title: string;
  children: ReactNode;
  /** Faint horizontal lines, like an old monitor (same as the transition terminal). */
  scanlines?: boolean;
}) {
  return (
    <div
      data-window
      className="relative overflow-hidden rounded-[12px] border border-[var(--border)] bg-[var(--wine)] shadow-[0_24px_60px_-28px_rgba(0,0,0,0.65)]"
    >
      <div data-bar className="flex items-center gap-2 border-b border-[var(--border)] bg-[var(--surface)] px-4 py-2.5">
        <span data-dot aria-hidden className="h-2.5 w-2.5 rounded-full bg-[var(--accent)]" />
        <span data-dot aria-hidden className="h-2.5 w-2.5 rounded-full bg-[var(--accent-ink)]" />
        <span data-dot aria-hidden className="h-2.5 w-2.5 rounded-full bg-[var(--text-4)]" />
        <span data-wtitle className="ml-3 truncate font-mono text-[12px] text-[var(--text-3)] sm:text-[13px]">
          {title}
        </span>
      </div>
      <div data-body className="px-4 py-5 font-mono text-[14px] leading-relaxed sm:px-6 sm:py-6 sm:text-[15px] xl:px-8 xl:py-7 xl:text-[16px]">
        {children}
      </div>
      {scanlines ? (
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 z-[1] opacity-[0.07]"
          style={{ background: "repeating-linear-gradient(to bottom, #fff 0 1px, transparent 1px 3px)" }}
        />
      ) : null}
      {/* Soft light that follows the mouse while the window tilts. */}
      <span
        data-glare
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300"
        style={{
          background:
            "radial-gradient(420px circle at var(--gx, 50%) var(--gy, 50%), rgba(255, 181, 71, 0.10), transparent 60%)",
        }}
      />
      {/* Border that lights up in amber where the mouse is. */}
      <span
        data-glare
        aria-hidden
        className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 transition-opacity duration-300"
        style={{
          padding: "1.5px",
          background: "radial-gradient(260px circle at var(--gx, 50%) var(--gy, 50%), var(--accent), transparent 70%)",
          WebkitMask: "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)",
          WebkitMaskComposite: "xor",
          maskComposite: "exclude",
        }}
      />
    </div>
  );
}

/**
 * 3D tilt on hover: each [data-term] leans toward the mouse and a soft light
 * follows it. Only with a real mouse; the caller skips it for reduced motion.
 */
/** Off: the tilt read as unprofessional. Flip to true to bring it back. */
const TILT_ON_HOVER = false;
// The step title types itself letter by letter when true, so it appears
// differently from the description (which the scanner line reveals);
// false gives it the same scanner wipe as the description.
const TYPE_STEP_TITLE = true;
// Above each step title: "side" shows whose part it is (Tu parte, Mi parte, Juntos);
// "command" brings back the typed line ("matías › te armo una propuesta").
const STEP_LEAD: "side" | "command" = "side";
// How fast the text inside the step terminals appears (typing, wipes, checks).
// 1 is the original pace; higher is faster.
const TERMINAL_TEXT_SPEED = 1.6;

export function tiltTerminals(root: HTMLElement): () => void {
  if (!TILT_ON_HOVER) return () => {};
  // Touch screens: no tilt at all (the automatic sway was removed on request).
  if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return () => {};
  const terms = gsap.utils.toArray<HTMLElement>("[data-term]", root);
  const cleanups = terms.map((term) => {
    const glares = term.querySelectorAll<HTMLElement>("[data-glare]");
    const win = term.querySelector<HTMLElement>("[data-window]");
    gsap.set(term, { transformPerspective: 900, transformOrigin: "50% 50%" });
    const rotX = gsap.quickTo(term, "rotationX", { duration: 0.5, ease: "power3.out" });
    const rotY = gsap.quickTo(term, "rotationY", { duration: 0.5, ease: "power3.out" });
    const lift = gsap.quickTo(term, "scale", { duration: 0.5, ease: "power3.out" });

    const move = (event: PointerEvent) => {
      const rect = term.getBoundingClientRect();
      const px = (event.clientX - rect.left) / rect.width - 0.5;
      const py = (event.clientY - rect.top) / rect.height - 0.5;
      rotY(px * 12);
      rotX(-py * 9);
      lift(1.05);
      if (win) {
        win.style.setProperty("--gx", `${(px + 0.5) * 100}%`);
        win.style.setProperty("--gy", `${(py + 0.5) * 100}%`);
      }
      glares.forEach((glare) => {
        glare.style.opacity = "1";
      });
    };
    const leave = () => {
      rotX(0);
      rotY(0);
      lift(1);
      glares.forEach((glare) => {
        glare.style.opacity = "0";
      });
    };

    term.addEventListener("pointermove", move);
    term.addEventListener("pointerleave", leave);
    return () => {
      term.removeEventListener("pointermove", move);
      term.removeEventListener("pointerleave", leave);
      gsap.set(term, { clearProps: "transform" });
    };
  });
  return () => cleanups.forEach((fn) => fn());
}

/** The mini terminal for one step of "Cómo trabajo". Wrap it in an element with data-term. */
export function StepTerminal({ step, index, term }: { step: Step; index: number; term: Term }) {
  const line = term.steps[index];
  const num = String(index + 1).padStart(2, "0");
  return (
    <TerminalWindow title={`${term.windowTitle} · ${num}`}>
      {STEP_LEAD === "side" ? (
        /* A short tag says whose part this step is: yours, mine or both. */
        <p
          data-wipe
          className="relative inline-flex items-center gap-2 text-[12px] uppercase tracking-[0.16em] text-[var(--accent-ink)] sm:text-[13px]"
        >
          <span aria-hidden className="block h-1.5 w-1.5 bg-[var(--accent)]" />
          {step.side}
        </p>
      ) : (
        /* Who leads the step speaks the line, in plain words a client reads at a glance. */
        <p className="text-[var(--text)]">
          <span className="text-[var(--accent-ink)]">{line?.user ?? step.side.toLowerCase()}</span>
          <span aria-hidden className="text-[var(--accent)]">
            {" › "}
          </span>
          <span data-type data-speed="0.03">
            {line?.cmd}
          </span>
        </p>
      )}
      <h3
        {...(TYPE_STEP_TITLE ? { "data-type": "", "data-speed": "0.045" } : { "data-wipe": "" })}
        className="relative mt-3 font-display text-[clamp(28px,3.2vw,42px)] font-bold leading-[1.1] tracking-[-0.02em] text-[var(--text)]"
      >
        {step.title}
      </h3>
      <p
        data-wipe-lines
        className="relative mt-3 max-w-[60ch] font-sans text-[16px] leading-relaxed xl:text-[18px] text-[var(--text-2)]"
      >
        {step.body}
      </p>
      <ul className="mt-3 space-y-1">
        {line?.checks.map((check) => (
          <li key={check} data-check className="text-[var(--text-3)]">
            <span data-tick aria-hidden className="inline-block w-[1.2em] text-[var(--accent-ink)]">
              ✓
            </span>
            <span data-check-text className="inline-block">
              {check}
            </span>
          </li>
        ))}
      </ul>
    </TerminalWindow>
  );
}

/** The closing "en producción" terminal. Wrap it in an element with data-term. */
export function DoneTerminal({ term }: { term: Term }) {
  return (
    <TerminalWindow title={term.windowTitle}>
      <p className="text-[var(--text)]">
        <span aria-hidden className="text-[var(--accent)]">
          ${" "}
        </span>
        <span data-tick className="text-[var(--accent-ink)]">
          ●{" "}
        </span>
        <span data-type data-speed="0.035">
          {term.done}
        </span>
        <span
          aria-hidden
          data-final-caret
          className="caret ml-1 inline-block h-[1.05em] w-[0.55em] translate-y-[3px] bg-[var(--accent)]"
        />
      </p>
    </TerminalWindow>
  );
}

/**
 * A paragraph is not typed: a thin accent line sweeps across it and leaves the
 * text behind, like a scanner. Returns a paused timeline; restore gets the undo.
 * The element must be position: relative.
 */
export function wipeReveal(el: HTMLElement, restore: Array<() => void>): gsap.core.Timeline {
  const scan = document.createElement("span");
  scan.setAttribute("aria-hidden", "true");
  scan.className = "pointer-events-none absolute -top-1 -bottom-1 left-0 w-[2px] bg-[var(--accent)]";
  scan.style.boxShadow = "0 0 14px 2px var(--accent)";
  scan.style.opacity = "0";
  el.append(scan);
  gsap.set(el, { clipPath: "inset(-6px 100% -6px 0)" });
  restore.push(() => {
    scan.remove();
    gsap.set(el, { clearProps: "clipPath" });
  });
  const lt = gsap.timeline({ paused: true });
  lt.set(scan, { opacity: 1, left: 0 })
    .to(el, { clipPath: "inset(-6px 0% -6px 0)", duration: 0.6, ease: "power2.inOut" }, 0)
    .to(scan, { left: "100%", duration: 0.6, ease: "power2.inOut" }, 0)
    .to(scan, { opacity: 0, duration: 0.2 });
  return lt;
}

/**
 * Like wipeReveal, but the scanner line sweeps the paragraph one line at a
 * time, top to bottom. The paragraph stays hidden until the returned function
 * is called; that splits it into its lines as they are laid out right then
 * and returns the running timeline. Once done, the paragraph gets its
 * original markup back, so it wraps normally again on resize.
 */
export function lineWipeReveal(el: HTMLElement, restore: Array<() => void>): () => gsap.core.Timeline {
  const html = el.innerHTML;
  const hide = "inset(-6px 100% -6px 0)";
  gsap.set(el, { clipPath: hide });
  restore.push(() => {
    el.innerHTML = html;
    gsap.set(el, { clearProps: "clipPath" });
  });
  return () => {
    const lt = gsap.timeline({ paused: true });
    // Only plain text is split; anything with markup is wiped whole.
    if (el.children.length > 0) {
      gsap.set(el, { clearProps: "clipPath" });
      return wipeReveal(el, restore);
    }
    const text = el.textContent ?? "";
    const words = text.split(/\s+/).filter(Boolean);
    el.textContent = "";
    const spans = words.map((word, i) => {
      const span = document.createElement("span");
      span.textContent = word;
      el.append(span);
      if (i < words.length - 1) el.append(" ");
      return span;
    });
    // Group the words by the line they sit on.
    const rows: string[][] = [];
    let top = Number.NaN;
    spans.forEach((span) => {
      if (span.offsetTop !== top) {
        top = span.offsetTop;
        rows.push([]);
      }
      rows[rows.length - 1].push(span.textContent ?? "");
    });
    el.textContent = "";
    const sr = document.createElement("span");
    sr.className = "sr-only";
    sr.textContent = text;
    el.append(sr);
    gsap.set(el, { clearProps: "clipPath" });
    rows.forEach((row, i) => {
      const line = document.createElement("span");
      line.setAttribute("aria-hidden", "true");
      line.className = "relative block w-fit";
      line.textContent = row.join(" ");
      el.append(line);
      lt.add(wipeReveal(line, []).play(), i === 0 ? 0 : ">-0.25");
    });
    lt.call(() => {
      el.innerHTML = html;
    });
    return lt;
  };
}

const SPIN = ["⠋", "⠙", "⠹", "⠸", "⠼", "⠴"];

/**
 * A list item runs like a test: a spinner on its [data-tick] turns into the
 * mark and its [data-check-text] slides in. Returns a paused timeline.
 */
export function checkReveal(el: HTMLElement, restore: Array<() => void>): gsap.core.Timeline {
  const tick = el.querySelector<HTMLElement>("[data-tick]");
  const text = el.querySelector<HTMLElement>("[data-check-text]");
  const mark = tick?.textContent ?? "✓";
  gsap.set(el, { opacity: 0 });
  if (text) gsap.set(text, { opacity: 0, x: -8 });
  restore.push(() => {
    if (tick) {
      tick.textContent = mark;
      tick.style.color = "";
    }
    gsap.set([el, tick, text], { clearProps: "opacity,transform" });
  });
  const lt = gsap.timeline({ paused: true });
  const spin = { f: 0 };
  lt.set(el, { opacity: 1 });
  if (tick) {
    lt.call(() => {
      tick.style.color = "var(--text-4)";
    })
      .set(tick, { opacity: 1 })
      .to(spin, {
        f: SPIN.length * 2 - 1,
        duration: 0.28,
        ease: "none",
        onUpdate() {
          tick.textContent = SPIN[Math.round(spin.f) % SPIN.length];
        },
      });
    lt.call(() => {
      tick.textContent = mark;
      tick.style.color = "";
    }).fromTo(tick, { scale: 1.6 }, { scale: 1, duration: 0.25, ease: "back.out(3)" });
  }
  if (text) lt.to(text, { opacity: 1, x: 0, duration: 0.25, ease: "power2.out" }, "<");
  return lt;
}

/**
 * Types a plain-text element out with a caret. It keeps its full size from
 * the start, and screen readers get the whole text. Returns a paused timeline.
 */
export function typeReveal(el: HTMLElement, speed: number, restore: Array<() => void>): gsap.core.Timeline {
  const full = el.textContent ?? "";
  const html = el.innerHTML;
  el.textContent = "";
  const sr = document.createElement("span");
  sr.className = "sr-only";
  sr.textContent = full;
  const shown = document.createElement("span");
  shown.setAttribute("aria-hidden", "true");
  const caret = document.createElement("span");
  caret.setAttribute("aria-hidden", "true");
  caret.className = "ml-[1px] inline-block h-[1em] w-[0.5em] translate-y-[2px] bg-[var(--accent)] align-baseline";
  caret.style.visibility = "hidden";
  const rest = document.createElement("span");
  rest.setAttribute("aria-hidden", "true");
  rest.style.visibility = "hidden";
  rest.textContent = full;
  el.append(sr, shown, caret, rest);
  restore.push(() => {
    el.innerHTML = html;
  });
  const counter = { n: 0 };
  const lt = gsap.timeline({ paused: true });
  lt.set(caret, { visibility: "visible" })
    .to(counter, {
      n: full.length,
      duration: Math.min(1.2, Math.max(0.25, full.length * speed)),
      ease: "none",
      onUpdate() {
        const i = Math.round(counter.n);
        shown.textContent = full.slice(0, i);
        rest.textContent = full.slice(i);
      },
    })
    .set(caret, { visibility: "hidden" }, "+=0.08");
  return lt;
}

/**
 * Animates every [data-term] inside root: the window pops in, the dots light
 * up, the body unrolls and each [data-type] line types itself in order.
 * Call inside a prefers-reduced-motion: no-preference matchMedia; returns a
 * cleanup that puts the full text back.
 */
export function animateTerminals(root: HTMLElement): () => void {
  const terms = gsap.utils.toArray<HTMLElement>("[data-term]", root);
  const restore: Array<() => void> = [];
  // One check per terminal; each returns true once it has nothing left to start.
  const checks: Array<() => boolean> = [];

  terms.forEach((term) => {
    const win = term.querySelector<HTMLElement>("[data-window]");
    const bar = term.querySelector<HTMLElement>("[data-bar]");
    const body = term.querySelector<HTMLElement>("[data-body]");
    const dots = term.querySelectorAll<HTMLElement>("[data-dot]");
    const wtitle = term.querySelector<HTMLElement>("[data-wtitle]");
    const ticks = term.querySelectorAll<HTMLElement>("[data-tick]");
    const finalCaret = term.querySelector<HTMLElement>("[data-final-caret]");
    const lines = gsap.utils.toArray<HTMLElement>("[data-type]", term);
    const items = gsap.utils.toArray<HTMLElement>("[data-type], [data-wipe], [data-wipe-lines], [data-check]", term);
    if (!win || !bar || !body) return;

    // Each typed line keeps its full size from the start (the part not
    // typed yet is invisible), so nothing jumps while it types.
    // Screen readers get the whole line at once.
    const typers = lines.map((el) => {
      const full = el.textContent ?? "";
      // Lines with a highlighter mark get their markup back once typed.
      const html = el.innerHTML;
      const hasMark = el.querySelector(".resaltado") !== null;
      const speed = Number(el.dataset.speed ?? "0.025");
      el.textContent = "";
      const sr = document.createElement("span");
      sr.className = "sr-only";
      sr.textContent = full;
      const shown = document.createElement("span");
      shown.setAttribute("aria-hidden", "true");
      const caret = document.createElement("span");
      caret.setAttribute("aria-hidden", "true");
      caret.className = "ml-[1px] inline-block h-[1em] w-[0.5em] translate-y-[2px] bg-[var(--accent)] align-baseline";
      caret.style.visibility = "hidden";
      const rest = document.createElement("span");
      rest.setAttribute("aria-hidden", "true");
      rest.style.visibility = "hidden";
      rest.textContent = full;
      el.append(sr, shown, caret, rest);
      restore.push(() => {
        el.innerHTML = html;
      });
      return { el, html, hasMark, full, speed, shown, caret, rest };
    });

    gsap.set(win, {
      opacity: 0,
      y: 28,
      scale: 0.96,
      transformOrigin: "50% 0%",
    });
    gsap.set(body, { clipPath: "inset(0 0 100% 0)" });
    gsap.set(dots, { scale: 0 });
    gsap.set(wtitle, { opacity: 0, x: -6 });
    gsap.set(ticks, { opacity: 0 });
    if (finalCaret) gsap.set(finalCaret, { opacity: 0 });

    // The window opens once its top is well inside the screen. Each line then
    // types only when it is on screen and the line before it has finished, so
    // nothing gets typed out of sight on a tall terminal or a phone.
    const typeTls = typers.map(({ el, html, hasMark, full, speed, shown, caret, rest }) => {
      const lt = gsap.timeline({ paused: true });
      const counter = { n: 0 };
      const tick = shown.parentElement?.previousElementSibling;
      if (tick instanceof HTMLElement && tick.hasAttribute("data-tick")) {
        lt.to(tick, { opacity: 1, duration: 0.15 });
      }
      lt.set(caret, { visibility: "visible" }).to(counter, {
        n: full.length,
        duration: Math.min(1.6, Math.max(0.3, full.length * speed)),
        ease: "none",
        onUpdate() {
          const i = Math.round(counter.n);
          shown.textContent = full.slice(0, i);
          rest.textContent = full.slice(i);
        },
      });
      lt.set(caret, { visibility: "hidden" }, "+=0.08");
      if (hasMark) {
        // The highlighter sweeps across the marked words, left to right.
        lt.call(() => {
          el.innerHTML = html;
          el.querySelectorAll<HTMLElement>(".resaltado").forEach((mark) => {
            gsap.fromTo(
              mark,
              { backgroundSize: "0% 100%" },
              { backgroundSize: "100% 100%", duration: 0.6, ease: "power2.out" },
            );
          });
        });
      }
      return lt;
    });

    // A paragraph wiped line by line is split into its lines only when its
    // turn comes, so the lines match the fonts and width it really has then.
    const lineTls: Array<gsap.core.Timeline | (() => gsap.core.Timeline)> = items.map((el) => {
      if (el.hasAttribute("data-wipe-lines")) return lineWipeReveal(el, restore);
      if (el.hasAttribute("data-wipe")) return wipeReveal(el, restore);
      if (el.hasAttribute("data-check")) return checkReveal(el, restore);
      return typeTls[typers.findIndex((t) => t.el === el)];
    });

    const seen = items.map(() => false);
    let introDone = false;
    let busy = false;
    let next = 0;
    const playNext = () => {
      if (!introDone || busy) return;
      if (next >= lineTls.length) {
        if (finalCaret) gsap.to(finalCaret, { opacity: 1, duration: 0.2 });
        // Lets the page react when this terminal has finished typing.
        term.dispatchEvent(new CustomEvent("terminal:done", { bubbles: true }));
        next += 1; // only once
        return;
      }
      if (!seen[next]) return;
      busy = true;
      const entry = lineTls[next];
      const lt = typeof entry === "function" ? entry() : entry;
      lt.eventCallback("onComplete", () => {
        busy = false;
        next += 1;
        playNext();
      });
      lt.timeScale(TERMINAL_TEXT_SPEED).play();
    };

    // Lines and windows start from where they really are on screen right
    // now (measured on every scroll), not from scroll positions measured at
    // load: those go stale while images and fonts load above, and a quick
    // scroll right after loading then ran the terminals before they were in
    // view, so they showed up already open and typed. (IntersectionObserver
    // won't do here: it counts a line hidden by its own reveal clip as off
    // screen, so the lines never started.)
    const tl = gsap.timeline({
      paused: true,
      onComplete: () => {
        introDone = true;
        playNext();
      },
    });
    let opened = false;
    checks.push(() => {
      const vh = window.innerHeight;
      if (!opened) {
        // A bit late on purpose: the window opens once its top is past 60%
        // of the screen, so it opens where it can be seen.
        const r = term.getBoundingClientRect();
        if (r.top <= vh * 0.6 && r.bottom > 0) {
          opened = true;
          tl.play();
        }
      }
      let found = false;
      items.forEach((el, i) => {
        if (seen[i]) return;
        // A line runs once it is whole on screen, above the bottom 8%
        // (a line taller than that runs once its top is in view).
        const r = el.getBoundingClientRect();
        const whole = r.bottom <= vh * 0.92 && r.top >= 0;
        const tall = r.height > vh * 0.8 && r.top < vh * 0.2 && r.bottom > 0;
        if (whole || tall) {
          seen[i] = true;
          found = true;
        }
      });
      if (found) playNext();
      return opened && seen.every(Boolean);
    });

    // The window pops in, the dots light up, then the body unrolls.
    tl.to(win, {
      opacity: 1,
      y: 0,
      scale: 1,
      duration: 0.5,
      ease: "back.out(1.6)",
    })
      .to(dots, { scale: 1, duration: 0.25, stagger: 0.06, ease: "back.out(3)" }, "-=0.2")
      .to(wtitle, { opacity: 1, x: 0, duration: 0.3, ease: "power2.out" }, "<")
      .to(body, { clipPath: "inset(0 0 0% 0)", duration: 0.45, ease: "power2.inOut" }, "-=0.1");
  });

  let pending = 0;
  let live = checks.slice();
  const check = () => {
    pending = 0;
    live = live.filter((run) => !run());
    if (live.length === 0) stop();
  };
  const schedule = () => {
    if (!pending) pending = requestAnimationFrame(check);
  };
  const stop = () => {
    cancelAnimationFrame(pending);
    window.removeEventListener("scroll", schedule);
    window.removeEventListener("resize", schedule);
  };
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule);
  schedule();

  return () => {
    stop();
    restore.forEach((fn) => fn());
  };
}
