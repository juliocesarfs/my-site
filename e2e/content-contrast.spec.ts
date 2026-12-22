import { expect, test } from "@playwright/test";
import { textContrasts } from "./support/content-contrast";
import { exposeNavBackground, navPixelContrasts, type NavPixelContrast } from "./support/nav-pixels";
import { disableBackdropFilter } from "./support/no-backdrop-filter";

const AA_NORMAL_TEXT = 4.5;
const SCROLL_STEP = 20;
const SCOPE = "#inicio *, #metricas *, #sobre *";

// Fundo parado: a medição não depende do instante da animação.
test.use({ reducedMotion: "reduce" });

for (const glass of [true, false]) {
  test(`todo texto do hero, métricas e sobre tem contraste AA ${glass ? "com" : "sem"} backdrop-filter`, async ({
    page,
  }) => {
    if (!glass) await disableBackdropFilter(page);
    await page.goto("/");
    const contrasts = await textContrasts(page, SCOPE);
    const texts = contrasts.map((sample) => sample.text);
    // O coletor precisa ter visto cada tipo de superfície da fatia.
    expect(texts).toEqual(
      expect.arrayContaining(["Falar comigo", "Ver projetos", "GitHub", "whoami", "XX%", "Sobre"]),
    );
    expect(contrasts.filter((sample) => sample.ratio < AA_NORMAL_TEXT)).toEqual([]);
  });
}

for (const width of [375, 1440]) {
  test(`nav mantém AA nos pixels da tela enquanto o conteúdo passa por baixo em ${width}px`, async ({
    page,
  }) => {
    test.setTimeout(120_000);
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    await exposeNavBackground(page);
    const end = await page.evaluate(
      () => document.getElementById("stack")!.getBoundingClientRect().top + window.scrollY,
    );

    const contrasts: NavPixelContrast[] = [];
    for (let scrollY = 0; scrollY <= end; scrollY += SCROLL_STEP) {
      contrasts.push(...(await navPixelContrasts(page, scrollY)));
    }
    const worst = contrasts.reduce((a, b) => (b.ratio < a.ratio ? b : a));
    test.info().annotations.push({
      type: "pior contraste",
      description: `${worst.ratio.toFixed(2)} em "${worst.label}", scrollY ${worst.scrollY} (${contrasts.length} amostras)`,
    });
    expect(contrasts.filter((sample) => sample.ratio < AA_NORMAL_TEXT)).toEqual([]);
  });
}
