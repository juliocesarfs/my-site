import { expect, type Page } from "@playwright/test";

/**
 * Espera a rolagem do clique chegar ao destino e parar. Primeiro o título
 * precisa entrar na viewport (sob carga, a rolagem suave pode começar com
 * atraso e dois scrollY iguais antes dela não provam nada); depois, dois
 * scrollY iguais com 200 ms de intervalo.
 */
export async function waitScrollSettled(page: Page, id: string) {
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
