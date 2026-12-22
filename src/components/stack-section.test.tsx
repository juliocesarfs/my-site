import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { FakeIntersectionObserver } from "@/test/fake-intersection-observer";
import { StackSection } from "./stack-section";

describe("StackSection", () => {
  beforeEach(() => {
    vi.stubGlobal("IntersectionObserver", FakeIntersectionObserver);
    render(
      <StackSection
        section={{ id: "stack", region: "main", title: "Ferramentas", headingLevel: 2 }}
        categories={[
          { id: "b", label: "Categoria B", technologies: ["b1", "b2"] },
          { id: "vazia", label: "Categoria vazia", technologies: [] },
          { id: "a", label: "Categoria A", technologies: ["a1"] },
        ]}
      />,
    );
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it("mostra cada categoria com as suas tecnologias, na ordem dos dados", () => {
    const region = screen.getByRole("region", { name: "Ferramentas" });
    expect(region).toHaveAttribute("id", "stack");
    const groups = within(region)
      .getAllByRole("heading", { level: 3 })
      .map((heading) => {
        const card = heading.closest<HTMLElement>(".glass")!;
        const items = within(card).getAllByRole("listitem");
        return [heading.textContent, ...items.map((item) => item.textContent)];
      });
    expect(groups).toEqual([
      ["Categoria B", "b1", "b2"],
      ["Categoria A", "a1"],
    ]);
  });

  it("não renderiza categoria vazia, nem título nem card", () => {
    expect(screen.queryByText("Categoria vazia")).toBeNull();
    expect(document.querySelectorAll(".glass")).toHaveLength(2);
  });

  it("usa fonte monoespaçada nos rótulos e nas tecnologias", () => {
    expect(screen.getByText("Categoria A")).toHaveClass("font-mono");
    expect(screen.getByText("a1").closest("ul")).toHaveClass("font-mono");
  });
});
