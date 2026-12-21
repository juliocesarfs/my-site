import type { HeroContent } from "@/content/hero";
import { GlassCard } from "./glass-card";

/** Detalhe temático de terminal: decorativo, invisível a leitores de tela. */
export function TerminalDetail({ title, lines }: HeroContent["terminal"]) {
  return (
    <GlassCard aria-hidden="true" className="terminal font-mono">
      <p className="terminal__title text-muted">{title}</p>
      {lines.map((line, index) => (
        <p key={index} className={`terminal__line terminal__line--${line.kind}`}>
          {line.text}
        </p>
      ))}
      <p className="terminal__line terminal__line--command">
        <span className="terminal__cursor" />
      </p>
    </GlassCard>
  );
}
