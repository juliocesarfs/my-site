// SIMULADO: valores e rótulos são de exemplo até a #10 trazer as métricas reais.

export interface Metric {
  readonly id: string;
  readonly value: string;
  readonly label: string;
}

export const metrics: readonly Metric[] = [
  { id: "metrica-1", value: "10+", label: "Lorem ipsum dolor sit" },
  { id: "metrica-2", value: "1M/dia", label: "Consectetur adipiscing elit" },
  { id: "metrica-3", value: "-25%", label: "Sed do eiusmod tempor" },
  { id: "metrica-4", value: "99,9%", label: "Ut labore et dolore" },
];
