import type { Metric } from "@/content/metrics";
import type { SectionDefinition } from "@/content/sections";
import { GlassCard } from "./glass-card";
import { PageSection } from "./page-section";

interface MetricsSectionProps {
  readonly section: SectionDefinition;
  readonly metrics: readonly Metric[];
}

export function MetricsSection({ section, metrics }: MetricsSectionProps) {
  return (
    <PageSection section={section}>
      <ul className="metrics-grid">
        {metrics.map((metric) => (
          <GlassCard as="li" key={metric.id} className="metric">
            <p className="metric__value font-mono">{metric.value}</p>
            <p className="metric__label text-muted">{metric.label}</p>
          </GlassCard>
        ))}
      </ul>
    </PageSection>
  );
}
