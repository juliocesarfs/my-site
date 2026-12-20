import { SectionPlaceholder } from "@/components/section-placeholder";
import { SiteNav } from "@/components/site-nav";
import { getSection, navItems, sectionsIn } from "@/content/sections";
import { site } from "@/content/site";

export default function Home() {
  const header = getSection("header");
  const footer = getSection("footer");

  return (
    <>
      <header id={header.id} className="site-header">
        <SiteNav items={navItems} brand={site.brand} ariaLabel={site.navAriaLabel} />
      </header>
      <main className="page-main">
        {sectionsIn("main").map((section) => (
          <SectionPlaceholder key={section.id} section={section} />
        ))}
      </main>
      <footer id={footer.id} className="site-footer font-mono text-muted">
        {footer.placeholder}
      </footer>
    </>
  );
}
