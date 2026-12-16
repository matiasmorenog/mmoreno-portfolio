"use client";

import { useState } from "react";
import { profile, type UiCopy } from "@/content/site";
import { SectionDivider } from "@/components/SectionDivider";

type ContactProps = {
  copy: UiCopy;
};

export function Contact({ copy }: ContactProps) {
  const [copied, setCopied] = useState(false);

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  return (
    <section
      id="contacto"
      style={{ zIndex: 17 }}
      className="seccion-bordo stack-card relative scroll-mt-20 border border-[var(--wine-soft)] bg-[var(--wine)] py-[clamp(72px,10vw,130px)]"
      aria-labelledby="contacto-titulo"
    >
      <SectionDivider index={6} />
      <div className="mx-auto max-w-[1080px] px-5 text-center lg:px-[4vw] xl:px-0">
        <h2
          id="contacto-titulo"
          className="reveal mx-auto max-w-[20ch] font-display text-[clamp(28px,4vw,44px)] font-extrabold leading-[1.12] tracking-[-0.03em] text-[var(--text)]"
        >
          {copy.contact.title}
        </h2>
        <p className="mx-auto mt-5 max-w-[38ch] text-[clamp(15px,1.6vw,17px)] leading-relaxed text-[var(--text-2)]">
          {copy.contact.subtitle}
        </p>

        <button
          type="button"
          onClick={copyEmail}
          className="mt-8 inline-flex min-h-[52px] items-center justify-center rounded-[12px] bg-[var(--accent)] px-7 text-[clamp(15px,4vw,20px)] font-semibold text-[var(--on-accent)] outline-none transition-colors duration-200 hover:bg-[var(--accent-hover)] active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-[var(--accent-ink)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--wine)]"
        >
          {copied ? copy.contact.emailCopied : `${copy.contact.copyEmail}: ${profile.email}`}
        </button>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <a
            href={profile.whatsappUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-[44px] items-center rounded-[10px] border border-[var(--wine-soft)] px-4 text-[14px] font-semibold text-[var(--text)] transition-colors hover:bg-[var(--bg)]/60"
          >
            {copy.contact.whatsapp}
          </a>
          <a
            href={profile.linkedinUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-[44px] items-center rounded-[10px] border border-[var(--wine-soft)] px-4 text-[14px] font-semibold text-[var(--text)] transition-colors hover:bg-[var(--bg)]/60"
          >
            {copy.contact.linkedin}
          </a>
          <a
            href={profile.githubUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-[44px] items-center rounded-[10px] border border-[var(--wine-soft)] px-4 text-[14px] font-semibold text-[var(--text)] transition-colors hover:bg-[var(--bg)]/60"
          >
            {copy.contact.github}
          </a>
          <a
            href={copy.cv.href}
            download
            className="inline-flex min-h-[44px] items-center gap-2 rounded-[10px] border border-[var(--wine-soft)] px-4 text-[14px] font-semibold text-[var(--text)] transition-colors hover:bg-[var(--bg)]/60"
          >
            <span aria-hidden>↓</span>
            {copy.cv.label}
          </a>
        </div>
      </div>
    </section>
  );
}
