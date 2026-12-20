"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

interface RevealProps {
  readonly children: ReactNode;
  readonly className?: string;
}

/**
 * Revela o conteúdo ao entrar na viewport. O estado oculto e a transição só
 * existem em `prefers-reduced-motion: no-preference` (globals.css); com
 * movimento reduzido o conteúdo já nasce visível e não anima.
 */
export function Reveal({ children, className }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    if (typeof IntersectionObserver === "undefined") {
      // Navegador sem IntersectionObserver: revela no próximo quadro.
      const frame = requestAnimationFrame(() => setVisible(true));
      return () => cancelAnimationFrame(frame);
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: "0px 0px -10% 0px" },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={className}
      data-reveal={visible ? "visible" : "hidden"}
    >
      {children}
    </div>
  );
}
