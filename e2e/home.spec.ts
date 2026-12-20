import { expect, test } from "@playwright/test";

const SECTION_IDS = [
  "navegacao",
  "inicio",
  "metricas",
  "sobre",
  "stack",
  "experiencia",
  "projetos",
  "contato",
  "rodape",
];

test("home mostra as 9 seções na ordem e nada do template", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveTitle(/my-site/);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

  const ids = await page.evaluate((expected) => {
    return Array.from(document.querySelectorAll("[id]"))
      .map((element) => element.id)
      .filter((id) => expected.includes(id));
  }, SECTION_IDS);
  expect(ids).toEqual(SECTION_IDS);

  const body = page.locator("body");
  for (const leftover of ["To get started", "Deploy Now", "Documentation"]) {
    await expect(body).not.toContainText(leftover);
  }
  await expect(page.locator('img[src*="next.svg"], img[src*="vercel.svg"]')).toHaveCount(0);
});

for (const width of [375, 768, 1440]) {
  test(`sem rolagem horizontal em ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    await expect(page.locator("#inicio")).toBeVisible();

    const overflow = await page.evaluate(() => {
      const root = document.documentElement;
      return { scrollWidth: root.scrollWidth, clientWidth: root.clientWidth };
    });
    expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.clientWidth);

    const nav = await page.getByRole("navigation").boundingBox();
    expect(nav).not.toBeNull();
    expect(nav!.x).toBeGreaterThanOrEqual(0);
    expect(nav!.x + nav!.width).toBeLessThanOrEqual(width);
  });
}

test("navegação por teclado alcança os links com foco visível", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  const focused = page.locator(":focus");
  await expect(focused).toHaveAttribute("href", "#inicio");
  const outline = await focused.evaluate((element) => getComputedStyle(element).outlineStyle);
  expect(outline).not.toBe("none");
});
