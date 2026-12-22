import { expect, test } from "@playwright/test";
import { hero as content } from "../src/content/hero";
import { waitScrollSettled } from "./support/scroll";

const EXTERNAL_LINKS = ["https://github.com/juliocesarfs", "https://www.linkedin.com/in/juliocesarafs/"];

for (const width of [375, 1440]) {
  test.describe(`hero, métricas e sobre em ${width}px`, () => {
    test.use({ viewport: { width, height: 900 } });

    test("mostram todo o conteúdo dentro da largura da tela", async ({ page }) => {
      await page.goto("/");
      const hero = page.locator("#inicio");
      const avatar = hero.getByRole("img");
      await expect(avatar).toHaveAttribute("alt", /\S/);
      await expect
        .poll(() => avatar.evaluate((image: HTMLImageElement) => image.naturalWidth))
        .toBeGreaterThan(0);

      const metrics = page.locator("#metricas li.glass");
      const pieces = [
        avatar,
        hero.getByRole("heading", { level: 1 }),
        hero.locator(".hero__role", { hasText: content.role }),
        hero.getByRole("link", { name: "Falar comigo" }),
        hero.getByRole("link", { name: "Ver projetos" }),
        hero.getByRole("link", { name: "GitHub" }),
        hero.getByRole("link", { name: "LinkedIn" }),
        hero.getByRole("link", { name: /Currículo/ }),
        hero.locator(".terminal"),
        ...(await metrics.all()),
        page.locator("#sobre .glass"),
      ];
      expect(await metrics.count()).toBeGreaterThanOrEqual(3);
      expect(await metrics.count()).toBeLessThanOrEqual(4);
      for (const piece of pieces) {
        await piece.scrollIntoViewIfNeeded();
        await expect(piece).toBeVisible();
        const box = (await piece.boundingBox())!;
        expect(box.x).toBeGreaterThanOrEqual(0);
        expect(box.x + box.width).toBeLessThanOrEqual(width);
        // Texto longo não pode vazar da própria caixa.
        expect(await piece.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(0);
      }
    });

    for (const [label, id] of [
      ["Falar comigo", "contato"],
      ["Ver projetos", "projetos"],
    ]) {
      test(`"${label}" leva a #${id} sem a nav cobrir o título`, async ({ page }) => {
        await page.goto("/");
        await page.locator("#inicio").getByRole("link", { name: label }).click();
        await waitScrollSettled(page, id);
        await expect(page).toHaveURL(new RegExp(`#${id}$`));
        const nav = (await page.getByRole("navigation").boundingBox())!;
        const heading = (await page.locator(`#${id}-titulo`).boundingBox())!;
        expect(heading.y).toBeGreaterThanOrEqual(nav.y + nav.height);
        await expect(
          page.getByRole("navigation").locator('a[aria-current="true"]'),
        ).toHaveAttribute("href", `#${id}`);
      });
    }
  });
}

test("links do hero abrem em nova aba e o currículo é um PDF servido pelo site", async ({ page }) => {
  await page.goto("/");
  const links = page.locator('#inicio a[target="_blank"]');
  const hrefs = await links.evaluateAll((all) => all.map((link) => link.getAttribute("href")!));
  expect(hrefs).toHaveLength(3);
  expect(hrefs).toEqual(expect.arrayContaining(EXTERNAL_LINKS));
  for (const link of await links.all()) {
    await expect(link).toHaveAttribute("rel", "noopener noreferrer");
  }

  const resume = hrefs.find((href) => href.endsWith(".pdf"))!;
  const response = await page.request.get(resume);
  expect(response.status()).toBe(200);
  expect(response.headers()["content-type"]).toBe("application/pdf");
  expect((await response.body()).subarray(0, 5).toString()).toBe("%PDF-");
});

test("teclado alcança CTAs e links do hero com foco visível", async ({ page }) => {
  await page.goto("/");
  const nav = page.getByRole("navigation").getByRole("link");
  await nav.last().focus();
  for (const name of [/Falar comigo/, /Ver projetos/, /GitHub/, /LinkedIn/, /Currículo/]) {
    await page.keyboard.press("Tab");
    const target = page.locator("#inicio").getByRole("link", { name });
    await expect(target).toBeFocused();
    const outline = await target.evaluate((element) => {
      const style = getComputedStyle(element);
      return { style: style.outlineStyle, width: parseFloat(style.outlineWidth) };
    });
    expect(outline.style).toBe("solid");
    expect(outline.width).toBeGreaterThanOrEqual(2);
  }
});
