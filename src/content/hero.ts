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
  // SIMULADO: avatar neutro até a #10 trazer a foto.
  avatar: { src: "/avatar-todo.svg", alt: "Avatar neutro ilustrativo" },
  role: "Engenheiro de Software Backend",
  // SIMULADO: frase de exemplo até a #10.
  tagline: "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor.",
  actions: [
    { label: "Falar comigo", target: "contato", emphasis: "primary" },
    { label: "Ver projetos", target: "projetos", emphasis: "secondary" },
  ],
  linksLabel: "Perfis e currículo",
  links: [
    { label: "GitHub", href: "https://github.com/juliocesarfs" },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/juliocesarafs/" },
    // SIMULADO: PDF provisório até a #10 trazer o currículo.
    { label: "Currículo", href: "/curriculo-todo.pdf" },
  ],
  terminal: {
    title: "backend.log",
    lines: [
      { kind: "command", text: "whoami" },
      { kind: "output", text: "backend-engineer" },
      { kind: "command", text: "cat foco.txt" },
      { kind: "output", text: "APIs, sistemas distribuídos, bancos de dados, cloud" },
      { kind: "command", text: "tail -n 1 app.log" },
      // SIMULADO: linha de log de exemplo.
      { kind: "output", text: "[info] lorem ipsum dolor sit amet" },
    ],
  },
};
