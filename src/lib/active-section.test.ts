import { describe, expect, it } from "vitest";
import { pickActiveSection, type SectionPosition } from "./active-section";

const VIEWPORT = 800;
const THRESHOLD = 96;

function pick(positions: SectionPosition[], atBottom = false) {
  return pickActiveSection({
    positions,
    threshold: THRESHOLD,
    viewportHeight: VIEWPORT,
    atBottom,
  });
}

describe("pickActiveSection", () => {
  it("sem seções não há ativa", () => {
    expect(pick([])).toBeNull();
  });

  it("no topo da página a primeira seção fica ativa", () => {
    expect(
      pick([
        { id: "a", top: 120 },
        { id: "b", top: 900 },
      ]),
    ).toBe("a");
  });

  it("ativa a última seção cujo topo cruzou a linha", () => {
    expect(
      pick([
        { id: "a", top: -900 },
        { id: "b", top: -10 },
        { id: "c", top: THRESHOLD },
        { id: "d", top: THRESHOLD + 1 },
      ]),
    ).toBe("c");
  });

  it("seção logo abaixo da linha ainda não é ativa", () => {
    expect(
      pick([
        { id: "a", top: -300 },
        { id: "b", top: THRESHOLD + 40 },
      ]),
    ).toBe("a");
  });

  it("no fim da página a última seção visível vence", () => {
    const positions = [
      { id: "a", top: -900 },
      { id: "b", top: 50 },
      { id: "c", top: 500 },
      { id: "d", top: VIEWPORT + 10 },
    ];
    expect(pick(positions, true)).toBe("c");
    expect(pick(positions, false)).toBe("b");
  });
});
