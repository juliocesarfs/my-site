// Registro das seções da home, na ordem em que aparecem na página.
// Os textos são provisórios (TODO) até as fatias de conteúdo (S2–S4).

export type SectionRegion = "header" | "main" | "footer";

export interface SectionDefinition {
  /** Âncora estável usada no `id` do elemento e no `href` da navegação. */
  readonly id: string;
  readonly region: SectionRegion;
  readonly title: string;
  /** Rótulo na navegação; ausente quando a seção não aparece nela. */
  readonly navLabel?: string;
  /** Nível do título da seção (só para seções do `main`). */
  readonly headingLevel?: 1 | 2;
  /** Texto provisório; a navegação não tem (usa `site`). */
  readonly placeholder?: string;
}

export const sections = [
  {
    id: "navegacao",
    region: "header",
    title: "Navegação",
  },
  {
    id: "inicio",
    region: "main",
    title: "TODO: Seu Nome — Engenheiro de Software Backend",
    navLabel: "Início",
    headingLevel: 1,
    placeholder: "TODO: frase de posicionamento, CTAs e links (fatia 2).",
  },
  {
    id: "metricas",
    region: "main",
    title: "Métricas de impacto",
    navLabel: "Métricas",
    headingLevel: 2,
    placeholder: "TODO: faixa com 3 a 4 números de impacto (fatia 2).",
  },
  {
    id: "sobre",
    region: "main",
    title: "Sobre",
    navLabel: "Sobre",
    headingLevel: 2,
    placeholder: "TODO: parágrafo sobre foco técnico (fatia 2).",
  },
  {
    id: "stack",
    region: "main",
    title: "Stack",
    navLabel: "Stack",
    headingLevel: 2,
    placeholder: "TODO: tecnologias agrupadas por categoria (fatia 3).",
  },
  {
    id: "experiencia",
    region: "main",
    title: "Experiência",
    navLabel: "Experiência",
    headingLevel: 2,
    placeholder: "TODO: timeline de experiência com métricas (fatia 3).",
  },
  {
    id: "projetos",
    region: "main",
    title: "Projetos",
    navLabel: "Projetos",
    headingLevel: 2,
    placeholder: "TODO: grid de projetos (fatia 4).",
  },
  {
    id: "contato",
    region: "main",
    title: "Contato",
    navLabel: "Contato",
    headingLevel: 2,
    placeholder: "TODO: e-mail e redes (fatia 4).",
  },
  {
    id: "rodape",
    region: "footer",
    title: "Rodapé",
    placeholder: "TODO: copyright · feito com Next.js (fatia 4).",
  },
] as const satisfies readonly SectionDefinition[];

export type SectionId = (typeof sections)[number]["id"];

export interface NavItem {
  readonly id: SectionId;
  readonly label: string;
}

export function sectionsIn(region: SectionRegion): SectionDefinition[] {
  return sections.filter((section) => section.region === region);
}

export function getSection(region: "header" | "footer"): SectionDefinition {
  const found = sections.find((section) => section.region === region);
  if (!found) throw new Error(`Registro sem seção de ${region}`);
  return found;
}

/** Itens da navegação, derivados do registro e na mesma ordem. */
export const navItems: readonly NavItem[] = sections.flatMap((section) =>
  "navLabel" in section ? [{ id: section.id, label: section.navLabel }] : [],
);
