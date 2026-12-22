import type { AboutContent } from "@/content/about";
import type { SectionDefinition } from "@/content/sections";
import { GlassCard } from "./glass-card";
import { PageSection } from "./page-section";

interface AboutSectionProps {
  readonly section: SectionDefinition;
  readonly content: AboutContent;
}

export function AboutSection({ section, content }: AboutSectionProps) {
  return (
    <PageSection section={section}>
      <GlassCard className="about">
        {content.paragraphs.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </GlassCard>
    </PageSection>
  );
}
