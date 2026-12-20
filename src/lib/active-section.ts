export interface SectionPosition {
  readonly id: string;
  /** Topo da seção relativo à viewport (getBoundingClientRect().top). */
  readonly top: number;
}

export interface ActiveSectionInput {
  /** Seções na ordem do documento. */
  readonly positions: readonly SectionPosition[];
  /** Linha (px a partir do topo da viewport) que a seção precisa cruzar. */
  readonly threshold: number;
  readonly viewportHeight: number;
  /** A página está rolada até o fim. */
  readonly atBottom: boolean;
}

/**
 * Escolhe a seção ativa: a última cujo topo já cruzou a linha de referência.
 * No fim da página, a última seção visível vence, porque seções curtas no
 * final nunca chegam à linha.
 */
export function pickActiveSection({
  positions,
  threshold,
  viewportHeight,
  atBottom,
}: ActiveSectionInput): string | null {
  if (positions.length === 0) return null;

  if (atBottom) {
    const visible = positions.filter((p) => p.top < viewportHeight);
    if (visible.length > 0) return visible[visible.length - 1].id;
  }

  const crossed = positions.filter((p) => p.top <= threshold);
  if (crossed.length === 0) return positions[0].id;
  return crossed[crossed.length - 1].id;
}
