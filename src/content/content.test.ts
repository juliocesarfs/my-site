import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { about } from "./about";
import { hero } from "./hero";
import { metrics } from "./metrics";
import { stack } from "./stack";

const publicFile = (href: string) => join(process.cwd(), "public", href);

describe("dados das seções", () => {
  it("nenhum texto está em branco", () => {
    const texts = [
      hero.avatar.alt,
      hero.role,
      hero.tagline,
      ...hero.links.map((link) => link.label),
      ...metrics.flatMap(({ value, label }) => [value, label]),
      ...about.paragraphs,
      ...stack.flatMap(({ label, technologies }) => [label, ...technologies]),
    ];
    for (const text of texts) expect(text.trim()).not.toBe("");
  });

  it("tem de 3 a 4 métricas, com ids únicos", () => {
    expect(metrics.length).toBeGreaterThanOrEqual(3);
    expect(metrics.length).toBeLessThanOrEqual(4);
    expect(new Set(metrics.map((metric) => metric.id)).size).toBe(metrics.length);
  });

  it("o avatar existe em public/", () => {
    expect(existsSync(publicFile(hero.avatar.src))).toBe(true);
  });

  it("avatar e currículo não trazem TODO no texto do arquivo", () => {
    const resume = hero.links.find((link) => link.href.endsWith(".pdf"));
    for (const href of [hero.avatar.src, resume!.href]) {
      expect(readFileSync(publicFile(href)).toString("latin1")).not.toMatch(/TODO(?!S)/);
    }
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
