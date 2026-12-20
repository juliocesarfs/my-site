import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { GlassCard } from "./glass-card";

describe("GlassCard", () => {
  afterEach(cleanup);

  it("renderiza uma div com a superfície glass por padrão", () => {
    render(<GlassCard>texto</GlassCard>);
    const card = screen.getByText("texto");
    expect(card.tagName).toBe("DIV");
    expect(card).toHaveClass("glass", "glass-card");
  });

  it("aceita outro elemento e preserva classes e atributos extras", () => {
    render(
      <GlassCard as="article" className="extra" aria-label="cartão">
        artigo
      </GlassCard>,
    );
    const card = screen.getByRole("article", { name: "cartão" });
    expect(card).toHaveClass("glass", "glass-card", "extra");
    expect(card).toHaveTextContent("artigo");
  });
});
