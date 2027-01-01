import { expect, test } from "@playwright/test";

const site = "http://127.0.0.1:3123";

for (const width of [390, 1440]) {
  test(`Taskbar berubah dua arah tanpa menggeser konten di lebar ${width} @motion`, async ({
    page,
    baseURL,
  }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto(baseURL ?? site);
    const header = page.getByRole("banner");
    const dock = header.locator(":scope > div");
    const ribbon = header.locator("defs path").first();
    const surface = dock.locator(":scope > [aria-hidden=true] > svg");
    await expect(header).toHaveAttribute("data-still", "false");
    await expect(dock).toHaveCSS("--fold", "0");
    const initial = (await dock.boundingBox())!;
    const offset = (await header.boundingBox())!.height;
    const waveform = await ribbon.getAttribute("d");
    const lines = await surface.evaluate(
      (el) => getComputedStyle(el).transform,
    );

    await page.evaluate(() => window.scrollTo(0, 150));
    await expect
      .poll(async () => {
        const current = (await dock.boundingBox())!;
        return current.width < initial.width && current.height < initial.height;
      })
      .toBeTruthy();
    await page.evaluate(() => window.scrollTo(0, 430));
    await expect(dock).toHaveCSS("--fold", "1");
    const compact = (await dock.boundingBox())!;
    expect(compact.width).toBeLessThan(initial.width - 10);
    expect((await header.boundingBox())!.height).toBe(offset);
    await expect(ribbon).not.toHaveAttribute("d", waveform!);
    await expect(surface).not.toHaveCSS("transform", lines);
    const brand = (await header
      .getByRole("link", { name: "DNA Projects", exact: true })
      .boundingBox())!;
    const start = (await header
      .getByRole("link", { name: "Start a project" })
      .boundingBox())!;
    expect(start.x - brand.x - brand.width).toBeGreaterThan(10);
    if (width < 950) {
      await header.getByRole("button", { name: "Buka menu" }).click();
      await expect(
        header.getByRole("link", { name: "Contact" }),
      ).toBeInViewport();
      await page.keyboard.press("Escape");
    }
    await page.evaluate(() => window.scrollTo(0, 0));
    await expect(dock).toHaveCSS("--fold", "0");
    await expect(ribbon).toHaveAttribute("d", waveform!);
    expect((await dock.boundingBox())!.width).toBeCloseTo(initial.width);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.evaluate(() => window.scrollTo(0, 500));
    await expect(dock).toHaveAttribute("data-still", "");
    await expect(dock).toHaveCSS("--fold", "0");
    await expect(surface).toHaveCSS("transform", lines);
  });
}

test("Header mengikuti posisi baca dan sakelar efek", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(site);
  const header = page.getByRole("banner");
  const current = header.locator('nav a[aria-current="location"]');
  const helix = header.locator("svg > g").first();
  await expect(current).toHaveAccessibleName("Home");
  await expect(header.getByText("00%", { exact: true })).toBeVisible();
  await expect(helix).not.toHaveCSS("animation-name", "none");
  await page.getByRole("button", { name: "Pause animasi halaman" }).click();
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
