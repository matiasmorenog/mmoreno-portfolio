"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { resetScramble, typeWords } from "@/lib/scramble";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { experience, type Locale, type UiCopy } from "@/content/site";
import { resolveTechItems } from "@/content/tech";
import { attachTilt, canHoverTilt } from "@/lib/tilt";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/**
 * Trial: one hover effect per job card, so they can be compared side by side.
 * suave: gentle tilt. fuerte: strong tilt. profundidad: tilt with the title and
 * chips sliding at different speeds. chips: no tilt, each chip lifts.
 * borde: the card rises and its border lights up where the mouse is.
 */
const CARD_EFFECTS = ["suave", "fuerte", "profundidad", "chips", "borde"] as const;
type CardEffect = (typeof CARD_EFFECTS)[number];

type ExperienceProps = {
  locale: Locale;
  copy: UiCopy;
};

export function Experience({ locale, copy }: ExperienceProps) {
  const sectionRef = useRef<HTMLElement | null>(null);

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;

      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const scenes = gsap.utils.toArray<HTMLElement>("[data-escena]", section);
        scenes.forEach((scene) => {
          const words = scene.querySelectorAll<HTMLElement>("[data-palabra]");
          gsap.set(words, { opacity: 0 });
          ScrollTrigger.create({
            trigger: scene,
            start: "top 78%",
            onEnter: () => {
              gsap.set(words, { opacity: 1 });
              typeWords(words, { msPerChar: 45 });
            },
            onLeaveBack: () => {
              words.forEach((w) => resetScramble(w));
              gsap.set(words, { opacity: 0 });
            },
          });
        });
      });

      const untilt: Array<() => void> = [];
      if (canHoverTilt()) {
        gsap.utils.toArray<HTMLElement>("[data-efecto]", section).forEach((card) => {
          const effect = card.dataset.efecto as CardEffect;
          if (effect === "suave") untilt.push(attachTilt(card, { maxY: 4, maxX: 3, scale: 1.02 }));
          if (effect === "fuerte") untilt.push(attachTilt(card, { maxY: 10, maxX: 8, scale: 1.04 }));
          if (effect === "profundidad")
            untilt.push(
              attachTilt(card, {
                maxY: 6,
                maxX: 5,
                scale: 1.03,
                layers: [
                  ["[data-capa-titulo]", 22],
                  ["[data-capa-chips]", 10],
                ],
              }),
            );
          if (effect === "borde") untilt.push(attachTilt(card, { maxY: 0, maxX: 0, scale: 1.01, lift: -8 }));
        });
      }

      return () => {
        untilt.forEach((fn) => fn());
        mm.revert();
      };
    },
    { scope: sectionRef },
  );

  return (
    <section
      ref={sectionRef}
      id="experiencia"
      aria-labelledby="experiencia-titulo"
      className="relative scroll-mt-20 overflow-x-clip bg-[var(--section)]"
      style={{ zIndex: 15 }}
    >
      <div className="relative px-5 pt-24 lg:px-[max(4vw,calc((100vw-1280px)/2))] lg:pt-28">
        <p className="mb-3 text-[12px] font-semibold uppercase tracking-[0.18em] text-[var(--accent-ink)]">
          {copy.nav.experience}
        </p>
        <h2
          id="experiencia-titulo"
          aria-label={copy.experience.title}
          className="font-display text-[clamp(44px,12.5vw,168px)] font-extrabold leading-[0.88] tracking-[-0.045em] text-[var(--text)] lg:text-[clamp(64px,11vw,168px)]"
        >
          {copy.experience.title}
        </h2>
        <p
          aria-hidden
          className="pointer-events-none absolute right-[4vw] top-[44%] font-display text-[clamp(160px,30vw,440px)] font-extrabold leading-none text-transparent [-webkit-text-stroke:2px_var(--border-strong)]"
        >
          {copy.experience.giantLabel}
        </p>
        <p className="mt-5 max-w-[40ch] text-[clamp(16px,1.8vw,18px)] text-[var(--text-2)]">
          {copy.experience.subtitle}
        </p>
      </div>

      <ol className="mt-10 space-y-5 px-5 pb-16 lg:px-[max(4vw,calc((100vw-1280px)/2))]">
        {experience.map((job, index) => {
          const localized = job[locale];
          const words = localized.role.split(" ");
          const effect: CardEffect = CARD_EFFECTS[index % CARD_EFFECTS.length];
          return (
            <li
              key={job.id}
              data-escena="true"
              data-efecto={effect}
              style={{ ["--i" as string]: index }}
              className="trabajo-apilado group/card rounded-[20px] border border-[var(--border)] bg-[var(--surface)] p-5 transition-shadow duration-300 data-[hover=true]:shadow-[0_30px_70px_-30px_rgba(0,0,0,0.8)] lg:p-8"
            >
              {effect === "borde" ? (
                <span
                  aria-hidden
                  className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 transition-opacity duration-300 group-data-[hover=true]/card:opacity-100"
                  style={{
                    padding: "1.5px",
                    background:
                      "radial-gradient(260px circle at var(--gx, 50%) var(--gy, 50%), var(--accent), transparent 70%)",
                    WebkitMask: "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)",
                    WebkitMaskComposite: "xor",
                    maskComposite: "exclude",
                  }}
                />
              ) : effect !== "chips" ? (
                <span
                  aria-hidden
                  className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 transition-opacity duration-300 group-data-[hover=true]/card:opacity-100"
                  style={{
                    background:
                      "radial-gradient(420px circle at var(--gx, 50%) var(--gy, 50%), rgba(255, 181, 71, 0.08), transparent 60%)",
                  }}
                />
              ) : null}
              <div className="flex flex-wrap items-baseline justify-between gap-3">
                <span
                  data-numero="true"
                  className="font-display text-[18px] font-semibold text-[var(--text)]"
                >
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span
                  data-etiqueta="true"
                  className="text-[12px] font-semibold uppercase tracking-[0.14em] text-[var(--text-3)]"
                >
                  {localized.periodDisplay}
                </span>
              </div>
              <h3 data-capa-titulo className="mt-5 font-display text-[clamp(28px,5.2vw,72px)] font-extrabold leading-[1.02] tracking-[-0.035em] text-[var(--text)]">
                {words.map((word) => (
                  <span
                    key={`${job.id}-${word}`}
                    className="mr-[0.25em] inline-block overflow-hidden pb-[0.08em] align-bottom last:mr-0"
                  >
                    <span data-palabra="true" className="inline-block">
                      {word}
                    </span>
                  </span>
                ))}
              </h3>
              <p data-bajada="true" className="mt-3 text-[15px] font-medium text-[var(--text-2)]">
                {localized.company}
              </p>
              <ul className="mt-5 space-y-3">
                {localized.highlights.map((item) => (
                  <li key={item} className="max-w-[70ch] text-[15px] leading-relaxed text-[var(--text-2)]">
                    {item}
                  </li>
                ))}
              </ul>
              <div data-capa-chips className="mt-6 flex flex-wrap gap-2">
                {resolveTechItems(job.stack).map((tech) => (
                  <span
                    key={tech.label}
                    className={`inline-flex items-center gap-1.5 rounded-[9px] border border-[var(--border)] px-2.5 py-1 text-[12px] text-[var(--text-3)] ${
                      effect === "chips"
                        ? "transition duration-200 ease-out hover:-translate-y-1 hover:scale-105 hover:border-[var(--accent)] hover:text-[var(--text)] hover:shadow-[0_10px_24px_-10px_rgba(255,181,71,0.45)] motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:hover:scale-100"
                        : ""
                    }`}
                  >
                    {"icon" in tech && tech.icon ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={tech.icon} alt="" width={14} height={14} className="h-3.5 w-3.5 object-contain" aria-hidden />
                    ) : null}
                    {tech.label}
                  </span>
                ))}
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
