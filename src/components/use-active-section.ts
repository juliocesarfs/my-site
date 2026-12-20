"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { pickActiveSection } from "@/lib/active-section";

/** Tempo sem eventos de scroll para considerar a rolagem encerrada. */
export const SCROLL_SETTLE_MS = 150;
/** Folga abaixo do scroll-padding para a seção recém-alcançada contar. */
const THRESHOLD_SLACK_PX = 8;

function readThreshold(): number {
  const padding = parseFloat(
    getComputedStyle(document.documentElement).scrollPaddingTop,
  );
  return (Number.isFinite(padding) ? padding : 0) + THRESHOLD_SLACK_PX;
}

function computeActive(ids: readonly string[]): string | null {
  const positions = ids.flatMap((id) => {
    const element = document.getElementById(id);
    return element ? [{ id, top: element.getBoundingClientRect().top }] : [];
  });
  const root = document.documentElement;
  return pickActiveSection({
    positions,
    threshold: readThreshold(),
    viewportHeight: window.innerHeight,
    atBottom: window.innerHeight + window.scrollY >= root.scrollHeight - 2,
  });
}

/**
 * Acompanha a seção ativa durante o scroll. Depois de um clique na navegação,
 * o alvo clicado fica ativo até a rolagem assentar, para que a rolagem suave
 * não destaque as seções intermediárias nem uma seção curta do fim da página.
 */
export function useActiveSection(ids: readonly string[]) {
  const [activeId, setActiveId] = useState<string | null>(ids[0] ?? null);
  const clickedId = useRef<string | null>(null);
  const settleTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const frame = useRef<number | null>(null);

  const scheduleSettle = useCallback(() => {
    if (settleTimer.current) clearTimeout(settleTimer.current);
    settleTimer.current = setTimeout(() => {
      settleTimer.current = null;
      clickedId.current = null;
    }, SCROLL_SETTLE_MS);
  }, []);

  useEffect(() => {
    const update = () => {
      frame.current = null;
      if (clickedId.current) return;
      setActiveId(computeActive(ids));
    };
    const onScroll = () => {
      if (clickedId.current) scheduleSettle();
      if (frame.current === null) frame.current = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame.current !== null) cancelAnimationFrame(frame.current);
      if (settleTimer.current) clearTimeout(settleTimer.current);
    };
  }, [ids, scheduleSettle]);

  const selectSection = useCallback(
    (id: string) => {
      clickedId.current = id;
      setActiveId(id);
      scheduleSettle();
    },
    [scheduleSettle],
  );

  return { activeId, selectSection };
}
