// Conteúdo do hero. O nome é o título da seção "inicio" em sections.ts.
import type { SectionId } from "./sections";

export interface HeroAction {
  readonly label: string;
  /** Seção de destino da âncora. */
  readonly target: SectionId;
  readonly emphasis: "primary" | "secondary";
}

export interface HeroLink {
  readonly label: string;
  /** URL externa ou arquivo em `public/`; sempre abre em nova aba. */
  readonly href: string;
}

export interface TerminalLine {
  readonly kind: "command" | "output";
  readonly text: string;
}

export interface HeroContent {
  readonly avatar: { readonly src: string; readonly alt: string };
  readonly role: string;
  readonly tagline: string;
  readonly actions: readonly HeroAction[];
  readonly linksLabel: string;
  readonly links: readonly HeroLink[];
  /** Detalhe decorativo: fica fora da árvore de acessibilidade. */
  readonly terminal: { readonly title: string; readonly lines: readonly TerminalLine[] };
}

export const hero: HeroContent = {
  // TODO: trocar pela foto real.
  avatar: { src: "/avatar-todo.svg", alt: "TODO: foto de perfil (avatar provisório)" },
  role: "Engenheiro de Software Backend",
  tagline: "TODO: frase de posicionamento, com o que eu construo no backend e qual o impacto.",
  actions: [
    { label: "Falar comigo", target: "contato", emphasis: "primary" },
    { label: "Ver projetos", target: "projetos", emphasis: "secondary" },
  ],
  linksLabel: "Perfis e currículo",
  links: [
    { label: "GitHub", href: "https://github.com/juliocesarfs" },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/juliocesarafs/" },
    // TODO: trocar pelo currículo real.
    { label: "Currículo (TODO: provisório)", href: "/curriculo-todo.pdf" },
  ],
  terminal: {
    title: "backend.log",
    lines: [
      { kind: "command", text: "whoami" },
      { kind: "output", text: "backend-engineer" },
      { kind: "command", text: "cat foco.txt" },
      { kind: "output", text: "APIs, sistemas distribuídos, bancos de dados, cloud" },
      { kind: "command", text: "tail -n 1 app.log" },
      { kind: "output", text: "[info] TODO: linha de log de exemplo" },
    ],
  },
};
