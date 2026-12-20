import { cleanup, act, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { FakeIntersectionObserver } from "@/test/fake-intersection-observer";
import { Reveal } from "./reveal";

function revealOf(text: string): HTMLElement {
  const element = screen.getByText(text).closest("[data-reveal]");
  if (!(element instanceof HTMLElement)) throw new Error("Reveal ausente");
  return element;
}

describe("Reveal", () => {
  afterEach(cleanup);

  beforeEach(() => {
    FakeIntersectionObserver.instances = [];
    vi.stubGlobal("IntersectionObserver", FakeIntersectionObserver);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("começa oculto e só revela quando o alvo entra na viewport", () => {
    render(<Reveal>conteúdo</Reveal>);
    const element = revealOf("conteúdo");
    const [observer] = FakeIntersectionObserver.instances;

    expect(element).toHaveAttribute("data-reveal", "hidden");
    expect(observer.observed.has(element)).toBe(true);

    act(() => observer.trigger(element, false));
    expect(element).toHaveAttribute("data-reveal", "hidden");

    act(() => observer.trigger(element, true));
    expect(element).toHaveAttribute("data-reveal", "visible");
  });

  it("para de observar depois de revelar (anima uma única vez)", () => {
    render(<Reveal>uma vez</Reveal>);
    const element = revealOf("uma vez");
    const [observer] = FakeIntersectionObserver.instances;

    act(() => observer.trigger(element, true));
    expect(observer.disconnected).toBe(true);
  });

  it("desconecta o observer ao desmontar", () => {
    const { unmount } = render(<Reveal>desmonta</Reveal>);
    const [observer] = FakeIntersectionObserver.instances;
    unmount();
    expect(observer.disconnected).toBe(true);
  });

  it("revela sem IntersectionObserver no navegador", async () => {
    vi.stubGlobal("IntersectionObserver", undefined);
    render(<Reveal>sem observer</Reveal>);
    await vi.waitFor(() =>
      expect(revealOf("sem observer")).toHaveAttribute("data-reveal", "visible"),
    );
  });
});
