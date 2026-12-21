import type { SectionDefinition } from "@/content/sections";

export function sectionHeadingId(section: SectionDefinition): string {
  return `${section.id}-titulo`;
}

/** Título da seção, no nível definido pelo registro. */
export function SectionHeading({ section }: { readonly section: SectionDefinition }) {
  const isHero = section.headingLevel === 1;
  const Heading = isHero ? "h1" : "h2";
  return (
    <Heading
      id={sectionHeadingId(section)}
      className={isHero ? "hero-title" : "section-title"}
    >
      {section.title}
    </Heading>
  );
}
