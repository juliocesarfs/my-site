import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { FakeIntersectionObserver } from "@/test/fake-intersection-observer";
import { ExperienceSection } from "./experience-section";

describe("ExperienceSection", () => {
  beforeEach(() => {
    vi.stubGlobal("IntersectionObserver", FakeIntersectionObserver);
    render(
      <ExperienceSection
        section={{ id: "experiencia", region: "main", title: "Carreira", headingLevel: 2 }}
        experiences={[
          {
            id: "z",
            company: "Empresa Z",
            role: "Cargo Z",
            period: "Período Z",
            highlights: ["z1", "z2"],
          },
          {
            id: "a",
            company: "Empresa A",
            role: "Cargo A",
            period: "Período A",
            highlights: ["a1", "a2", "a3", "a4"],
          },
        ]}
      />,
    );
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it("é uma lista ordenada com empresa, cargo, período e bullets, na ordem dos dados", () => {
    const region = screen.getByRole("region", { name: "Carreira" });
    expect(region).toHaveAttribute("id", "experiencia");
    const timeline = region.querySelector("ol")!;
    const items = Array.from(timeline.children) as HTMLElement[];
    expect(items.map((item) => item.tagName)).toEqual(["LI", "LI"]);

    const expected = [
      { suffix: "Z", highlights: ["z1", "z2"] },
      { suffix: "A", highlights: ["a1", "a2", "a3", "a4"] },
    ];
    items.forEach((item, index) => {
      const { suffix, highlights } = expected[index];
      const scope = within(item);
      expect(scope.getByText(`Empresa ${suffix}`)).toBeInTheDocument();
      expect(scope.getByText(`Período ${suffix}`)).toBeInTheDocument();
      expect(scope.getAllByRole("listitem").map((bullet) => bullet.textContent)).toEqual(
        highlights,
      );
    });
  });

  it("os cargos são h3, logo abaixo do h2 da seção", () => {
    const headings = screen.getAllByRole("heading");
    expect(headings.map((heading) => [heading.tagName, heading.textContent])).toEqual([
      ["H2", "Carreira"],
      ["H3", "Cargo Z"],
      ["H3", "Cargo A"],
    ]);
  });
});
