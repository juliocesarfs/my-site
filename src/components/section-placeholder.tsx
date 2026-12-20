import type { SectionDefinition } from "@/content/sections";
import { GlassCard } from "./glass-card";
import { Reveal } from "./reveal";

interface SectionPlaceholderProps {
  readonly section: SectionDefinition;
}

/** Seção do `main` com título e conteúdo provisório (TODO). */
export function SectionPlaceholder({ section }: SectionPlaceholderProps) {
  const Heading = section.headingLevel === 1 ? "h1" : "h2";
  const headingId = `${section.id}-titulo`;
  const isHero = section.headingLevel === 1;
  const body = (
    <GlassCard className="section-card">
      <p className="text-muted">{section.placeholder}</p>
    </GlassCard>
  );

  return (
    <section id={section.id} aria-labelledby={headingId} className="page-section">
      <Heading
        id={headingId}
        className={isHero ? "hero-title" : "section-title"}
      >
        {section.title}
      </Heading>
      {isHero ? body : <Reveal>{body}</Reveal>}
    </section>
  );
}
