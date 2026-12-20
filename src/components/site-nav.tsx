"use client";

import { useEffect, useMemo, useRef } from "react";
import type { NavItem } from "@/content/sections";
import { scrollLeftToReveal } from "@/lib/horizontal-scroll";
import { useActiveSection } from "./use-active-section";

interface SiteNavProps {
  readonly items: readonly NavItem[];
  readonly brand: string;
  readonly ariaLabel: string;
}

/** Rola a lista da pílula (só na horizontal) até o link ativo ficar visível. */
function revealActiveLink(list: HTMLUListElement | null) {
  const link = list?.querySelector<HTMLElement>('[aria-current="true"]');
  if (!list || !link) return;
  const listRect = list.getBoundingClientRect();
  const linkRect = link.getBoundingClientRect();
  const target = scrollLeftToReveal({
    scrollLeft: list.scrollLeft,
    viewportWidth: list.clientWidth,
    itemLeft: linkRect.left - listRect.left + list.scrollLeft,
    itemWidth: linkRect.width,
  });
  if (target !== null) list.scrollLeft = target;
}

export function SiteNav({ items, brand, ariaLabel }: SiteNavProps) {
  const ids = useMemo(() => items.map((item) => item.id), [items]);
  const { activeId, selectSection } = useActiveSection(ids);
  const listRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    revealActiveLink(listRef.current);
  }, [activeId]);

  return (
    <nav aria-label={ariaLabel} className="site-nav glass">
      <a href={`#${ids[0] ?? ""}`} className="site-nav__brand font-mono">
        {brand}
      </a>
      <ul ref={listRef} className="site-nav__list">
        {items.map((item) => {
          const active = item.id === activeId;
          return (
            <li key={item.id}>
              <a
                href={`#${item.id}`}
                className="site-nav__link"
                aria-current={active ? "true" : undefined}
                onClick={() => selectSection(item.id)}
              >
                {item.label}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
