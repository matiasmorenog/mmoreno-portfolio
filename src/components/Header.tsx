"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Locale, UiCopy } from "@/content/site";
import { alternateLocale, localeHref } from "@/lib/i18n";

type HeaderProps = {
  locale: Locale;
  copy: UiCopy;
};

const links = [
  { hash: "#proyectos", key: "projects" as const },
  { hash: "#como-trabajo", key: "process" as const },
  { hash: "#quien-soy", key: "about" as const },
  { hash: "#experiencia", key: "experience" as const },
  { hash: "#faq", key: "faq" as const },
  { hash: "#contacto", key: "contact" as const },
];

export function Header({ locale, copy }: HeaderProps) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const other = alternateLocale(locale);

  const [active, setActive] = useState(-1);
  const barRef = useRef<HTMLDivElement | null>(null);

  // Scroll state, reading progress bar and which section is on screen.
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const y = window.scrollY;
      setScrolled(y > 24);
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (barRef.current) {
        barRef.current.style.transform = `scaleX(${max > 0 ? Math.min(1, y / max) : 0})`;
      }
      const line = window.innerHeight * 0.4;
      let current = -1;
      links.forEach((link, i) => {
        const el = document.querySelector(link.hash);
        if (el && el.getBoundingClientRect().top <= line) current = i;
      });
      setActive(current);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const pad = (n: number) => String(n).padStart(2, "0");

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 border-b transition-colors duration-300 ${
        scrolled
          ? "border-[var(--border)] bg-[var(--bg)]/90 backdrop-blur-[14px]"
          : "border-transparent bg-transparent lg:border-[var(--border)] lg:bg-[var(--bg)]/90 lg:backdrop-blur-[14px]"
      }`}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 z-[3] h-[2px] bg-transparent"
      >
        <div
          ref={barRef}
          className="h-full origin-left bg-[var(--accent)]"
          style={{ transform: "scaleX(0)" }}
        />
      </div>
      <nav
        className="relative z-[2] mx-auto flex max-w-[1280px] items-center justify-between px-5 py-3 lg:px-[4vw] xl:px-0"
        aria-label="Principal"
      >
        <Link
          href={localeHref(locale)}
          className="font-display text-[18px] font-extrabold tracking-[-0.03em] text-[var(--text)]"
        >
          Matías Moreno
        </Link>
        <span
          aria-hidden
          className={`section-counter mr-auto ml-3 flex items-baseline gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--text-3)] transition-opacity duration-300 lg:ml-5 ${
            active >= 0 ? "opacity-100" : "opacity-0"
          }`}
        >
          <span key={active} className="counter-tick text-[var(--accent-ink)]">
            {pad(Math.max(active, 0) + 1)}
          </span>
          <span>/ {pad(links.length)}</span>
          <span className="hidden text-[var(--text-2)] xl:inline">
            · {active >= 0 ? copy.nav[links[active].key] : ""}
          </span>
        </span>

        <div className="hidden items-center gap-6 md:flex">
          {links.map((link) => (
            <a
              key={link.hash}
              href={link.hash}
              className="rounded-lg text-[14px] font-medium text-[var(--text-3)] outline-none transition-colors duration-200 hover:text-[var(--text)] focus-visible:ring-2 focus-visible:ring-[var(--accent-ink)]/50"
            >
              {copy.nav[link.key]}
            </a>
          ))}
          <a
            href={localeHref(other)}
            hrefLang={other}
            lang={other}
            className="rounded-lg text-[13px] font-semibold uppercase tracking-[0.14em] text-[var(--text-2)] outline-none transition-colors hover:text-[var(--text)] focus-visible:ring-2 focus-visible:ring-[var(--accent-ink)]/50"
          >
            {copy.langSwitch}
          </a>
          <a
            href="#contacto"
            className="inline-flex min-h-[40px] items-center rounded-[9px] bg-[var(--accent)] px-4 text-[14px] font-semibold text-[var(--on-accent)] outline-none transition-colors duration-200 hover:bg-[var(--accent-hover)] active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-[var(--accent-ink)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg)]"
          >
            {copy.nav.cta}
          </a>
        </div>

        <button
          type="button"
          className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-[var(--border)] text-[var(--text)] md:hidden"
          aria-expanded={open}
          aria-controls="mobile-nav"
          onClick={() => setOpen((value) => !value)}
        >
          <span className="sr-only">Menu</span>
          <span aria-hidden className="text-[18px] font-semibold">
            {open ? "×" : "☰"}
          </span>
        </button>
      </nav>

      {open ? (
        <div
          id="mobile-nav"
          className="fixed inset-0 z-[60] bg-[var(--bg)]/80 backdrop-blur-sm md:hidden"
          onClick={() => setOpen(false)}
        >
          <div
            className="absolute right-0 top-0 flex h-full w-[min(100%,22rem)] flex-col gap-2 border-l border-[var(--border)] bg-[var(--section)] px-5 py-6"
            onClick={(event) => event.stopPropagation()}
          >
            {links.map((link) => (
              <a
                key={link.hash}
                href={link.hash}
                className="rounded-lg px-3 py-3 text-[17px] font-semibold text-[var(--text)]"
                onClick={() => setOpen(false)}
              >
                {copy.nav[link.key]}
              </a>
            ))}
            <a
              href={localeHref(other)}
              hrefLang={other}
              lang={other}
              className="rounded-lg px-3 py-3 text-[15px] font-semibold uppercase tracking-[0.14em] text-[var(--text-2)]"
              onClick={() => setOpen(false)}
            >
              {copy.langSwitch}
            </a>
            <a
              href="#contacto"
              className="mt-3 inline-flex min-h-[48px] items-center justify-center rounded-[11px] bg-[var(--accent)] px-4 text-[15px] font-semibold text-[var(--on-accent)]"
              onClick={() => setOpen(false)}
            >
              {copy.nav.cta}
            </a>
          </div>
        </div>
      ) : null}
    </header>
  );
}
