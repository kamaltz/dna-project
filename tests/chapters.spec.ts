import { expect, test } from "@playwright/test";

const site = "http://127.0.0.1:3123";

for (const width of [390, 1366]) {
  test("Proses, catatan karya, dan FAQ " + width, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.setViewportSize({ width, height: width === 390 ? 844 : 768 });
    await page.goto(site + "/#profil");
    await expect(page.locator("#home")).toHaveAttribute("data-still", "false");
    const intro = page.locator("#profil .about-intro");
    const expertise = page.locator("#profil .about-skills");
    await expect(expertise.locator(".profile-row").first()).toBeVisible();
    const identity = intro.locator(".about-identity");
    await expect(identity.locator("h3")).toHaveText("Dena Kamal D.");
    await expect(identity.locator("p")).toHaveText(
      "IT Generalist · Developer · Designer",
    );
    await expect(page.locator("#home")).toHaveCSS("--travel", "1.0000");
    await expect(intro.locator(".about-story")).toHaveCSS("opacity", "1");
    const nameBox = (await identity.boundingBox())!;
    const story = (await intro.locator(".about-story").boundingBox())!;
    expect(nameBox.x).toBeCloseTo(story.x, 0);
    expect(nameBox.y + nameBox.height).toBeLessThan(story.y);
    const left = (await intro.boundingBox())!;
    const right = (await expertise.boundingBox())!;
    if (width > 950) {
      expect(right.x).toBeGreaterThan(left.x + left.width);
      expect(Math.abs(right.y - left.y)).toBeLessThan(2);
    } else {
      expect(right.y).toBeGreaterThanOrEqual(left.y + left.height);
    }
    const steps = page.locator("#profil .process li");
    await expect(steps).toHaveCount(3);
    await steps.first().scrollIntoViewIfNeeded();
    await expect(steps.first()).toBeInViewport();
    const gallery = page.locator("#karya");
    const firstCover = gallery.locator(".project-art img").first();
    await firstCover.scrollIntoViewIfNeeded();
    await expect(firstCover).toHaveAttribute("loading", "lazy");
    await expect(firstCover).toHaveAttribute("srcset", /_next\/image/);
    await expect
      .poll(() =>
        firstCover.evaluate((el) => (el as HTMLImageElement).naturalWidth),
      )
      .toBeGreaterThan(0);
    const notes = page.getByRole("region", { name: "Catatan desain" });
    await gallery.getByRole("button", { name: "Web", exact: true }).click();
    await expect(notes.locator("h4")).toHaveText("Glass Portal");
    await gallery.getByRole("button", { name: "Semua", exact: true }).click();
    await notes.getByRole("button", { name: "Day & Night" }).click();
    await expect(notes.locator(".note-bar span")).toHaveText("Day & Night");
    await expect(notes.locator("p")).toContainText("Ilustrasi komputer");
    await expect(notes.locator(".note-link")).toHaveAttribute(
      "href",
      "/portfolio/play",
    );
    const faq = page.locator("#contact details").last();
    await faq.locator("summary").click();
    await expect(faq.locator("p")).toContainText("Pembayaran dibahas di chat");
    await expect(faq.locator("p")).toBeVisible();
    await faq.locator("summary").press("Enter");
    await expect(faq.locator("p")).toBeHidden();
    expect(
      await page.evaluate(() => document.body.scrollWidth <= innerWidth),
    ).toBeTruthy();
    await notes.locator(".note-link").click();
    await expect(page).toHaveURL(site + "/portfolio/play");
    expect(errors).toEqual([]);
  });
}
