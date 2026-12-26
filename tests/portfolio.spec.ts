import { test, expect } from "@playwright/test";
const site = "http://127.0.0.1:3123";
for (const width of [390, 1440]) {
  test("Halaman portofolio dan navigasi karya " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 850 });
    await page.goto(site + "/#karya");
    await page.getByRole("link", { name: "Lihat detail Glass Portal" }).click();
    await expect(page).toHaveURL(site + "/portfolio/glass");
    await expect
      .poll(() =>
        page
          .locator(".case-poster")
          .evaluate((el) =>
            el.getAnimations().some((a) => a.id === "portfolio-cover"),
          ),
      )
      .toBe(true);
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
for (const [width, height] of [
  [320, 640],
  [390, 850],
  [1366, 650],
  [1440, 850],
]) {
  test(
    "Galeri horizontal tetap terlihat sampai karya terakhir " + width,
    async ({ page }) => {
      await page.setViewportSize({ width, height });
      await page.goto(site + "/#karya");
      const gallery = page.locator("#karya");
      await expect(gallery).toHaveAttribute("data-horizontal", "true");
      const photos = gallery.locator(".project-art");
      await expect(photos.first()).toBeInViewport({ ratio: 0.9 });
      await gallery.getByRole("button", { name: "Karya selanjutnya" }).click();
      await expect(photos.nth(1)).toBeInViewport({ ratio: 0.92 });
      await page.evaluate(() => {
        const gallery = document.querySelector("#karya")!;
        const top =
          gallery.getBoundingClientRect().top +
          scrollY -
          parseFloat(
            getComputedStyle(document.documentElement).getPropertyValue(
              "--bar",
            ),
          );
        window.scrollTo(
          0,
          top +
            parseFloat(getComputedStyle(gallery).getPropertyValue("--runway")),
        );
      });
      await expect(photos.last()).toBeInViewport({ ratio: 0.95 });
      await expect(
        gallery.getByRole("button", { name: "Karya selanjutnya" }),
      ).toBeDisabled();
      await gallery.getByRole("button", { name: "Web", exact: true }).click();
      await expect(photos).toHaveCount(1);
      await expect(photos.first()).toBeInViewport();
      await gallery.getByRole("button", { name: "Semua", exact: true }).click();
      await expect(photos.first()).toBeInViewport();
      expect(
        await page.evaluate(() => document.body.scrollWidth <= innerWidth),
      ).toBeTruthy();
    },
  );
}

test("Navigasi galeri tanpa animasi dengan keyboard", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(site + "/#karya");
  const gallery = page.locator("#karya");
  await expect(gallery).not.toHaveAttribute("data-horizontal", "true");
  const links = gallery.locator(".projects a");
  await links.first().focus();
  await page.keyboard.press("ArrowRight");
  await expect(links.nth(1)).toBeFocused();
  await expect(links.nth(1)).toBeInViewport({ ratio: 0.95 });
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(site + "/portfolio/play");
  const poster = page.locator(".case-poster");
  await expect(poster).toBeVisible();
  expect(await poster.evaluate((el) => el.getAnimations().length)).toBe(0);
});
