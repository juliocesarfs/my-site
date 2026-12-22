import type { ReactNode } from "react";
import type { SectionDefinition } from "@/content/sections";
import { Reveal } from "./reveal";
import { SectionHeading, sectionHeadingId } from "./section-heading";

interface PageSectionProps {
  readonly section: SectionDefinition;
  readonly children: ReactNode;
}

/** Seção do `main` abaixo do hero: título e conteúdo revelado no scroll. */
export function PageSection({ section, children }: PageSectionProps) {
  return (
    <section
      id={section.id}
      aria-labelledby={sectionHeadingId(section)}
      className="page-section"
    >
      <SectionHeading section={section} />
      <Reveal>{children}</Reveal>
    </section>
  );
}
