import type { Page } from "@playwright/test";
import { contrastRatio, over, parseColor, withAlpha, type Rgba } from "./color";

export interface TextContrast {
  readonly text: string;
  readonly ratio: number;
}

/**
 * Contraste de todo elemento com texto próprio dentro de `scope`, na pior
 * composição: fundos dos ancestrais sobre a página e sobre cada blob na
 * opacidade máxima. Falha se encontrar imagem de fundo ou `opacity` menor que 1,
 * que o cálculo não modela.
 */
export async function textContrasts(page: Page, scope: string): Promise<TextContrast[]> {
  const { samples, pageBg, blobs } = await page.evaluate((selector) => {
    const withText = Array.from(document.querySelectorAll(selector)).filter((element) =>
      Array.from(element.childNodes).some(
        (node) => node.nodeType === Node.TEXT_NODE && node.textContent!.trim() !== "",
      ),
    );
    return {
      samples: withText.map((element) => {
        const layers: string[] = [];
        for (let node: Element | null = element; node && node !== document.body; node = node.parentElement) {
          const style = getComputedStyle(node);
          if (style.backgroundImage !== "none") {
            throw new Error(`Imagem de fundo não modelada em ${node.className}`);
          }
          if (Number(style.opacity) < 1) {
            throw new Error(`opacity ${style.opacity} não modelada em ${node.className}`);
          }
          layers.push(style.backgroundColor);
        }
        return {
          text: element.textContent!.trim(),
          color: getComputedStyle(element).color,
          layers: layers.reverse(),
        };
      }),
      pageBg: getComputedStyle(document.body).backgroundColor,
      blobs: Array.from(document.querySelectorAll(".bg-blob"), (blob) => {
        const style = getComputedStyle(blob);
        return { color: style.backgroundColor, opacity: Number(style.opacity) };
      }),
    };
  }, scope);

  const base = parseColor(pageBg);
  const backdrops: Rgba[] = [
    base,
    ...blobs.map((blob) => over(withAlpha(parseColor(blob.color), blob.opacity), base)),
  ];
  return samples.map(({ text, color, layers }) => ({
    text,
    ratio: Math.min(
      ...backdrops.map((backdrop) => {
        const surface = layers.reduce((below, layer) => over(parseColor(layer), below), backdrop);
        return contrastRatio(parseColor(color), surface);
      }),
    ),
  }));
}
