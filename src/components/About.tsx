import type { UiCopy } from "@/content/site";
import { PhotoPlaceholder } from "@/components/PhotoPlaceholder";

type AboutProps = {
  copy: UiCopy;
};

export function About({ copy }: AboutProps) {
  return (
    <section
      id="quien-soy"
      style={{ zIndex: 14 }}
      className="stack-card relative scroll-mt-20 border border-[var(--border)] bg-[var(--section)] py-[clamp(72px,10vw,130px)]"
      aria-labelledby="quien-soy-titulo"
    >
      <div className="mx-auto grid max-w-[1280px] gap-12 px-5 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-end lg:gap-16 lg:px-[4vw] xl:px-0">
        <div>
          <p className="mb-4 text-[12px] font-semibold uppercase tracking-[0.18em] text-[var(--accent-ink)]">
            {copy.nav.about}
          </p>
          <h2
            id="quien-soy-titulo"
            className="reveal font-display text-[clamp(26px,3.4vw,38px)] font-extrabold leading-[1.12] tracking-[-0.03em] text-[var(--text)]"
          >
            {copy.about.title}
          </h2>
          <div className="mt-6 space-y-5">
            {copy.about.body.map((paragraph) => (
              <p key={paragraph} className="max-w-[52ch] text-[clamp(15px,1.5vw,18px)] leading-relaxed text-[var(--text-2)]">
                {paragraph}
              </p>
            ))}
          </div>
          <p className="mt-8 text-[14px] text-[var(--text-3)]">{copy.about.education}</p>
          <p className="mt-2 text-[14px] text-[var(--text-3)]">{copy.about.languages}</p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-1">
          <PhotoPlaceholder label={copy.about.portraitLabel} aspect="aspect-[4/5]" />
          <PhotoPlaceholder label={copy.about.kumaLabel} aspect="aspect-[5/4]" />
        </div>
      </div>
    </section>
  );
}
