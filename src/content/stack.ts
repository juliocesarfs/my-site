// Tecnologias por categoria. TODO: lista real do operador.

export interface StackCategory {
  readonly id: string;
  readonly label: string;
  /** Categoria sem tecnologias não aparece na página. */
  readonly technologies: readonly string[];
}

export const stack: readonly StackCategory[] = [
  { id: "linguagens", label: "Linguagens", technologies: ["TODO: linguagem"] },
  { id: "frameworks", label: "Frameworks", technologies: ["TODO: framework"] },
  { id: "bancos", label: "Bancos de dados", technologies: ["TODO: banco de dados"] },
  { id: "mensageria", label: "Mensageria", technologies: ["TODO: fila ou broker"] },
  { id: "cloud", label: "Cloud e infra", technologies: ["TODO: provedor", "TODO: ferramenta"] },
  { id: "observabilidade", label: "Observabilidade", technologies: ["TODO: ferramenta"] },
];
