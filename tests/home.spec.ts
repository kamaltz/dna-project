import { expect, test } from "@playwright/test";

const site = "http://127.0.0.1:3123";

test("Game berjalan, dijeda saat keluar layar, dan bisa dilanjutkan", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(site);
  await page.getByRole("button", { name: "Neon Rush" }).click();
  const game = page.getByRole("group", { name: "Neon Rush" });
  await game.getByRole("button", { name: "Mulai main" }).click();
  await expect(game.getByLabel("Skor 50")).toBeVisible();
  await page.keyboard.press("ArrowLeft");
  await page.keyboard.press("Escape");
  await expect(game).toHaveAttribute("data-mode", "paused");
  await game.getByRole("button", { name: "Lanjutkan" }).click();
  await expect(game).toHaveAttribute("data-mode", "playing");
  await page.getByRole("link", { name: "Contact", exact: true }).click();
  await expect(page.locator("#contact")).toBeInViewport();
  await expect(game).toHaveAttribute("data-mode", "paused");
  await expect(page.locator('a[href="/login"]')).toHaveCount(0);
});

test("Navigasi seluler, reduced motion, dan akses admin lewat URL", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(site);
  await page.getByRole("button", { name: "Buka menu" }).click();
  await expect(page.locator('a[href="/login"]')).toHaveCount(0);
  await page.getByRole("link", { name: "About", exact: true }).click();
  await expect(page.locator("#profil h2")).toBeInViewport();
  await expect(page.locator("#home")).toHaveCSS("--travel", "0.0000");
  await expect(page.locator("#profil .section-items")).toHaveCSS(
    "animation-name",
    "none",
  );
  await page.goto(site + "/dashboard");
  await expect(page).toHaveURL(site + "/login");
});

test("Efek mengikuti game dan scroll, serta dapat dihentikan", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(site);
  const hero = page.locator("#home");
  const knot = hero.locator(".dna-knot");
  const ribbon = page.locator(".skill-strip > div");
  await expect(hero).toHaveAttribute("data-still", "false");
  await page.getByRole("button", { name: "Cool Snake" }).click();
  await expect(knot).toHaveCSS("background-image", /sculpture-1\.webp/);
  await page.getByRole("button", { name: "Jeda efek" }).click();
  await expect(ribbon).toHaveCSS("animation-play-state", "paused");
  await page.evaluate(() => window.scrollTo(0, 200));
  await expect(hero).toHaveCSS("--travel", "0.0000");
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.getByRole("button", { name: "Aktifkan efek" }).click();
  await expect(ribbon).toHaveCSS("animation-play-state", "running");
  await page.evaluate(() => window.scrollTo(0, 200));
  await expect(hero).not.toHaveCSS("--travel", "0.0000");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(hero).toHaveCSS("--travel", "0.0000");
  await expect(ribbon).toHaveCSS("animation-name", "none");
  await expect(knot.locator("canvas")).toBeHidden();
});
