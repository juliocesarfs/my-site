import { describe, expect, it } from "vitest";
import {
  getSection,
  navItems,
  sections,
  sectionsIn,
  type SectionDefinition,
} from "./sections";

const EXPECTED_ORDER = [
  "navegacao",
  "inicio",
  "metricas",
  "sobre",
  "stack",
  "experiencia",
  "projetos",
  "contato",
  "rodape",
];

describe("registro de seções", () => {
  it("tem as 9 seções do épico, na ordem", () => {
    expect(sections.map((section) => section.id)).toEqual(EXPECTED_ORDER);
  });

  it("usa ids únicos e válidos como âncora", () => {
    const ids = sections.map((section) => section.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(id).toMatch(/^[a-z][a-z0-9-]*$/);
  });

  it("navegação no header, rodapé no footer e o resto no main", () => {
    expect(getSection("header").id).toBe("navegacao");
    expect(getSection("footer").id).toBe("rodape");
    expect(sectionsIn("main").map((section) => section.id)).toEqual(
      EXPECTED_ORDER.slice(1, -1),
    );
  });

  it("só o hero usa h1", () => {
    const h1 = sectionsIn("main").filter((section) => section.headingLevel === 1);
    expect(h1.map((section) => section.id)).toEqual(["inicio"]);
  });

  it("deriva a navegação do registro, na mesma ordem", () => {
    const withLabel = sections.filter((section) => "navLabel" in section);
    expect(navItems.map((item) => item.id)).toEqual(
      withLabel.map((section) => section.id),
    );
    expect(navItems.map((item) => item.id)).toEqual(EXPECTED_ORDER.slice(1, -1));
  });

  it("marca com TODO cada seção ainda provisória, e só elas têm placeholder", () => {
    const all: readonly SectionDefinition[] = sections;
    const withPlaceholder = all.filter((section) => section.placeholder !== undefined);
    expect(withPlaceholder.map((section) => section.id)).toEqual([
      "stack",
      "experiencia",
      "projetos",
      "contato",
      "rodape",
    ]);
    for (const section of withPlaceholder) expect(section.placeholder).toMatch(/TODO/);
  });
});
