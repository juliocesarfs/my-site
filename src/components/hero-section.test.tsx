import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { HeroContent } from "@/content/hero";
import type { SectionDefinition } from "@/content/sections";
import { HeroSection } from "./hero-section";

const SECTION: SectionDefinition = {
  id: "inicio",
  region: "main",
  title: "Fulana",
  headingLevel: 1,
};

const CONTENT: HeroContent = {
  avatar: { src: "/foto.svg", alt: "Retrato de Fulana" },
  role: "Cargo de teste",
  tagline: "Frase de teste",
  actions: [
    { label: "Contato", target: "contato", emphasis: "primary" },
    { label: "Projetos", target: "projetos", emphasis: "secondary" },
  ],
  linksLabel: "Perfis",
  links: [
    { label: "Código", href: "https://example.com/codigo" },
    { label: "CV", href: "/cv.pdf" },
  ],
  terminal: {
    title: "log",
    lines: [
      { kind: "command", text: "comando" },
      { kind: "output", text: "saida" },
    ],
  },
};

describe("HeroSection", () => {
  afterEach(cleanup);
  beforeEach(() => {
    render(<HeroSection section={SECTION} content={CONTENT} />);
  });

  it("mostra avatar com alt, nome como h1, cargo e frase vindos dos dados", () => {
    expect(screen.getByRole("img", { name: "Retrato de Fulana" })).toHaveAttribute(
      "src",
      expect.stringContaining("/foto.svg"),
    );
    expect(screen.getByRole("heading", { level: 1, name: "Fulana" })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Fulana" })).toHaveAttribute("id", "inicio");
    expect(screen.getByText("Cargo de teste")).toBeInTheDocument();
    expect(screen.getByText("Frase de teste")).toBeInTheDocument();
  });

  it("as CTAs são âncoras para as seções de destino, na mesma aba", () => {
    for (const [name, href] of [
      ["Contato", "#contato"],
      ["Projetos", "#projetos"],
    ]) {
      const link = screen.getByRole("link", { name });
      expect(link).toHaveAttribute("href", href);
      expect(link).not.toHaveAttribute("target");
    }
  });

  it("todos os links da lista abrem em nova aba com rel seguro", () => {
    const links = within(screen.getByRole("list", { name: "Perfis" })).getAllByRole("link");
    expect(links.map((link) => link.getAttribute("href"))).toEqual([
      "https://example.com/codigo",
      "/cv.pdf",
    ]);
    for (const link of links) {
      expect(link).toHaveAttribute("target", "_blank");
      expect(link).toHaveAttribute("rel", "noopener noreferrer");
    }
  });

  it("o terminal é decorativo: aparece na tela e fica fora da árvore de acessibilidade", () => {
    expect(screen.getByText("comando").closest('[aria-hidden="true"]')).toHaveClass("glass");
    expect(screen.getByText("saida").closest('[aria-hidden="true"]')).not.toBeNull();
  });
});
