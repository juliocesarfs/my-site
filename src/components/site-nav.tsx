"use client";

import { useMemo } from "react";
import type { NavItem } from "@/content/sections";
import { useActiveSection } from "./use-active-section";

interface SiteNavProps {
  readonly items: readonly NavItem[];
  readonly brand: string;
  readonly ariaLabel: string;
}

export function SiteNav({ items, brand, ariaLabel }: SiteNavProps) {
  const ids = useMemo(() => items.map((item) => item.id), [items]);
  const { activeId, selectSection } = useActiveSection(ids);

  return (
    <nav aria-label={ariaLabel} className="site-nav glass">
      <a href={`#${ids[0] ?? ""}`} className="site-nav__brand font-mono">
        {brand}
      </a>
      <ul className="site-nav__list">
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
