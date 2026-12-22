// Tecnologias por categoria.
// SIMULADO: as tecnologias são fictícias até a #10 trazer a lista real.

export interface StackCategory {
  readonly id: string;
  readonly label: string;
  /** Categoria sem tecnologias não aparece na página. */
  readonly technologies: readonly string[];
}

export const stack: readonly StackCategory[] = [
  { id: "linguagens", label: "Linguagens", technologies: ["Lorem Lang", "Ipsum Script"] },
  { id: "frameworks", label: "Frameworks", technologies: ["Dolor Framework", "Sit Boot"] },
  { id: "bancos", label: "Bancos de dados", technologies: ["Amet SQL", "Lorem Cache"] },
  { id: "mensageria", label: "Mensageria", technologies: ["Ipsum Queue"] },
  { id: "cloud", label: "Cloud e infra", technologies: ["Dolor Cloud", "Sit Containers"] },
  { id: "observabilidade", label: "Observabilidade", technologies: ["Amet Metrics", "Lorem Logs"] },
];
