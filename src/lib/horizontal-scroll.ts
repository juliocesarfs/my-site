export interface HorizontalScrollInput {
  /** scrollLeft atual do contêiner. */
  readonly scrollLeft: number;
  /** Largura visível do contêiner (clientWidth). */
  readonly viewportWidth: number;
  /** Posição do item no conteúdo do contêiner (independe da rolagem). */
  readonly itemLeft: number;
  readonly itemWidth: number;
}

/**
 * Novo scrollLeft que deixa o item inteiro visível, centralizado no
 * contêiner; `null` quando o item já está inteiro na área visível.
 */
export function scrollLeftToReveal({
  scrollLeft,
  viewportWidth,
  itemLeft,
  itemWidth,
}: HorizontalScrollInput): number | null {
  const visibleStart = scrollLeft;
  const visibleEnd = scrollLeft + viewportWidth;
  if (itemLeft >= visibleStart && itemLeft + itemWidth <= visibleEnd) return null;
  return Math.max(0, itemLeft - (viewportWidth - itemWidth) / 2);
}
