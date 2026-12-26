import { test, expect } from "@playwright/test";
const site = "http://127.0.0.1:3123";
for (const width of [390, 1440]) {
  test("Halaman portofolio dan navigasi karya " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 850 });
    await page.goto(site + "/#karya");
    await page.getByRole("link", { name: "Lihat detail Glass Portal" }).click();
    await expect(page).toHaveURL(site + "/portfolio/glass");
    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      "Glass Portal",
    );
    await expect(
      page.getByRole("heading", { name: "Pendekatan dan hasil" }),
    ).toBeVisible();
    await expect(page.locator("figcaption")).toContainText("Studi konsep");
    expect(
      await page.evaluate(() => document.body.scrollWidth <= innerWidth),
    ).toBe(true);
    await page.getByRole("link", { name: /Karya berikutnya/ }).click();
    await expect(page).toHaveURL(site + "/portfolio/play");
    await page.getByRole("link", { name: "Semua karya" }).click();
    await expect(page.locator("#karya")).toBeInViewport();
    await page.emulateMedia({ reducedMotion: "reduce" });
    await expect(page.locator(".project-art").first()).toHaveCSS(
      "animation-name",
      "none",
    );
    await expect(page.locator("#profil")).toHaveCSS("clip-path", "none");
  });
}
