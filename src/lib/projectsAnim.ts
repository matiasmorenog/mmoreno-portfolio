// How the project cards come in. "carrusel" is the one in use; the others are
// kept to come back to (see TRACK_CLASS / CARD_CLASS in Projects.tsx).
// "pila": sticky stack with a big step; "compacta": the same stack with a small
// step; "carrusel": the section holds still and the cards slide sideways, coming
// forward and receding as they pass; "grilla": two columns that rise into place;
// "foco": a list where the card in the middle of the screen is full size.
export type ProjectsAnim = "pila" | "compacta" | "carrusel" | "grilla" | "foco";

export const PROJECTS_ANIM: ProjectsAnim = "carrusel";
