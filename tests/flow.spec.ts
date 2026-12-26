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
    await page.getByRole("link", { name: "Start a project" }).click();
    await expect(
      page.getByRole("heading", { name: "Katalog jasa" }),
    ).toBeVisible();
    await page.getByRole("slider", { name: "Geser bujet" }).fill("75000");
    await expect(
      page.getByRole("heading", { name: "Konsultasi IT" }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Desain UI/UX" }),
    ).toHaveCount(0);
    await page.getByRole("button", { name: "Order" }).click();
    await page.getByLabel("Nama").fill("Dena");
    await page.getByLabel("Kebutuhan").fill("Konsultasi jaringan");
    await page.getByRole("button", { name: "Tinjau brief" }).click();
    await expect(page.locator(".message-handoff pre")).toContainText(
      "Konsultasi jaringan",
    );
    await page.getByRole("button", { name: "Edit brief" }).click();
    await expect(page.getByLabel("Nama")).toHaveValue("Dena");
    await page.getByLabel(/Topik konsultasi/).fill("Wi-Fi ruang tamu");
    await page.getByRole("button", { name: "Tinjau brief" }).click();
    const panel = page.getByRole("dialog");
    await expect(panel).toContainText("Harga katalog masih berupa contoh");
    if (await panel.locator('a[href^="https://wa.me/"]').count()) {
      await panel.getByRole("button", { name: /buka QRIS/i }).click();
      await expect(panel.locator("img")).toHaveJSProperty("naturalWidth", 1136);
      await expect(panel).not.toContainText("Rp75.000");
      await panel.getByRole("button", { name: "Perbesar kode" }).click();
      await expect(panel.locator(".qris-image")).toHaveClass(/zoomed/);
      await panel.getByRole("button", { name: "Saya sudah bayar" }).click();
      const url = new URL(
        await panel
          .getByRole("link", { name: "Buka WhatsApp" })
          .getAttribute("href"),
      );
      expect(url.hostname).toBe("wa.me");
      const message = url.searchParams.get("text");
      for (const line of [
        "Dena",
        "Konsultasi IT",
        "Konsultasi jaringan",
        "Wi-Fi ruang tamu",
        "QRIS",
        "bukti transaksi",
      ])
        expect(message).toContain(line);
      expect(message).not.toContain("Rp75.000");
    } else {
      await expect(panel).toContainText("Pembayaran sementara dinonaktifkan");
    }
    await page.getByRole("button", { name: "Tutup" }).click();
    await page.getByRole("button", { name: "Chat" }).click();
    await expect(page.locator(".qris-step")).toHaveCount(0);
    await expect(page.locator(".message-handoff pre")).toContainText(
      "Konsultasi IT",
    );
  });
}
test.describe.configure({ mode: "parallel" });
