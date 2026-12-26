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
  await expect(page.locator(".arcade")).toHaveAttribute("data-mode", "paused");
  await expect(game).toHaveCount(0);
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
  await expect(page.locator("#home")).toHaveCSS("--travel", /^0(\.0+)?$/);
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
  const stage = page.locator("#hero");
  await expect(hero).toHaveAttribute("data-still", "false");
  await page.getByRole("button", { name: "Cool Snake" }).click();
  await expect(knot).toHaveCSS("background-image", /sculpture-1\.webp/);
  await page.getByRole("button", { name: "Jeda efek" }).click();
  await expect(stage).toHaveCSS("position", "relative");
  await page.evaluate(() => window.scrollTo(0, 200));
  await expect(hero).toHaveCSS("--travel", /^0(\.0+)?$/);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.getByRole("button", { name: "Aktifkan efek" }).click();
  await expect(stage).toHaveCSS("position", "sticky");
  await page.evaluate(() => window.scrollTo(0, 200));
  await expect(hero).not.toHaveCSS("--travel", /^0(\.0+)?$/);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(hero).toHaveCSS("--travel", /^0(\.0+)?$/);
  await expect(stage).toHaveCSS("position", "relative");
  await expect(knot.locator("canvas")).toBeHidden();
});

for (const width of [390, 1440]) {
  test(
    "Simpul 3D mengikuti transisi dua arah ke About " + width,
    async ({ page }) => {
      await page.setViewportSize({ width, height: 844 });
      await page.goto(site);
      const home = page.locator("#home");
      await expect(home).toHaveAttribute("data-still", "false");
      const knot = home.locator(".dna-knot");
      const canvas = await knot.locator("canvas").elementHandle();
      const webgl = await page.evaluate(() =>
        Boolean(document.createElement("canvas").getContext("webgl2")),
      );
      if (webgl) await expect(home).toHaveClass(/rendered/);
      const initial = await knot.boundingBox();
      const { start, end } = await page.evaluate(() => ({
        start: Math.max(
          0,
          document.querySelector("#hero")!.clientHeight - innerHeight,
        ),
        end: document.querySelector("#home")!.clientHeight - innerHeight,
      }));
      await page.evaluate((y) => scrollTo(0, y), start + (end - start) * 0.55);
      await expect
        .poll(async () => (await knot.boundingBox())!.width)
        .toBeGreaterThan(initial!.width * 2.5);
      await expect(knot).toBeInViewport({ ratio: 0.85 });
      await expect
        .poll(() =>
          knot.evaluate((el) =>
            Number(getComputedStyle(el).getPropertyValue("--morph")),
          ),
        )
        .toBeGreaterThan(0.95);
      await expect(page.locator(".hero-layout")).toHaveJSProperty(
        "inert",
        true,
      );
      await page.evaluate((y) => scrollTo(0, y), end);
      await expect(page.locator("#profil h2")).toBeInViewport();
      await expect(knot).toBeInViewport();
      expect(
        await knot.evaluate(
          (el, original) => el.querySelector("canvas") === original,
          canvas,
        ),
      ).toBe(true);
      if (webgl) await expect(home).toHaveClass(/rendered/);
      await page.evaluate(() => scrollTo(0, 0));
      await expect(page.locator(".hero-layout")).toHaveJSProperty(
        "inert",
        false,
      );
      await expect
        .poll(async () =>
          Math.abs((await knot.boundingBox())!.width - initial!.width),
        )
        .toBeLessThan(1);
      await expect(
        page.getByRole("button", { name: "Mulai main" }),
      ).toBeVisible();
    },
  );
}
