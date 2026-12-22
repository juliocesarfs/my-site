// Textos globais da interface (fora das seções).

export interface SiteContent {
  /** Marca exibida na navegação. */
  readonly brand: string;
  /** Nome acessível da navegação principal. */
  readonly navAriaLabel: string;
}

export const site: SiteContent = {
  brand: "Júlio César",
  navAriaLabel: "Navegação principal",
};
