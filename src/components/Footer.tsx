import { profile, type Locale, type UiCopy } from "@/content/site";
import { localeHref } from "@/lib/i18n";

type FooterProps = {
  locale: Locale;
  copy: UiCopy;
};

const sectionLinks = [
  { hash: "#proyectos", key: "projects" as const },
  { hash: "#como-trabajo", key: "process" as const },
  { hash: "#quien-soy", key: "about" as const },
  { hash: "#experiencia", key: "experience" as const },
  { hash: "#faq", key: "faq" as const },
  { hash: "#contacto", key: "contact" as const },
];

export function Footer({ locale, copy }: FooterProps) {
  return (
    <footer className="relative z-[20] border-t border-[var(--border)] bg-[var(--bg)] py-10">
      <div className="mx-auto flex max-w-[1280px] flex-col gap-8 px-5 sm:flex-row sm:justify-between lg:px-[4vw] xl:px-0">
        <div>
          <a href={localeHref(locale)} className="font-display text-[18px] font-extrabold tracking-[-0.03em]">
            {profile.name}
          </a>
          <p className="mt-3 max-w-[34ch] text-[13px] leading-relaxed text-[var(--text-3)]">
            {copy.footer.note}
          </p>
        </div>

        <nav aria-label={copy.footer.sections} className="flex flex-col gap-2">
          <p className="mb-1 text-[12px] font-semibold uppercase tracking-[0.14em] text-[var(--text-4)]">
            {copy.footer.sections}
          </p>
          {sectionLinks.map((link) => (
            <a key={link.hash} href={link.hash} className="text-[14px] text-[var(--text-2)] hover:text-[var(--text)]">
              {copy.nav[link.key]}
            </a>
          ))}
        </nav>

        <nav aria-label={copy.footer.social} className="flex flex-col gap-2">
          <p className="mb-1 text-[12px] font-semibold uppercase tracking-[0.14em] text-[var(--text-4)]">
            {copy.footer.social}
          </p>
          <a href={profile.linkedinUrl} target="_blank" rel="noreferrer" className="text-[14px] text-[var(--text-2)] hover:text-[var(--text)]">
            LinkedIn
          </a>
          <a href={profile.githubUrl} target="_blank" rel="noreferrer" className="text-[14px] text-[var(--text-2)] hover:text-[var(--text)]">
            GitHub
          </a>
          <a href={`mailto:${profile.email}`} className="text-[14px] text-[var(--text-2)] hover:text-[var(--text)]">
            {profile.email}
          </a>
        </nav>
      </div>
    </footer>
  );
}
