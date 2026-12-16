"use client";

import { getUi, type Locale } from "@/content/site";
import { useReveal } from "@/hooks/useReveal";
import { Header } from "@/components/Header";
import { IntroLoader } from "@/components/IntroLoader";
import { Hero } from "@/components/Hero";
import { Projects } from "@/components/Projects";
import { HowIWork } from "@/components/HowIWork";
import { HowIWorkTerminal } from "@/components/HowIWorkTerminal";
import { WindowTransition } from "@/components/WindowTransition";
import { CommandTransition } from "@/components/CommandTransition";

// "terminal" = steps as a terminal session; "kuma" = previous layout, one Kuma pose per step.
// "kuma-terminal": a Kuma pose per step with a mini terminal beside it (current).
// "terminal": terminals only, Kuma once. "kuma": the earlier big titles per step.
const PROCESS_LAYOUT: "kuma-terminal" | "terminal" | "kuma" = "kuma-terminal";
// Projects → How I work: "window" = the section rises as one more window over the cards;
// "command" = the visitor asks to see how Matías works; the steps print as the answer (current).
// "none": the steps follow the projects like any other section. "command" (the
// typed terminal) and "window" are kept to come back to.
const PROCESS_TRANSITION: "window" | "command" | "none" = "none";
import { About } from "@/components/About";
import { Experience } from "@/components/Experience";
import { Faq } from "@/components/Faq";
import { Contact } from "@/components/Contact";
import { Footer } from "@/components/Footer";

type SiteShellProps = {
  locale: Locale;
};

export function SiteShell({ locale }: SiteShellProps) {
  const copy = getUi(locale);
  useReveal();

  const process =
    PROCESS_LAYOUT === "terminal" ? (
      <HowIWorkTerminal copy={copy} />
    ) : (
      <HowIWork copy={copy} terminals={PROCESS_LAYOUT === "kuma-terminal"} />
    );

  return (
    <>
      <IntroLoader copy={copy} />
      <noscript>
        <style>{".intro-loader{display:none!important}"}</style>
      </noscript>
      <a href="#main-content" className="skip-link">
        {copy.skipLink}
      </a>
      <Header locale={locale} copy={copy} />
      <main id="main-content" tabIndex={-1} className="outline-none">
        <Hero copy={copy} />
        <Projects locale={locale} copy={copy} />
        {PROCESS_TRANSITION === "none" ? (
          process
        ) : PROCESS_TRANSITION === "window" ? (
          /* "How I work" rises over the project cards as one more window. */
          <WindowTransition title={locale === "es" ? "~/como-trabajo" : "~/how-i-work"}>{process}</WindowTransition>
        ) : (
          <>
            <CommandTransition
              prompt={locale === "es" ? "vos" : "you"}
              command={locale === "es" ? "quiero ver cómo trabajás" : "show me how you work"}
              running={locale === "es" ? "abriendo cómo trabajo" : "opening how I work"}
              loading={locale === "es" ? "preparando los pasos" : "getting the steps ready"}
              steps={copy.process.terminal.steps.map((step) => step.cmd)}
            />
            {/* Pulled up behind the last screen of the transition, so the switched-off
                monitor opens straight onto it. */}
            <div className="relative motion-safe:-mt-[100svh]">{process}</div>
          </>
        )}
        <About copy={copy} />
        <Experience locale={locale} copy={copy} />
        <Faq copy={copy} />
        <Contact copy={copy} />
      </main>
      <Footer locale={locale} copy={copy} />
    </>
  );
}
