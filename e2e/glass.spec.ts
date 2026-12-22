import { expect, test, type Page } from "@playwright/test";
import { contrastRatio, over, parseColor, withAlpha, type Rgba } from "./support/color";
import { disableBackdropFilter } from "./support/no-backdrop-filter";

const AA_NORMAL_TEXT = 4.5;

async function glassStyles(page: Page, selector: string) {
  return page.locator(selector).first().evaluate((element) => {
    const style = getComputedStyle(element);
    return {
      backdrop: style.backdropFilter || style.getPropertyValue("-webkit-backdrop-filter"),
      background: style.backgroundColor,
      border: style.borderTopColor,
    };
  });
}

/** Cores do texto da navegação e do cartão (normal e link ativo). */
async function textSamples(page: Page) {
  return page.evaluate(() => {
    const color = (selector: string) => getComputedStyle(document.querySelector(selector)!).color;
    const active = document.querySelector('.site-nav__link[aria-current="true"]')!;
    return {
      brand: color(".site-nav__brand"),
      link: color('.site-nav__link:not([aria-current="true"])'),
      active: getComputedStyle(active).color,
      activeBg: getComputedStyle(active).backgroundColor,
      card: color(".glass-card p"),
      pageBg: getComputedStyle(document.body).backgroundColor,
      blobs: Array.from(document.querySelectorAll(".bg-blob")).map((blob) => {
        const style = getComputedStyle(blob);
        return { color: style.backgroundColor, opacity: Number(style.opacity) };
      }),
    };
  });
}

/** Piores fundos sob o glass: a página e cada blob na opacidade máxima. */
function worstBackdrops(samples: Awaited<ReturnType<typeof textSamples>>): Rgba[] {
  const page = parseColor(samples.pageBg);
  return [page, ...samples.blobs.map((blob) => over(withAlpha(parseColor(blob.color), blob.opacity), page))];
}

function minContrast(text: string, surfaces: Rgba[]): number {
  return Math.min(...surfaces.map((surface) => contrastRatio(parseColor(text), surface)));
}

test("navegação e GlassCard aplicam o efeito glass", async ({ page }) => {
  await page.goto("/");
  for (const selector of [".site-nav", ".glass-card"]) {
    const styles = await glassStyles(page, selector);
    expect(styles.backdrop).toContain("blur");
    expect(parseColor(styles.background).a).toBeLessThan(1);
    expect(parseColor(styles.border).a).toBeLessThan(1);
  }
});

test("com glass, o texto do GlassCard tem contraste AA na pior composição sobre o fundo", async ({ page }) => {
  await page.goto("/");
  const samples = await textSamples(page);
  const glass = parseColor((await glassStyles(page, ".glass-card")).background);
  const surfaces = worstBackdrops(samples).map((backdrop) => over(glass, backdrop));
  expect(minContrast(samples.card, surfaces)).toBeGreaterThanOrEqual(AA_NORMAL_TEXT);
});

test("com glass, a nav fixa mantém AA com qualquer conteúdo passando por baixo", async ({ page }) => {
  await page.goto("/");
  const samples = await textSamples(page);
  const glass = parseColor((await glassStyles(page, ".site-nav")).background);
  // Limite, em vez de lista de elementos: branco e preto puros sem desfoque.
  // Nenhum conteúdo (texto, botão, foto) pode ser mais claro ou mais escuro.
  const extremes = ["rgb(255, 255, 255)", "rgb(0, 0, 0)"].map(parseColor);
  const backdrops = [...worstBackdrops(samples), ...extremes];
  const surfaces = backdrops.map((backdrop) => over(glass, backdrop));
  const activeSurfaces = surfaces.map((surface) => over(parseColor(samples.activeBg), surface));

  for (const text of [samples.brand, samples.link]) {
    expect(minContrast(text, surfaces)).toBeGreaterThanOrEqual(AA_NORMAL_TEXT);
  }
  expect(minContrast(samples.active, activeSurfaces)).toBeGreaterThanOrEqual(AA_NORMAL_TEXT);
});

test("títulos e rodapé direto sobre o fundo animado têm contraste AA", async ({ page }) => {
  await page.goto("/");
  const samples = await textSamples(page);
  const colors = await page.evaluate(() =>
    ["#inicio-titulo", "#sobre-titulo", "#rodape"].map(
      (selector) => getComputedStyle(document.querySelector(selector)!).color,
    ),
  );
  for (const text of colors) {
    expect(minContrast(text, worstBackdrops(samples))).toBeGreaterThanOrEqual(AA_NORMAL_TEXT);
  }
});

test("sem backdrop-filter, cai para fundo opaco legível (AA)", async ({ page }) => {
  const counter = await disableBackdropFilter(page);
  await page.goto("/");
  expect(counter.rewritten).toBeGreaterThan(0);

  for (const selector of [".site-nav", ".glass-card"]) {
    const styles = await glassStyles(page, selector);
    expect(styles.backdrop === "" || styles.backdrop === "none").toBe(true);
    expect(parseColor(styles.background).a).toBe(1);
  }

  const samples = await textSamples(page);
  const opaque = parseColor((await glassStyles(page, ".site-nav")).background);
  const activeSurface = over(parseColor(samples.activeBg), opaque);
  for (const text of [samples.brand, samples.link, samples.card]) {
    expect(contrastRatio(parseColor(text), opaque)).toBeGreaterThanOrEqual(AA_NORMAL_TEXT);
  }
  expect(contrastRatio(parseColor(samples.active), activeSurface)).toBeGreaterThanOrEqual(
    AA_NORMAL_TEXT,
  );
});
