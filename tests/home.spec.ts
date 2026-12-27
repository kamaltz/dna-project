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
  await page.getByRole("button", { name: "Pause animasi halaman" }).click();
  await expect(stage).toHaveCSS("position", "relative");
  await page.evaluate(() => window.scrollTo(0, 200));
  await expect(hero).toHaveCSS("--travel", /^0(\.0+)?$/);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.getByRole("button", { name: "Play animasi halaman" }).click();
  await expect(stage).toHaveCSS("position", "sticky");
  await page.evaluate(() => window.scrollTo(0, 200));
  await expect(hero).not.toHaveCSS("--travel", /^0(\.0+)?$/);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(hero).toHaveCSS("--travel", /^0(\.0+)?$/);
  await expect(stage).toHaveCSS("position", "relative");
  await expect(knot.locator("canvas")).toBeHidden();
});

for (const width of [390, 1440]) {
  test(`Simpul 3D mengikuti transisi dua arah ke About ${width} @motion`, async ({
    page,
    baseURL,
  }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto(baseURL ?? site);
    const home = page.locator("#home");
    await expect(home).toHaveAttribute("data-still", "false");
    const knot = home.locator(".dna-knot");
    const orbit = page.locator(".orbits");
    const rest = await orbit.evaluate((el) => getComputedStyle(el).transform);
    const canvas = await knot.locator("canvas").elementHandle();
    await expect(home).toHaveClass(/rendered/);
    const initial = await knot.boundingBox();
    const { start, end } = await page.evaluate(() => ({
      start: Math.max(
        0,
        document.querySelector("#hero")!.clientHeight - innerHeight,
      ),
      end: document.querySelector("#home")!.clientHeight - innerHeight,
    }));
    await page.evaluate((y) => scrollTo(0, y), start + (end - start) * 0.55);
    await expect(orbit).not.toHaveCSS("transform", rest);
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
    await expect(page.locator(".hero-layout")).toHaveJSProperty("inert", true);
    await page.evaluate((y) => scrollTo(0, y), end);
    await expect(page.locator("#profil h2")).toBeInViewport();
    await expect(knot).toBeInViewport();
    expect(
      await knot.evaluate(
        (el, original) => el.querySelector("canvas") === original,
        canvas,
      ),
    ).toBe(true);
    await expect(home).toHaveClass(/rendered/);
    await page.evaluate(() => scrollTo(0, 0));
    await expect(page.locator(".hero-layout")).toHaveJSProperty("inert", false);
    await expect
      .poll(async () =>
        Math.abs((await knot.boundingBox())!.width - initial!.width),
      )
      .toBeLessThan(1);
    await expect(
      page.getByRole("button", { name: "Mulai main" }),
    ).toBeVisible();
    await expect(orbit).toHaveCSS("transform", rest);
  });
}

test("About memperlihatkan morph dan simpul tetap bergerak saat berhenti @motion", async ({
  page,
  baseURL,
}) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  // Count real WebGL draws. A visible but frozen canvas would also have .rendered.
  await page.addInitScript(() => {
    if (!window.WebGL2RenderingContext) return;
    const proto = WebGL2RenderingContext.prototype;
    const original = proto.drawElements;
    proto.drawElements = function (...args) {
      const canvas = this.canvas;
      if (canvas instanceof HTMLCanvasElement && canvas.closest(".dna-knot")) {
        canvas.dataset.frames = String(Number(canvas.dataset.frames || 0) + 1);
      }
      return original.apply(this, args);
    };
  });
  await page.goto(baseURL ?? site);
  const knot = page.locator(".dna-knot");
  const frames = async () =>
    Number(await knot.locator("canvas").getAttribute("data-frames"));
  const webgl = await page.evaluate(
    () => !!document.createElement("canvas").getContext("webgl2"),
  );
  if (webgl) await expect.poll(frames).toBeGreaterThan(2);
  await page.getByRole("link", { name: "About", exact: true }).click();
  await expect
    .poll(
      () =>
        knot.evaluate((el) => {
          const amount = Number(
            getComputedStyle(el).getPropertyValue("--morph"),
          );
          return amount > 0.08 && amount < 0.98;
        }),
      { intervals: [45] },
    )
    .toBe(true);
  await expect(page.locator("#home")).toHaveCSS("--travel", "1.0000");
  await expect(knot).toBeInViewport();
  if (webgl) await expect.poll(frames).toBeGreaterThan((await frames()) + 3);
  await page.getByRole("link", { name: "Home", exact: true }).click();
  await expect(page.locator("#home")).toHaveCSS("--travel", "0.0000");
  await expect(knot).toHaveCSS("--morph", "0.0000");
});

