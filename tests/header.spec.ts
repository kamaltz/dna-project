import { expect, test } from "@playwright/test";

const site = "http://127.0.0.1:3123";

test("Header mengikuti posisi baca dan sakelar efek", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(site);
  const header = page.getByRole("banner");
  const current = header.locator('nav a[aria-current="location"]');
  const helix = header.locator("svg > g").first();
  await expect(current).toHaveAccessibleName("Home");
  await expect(header.getByText("00%", { exact: true })).toBeVisible();
  await expect(helix).not.toHaveCSS("animation-name", "none");
  await page.getByRole("button", { name: "Jeda efek" }).click();
  await expect(helix).toHaveCSS("animation-name", "none");
  await header.getByRole("link", { name: "Portfolio" }).click();
  await expect(current).toHaveAccessibleName("Portfolio");
  await page.evaluate(() =>
    window.scrollTo(0, document.documentElement.scrollHeight),
  );
  await expect(current).toHaveAccessibleName("Contact");
  await expect(header.getByText("100%", { exact: true })).toBeVisible();
});

test("Menu ponsel mendukung keyboard, ketuk di luar, dan layar pendek", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(site + "/jasa");
  const toggle = page.getByRole("button", { name: "Buka menu" });
  const menu = page.getByRole("navigation", { name: "Navigasi utama" });
  await expect(
    page.getByRole("link", { name: "Start a project" }),
  ).toBeInViewport({ ratio: 1 });
  await toggle.click();
  await page.keyboard.press("Tab");
  await expect(menu.getByRole("link", { name: "Home" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(toggle).toBeFocused();
  await expect(menu).toBeHidden();
  await toggle.click();
  await page.mouse.click(2, 460);
  await expect(menu).toBeHidden();

  await page.setViewportSize({ width: 667, height: 320 });
  await toggle.click();
  await expect(menu.getByRole("link")).toHaveCount(5);
  for (const link of await menu.getByRole("link").all()) {
    await expect(link).toBeInViewport({ ratio: 1 });
  }
  await expect(menu.locator("svg > g").first()).toHaveCSS(
    "animation-name",
    "none",
  );
  await page.setViewportSize({ width: 1024, height: 768 });
  await expect(menu).toBeVisible();
  await expect(menu.locator("a[aria-current]")).toHaveAccessibleName(
    "Services",
  );
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(menu).toBeHidden();
});
