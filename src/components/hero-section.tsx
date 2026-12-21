import Image from "next/image";
import type { HeroContent } from "@/content/hero";
import type { SectionDefinition } from "@/content/sections";
import { SectionHeading, sectionHeadingId } from "./section-heading";
import { TerminalDetail } from "./terminal-detail";

const AVATAR_SIZE = 112;

interface HeroSectionProps {
  readonly section: SectionDefinition;
  readonly content: HeroContent;
}

export function HeroSection({ section, content }: HeroSectionProps) {
  return (
    <section
      id={section.id}
      aria-labelledby={sectionHeadingId(section)}
      className="page-section hero"
    >
      <div className="hero__intro">
        <Image
          src={content.avatar.src}
          alt={content.avatar.alt}
          width={AVATAR_SIZE}
          height={AVATAR_SIZE}
          loading="eager"
          className="hero__avatar"
        />
        <SectionHeading section={section} />
        <p className="hero__role font-mono">{content.role}</p>
        <p className="hero__tagline text-muted">{content.tagline}</p>
        <div className="hero__actions">
          {content.actions.map((action) => (
            <a
              key={action.target}
              href={`#${action.target}`}
              className={`button button--${action.emphasis}`}
            >
              {action.label}
            </a>
          ))}
        </div>
        <ul aria-label={content.linksLabel} className="hero__links font-mono">
          {content.links.map((link) => (
            <li key={link.href}>
              <a href={link.href} target="_blank" rel="noopener noreferrer">
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
      <TerminalDetail {...content.terminal} />
    </section>
  );
}
