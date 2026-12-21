// Métricas de impacto. TODO: valores reais do operador. Até lá, o valor usa
// "XX" no lugar dos números, para que nada inventado pareça real na tela.

export interface Metric {
  readonly id: string;
  readonly value: string;
  readonly label: string;
}

export const metrics: readonly Metric[] = [
  { id: "experiencia", value: "XX anos", label: "TODO: experiência com backend" },
  { id: "volume", value: "XX/dia", label: "TODO: requisições atendidas" },
  { id: "latencia", value: "-XX%", label: "TODO: redução de latência" },
  { id: "disponibilidade", value: "XX%", label: "TODO: disponibilidade dos serviços" },
];
