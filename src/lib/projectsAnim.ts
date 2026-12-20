// How the project cards come in. Temporary: the page shows a small switcher
// (ProjectsAnimSwitch) so the options can be compared on a preview; once one is
// picked it becomes PROJECTS_ANIM and the switcher goes away.
export type ProjectsAnim = "pila" | "compacta" | "carrusel" | "grilla" | "foco";

export const PROJECTS_ANIM: ProjectsAnim = "carrusel";

// Set to false to hide the switcher and always use PROJECTS_ANIM.
export const SHOW_PROJECTS_ANIM_SWITCH = false;

export const PROJECTS_ANIM_OPTIONS: Array<{ id: ProjectsAnim; label: string; hint: string }> = [
  { id: "pila", label: "Pila (actual)", hint: "Las fichas se apilan con un escalón grande" },
  { id: "compacta", label: "Pila compacta", hint: "Misma pila, escalón chico y las de atrás se achican" },
  { id: "carrusel", label: "Carrusel", hint: "La sección se fija y las fichas pasan de costado al bajar" },
  { id: "grilla", label: "Grilla", hint: "Dos columnas; cada ficha aparece subiendo al entrar" },
  { id: "foco", label: "Foco", hint: "Lista; la ficha del centro se agranda y se ilumina" },
];

export function isProjectsAnim(value: unknown): value is ProjectsAnim {
  return PROJECTS_ANIM_OPTIONS.some((option) => option.id === value);
}

export const PROJECTS_ANIM_STORAGE_KEY = "portfolio:projects-anim";
