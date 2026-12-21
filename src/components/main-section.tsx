import { about } from "@/content/about";
import { hero } from "@/content/hero";
import { metrics } from "@/content/metrics";
import type { SectionDefinition } from "@/content/sections";
import { AboutSection } from "./about-section";
import { HeroSection } from "./hero-section";
import { MetricsSection } from "./metrics-section";
import { SectionPlaceholder } from "./section-placeholder";

/** Escolhe o componente de cada seção; as ainda sem conteúdo usam o provisório. */
export function MainSection({ section }: { readonly section: SectionDefinition }) {
  switch (section.id) {
    case "inicio":
      return <HeroSection section={section} content={hero} />;
    case "metricas":
      return <MetricsSection section={section} metrics={metrics} />;
    case "sobre":
      return <AboutSection section={section} content={about} />;
    default:
      return <SectionPlaceholder section={section} />;
  }
}
