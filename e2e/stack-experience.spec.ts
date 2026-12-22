import { expect, test } from "@playwright/test";
import { experiences } from "../src/content/experience";
import { stack } from "../src/content/stack";

/** Palavra sem espaço, mais larga que a tela de 375 px. */
const LONG_WORD = "Arquiteturadesistemasdistribuidosdealtadisponibilidade".repeat(2);
const LONG_TEXT = `${LONG_WORD} ${"texto de várias linhas com resultado e contexto ".repeat(8)}`;

test.use({ reducedMotion: "reduce" });

for (const width of [375, 1440]) {
  test.describe(`stack e experiência em ${width}px`, () => {
    test.use({ viewport: { width, height: 900 } });

    test("mostram os dados, na ordem, em cards glass", async ({ page }) => {
      await page.goto("/");
      const filled = stack.filter((category) => category.technologies.length > 0);
      await expect(page.locator("#stack h3")).toHaveText(filled.map(({ label }) => label));
      await expect(page.locator("#stack li")).toHaveText(
        filled.flatMap(({ technologies }) => technologies),
      );
      await expect(page.locator("#stack .glass")).toHaveCount(filled.length);

      const items = page.locator("#experiencia ol > li");
      await expect(items).toHaveCount(experiences.length);
      for (const [index, experience] of experiences.entries()) {
        const item = items.nth(index);
        await expect(item.locator(".glass")).toBeVisible();
        await expect(item.getByRole("heading", { level: 3 })).toHaveText(experience.role);
        await expect(item.locator("p")).toHaveText([experience.company, experience.period]);
        await expect(item.locator("ul > li")).toHaveText([...experience.highlights]);
      }
    });

    test("aguentam textos longos sem rolagem horizontal nem sobreposição", async ({ page }) => {
      await page.goto("/");
      // O Reveal só fica visível depois da hidratação; trocar o texto antes confunde o React.
      await page.locator("#stack").scrollIntoViewIfNeeded();
      await expect(page.locator("#stack [data-reveal]")).toHaveAttribute("data-reveal", "visible");
      const result = await page.evaluate((text) => {
        const leaves = Array.from(
          document.querySelectorAll<HTMLElement>(".hero__intro :not(img), .about p, .metric p, .stack-category *, .experience *"),
        ).filter((element) => element.childElementCount === 0);
        for (const leaf of leaves) leaf.textContent = text;

        const root = document.documentElement;
        const blocks = Array.from(
          document.querySelectorAll(".about, .metric, .stack-category, .experience"),
          (card) => ({ card: card.getBoundingClientRect(), leaves: leaves.filter((l) => card.contains(l)) }),
        );
        const overlaps = (a: DOMRect, b: DOMRect) =>
          a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1;
        const collisions = (rects: DOMRect[]) =>
          rects.flatMap((a, i) => rects.slice(i + 1).filter((b) => overlaps(a, b))).length;
        // Retângulo do texto pintado, não da caixa: o texto pode vazar dela.
        const painted = (leaf: Element) => {
          const range = document.createRange();
          range.selectNodeContents(leaf);
          return range.getBoundingClientRect();
        };
        return {
          leaves: leaves.length,
          pageOverflow: root.scrollWidth - root.clientWidth,
          cardCollisions: collisions(blocks.map(({ card }) => card)),
          textCollisions: blocks.reduce((n, { leaves: own }) => n + collisions(own.map(painted)), 0),
          escaped: blocks.flatMap(({ card, leaves: own }) =>
            own.map(painted).filter((rect) => rect.left < card.left || rect.right > card.right || rect.bottom > card.bottom),
          ).length,
        };
      }, LONG_TEXT);
      expect(result.leaves).toBeGreaterThan(0);
      expect(result).toEqual({
        leaves: result.leaves,
        pageOverflow: 0,
        cardCollisions: 0,
        textCollisions: 0,
        escaped: 0,
      });
    });
  });
}
