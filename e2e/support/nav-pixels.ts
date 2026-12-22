import type { Page } from "@playwright/test";
import { contrastRatio, parseColor } from "./color";

export interface NavPixelContrast {
  readonly label: string;
  readonly scrollY: number;
  readonly ratio: number;
}

const MAX_CAPTURES = 10;

/** Esconde só os glifos da nav: `color` continua legível e o fundo fica exposto. */
export async function exposeNavBackground(page: Page): Promise<void> {
  await page.addStyleTag({
    content: ".site-nav * { -webkit-text-fill-color: transparent !important; }",
  });
}

/** Posição na tela da nav e do texto de cada rótulo visível, com a cor dele. */
async function readNav(page: Page) {
  return page.evaluate(() => {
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
  });
}

/**
 * Captura a nav junto com as posições dos rótulos. O destaque pode mudar e a
 * lista da pílula rolar entre a leitura e a captura; nesse caso as posições não
 * valem para a imagem, e a captura é refeita.
 */
async function captureNav(page: Page) {
  for (let attempt = 0; attempt < MAX_CAPTURES; attempt += 1) {
    const before = await readNav(page);
    const png = (await page.screenshot({ clip: before.nav })).toString("base64");
    const after = await readNav(page);
    if (JSON.stringify(before) === JSON.stringify(after)) return { png, labels: before.labels };
  }
  throw new Error(`A nav não parou de mudar em ${MAX_CAPTURES} capturas`);
}

/**
 * Mede na tela, na rolagem `scrollY`, o pior contraste entre a cor de cada
 * rótulo visível da nav e os pixels pintados atrás dele (conteúdo, blur e glass).
 */
export async function navPixelContrasts(page: Page, scrollY: number): Promise<NavPixelContrast[]> {
  await page.evaluate(async (top) => {
    window.scrollTo({ top, behavior: "instant" });
    // Dois quadros: um para o destaque reagir à rolagem, outro para pintar.
    for (let i = 0; i < 2; i += 1) await new Promise(requestAnimationFrame);
  }, scrollY);
  const { png, labels } = await captureNav(page);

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
