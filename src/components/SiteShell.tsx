"use client";

import { useCallback, useEffect, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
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
import { ProjectsAnimSwitch } from "@/components/ProjectsAnimSwitch";
import {
  PROJECTS_ANIM,
  PROJECTS_ANIM_STORAGE_KEY,
  SHOW_PROJECTS_ANIM_SWITCH,
  isProjectsAnim,
  type ProjectsAnim,
} from "@/lib/projectsAnim";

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

  // Temporary: which project card animation to show (see ProjectsAnimSwitch).
  const [projectsAnim, setProjectsAnim] = useState<ProjectsAnim>(PROJECTS_ANIM);
  useEffect(() => {
    if (!SHOW_PROJECTS_ANIM_SWITCH) return;
    const fromUrl = new URLSearchParams(window.location.search).get("anim");
    let saved: string | null = null;
    try {
      saved = window.localStorage.getItem(PROJECTS_ANIM_STORAGE_KEY);
    } catch {}
    const picked = isProjectsAnim(fromUrl) ? fromUrl : isProjectsAnim(saved) ? saved : null;
    if (picked) setProjectsAnim(picked);
  }, []);
  const changeProjectsAnim = useCallback((anim: ProjectsAnim) => {
    setProjectsAnim(anim);
    try {
      window.localStorage.setItem(PROJECTS_ANIM_STORAGE_KEY, anim);
    } catch {}
    const url = new URL(window.location.href);
    url.searchParams.set("anim", anim);
    window.history.replaceState(null, "", url);
    // Once the new animation is set up, go to the start of the projects.
    window.setTimeout(() => {
      ScrollTrigger.refresh();
      const section = document.querySelector<HTMLElement>("#proyectos");
      if (!section) return;
      const top = section.getBoundingClientRect().top + window.scrollY - 1;
      window.scrollTo({ top: Math.max(0, top), behavior: "instant" as ScrollBehavior });
      gsap.delayedCall(0.05, () => ScrollTrigger.update());
    }, 120);
  }, []);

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
        <Projects locale={locale} copy={copy} anim={projectsAnim} />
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
      {SHOW_PROJECTS_ANIM_SWITCH ? (
        <ProjectsAnimSwitch value={projectsAnim} onChange={changeProjectsAnim} />
      ) : null}
    </>
  );
}