test("Simpul tetap dirender dan berubah tanpa WebGL2 @motion", async ({
  page,
  baseURL,
}) => {
  await page.addInitScript(() => {
    const proto = HTMLCanvasElement.prototype;
    const original = proto.getContext;
    Object.defineProperty(proto, "getContext", {
      value(this: HTMLCanvasElement, type: string, ...args: unknown[]) {
        if (type === "webgl2" && this.closest(".dna-knot")) return null;
        return Reflect.apply(original, this, [type, ...args]);
      },
    });
  });
  await page.goto(baseURL ?? site);
  await expect(page.locator("#home")).toHaveClass(/rendered/);
  const knot = page.locator(".dna-knot");
  const sample = () =>
    knot.locator("canvas").evaluate((canvas: HTMLCanvasElement) => {
      const { width, height } = canvas;
      const { data } = canvas
        .getContext("2d")!
        .getImageData(0, 0, width, height);
      let brightness = 0;
      for (let i = 0; i < data.length; i += 64) {
        brightness += data[i] + data[i + 1] + data[i + 2];
      }
      return brightness;
    });
  const expectAnimation = async () => {
    await expect.poll(sample).toBeGreaterThan(0);
    await expect.poll(sample).not.toBe(await sample());
  };
  await expectAnimation();
  await page.evaluate(() =>
    scrollTo(0, document.querySelector("#home")!.clientHeight - innerHeight),
  );
  await expect(knot).toHaveCSS("--morph", "1.0000");
  await expectAnimation();
  await page.evaluate(() => scrollTo(0, 0));
  await expect(knot).toHaveCSS("--morph", "0.0000");
  await page.getByRole("button", { name: "Pause animasi halaman" }).click();
  await expect(page.locator("#hero")).toHaveCSS("position", "relative");
  await page.waitForTimeout(150);
  const paused = await sample();
  await page.waitForTimeout(200);
  expect(await sample()).toBe(paused);
});

test("Gerakan tetap opsional saat reduced motion aktif @motion", async ({
  page,
  baseURL,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.goto(baseURL ?? site);
  const stage = page.locator("#hero");
  const dock = page.getByRole("banner").locator(":scope > div");
  await expect(stage).toHaveCSS("position", "relative");
  await expect(dock).toHaveAttribute("data-still", "");
  const enable = page.getByRole("button", { name: "Play animasi halaman" });
  const planet = page.locator(".satellite i").first();
  await expect(planet).toHaveCSS("animation-name", "none");
  await expect(enable).toBeInViewport({ ratio: 1 });
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(enable).toBeInViewport({ ratio: 1 });
  const position = await enable.boundingBox();
  expect(position!.height).toBeGreaterThanOrEqual(44);
  await enable.press("Enter");
  const pause = page.getByRole("button", { name: "Pause animasi halaman" });
  await expect(pause).toBeFocused();
  await expect(pause).toHaveText(/Pause/);
  expect(await pause.boundingBox()).toEqual(position);
  await expect(stage).toHaveCSS("position", "sticky");
  await expect(planet).toHaveCSS("animation-name", "float-around");
  await expect(page.locator("#home")).toHaveClass(/rendered/);
  await page.reload();
  await expect(stage).toHaveCSS("position", "sticky");
  await page.evaluate(() => window.scrollTo(0, 420));
  await expect(dock).toHaveCSS("--fold", "1");
  await expect(page.locator("#home")).not.toHaveCSS("--travel", /^0(\.0+)?$/);
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect(page.locator("#home")).toHaveCSS("--travel", "0.0000");
  await pause.press("Space");
  await expect(enable).toBeFocused();
  await expect(enable).toHaveText(/Play/);
  await expect(stage).toHaveCSS("position", "relative");
  await expect(dock).toHaveCSS("--fold", "0");
  await expect(planet).toHaveCSS("animation-name", "none");
  await page.reload();
  await expect(stage).toHaveCSS("position", "relative");
  await expect(dock).toHaveAttribute("data-still", "");
});
