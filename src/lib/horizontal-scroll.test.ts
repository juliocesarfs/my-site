import { describe, expect, it } from "vitest";
import { scrollLeftToReveal } from "./horizontal-scroll";

const base = { viewportWidth: 200, itemWidth: 60 };

describe("scrollLeftToReveal", () => {
  it("não rola quando o item já está inteiro visível", () => {
    expect(scrollLeftToReveal({ ...base, scrollLeft: 0, itemLeft: 0 })).toBeNull();
    expect(scrollLeftToReveal({ ...base, scrollLeft: 100, itemLeft: 240 })).toBeNull();
  });

  it("centraliza item fora à direita", () => {
    expect(scrollLeftToReveal({ ...base, scrollLeft: 0, itemLeft: 400 })).toBe(330);
  });

  it("centraliza item cortado na borda direita", () => {
    expect(scrollLeftToReveal({ ...base, scrollLeft: 0, itemLeft: 170 })).toBe(100);
  });

  it("volta para item fora à esquerda, sem passar de zero", () => {
    expect(scrollLeftToReveal({ ...base, scrollLeft: 300, itemLeft: 250 })).toBe(180);
    expect(scrollLeftToReveal({ ...base, scrollLeft: 300, itemLeft: 10 })).toBe(0);
  });
});
