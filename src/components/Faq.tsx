"use client";

import { useId, useState } from "react";
import type { UiCopy } from "@/content/site";
import { SectionDivider } from "@/components/SectionDivider";

type FaqProps = {
  copy: UiCopy;
};

type FaqItemProps = {
  question: string;
  answer: string;
};

// Opens and closes by animating the row height (grid 0fr -> 1fr) and fading the
// answer in, so it slides instead of jumping. Reduced motion turns the motion off.
function FaqItem({ question, answer }: FaqItemProps) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const buttonId = useId();

  return (
    <div className="faq-item group py-5">
      <h3 className="font-display text-[clamp(17px,2vw,20px)] font-semibold leading-snug text-[var(--text)]">
        <button
          id={buttonId}
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen((value) => !value)}
          className="flex w-full cursor-pointer items-start justify-between gap-4 text-left outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-ink)]"
        >
          <span className="faq-question transition-colors duration-200">{question}</span>
          {/* Terminal-style prompt: ">" that turns to point down when the answer is open. */}
          <span
            aria-hidden
            className={`mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center font-mono text-[18px] font-semibold leading-none text-[var(--accent-ink)] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
              open ? "rotate-90" : ""
            }`}
          >
            &gt;
          </span>
        </button>
      </h3>
      <div
        id={panelId}
        role="region"
        aria-labelledby={buttonId}
        inert={!open}
        className={`grid transition-[grid-template-rows] duration-[400ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
          open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
        }`}
      >
        <div className="overflow-hidden">
          <p
            className={`max-w-[70ch] pt-4 text-[15px] leading-relaxed text-[var(--text-2)] transition-[opacity,transform] duration-300 ease-out motion-reduce:transition-none ${
              open ? "translate-y-0 opacity-100 delay-100" : "-translate-y-1 opacity-0"
            }`}
          >
            {answer}
          </p>
        </div>
      </div>
    </div>
  );
}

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
            <FaqItem key={item.q} question={item.q} answer={item.a} />
          ))}
        </div>
      </div>
    </section>
  );
}
