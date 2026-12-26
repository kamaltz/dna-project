import { test, expect } from "@playwright/test";
const site = "http://127.0.0.1:3123/";

test("Slider berputar, skor dan sesi terpisah untuk tiap game", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(site);
  const button = (name: string) =>
    page.getByRole("button", { name, exact: true });
  const arcade = page.locator(".arcade");
  await expect(arcade).toHaveAccessibleName("Cyber Stack");
  await expect(
    page.getByRole("group", { name: "Pilih game" }).getByRole("button"),
  ).toHaveCount(6);
  await button("Game sebelumnya").click();
  await expect(arcade).toHaveAccessibleName("Neon Rush");
  await button("Game berikutnya").click();
  await button("Mulai main").click();
  await page.keyboard.press("Space");
  await expect(arcade.getByLabel("Skor 10")).toBeVisible();
  await page.keyboard.press("Escape");
  await button("Neon Block").click();
  await button("Mulai main").click();
  await page.keyboard.press("ArrowUp");
  await page.keyboard.press("ArrowLeft");
  await page.keyboard.press("ArrowDown");
  await expect(arcade.getByLabel("Skor 5")).toBeVisible();
  await button("Jeda").click();
  await button("Cyber Stack").click();
  await button("Lanjutkan").click();
  await expect(arcade.getByLabel("Skor 10")).toBeVisible();
  await page.reload();
  await expect(arcade).toContainText("Rekor 10");
  await button("Neon Block").click();
  await expect(arcade).toContainText("Rekor 5");
  await button("Mulai main").click();
  for (
    let i = 0;
    i < 12 && (await arcade.getAttribute("data-mode")) === "playing";
    i++
  )
    await page.keyboard.press("ArrowDown");
  await button("Main lagi").click();
  await expect(arcade.getByLabel("Skor 0")).toBeVisible();
});

test.describe("Kontrol sentuh", () => {
  test.use({
    hasTouch: true,
    viewport: { width: 390, height: 844 },
    reducedMotion: "reduce",
  });
  test("Mengumpulkan kristal, menggabungkan bola, dan berpindah orbit", async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(site);
    const button = (name: string) =>
      page.getByRole("button", { name, exact: true });
    const game = page.locator(".arcade");
    await button("Cool Snake").tap();
    await button("Mulai main").tap();
    await expect(game.getByLabel("Skor 25")).toBeVisible();
    await button("Ke atas").tap();
    await button("Jeda").tap();
    await button("Color Merge").tap();
    await button("Mulai main").tap();
    const board = game.locator("canvas");
    await board.tap();
    await page.waitForTimeout(850);
    await board.tap();
    await expect(game.getByLabel("Skor 4")).toBeVisible();
    await button("Jeda").tap();
    await button("Orbit Escape").tap();
    await button("Mulai main").tap();
    await expect(game.getByLabel("Skor 50")).toBeVisible();
    await button("Ke luar").tap();
    await button("Jeda").tap();
    await expect(game).toHaveAttribute("data-mode", "paused");
    expect(errors).toEqual([]);
  });
});
