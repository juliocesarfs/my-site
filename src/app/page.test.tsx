import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { about } from "@/content/about";
import { experiences } from "@/content/experience";
import { hero } from "@/content/hero";
import { metrics } from "@/content/metrics";
import { navItems, sections, sectionsIn } from "@/content/sections";
import { stack } from "@/content/stack";
import { FakeIntersectionObserver } from "@/test/fake-intersection-observer";
import Home from "./page";

describe("Home", () => {
  afterEach(cleanup);

  beforeEach(() => {
    vi.stubGlobal("IntersectionObserver", FakeIntersectionObserver);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("mostra as 9 seções do registro, na ordem, com id estável", () => {
    const { container } = render(<Home />);
    const expected = sections.map((section) => section.id);
    const rendered = Array.from(container.querySelectorAll("[id]"))
      .map((element) => element.id)
      .filter((id) => (expected as string[]).includes(id));
    expect(rendered).toEqual(expected);
  });

  it("usa os landmarks certos para navegação, conteúdo e rodapé", () => {
    const { container } = render(<Home />);
    expect(container.querySelector("header#navegacao nav")).not.toBeNull();
    expect(container.querySelector("footer#rodape")).not.toBeNull();
    expect(container.querySelectorAll("main > section")).toHaveLength(7);
  });

  it("tem um único h1, no hero", () => {
    render(<Home />);
    const h1 = screen.getAllByRole("heading", { level: 1 });
    expect(h1).toHaveLength(1);
    expect(h1[0].closest("section")).toHaveAttribute("id", "inicio");
    expect(h1[0]).toHaveTextContent("Júlio César");
  });

  it("liga cada seção com conteúdo aos seus dados e mantém o provisório nas demais", () => {
    const { container } = render(<Home />);
    const section = (id: string) => container.querySelector(`section#${id}`);
    expect(section("inicio")).toHaveTextContent(hero.tagline);
    const expected = {
      metricas: metrics.map(({ label }) => label),
      sobre: about.paragraphs,
      stack: stack.flatMap(({ technologies }) => technologies),
      experiencia: experiences.map(({ role }) => role),
    };
    for (const [id, texts] of Object.entries(expected)) {
      expect(texts.length).toBeGreaterThan(0);
      for (const text of texts) expect(section(id)).toHaveTextContent(text);
    }
    for (const { id, placeholder } of sectionsIn("main").slice(5)) {
      expect(placeholder).toBeTruthy();
      expect(section(id)).toHaveTextContent(placeholder!);
    }
  });

  it("não mostra TODO na navegação nem nas seções com conteúdo próprio", () => {
    const { container } = render(<Home />);
    const own = sectionsIn("main").filter(({ placeholder }) => placeholder === undefined);
    for (const id of ["navegacao", ...own.map((section) => section.id)]) {
      const region = container.querySelector(`#${id}`)!;
      const alts = Array.from(region.querySelectorAll("img"), (image) => image.alt);
      expect([region.textContent, ...alts].join(" ")).not.toMatch(/TODO(?!S)/);
    }
  });

  it("liga cada âncora da navegação a uma seção existente", () => {
    const { container } = render(<Home />);
    const nav = screen.getByRole("navigation");
    for (const item of navItems) {
      const anchor = nav.querySelector(`li a[href="#${item.id}"]`);
      expect(anchor).toHaveTextContent(item.label);
      expect(container.querySelector(`#${item.id}`)).not.toBeNull();
    }
  });

  it("não contém mais nada do template do create-next-app", () => {
    const { container } = render(<Home />);
    const text = container.textContent ?? "";
    for (const leftover of ["To get started", "Deploy Now"]) {
      expect(text).not.toContain(leftover);
    }
    expect(container.querySelector('img[src*="next.svg"], img[src*="vercel.svg"]')).toBeNull();
  });
});
