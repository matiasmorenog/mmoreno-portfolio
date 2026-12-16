import type { UiCopy } from "@/content/site";
import { SectionDivider } from "@/components/SectionDivider";

type FaqProps = {
  copy: UiCopy;
};

export function Faq({ copy }: FaqProps) {
  return (
    <section
      id="faq"
      style={{ zIndex: 16 }}
      className="stack-card relative scroll-mt-20 border border-[var(--border)] bg-[var(--section)] py-[clamp(72px,10vw,130px)]"
      aria-labelledby="faq-titulo"
    >
      <SectionDivider index={5} />
      <div className="mx-auto max-w-[1080px] px-5 lg:px-[4vw] xl:px-0">
        <h2
          id="faq-titulo"
          className="reveal mb-6 font-display text-[clamp(28px,4vw,44px)] font-extrabold leading-[1.12] tracking-[-0.03em] text-[var(--text)]"
        >
          {copy.faq.title}
        </h2>
        <div className="divide-y divide-[var(--border)] border-y border-[var(--border)]">
          {copy.faq.items.map((item) => (
            <details key={item.q} className="faq-item group py-5">
              <summary className="flex items-start justify-between gap-4">
                <h3 className="font-display text-[clamp(17px,2vw,20px)] font-semibold leading-snug text-[var(--text)]">
                  {item.q}
                </h3>
                <span
                  aria-hidden
                  className="mt-1 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[var(--border-strong)] text-[18px] leading-none text-[var(--text-2)] transition-transform group-open:rotate-45"
                >
                  +
                </span>
              </summary>
              <p className="mt-4 max-w-[70ch] text-[15px] leading-relaxed text-[var(--text-2)]">{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
