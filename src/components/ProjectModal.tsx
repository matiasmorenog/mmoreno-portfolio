"use client";

import { useEffect, useId, useRef } from "react";
import { createPortal } from "react-dom";
import { projects, type Locale, type UiCopy } from "@/content/site";
import { ProjectPreviewCarousel } from "@/components/ProjectPreviewCarousel";
import { TechTags } from "@/components/TechTags";

type Project = (typeof projects)[number];

type ProjectModalProps = {
  project: Project;
  locale: Locale;
  copy: UiCopy;
  onClose: () => void;
};

export function ProjectModal({ project, locale, copy, onClose }: ProjectModalProps) {
  const titleId = useId();
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const localized = project[locale];
  const slides = project.previewImages.map((slide) => ({
    src: slide.src,
    alt: locale === "es" ? slide.altEs : slide.alt,
    video: "video" in slide ? slide.video : undefined,
    durationMs: "durationMs" in slide ? slide.durationMs : undefined,
  }));

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialogRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [onClose]);

  if (typeof document === "undefined") return null;

  return createPortal(
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-4 sm:p-6" role="presentation">
      <button
        type="button"
        aria-label={copy.projects.close}
        className="absolute inset-0 bg-[var(--bg)]/55 backdrop-blur-md motion-safe:animate-[project-modal-backdrop_0.28s_ease-out_forwards]"
        onClick={onClose}
      />

      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className="relative z-[1] flex max-h-[min(92svh,920px)] w-full max-w-[720px] flex-col overflow-hidden rounded-[22px] border border-[var(--border)] bg-[var(--surface)] shadow-[0_24px_80px_rgba(0,0,0,0.45)] outline-none motion-safe:animate-[project-modal-in_0.34s_cubic-bezier(0.22,1,0.36,1)_forwards] motion-reduce:opacity-100"
      >
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
          <ProjectPreviewCarousel
            title={project.title}
            demoUrl={project.demoUrl}
            slides={slides}
            previousLabel={copy.projects.previousImage}
            nextLabel={copy.projects.nextImage}
            openDemoLabel={`${copy.projects.openDemo}: ${project.title}`}
            variant="modal"
          />

          <div className="px-5 pb-6 pt-4 sm:px-6 sm:pb-7">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-[var(--border-strong)] px-3 py-0.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--text-2)]">
                {localized.statusLabel}
              </span>
              <span className="text-[12px] text-[var(--text-3)]">{localized.category}</span>
              {localized.productionSince ? (
                <span className="text-[12px] text-[var(--text-3)]">{localized.productionSince}</span>
              ) : null}
            </div>

            <h3
              id={titleId}
              className="mt-3 font-display text-[clamp(22px,3vw,30px)] font-semibold tracking-[-0.03em] text-[var(--text)]"
            >
              {project.title}
            </h3>

            <p className="mt-2 max-w-[58ch] text-[15px] leading-relaxed text-[var(--text-2)]">
              {localized.summary}
            </p>

            <TechTags labels={project.stack} />

            <div className="mt-5 space-y-4 border-t border-[var(--border)] pt-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--accent-ink)]">
                  {copy.projects.problem}
                </p>
                <p className="mt-1.5 max-w-[62ch] text-[14px] leading-relaxed text-[var(--text-2)]">
                  {localized.problem}
                </p>
              </div>
              <p className="max-w-[62ch] text-[14px] leading-relaxed text-[var(--text)]">
                <span className="font-semibold text-[var(--accent-ink)]">{copy.projects.result}: </span>
                {localized.result}
              </p>
              <p className="max-w-[62ch] text-[13px] leading-relaxed text-[var(--text-3)]">
                <span className="font-semibold text-[var(--text-2)]">{copy.projects.role}: </span>
                {localized.role}. {localized.usage}
              </p>
            </div>

            <div className="mt-6 flex flex-wrap gap-2">
              {project.demoUrl ? (
                <a
                  href={project.demoUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-[40px] items-center rounded-[10px] border border-[var(--border-strong)] px-3.5 text-[13px] font-semibold text-[var(--accent-ink)] outline-none transition-colors duration-200 hover:border-[var(--text)] hover:bg-[var(--wine)] hover:text-[var(--text)] focus-visible:ring-2 focus-visible:ring-[var(--accent-ink)]"
                >
                  {copy.projects.demo}
                </a>
              ) : project.repoUrl ? (
                // No live demo (e.g. a mobile prototype): the public code is the link.
                <a
                  href={project.repoUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-[40px] items-center rounded-[10px] border border-[var(--border-strong)] px-3.5 text-[13px] font-semibold text-[var(--accent-ink)] outline-none transition-colors duration-200 hover:border-[var(--text)] hover:bg-[var(--wine)] hover:text-[var(--text)] focus-visible:ring-2 focus-visible:ring-[var(--accent-ink)]"
                >
                  {copy.projects.repo}
                </a>
              ) : null}
              {project.productionUrl ? (
                <a
                  href={project.productionUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-[40px] items-center rounded-[10px] border border-[var(--border-strong)] px-3.5 text-[13px] font-semibold text-[var(--accent-ink)] outline-none transition-colors duration-200 hover:border-[var(--text)] hover:bg-[var(--wine)] hover:text-[var(--text)] focus-visible:ring-2 focus-visible:ring-[var(--accent-ink)]"
                >
                  {copy.projects.production}
                </a>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
