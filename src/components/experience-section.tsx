import type { Experience } from "@/content/experience";
import type { SectionDefinition } from "@/content/sections";
import { GlassCard } from "./glass-card";
import { PageSection } from "./page-section";

interface ExperienceSectionProps {
  readonly section: SectionDefinition;
  readonly experiences: readonly Experience[];
}

/** Timeline: a linha e os marcadores são só CSS (decorativos). */
export function ExperienceSection({ section, experiences }: ExperienceSectionProps) {
  return (
    <PageSection section={section}>
      <ol className="timeline">
        {experiences.map((experience) => (
          <li key={experience.id} className="timeline__item">
            <GlassCard className="experience">
              <h3 className="experience__role">{experience.role}</h3>
              <p className="experience__company">{experience.company}</p>
              <p className="experience__period font-mono text-muted">{experience.period}</p>
              <ul className="experience__highlights">
                {experience.highlights.map((highlight) => (
                  <li key={highlight}>{highlight}</li>
                ))}
              </ul>
            </GlassCard>
          </li>
        ))}
      </ol>
    </PageSection>
  );
}
