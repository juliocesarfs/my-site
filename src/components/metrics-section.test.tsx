import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { FakeIntersectionObserver } from "@/test/fake-intersection-observer";
import { AboutSection } from "./about-section";
import { MetricsSection } from "./metrics-section";

describe("seções de métricas e sobre", () => {
  vi.stubGlobal("IntersectionObserver", FakeIntersectionObserver);
  afterEach(cleanup);

  it("mostra um card glass por métrica, na ordem dos dados, com o valor em mono", () => {
    render(
      <MetricsSection
        section={{ id: "metricas", region: "main", title: "Números", headingLevel: 2 }}
        metrics={[
          { id: "b", value: "B%", label: "segunda letra" },
          { id: "a", value: "A/s", label: "primeira letra" },
          { id: "c", value: "C ms", label: "terceira letra" },
        ]}
      />,
    );
    expect(screen.getByRole("region", { name: "Números" })).toHaveAttribute("id", "metricas");
    const cards = screen.getAllByRole("listitem");
    expect(cards.map((card) => card.textContent)).toEqual([
      "B%segunda letra",
      "A/sprimeira letra",
      "C msterceira letra",
    ]);
    for (const card of cards) expect(card).toHaveClass("glass");
    expect(screen.getByText("B%")).toHaveClass("font-mono");
  });

  it("mostra todos os parágrafos do sobre", () => {
    render(
      <AboutSection
        section={{ id: "sobre", region: "main", title: "Quem sou", headingLevel: 2 }}
        content={{ paragraphs: ["primeiro parágrafo", "segundo parágrafo"] }}
      />,
    );
    const region = screen.getByRole("region", { name: "Quem sou" });
    expect(region).toHaveAttribute("id", "sobre");
    expect(Array.from(region.querySelectorAll("p"), (p) => p.textContent)).toEqual([
      "primeiro parágrafo",
      "segundo parágrafo",
    ]);
  });
});
