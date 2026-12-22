// Experiências, na ordem em que aparecem na timeline. TODO: dados reais do operador.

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
    company: "TODO: empresa atual",
    role: "TODO: cargo atual",
    period: "TODO: início – atual",
    highlights: [
      "TODO: resultado com métrica, por exemplo redução de XX% na latência",
      "TODO: resultado com métrica, por exemplo XX requisições por dia",
    ],
  },
  {
    id: "experiencia-2",
    company: "TODO: empresa anterior",
    role: "TODO: cargo anterior",
    period: "TODO: início – fim",
    highlights: [
      "TODO: resultado com métrica, por exemplo redução de XX% no custo",
      "TODO: resultado com métrica, por exemplo XX serviços migrados",
      "TODO: decisão técnica e seu impacto",
    ],
  },
];
