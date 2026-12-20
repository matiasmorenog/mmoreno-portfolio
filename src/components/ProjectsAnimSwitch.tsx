"use client";

import { useState } from "react";
import { PROJECTS_ANIM_OPTIONS, type ProjectsAnim } from "@/lib/projectsAnim";

type ProjectsAnimSwitchProps = {
  value: ProjectsAnim;
  onChange: (anim: ProjectsAnim) => void;
};

/** Temporary floating control to try the project card animations. */
export function ProjectsAnimSwitch({ value, onChange }: ProjectsAnimSwitchProps) {
  const [open, setOpen] = useState(true);
  const current = PROJECTS_ANIM_OPTIONS.find((option) => option.id === value);

  return (
    <div className="fixed bottom-3 left-3 z-[90] max-w-[calc(100vw-24px)] font-mono text-[11px] text-[var(--text)]">
      {open ? (
        <div className="rounded-[12px] border border-[var(--border-strong)] bg-[var(--bg)]/90 p-2 shadow-[0_18px_40px_-20px_rgba(0,0,0,0.8)] backdrop-blur-md">
          <div className="mb-1.5 flex items-center justify-between gap-3 px-1">
            <span className="uppercase tracking-[0.12em] text-[var(--text-3)]">Animación proyectos</span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Ocultar selector"
              className="rounded px-1.5 text-[var(--text-2)] hover:text-[var(--text)]"
            >
              ×
            </button>
          </div>
          <div className="flex flex-wrap gap-1">
            {PROJECTS_ANIM_OPTIONS.map((option, index) => {
              const active = option.id === value;
              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => onChange(option.id)}
                  aria-pressed={active}
                  title={option.hint}
                  className={`rounded-[8px] border px-2 py-1.5 transition-colors ${
                    active
                      ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--on-accent)]"
                      : "border-[var(--border-strong)] text-[var(--text-2)] hover:border-[var(--text)] hover:text-[var(--text)]"
                  }`}
                >
                  {index + 1}. {option.label}
                </button>
              );
            })}
          </div>
          {current ? <p className="mt-1.5 max-w-[46ch] px-1 text-[var(--text-3)]">{current.hint}</p> : null}
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="rounded-full border border-[var(--border-strong)] bg-[var(--bg)]/90 px-3 py-1.5 uppercase tracking-[0.12em] text-[var(--text-2)] backdrop-blur-md hover:text-[var(--text)]"
        >
          Anim: {current?.label ?? value}
        </button>
      )}
    </div>
  );
}
