import type { ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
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
export function TerminalWindow({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div
      data-window
      className="relative overflow-hidden rounded-[12px] border border-[var(--border)] bg-[var(--wine)] shadow-[0_24px_60px_-28px_rgba(0,0,0,0.65)]"
    >
      <div data-bar className="flex items-center gap-2 border-b border-[var(--border)] bg-[var(--surface)] px-4 py-2.5">
        <span data-dot aria-hidden className="h-2.5 w-2.5 rounded-full bg-[var(--accent)]" />
        <span data-dot aria-hidden className="h-2.5 w-2.5 rounded-full bg-[var(--accent-ink)]" />
        <span data-dot aria-hidden className="h-2.5 w-2.5 rounded-full bg-[var(--text-4)]" />
        <span data-wtitle className="ml-3 truncate font-mono text-[11px] text-[var(--text-3)]">
          {title}
        </span>
      </div>
      <div data-body className="px-4 py-5 font-mono text-[14px] leading-relaxed sm:px-6 sm:py-6 sm:text-[15px] xl:px-8 xl:py-7 xl:text-[16px]">
        {children}
      </div>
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
export function tiltTerminals(root: HTMLElement, { scroll = true }: { scroll?: boolean } = {}): () => void {
  if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    return scroll ? scrollTiltTerminals(root) : () => {};
  }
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

/**
 * Touch screens have no mouse to follow, so each terminal sways on its own
 * while it is on screen: it leans slowly from side to side and up and down,
 * and the lit border travels around it with the lean. Off screen it rests.
 */
function scrollTiltTerminals(root: HTMLElement): () => void {
  const terms = gsap.utils.toArray<HTMLElement>("[data-term]", root);
  const cleanups = terms.map((term, index) => {
    const glares = term.querySelectorAll<HTMLElement>("[data-glare]");
    const win = term.querySelector<HTMLElement>("[data-window]");
    const side = index % 2 === 0 ? 1 : -1;
    // A gentle lean: on a phone the window spans the whole width, so anything
    // stronger pushes its edge out of the screen.
    gsap.set(term, { transformPerspective: 1000, transformOrigin: "50% 50%" });

    // Two waves with different lengths, so the sway never looks mechanical.
    const pose = { x: 0, y: 0 };
    const paint = () => {
      gsap.set(term, { rotationX: pose.x * 4, rotationY: pose.y * 6 });
      if (win) {
        win.style.setProperty("--gx", `${50 + pose.y * 45}%`);
        win.style.setProperty("--gy", `${50 - pose.x * 45}%`);
      }
    };
    const sway = gsap.timeline({ paused: true, onUpdate: paint });
    sway
      .fromTo(pose, { y: -side }, { y: side, duration: 3.2, ease: "sine.inOut", repeat: -1, yoyo: true }, 0)
      .fromTo(pose, { x: -1 }, { x: 1, duration: 2.3, ease: "sine.inOut", repeat: -1, yoyo: true }, 0);

    const show = (on: boolean) => {
      glares.forEach((glare) => {
        glare.style.opacity = on ? "1" : "0";
      });
      if (on) sway.play();
      else sway.pause();
    };
    const st = ScrollTrigger.create({
      trigger: term,
      start: "top bottom",
      end: "bottom top",
      onToggle: (self) => show(self.isActive),
    });
    if (st.isActive) show(true);

    return () => {
      st.kill();
      sway.kill();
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
      <p data-type className="text-[var(--text-4)]">
        {`# ${num} · ${step.side.toLowerCase()}`}
      </p>
      <p className="mt-1 text-[var(--text)]">
        <span aria-hidden className="text-[var(--accent)]">
          ${" "}
        </span>
        <span data-type data-speed="0.05">
          {line?.cmd}
        </span>
      </p>
      <h3
        data-type
        data-speed="0.03"
        className="mt-3 font-display text-[clamp(22px,2.4vw,30px)] font-bold tracking-[-0.02em] text-[var(--text)]"
      >
        {step.title}
      </h3>
      <p
        data-type
        data-speed="0.012"
        className="mt-2 max-w-[60ch] font-sans text-[16px] leading-relaxed xl:text-[17px] text-[var(--text-2)]"
      >
        {step.body}
      </p>
      <ul className="mt-3 space-y-1">
        {line?.checks.map((check) => (
          <li key={check} className="text-[var(--text-3)]">
            <span data-tick aria-hidden className="text-[var(--accent-ink)]">
              ✓{" "}
            </span>
            <span data-type data-speed="0.02">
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
 * Animates every [data-term] inside root: the window pops in, the dots light
 * up, the body unrolls and each [data-type] line types itself in order.
 * Call inside a prefers-reduced-motion: no-preference matchMedia; returns a
 * cleanup that puts the full text back.
 */
export function animateTerminals(root: HTMLElement): () => void {
  const terms = gsap.utils.toArray<HTMLElement>("[data-term]", root);
  const restore: Array<() => void> = [];

  terms.forEach((term) => {
    const win = term.querySelector<HTMLElement>("[data-window]");
    const bar = term.querySelector<HTMLElement>("[data-bar]");
    const body = term.querySelector<HTMLElement>("[data-body]");
    const dots = term.querySelectorAll<HTMLElement>("[data-dot]");
    const wtitle = term.querySelector<HTMLElement>("[data-wtitle]");
    const ticks = term.querySelectorAll<HTMLElement>("[data-tick]");
    const finalCaret = term.querySelector<HTMLElement>("[data-final-caret]");
    const lines = gsap.utils.toArray<HTMLElement>("[data-type]", term);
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
    const lineTls = typers.map(({ el, html, hasMark, full, speed, shown, caret, rest }) => {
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

    const seen = typers.map(() => false);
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
      const lt = lineTls[next];
      lt.eventCallback("onComplete", () => {
        busy = false;
        next += 1;
        playNext();
      });
      lt.play();
    };

    typers.forEach(({ el }, i) => {
      ScrollTrigger.create({
        trigger: el,
        start: "bottom 92%",
        once: true,
        onEnter: () => {
          seen[i] = true;
          playNext();
        },
      });
    });

    const tl = gsap.timeline({
      // A bit late on purpose, so the window opens where it can be seen.
      scrollTrigger: { trigger: term, start: "top 60%", once: true },
      onComplete: () => {
        introDone = true;
        playNext();
      },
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

  return () => {
    restore.forEach((fn) => fn());
  };
}
