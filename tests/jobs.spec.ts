import { test, expect } from "@playwright/test";
import { spawn } from "node:child_process";
import { createHash, randomBytes } from "node:crypto";
import { readFile } from "node:fs/promises";
import { DatabaseSync } from "node:sqlite";

test("Job privat, pembayaran sebagian, dan unduhan invoice lintas halaman", async ({
  page,
}, info) => {
  // Use an isolated database and the regular activation flow, even if the
  // developer already has a logged-in server running on a different port.
  const code = randomBytes(24).toString("hex"),
    password = randomBytes(24).toString("hex");
  const db = new DatabaseSync(info.outputPath("catalog.sqlite"));
  db.exec(
    "CREATE TABLE activation(id INTEGER PRIMARY KEY, digest TEXT NOT NULL)",
  );
  db.prepare("INSERT INTO activation VALUES (1,?)").run(
    createHash("sha256").update(code).digest("hex"),
  );
  db.close();

  const server = spawn(
    process.execPath,
    ["node_modules/next/dist/bin/next", "start", "-H", "127.0.0.1", "-p", "0"],
    {
      env: { ...process.env, DNA_DATA_DIR: info.outputDir },
      windowsHide: true,
    },
  );
  try {
    let log = "";
    server.stdout.on("data", (chunk) => {
      log += chunk;
    });
    server.stderr.pipe(process.stderr);
    await expect
      .poll(() => log, { timeout: 12000 })
      .toMatch(/http:\/\/127\.0\.0\.1:\d+/);
    const site = log.match(/http:\/\/127\.0\.0\.1:\d+/)![0];
    await page.goto(site + "/dashboard/jobs");
    await expect(page).toHaveURL(site + "/login");
    const field = (name: string) => page.locator('form [name="' + name + '"]');
    const click = (name: string) => page.getByRole("button", { name }).click();
    await field("code").fill(code);
    await field("password").fill(password);
    await field("confirm").fill(password);
    await click("Aktifkan dan masuk");
    await page.getByRole("link", { name: "Job & invoice" }).click();
    await click("Tambah job");
    await field("title").fill("Desain web (uji)");
    await field("client").fill("Studio Uji");
    await field("description").fill(
      "Desain beranda dan katalog jasa.\n".repeat(36) + "Akhir deskripsi.",
    );
    await field("estimate").fill("14 hari kerja");
    await field("deadline").fill("2027-04-20");
    await field("status").selectOption("Dikerjakan");
    await field("price").fill("8750000");
    await field("payment").selectOption("Sebagian");
    await field("paid").fill("8750000");
    await click("Simpan job");
    await expect(field("paid")).toBeFocused();
    await field("paid").fill("2750000");
    await click("Simpan job");
    await expect(page.getByText("Job tersimpan.")).toBeVisible();
    await page.reload();
    const job = page.getByRole("article");
    await expect(job).toContainText("Sisa Rp6.000.000");
    await page.getByLabel("Filter pembayaran").selectOption("Lunas");
    await expect(job).toHaveCount(0);
    await click("Reset filter");
    const pending = page.waitForEvent("download");
    await click("Invoice PDF");
    const download = await pending;
    expect(download.suggestedFilename()).toBe("INV-DNA-00001.pdf");
    const pdf = await readFile(await download.path(), "ascii");
    for (const detail of [
      "%PDF-1.4",
      "/Count 2",
      "Akhir deskripsi.",
      "Rp6.000.000",
      "%%EOF",
    ])
      expect(pdf).toContain(detail);
    await page.setViewportSize({ width: 390, height: 844 });
    await click("Edit job");
    await field("status").selectOption("Selesai");
    await field("payment").selectOption("Lunas");
    await click("Simpan job");
    await expect(job).toContainText("Lunas");
    await expect(job).toContainText("Selesai");
    await expect(job).toContainText("INV-DNA-00001");
    await expect(page.locator(".job-stats")).toContainText("Sisa tagihanRp0");
    expect(
      await page.evaluate(() => document.body.scrollWidth <= innerWidth),
    ).toBeTruthy();
    await click("Keluar");
    await expect(page).toHaveURL(site + "/login");
  } finally {
    server.kill();
  }
});
