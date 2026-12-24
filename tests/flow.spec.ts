import { test, expect } from "@playwright/test";
for (const width of [390, 1440]) {
  test("Portal " + width, async ({ page }) => {
    page.setDefaultTimeout(15000);
    await page.setViewportSize({ width, height: 850 });
    await page.goto("http://127.0.0.1:3123/");
    await page.waitForTimeout(1200);
    expect(
      await page.evaluate(() => document.body.scrollWidth <= innerWidth),
    ).toBeTruthy();
    await page.screenshot({ path: "test-results/home" + width + ".png" });
    await page.mouse.wheel(0, 480);
    await page.getByText("Cari jasa", { exact: true }).click();
    await page.getByText("Desain UI/UX", { exact: false }).first().click();
    await page.getByRole("spinbutton").fill("75000");
    await expect(page.getByText("Isi brief")).toBeDisabled();
    await page.getByRole("radio").first().check();
    await page.getByText("Isi brief").click();
    await page.getByLabel("Nama").fill("Dena");
    await page.getByLabel("Kebutuhan").fill("Konsultasi jaringan");
    await page.getByText("Tinjau pesan").click();
    await expect(page.getByText(/Halo DNA Projects/)).toContainText(
      "Konsultasi jaringan",
    );
    await page.getByText(/Kembali/).click();
    await expect(page.getByLabel("Nama")).toHaveValue("Dena");
  });
}
test.describe.configure({ mode: "parallel" });
