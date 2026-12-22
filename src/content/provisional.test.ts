import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { about } from "./about";
import { experiences } from "./experience";
import { hero } from "./hero";
import { metrics } from "./metrics";
import { stack } from "./stack";

const publicFile = (href: string) => join(process.cwd(), "public", href);

// Ao receber um dado real do operador, troque o conteúdo e a expectativa aqui.
describe("conteúdo provisório", () => {
  it("nenhuma métrica provisória mostra um número, e todas dizem TODO", () => {
    for (const metric of metrics) {
      expect(metric.value).not.toMatch(/\d/);
      expect(metric.label).toMatch(/TODO/);
    }
  });

  it("frase, sobre, avatar e currículo dizem TODO na tela", () => {
    const resume = hero.links.find((link) => link.href.endsWith(".pdf"));
    for (const text of [
      hero.tagline,
      hero.avatar.alt,
      resume?.label,
      ...about.paragraphs,
    ]) {
      expect(text).toMatch(/TODO/);
    }
  });

  it("stack e experiência dizem TODO em cada item e não mostram número", () => {
    const texts = [
      ...stack.flatMap((category) => category.technologies),
      ...experiences.flatMap(({ company, role, period, highlights }) => [
        company,
        role,
        period,
        ...highlights,
      ]),
    ];
    expect(texts.length).toBeGreaterThan(0);
    for (const text of texts) {
      expect(text).toMatch(/TODO/);
      expect(text).not.toMatch(/\d/);
    }
  });
});

describe("dados do hero e das métricas", () => {
  it("tem de 3 a 4 métricas, com ids únicos", () => {
    expect(metrics.length).toBeGreaterThanOrEqual(3);
    expect(metrics.length).toBeLessThanOrEqual(4);
    expect(new Set(metrics.map((metric) => metric.id)).size).toBe(metrics.length);
  });

  it("o avatar existe em public/", () => {
    expect(existsSync(publicFile(hero.avatar.src))).toBe(true);
  });

  it("o currículo é um PDF em public/ com a tabela xref íntegra", () => {
    const resume = hero.links.find((link) => link.href.endsWith(".pdf"));
    const pdf = readFileSync(publicFile(resume!.href)).toString("latin1");
    expect(pdf.startsWith("%PDF-")).toBe(true);
    expect(pdf.trimEnd().endsWith("%%EOF")).toBe(true);

    const xref = Number(pdf.match(/startxref\s+(\d+)/)![1]);
    expect(pdf.slice(xref, xref + 4)).toBe("xref");
    // Cada offset precisa cair no início do seu objeto (conversão de fim de linha quebra isso).
    const offsets = [...pdf.slice(xref).matchAll(/^(\d{10}) 00000 n/gm)].map((m) => Number(m[1]));
    expect(offsets.length).toBeGreaterThan(0);
    offsets.forEach((offset, index) => {
      expect(pdf.slice(offset).startsWith(`${index + 1} 0 obj`)).toBe(true);
    });
  });
});
