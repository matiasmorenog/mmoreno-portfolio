"use client";

import { getUi, type Locale } from "@/content/site";
import { useReveal } from "@/hooks/useReveal";
import { Header } from "@/components/Header";
import { IntroLoader } from "@/components/IntroLoader";
import { Hero } from "@/components/Hero";
import { Projects } from "@/components/Projects";
import { HowIWork } from "@/components/HowIWork";
import { HowIWorkTerminal } from "@/components/HowIWorkTerminal";

// "terminal" = steps as a terminal session; "kuma" = previous layout, one Kuma pose per step.
const PROCESS_LAYOUT: "terminal" | "kuma" = "terminal";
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
        {PROCESS_LAYOUT === "terminal" ? <HowIWorkTerminal copy={copy} /> : <HowIWork copy={copy} />}
        <About copy={copy} />
        <Experience locale={locale} copy={copy} />
        <Faq copy={copy} />
        <Contact copy={copy} />
      </main>
      <Footer locale={locale} copy={copy} />
    </>
  );
}
