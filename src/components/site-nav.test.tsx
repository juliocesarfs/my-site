import { cleanup, act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { NavItem } from "@/content/sections";
import { SCROLL_SETTLE_MS } from "./use-active-section";
import { SiteNav } from "./site-nav";

const ITEMS: NavItem[] = [
  { id: "inicio", label: "Início" },
  { id: "sobre", label: "Sobre" },
  { id: "contato", label: "Contato" },
];

const tops = new Map<string, number>();

function setTops(next: Record<string, number>) {
  for (const [id, top] of Object.entries(next)) tops.set(id, top);
}

function scroll() {
  act(() => {
    window.dispatchEvent(new Event("scroll"));
  });
}

function link(name: string) {
  return screen.getByRole("link", { name });
}

function currentLinks() {
  return screen
    .getAllByRole("link")
    .filter((element) => element.getAttribute("aria-current") === "true")
    .map((element) => element.textContent);
}

describe("SiteNav", () => {
  afterEach(cleanup);

  beforeEach(() => {
    tops.clear();
    for (const item of ITEMS) {
      const section = document.createElement("section");
      section.id = item.id;
      section.getBoundingClientRect = () =>
        DOMRect.fromRect({ x: 0, y: tops.get(item.id) ?? 0, width: 100, height: 100 });
      document.body.appendChild(section);
    }
    // Página mais alta que a viewport e rolada no topo: não está no fim.
    Object.defineProperty(document.documentElement, "scrollHeight", {
      configurable: true,
      value: 10_000,
    });
    setTops({ inicio: 0, sobre: 900, contato: 1800 });
  });

  afterEach(() => {
    document.querySelectorAll("section").forEach((section) => section.remove());
  });

  function renderNav() {
    return render(<SiteNav items={ITEMS} brand="Marca" ariaLabel="Principal" />);
  }

  it("gera as âncoras a partir dos itens recebidos", () => {
    renderNav();
    expect(screen.getByRole("navigation", { name: "Principal" })).toBeInTheDocument();
    expect(link("Início")).toHaveAttribute("href", "#inicio");
    expect(link("Sobre")).toHaveAttribute("href", "#sobre");
    expect(link("Contato")).toHaveAttribute("href", "#contato");
  });

  it("destaca a primeira seção no topo da página", () => {
    renderNav();
    expect(currentLinks()).toEqual(["Início"]);
  });

  it("move o destaque ao rolar manualmente, com um único aria-current", async () => {
    renderNav();
    setTops({ inicio: -900, sobre: 0, contato: 900 });
    scroll();
    await waitFor(() => expect(currentLinks()).toEqual(["Sobre"]));
  });

  it("destaca a seção clicada mesmo durante a rolagem até ela", async () => {
    renderNav();
    fireEvent.click(link("Contato"));
    expect(currentLinks()).toEqual(["Contato"]);

    // Rolagem suave passando por "sobre": o alvo clicado continua ativo.
    setTops({ inicio: -900, sobre: 0, contato: 900 });
    scroll();
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(currentLinks()).toEqual(["Contato"]);
  });

  it("volta a seguir o scroll depois que a rolagem do clique assenta", async () => {
    renderNav();
    fireEvent.click(link("Contato"));
    await new Promise((resolve) => setTimeout(resolve, SCROLL_SETTLE_MS + 50));

    setTops({ inicio: -900, sobre: 0, contato: 900 });
    scroll();
    await waitFor(() => expect(currentLinks()).toEqual(["Sobre"]));
  });
});
