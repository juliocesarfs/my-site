import { expect, test, type Page } from "@playwright/test";

const NAV_IDS = ["inicio", "metricas", "sobre", "stack", "experiencia", "projetos", "contato"];

async function currentHrefs(page: Page) {
  return page
    .getByRole("navigation")
    .locator('li a[aria-current="true"]')
    .evaluateAll((links) => links.map((link) => link.getAttribute("href")));
}

/**
 * Espera a rolagem do clique chegar ao destino e parar. Primeiro o título
 * precisa entrar na viewport (sob carga, a rolagem suave pode começar com
 * atraso e dois scrollY iguais antes dela não provam nada); depois, dois
 * scrollY iguais com 200 ms de intervalo.
 */
async function waitScrollSettled(page: Page, id: string) {
  await expect
    .poll(async () => {
      const box = await page.locator(`#${id}-titulo`).boundingBox();
      return box !== null && box.y + box.height <= page.viewportSize()!.height;
    })
    .toBe(true);
  await expect
    .poll(async () => {
      const first = await page.evaluate(() => window.scrollY);
      await page.waitForTimeout(200);
      const second = await page.evaluate(() => window.scrollY);
      return first === second;
    })
    .toBe(true);
}

test.describe("navegação por âncora", () => {
  for (const id of ["sobre", "experiencia", "contato"]) {
    test(`clicar em #${id} leva à seção, destaca o link e não cobre o título`, async ({ page }) => {
      await page.goto("/");
      const nav = page.getByRole("navigation");
      await nav.locator(`li a[href="#${id}"]`).click();
      await waitScrollSettled(page, id);

      await expect(page).toHaveURL(new RegExp(`#${id}$`));
      await expect.poll(() => currentHrefs(page)).toEqual([`#${id}`]);

      const navBox = await nav.boundingBox();
      const heading = await page.locator(`#${id}-titulo`).boundingBox();
      const viewport = page.viewportSize()!;
      expect(navBox && heading).toBeTruthy();
      expect(heading!.y).toBeGreaterThanOrEqual(navBox!.y + navBox!.height);
      expect(heading!.y + heading!.height).toBeLessThanOrEqual(viewport.height);
    });
  }

  test("rolar manualmente move o destaque e mantém um único aria-current", async ({ page }) => {
    await page.goto("/");
    await expect.poll(() => currentHrefs(page)).toEqual(["#inicio"]);

    for (const id of ["stack", "metricas", "projetos"]) {
      await page.evaluate((target) => {
        const element = document.getElementById(target)!;
        const top = element.getBoundingClientRect().top + window.scrollY;
        window.scrollTo({ top: top - 60, behavior: "instant" });
      }, id);
      await expect.poll(() => currentHrefs(page)).toEqual([`#${id}`]);
    }
  });

  test("toda âncora da navegação aponta para uma seção existente", async ({ page }) => {
    await page.goto("/");
    const hrefs = await page
      .getByRole("navigation")
      .locator("li a")
      .evaluateAll((links) => links.map((link) => link.getAttribute("href")));
    expect(hrefs).toEqual(NAV_IDS.map((id) => `#${id}`));
    for (const id of NAV_IDS) await expect(page.locator(`#${id}`)).toHaveCount(1);
  });
});

/** Fração da largura do link ativo visível dentro da lista rolável da pílula. */
async function activeLinkVisibleRatio(page: Page) {
  return page.evaluate(() => {
    const list = document.querySelector(".site-nav__list")!.getBoundingClientRect();
    const link = document
      .querySelector('.site-nav__list a[aria-current="true"]')!
      .getBoundingClientRect();
    const visible = Math.min(link.right, list.right) - Math.max(link.left, list.left);
    return Math.max(0, visible) / link.width;
  });
}

test.describe("navegação em 375 px", () => {
  test.use({ viewport: { width: 375, height: 900 } });

  test("carga direta em /#contato deixa o link ativo visível na pílula", async ({ page }) => {
    await page.goto("/#contato");
    await expect.poll(() => currentHrefs(page)).toEqual(["#contato"]);
    await expect.poll(() => activeLinkVisibleRatio(page)).toBeGreaterThanOrEqual(0.99);
  });

  test("rolagem manual mantém o link ativo visível na pílula", async ({ page }) => {
    await page.goto("/");
    for (const id of ["experiencia", "projetos", "metricas", "contato"]) {
      await page.evaluate((target) => {
        const element = document.getElementById(target)!;
        const top = element.getBoundingClientRect().top + window.scrollY;
        window.scrollTo({ top: top - 60, behavior: "instant" });
      }, id);
      await expect.poll(() => currentHrefs(page)).toEqual([`#${id}`]);
      await expect.poll(() => activeLinkVisibleRatio(page)).toBeGreaterThanOrEqual(0.99);
    }
  });

  test("clicar em âncora não deixa a nav cobrir o título", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("navigation").locator('li a[href="#sobre"]').click();
    await waitScrollSettled(page, "sobre");
    const navBox = await page.getByRole("navigation").boundingBox();
    const heading = await page.locator("#sobre-titulo").boundingBox();
    expect(heading!.y).toBeGreaterThanOrEqual(navBox!.y + navBox!.height);
  });
});
