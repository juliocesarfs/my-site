// Experiências, na ordem em que aparecem na timeline.
// SIMULADO: empresas, cargos, períodos e resultados são fictícios até a #10.

/** De 2 a 4 resultados por experiência. */
export type Highlights =
  | readonly [string, string]
  | readonly [string, string, string]
  | readonly [string, string, string, string];

export interface Experience {
  readonly id: string;
  readonly company: string;
  readonly role: string;
  readonly period: string;
  readonly highlights: Highlights;
}

export const experiences: readonly Experience[] = [
  {
    id: "experiencia-1",
    company: "Lorem Ipsum Ltda.",
    role: "Engenheiro Lorem Ipsum",
    period: "Ano 3 – atual",
    highlights: [
      "Lorem ipsum dolor sit amet, consectetur 40% adipiscing elit",
      "Sed do eiusmod tempor incididunt ut labore: 2M de magna aliqua por dia",
      "Ut enim ad minim veniam, quis nostrud exercitation ullamco",
    ],
  },
  {
    id: "experiencia-2",
    company: "Dolor Sit Amet S.A.",
    role: "Desenvolvedor Dolor Sit",
    period: "Ano 1 – Ano 3",
    highlights: [
      "Duis aute irure dolor in reprehenderit, 15 voluptate velit esse",
      "Excepteur sint occaecat cupidatat non proident, 30% sunt in culpa",
    ],
  },
];
