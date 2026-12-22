import type { Page } from "@playwright/test";

/**
 * Emula um navegador sem backdrop-filter: reescreve o CSS servido para que a
 * propriedade não exista. O `@supports` passa a ser falso e as declarações
 * viram inválidas, como num navegador sem suporte.
 */
export async function disableBackdropFilter(page: Page): Promise<{ rewritten: number }> {
  const counter = { rewritten: 0 };
  await page.route("**/*.css", async (route) => {
    const response = await route.fetch();
    const css = await response.text();
    if (css.includes("backdrop-filter")) counter.rewritten += 1;
    await route.fulfill({
      response,
      body: css.replaceAll("backdrop-filter", "x-unsupported-backdrop-filter"),
    });
  });
  return counter;
}
