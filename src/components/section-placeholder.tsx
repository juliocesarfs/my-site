import type { SectionDefinition } from "@/content/sections";
import { GlassCard } from "./glass-card";
import { PageSection } from "./page-section";

interface SectionPlaceholderProps {
  readonly section: SectionDefinition;
}

/** Seção do `main` com título e conteúdo provisório (TODO). */
export function SectionPlaceholder({ section }: SectionPlaceholderProps) {
  return (
    <PageSection section={section}>
      <GlassCard>
        <p className="text-muted">{section.placeholder}</p>
      </GlassCard>
    </PageSection>
  );
}
