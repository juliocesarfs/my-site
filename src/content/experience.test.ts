import { describe, expect, it } from "vitest";
import { experiences, type Experience } from "./experience";

const valid = {
  id: "x",
  company: "Empresa",
  role: "Cargo",
  period: "Período",
  highlights: ["um", "dois"],
} as const satisfies Experience;

// Contrato de tipos: cada `@ts-expect-error` falha no `npm run typecheck` se o
// tipo passar a aceitar o registro. Em execução, os objetos não são usados.
export function rejectedByTypes(): Experience[] {
  const { id, company, role, period, highlights } = valid;
  return [
    // @ts-expect-error sem empresa
    { id, role, period, highlights },
    // @ts-expect-error sem cargo
    { id, company, period, highlights },
    // @ts-expect-error sem período
    { id, company, role, highlights },
    // @ts-expect-error menos de 2 bullets
    { ...valid, highlights: ["um"] },
    // @ts-expect-error mais de 4 bullets
    { ...valid, highlights: ["um", "dois", "três", "quatro", "cinco"] },
  ];
}

describe("dados de experiência", () => {
  it("tem ids únicos e nenhum campo em branco", () => {
    expect(new Set(experiences.map(({ id }) => id)).size).toBe(experiences.length);
    for (const { company, role, period, highlights } of experiences) {
      for (const text of [company, role, period, ...highlights]) {
        expect(text.trim()).not.toBe("");
      }
    }
  });
});
