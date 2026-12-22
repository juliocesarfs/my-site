import type { Page } from "@playwright/test";
import { contrastRatio, parseColor } from "./color";

export interface NavPixelContrast {
  readonly label: string;
  readonly scrollY: number;
  readonly ratio: number;
}

/** Esconde só os glifos da nav: `color` continua legível e o fundo fica exposto. */
export async function exposeNavBackground(page: Page): Promise<void> {
  await page.addStyleTag({
    content: ".site-nav * { -webkit-text-fill-color: transparent !important; }",
  });
}

/**
 * Mede na tela, na rolagem `scrollY`, o pior contraste entre a cor de cada
 * rótulo visível da nav e os pixels pintados atrás dele (conteúdo, blur e glass).
 */
export async function navPixelContrasts(page: Page, scrollY: number): Promise<NavPixelContrast[]> {
  const { nav, labels } = await page.evaluate(async (top) => {
    window.scrollTo({ top, behavior: "instant" });
    // Dois quadros: um para o destaque reagir à rolagem, outro para pintar.
    for (let i = 0; i < 2; i += 1) await new Promise(requestAnimationFrame);
    const navRect = document.querySelector(".site-nav")!.getBoundingClientRect();
    const list = document.querySelector(".site-nav__list")!.getBoundingClientRect();
    const found = Array.from(document.querySelectorAll(".site-nav a"), (link) => {
      // Caixa do texto, não do link: o anel do link ativo não fica atrás dos glifos.
      const range = document.createRange();
      range.selectNodeContents(link);
      const rect = range.getBoundingClientRect();
      const inList = link.classList.contains("site-nav__link");
      const left = inList ? Math.max(rect.left, list.left) : rect.left;
      const right = inList ? Math.min(rect.right, list.right) : rect.right;
      return {
        label: link.textContent!,
        color: getComputedStyle(link).color,
        x: left - navRect.left,
        y: rect.top - navRect.top,
        width: right - left,
        height: rect.height,
      };
    });
    return {
      nav: { x: navRect.x, y: navRect.y, width: navRect.width, height: navRect.height },
      labels: found.filter((label) => label.width >= 1),
    };
  }, scrollY);

  const png = (await page.screenshot({ clip: nav })).toString("base64");
  const pixels = await page.evaluate(
    async ({ data, areas }) => {
      const image = new Image();
      image.src = `data:image/png;base64,${data}`;
      await image.decode();
      const canvas = new OffscreenCanvas(image.width, image.height);
      const context = canvas.getContext("2d")!;
      context.drawImage(image, 0, 0);
      return areas.map((area) => {
        const { data: rgba } = context.getImageData(
          Math.round(area.x),
          Math.round(area.y),
          Math.max(1, Math.floor(area.width)),
          Math.floor(area.height),
        );
        const colors = new Set<string>();
        for (let i = 0; i < rgba.length; i += 4) {
          colors.add(`rgb(${rgba[i]}, ${rgba[i + 1]}, ${rgba[i + 2]})`);
        }
        return Array.from(colors);
      });
    },
    { data: png, areas: labels },
  );

  return labels.map(({ label, color }, index) => ({
    label,
    scrollY,
    ratio: Math.min(
      ...pixels[index].map((pixel) => contrastRatio(parseColor(color), parseColor(pixel))),
    ),
  }));
}
