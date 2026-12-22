import type { SectionDefinition } from "@/content/sections";
import type { StackCategory } from "@/content/stack";
import { GlassCard } from "./glass-card";
import { PageSection } from "./page-section";

interface StackSectionProps {
  readonly section: SectionDefinition;
  readonly categories: readonly StackCategory[];
}

export function StackSection({ section, categories }: StackSectionProps) {
  const filled = categories.filter((category) => category.technologies.length > 0);
  return (
    <PageSection section={section}>
      <div className="stack-grid">
        {filled.map((category) => (
          <GlassCard key={category.id} className="stack-category">
            <h3 className="stack-category__label font-mono">{category.label}</h3>
            <ul className="stack-category__list font-mono">
              {category.technologies.map((technology) => (
                <li key={technology} className="stack-tag">
                  {technology}
                </li>
              ))}
            </ul>
          </GlassCard>
        ))}
      </div>
    </PageSection>
  );
}
