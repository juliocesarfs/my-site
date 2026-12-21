import { expect, test, type Page } from "@playwright/test";

/** Estado de movimento: blobs, cursor do terminal e uma revelação abaixo da dobra. */
async function motionState(page: Page) {
  return page.evaluate(() => {
    const blobs = Array.from(document.querySelectorAll(".bg-blob"));
    const reveal = document.querySelector("#contato [data-reveal]")!;
    const revealStyle = getComputedStyle(reveal);
    const cursorStyle = getComputedStyle(document.querySelector(".terminal__cursor")!);
    return {
      blobAnimations: blobs.map((blob) => getComputedStyle(blob).animationName),
      runningAnimations: blobs.reduce((total, blob) => total + blob.getAnimations().length, 0),
      pageAnimations: document.getAnimations().length,
      cursorAnimation: cursorStyle.animationName,
      cursorSeconds:
        parseFloat(cursorStyle.animationDuration) * Number(cursorStyle.animationIterationCount),
      revealOpacity: Number(revealStyle.opacity),
      revealTransition: revealStyle.transitionDuration,
      scrollBehavior: getComputedStyle(document.documentElement).scrollBehavior,
    };
  });
}

test.describe("movimento padrão", () => {
  test.use({ reducedMotion: "no-preference" });

  test("fundo anima e o conteúdo abaixo da dobra espera para entrar", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("#inicio")).toBeVisible();
    const state = await motionState(page);
    expect(state.blobAnimations.every((name) => name === "blob-drift")).toBe(true);
    expect(state.runningAnimations).toBeGreaterThan(0);
    expect(state.cursorAnimation).toBe("cursor-blink");
    expect(state.cursorSeconds).toBeLessThan(5);
    expect(state.revealOpacity).toBe(0);
    expect(state.scrollBehavior).toBe("smooth");

    await page.locator("#contato").scrollIntoViewIfNeeded();
    await expect(page.locator("#contato [data-reveal]")).toHaveAttribute("data-reveal", "visible");
  });
});

test.describe("prefers-reduced-motion: reduce", () => {
  test.use({ reducedMotion: "reduce" });

  test("fundo estático e nenhuma animação de entrada", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("#inicio")).toBeVisible();
    const state = await motionState(page);
    expect(state.blobAnimations.every((name) => name === "none")).toBe(true);
    expect(state.runningAnimations).toBe(0);
    expect(state.pageAnimations).toBe(0);
    expect(state.cursorAnimation).toBe("none");
    expect(state.revealOpacity).toBe(1);
    expect(state.revealTransition).toBe("0s");
    expect(state.scrollBehavior).toBe("auto");
  });
});
