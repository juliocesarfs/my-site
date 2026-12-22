// Textos globais da interface (fora das seções). TODO: marca definitiva.

export interface SiteContent {
  /** Marca exibida na navegação. */
  readonly brand: string;
  /** Nome acessível da navegação principal. */
  readonly navAriaLabel: string;
}

export const site: SiteContent = {
  brand: "TODO.dev",
  navAriaLabel: "Navegação principal",
};
