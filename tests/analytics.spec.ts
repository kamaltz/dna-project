import { expect, test } from "@playwright/test";

for (const width of [390, 1440]) {
  test("Live Analytics " + width, async ({ page }, info) => {
    await page.setViewportSize({ width, height: 820 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("http://127.0.0.1:3123");
    const button = page.locator('[aria-controls="live-stats"]');
    const card = page.locator("#live-stats");
    await expect(button).toHaveText(/Live [1-9]/);
    await expect(card).toBeHidden();
    await button.click();
    await expect(card.locator("dd")).toHaveCount(2);
    const bars = card.locator("figure button");
    await expect(bars).toHaveCount(15);
    await bars.first().click();
    await expect(bars.first()).toHaveAttribute("aria-pressed", "true");
    await bars.last().click();
    await expect(bars.last()).toHaveAttribute("aria-label", /aktif/);
    const id = await page.evaluate(() => localStorage.getItem("dna-visitor"));
    expect(id).toBeTruthy();
    await page.keyboard.press("Escape");
    await expect(card).toBeHidden();
    await button.click();
    await page.mouse.click(width - 10, 200);
    await expect(card).toBeHidden();
    await button.click();
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await expect(card).toBeHidden();
    await button.click();
    await expect(card).toBeInViewport({ ratio: 1 });
    await page.screenshot({
      path: info.outputPath("footer.png"),
      clip: { x: 0, y: 390, width: 380, height: 430 },
    });
    await page.reload();
    await expect(button).toHaveText(/Live [1-9]/);
    expect(await page.evaluate(() => localStorage.getItem("dna-visitor"))).toBe(
      id,
    );
  });
}
